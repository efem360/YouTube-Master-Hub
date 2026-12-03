(() => {
  "use strict";

  const STYLE_ID = "ytmh-hide-comments-style";

  function createHideCommentsModule() {
    let style = null;

    function start() {
      if (style?.isConnected) return;
      style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = [
        "ytd-comments",
        "ytd-comment-thread-renderer",\n        "ytd-comment-renderer",
        "ytd-comment-view-model",
        "ytd-comment-replies-renderer",
        "ytd-comments-header-renderer",
        "ytd-comments-entry-point-header-renderer",
        "ytm-comment-section-renderer",
        "ytm-comment-thread-renderer",\n        "ytm-comment-renderer",\n        "ytm-comment-replies-renderer",
        "ytm-comment-view-model",
        "ytcp-comments",
        "ytcp-comment",\n        "ytcp-comment-thread"
      ].join(",\n") + " { display:none !important; }";
      (document.head || document.documentElement).append(style);
    }

    function stop() {
      style?.remove();
      style = null;
      document.getElementById(STYLE_ID)?.remove();
    }

    return {
      id: "hide-comments",
      label: "Yorumları Gizle",
      category: "Görünüm ve kişiselleştirme",
      introducedInVersion: "0.1.0-dev.13",
      description: "YouTube sayfalarındaki yorum alanlarını tek anahtarla gizler veya geri getirir.",
      details: "Etkinleştirildiğinde YouTube'un video yorum kapsayıcısını, yorum dizilerini, yanıtları ve desteklenen mobil yorum bileşenlerini CSS ile gizler. Ana sayfa, arama ve öneri kartlarını etkilemez. Özelliği kapattığınızda eklediği stil kaldırılır ve yorumlar tekrar görünür. Yorumları silmez, göndermez veya YouTube hesabınızdaki yorum verilerine dokunmaz. YouTube'un yeni arayüz bileşenleri eklemesi halinde yeni seçiciler gerekebilir.",
      defaultEnabled: false,
      start,
      stop
    };
  }

  globalThis.YTMH.createHideCommentsModule = createHideCommentsModule;
})();