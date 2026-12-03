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
      details: "Kaynak Master Hub 2.2.0 içindeki Üst Bar Gizle davranışını bağımsız WebExtension özelliği olarak taşır. Masthead normal durumda saydamlaşır; fareyle üzerine gelindiğinde veya içindeki bir denetime klavye odağı verildiğinde tekrar görünür. Üst çubuğu DOM'dan kaldırmaz, arama ve hesap kontrollerine erişimi korur. Kapatıldığında eklenen CSS tamamen kaldırılır.",
      defaultEnabled: false,
      start,
      stop
    };
  }

  globalThis.YTMH.createHideMastheadModule = createHideMastheadModule;
})();