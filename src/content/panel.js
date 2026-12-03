(() => {
  "use strict";

  function createPanel(modules, onToggle) {
    const host = document.createElement("div");
    host.id = "ytmh-panel-host";
    const shadow = host.attachShadow({ mode: "closed" });

    const style = document.createElement("style");
    style.textContent = `
      :host { all: initial; }
      * { box-sizing: border-box; }
      .launcher {
        position: fixed; right: 22px; bottom: 22px; z-index: 2147483647;
        border: 1px solid #555; border-radius: 999px; padding: 10px 14px;
        background: #202124; color: #fff; font: 600 13px/1.2 Arial,sans-serif;
        cursor: pointer; box-shadow: 0 4px 18px #0005;
      }
      .panel {
        position: fixed; right: 22px; bottom: 70px; z-index: 2147483647;
        width: 330px; max-width: calc(100vw - 32px); max-height: min(65vh, 520px);
        overflow: auto; padding: 14px; border: 1px solid #444; border-radius: 12px;
        background: #181818; color: #f1f1f1; font: 13px/1.45 Arial,sans-serif;
        box-shadow: 0 10px 35px #0008;
      }
      .panel[hidden] { display: none; }
      .head { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:10px; }
      .title { margin:0; font-size:15px; font-weight:700; }
      .close { border:0; background:transparent; color:#bbb; font-size:20px; cursor:pointer; }
      .hint { color:#aaa; font-size:11px; margin:0 0 8px; }
      .module { display:flex; align-items:flex-start; gap:10px; padding:10px 0; border-top:1px solid #333; }
      .module input { margin-top:3px; accent-color:#3ea6ff; }
      .module strong { display:block; font-size:13px; }
      .module small { display:block; color:#aaa; margin-top:2px; line-height:1.35; }
      .status { min-height:16px; color:#aaa; font-size:11px; margin-top:7px; overflow-wrap:anywhere; }
    `;

    const launcher = document.createElement("button");
    launcher.className = "launcher";
    launcher.type = "button";
    launcher.textContent = "YouTube Hub";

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
    hint.textContent = "Panel: Ctrl + Alt + Y";

    const list = document.createElement("div");
    const status = document.createElement("div");
    status.className = "status";
    status.textContent = "Hazır";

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
        status.textContent = checkbox.checked ? "Modül etkinleştiriliyor…" : "Modül kapatılıyor…";
        try {
          await onToggle(module.id, checkbox.checked);
          status.textContent = checkbox.checked ? module.label + ": etkin." : module.label + ": kapalı.";
        } catch (error) {
          checkbox.checked = !checkbox.checked;
          status.textContent = "Hata: " + (error?.message || "Modül işlemi başarısız.");
        } finally {
          checkbox.disabled = false;
        }
      });
    }

    panel.append(head, hint, list, status);
    shadow.append(style, launcher, panel);
    document.documentElement.append(host);

    const setOpen = open => { panel.hidden = !open; };
    launcher.addEventListener("click", () => setOpen(panel.hidden));
    close.addEventListener("click", () => setOpen(false));

    return {
      toggle: () => setOpen(panel.hidden),
      setModuleState: (id, enabled, error = null) => {
        const checkbox = controls.get(id);
        if (checkbox) checkbox.checked = Boolean(enabled);
        if (error) status.textContent = "Hata: " + (error.message || "Modül işlemi başarısız.");
      }
    };
  }

  globalThis.YTMH.createPanel = createPanel;
})();
