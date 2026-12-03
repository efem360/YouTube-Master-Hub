(() => {
  "use strict";

  const STYLE_ID = "ytmh-premium-style-logo";

  function createPremiumStyleLogoModule() {
    let observer = null;
    let enabled = false;
    let applied = false;

    function apply() {
      if (!enabled || applied) return;
      // Kaynak userscript'teki gibi yalnızca oturum açmış kullanıcıda göster.
      if (!document.querySelector("#avatar-btn")) return;
      if (document.querySelector('a[href^="https://accounts.google.com"]')) return;
      const style = document.createElement("style");
      style.id = STYLE_ID;
      style.textContent = `
        ytd-logo { display:inline-flex !important; align-items:center !important; }
        ytd-logo::after {
          content:"Premium";
          display:inline-block;
          margin-left:3px;
          color:var(--yt-spec-text-primary,#0f0f0f);
          font:600 12px/1 Arial,sans-serif;
          letter-spacing:-.25px;
          white-space:nowrap;
        }
        [dark] ytd-logo::after { color:var(--yt-spec-text-primary,#f1f1f1); }
      `;
      (document.head || document.documentElement).append(style);
      applied = true;
    }

    function start() {
      if (enabled) return;
      enabled = true;
      apply();
      observer = new MutationObserver(apply);
      observer.observe(document.documentElement, { childList:true, subtree:true });
    }

    function stop() {
      if (!enabled) return;
      enabled = false;
      observer?.disconnect();
      observer = null;
      document.getElementById(STYLE_ID)?.remove();
      applied = false;
    }

    return {
      id:"premium-style-logo",
      label:"Premium Tarzı Logo",
      category:"Görünüm ve kişiselleştirme",
      isNew:true,
      description:"YouTube logosunun yanına Premium tarzı bir yazı ekler.",
      details:"Kaynak klasöründeki Premium Logo userscript'inin görsel amacını WebExtension'a taşır. Yalnızca oturum açmış masaüstü YouTube arayüzünde logo yanına 'Premium' etiketi ekler. Gerçek YouTube Premium aboneliği, reklamsız oynatma veya Premium hesap yetkisi sağlamaz. YouTube logo DOM'u değişirse görünüm etkilenebilir.",
      defaultEnabled:false,
      start,
      stop
    };
  }

  globalThis.YTMH.createPremiumStyleLogoModule = createPremiumStyleLogoModule;
})();
