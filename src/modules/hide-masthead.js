(() => {
  "use strict";

  const STYLE_ID = "ytmh-hide-masthead-style";

  function createHideMastheadModule() {
    let style = null;

    function start() {
      if (style?.isConnected) return;
      style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = [
        "#masthead-container { opacity:0; transition:opacity .1s ease; }",
        "#masthead-container:hover, #masthead-container:focus-within { opacity:1; }"
      ].join("\n");
      (document.head || document.documentElement).append(style);
    }

    function stop() {
      style?.remove();
      style = null;
      document.getElementById(STYLE_ID)?.remove();
    }

    return {
      id: "hide-masthead",
      label: "Üst Barı Gizle",
      category: "Görünüm ve kişiselleştirme",
      introducedInVersion: "0.1.0-dev.13",
      description: "YouTube üst çubuğunu gizler; üzerine gelince veya klavye odağı alınca gösterir.",
      details: "YouTube'un üst çubuğunu normal durumda gizler. Fareyle üzerine geldiğinde veya klavyeyle bu alana geçtiğinde yeniden görünür; böylece arama ve hesap düğmelerine ulaşabilirsin.",
      defaultEnabled: false,
      start,
      stop
    };
  }

  globalThis.YTMH.createHideMastheadModule = createHideMastheadModule;
})();