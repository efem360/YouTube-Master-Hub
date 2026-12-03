(() => {
  "use strict";

  function createDisableAutoplayModule() {
    let observer = null;
    let navigationHandler = null;
    let timer = null;
    let enabled = false;
    let clicking = false;

    const SELECTORS = [
      "#movie_player .ytp-autonav-toggle-button",
      "ytd-compact-autoplay-renderer #toggle",
      "ytd-watch-flexy #autoplay yt-toggle-button-renderer",
      "ytd-watch-flexy #autoplay button"
    ];

    function isOn(toggle) {
      const state = toggle.getAttribute("aria-checked") ||
        toggle.getAttribute("aria-pressed") ||
        toggle.getAttribute("checked");
      if (state !== null) return state === "true" || state === "checked";
      return toggle.classList.contains("ytp-autonav-toggle-button") &&
        toggle.classList.contains("ytp-autonav-toggle-button-checked");
    }

    function disable() {
      timer = null;
      if (!enabled || clicking) return;
      for (const selector of SELECTORS) {
        const toggle = document.querySelector(selector);
        if (!toggle || !isOn(toggle)) continue;
        clicking = true;
        toggle.click();
        setTimeout(() => { clicking = false; }, 250);
        break;
      }
    }

    function schedule() {
      if (!enabled || timer) return;
      timer = setTimeout(disable, 160);
    }

    function observe() {
      observer?.disconnect();
      const root = document.querySelector("#movie_player") ||
        document.querySelector("ytd-watch-flexy") || document.body;
      observer = new MutationObserver(schedule);
      observer.observe(root, {
        childList: true, subtree: true, attributes: true,
        attributeFilter: ["aria-checked", "aria-pressed", "checked", "class"]
      });
    }

    function start() {
      if (enabled) return;
      enabled = true;
      observe();
      navigationHandler = () => {
        if (!enabled) return;
        observe();
        schedule();
      };
      document.addEventListener("yt-navigate-finish", navigationHandler);
      window.addEventListener("popstate", navigationHandler);
      schedule();
    }

    function stop() {
      if (!enabled) return;
      enabled = false;
      observer?.disconnect();
      observer = null;
      if (navigationHandler) {
        document.removeEventListener("yt-navigate-finish", navigationHandler);
        window.removeEventListener("popstate", navigationHandler);
      }
      navigationHandler = null;
      clearTimeout(timer);
      timer = null;
      clicking = false;
    }

    return {
      id: "disable-autoplay",
      label: "Otomatik Oynatmayı Kapat",
      category: "Oynatıcı",
      isNew: true,
      description: "Bir video bittiğinde sonraki videonun kendiliğinden başlamasını engeller.",
      details: "YouTube oynatıcısındaki otomatik oynatma anahtarını kapalı tutar. Yeni videoya geçildiğinde de ayarı yeniden kontrol eder. YouTube'un oynatıcı düğmesi bulunamazsa işlem yapmaz. Özelliği kapatmak, otomatik oynatma anahtarını kendiliğinden açmaz; son durum YouTube'da kaldığı gibi korunur.",
      defaultEnabled: false,
      start,
      stop
    };
  }

  globalThis.YTMH.createDisableAutoplayModule = createDisableAutoplayModule;
})();
