(() => {
  "use strict";

  // Görsel dil: efem360 Google Control Panel (GPL-3.0) tasarımından uyarlanmıştır.
  // YouTube Master Hub için işlevsel kapsam ve içerik ayrı tutulur.
  function createPanel(modules, onToggle) {
    const host = document.createElement("div");
    host.id = "ytmh-panel-host";
    const shadow = host.attachShadow({ mode: "closed" });

    const style = document.createElement("style");
    style.textContent = `
      :host { all:initial; font-family:Inter,"Segoe UI",Arial,sans-serif; color:#edf2ff; }
      * { box-sizing:border-box; }
      button,input { font:inherit; }
      .panel {
        position:fixed; z-index:2147483645; right:16px; bottom:16px;
        width:min(410px,calc(100vw - 24px)); height:min(740px,calc(100vh - 32px));
        min-height:390px; display:flex; flex-direction:column; overflow:hidden;
        color:#eef2ff; background:#101626; border:1px solid #303d59;
        border-radius:18px; box-shadow:0 20px 70px #000a; font-size:12px;
      }
      .panel[hidden] { display:none; }
      .head {
        flex:0 0 auto; padding:11px 12px;
        background:linear-gradient(120deg,#1b2850,#29265a);
        display:flex; align-items:center; justify-content:space-between; gap:8px;
      }
      .brand { flex:1; min-width:0; }
      .brand strong { display:block; color:#fff; font-size:13px; letter-spacing:.25px; }
      .brand small { display:block; color:#b7c4ed; margin-top:3px; font-size:10px; }
      .head-actions { flex:0 0 auto; display:flex; gap:5px; }
      .icon {
        min-width:31px; height:29px; padding:3px 8px; border:1px solid #53618b;
        border-radius:8px; background:#263353; color:white; cursor:pointer; font-size:16px;
      }
      .explain {
        flex:0 0 auto; margin:8px 10px 0; padding:8px 10px 9px 12px;
        border:1px solid #65502b; border-left:4px solid #ffb52e;
        border-radius:9px; background:linear-gradient(110deg,#292313,#20243b 75%);
        box-shadow:0 0 12px #ffb52e12;
      }
      .explain-label { display:block; color:#ffc75e; font-size:9px; font-weight:900; letter-spacing:.7px; margin-bottom:4px; }
      .explain strong { display:block; color:#fff0c9; font-size:11px; margin-bottom:3px; }
      .explain p { margin:0; color:#e4ddc8; font-size:10px; line-height:1.45; }
      .body {
        display:flex; flex-direction:column; flex:1; min-height:0; gap:7px;
        padding:8px 9px 10px; overflow-y:auto; scrollbar-width:thin;
        scrollbar-color:#455779 #101626;
      }
      .search-row { display:flex; align-items:center; gap:5px; }
      .search {
        flex:1; min-width:0; padding:9px; border:1px solid #364665; border-radius:9px;
        outline:none; background:#080e1a; color:white; font-size:11px;
      }
      .search:focus { border-color:#8c9cff; box-shadow:0 0 0 2px #657bff22; }
      .tabs { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:5px; }
      .tab {
        padding:8px 5px; border:1px solid #2e3c5b; border-radius:8px;
        background:#18233b; color:#aebcdb; font-size:10px; font-weight:800; cursor:pointer;
      }
      .tab.active { background:#344b87; border-color:#849cff; color:white; }
      .module-grid { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:6px; }
      .module-card {
        display:flex; align-items:flex-start; gap:8px; min-width:0; min-height:82px;
        padding:9px 8px; border:1px solid #2b3a57; border-radius:10px;
        background:#151f34; transition:border-color .18s,background .18s;
      }
      .module-card:hover { border-color:#718bd0; background:#1b2945; }
      .module-card[hidden] { display:none !important; }
      .module-copy { flex:1; min-width:0; }
      .module-copy strong { display:block; color:#e8efff; font-size:11px; font-weight:750; line-height:1.4; }
      .module-copy small { display:block; margin-top:4px; color:#b2c1e2; font-size:10px; line-height:1.4; }
      .switch { position:relative; flex:0 0 31px; width:31px; height:18px; margin-top:1px; }
      .switch input { position:absolute; width:1px; height:1px; opacity:0; }
      .track { position:absolute; inset:0; border:1px solid #53617a; border-radius:20px; background:#26334a; cursor:pointer; transition:.18s; }
      .track:before { content:""; position:absolute; left:2px; top:2px; width:12px; height:12px; border-radius:50%; background:#aebbd0; transition:.18s; }
      .switch input:checked + .track { background:#2769bd; border-color:#438be2; }
      .switch input:checked + .track:before { transform:translateX(13px); background:white; }
      .switch input:focus-visible + .track { outline:2px solid #8c9cff; outline-offset:2px; }
      .switch input:disabled + .track { opacity:.5; cursor:wait; }
      .section-title { color:#9eafd4; font-size:10px; font-weight:800; letter-spacing:.45px; text-transform:uppercase; margin:2px 0 0; }
      .empty { grid-column:1/-1; padding:15px 10px; text-align:center; color:#93a4c7; border:1px dashed #334463; border-radius:9px; font-size:10px; }
      .about-card { padding:10px; border:1px solid #2b3a57; border-radius:10px; background:#151f34; color:#b2c1e2; font-size:10px; line-height:1.55; }
      .about-card strong { display:block; color:#e8efff; font-size:11px; margin-bottom:4px; }
      .about-card kbd { padding:2px 5px; border:1px solid #53618b; border-radius:5px; background:#263353; color:#fff; font:10px Consolas,monospace; }
      .footer { flex:0 0 auto; min-height:39px; padding:8px 11px; border-top:1px solid #263650; background:#0d1729; }
      .status { color:#a8b8d0; font-size:10px; line-height:1.4; overflow-wrap:anywhere; }
      .status-action {
        display:inline-block; margin-top:6px; padding:6px 9px; border:1px solid #3a4c70;
        border-radius:8px; background:#1c2944; color:#eaf0ff; font-size:10px;
        font-weight:700; cursor:pointer;
      }
      .status-action:hover { background:#26395e; border-color:#718bd0; }
      .panel.minimized { height:auto; min-height:0; }
      .panel.minimized .explain,.panel.minimized .body,.panel.minimized .footer { display:none; }
      @media(max-width:360px) {
        .panel { right:8px; bottom:8px; width:calc(100vw - 16px); height:calc(100vh - 16px); }
        .module-grid { grid-template-columns:1fr; }
      }
    `;

    const panel = document.createElement("section");
    panel.className = "panel";
    panel.hidden = true;
    panel.setAttribute("aria-label", "YouTube Master Hub");

    const head = document.createElement("header");
    head.className = "head";
    const brand = document.createElement("div");
    brand.className = "brand";
    const brandTitle = document.createElement("strong");
    brandTitle.textContent = "✦ YouTube Master Hub";
    const brandSubtitle = document.createElement("small");
    brandSubtitle.textContent = "YouTube deneyiminin kontrol merkezi";
    brand.append(brandTitle, brandSubtitle);

    const headActions = document.createElement("div");
    headActions.className = "head-actions";
    const minimize = document.createElement("button");
    minimize.className = "icon";
    minimize.type = "button";
    minimize.textContent = "−";
    minimize.title = "Paneli küçült";
    minimize.setAttribute("aria-label", "Paneli küçült");
    const close = document.createElement("button");
    close.className = "icon";
    close.type = "button";
    close.textContent = "×";
    close.title = "Paneli kapat";
    close.setAttribute("aria-label", "Paneli kapat");
    headActions.append(minimize, close);
    head.append(brand, headActions);

    const explain = document.createElement("section");
    explain.className = "explain";
    const explainLabel = document.createElement("small");
    explainLabel.className = "explain-label";
    explainLabel.textContent = "✦ MASTER HUB BİLGİLENDİRME";
    const explainTitle = document.createElement("strong");
    explainTitle.textContent = "Modüller tek noktadan yönetiliyor";
    const explainText = document.createElement("p");
    explainText.textContent = "Yalnızca etkinleştirdiğiniz özellikler çalışır. Bir modülü kapattığınızda kendi eklediği kontroller ve gözlemciler temizlenir.";
    explain.append(explainLabel, explainTitle, explainText);

    const body = document.createElement("main");
    body.className = "body";
    const searchRow = document.createElement("div");
    searchRow.className = "search-row";
    const search = document.createElement("input");
    search.className = "search";
    search.type = "search";
    search.placeholder = "⌕ Modüllerde ara...";
    search.setAttribute("aria-label", "Modüllerde ara");
    search.autocomplete = "off";
    searchRow.append(search);

    const tabs = document.createElement("nav");
    tabs.className = "tabs";
    const modulesTab = document.createElement("button");
    modulesTab.className = "tab active";
    modulesTab.type = "button";
    modulesTab.textContent = "Modüller";
    const aboutTab = document.createElement("button");
    aboutTab.className = "tab";
    aboutTab.type = "button";
    aboutTab.textContent = "Kısayollar ve bilgi";
    tabs.append(modulesTab, aboutTab);

    const moduleSection = document.createElement("section");
    const moduleHeading = document.createElement("h3");
    moduleHeading.className = "section-title";
    moduleHeading.textContent = "Kullanılabilir modüller";
    const list = document.createElement("div");
    list.className = "module-grid";

    const about = document.createElement("section");
    about.hidden = true;
    about.className = "about-card";
    const aboutTitle = document.createElement("strong");
    aboutTitle.textContent = "Panel kullanımı";
    const aboutText = document.createElement("div");
    aboutText.append(
      document.createTextNode("Paneli "),
      Object.assign(document.createElement("kbd"), { textContent:"Ctrl + Alt + Y" }),
      document.createTextNode(" ile açıp kapatabilir veya tarayıcı araç çubuğundaki eklenti simgesini kullanabilirsiniz. X paneli kapatır; − paneli geçici olarak küçültür. Modüller varsayılan olarak kapalıdır.")
    );
    about.append(aboutTitle, aboutText);

    const controls = new Map();
    for (const module of modules) {
      const card = document.createElement("article");
      card.className = "module-card";
      const copy = document.createElement("span");
      copy.className = "module-copy";
      const name = document.createElement("strong");
      name.textContent = module.label;
      const description = document.createElement("small");
      description.textContent = module.description || "";
      copy.append(name, description);

      const switchLabel = document.createElement("label");
      switchLabel.className = "switch";
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.dataset.moduleId = module.id;
      checkbox.setAttribute("aria-label", module.label + " modülünü etkinleştir");
      const track = document.createElement("span");
      track.className = "track";
      switchLabel.append(checkbox, track);
      card.append(copy, switchLabel);
      list.append(card);
      controls.set(module.id, { checkbox, card, name, description });

      checkbox.addEventListener("change", async () => {
        checkbox.disabled = true;
        setStatus(checkbox.checked ? module.label + " etkinleştiriliyor…" : module.label + " kapatılıyor…");
        try {
          await onToggle(module.id, checkbox.checked);
          if (checkbox.checked && module.id === "subscribed-channel-highlighter") {
            setStatus(module.label + " etkin. Kanal kayıtlarını toplamak için Abonelikler sayfasına gidin.", {
              label:"Abonelikler sayfasını aç",
              run:() => location.assign("/feed/channels")
            });
          } else {
            setStatus(checkbox.checked ? module.label + ": etkin." : module.label + ": kapalı.");
          }
        } catch (error) {
          checkbox.checked = !checkbox.checked;
          const action = error?.code === "YTMH_SUBSCRIPTIONS_NOT_FOUND"
            ? { label:"Abonelikler sayfasına git", run:() => location.assign("/feed/channels") }
            : null;
          setStatus("Hata: " + (error?.message || "Modül işlemi başarısız."), action);
        } finally {
          checkbox.disabled = false;
          applySearch();
        }
      });
    }

    if (!modules.length) {
      const empty = document.createElement("div");
      empty.className = "empty";
      empty.textContent = "Henüz modül eklenmedi.";
      list.append(empty);
    }

    moduleSection.append(moduleHeading, list);
    body.append(searchRow, tabs, moduleSection, about);

    const footer = document.createElement("footer");
    footer.className = "footer";
    const status = document.createElement("div");
    status.className = "status";
    status.textContent = "Hazır";
    footer.append(status);

    function setStatus(message, action = null) {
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

    function applySearch() {
      const term = search.value.trim().toLocaleLowerCase("tr-TR");
      let visible = 0;
      for (const { checkbox, card, name, description } of controls.values()) {
        const haystack = (name.textContent + " " + description.textContent).toLocaleLowerCase("tr-TR");
        card.hidden = Boolean(term) && !haystack.includes(term);
        if (!card.hidden) visible++;
      }
      let empty = list.querySelector(".empty-search");
      if (term && visible === 0) {
        if (!empty) {
          empty = document.createElement("div");
          empty.className = "empty empty-search";
          empty.textContent = "Aramanızla eşleşen modül bulunamadı.";
          list.append(empty);
        }
      } else {
        empty?.remove();
      }
    }

    search.addEventListener("input", applySearch);
    modulesTab.addEventListener("click", () => {
      modulesTab.classList.add("active");
      aboutTab.classList.remove("active");
      moduleSection.hidden = false;
      about.hidden = true;
      searchRow.hidden = false;
    });
    aboutTab.addEventListener("click", () => {
      aboutTab.classList.add("active");
      modulesTab.classList.remove("active");
      moduleSection.hidden = true;
      about.hidden = false;
      searchRow.hidden = true;
    });

    const setOpen = open => {
      panel.hidden = !open;
      if (open) panel.classList.remove("minimized");
    };
    close.addEventListener("click", () => setOpen(false));
    minimize.addEventListener("click", () => panel.classList.toggle("minimized"));
    shadow.append(style, panel);
    panel.append(head, explain, body, footer);
    document.documentElement.append(host);

    shadow.addEventListener("keydown", event => {
      if (event.key === "Escape" && !panel.hidden) setOpen(false);
    });

    return {
      toggle: () => {
        if (panel.hidden) setOpen(true);
        else if (panel.classList.contains("minimized")) panel.classList.remove("minimized");
        else setOpen(false);
      },
      setModuleState: (id, enabled, error = null) => {
        const control = controls.get(id);
        if (control) control.checkbox.checked = Boolean(enabled);
        if (error) setStatus("Hata: " + (error.message || "Modül işlemi başarısız."));
      }
    };
  }

  globalThis.YTMH.createPanel = createPanel;
})();
