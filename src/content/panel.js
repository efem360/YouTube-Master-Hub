(() => {
  "use strict";
  function createPanel(modules, onToggle) {
    const host = document.createElement("div");
    host.id = "ytmh-panel-host";
    const shadow = host.attachShadow({ mode: "closed" });
    const style = document.createElement("style");
    style.textContent = `
      :host { all:initial; } * { box-sizing:border-box; }
      .panel { position:fixed; right:22px; bottom:22px; z-index:2147483647; width:330px; max-width:calc(100vw - 32px); max-height:min(65vh,520px); overflow:auto; padding:14px; border:1px solid #444; border-radius:12px; background:#181818; color:#f1f1f1; font:13px/1.45 Arial,sans-serif; box-shadow:0 10px 35px #0008; }
      .panel[hidden] { display:none; }
      .head { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:10px; }
      .title { margin:0; font-size:15px; font-weight:700; }
      .close { border:0; background:transparent; color:#bbb; font-size:20px; cursor:pointer; }
      .hint { color:#aaa; font-size:11px; margin:0 0 8px; }
      .module { display:flex; align-items:flex-start; gap:10px; padding:10px 0; border-top:1px solid #333; }
      .module input { margin-top:3px; accent-color:#3ea6ff; }
      .module strong { display:block; font-size:13px; }
      .module small { display:block; color:#aaa; margin-top:2px; line-height:1.35; }
      .status { min-height:16px; color:#aaa; font-size:11px; margin-top:7px; overflow-wrap:anywhere; }
      .status-action { display:inline-block; margin-top:7px; border:1px solid #555; border-radius:6px; padding:6px 9px; background:#292929; color:#fff; font:600 11px Arial,sans-serif; cursor:pointer; }
      .status-action:hover { background:#3a3a3a; }
    `;
    const panel = document.createElement("section");
    panel.className = "panel";
    panel.hidden = true;
    panel.setAttribute("aria-label", "YouTube Master Hub");
    const head = document.createElement("div");
    head.className = "head";
    const title = document.createElement("h2");
    title.className = "title";
    title.textContent = "YouTube Master Hub";
    const close = document.createElement("button");
    close.className = "close";
    close.type = "button";
    close.textContent = "×";
    close.setAttribute("aria-label", "Paneli kapat");
    head.append(title, close);
    const hint = document.createElement("p");
    hint.className = "hint";
    hint.textContent = "Panel: Ctrl + Alt + Y veya tarayıcı araç çubuğundaki eklenti simgesi";
    const list = document.createElement("div");
    const status = document.createElement("div");
    status.className = "status";
    status.textContent = "Hazır";
    function showStatus(message, action = null) {
      status.replaceChildren(document.createTextNode(message));
      if (action) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "status-action";
        button.textContent = action.label;
        button.addEventListener("click", action.run, { once:true });
        status.append(document.createElement("br"), button);
      }
    }
    const controls = new Map();
    for (const module of modules) {
      const row = document.createElement("label");
      row.className = "module";
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.dataset.moduleId = module.id;
      const copy = document.createElement("span");
      const name = document.createElement("strong");
      name.textContent = module.label;
      const description = document.createElement("small");
      description.textContent = module.description || "";
      copy.append(name, description);
      row.append(checkbox, copy);
      list.append(row);
      controls.set(module.id, checkbox);
      checkbox.addEventListener("change", async () => {
        checkbox.disabled = true;
        showStatus(checkbox.checked ? "Modül etkinleştiriliyor…" : "Modül kapatılıyor…");
        try {
          await onToggle(module.id, checkbox.checked);
          if (checkbox.checked && module.id === "subscribed-channel-highlighter") {
            showStatus(module.label + ": etkin. Kanal kayıtlarını toplamak için Abonelikler sayfasına gidin.", {
              label:"Abonelikler sayfasını aç",
              run:() => location.assign("/feed/channels")
            });
          } else {
            showStatus(checkbox.checked ? module.label + ": etkin." : module.label + ": kapalı.");
          }
        } catch (error) {
          checkbox.checked = !checkbox.checked;
          const action = error?.code === "YTMH_SUBSCRIPTIONS_NOT_FOUND"
            ? { label:"Abonelikler sayfasına git", run:() => location.assign("/feed/channels") }
            : null;
          showStatus("Hata: " + (error?.message || "Modül işlemi başarısız."), action);
        } finally { checkbox.disabled = false; }
      });
    }
    panel.append(head, hint, list, status);
    shadow.append(style, panel);
    document.documentElement.append(host);
    const setOpen = open => { panel.hidden = !open; };
    close.addEventListener("click", () => setOpen(false));
    return {
      toggle: () => setOpen(panel.hidden),
      setModuleState: (id, enabled, error = null) => {
        const checkbox = controls.get(id);
        if (checkbox) checkbox.checked = Boolean(enabled);
        if (error) showStatus("Hata: " + (error.message || "Modül işlemi başarısız."));
      }
    };
  }
  globalThis.YTMH.createPanel = createPanel;
})();
