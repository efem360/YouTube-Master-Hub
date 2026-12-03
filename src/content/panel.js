(() => {
  "use strict";

  function createPanel(onToggle) {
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
        width: 300px; max-width: calc(100vw - 32px); padding: 14px;
        border: 1px solid #444; border-radius: 12px; background: #181818;
        color: #f1f1f1; font: 13px/1.45 Arial,sans-serif;
        box-shadow: 0 10px 35px #0008;
      }
      .panel[hidden] { display: none; }
      .head { display:flex; align-items:center; justify-content:space-between; gap:12px; margin-bottom:12px; }
      .title { margin:0; font-size:15px; font-weight:700; }
      .close { border:0; background:transparent; color:#bbb; font-size:20px; cursor:pointer; }
      .hint { color:#aaa; font-size:11px; margin:0 0 12px; }
      .module { display:flex; align-items:flex-start; gap:10px; padding:10px 0; border-top:1px solid #333; }
      .module input { margin-top:3px; accent-color:#3ea6ff; }
      .module strong { display:block; font-size:13px; }
      .module small { display:block; color:#aaa; margin-top:2px; }
      .status { min-height:18px; color:#aaa; font-size:11px; margin-top:8px; }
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
    close.setAttribute("aria-label", "Close panel");
    head.append(title, close);

    const hint = document.createElement("p");
    hint.className = "hint";
    hint.textContent = "Panel shortcut: Ctrl + Alt + Y";

    const moduleRow = document.createElement("label");
    moduleRow.className = "module";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    const copy = document.createElement("span");
    const name = document.createElement("strong");
    name.textContent = "Hız Kontrol Paneli";
    const description = document.createElement("small");
    description.textContent = "Oynatıcıda 0.5x–5.0x hız düğmeleri.";
    copy.append(name, description);
    moduleRow.append(checkbox, copy);

    const status = document.createElement("div");
    status.className = "status";
    status.textContent = "Başlangıç modülü: 1";

    panel.append(head, hint, moduleRow, status);
    shadow.append(style, launcher, panel);
    document.documentElement.append(host);

    const setOpen = (open) => { panel.hidden = !open; };
    launcher.addEventListener("click", () => setOpen(panel.hidden));
    close.addEventListener("click", () => setOpen(false));
    checkbox.addEventListener("change", () => {
      status.textContent = checkbox.checked ? "Modül etkinleştiriliyor…" : "Modül kapatılıyor…";
      Promise.resolve(onToggle(checkbox.checked)).catch((error) => {
        checkbox.checked = false;
        status.textContent = `Hata: ${error?.message || "Modül başlatılamadı"}`;
      });
    });

    return {
      toggle: () => setOpen(panel.hidden),
      setModuleState: (enabled) => {
        checkbox.checked = Boolean(enabled);
        status.textContent = enabled ? "Hız kontrolü etkin." : "Hız kontrolü kapalı.";
      }
    };
  }

  globalThis.YTMH.createPanel = createPanel;
})();
