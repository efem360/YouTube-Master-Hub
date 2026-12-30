(() => {
  "use strict";

  function portableBackupSettings(values) {
    const copy = { ...values };
    for (const key of Object.keys(copy)) {
      if (key === "panel.toggleRequest" || key === "diagnostics.syncProbe" ||
          key.startsWith("diagnostics.syncAck.") ||
          key === "panel.settingsSourceVersion" || key.startsWith("panel.importBadge")) {
        delete copy[key];
      }
    }
    return copy;
  }

  function summarizeSyncProbe(all, id, startedAt) {
    const measurement = "Yoklama depolamaya yazılmadan hemen önceki andan sekmedeki ModuleManager.syncExternalChanges tamamlanana kadar (uçtan uca).";
    const current = all?.["diagnostics.syncProbe"];
    if (current?.id !== id || current.startedAt !== startedAt) {
      // A toolbar recovery or another diagnostics run can overwrite the
      // shared probe and per-tab acknowledgement slots. Zero would be a
      // misleading assertion that no tab responded.
      return {
        status: "superseded",
        respondingYouTubeTabs: null, minMs: null, averageMs: null, maxMs: null,
        measurement,
        note: "Yoklama başka bir ölçüm veya araç çubuğu işlemiyle değiştirildi ya da temizlendi. Sekme sayısı ve gecikme güvenilir değil; yeniden ölçün."
      };
    }
    const acknowledgements = Object.entries(all || {})
      .filter(([key, value]) => key.startsWith("diagnostics.syncAck.") && value?.id === id && Number.isFinite(value.receivedAt))
      .map(([, value]) => value.receivedAt - startedAt)
      .filter(value => value >= 0);
    return {
      status: "available",
      respondingYouTubeTabs: acknowledgements.length,
      minMs: acknowledgements.length ? Math.min(...acknowledgements) : null,
      averageMs: acknowledgements.length
        ? Math.round(acknowledgements.reduce((sum, value) => sum + value, 0) / acknowledgements.length * 10) / 10 : null,
      maxMs: acknowledgements.length ? Math.max(...acknowledgements) : null,
      measurement
    };
  }

  function createPanel(modules, onToggle, storage, onConfigure = async () => {}, version = "0.1.2-dev.33", onSetActive = async active => storage?.set("panel.active", Boolean(active)), initialActive = true, onVisibilityChange = () => {}) {
    const host = document.createElement("div");
    host.id = "ytmh-panel-host";
    const shadow = host.attachShadow({ mode: "closed" });
    const focusedPanelInputs = new Set();
    const state = { pinned: [], seen: new Map(), selected: null, selectedSetting: null, controlGroups: new Map(), activeTab: "modules", expandedCategories: new Set(), active: initialActive !== false };
    let pinSaveTail = Promise.resolve();
    let pinSaveRevision = 0;
    let pinSavePending = 0;
    let lastPersistedPins = [];
    const normalizePins = pins => Array.isArray(pins)
      ? [...new Set(pins.filter(id => modules.some(module => module.id === id)))] : [];
    const style = document.createElement("style");
    style.textContent = `
      :host { all:initial; font-family:Inter,"Segoe UI",Arial,sans-serif; color:#edf2ff; }
      * { box-sizing:border-box; }
      button,input { font:inherit; }
      .panel { position:fixed; z-index:2147483645; right:16px; bottom:16px;
        width:min(440px,calc(100vw - 20px)); height:auto; max-height:min(620px,calc(100vh - 24px));
        min-height:280px; display:flex; flex-direction:column; overflow:hidden;
        color:#eef2ff; background:#101626; border:1px solid #303d59;
        border-radius:18px; box-shadow:0 20px 70px #000a; font-size:12px; }
      .panel[hidden] { display:none; }
      .panel.passive .body { opacity:.52; filter:saturate(.55); }
      .head { cursor:grab; }
      .head:active { cursor:grabbing; }
      .head { flex:0 0 auto; padding:11px 12px; background:linear-gradient(120deg,#1b2850,#29265a);
        display:flex; align-items:center; justify-content:space-between; gap:8px; }
      .head { cursor:move; user-select:none; touch-action:none; }
      .head button { cursor:pointer; }
      .brand strong { display:inline-block; color:#fff; font-size:13px; letter-spacing:.25px; }
      .brand-title-row { display:flex; align-items:center; gap:5px; }
      .brand { position:relative; min-width:0; }
      .version-info-button,.api-info-button { width:17px; height:17px; padding:0; border:1px solid #64749a;
        border-radius:50%; background:#263353; color:#dbe5ff; font-size:10px; line-height:15px;
        font-weight:800; cursor:pointer; }
      .version-info { position:absolute; z-index:2; top:43px; left:12px; padding:6px 9px;
        border:1px solid #64749a; border-radius:7px; background:#101626; color:#eaf0ff;
        box-shadow:0 5px 18px #0008; font-size:10px; }
      .version-info[hidden] { display:none; }
      .brand small { display:block; color:#b7c4ed; margin-top:3px; font-size:10px; }
      .head-actions { flex:0 0 auto; display:flex; align-items:center; gap:5px; }
      .icon { min-width:31px; height:29px; padding:3px 8px; border:1px solid #53618b;
        border-radius:8px; background:#263353; color:white; cursor:pointer; font-size:16px; }
      .body { display:flex; flex-direction:column; flex:1; min-height:0; gap:8px; padding:9px 10px 10px;
        overflow-y:auto; scrollbar-width:thin; scrollbar-color:#455779 #101626; }
      .creator { position:relative; flex:0 0 auto; padding:10px 11px; border:1px solid #655b3d;
        border-left:3px solid #8b9cff; border-radius:11px; overflow:hidden;
        background:radial-gradient(ellipse at 8% 0%,#384b78 0,transparent 48%),linear-gradient(115deg,#151d35,#20243b 72%,#28223f); }

      .creator-top { position:relative; z-index:1; display:flex; align-items:center; gap:8px; min-width:0; }
      .creator-avatar { display:grid; place-items:center; flex:0 0 30px; width:30px; height:30px; border:1px solid #a8bbff88; border-radius:10px;
        background:linear-gradient(145deg,#344d7d,#59447e); color:#fff; font-size:17px; }
      .creator-name { color:#dce7ff; text-shadow:none; }
      .creator-name { flex:0 0 auto; color:#ffc75e; font-size:11px; font-weight:900; letter-spacing:.25px; white-space:nowrap; }
      .search { flex:1; min-width:0; padding:7px 9px; border:1px solid #46516b; border-radius:8px;
        outline:none; background:#101626; color:white; font-size:10px; }
      .search:focus { border-color:#8c9cff; box-shadow:0 0 0 2px #657bff22; }
      .detail { margin-top:8px; padding-top:7px; border-top:1px solid #65502b; }
      .detail-title { display:block; color:#fff0c9; font-size:11px; font-weight:800; margin:0 0 4px; }
      .detail-text { margin:0; color:#e4e8f5; font-size:11.5px; line-height:1.6; white-space:pre-line; }
      .detail-text:empty { display:none; }
      .settings-box { display:grid; gap:6px; margin-top:8px; }
      .settings-box.auto-like-settings { display:flex; flex-direction:column; gap:6px; }
      .auto-like-settings .setting-row { flex-direction:row; align-items:center; gap:7px; }
      .auto-like-settings .setting-control { justify-content:flex-end; margin-left:auto; }
      .auto-like-settings .setting-number { flex:0 0 44px; width:44px; text-align:center; }
      .setting-row { display:flex; align-items:center; justify-content:space-between; gap:8px; min-width:0; min-height:40px; padding:7px 9px; border:1px solid #2d405f; border-radius:9px; background:linear-gradient(145deg,#17263d,#121d30); color:#cbd6ee; font-size:10px; transition:border-color .15s,background .15s; }
      .setting-row:hover { border-color:#647da8; background:linear-gradient(145deg,#1d304c,#152238); }
      .setting-row:focus-within { border-color:#83a5ed; box-shadow:0 0 0 1px #83a5ed22; }
      .setting-row > span:first-child { color:#e3ecff; font-size:10.5px; font-weight:700; line-height:1.35; }
      .setting-row select { min-width:0; width:48%; padding:6px 7px; border:1px solid #465777; border-radius:7px; background:#111c30; color:#eef2ff; font-size:10px; }
      .setting-control { display:flex; align-items:center; justify-content:flex-end; gap:5px; min-width:0; }
      .setting-number { width:62px; min-width:0; padding:5px 6px; border:1px solid #465777; border-radius:6px; background:#101626; color:#eef2ff; font-size:10px; }
      .setting-apply { padding:5px 8px; border:1px solid #849cff; border-radius:6px; background:#344b87; color:#fff; font-size:9px; font-weight:750; cursor:pointer; white-space:nowrap; }
      .setting-apply:disabled { opacity:.55; cursor:wait; }
      .layout-order-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:6px; margin-top:4px; }
      .layout-order-option { display:grid; gap:6px; min-width:0; padding:8px 7px; border:1px solid #344765; border-radius:9px; background:linear-gradient(145deg,#182640,#121c30); color:#dce7ff; cursor:pointer; text-align:left; transition:border-color .15s,background .15s,transform .15s; }
      .layout-order-option:hover { border-color:#718bd0; background:#1c2d4b; transform:translateY(-1px); }
      .layout-order-option.active { border-color:#8da7ff; background:linear-gradient(145deg,#293d68,#1a2946); box-shadow:inset 0 0 0 1px #8298e833,0 0 12px #617dff18; }
      .layout-order-option:disabled,.layout-mode-button:disabled { opacity:.55; cursor:wait; transform:none; }
      .layout-order-label { display:none; }
      .layout-order-preview { display:grid; gap:3px; min-height:58px; align-items:stretch; }
      .layout-preview-column { display:flex; flex-direction:column; justify-content:center; gap:3px; min-width:0; padding:3px; border:1px solid #405274; border-radius:5px; background:#101a2c; overflow:hidden; }
      .layout-preview-screen { display:grid; place-items:center; flex:1; min-height:28px; border:1px solid #6683bd; border-radius:3px; background:linear-gradient(145deg,#29466f,#15253d); color:#dce8ff; font-size:12px; }
      .layout-preview-line { display:block; width:100%; height:3px; border-radius:3px; background:#7184a7; opacity:.8; }
      .layout-preview-line.short { width:58%; }
      .layout-preview-recommendation { display:flex; align-items:center; gap:3px; min-width:0; }
      .layout-preview-thumb { flex:0 0 35%; height:9px; border-radius:2px; background:linear-gradient(135deg,#6688b5,#304667); }
      .layout-preview-text { display:flex; flex:1; flex-direction:column; gap:2px; min-width:0; }
      .layout-preview-text:before,.layout-preview-text:after { content:""; display:block; height:2px; border-radius:2px; background:#7184a7; }
      .layout-preview-text:after { width:65%; opacity:.65; }
      .layout-actions-grid { display:grid; gap:6px; margin-top:4px; }
      .custom-setting-box { display:grid; gap:7px; width:100%; margin-top:5px; }
      .custom-setting-box textarea { width:100%; min-height:76px; resize:vertical; padding:7px; border:1px solid #465777; border-radius:7px; background:#101626; color:#eef2ff; font:10px/1.45 ui-monospace,Consolas,monospace; }
      .custom-setting-hint { color:#8fa0c2; font-size:9px; line-height:1.4; }
      .custom-setting-inline { display:flex; align-items:center; gap:6px; flex-wrap:wrap; }
      .custom-setting-inline label { display:flex; align-items:center; gap:4px; color:#cbd6ee; font-size:9px; }
      .custom-setting-inline input[type="text"],.custom-setting-inline input[type="number"] { width:60px; padding:5px; border:1px solid #465777; border-radius:6px; background:#101626; color:#eef2ff; font-size:10px; }
      .custom-setting-checks { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:6px; }
      .custom-setting-checks label { display:flex; align-items:center; gap:5px; color:#cbd6ee; font-size:9px; }
      .tabbed-preview { display:flex; gap:3px; width:100%; padding:5px; border:1px solid #405274; border-radius:7px; background:#101a2c; }
      .tabbed-preview span { flex:1; min-width:0; padding:6px 2px; border:1px solid #52698e; border-radius:5px; color:#dce7ff; background:#1b2a45; font-size:8px; text-align:center; white-space:nowrap; overflow:hidden; }
      .tabbed-preview span:first-child { background:#405b91; border-color:#8da7ff; color:#fff; }
      .wallpaper-preview { display:block; width:100%; max-height:110px; object-fit:cover; border:1px solid #405274; border-radius:8px; background:#101626; }
      .wallpaper-file { width:100%; color:#cbd6ee; font-size:9px; }

      .layout-action-group { display:grid; grid-template-columns:minmax(0,1fr) auto; align-items:center; gap:7px; padding:7px; border:1px solid #30415f; border-radius:8px; background:#141f34; }
      .layout-action-name { min-width:0; color:#dce7ff; font-size:10px; font-weight:800; }
      .layout-action-buttons { display:flex; gap:4px; }
      .layout-mode-button { min-width:52px; padding:5px 7px; border:1px solid #405274; border-radius:6px; background:#1a2943; color:#c8d7f4; font-size:9px; font-weight:800; cursor:pointer; }
      .layout-mode-button.active.remove { border-color:#e36b7d; background:#512a3a; color:#ffe3e8; box-shadow:0 0 10px #e36b7d22; }
      .layout-mode-button.active.hide { border-color:#71a9f4; background:#263f63; color:#e1efff; box-shadow:0 0 10px #71a9f422; }
      .setting-row select:disabled { opacity:.55; }
      .tabs { display:flex; gap:5px; }
      .tab { flex:1; padding:7px 5px; border:1px solid #2e3c5b; border-radius:8px;
        background:#18233b; color:#aebcdb; font-size:10px; font-weight:800; cursor:pointer; }
      .tab.active { background:#344b87; border-color:#849cff; color:white; }
      .tab[data-tab="modules"] { color:#8bd6e8; border-color:#315d76; background:#172b3d; }
      .tab[data-tab="about"] { color:#c5a1e8; border-color:#624879; background:#2a2039; }
      .tab[data-tab="modules"].active { background:linear-gradient(120deg,#245a86,#287e9b); border-color:#62b8d4; color:white; }
      .tab[data-tab="about"].active { background:linear-gradient(120deg,#5b3d82,#814f87); border-color:#bd8bd0; color:white; }

      .section { display:flex; flex-direction:column; gap:6px; }
      .section[hidden] { display:none; }
      .section-title { display:flex; align-items:center; gap:6px; margin:3px 1px 0;
        color:#9eafd4; font-size:10px; font-weight:900; letter-spacing:.55px; text-transform:uppercase; }
      .section-title:after { content:""; height:1px; flex:1; background:#293954; }
      button.section-title { width:100%; padding:3px 1px 0; border:0; background:transparent; text-align:left; cursor:pointer; }
      .section-title .collapse-mark { margin-left:auto; color:#8fa2c8; font-size:12px; }
      .about-sections { display:grid; gap:9px; padding:0; border:0; background:transparent; color:#b2c1e2; font-size:10px; line-height:1.55; }
      .other-accordion { display:flex; flex-direction:column; gap:7px; padding:0; border:0; border-radius:0; background:transparent; }
      .other-accordion + .other-accordion { padding-top:9px; border-top:1px solid #293954; }
      .other-accordion-toggle { display:flex; align-items:center; width:100%; padding:4px 0; border:0; background:transparent; color:#dce7ff; text-align:left; cursor:pointer; }
      .other-accordion-toggle:after { content:none; }
      .other-accordion-content[hidden] { display:none !important; }
      .about-sections[hidden] { display:none !important; }
      .active-toggle-button { align-self:center; flex:0 0 31px; width:31px; height:29px; margin:0; padding:3px; line-height:0; vertical-align:middle; }
      .module-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:5px; }
      .module-grid[hidden],.new-dot[hidden] { display:none !important; }
      .module-card { position:relative; display:flex; align-items:center; gap:6px; min-width:0;
        min-height:42px; padding:6px 7px; border:1px solid #2b3a57; border-radius:9px;
        background:#151f34; transition:border-color .15s,background .15s; cursor:pointer; }
      .module-card:hover { border-color:#718bd0; background:#1b2945; }
      .module-card.selected { border-color:#8298e8; background:#202e4d; box-shadow:inset 0 0 0 1px #8298e833; }
      .module-card[hidden] { display:none !important; }
      .module-name { flex:1; min-width:0; color:#e8efff; font-size:10px; font-weight:750; line-height:1.3;
        background:transparent; border:0; padding:0; text-align:left; cursor:pointer; }
      .module-name:focus-visible,.pin:focus-visible,.order:focus-visible,.tab:focus-visible {
        outline:2px solid #8c9cff; outline-offset:2px; }
      .new-dot { display:inline-block; width:6px; height:6px; margin-left:4px; border-radius:50%; background:#f04444;
        vertical-align:middle; box-shadow:0 0 0 2px #f0444422; }
      .pin { flex:0 0 21px; width:21px; height:23px; padding:0; border:0; border-radius:6px;
        background:transparent; color:#7f91b5; cursor:pointer; font-size:13px; }
      .pin:hover,.pin.active { color:#ffc75e; background:#3a321f; }
      .switch { position:relative; flex:0 0 29px; width:29px; height:17px; }
      .switch input { position:absolute; width:1px; height:1px; opacity:0; }
      .track { position:absolute; inset:0; border:1px solid #53617a; border-radius:20px; background:#26334a; cursor:pointer; transition:.18s; }
      .track:before { content:""; position:absolute; left:2px; top:2px; width:11px; height:11px; border-radius:50%; background:#aebbd0; transition:.18s; }
      .switch input:checked + .track { background:#2769bd; border-color:#438be2; }
      .switch input:checked + .track:before { transform:translateX(12px); background:white; }
      .switch input:focus-visible + .track { outline:2px solid #8c9cff; outline-offset:2px; }
      .switch input:disabled + .track { opacity:.5; cursor:wait; }
      .pin-order { display:flex; gap:2px; margin-left:2px; }
      .order { width:19px; height:22px; padding:0; border:1px solid #354663; border-radius:5px;
        background:#1c2944; color:#b8c8e7; cursor:pointer; font-size:10px; }
      .order:disabled { opacity:.25; cursor:default; }
      .empty { grid-column:1/-1; padding:12px 8px; text-align:center; color:#93a4c7;
        border:1px dashed #334463; border-radius:9px; font-size:10px; }
      .about-card { display:grid; gap:9px; padding:10px; border:1px solid #2b3a57; border-radius:10px;
        background:#151f34; color:#b2c1e2; font-size:10px; line-height:1.55; }
      .about-card[hidden] { display:none; }
      .api-title { color:#e8efff; font-size:11px; font-weight:800; }
      .diagnostics-content { display:grid; gap:7px; }
      .diagnostics-actions { display:flex; flex-wrap:wrap; gap:6px; }
      .diagnostics-output { max-height:280px; overflow:auto; margin:0; padding:8px; border-radius:7px; background:#0d1524; color:#cbd8ef; font:9px/1.55 ui-monospace,Consolas,monospace; white-space:pre-wrap; overflow-wrap:anywhere; }
      .diagnostics-button { justify-self:start; padding:6px 9px; border:1px solid #52698d; border-radius:7px; background:#26395e; color:#eef2ff; font-size:9px; font-weight:800; cursor:pointer; }
      .diagnostics-button:disabled { opacity:.55; cursor:wait; }
      .shortcut-group { display:grid; gap:5px; }
      .shortcut-heading { color:#e8efff; font-size:11px; font-weight:800; }
      .shortcut-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:5px; }
      .shortcut-button { min-width:0; padding:7px 6px; border:1px solid #3a4c70; border-radius:7px; background:#1c2944; color:#eaf0ff; font-size:9px; font-weight:700; cursor:pointer; text-align:center; }
      .shortcut-button:hover { background:#26395e; border-color:#718bd0; }
      .setting-value { color:#f0c76a; font-weight:800; font-variant-numeric:tabular-nums; }
      .setting-inline-action { display:flex; align-items:center; gap:7px; margin-left:auto; }
      .setting-icon-action { width:25px; height:23px; padding:0; border:1px solid #465777; border-radius:6px; background:#1c2944; color:#eaf0ff; font-size:13px; font-weight:800; cursor:pointer; }
      .setting-icon-action:disabled { opacity:.5; cursor:wait; }
      .subscription-settings { display:grid;grid-template-columns:1fr;gap:8px;padding:2px 0;border:0;border-radius:0;background:transparent; }
      .module-control-center{display:grid;gap:8px;padding:0;border:0;border-radius:0;background:transparent;box-shadow:none}
       .module-control-center[data-module="youtube-redux"]{grid-template-columns:minmax(0,1fr);gap:8px}
       .module-control-center[data-module="youtube-redux"] .module-control-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;overflow:visible;padding:1px 0}
       .module-control-center[data-module="youtube-redux"] .module-control-tab{display:grid;grid-template-columns:16px minmax(0,1fr);align-items:center;gap:5px;width:100%;min-width:0;min-height:34px;padding:6px 7px;text-align:left;white-space:normal;border-radius:8px;font-size:9.5px;line-height:1.2}
       .module-control-center[data-module="youtube-redux"] .module-control-tab .category-name{min-width:0;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
       .module-control-center[data-module="youtube-redux"] .module-control-content{min-width:0}
       .module-control-center[data-module="youtube-redux"] .module-control-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
       .module-control-center[data-module="youtube-redux"] .module-control-card{min-height:48px;padding:7px 8px;gap:5px;border-radius:8px}
       .module-control-center[data-module="youtube-redux"] .module-control-label{font-size:10.5px;line-height:1.35}
       .module-control-center[data-module="youtube-redux"] .module-control-toggle{font-size:9.5px}
       .module-control-center[data-module="youtube-redux"] .module-control-card select{font-size:9px;min-height:26px;padding:4px 6px}
       .module-control-switch{position:relative;display:block;flex:0 0 34px;width:34px;height:19px;cursor:pointer}
       .module-control-switch input{position:absolute;width:1px;height:1px;margin:0;opacity:0}
       .module-control-switch-track{position:absolute;inset:0;border:1px solid #53617a;border-radius:20px;background:#26334a;transition:background .15s,border-color .15s}
       .module-control-switch-track:before{content:"";position:absolute;left:2px;top:2px;width:13px;height:13px;border-radius:50%;background:#aebbd0;transition:transform .15s,background .15s}
       .module-control-switch input:checked + .module-control-switch-track{background:#2769bd;border-color:#438be2}
       .module-control-switch input:checked + .module-control-switch-track:before{transform:translateX(15px);background:#fff}
       .module-control-switch input:focus-visible + .module-control-switch-track{outline:2px solid #8c9cff;outline-offset:2px}
       .module-control-switch input:disabled + .module-control-switch-track{opacity:.5;cursor:wait}
       .module-view-tag{flex:0 0 auto;padding:3px 5px;border:1px solid #405274;border-radius:5px;color:#9fb4d8;font-size:8px;font-weight:800;letter-spacing:.3px}
      .module-control-tabs{display:flex;flex-wrap:nowrap;gap:4px;padding:0;overflow-x:auto;scrollbar-width:thin}
      .module-control-tab{flex:0 0 auto;min-width:0;min-height:25px;padding:4px 7px;border:1px solid #405779;border-radius:7px;background:#17243a;color:#b9c9e6;font-size:9px;font-weight:800;cursor:pointer;white-space:nowrap;transition:border-color .15s,background .15s}
      .module-control-tab:hover{border-color:#8ca9e6}
      .module-control-tab.active{border-color:#9ab7ff;background:linear-gradient(135deg,#355b91,#51427d);color:#fff;box-shadow:0 2px 7px #365da833}
      .module-control-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}
       .module-control-grid[data-group="Kategoriler"]{grid-template-columns:repeat(2,minmax(0,1fr))}
       .module-control-grid[data-group="Kategoriler"] .module-control-card{min-height:48px;padding:7px 8px}
       .module-control-grid[data-group="Kategoriler"] .module-control-label{font-size:10.5px}
      .module-control-card{position:relative;display:grid;align-content:center;gap:5px;min-width:0;min-height:48px;padding:7px 8px;border:1px solid #354e73;border-radius:9px;background:linear-gradient(145deg,#1b2b45,#142137);box-shadow:inset 0 1px 0 #ffffff08;transition:border-color .15s,background .15s}
      .module-control-card:hover,.module-control-card:focus-within{border-color:#83a5ed;background:linear-gradient(145deg,#263e63,#1a2b45)}
      .module-control-card.full{grid-column:1/-1;min-height:0}
      .module-control-label{color:#edf4ff;font-size:10.5px;font-weight:800;line-height:1.35}\n      .module-control-hint{display:none!important}
      .module-control-card:focus-within .module-control-hint{color:#c0cee8}
.custom-setting-hint{display:none!important}
      .module-control-card select,.module-control-card input[type=color]{width:100%;min-width:0;min-height:30px;padding:6px 8px;border:1px solid #52698d;border-radius:7px;background:#101a2d;color:#edf3ff;font-size:10px}
      .module-control-toggle{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:21px;color:#d5e0f4;font-size:10px;font-weight:750;cursor:default}
      .module-control-toggle input{appearance:none;position:relative;width:29px;height:16px;flex:0 0 29px;margin:0;border:1px solid #60718d;border-radius:20px;background:#35445d;cursor:pointer;transition:.18s}
      .module-control-toggle input:before{content:"";position:absolute;top:2px;left:2px;width:10px;height:10px;border-radius:50%;background:#d5deed;transition:.18s}
      .module-control-toggle input:checked{border-color:#54b9a1;background:#16876e}
      .module-control-toggle input:checked:before{transform:translateX(13px);background:#fff}
      .subscription-settings .setting-row{min-height:48px;padding:9px 10px;border:1px solid #405779;border-radius:9px;background:linear-gradient(120deg,#1a2b45,#17243a);gap:9px}
      .subscription-action-card{min-height:34px;padding:5px 7px;gap:6px;border:1px solid #405779;border-radius:7px;background:linear-gradient(120deg,#1a2b45,#17243a)}
      .subscription-action-card .setting-apply{min-height:24px;padding:4px 7px;font-size:8.5px}
      .subscription-action-card [aria-hidden="true"]{font-size:12px!important}
      .wallpaper-editor-card{padding:10px;border:1px solid #3b5276;border-radius:11px;background:linear-gradient(145deg,#1d304d,#16243a)}
      .auto-like-settings{padding:9px;border:1px solid #3b5276;border-radius:11px;background:linear-gradient(145deg,#1d304d,#16243a)}
      .other-accordion{gap:5px;padding:0;border:0;border-radius:0;background:transparent}
      .other-accordion + .other-accordion{padding-top:5px;border-top:1px solid #293954}
      .other-accordion-toggle{min-height:27px;padding:4px 7px;border:1px solid #354b6b;border-radius:7px;background:#17243a;color:#edf4ff;font-size:9px;font-weight:800}
      .other-accordion-toggle:hover{border-color:#88a7ed;background:#263e63}
      .identity-service{display:grid;gap:6px;padding:7px;border:1px solid #354e73;border-radius:8px;background:#14233a}
      .subscription-settings .setting-row { align-items:center; }
      .api-description { margin:0; color:#aebcdb; }
      .api-description[hidden] { display:none; }
      .api-title-row { display:flex; align-items:center; gap:6px; }
      .api-input { width:100%; min-width:0; padding:8px 9px; border:1px solid #465777; border-radius:7px;
        background:#101626; color:#eef2ff; font-size:11px; }
      .api-actions { display:flex; flex-wrap:wrap; gap:4px; }
      .api-action { padding:5px 7px; border:1px solid #465777; border-radius:6px;
        background:#1c2944; color:#eef2ff; font-size:9px; line-height:1.2; font-weight:700; cursor:pointer; white-space:nowrap; }
      .api-action.primary { background:#344b87; border-color:#849cff; }
      .api-action:disabled { opacity:.55; cursor:wait; }
      .footer { flex:0 0 auto; min-height:34px; padding:7px 11px; border-top:1px solid #263650; background:#0d1729; }
      .status { color:#a8b8d0; font-size:10px; line-height:1.4; overflow-wrap:anywhere; }
      .status-action { display:inline-block; margin-top:5px; padding:5px 8px; border:1px solid #3a4c70;
        border-radius:7px; background:#1c2944; color:#eaf0ff; font-size:10px; font-weight:700; cursor:pointer; }
      .status-action:hover { background:#26395e; border-color:#718bd0; }
      .panel.minimized { height:auto; min-height:0; }
      .panel.minimized .body,.panel.minimized .footer { display:none; }
      @media(max-width:360px) { .panel { right:8px; bottom:8px; width:calc(100vw - 16px); height:auto; max-height:calc(100vh - 16px); min-height:260px; }
        .module-grid { grid-template-columns:1fr; } .creator-top { flex-wrap:wrap; } .search { flex-basis:100%; } }
    `;

    const panel = document.createElement("section");
    panel.className = "panel";
    panel.hidden = true;
    panel.setAttribute("aria-label", "YouTube Master Hub");

    const head = document.createElement("header");
    head.className = "head";
    const brand = document.createElement("div");
    brand.className = "brand";
    const brandTitleRow = document.createElement("div");
    brandTitleRow.className = "brand-title-row";
    const brandTitle = document.createElement("strong");
    brandTitle.textContent = "✦ YouTube Master Hub";
    const versionInfoButton = document.createElement("button");
    versionInfoButton.type = "button";
    versionInfoButton.className = "version-info-button";
    versionInfoButton.textContent = "i";
    versionInfoButton.title = "Sürüm bilgisi: " + version;
    versionInfoButton.setAttribute("aria-label", "Sürüm bilgisi");
    const versionInfo = document.createElement("span");
    versionInfo.className = "version-info";
    versionInfo.textContent = "Sürüm " + version;
    versionInfo.hidden = true;
    versionInfoButton.addEventListener("click", () => { versionInfo.hidden = !versionInfo.hidden; });
    const activeToggleButton = document.createElement("button");
    activeToggleButton.type = "button";
    activeToggleButton.className = "icon active-toggle-button";
    activeToggleButton.style.cssText = "width:31px;height:29px;padding:3px;display:inline-flex;align-items:center;justify-content:center;align-self:center;flex:0 0 31px;line-height:0;vertical-align:middle;margin:0;";
    const updateActiveToggle = active => {
      state.active = active !== false;
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 18 18");
      svg.setAttribute("width", "18");
      svg.setAttribute("height", "18");
      svg.setAttribute("aria-hidden", "true");
      if (state.active) {
        for (const x of [4.5, 10.3]) {
          const bar = document.createElementNS("http://www.w3.org/2000/svg", "rect");
          bar.setAttribute("x", String(x)); bar.setAttribute("y", "3.5");
          bar.setAttribute("width", "3.2"); bar.setAttribute("height", "11");
          bar.setAttribute("rx", "1"); bar.setAttribute("fill", "currentColor");
          svg.append(bar);
        }
      } else {
        const play = document.createElementNS("http://www.w3.org/2000/svg", "path");
        play.setAttribute("d", "M5.2 3.6a.8.8 0 0 1 1.2-.7l8.1 5.3a.95.95 0 0 1 0 1.6l-8.1 5.3a.8.8 0 0 1-1.2-.7z");
        play.setAttribute("fill", "currentColor");
        svg.append(play);
      }
      activeToggleButton.replaceChildren(svg);
      activeToggleButton.title = state.active
        ? "Master Hub aktif — pasifleştirmek için tıklayın"
        : "Master Hub pasif — etkinleştirmek için tıklayın";
      activeToggleButton.setAttribute("aria-label", state.active ? "Master Hub'ı pasif yap" : "Master Hub'ı etkinleştir");
      activeToggleButton.setAttribute("aria-pressed", String(state.active));
      panel.classList.toggle("passive", !state.active);
      const focusWasInBody = body.contains(shadow.activeElement);
      body.inert = !state.active;
      if (!state.active && focusWasInBody) activeToggleButton.focus({ preventScroll: true });
      body.setAttribute("aria-disabled", String(!state.active));
      refreshModuleControls();
    };
    activeToggleButton.addEventListener("click", async () => {
      activeToggleButton.disabled = true;
      try { await onSetActive(!state.active); }
      catch (error) { setStatus("Master Hub durumu değiştirilemedi: " + errorText(error, "Bilinmeyen hata")); }
      finally { activeToggleButton.disabled = false; }
    });
    brandTitleRow.append(brandTitle, versionInfoButton);
    const brandSubtitle = document.createElement("small");
    brandSubtitle.textContent = "YouTube deneyiminin kontrol merkezi";
    brand.append(brandTitleRow, brandSubtitle, versionInfo);

    const headActions = document.createElement("div");
    headActions.className = "head-actions";
    const minimize = document.createElement("button");
    minimize.className = "icon"; minimize.type = "button"; minimize.textContent = "−";
    minimize.title = "Paneli küçült"; minimize.setAttribute("aria-label", "Paneli küçült");
    const close = document.createElement("button");
    close.className = "icon"; close.type = "button"; close.textContent = "×";
    close.title = "Paneli kapat"; close.setAttribute("aria-label", "Paneli kapat");
    headActions.append(activeToggleButton, minimize, close);
    head.append(brand, headActions);

    // This panel is embedded in the site's existing main landmark.
    const body = document.createElement("div");
    body.className = "body";
    body.id = "ytmh-panel-body";
    minimize.setAttribute("aria-expanded", "true");
    minimize.setAttribute("aria-controls", body.id);

    const creator = document.createElement("section");
    creator.className = "creator";
    const creatorTop = document.createElement("div");
    creatorTop.className = "creator-top";
    const creatorName = document.createElement("strong");
    creatorName.className = "creator-name";
    creatorName.textContent = "by Robot efem360";
    const creatorAvatar = document.createElement("span");
    creatorAvatar.className = "creator-avatar";
    creatorAvatar.textContent = "🤖";
    creatorAvatar.setAttribute("aria-hidden", "true");
    const search = document.createElement("input");
    search.className = "search"; search.type = "search";
    search.placeholder = "⌕ Özellik ara";
    search.setAttribute("aria-label", "Özelliklerde ara");
    search.autocomplete = "off";
    creatorTop.append(creatorAvatar, creatorName, search);
    const detail = document.createElement("div");
    detail.className = "detail";
    detail.id = "ytmh-panel-detail";
    const detailTitle = document.createElement("h2");
    detailTitle.className = "detail-title";
    detailTitle.tabIndex = -1;
    detailTitle.textContent = "YouTube deneyimin, senin kontrolünde";
    const detailText = document.createElement("p");
    detailText.className = "detail-text";
    detailText.textContent = "Bir özelliğin kartına tıklayarak ayrıntılı açıklamasını görüntüleyebilirsin. Anahtarlar özelliği doğrudan açar veya kapatır. Sabitlemek istediklerini yıldızla işaretle.";
    const settingsBox = document.createElement("div");
    settingsBox.className = "settings-box";
    detail.append(detailTitle, detailText, settingsBox);
    creator.append(creatorTop, detail);

    const tabs = document.createElement("nav");
    tabs.className = "tabs";
    tabs.setAttribute("aria-label", "Panel bölümleri");
    const modulesTab = document.createElement("button");
    modulesTab.className = "tab active"; modulesTab.type = "button"; modulesTab.dataset.tab = "modules"; modulesTab.textContent = "Özellikler";
    const aboutTab = document.createElement("button");
    aboutTab.className = "tab"; aboutTab.type = "button"; aboutTab.dataset.tab = "about"; aboutTab.textContent = "Diğer";
    modulesTab.setAttribute("aria-pressed", "true");
    aboutTab.setAttribute("aria-pressed", "false");
    tabs.append(modulesTab, aboutTab);

    const moduleView = document.createElement("div");
    moduleView.className = "section";
    moduleView.id = "ytmh-panel-modules";
    modulesTab.setAttribute("aria-controls", moduleView.id);
    const pinnedSection = document.createElement("section");
    pinnedSection.className = "section";
    const pinnedTitle = document.createElement("h3");
    pinnedTitle.className = "section-title"; pinnedTitle.textContent = "📌"; pinnedTitle.title = "Sabit özellikler"; pinnedTitle.setAttribute("aria-label", "Sabit özellikler");
    const pinnedList = document.createElement("div");
    pinnedList.className = "module-grid";
    pinnedSection.append(pinnedTitle, pinnedList);
    moduleView.append(pinnedSection);

    const categoryRoot = document.createElement("div");
    categoryRoot.className = "section";
    moduleView.append(categoryRoot);

    const about = document.createElement("section");
    about.hidden = true;
    about.className = "about-sections";
    about.id = "ytmh-panel-other";
    aboutTab.setAttribute("aria-controls", about.id);
    const apiTitleRow = document.createElement("div");
    apiTitleRow.className = "api-title-row";
    const apiTitle = document.createElement("strong");
    apiTitle.className = "api-title";
    apiTitle.textContent = "Ortak API anahtarı";
    const apiInfoButton = document.createElement("button");
    apiInfoButton.type = "button";
    apiInfoButton.className = "api-info-button";
    apiInfoButton.textContent = "i";
    apiInfoButton.title = "API anahtarı hakkında bilgi";
    apiInfoButton.setAttribute("aria-label", "API anahtarı hakkında bilgi");
    const apiDescription = document.createElement("p");
    apiDescription.className = "api-description";
    apiDescription.textContent = "API anahtarı isteyen özellikler anahtarı yalnızca bu ortak ayardan alır. Anahtar tarayıcının eklenti depolamasında saklanır; şifrelenmez ve YouTube'a otomatik olarak gönderilmez.";
    apiDescription.hidden = true;
    apiInfoButton.addEventListener("click", () => { detailTitle.textContent = "Ortak API Anahtarı"; detailText.textContent = apiDescription.textContent; });
    apiTitleRow.append(apiTitle, apiInfoButton);
    const apiInput = document.createElement("input");
    apiInput.className = "api-input";
    apiInput.type = "password";
    apiInput.autocomplete = "off";
    apiInput.spellcheck = false;
    apiInput.placeholder = "API anahtarını gir";
    apiInput.setAttribute("aria-label", "Ortak API anahtarı");
    const apiActions = document.createElement("div");
    apiActions.className = "api-actions";
    const apiSave = document.createElement("button");
    apiSave.type = "button"; apiSave.className = "api-action primary"; apiSave.textContent = "Kaydet";
    const apiPaste = document.createElement("button");
    apiPaste.type = "button"; apiPaste.className = "api-action"; apiPaste.textContent = "Yapıştır";
    const apiClear = document.createElement("button");
    apiClear.type = "button"; apiClear.className = "api-action"; apiClear.textContent = "Temizle";
    const apiReveal = document.createElement("button");
    apiReveal.type = "button"; apiReveal.className = "api-action"; apiReveal.textContent = "Göster";
    apiReveal.setAttribute("aria-label", "API anahtarını göster");
    apiActions.append(apiSave, apiPaste, apiClear, apiReveal);
    const makeOtherAccordion = (title, content) => {
      const section = document.createElement("section");
      section.className = "other-accordion";
      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "section-title other-accordion-toggle";
      toggle.setAttribute("aria-expanded", "false");
      const label = document.createElement("span");
      label.textContent = title;
      const mark = document.createElement("span");
      mark.className = "collapse-mark";
      mark.textContent = "＋";
      toggle.append(label, mark);
      content.classList.add("other-accordion-content");
      content.hidden = true;
      toggle.addEventListener("click", () => {
        content.hidden = !content.hidden;
        toggle.setAttribute("aria-expanded", String(!content.hidden));
        mark.textContent = content.hidden ? "＋" : "−";
        const descriptions = {
          "Ortak API Anahtarı": "API anahtarı isteyen özellikler ortak anahtarı kullanır. Anahtar tarayıcının eklenti depolamasında tutulur; şifrelenmez ve YouTube'a otomatik gönderilmez.",
          "Hızlı Erişim": "YouTube'un İzleme Geçmişi gibi sık kullanılan sayfalarına buradan doğrudan geçiş yapabilirsin.",
          "Performans ve senkronizasyon ölçümü": "10 saniyelik örnekleme ile ana iş parçacığı gecikmesini, kare sürelerini, uzun görevleri, JavaScript heap kullanımını ve eklenti DOM gözlemcilerini raporlar. CPU yüzdesi olarak yorumlanmamalıdır."
        };
        detailTitle.textContent = title;
        detailText.textContent = descriptions[title] || (title + " bölümündeki kısayolları ve ayarları yönetir.");
      });
      section.append(toggle, content);
      return section;
    };
    const apiContent = document.createElement("div");
    apiContent.append(apiTitleRow, apiInput, apiActions);
    const apiSection = makeOtherAccordion("Ortak API Anahtarı", apiContent);
    const shortcutContent = document.createElement("div");
    const shortcutHeading = document.createElement("strong"); shortcutHeading.className = "shortcut-heading"; shortcutHeading.textContent = "Hızlı Erişim";
    const shortcutGrid = document.createElement("div"); shortcutGrid.className = "shortcut-grid";
    const historyButton = document.createElement("button"); historyButton.type = "button"; historyButton.className = "shortcut-button";
    historyButton.textContent = "İzleme Geçmişi"; historyButton.addEventListener("click", () => location.assign("/feed/history"));
    shortcutGrid.append(historyButton);
    shortcutContent.append(shortcutGrid);
    const shortcuts = makeOtherAccordion("Hızlı Erişim", shortcutContent);
    const backupContent = document.createElement("div");
    const backupDescription = document.createElement("p"); backupDescription.className = "api-description";
    backupDescription.textContent = "Panel ayarları ve yerel veriler JSON dosyası olarak yedeklenir. Ortak API anahtarı da dosyaya dahil olabilir; dosyayı güvenli saklayın.";
    const backupActions = document.createElement("div"); backupActions.className = "api-actions";
    const exportSettingsButton = document.createElement("button"); exportSettingsButton.type = "button";
    exportSettingsButton.className = "api-action primary"; exportSettingsButton.textContent = "Dışa Aktar";
    const importSettingsButton = document.createElement("button"); importSettingsButton.type = "button";
    importSettingsButton.className = "api-action"; importSettingsButton.textContent = "İçe Aktar";
    const importFileInput = document.createElement("input"); importFileInput.type = "file";
    importFileInput.accept = ".json,application/json"; importFileInput.hidden = true;
    exportSettingsButton.addEventListener("click", async () => {
      exportSettingsButton.disabled = true;
      try {
        if (typeof storage?.getAll !== "function") throw new Error("Ayar deposu dışa aktarmayı desteklemiyor.");
        const settings = portableBackupSettings(await storage.getAll());
        // Preference ownership describes this browser's original cookie, not
        // portable configuration. Do not export it to another profile.
        for (const key of globalThis.YTMH.youtubePreferenceOwnershipKeys || []) delete settings[key];
        const backup = { format: "youtube-master-hub-settings", schemaVersion: 1, appVersion: version, exportedAt: new Date().toISOString(), settings };
        const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "youtube-master-hub-settings-" + new Date().toISOString().slice(0, 10) + ".json";
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setStatus("Ayarlar JSON dosyasına aktarıldı.");
      } catch (error) {
        setStatus("Ayarlar dışa aktarılamadı: " + errorText(error, "Bilinmeyen hata"));
      } finally { exportSettingsButton.disabled = false; }
    });
    importSettingsButton.addEventListener("click", () => importFileInput.click());
    importFileInput.addEventListener("change", async () => {
      const file = importFileInput.files?.[0];
      if (!file) return;
      importSettingsButton.disabled = true;
      try {
        const parsed = JSON.parse(await file.text());
        let importedSettings;
        let importedVersion;
        if (parsed && parsed.format === "youtube-master-hub-settings" && parsed.schemaVersion === 1 &&
            parsed.settings && typeof parsed.settings === "object" && !Array.isArray(parsed.settings)) {
          importedSettings = parsed.settings;
          importedVersion = parsed.appVersion;
        } else if (parsed && typeof parsed === "object" && !Array.isArray(parsed) &&
                   !("format" in parsed) && !("settings" in parsed)) {
          importedSettings = parsed;
        } else {
          throw new Error("Dosya biçimi veya sürümü desteklenmiyor.");
        }
        if (!window.confirm("Mevcut tüm Master Hub ayarları içe aktarılan dosyayla değiştirilecek. Dosyada ortak API anahtarı ve abonelik verileri bulunabilir. Devam edilsin mi?")) return;
        if (typeof storage?.replaceAll !== "function") throw new Error("Ayar deposu içe aktarmayı desteklemiyor.");
        const replacement = portableBackupSettings(importedSettings);
        // Keep this profile's rollback state, never accept it from a backup.
        for (const key of globalThis.YTMH.youtubePreferenceOwnershipKeys || []) {
          delete replacement[key];
          const current = await storage.get(key, null);
          if (current !== null) replacement[key] = current;
        }
        delete replacement["panel.settingsSourceVersion"];
        delete replacement["panel.importBadgePending"];
        delete replacement["panel.importBadgeOpened"];
        delete replacement["panel.importBadgeSource"];
        delete replacement["panel.importBadgeRelease"];
        if (globalThis.YTMH.compareVersions(importedVersion, version) === -1) {
          replacement["panel.settingsSourceVersion"] = importedVersion;
          replacement["panel.importBadgeRelease"] = version;
        }
        await storage.replaceAll(replacement);
        setStatus("Ayarlar içe aktarıldı. Yeni ayarların tamamını uygulamak için sekme yenilenecek.");
        location.reload();
      } catch (error) {
        setStatus("Ayarlar içe aktarılamadı: " + errorText(error, "Geçersiz dosya."));
      } finally {
        importSettingsButton.disabled = false;
        importFileInput.value = "";
      }
    });
    backupActions.append(exportSettingsButton, importSettingsButton);
    backupContent.append(backupActions, importFileInput);
    const backupSection = makeOtherAccordion("Ayarları İçe-Dışa Aktar", backupContent);
    const showBackupHelp = () => { detailTitle.textContent = "Ayarları İçe-Dışa Aktar"; detailText.textContent = backupDescription.textContent; };
    backupSection.addEventListener("click", showBackupHelp);
    const identityContent = document.createElement("div");
    function makeServiceIdentityEditor(service, serviceLabel) {
      const group = document.createElement("section");
      group.className = "identity-service";
      const heading = document.createElement("strong");
      heading.className = "shortcut-heading";
      heading.textContent = serviceLabel;
      const publicLabel = document.createElement("label");
      publicLabel.className = "api-description";
      publicLabel.textContent = serviceLabel + " Public User ID";
      const publicControls = document.createElement("div");
      publicControls.className = "api-actions";
      const publicInput = document.createElement("input");
      publicInput.className = "api-input";
      publicInput.type = "text";
      publicInput.readOnly = true;
      publicInput.autocomplete = "off";
      publicInput.spellcheck = false;
      publicInput.placeholder = "Hesaplanıyor...";
      publicInput.setAttribute("aria-label", publicLabel.textContent);
      const copyButton = document.createElement("button");
      copyButton.type = "button";
      copyButton.className = "api-action";
      copyButton.textContent = "Kopyala";
      const localLabel = document.createElement("label");
      localLabel.className = "api-description";
      localLabel.textContent = serviceLabel + " yerel kimliği (özel — paylaşma)";
      const localControls = document.createElement("div");
      localControls.className = "api-actions";
      const localInput = document.createElement("input");
      localInput.className = "api-input";
      localInput.type = "password";
      localInput.autocomplete = "off";
      localInput.spellcheck = false;
      localInput.placeholder = "Mevcut yerel kimliği gir veya içe aktar";
      localInput.setAttribute("aria-label", localLabel.textContent);
      const revealButton = document.createElement("button");
      revealButton.type = "button";
      revealButton.className = "api-action";
      revealButton.textContent = "Göster";
      revealButton.addEventListener("click", () => {
        const reveal = localInput.type === "password";
        localInput.type = reveal ? "text" : "password";
        revealButton.textContent = reveal ? "Gizle" : "Göster";
      });
      localControls.append(localInput, revealButton);
      const actions = document.createElement("div");
      actions.className = "api-actions";
      const saveButton = document.createElement("button");
      saveButton.type = "button";
      saveButton.className = "api-action primary";
      saveButton.textContent = "Yerel kimliği kaydet";
      const regenerateButton = document.createElement("button");
      regenerateButton.type = "button";
      regenerateButton.className = "api-action";
      regenerateButton.textContent = "Yeni kimlik oluştur";
      actions.append(saveButton, regenerateButton);
      async function refresh() {
        const identity = globalThis.YTMH?.serviceIdentity;
        if (!identity) throw new Error("Ortak kullanıcı kimliği servisi yüklenemedi.");
        localInput.value = await identity.getLocal(storage, service);
        publicInput.value = await identity.getPublic(storage, service);
      }
      copyButton.addEventListener("click", async () => {
        try {
          if (!publicInput.value) await refresh();
          if (!publicInput.value) throw new Error("Public User ID henüz hesaplanmadı.");
          await navigator.clipboard.writeText(publicInput.value);
          setStatus(serviceLabel + " Public User ID panoya kopyalandı.");
        } catch (error) { setStatus("Kimlik kopyalanamadı: " + errorText(error, "Panoya erişilemedi.")); }
      });
      saveButton.addEventListener("click", async () => {
        saveButton.disabled = regenerateButton.disabled = true;
        try {
          const identity = globalThis.YTMH?.serviceIdentity;
          if (!identity) throw new Error("Ortak kullanıcı kimliği servisi yüklenemedi.");
          publicInput.value = await identity.setLocal(storage, service, localInput.value);
          setStatus(serviceLabel + " kimliği değiştirildi. Önceki katkılar eski kimlikte kalır.");
        } catch (error) { setStatus("Kimlik kaydedilemedi: " + errorText(error, "Geçersiz kimlik.")); }
        finally { saveButton.disabled = regenerateButton.disabled = false; }
      });
      regenerateButton.addEventListener("click", async () => {
        if (!window.confirm(serviceLabel + " için yeni kimlik oluşturulacak. Eski katkı geçmişin yeni kimliğe aktarılmaz. Devam edilsin mi?")) return;
        saveButton.disabled = regenerateButton.disabled = true;
        try {
          const identity = globalThis.YTMH?.serviceIdentity;
          if (!identity) throw new Error("Ortak kullanıcı kimliği servisi yüklenemedi.");
          publicInput.value = await identity.regenerate(storage, service);
          localInput.value = await identity.getLocal(storage, service);
          setStatus(serviceLabel + " için yeni Public User ID oluşturuldu.");
        } catch (error) { setStatus("Yeni kimlik oluşturulamadı: " + errorText(error, "Bilinmeyen hata")); }
        finally { saveButton.disabled = regenerateButton.disabled = false; }
      });
      publicControls.append(publicInput, copyButton);
      group.append(heading, publicLabel, publicControls, localLabel, localControls, actions);
      return { group, refresh };
    }
    const sponsorIdentity = makeServiceIdentityEditor("sponsorBlock", "SponsorBlock");
    const deArrowIdentity = makeServiceIdentityEditor("deArrow", "DeArrow");
    async function refreshIdentityUI() {
      await Promise.all([sponsorIdentity.refresh(), deArrowIdentity.refresh()]);
    }
    identityContent.append(sponsorIdentity.group, deArrowIdentity.group);
    const identitySection = makeOtherAccordion("SponsorBlock / DeArrow Kimlikleri", identityContent);
    const identityHelp = "SponsorBlock ve DeArrow upstream uygulamalarında kimlikler ayrı tutulur. Her servisin Public User ID değeri kendi özel yerel kimliğinden türetilir. Public ID doğrudan düzenlenemez; ilgili servisin yerel kimliğini içe aktararak veya yenileyerek değiştirebilirsin. Kimlik yenileme eski katkı geçmişini taşımaz.";
    const showIdentityHelp = () => { detailTitle.textContent = "SponsorBlock / DeArrow Kimlikleri"; detailText.textContent = identityHelp; };
    identitySection.addEventListener("click", showIdentityHelp);
    identitySection.querySelector(".other-accordion-toggle")?.addEventListener("click", () => {
      showIdentityHelp();
      if (!identityContent.hidden) refreshIdentityUI().catch(error => setStatus("Kullanıcı kimliği yüklenemedi: " + errorText(error, "Bilinmeyen hata")));
    });
    const diagnosticsContent = document.createElement("div");
    diagnosticsContent.className = "diagnostics-content";
    const diagnosticsDescription = document.createElement("p");
    diagnosticsDescription.className = "api-description";
    diagnosticsDescription.textContent = "10 saniyelik ölçüm; ana iş parçacığı zamanlayıcı gecikmesi, animasyon kare aralıkları, uzun görevler, JavaScript heap ve eklenti dünyasındaki DOM gözlemcilerini raporlar. Ölçüm sırasında sekmeyi görünür tutun.";
    const diagnosticsActions = document.createElement("div");
    diagnosticsActions.className = "diagnostics-actions";
    const diagnosticsButton = document.createElement("button");
    diagnosticsButton.type = "button";
    diagnosticsButton.className = "diagnostics-button";
    diagnosticsButton.textContent = "10 sn ölçüm başlat";
    const diagnosticsCopyButton = document.createElement("button");
    diagnosticsCopyButton.type = "button";
    diagnosticsCopyButton.className = "diagnostics-button";
    diagnosticsCopyButton.textContent = "Raporu kopyala";
    diagnosticsCopyButton.disabled = true;
    const diagnosticsOutput = document.createElement("pre");
    diagnosticsOutput.className = "diagnostics-output";
    diagnosticsOutput.textContent = "Henüz ölçüm alınmadı.";
    let lastDiagnosticsReport = "";
    diagnosticsButton.addEventListener("click", async () => {
      diagnosticsButton.disabled = true;
      diagnosticsCopyButton.disabled = true;
      diagnosticsCopyButton.textContent = "Raporu kopyala";
      lastDiagnosticsReport = "";
      diagnosticsButton.textContent = "10 saniye ölçülüyor…";
      diagnosticsOutput.textContent = "Ölçüm başladı. Bu sırada YouTube sekmesini görünür tutun ve normal kullanımınıza devam edin.";
      try {
        const id = globalThis.crypto?.randomUUID?.() || (Date.now().toString(36) + Math.random().toString(36).slice(2));
        const startedAt = Date.now();
        await storage.set("diagnostics.syncProbe", { id, startedAt });
        const performanceReport = await globalThis.YTMH?.Diagnostics?.measure?.({ durationMs: 10000 });
        if (!performanceReport) throw new Error("Performans ölçüm modülü yüklenmemiş.");
        await new Promise(resolve => setTimeout(resolve, 150));
        const all = await storage.getAll();
        const report = {
          reportFormat: "YTMH-Diagnostics-v1",
          extensionVersion: version,
          capturedAt: new Date().toISOString(),
          browser: {
            userAgent: navigator.userAgent,
            language: navigator.language || null,
            hardwareConcurrency: navigator.hardwareConcurrency || null,
            deviceMemoryGiB: Number.isFinite(navigator.deviceMemory) ? navigator.deviceMemory : null
          },
          page: {
            host: location.hostname,
            visibilityState: document.visibilityState
          },
          performance: performanceReport,
          crossTabSettingsSync: summarizeSyncProbe(all, id, startedAt),
          interpretation: [
            "CPU kullanım yüzdesi WebExtensions tarafından güvenilir ve taşınabilir biçimde sunulmadığı için raporlanmaz.",
            "Timer gecikmesi ve kare aralıkları ana iş parçacığı tepkiselliğinin göstergesidir; CPU yüzdesi değildir.",
            "MutationObserver sayıları yalnızca eklentinin izole content-script dünyasını kapsar; YouTube sayfasının kendi JavaScript dünyası dahil değildir.",
            "DOMMutationBus sayaçları yalnızca bu ortak bus üzerinden kaydedilmiş abonelikleri sayar.",
            "Arka plan sekmelerinde zamanlayıcı ve kare ölçümleri tarayıcı kısıtlamalarından etkilenebilir."
          ]
        };
        lastDiagnosticsReport = JSON.stringify(report, null, 2);
        diagnosticsOutput.textContent = lastDiagnosticsReport;
        diagnosticsCopyButton.disabled = false;
      } catch (error) {
        diagnosticsOutput.textContent = "Ölçüm alınamadı: " + errorText(error, "Bilinmeyen hata");
      } finally {
        diagnosticsButton.disabled = false;
        diagnosticsButton.textContent = "10 sn ölçüm başlat";
      }
    });
    diagnosticsCopyButton.addEventListener("click", async () => {
      if (!lastDiagnosticsReport) return;
      try {
        await navigator.clipboard.writeText(lastDiagnosticsReport);
        diagnosticsCopyButton.textContent = "Kopyalandı";
      } catch (error) {
        diagnosticsOutput.textContent += "\n\nRapor otomatik kopyalanamadı: " + errorText(error, "Tarayıcı pano izni vermedi.");
      }
    });
    diagnosticsActions.append(diagnosticsButton, diagnosticsCopyButton);
    diagnosticsContent.append(diagnosticsDescription, diagnosticsActions, diagnosticsOutput);
    const diagnosticsSection = makeOtherAccordion("Performans ve senkronizasyon ölçümü", diagnosticsContent);
    if (version === "0.1.0-dev.44") {
      const diagnosticsLabel = diagnosticsSection.querySelector(".other-accordion-toggle span");
      if (diagnosticsLabel) {
        const newDot = document.createElement("i");
        newDot.className = "new-dot";
        newDot.title = "Bu güncellemede yenilendi";
        diagnosticsLabel.append(newDot);
      }
    }
    about.append(shortcuts, identitySection, apiSection, backupSection, diagnosticsSection);

    const controls = new Map();
    const cards = new Map();
    const categories = new Map();
    const categoryOrder = ["Sabit", "Oynatıcı", "Abonelikler", "Görünüm ve kişiselleştirme", "İçerik kontrolü", "Kişiselleştirme", "Müzik", "Diğer"];

    function refreshModuleControls() {
      const prerequisitesReady = globalThis.YTMH_SUBSCRIPTIONS_ENABLED === true && globalThis.YTMH_SUBSCRIPTIONS_READY === true;
      for (const module of modules) {
        const control = controls.get(module.id);
        if (!control) continue;
        const allowed = module.requiresModule ? prerequisitesReady : module.canEnable !== false;
        control.checkbox.disabled = !state.active || !allowed;
        control.checkbox.title = !state.active
          ? "Master Hub pasif. Üstteki oynat düğmesiyle etkinleştirin."
          : (allowed ? "" : (module.disabledReason || "Önce Abonelik Ayarları bölümünü etkinleştirip abonelik listesini tamamlayın."));
      }
    }

    function setStatus(message, action = null) {
      status.replaceChildren(document.createTextNode(message));
      if (action) {
        const button = document.createElement("button");
        button.type = "button"; button.className = "status-action"; button.textContent = action.label;
        button.addEventListener("click", action.run, { once: true });
        status.append(document.createElement("br"), button);
      }
    }

    function updateDetail(module) {
      state.selected = module?.id || null;
      state.selectedSetting = null;
      detailTitle.textContent = module?.label || "YouTube deneyimin, senin kontrolünde";
      detailText.textContent = module
        ? (module.details || module.description || "Bu özellik için henüz ayrıntılı açıklama eklenmedi.")
        : "Bir özelliğin kartına tıklayarak ayrıntılı açıklamasını görüntüleyebilirsin. Ayar açıklamaları burada gösterilir; sabitlemek istediklerini yıldızla işaretle.";
      for (const [id, item] of cards) {
        item.card.classList.toggle("selected", id === state.selected);
        item.card.querySelector(".module-name")?.setAttribute("aria-pressed", String(id === state.selected));
      }
      renderSettings(module);
    }
    const settingDescriptions = {
      categories: "Hangi tür bölümlerin atlanacağını seçer. Yalnızca sponsor seçeneği sponsor tanıtımlarını hedefler; tüm kategoriler diğer desteklenen segmentleri de kapsar.",
      skipMode: "Otomatik seçilirse uygun bölümler kendiliğinden geçilir. Manuel seçilirse ekranda Atla düğmesi çıkar ve geçişi sen başlatırsın.",
      showNotices: "Bir bölüm atlandığında neden atlandığını gösterir ve 5 saniye boyunca Geri al seçeneği sunar.",
      previewbar: "Video ilerleme çubuğunda sponsor, giriş, bitiş ve diğer segmentleri renkli işaretlerle gösterir.",
      previewbarOpacity: "İlerleme çubuğundaki renkli segment işaretlerinin saydamlığını ayarlar.",
      muteSegments: "SponsorBlock tarafından sesi kapatılmak üzere işaretlenen bölümlerde videonun sesini geçici olarak kapatır.",
      keyboardShortcuts: "Alt+Shift+S ile uygun segmenti atlar; Alt+Shift+Z ile son geçişi geri alır.",
      videoAds: "YouTube oynatıcı yanıtlarındaki bilinen reklam alanlarını yalnızca ilgili player isteğinde temizler. Genel JSON.parse veya bütün ağ yanıtları izlenmez.",
      shortsAds: "Shorts oynatma sırası yanıtlarında reklam olarak işaretlenen kayıtları hedefli biçimde temizler.",
      networkRules: "YouTube sayfasından gelen bilinen pagead ve DoubleClick reklam isteklerini tarayıcının bildirimsel ağ kurallarıyla engeller. Video medya alanlarını topluca engellemez.",
      feedAds: "Ana sayfa, arama, öneriler ve oynatıcı üzerindeki bilinen reklam alanlarını CSS ile gizler.",
      autoSkip: "YouTube oynatıcısında Atla düğmesi görünür ve etkin olduğunda düğmeye bir kez basar. Sürekli zamanlayıcı kullanmaz.",
      stats: "Bu sekmede oynatıcı ve Shorts yanıtlarında reklam verisi temizlendiğinde sayacı artırır. Sayfa yenilenince sayaç sıfırlanır.",
      submissionEnabled: "Kapalıyken öneri formu ve katkı araçları oluşturulmaz. Açınca bu videoya segment önerisi hazırlayıp SponsorBlock'a gönderebilirsin.",
      titles: "DeArrow topluluk veritabanında onaylanmış alternatif video başlıklarını uygular.",
      thumbnails: "DeArrow topluluk veritabanındaki küçük resimleri uygular. Görsel bulunamazsa özgün YouTube resmi korunur.",
      fallback: "Topluluk küçük resmi yoksa rastgele video karesini kullanmayı dener. Orijinal seçeneği YouTube'un mevcut küçük resmini korur.",
      syncNow: "Abonelikler sayfasındaki kanalları tarar ve bulunan kanal kimliklerini yerel listeye kaydeder.",
      cancelSync: "Devam eden abonelik taramasını durdurur. O ana kadar kaydedilmiş kanal kayıtları korunur.",
      exportTxt: "Toplanan kanal listesini bilgisayarına TXT dosyası olarak indirir.",
      openSubscriptions: "YouTube'un kendi Abonelikler sayfasını açar.",
      percent: "Video seçilen izlenme yüzdesine ulaştığında Beğen düğmesine otomatik basar."
    };
    function showSettingInfo(setting, module) {
      state.selectedSetting = { moduleId: module.id, key: setting.key };
      detailTitle.textContent = setting.label || module.label;
      const categoryKey = setting.key?.startsWith("category.") ? setting.key.slice(9) : "";
      const categoryDescriptions = {
        sponsor: "Videonun içinde ücretli ürün veya hizmet tanıtımı yapılan bölümü atlar. Örneğin içerik üreticisinin bir markayı tanıttığı kısım.",
        selfpromo: "Kanal sahibinin kendi ürününü, mağazasını, üyeliğini veya başka bir kanalını tanıttığı bölümü atlar.",
        exclusive_access: "Yalnızca ücretli kanal üyelerine sunulan içerik veya üyelik avantajlarıyla ilgili bölümü atlar.",
        interaction: "Abone olma, beğenme, yorum yazma ya da bildirimleri açma çağrısı yapılan bölümü atlar.",
        intro: "Videonun başındaki tekrar eden logo, jenerik veya giriş animasyonunu atlar.",
        outro: "Videonun sonundaki kapanış konuşması, jenerik veya bitiş animasyonunu atlar.",
        preview: "Asıl içerikten önce gösterilen kısa ön izleme veya tanıtım bölümünü atlar.",
        hook: "Videonun başında merak uyandırmak için gösterilen, asıl konuya geçmeden önceki kısa giriş bölümünü atlar.",
        filler: "Asıl konuya katkı sağlamayan, gereksiz uzatılmış veya boş bekleme bölümünü atlar.",
        music_offtopic: "Videonun konusu dışında kalan müzik bölümünü atlar.",
        poi_highlight: "Önemli bir anı zaman çizelgesinde işaretler. Bu işaret tek başına bölümü atlamaz; videoda o ana kolayca gitmeni sağlar.",
        chapter: "Videodaki bir bölümün başlangıcını ve başlığını işaretler. Tek başına bölümü atlamaz; videonun bölümlere ayrılmasına yardımcı olur."
      };
      detailText.textContent = setting.description || setting.hint ||
        (categoryKey ? (categoryDescriptions[categoryKey] || "Bu kategoriye ait bölümlerin atlanmasını açar veya kapatır.") :
          settingDescriptions[setting.key] || module.details || (setting.label + " ayarının işlevini belirler."));
    }

    function renderModuleControlCenter(module) {
      const flattened = module.id === "youtube-redux";
      const groups = new Map();
      for (const setting of module.settings || []) {
        const group = setting.group || "Genel";
        if (!groups.has(group)) groups.set(group, []);
        groups.get(group).push(setting);
      }
      const root = document.createElement("div");
      root.className = "module-control-center";
      root.dataset.module = module.id;
      const tabs = document.createElement("nav");
      tabs.className = "module-control-tabs";
      tabs.setAttribute("aria-label", module.label + " ayar kategorileri");
      const content = document.createElement("div");
      content.className = "module-control-content";
      const groupViews = new Map();
      const groupIcons = {
        "Atlama": "⏭️", "Kategoriler": "🎨", "Görünüm": "🖼️", "Öneri gönder": "📨",
        "Reklam koruması": "🛡️", "Oynatıcı": "▶️", "Durum": "📊",
        "Görünüm ve yerleşim": "🎨", "Öğe ve içerik filtreleri": "🧹",
        "Video bilgileri": "ℹ️", "Oynatıcı ve video sayfası": "▶️",
        "Diğer": "⚙️", "Gelişmiş": "🛠️"
      };
      const groupDescriptions = {
        "Atlama": "SponsorBlock'un otomatik veya manuel atlama davranışını, bildirimlerini ve ses kapatma seçeneklerini yönetir.",
        "Kategoriler": "Hangi SponsorBlock segmentlerinin atlanacağını veya yalnızca zaman çizelgesinde gösterileceğini seçer.",
        "Görünüm": "Zaman çizelgesindeki segment işaretlerinin görünümünü ve opaklığını ayarlar.",
        "Öneri gönder": "Video segmenti önerisi göndermeyi açar veya kapatır. Kapalıyken katkı formu oluşturulmaz.",
        "Reklam koruması": "YouTube oynatıcı ve Shorts yanıtlarında hedefli reklam alanı filtrelerini yönetir.",
        "Oynatıcı": "Oynatıcı üzerindeki atlanabilir reklam düğmesinin otomatik geçilmesini yönetir.",
        "Durum": "Bu sekmede reklam yanıtı filtrelemesinin ölçülen sayaçlarını gösterir.",
        "Görünüm ve yerleşim": "YouTube logosu, avatarlar, kenar çubuğu, ana sayfa ve genel sayfa yerleşimi seçeneklerini düzenler.",
        "Öğe ve içerik filtreleri": "YouTube arayüzündeki düğmeleri, rafları, Shorts öğelerini, etiketleri ve istenmeyen içerik alanlarını gizler veya yönlendirir.",
        "Video bilgileri": "Beğeni değerleri, abone ve görüntülenme sayıları, yorum görünümü ve video bilgi metinlerinin sunumunu değiştirir.",
        "Oynatıcı ve video sayfası": "Video oynatıcısının boyutunu, tam ekran davranışını, video sayfası yerleşimini ve oynatma kontrollerini düzenler.",
        "Diğer": "Ana sayfa, video sayfası ve küçük filtre çubuklarının ek görünüm seçeneklerini içerir.",
        "Gelişmiş": "Yazı tipi ve Eski YouTube Arayüzü'nün ileri düzey seçeneklerini içerir."
      };
      const renderGroup = group => {
        if (!groups.has(group)) return;
        state.controlGroups.set(module.id, group);
        state.selectedSetting = null;
        detailTitle.textContent = flattened ? module.label : module.label + " · " + group;
        detailText.textContent = flattened
          ? (module.details || module.description || "Eski YouTube Arayüzü ayarları.")
          : (groupDescriptions[group] || (group + " ayarlarını yönetir."));
        tabs.querySelectorAll("button").forEach(button => {
          const selected = button.dataset.group === group;
          button.classList.toggle("active", selected);
          button.setAttribute("aria-pressed", String(selected));
        });
        const cachedGrid = groupViews.get(group);
        if (cachedGrid) { content.replaceChildren(cachedGrid); return; }
        const grid = document.createElement("div");
        grid.className = "module-control-grid";
        grid.dataset.group = group;
        for (const setting of groups.get(group) || []) {
          const card = document.createElement("section");
          card.className = "module-control-card" + (setting.type === "submission-toggle" ? " full" : "");
          card.tabIndex = 0;
          card.setAttribute("role", "group");
          card.setAttribute("aria-label", setting.label);
          card.dataset.settingKey = setting.key;
          card.addEventListener("focusin", () => showSettingInfo(setting, module));
          card.addEventListener("keydown", event => {
            if (event.target === card && (event.key === "Enter" || event.key === " ")) {
              event.preventDefault();
              showSettingInfo(setting, module);
            }
          });
          card.addEventListener("click", event => {
            showSettingInfo(setting, module);
            const path = typeof event.composedPath === "function" ? event.composedPath() : [];
            const interactive = path.some(node =>
              node?.matches?.("input,select,button,textarea,a,[role=button],.module-control-toggle") === true
            );
            if (interactive || event.target.closest("input,select,button,textarea,a,[role=button],.module-control-toggle")) return;
          });
          const label = document.createElement("span");
          label.className = "module-control-label";
          label.textContent = setting.label;
          card.append(label);
          if (setting.type === "action") {
            const action = document.createElement("button");
            action.type = "button"; action.className = "setting-apply"; action.textContent = "Rehberi aç";
            action.addEventListener("click", event => { event.preventDefault(); event.stopPropagation(); showSettingInfo(setting, module); });
            card.append(action); grid.append(card); continue;
          }
          if (setting.type === "info") {
            const value = document.createElement("span");
            value.className = "module-control-value";
            value.textContent = String(setting.value ?? "");
            value.style.cssText = "display:block;color:#a9c1e8;font-size:10px;line-height:1.45;margin-top:4px;";
            card.append(value);
            grid.append(card);
            continue;
          }
          if (setting.type === "submission-toggle") {
            const toggle = document.createElement("div");
            toggle.className = "module-control-toggle";
            const caption = document.createElement("span");
            caption.textContent = "Öneri gönderme araçlarını etkinleştir";
            const switchLabel = document.createElement("label");
            switchLabel.className = "module-control-switch";
            const input = document.createElement("input");
            input.type = "checkbox";
            input.setAttribute("aria-label", setting.label);
            input.checked = setting.value === "on";
            const track = document.createElement("span");
            track.className = "module-control-switch-track";
            switchLabel.append(input, track);
            toggle.append(caption, switchLabel);
            card.append(toggle);
            const slot = document.createElement("div");
            slot.className = "module-submission-slot";
            card.append(slot);
            const mount = () => { slot.replaceChildren(); if (input.checked && setting.mountSubmission) setting.mountSubmission(slot); };
            mount();
            input.addEventListener("change", async () => {
              const focus = captureSettingFocus(module);
              input.disabled = true;
              try {
                await onConfigure(module.configureId || module.id, setting.key, input.checked ? "on" : "off");
                setting.value = input.checked ? "on" : "off";
                mount();
                setStatus(input.checked ? "Öneri gönderme araçları açıldı." : "Öneri gönderme araçları kapatıldı.");
              } catch (error) {
                input.checked = !input.checked; mount();
                setStatus("Ayar kaydedilemedi: " + errorText(error, "Bilinmeyen hata"));
              } finally { input.disabled = false; restoreSettingFocus(focus); }
            });
          } else if (setting.type === "number" || setting.type === "text") {
            const wrap = document.createElement("div");
            wrap.className = "setting-control";
            const control = document.createElement("input");
            control.type = setting.type === "number" ? "number" : "text";
            control.className = "setting-number";
            control.value = String(setting.value ?? "");
            control.setAttribute("aria-label", setting.label);
            if (setting.type === "number") {
              control.min = String(setting.min ?? 1);
              control.max = String(setting.max ?? 100);
              control.step = String(setting.step ?? 1);
            } else {
              control.maxLength = Number(setting.maxLength || 80);
              control.placeholder = setting.placeholder || "Değer girin";
            }
            const apply = document.createElement("button");
            apply.type = "button";
            apply.className = "setting-apply";
            apply.textContent = "Onayla";
            const save = async () => {
              const raw = control.value.trim();
              const numeric = setting.type === "number" ? Number(raw) : null;
              if (!raw || (setting.type === "number" && (!Number.isFinite(numeric) || numeric < Number(control.min) || numeric > Number(control.max)))) {
                setStatus(setting.label + ": geçerli bir değer girin."); return;
              }
              if (setting.type === "text" && raw.length > control.maxLength) {
                setStatus(setting.label + ": metin çok uzun."); return;
              }
              const focus = captureSettingFocus(module);
              control.disabled = apply.disabled = true;
              try {
                const result = await onConfigure(module.configureId || module.id, setting.key, raw);
                setting.value = raw;
                setStatus(result?.requiresReload ? setting.label + " kaydedildi. Uygulamak için YouTube sekmesini kendiniz yenileyin." : setting.label + " kaydedildi.");
              } catch (error) {
                control.value = String(setting.value ?? "");
                setStatus("Ayar kaydedilemedi: " + errorText(error, "Bilinmeyen hata"));
              } finally { control.disabled = apply.disabled = false; restoreSettingFocus(focus); }
            };
            apply.addEventListener("click", save);
            control.addEventListener("keydown", event => { if (event.key === "Enter") { event.preventDefault(); save(); } });
            wrap.append(control, apply);
            card.append(wrap);
          } else {
            const isBoolean = (setting.options || []).length === 2 && setting.options.some(option => option.value === "on") && setting.options.some(option => option.value === "off");
            let control;
            if (isBoolean) {
              const toggle = document.createElement("div");
              toggle.className = "module-control-toggle";
              const caption = document.createElement("span");
              caption.textContent = setting.value === "on" ? "Etkin" : "Devre dışı";
              const switchLabel = document.createElement("label");
              switchLabel.className = "module-control-switch";
              control = document.createElement("input");
              control.type = "checkbox";
              control.setAttribute("aria-label", setting.label);
              control.checked = setting.value === "on";
              const track = document.createElement("span");
              track.className = "module-control-switch-track";
              switchLabel.append(control, track);
              toggle.append(caption, switchLabel);
              card.append(toggle);
            } else {
              control = setting.key.startsWith("color.") ? document.createElement("input") : document.createElement("select");
              if (control.tagName === "INPUT") { control.type = "color"; control.value = setting.value || "#ffffff"; }
              else {
                for (const option of setting.options || []) { const item = document.createElement("option"); item.value = option.value; item.textContent = option.label; control.append(item); }
                control.value = String(setting.value ?? "");
              }
              control.setAttribute("aria-label", setting.label);
              card.append(control);
            }
            control.addEventListener("change", async () => {
              const nextValue = isBoolean ? (control.checked ? "on" : "off") : control.value;
              const focus = captureSettingFocus(module);
              control.disabled = true;
              try {
                const result = await onConfigure(module.configureId || module.id, setting.key, nextValue);
                setting.value = nextValue;
                const caption = card.querySelector(".module-control-toggle span");
                if (caption) caption.textContent = nextValue === "on" ? "Etkin" : "Devre dışı";
                setStatus(result?.requiresReload ? setting.label + " kaydedildi. Uygulamak için YouTube sekmesini kendiniz yenileyin." : setting.label + " güncellendi.");
              } catch (error) {
                if (isBoolean) control.checked = setting.value === "on"; else control.value = String(setting.value ?? "");
                setStatus("Ayar kaydedilemedi: " + errorText(error, "Bilinmeyen hata"));
              } finally { control.disabled = false; restoreSettingFocus(focus); }
            });
          }
          grid.append(card);
        }
        groupViews.set(group, grid);
        content.replaceChildren(grid);
      };
      if (flattened) {
        root.append(content);
        settingsBox.append(root);
        renderGroup(groups.keys().next().value);
        return;
      }
      const categoryLabels = {
        "Görünüm ve yerleşim": "Görünüm",
        "Oynatıcı ve video sayfası": "Oynatıcı",
        "Video bilgileri": "Video bilgileri",
        "Öğe ve içerik filtreleri": "İçerik filtreleri",
        "Diğer": "Diğer",
        "Gelişmiş": "Gelişmiş"
      };
      const categoryOrder = module.id === "youtube-redux"
        ? ["Görünüm ve yerleşim", "Oynatıcı ve video sayfası", "Video bilgileri", "Öğe ve içerik filtreleri", "Diğer", "Gelişmiş"]
        : [...groups.keys()];
      for (const group of categoryOrder) {
        if (!groups.has(group)) continue;
        const button = document.createElement("button");
        button.type = "button";
        button.className = "module-control-tab";
        button.dataset.group = group;
        button.title = group + " — " + groups.get(group).length + " ayar";
        button.setAttribute("aria-label", button.title);
        const icon = document.createElement("span");
        icon.className = "category-icon";
        icon.setAttribute("aria-hidden", "true");
        icon.textContent = groupIcons[group] || "⚙️";
        const name = document.createElement("span");
        name.className = "category-name";
        name.textContent = module.id === "youtube-redux" ? (categoryLabels[group] || group) : group;
        button.append(icon, name);
        button.addEventListener("click", event => { event.preventDefault(); event.stopImmediatePropagation(); renderGroup(group); });
        tabs.append(button);
      }
      root.append(tabs, content);
      settingsBox.append(root);
      const rememberedGroup = state.controlGroups.get(module.id);
      renderGroup(groups.has(rememberedGroup) ? rememberedGroup : groups.keys().next().value);
    }

    // Settings can be replaced during an asynchronous save or storage update.
    function captureSettingFocus(module) {
      const active = shadow.activeElement;
      if (!module || !active || !settingsBox.contains(active)) return null;
      const row = active.closest("[data-setting-key]");
      if (row) return { moduleId: module.id, key: row.dataset.settingKey,
        index: [...row.querySelectorAll("input,select,textarea,button,[tabindex]")].indexOf(active),
        rowFocused: active === row };
      if (active.dataset.group) return { moduleId: module.id, group: active.dataset.group };
      return null;
    }

    function restoreSettingFocus(snapshot) {
      if (!snapshot || panel.hidden || state.selected !== snapshot.moduleId ||
          shadow.activeElement || (document.activeElement !== document.body && document.activeElement !== host)) return;
      const row = [...settingsBox.querySelectorAll("[data-setting-key]")]
        .find(item => item.dataset.settingKey === snapshot.key);
      const target = snapshot.group
        ? [...settingsBox.querySelectorAll("button[data-group]")].find(item => item.dataset.group === snapshot.group)
        : snapshot.rowFocused ? row : row?.querySelectorAll("input,select,textarea,button,[tabindex]")[snapshot.index];
      if (target && !target.disabled && !target.closest("[hidden]")) target.focus({ preventScroll: true });
    }

    function renderSettings(module) {
      const focus = captureSettingFocus(module);
      settingsBox.replaceChildren();
      settingsBox.classList.toggle("auto-like-settings", module?.id === "auto-like-at-progress");
      if(["sponsorblock","dearrow","hide-feed-ads","youtube-redux"].includes(module?.id)&&module.settings?.length){renderModuleControlCenter(module);restoreSettingFocus(focus);return;}
      settingsBox.classList.toggle("subscription-settings", module?.id === "subscriptions-settings");
      if (!module?.settings?.length) return;
      for (const setting of module.settings) {
        const row = document.createElement(setting.type === "action" ? "div" : "label"); row.className = "setting-row";
        row.dataset.settingKey = setting.key;
        row.addEventListener("click", event => { if (!event.target.closest("input,select,button,textarea")) showSettingInfo(setting, module); });
        const caption = document.createElement("span"); caption.textContent = setting.label;
        if (setting.isNew === true) {
          const settingDot = document.createElement("i");
          settingDot.className = "new-dot";
          settingDot.title = "Yeni ayar";
          caption.append(settingDot);
        }
        if (setting.type === "layout-order") {
          const grid = document.createElement("div"); grid.className = "layout-order-grid";
          for (const option of setting.options || []) {
            const button = document.createElement("button"); button.type = "button";
            button.className = "layout-order-option" + (setting.value === option.value ? " active" : "");
            button.setAttribute("aria-pressed", String(setting.value === option.value));
            button.title = option.label;
            button.setAttribute("aria-label", option.label);
            const preview = document.createElement("span"); preview.className = "layout-order-preview";
            const orderNames = option.value.split("-");
            preview.style.gridTemplateColumns = orderNames.map(name =>
              name === "video" ? "1.8fr" : name === "comments" ? "1fr" : "1.2fr"
            ).join(" ");
            for (const name of orderNames) {
              const column = document.createElement("span");
              column.className = "layout-preview-column layout-preview-" + name;
              if (name === "video") {
                const screen = document.createElement("span");
                screen.className = "layout-preview-screen";
                screen.textContent = "▶";
                column.append(screen);
              } else if (name === "comments") {
                for (let i = 0; i < 5; i++) {
                  const line = document.createElement("span");
                  line.className = "layout-preview-line" + (i % 3 === 2 ? " short" : "");
                  column.append(line);
                }
              } else {
                for (let i = 0; i < 3; i++) {
                  const item = document.createElement("span"); item.className = "layout-preview-recommendation";
                  const thumb = document.createElement("span"); thumb.className = "layout-preview-thumb";
                  const text = document.createElement("span"); text.className = "layout-preview-text";
                  item.append(thumb, text); column.append(item);
                }
              }
              preview.append(column);
            }
            button.append(preview);
            button.addEventListener("click", async () => {
              if (setting.value === option.value) return;
              button.disabled = true;
              try {
                await onConfigure(module.id, setting.key, option.value);
                setting.value = option.value;
                setStatus("Yerleşim düzeni güncellendi.");
                renderSettings(module);
              } catch (error) { setStatus("Yerleşim uygulanamadı: " + errorText(error, "Bilinmeyen hata")); }
            });
            grid.append(button);
          }
          settingsBox.append(caption, grid);
          continue;
        }
        if (setting.type === "layout-actions") {
          const grid = document.createElement("div"); grid.className = "layout-actions-grid";
          for (const area of setting.options || []) {
            const group = document.createElement("div"); group.className = "layout-action-group";
            const name = document.createElement("span"); name.className = "layout-action-name"; name.textContent = area.label;
            const actions = document.createElement("div"); actions.className = "layout-action-buttons";
            const currentMode = setting.value?.[area.value] || "normal";
            for (const mode of [{ value: "remove", label: "Kaldır" }, { value: "hide", label: "Gizle" }]) {
              const button = document.createElement("button"); button.type = "button";
              button.className = "layout-mode-button" + (currentMode === mode.value ? " active " + mode.value : "");
              button.textContent = mode.label;
              button.setAttribute("aria-pressed", String(currentMode === mode.value));
              button.title = currentMode === mode.value ? "Normal görünüme döndürmek için tekrar tıklayın" : area.label + " için " + mode.label.toLocaleLowerCase("tr-TR");
              button.addEventListener("click", async () => {
                const next = { ...(setting.value || {}), [area.value]: currentMode === mode.value ? "normal" : mode.value };
                button.disabled = true;
                try {
                  await onConfigure(module.id, setting.key, next);
                  setting.value = next;
                  setStatus(area.label + " görünümü güncellendi.");
                  renderSettings(module);
                } catch (error) { setStatus("Görünüm uygulanamadı: " + errorText(error, "Bilinmeyen hata")); }
              });
              actions.append(button);
            }
            group.append(name, actions); grid.append(group);
          }
          settingsBox.append(caption, grid);
          continue;
        }
        if (setting.type === "blacklist-manager") {
          const value = setting.value || {};
          const box = document.createElement("div"); box.className = "custom-setting-box";
          const makeArea = (labelText, key, hint) => {
            const label = document.createElement("label"); label.textContent = labelText;
            const area = document.createElement("textarea"); area.spellcheck = false;
            area.value = Array.isArray(value[key]) ? value[key].join((value.separator || ",") + " ") : "";
            area.placeholder = key === "blacklist" ? "@kanal, Kanal Adı, *kelime" : "@kanal veya Kanal Adı";
            label.append(area);
            if (hint) { const small = document.createElement("span"); small.className = "custom-setting-hint"; small.textContent = hint; label.append(small); }
            box.append(label); return area;
          };
          const blacklist = makeArea("Karaliste", "blacklist", "Tam eşleşme veya başında * ile kısmi eşleşme.");
          const whitelist = makeArea("Beyaz liste", "whitelist", "Beyaz listedeki kullanıcılar engellenmez.");
          const inline = document.createElement("div"); inline.className = "custom-setting-inline";
          const separatorLabel = document.createElement("label"); separatorLabel.textContent = "Ayırıcı";
          const separator = document.createElement("input"); separator.type = "text"; separator.maxLength = 1; separator.value = value.separator || ",";
          separatorLabel.append(separator);
          const delayLabel = document.createElement("label"); delayLabel.textContent = "Tarama gecikmesi (ms)";
          const delay = document.createElement("input"); delay.type = "number"; delay.min = "250"; delay.max = "5000"; delay.step = "50"; delay.value = String(value.scanDelay || 650);
          delayLabel.append(delay); inline.append(separatorLabel, delayLabel); box.append(inline);
          const checks = document.createElement("div"); checks.className = "custom-setting-checks";
          const options = [
            ["showButtons","Hızlı × düğmeleri"],["includeOwner","Video sahibini denetle"],
            ["pauseVideo","Engellenen videoyu durdur"],["hideComments","Yorumları da gizle"],
            ["hideShorts","Karalistedeki kanalların Shorts'larını gizle"],["paused","Engellemeyi duraklat"]
          ];
          const inputs = {};
          for (const [key,labelText] of options) {
            const label = document.createElement("label"); const input = document.createElement("input");
            input.type = "checkbox"; input.checked = value[key] === true; inputs[key] = input;
            label.append(input, document.createTextNode(labelText)); checks.append(label);
          }
          box.append(checks);
          const save = document.createElement("button"); save.type = "button"; save.className = "setting-apply"; save.textContent = "Karaliste ayarlarını kaydet";
          save.addEventListener("click", async () => {
            const sep = separator.value || ",";
            if (sep.length !== 1 || /[*"\s]/.test(sep)) { setStatus("Ayırıcı tek karakter olmalı; *, tırnak veya boşluk kullanılamaz."); return; }
            const parse = text => [...new Set(text.split(sep).map(x => x.trim()).filter(Boolean))];
            const next = { blacklist:parse(blacklist.value), whitelist:parse(whitelist.value), separator:sep,
              scanDelay:Math.min(5000,Math.max(250,Number(delay.value)||650)) };
            for (const [key,input] of Object.entries(inputs)) next[key] = input.checked;
            save.disabled = true;
            try { await onConfigure(module.id, setting.key, next); setting.value = next; setStatus("Karaliste ayarları kaydedildi."); renderSettings(module); }
            catch (error) { setStatus("Karaliste kaydedilemedi: " + errorText(error, "Bilinmeyen hata")); }
            finally { save.disabled = false; }
          });
          box.append(save); row.append(caption, box); settingsBox.append(row); continue;
        }
        if (setting.type === "tabbed-layout") {
          const grid = document.createElement("div"); grid.className = "layout-order-grid";
          const labels = { description:"Açıklama", comments:"Yorumlar", related:"Videolar" };
          for (const option of setting.options || []) {
            const button = document.createElement("button"); button.type = "button";
            button.className = "layout-order-option" + (setting.value === option.value ? " active" : "");
            button.setAttribute("aria-pressed", String(setting.value === option.value)); button.title = option.label;
            const preview = document.createElement("span"); preview.className = "tabbed-preview";
            for (const name of option.value.split("-")) { const tab = document.createElement("span"); tab.textContent = labels[name] || name; preview.append(tab); }
            button.append(preview);
            button.addEventListener("click", async () => {
              if (setting.value === option.value) return;
              button.disabled = true;
              try { await onConfigure(module.id, setting.key, option.value); setting.value = option.value; setStatus("Sekme sırası güncellendi."); renderSettings(module); }
              catch (error) { setStatus("Sekme sırası uygulanamadı: " + errorText(error, "Bilinmeyen hata")); }
              finally { button.disabled = false; }
            });
            grid.append(button);
          }
          settingsBox.append(caption, grid); continue;
        }
        if (setting.type === "wallpaper-upload") {
          const value = setting.value || {};
          const box = document.createElement("div"); box.className = "custom-setting-box wallpaper-editor-card";
          const hint = document.createElement("span"); hint.className = "custom-setting-hint";
          hint.textContent = "JPG, PNG veya WebP. Görsel küçültülerek eklentinin yerel depolamasına kaydedilir; dış sunucuya yüklenmez.";
          const input = document.createElement("input"); input.type = "file"; input.accept = "image/jpeg,image/png,image/webp"; input.className = "wallpaper-file";
          const preview = document.createElement("img"); preview.className = "wallpaper-preview"; preview.alt = "Yüklenen duvarkağıdı önizlemesi"; preview.hidden = !value.imageDataUrl;
          if (value.imageDataUrl) preview.src = value.imageDataUrl;
          const actions = document.createElement("div"); actions.className = "custom-setting-inline";
          const clear = document.createElement("button"); clear.type = "button"; clear.className = "setting-apply"; clear.textContent = "Görseli kaldır";
          clear.disabled = !value.hasImage || module.enabled === true;
          clear.title = module.enabled === true ? "Önce Duvarkağıdı Oluştur özelliğini kapatın." : "";
          clear.addEventListener("click", async () => {
            clear.disabled = true;
            try { await onConfigure(module.id, setting.key, ""); setting.value = {hasImage:false,imageDataUrl:""}; setStatus("Duvarkağıdı kaldırıldı."); renderSettings(module); }
            catch (error) { setStatus("Görsel kaldırılamadı: " + errorText(error, "Bilinmeyen hata")); }
            finally { clear.disabled = false; }
          });
          input.addEventListener("change", async () => {
            const file = input.files?.[0]; if (!file) return;
            if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { setStatus("Yalnızca JPG, PNG veya WebP görseli seçin."); input.value = ""; return; }
            const focus = captureSettingFocus(module);
            input.disabled = true;
            try {
              const bitmap = await createImageBitmap(file);
              const scale = Math.min(1, 1600 / bitmap.width, 900 / bitmap.height);
              const canvas = document.createElement("canvas"); canvas.width = Math.max(1,Math.round(bitmap.width*scale)); canvas.height = Math.max(1,Math.round(bitmap.height*scale));
              const ctx = canvas.getContext("2d"); if (!ctx) throw new Error("Görsel dönüştürme alanı oluşturulamadı.");
              ctx.drawImage(bitmap,0,0,canvas.width,canvas.height); bitmap.close?.();
              const blob = await new Promise(resolve => canvas.toBlob(resolve,"image/jpeg",0.78));
              if (!blob) throw new Error("Görsel sıkıştırılamadı.");
              if (blob.size > 1900000) throw new Error("Sıkıştırılmış görsel 1,9 MB sınırını aşıyor. Daha küçük bir görsel seçin.");
              const dataUrl = await new Promise((resolve,reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = () => reject(new Error("Görsel okunamadı.")); reader.readAsDataURL(blob); });
              await onConfigure(module.id, setting.key, dataUrl);
              setting.value = {hasImage:true,imageDataUrl:dataUrl}; setStatus("Duvarkağıdı yerel depolamaya kaydedildi."); renderSettings(module);
            } catch (error) { setStatus("Duvarkağıdı kaydedilemedi: " + errorText(error, "Bilinmeyen hata")); }
            finally { input.disabled = false; input.value = ""; restoreSettingFocus(focus); }
          });
          actions.append(clear); box.append(hint,input,preview,actions); row.append(caption,box); settingsBox.append(row); continue;
        }
        if (setting.type === "info-action") {
          const value = document.createElement("span"); value.className = "setting-value"; value.textContent = String(setting.value ?? "");
          setting.onUpdate = nextValue => { value.textContent = String(nextValue ?? ""); };
          const action = document.createElement("button"); action.type = "button"; action.className = "setting-icon-action";
          action.textContent = setting.buttonLabel || "↻"; action.title = setting.buttonTitle || setting.label;
          action.setAttribute("aria-label", setting.buttonTitle || setting.label);
          action.addEventListener("click", async () => {
            action.disabled = true;
            try { await onConfigure(module.id, setting.actionKey, true); setStatus(setting.successMessage || "İşlem tamamlandı."); }
            catch (error) { setStatus(setting.errorMessage || ("İşlem başarısız: " + errorText(error, "Bilinmeyen hata"))); }
            finally { action.disabled = false; }
          });
          const inline = document.createElement("div"); inline.className = "setting-inline-action"; inline.append(value, action);
          row.append(caption, inline); settingsBox.append(row); continue;
        }
        if (setting.type === "info") {
          const value = document.createElement("span");
          value.className = "setting-value";
          value.textContent = String(setting.value ?? "");
          setting.onUpdate = nextValue => { value.textContent = String(nextValue ?? ""); };
          row.append(caption, value);
          settingsBox.append(row);
          continue;
        }
        if (setting.type === "action") {
          const button = document.createElement("button"); button.type = "button"; button.className = "setting-apply"; button.textContent = setting.buttonLabel || setting.label;
          button.disabled = module.id === "subscriptions-settings" && module.enabled !== true && !["exportTxt", "openSubscriptions"].includes(setting.key);
          if (button.disabled) button.title = "Önce Abonelik Ayarları anahtarını etkinleştirin.";
          button.addEventListener("click", async () => {
            showSettingInfo(setting, module);
            button.disabled = true;
            try { await onConfigure(module.id, setting.key, true); setStatus(setting.successMessage || (setting.label + " işlemi tamamlandı.")); }
            catch (error) { setStatus(setting.errorMessage || (setting.label + " işlemi başarısız: " + errorText(error, "Bilinmeyen hata"))); }
            finally { button.disabled = false; }
          });
          row.classList.add("subscription-action-card");
          const actionIcons = { syncNow: "🔄", cancelSync: "⏸️", exportTxt: "📥", openSubscriptions: "📺" };
          const icon = document.createElement("span");
          icon.textContent = actionIcons[setting.key] || "⚙️";
          icon.setAttribute("aria-hidden", "true");
          icon.style.cssText = "font-size:17px;flex:0 0 auto;";
          row.append(icon, caption, button); settingsBox.append(row);
          continue;
        }
        if (setting.type === "text") {
          const control = document.createElement("div"); control.className = "setting-control";
          const input = document.createElement("input"); input.className = "setting-number"; input.type = "text";
          input.maxLength = Number(setting.maxLength || 80); input.value = String(setting.value ?? "");
          input.setAttribute("aria-label", setting.label); input.placeholder = setting.placeholder || "Değer girin";
          input.addEventListener("focus", () => focusedPanelInputs.add(input));
          input.addEventListener("blur", () => focusedPanelInputs.delete(input));
          const apply = document.createElement("button"); apply.type = "button"; apply.className = "setting-apply"; apply.textContent = "Onayla";
          const save = async () => {
            const value = input.value.trim();
            if (!value || value.length > input.maxLength) { setStatus(setting.label + ": geçerli bir metin girin."); return; }
            const focus = captureSettingFocus(module);
            input.disabled = apply.disabled = true;
            try { await onConfigure(module.id, setting.key, value); setting.value = value; setStatus(setting.label + " kaydedildi."); }
            catch (error) { input.value = String(setting.value ?? ""); setStatus("Ayar kaydedilemedi: " + errorText(error, "Bilinmeyen hata")); }
            finally { input.disabled = apply.disabled = false; restoreSettingFocus(focus); }
          };
          apply.addEventListener("click", save);
          input.addEventListener("keydown", event => { if (event.key === "Enter") { event.preventDefault(); save(); } });
          control.append(input, apply); row.append(caption, control); settingsBox.append(row);
          continue;
        }
        if (setting.type === "number") {
          const control = document.createElement("div"); control.className = "setting-control";
          const input = document.createElement("input"); input.className = "setting-number"; input.type = "number";
          input.min = String(setting.min ?? 1); input.max = String(setting.max ?? 100); input.step = "1";
          input.value = String(setting.value ?? ""); input.setAttribute("aria-label", setting.label);
          input.addEventListener("focus", () => focusedPanelInputs.add(input));
          input.addEventListener("blur", () => focusedPanelInputs.delete(input));
          const apply = document.createElement("button"); apply.type = "button"; apply.className = "setting-apply"; apply.textContent = "Onayla";
          const save = async () => {
            const value = input.value.trim();
            if (!/^\d+$/.test(value) || Number(value) < Number(input.min) || Number(value) > Number(input.max)) {
              setStatus(setting.label + ": " + input.min + "-" + input.max + " arasında tam sayı girin."); return;
            }
            const focus = captureSettingFocus(module);
            input.disabled = apply.disabled = true;
            try { await onConfigure(module.id, setting.key, value); setting.value = value; setStatus(setting.label + " kaydedildi."); }
            catch (error) { input.value = String(setting.value); setStatus("Ayar kaydedilemedi: " + errorText(error, "Bilinmeyen hata")); }
            finally { input.disabled = apply.disabled = false; restoreSettingFocus(focus); }
          };
          apply.addEventListener("click", save);
          input.addEventListener("keydown", event => { if (event.key === "Enter") { event.preventDefault(); save(); } });
          control.append(input, apply); row.append(caption, control); settingsBox.append(row);
          continue;
        }
        const select = document.createElement("select"); select.setAttribute("aria-label", setting.label);
        for (const option of setting.options || []) {
          const item = document.createElement("option"); item.value = option.value; item.textContent = option.label; select.append(item);
        }
        select.value = setting.value;
        select.addEventListener("change", async () => {
          const focus = captureSettingFocus(module);
          select.disabled = true;
          try { await onConfigure(module.id, setting.key, select.value); setting.value = select.value; setStatus(setting.label + " ayarı kaydedildi."); }
          catch (error) { select.value = setting.value; setStatus("Ayar uygulanamadı: " + errorText(error, "Bilinmeyen hata")); }
          finally { select.disabled = false; restoreSettingFocus(focus); }
        });
        row.append(caption, select); settingsBox.append(row);
      }
      restoreSettingFocus(focus);
    }

    function isInvalidExtensionContext(error) {
      return /extension context invalidated|context invalidated|eklenti güncellendi|yeniden yüklendi|panel iletişimini yeniden kurmak/i.test(String(error?.message || error || ""));
    }

    function errorText(error, fallback) {
      if (isInvalidExtensionContext(error)) {
        return "Eklenti güncellendi veya yeniden yüklendi. Panel iletişimini yeniden kurmak için YouTube sekmesini yenileyin.";
      }
      return error?.message || fallback;
    }

    function savePinned() {
      const snapshot = [...state.pinned];
      const revision = ++pinSaveRevision;
      pinSavePending++;
      // Keep optimistic interaction responsive, but perform storage writes in
      // click order. An older delayed write must never replace the latest click.
      pinSaveTail = pinSaveTail.catch(() => {}).then(async () => {
        let failure = null;
        try {
          if (typeof storage?.set !== "function") throw new Error("Ayar deposu kullanılamıyor.");
          await storage.set("panel.pinnedModules", snapshot);
          lastPersistedPins = snapshot;
        } catch (error) {
          failure = error;
          if (!isInvalidExtensionContext(error)) console.warn("[YTMH] pinned modules save failed:", error);
        }
        try {
          if (revision !== pinSaveRevision) return;
          // Re-read instead of replaying earlier storage-event payloads; another
          // tab may have written while this batch of local clicks was pending.
          let persisted = lastPersistedPins;
          try { if (typeof storage?.get === "function") persisted = normalizePins(await storage.get("panel.pinnedModules", lastPersistedPins)); }
          catch { /* fallback to the last confirmed local/observed snapshot */ }
          if (revision !== pinSaveRevision) return;
          lastPersistedPins = persisted;
          state.pinned = [...persisted];
          renderCards();
          if (failure) setStatus("Sabitleme değişikliği kaydedilemedi. " + errorText(failure, "Bilinmeyen hata"));
          else setStatus("Sabitleme değişikliği kaydedildi.");
        } finally {
          pinSavePending--;
        }
      });
      return pinSaveTail;
    }

    function movePinned(id, delta) {
      const index = state.pinned.indexOf(id);
      const next = index + delta;
      if (index < 0 || next < 0 || next >= state.pinned.length) return;
      [state.pinned[index], state.pinned[next]] = [state.pinned[next], state.pinned[index]];
      savePinned();
      renderCards();
    }

    function togglePin(id) {
      const index = state.pinned.indexOf(id);
      if (index >= 0) state.pinned.splice(index, 1);
      else state.pinned.push(id);
      savePinned();
      renderCards();
    }

    function makeCard(module, pinned = false) {
      const card = document.createElement("article");
      card.className = "module-card";
      card.dataset.cardModuleId = module.id;
      // Keep detail, pin and toggle as independent native controls. A button
      // role on their common article suppresses keyboard activation and
      // hides nested controls from accessibility tools.
      const name = document.createElement("button");
      name.type = "button";
      name.className = "module-name";
      name.setAttribute("aria-label", module.label + " ayrıntılarını göster");
      name.setAttribute("aria-controls", detail.id);
      name.setAttribute("aria-pressed", String(state.selected === module.id));
      name.append(document.createTextNode(module.label));
      const dot = document.createElement("i");
      dot.className = "new-dot"; dot.title = "Yeni özellik";
      dot.hidden = module.isNew !== true;
      name.append(dot);
      name.addEventListener("click", event => {
        event.stopPropagation();
        updateDetail(module);
        // Keyboard/native assistive activation has no pointer click count.
        // Move to the newly revealed details, which precede the card list.
        if (event.detail === 0) detailTitle.focus({ preventScroll: true });
      });

      const pin = document.createElement("button");
      pin.type = "button"; pin.className = "pin" + (pinned ? " active" : "");
      pin.textContent = pinned ? "★" : "☆";
      pin.title = pinned ? "Sabitlemeyi kaldır" : "Sabitle";
      pin.setAttribute("aria-label", module.label + " sabitle");
      pin.setAttribute("aria-pressed", String(pinned));
      pin.addEventListener("click", event => { event.stopPropagation(); togglePin(module.id); });

      const switchLabel = document.createElement("label");
      switchLabel.className = "switch";
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      const canEnableNow = module.requiresModule
        ? globalThis.YTMH_SUBSCRIPTIONS_ENABLED === true && globalThis.YTMH_SUBSCRIPTIONS_READY === true
        : module.canEnable !== false;
      checkbox.disabled = !canEnableNow;
      if (!canEnableNow) checkbox.title = module.disabledReason || "Önce Abonelik Ayarları bölümünü etkinleştirip abonelik listesini tamamlayın.";
      checkbox.dataset.moduleId = module.id;
      checkbox.checked = Boolean(module.enabled);
      checkbox.setAttribute("aria-label", module.label + " özelliği");
      const track = document.createElement("span"); track.className = "track";
      switchLabel.append(checkbox, track);
      switchLabel.addEventListener("click", event => event.stopPropagation());
      card.append(name, pin, switchLabel);

      if (pinned) {
        const order = document.createElement("span"); order.className = "pin-order";
        const up = document.createElement("button"); up.type = "button"; up.className = "order"; up.textContent = "↑";
        up.title = "Sabitte yukarı taşı"; up.dataset.orderDirection = "up";
        up.setAttribute("aria-label", module.label + " sabitte yukarı taşı"); up.disabled = state.pinned.indexOf(module.id) === 0;
        up.addEventListener("click", event => { event.stopPropagation(); movePinned(module.id, -1); });
        const down = document.createElement("button"); down.type = "button"; down.className = "order"; down.textContent = "↓";
        down.title = "Sabitte aşağı taşı"; down.dataset.orderDirection = "down";
        down.setAttribute("aria-label", module.label + " sabitte aşağı taşı"); down.disabled = state.pinned.indexOf(module.id) === state.pinned.length - 1;
        down.addEventListener("click", event => { event.stopPropagation(); movePinned(module.id, 1); });
        order.append(up, down); card.append(order);
      }

      card.addEventListener("click", () => { updateDetail(module); });

      if (checkbox) {
        checkbox.addEventListener("change", async () => {
          const hadFocus = shadow.activeElement === checkbox;
          checkbox.disabled = true;
          setStatus(checkbox.checked ? module.label + " etkinleştiriliyor…" : module.label + " kapatılıyor…");
          try {
            await onToggle(module.id, checkbox.checked);
            setStatus(checkbox.checked ? module.label + ": etkin." : module.label + ": kapalı.");
          } catch (error) {
            checkbox.checked = !checkbox.checked;
            setStatus("Hata: " + errorText(error, "Modül işlemi başarısız."));
          } finally {
            checkbox.disabled = false;
            applySearch();
            // Disabling a focused native checkbox during async setup can move
            // focus out of the panel. Restore only if the user hasn't moved on.
            if (hadFocus && checkbox.isConnected && !checkbox.disabled &&
                (!shadow.activeElement && (document.activeElement === document.body || document.activeElement === host)))
              checkbox.focus({ preventScroll: true });
          }
        });
        controls.set(module.id, { checkbox, card });
      }
      cards.set(module.id, { card, dot, module });
      return card;
    }

    function renderCards() {
      const focused = shadow.activeElement;
      const focusedCard = focused?.closest(".module-card");
      const focusedId = focusedCard?.dataset.cardModuleId;
      const focusedControl = focused?.classList.contains("pin") ? ".pin" :
        focused?.dataset.orderDirection ? '[data-order-direction="' + focused.dataset.orderDirection + '"]' :
        focused?.matches("input[data-module-id]") ? "input[data-module-id]" : ".module-name";
      const focusedModule = focusedId ? modules.find(module => module.id === focusedId) : null;
      if (focusedModule && !state.pinned.includes(focusedId))
        state.expandedCategories.add(focusedModule.category || "Diğer");
      pinnedList.replaceChildren();
      const pinnedModules = state.pinned.map(id => modules.find(m => m.id === id)).filter(Boolean);
      pinnedSection.hidden = pinnedModules.length === 0;
      for (const module of pinnedModules) pinnedList.append(makeCard(module, true));

      categoryRoot.replaceChildren();
      const grouped = new Map();
      for (const module of modules) {
        if (state.pinned.includes(module.id)) continue;
        const category = module.category || "Diğer";
        if (!grouped.has(category)) grouped.set(category, []);
        grouped.get(category).push(module);
      }
      const ordered = [...grouped.keys()].sort((a, b) => {
        const ai = categoryOrder.indexOf(a), bi = categoryOrder.indexOf(b);
        if (ai < 0 && bi < 0) return a.localeCompare(b, "tr");
        if (ai < 0) return 1;
        if (bi < 0) return -1;
        return ai - bi;
      });
      for (const category of ordered) {
        const section = document.createElement("section"); section.className = "section";
        const collapsed = !state.expandedCategories.has(category);
        const heading = document.createElement("button"); heading.type = "button"; heading.className = "section-title category-toggle";
        heading.setAttribute("aria-expanded", String(!collapsed));
        const headingLabel = document.createElement("span"); headingLabel.textContent = category === "Abonelikler" ? "Abonelik Ayarları" : category;
        const mark = document.createElement("span"); mark.className = "collapse-mark"; mark.textContent = collapsed ? "＋" : "−";
        heading.append(headingLabel, mark);
        const grid = document.createElement("div"); grid.className = "module-grid"; grid.hidden = collapsed;
        heading.addEventListener("click", () => {
          const nextCollapsed = !grid.hidden; grid.hidden = nextCollapsed; mark.textContent = nextCollapsed ? "＋" : "−";
          heading.setAttribute("aria-expanded", String(!nextCollapsed));
          if (nextCollapsed) state.expandedCategories.delete(category); else state.expandedCategories.add(category);
        });
        for (const module of grouped.get(category)) grid.append(makeCard(module));
        section.append(heading, grid);
        categoryRoot.append(section);
        categories.set(category, section);
      }
      if (!modules.length) {
        const empty = document.createElement("div"); empty.className = "empty"; empty.textContent = "Henüz özellik eklenmedi.";
        categoryRoot.append(empty);
      }
      applySearch();
      refreshModuleControls();
      if (focusedId) {
        const replacement = cards.get(focusedId)?.card;
        const nextFocus = replacement?.querySelector(focusedControl);
        const target = nextFocus && !nextFocus.disabled ? nextFocus : replacement?.querySelector(".module-name");
        if (target && !target.closest("[hidden]")) target.focus({ preventScroll: true });
      }
      if (state.selected) {
        const selected = modules.find(m => m.id === state.selected);
        if (selected) {
          const selectedSettingKey = state.selectedSetting?.moduleId === selected.id
            ? state.selectedSetting.key
            : null;
          updateDetail(selected);
          const selectedSetting = selectedSettingKey
            ? selected.settings?.find(setting => setting.key === selectedSettingKey)
            : null;
          if (selectedSetting) showSettingInfo(selectedSetting, selected);
        }
      }
    }

    function applySearch() {
      const term = search.value.trim().toLocaleLowerCase("tr-TR");
      let visible = 0;
      for (const { card, module } of cards.values()) {
        const haystack = [module.label, module.description, module.details, module.category]
          .join(" ").toLocaleLowerCase("tr-TR");
        card.hidden = Boolean(term) && !haystack.includes(term);
        if (!card.hidden) visible++;
      }
      for (const section of categoryRoot.querySelectorAll(".section")) {
        const hasVisible = Boolean(section.querySelector(".module-card:not([hidden])"));
        section.hidden = !hasVisible;
        const grid = section.querySelector(".module-grid");
        const heading = section.querySelector(".category-toggle");
        if (term && hasVisible && grid?.hidden) {
          grid.hidden = false;
          state.expandedCategories.add(heading?.querySelector("span")?.textContent || "");
          heading?.setAttribute("aria-expanded", "true");
          const mark = heading?.querySelector(".collapse-mark");
          if (mark) mark.textContent = "−";
        }
      }
      pinnedSection.hidden = !pinnedList.querySelector(".module-card:not([hidden])");
      let empty = categoryRoot.querySelector(".empty-search");
      if (term && visible === 0) {
        if (!empty) {
          empty = document.createElement("div"); empty.className = "empty empty-search";
          empty.textContent = "Aramanızla eşleşen özellik bulunamadı."; categoryRoot.append(empty);
        }
      } else empty?.remove();
    }

    const footer = document.createElement("footer"); footer.className = "footer";
    const status = document.createElement("div"); status.className = "status"; status.textContent = "Hazır";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    status.setAttribute("aria-atomic", "true");
    footer.append(status);

    // The early entry listener forwards a synthetic keydown into the closed
    // shadow root. Stop that forwarded event at the host so YouTube never sees it.
    const stopForwardedPanelKeys = event => {
      if (!event.isTrusted) event.stopPropagation();
    };
    for (const type of ["keydown", "keyup", "keypress"]) {
      host.addEventListener(type, stopForwardedPanelKeys, false);
    }

    search.addEventListener("input", applySearch);
    modulesTab.addEventListener("click", () => {
      state.activeTab = "modules"; modulesTab.classList.add("active"); aboutTab.classList.remove("active");
      modulesTab.setAttribute("aria-pressed", "true"); aboutTab.setAttribute("aria-pressed", "false");
      moduleView.hidden = false; about.hidden = true; search.disabled = false;
    });
    aboutTab.addEventListener("click", () => {
      state.activeTab = "about"; aboutTab.classList.add("active"); modulesTab.classList.remove("active");
      aboutTab.setAttribute("aria-pressed", "true"); modulesTab.setAttribute("aria-pressed", "false");
      moduleView.hidden = true; about.hidden = false; search.disabled = true;
      if (!identityContent.hidden) refreshIdentityUI().catch(error => setStatus("Kullanıcı kimliği yüklenemedi: " + errorText(error, "Bilinmeyen hata")));
    });
    apiReveal.addEventListener("click", () => {
      const reveal = apiInput.type === "password";
      apiInput.type = reveal ? "text" : "password";
      apiReveal.textContent = reveal ? "Gizle" : "Göster";
      apiReveal.setAttribute("aria-label", reveal ? "API anahtarını gizle" : "API anahtarını göster");
    });
    apiPaste.addEventListener("click", async () => {
      try {
        if (!navigator.clipboard?.readText) throw new Error("Panodan okuma bu tarayıcıda kullanılamıyor.");
        const clipboardText = await navigator.clipboard.readText();
        if (!clipboardText) { setStatus("Panoda yapıştırılacak metin bulunamadı."); return; }
        apiInput.value = clipboardText.trim();
        apiInput.focus();
        setStatus("API anahtarı alana yapıştırıldı. Kaydetmek için Kaydet'e basın.");
      } catch (error) {
        setStatus("Panoya erişilemedi: " + errorText(error, "Tarayıcı izin vermedi."));
      }
    });
    apiSave.addEventListener("click", async () => {
      const value = apiInput.value.trim();
      if (!value) { setStatus("Kaydetmek için API anahtarını gir."); return; }
      apiSave.disabled = apiPaste.disabled = apiClear.disabled = true;
      try {
        if (typeof storage?.apiKey?.set !== "function") throw new Error("Ortak API ayar deposu kullanılamıyor.");
        await storage.apiKey.set(value);
        apiInput.value = value;
        setStatus("Ortak API anahtarı kaydedildi.");
      } catch (error) {
        setStatus("API anahtarı kaydedilemedi: " + errorText(error, "Bilinmeyen hata"));
      } finally { apiSave.disabled = apiPaste.disabled = apiClear.disabled = false; }
    });
    apiClear.addEventListener("click", async () => {
      apiSave.disabled = apiClear.disabled = true;
      try {
        if (typeof storage?.apiKey?.clear !== "function") throw new Error("Ortak API ayar deposu kullanılamıyor.");
        await storage.apiKey.clear();
        apiInput.value = "";
        setStatus("Ortak API anahtarı silindi.");
      } catch (error) {
        setStatus("API anahtarı silinemedi: " + errorText(error, "Bilinmeyen hata"));
      } finally { apiSave.disabled = apiClear.disabled = false; }
    });

    document.addEventListener("ytmh-adblock-stats", event => {
      const value = settingsBox.querySelector('[data-setting-key="stats"] .module-control-value');
      if (!value) return;
      const player = Math.max(0, Number(event.detail?.player) || 0);
      const shorts = Math.max(0, Number(event.detail?.shorts) || 0);
      const pageFilter = typeof event.detail?.pageFilter === "string" ? event.detail.pageFilter : "Sayfa filtresi: durum bilinmiyor";
      const networkFilter = typeof event.detail?.networkFilter === "string" ? event.detail.networkFilter : "Ağ filtresi: durum bilinmiyor";
      value.textContent = pageFilter + " · " + networkFilter + " · Oynatıcı: " + player + " · Shorts: " + shorts;
    });

    let returnFocus = null;
    const focusPanel = () => {
      const target = !state.active ? activeToggleButton : state.activeTab === "modules" ? search : aboutTab;
      target.focus({ preventScroll: true });
    };
    const setMinimized = value => {
      panel.classList.toggle("minimized", value);
      minimize.title = value ? "Paneli genişlet" : "Paneli küçült";
      minimize.setAttribute("aria-label", minimize.title);
      minimize.setAttribute("aria-expanded", String(!value));
      minimize.textContent = value ? "+" : "−";
      if (!value) reclampPanelPosition();
      if (value && body.contains(shadow.activeElement)) minimize.focus({ preventScroll: true });
    };
    const setOpen = open => {
      const next = Boolean(open);
      const changed = panel.hidden === next;
      const hadPanelFocus = Boolean(shadow.activeElement);
      if (changed && next) returnFocus = document.activeElement === host ? null : document.activeElement;
      panel.hidden = !next;
      if (next) {
        setMinimized(false);
        if (changed) focusPanel();
      } else if (changed) {
        if (hadPanelFocus && returnFocus?.isConnected && typeof returnFocus.focus === "function")
          returnFocus.focus({ preventScroll: true });
        else if (hadPanelFocus) document.activeElement?.blur?.();
        returnFocus = null;
      }
      if (changed) onVisibilityChange(next);
    };
    panel.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        setOpen(false);
      }
    });

    // Uzantı yeniden yüklenirse eski content-script depolama bağlamı geçersizleşebilir.
    // Yalnızca zararsız panel konumu için origin-local fallback kullanılır.
    const PANEL_POSITION_FALLBACK_KEY = "ytmh.panel.position.fallback.v1";
    const readPanelPositionFallback = () => {
      try {
        const value = JSON.parse(localStorage.getItem(PANEL_POSITION_FALLBACK_KEY) || "null");
        return value && Number.isFinite(value.left) && Number.isFinite(value.top) ? value : null;
      } catch { return null; }
    };
    const writePanelPositionFallback = value => {
      try {
        localStorage.setItem(PANEL_POSITION_FALLBACK_KEY, JSON.stringify({
          left: Math.round(value.left),
          top: Math.round(value.top)
        }));
        return true;
      } catch { return false; }
    };
    const clearPanelPositionFallback = () => {
      try { localStorage.removeItem(PANEL_POSITION_FALLBACK_KEY); } catch {}
    };

    // Panel başlığından sürükleme; konum uzantı depolamasında kalıcı tutulur.
    let dragState = null;
    let dragFrame = 0;
    let pendingDragPosition = null;
    let pendingDragPointer = null;
    let preferredPanelPosition = null;
    const clampPanelPosition = (left, top, bounds = null) => {
      const viewportWidth = bounds?.viewportWidth ?? window.innerWidth;
      const viewportHeight = bounds?.viewportHeight ?? window.innerHeight;
      const panelWidth = bounds?.panelWidth ?? panel.offsetWidth ?? Math.min(440, Math.max(0, viewportWidth - 20));
      const panelHeight = bounds?.panelHeight ?? panel.offsetHeight ?? Math.min(620, Math.max(0, viewportHeight - 24));
      return {
        left: Math.max(0, Math.min(left, Math.max(0, viewportWidth - panelWidth))),
        top: Math.max(0, Math.min(top, Math.max(0, viewportHeight - Math.min(panelHeight, viewportHeight))))
      };
    };
    // A hidden panel has zero dimensions. Keep the stored position intact
    // until the panel is measurable, then clamp using its actual viewport size.
    const reclampPanelPosition = () => {
      if (!preferredPanelPosition || panel.hidden || dragState) return;
      const next = clampPanelPosition(preferredPanelPosition.left, preferredPanelPosition.top);
      panel.style.left = next.left + "px";
      panel.style.top = next.top + "px";
      panel.style.right = "auto";
      panel.style.bottom = "auto";
    };
    const restorePanelPosition = position => {
      if (position && Number.isFinite(position.left) && Number.isFinite(position.top)) {
        preferredPanelPosition = { left: position.left, top: position.top };
        reclampPanelPosition();
      } else {
        preferredPanelPosition = null;
        panel.style.left = "";
        panel.style.top = "";
        panel.style.right = "16px";
        panel.style.bottom = "16px";
      }
    };
    head.addEventListener("pointerdown", event => {
      if (event.button !== 0 || event.target?.closest("button,input,select,textarea,a")) return;
      const rect = panel.getBoundingClientRect();
      const bounds = {
        panelWidth: rect.width,
        panelHeight: rect.height,
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight
      };
      dragState = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, left: rect.left, top: rect.top, moved: false, bounds };
      pendingDragPosition = null;
      pendingDragPointer = null;
      try { head.setPointerCapture(event.pointerId); } catch {}
      event.preventDefault();
    });
    head.addEventListener("pointermove", event => {
      if (!dragState || event.pointerId !== dragState.pointerId) return;
      const coalesced = event.getCoalescedEvents?.();
      const point = coalesced?.length ? coalesced[coalesced.length - 1] : event;
      const deltaX = point.clientX - dragState.x;
      const deltaY = point.clientY - dragState.y;
      if (Math.abs(deltaX) + Math.abs(deltaY) > 2 && !dragState.moved) {
        dragState.moved = true;
        panel.style.willChange = "transform";
      }
      if (!dragState.moved) return;
      pendingDragPointer = { x: point.clientX, y: point.clientY };
      if (!dragFrame) {
        dragFrame = requestAnimationFrame(() => {
          dragFrame = 0;
          if (!dragState || !pendingDragPointer) return;
          const pointer = pendingDragPointer;
          pendingDragPointer = null;
          const position = clampPanelPosition(
            dragState.left + pointer.x - dragState.x,
            dragState.top + pointer.y - dragState.y,
            dragState.bounds
          );
          pendingDragPosition = position;
          const dx = position.left - dragState.left;
          const dy = position.top - dragState.top;
          panel.style.transform = "translate3d(" + dx + "px," + dy + "px,0)";
        });
      }
    });
    const finishPanelDrag = async event => {
      if (!dragState || event.pointerId !== dragState.pointerId) return;
      const current = dragState;
      const moved = current.moved;
      const finalPosition = clampPanelPosition(
        current.left + event.clientX - current.x,
        current.top + event.clientY - current.y,
        current.bounds
      );
      dragState = null;
      pendingDragPosition = null;
      pendingDragPointer = null;
      if (dragFrame) { cancelAnimationFrame(dragFrame); dragFrame = 0; }
      panel.style.transform = "none";
      panel.style.willChange = "";
      if (!moved) return;
      panel.style.left = finalPosition.left + "px";
      panel.style.top = finalPosition.top + "px";
      panel.style.right = "auto";
      panel.style.bottom = "auto";
      const position = { left: Math.round(finalPosition.left), top: Math.round(finalPosition.top) };
      preferredPanelPosition = position;
      try {
        await storage?.set("panel.position", position);
        clearPanelPositionFallback();
      } catch (error) {
        if (isInvalidExtensionContext(error)) {
          if (writePanelPositionFallback(position)) {
            setStatus("Uzantı yeniden yüklenmiş; panel konumu yerel olarak saklandı. Uzantı iletişimini yenilemek için YouTube sekmesini yenileyin.");
          }
        } else {
          console.warn("[YTMH] panel position could not be saved:", error);
        }
      }
    };
    head.addEventListener("pointerup", finishPanelDrag);
    head.addEventListener("pointercancel", finishPanelDrag);
    head.addEventListener("lostpointercapture", event => {
      if (!dragState || event.pointerId !== dragState.pointerId) return;
      dragState = null;
      pendingDragPosition = null;
      pendingDragPointer = null;
      if (dragFrame) { cancelAnimationFrame(dragFrame); dragFrame = 0; }
      panel.style.transform = "none";
      panel.style.willChange = "";
    });
    window.addEventListener("resize", reclampPanelPosition);
    if (typeof ResizeObserver === "function") {
      const panelSizeObserver = new ResizeObserver(() => {
        // Minimizing should leave the header where the user clicked it.
        if (!panel.classList.contains("minimized")) reclampPanelPosition();
      });
      panelSizeObserver.observe(panel);
    }
    close.addEventListener("click", () => setOpen(false));
    minimize.addEventListener("click", () => setMinimized(!panel.classList.contains("minimized")));
    body.append(creator, tabs, moduleView, about);
    panel.append(head, body, footer);
    updateActiveToggle(state.active);
    shadow.append(style, panel);
    document.documentElement.append(host);

    (async () => {
      try {
        let savedPosition = await storage?.get("panel.position", null);
        const fallbackPosition = readPanelPositionFallback();
        if (!savedPosition && fallbackPosition) {
          savedPosition = fallbackPosition;
          try {
            await storage?.set("panel.position", fallbackPosition);
            clearPanelPositionFallback();
          } catch (error) {
            if (!isInvalidExtensionContext(error)) console.warn("[YTMH] fallback panel position migration failed:", error);
          }
        }
        restorePanelPosition(savedPosition);
        const pinned = await storage?.get("panel.pinnedModules", []);
        if (!pinSaveRevision && !pinSavePending) {
          lastPersistedPins = normalizePins(pinned);
          state.pinned = [...lastPersistedPins];
        }
        apiInput.value = await storage?.apiKey?.get?.() || "";
      } catch (error) { if (!isInvalidExtensionContext(error)) console.warn("[YTMH] panel preferences could not be loaded:", error); }
      renderCards();
      refreshModuleControls();
      const allowed = globalThis.YTMH_SUBSCRIPTIONS_ENABLED === true && globalThis.YTMH_SUBSCRIPTIONS_READY === true;
      for (const module of modules) if (module.requiresModule) {
        const dependent = controls.get(module.id);
        if (dependent) dependent.checkbox.disabled = !allowed;
      }
    })();

    return {
      syncStorageChanges: changes => {
        if (changes["panel.position"]) {
          restorePanelPosition(changes["panel.position"].newValue);
        }
        if (changes["panel.pinnedModules"]) {
          const pinned = changes["panel.pinnedModules"].newValue;
          if (!pinSavePending) {
            lastPersistedPins = normalizePins(pinned);
            state.pinned = [...lastPersistedPins];
            renderCards();
          }
        }
        if (changes["settings.apiKey"] && shadow.activeElement !== apiInput) {
          apiInput.value = changes["settings.apiKey"].newValue || "";
        }
        if ((changes["identity.sponsorBlock.localUserId"] || changes["identity.sponsorBlock.publicUserId"] || changes["identity.deArrow.localUserId"] || changes["identity.deArrow.publicUserId"]) && !about.hidden && !identityContent.hidden) {
          refreshIdentityUI().catch(error => setStatus("Kullanıcı kimliği yenilenemedi: " + errorText(error, "Bilinmeyen hata")));
        }
      },
      updateModules: nextModules => {
        for (const next of nextModules || []) {
          const current = modules.find(module => module.id === next.id);
          if (!current) continue;
          current.isNew = next.isNew === true;
          current.settings = next.settings || [];
          current.enabled = next.enabled === true;
          current.canEnable = next.canEnable !== false;
          current.disabledReason = next.disabledReason || "";

          const control = controls.get(current.id);
          if (control) control.checkbox.checked = current.enabled;
          const card = cards.get(current.id);
          if (card) card.dot.hidden = current.isNew !== true;
        }
        // A settings write must not rebuild the entire category/card tree.
        // Rebuilding used to reset the selected detail state while the user
        // was interacting with a nested control, making the control center
        // jump back to its first group and discarding the selected setting.
        refreshModuleControls();
        applySearch();
        if (state.selected) {
          const selected = modules.find(module => module.id === state.selected);
          if (selected) {
            const selectedSettingKey = state.selectedSetting?.moduleId === selected.id
              ? state.selectedSetting.key
              : null;
            const selectedGroup = state.controlGroups.get(selected.id);
            renderSettings(selected);
            if (selectedGroup) state.controlGroups.set(selected.id, selectedGroup);
            const setting = selectedSettingKey
              ? selected.settings?.find(item => item.key === selectedSettingKey)
              : null;
            if (setting) showSettingInfo(setting, selected);
          }
        }
      },
      toggle: () => {
        if (panel.hidden) setOpen(true);
        else if (panel.classList.contains("minimized")) { setMinimized(false); focusPanel(); }
        else setOpen(false);
      },
      setPrerequisiteState: (subscriptionsEnabled, subscriptionsReady) => {
        globalThis.YTMH_SUBSCRIPTIONS_ENABLED = subscriptionsEnabled === true;
        globalThis.YTMH_SUBSCRIPTIONS_READY = subscriptionsReady === true;
        refreshModuleControls();
      },
      setModuleState: (id, enabled, error = null) => {
        const control = controls.get(id);
        if (control) control.checkbox.checked = Boolean(enabled);
        const selectedModule = cards.get(id)?.module;
        if (selectedModule) selectedModule.enabled = Boolean(enabled);
        if (state.selected === id && selectedModule) renderSettings(selectedModule);
        if (error) setStatus("Hata: " + (error.message || "Modül işlemi başarısız."));
        refreshModuleControls();
      },
      setActive: active => {
        updateActiveToggle(active);
      },
      clearImportBadges: () => {
        for (const module of modules) {
          module.isNew = false;
          for (const setting of module.settings || []) setting.isNew = false;
        }
        for (const { dot } of cards.values()) dot.hidden = true;
        if (state.selected) {
          const selected = modules.find(module => module.id === state.selected);
          if (selected) renderSettings(selected);
        }
      },
      handleKeydown: event => {
        const target = shadow.activeElement;
        if (!target || target === host) return;
        const keyboard = {
          key: event.key, code: event.code, location: event.location,
          ctrlKey: event.ctrlKey, shiftKey: event.shiftKey, altKey: event.altKey,
          metaKey: event.metaKey, repeat: event.repeat, isComposing: event.isComposing
        };
        // Keep forwarded synthetic key events inside the shadow root.
        // Composed events would also reach YouTube's document listeners.
        const local = { bubbles: true, cancelable: true, composed: false };
        let forwarded = new KeyboardEvent("keydown", { ...keyboard, ...local });
        // Firefox can force KeyboardEvent.composed=true despite the init value.
        // A plain Event with the properties consumed by our own controls keeps
        // the event contained and still supports preventDefault().
        if (forwarded.composed) {
          forwarded = new Event("keydown", local);
          for (const [key, value] of Object.entries(keyboard)) {
            Object.defineProperty(forwarded, key, { value });
          }
        }
        if (!target.dispatchEvent(forwarded)) event.preventDefault();
      },
      isVisible: () => !panel.hidden
    };
  }

  globalThis.YTMH.createPanel = createPanel;
})();
