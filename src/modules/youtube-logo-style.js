(() => {
  "use strict";

  const ID = "youtube-logo-style";
  const ENABLED_KEY = "module." + ID + ".enabled";
  const LEGACY_SETTINGS_KEY = "youtubeRedux.settings";
  const LEGACY_PREMIUM_KEY = "module.premium-style-logo.enabled";
  const CHOICE_KEY = "module." + ID + ".classicLogoChoice";
  const FAVICON_KEY = "module." + ID + ".favicon";
  const STYLE_ID = "ytmh-youtube-logo-style";
  const LOGO_OPTIONS = [
    ["premium", "Premium logosu"],
    ["XL", "XL"],
    ["2005", "2005"],
    ["2005alt", "2005 (alternatif)"],
    ["2011", "2011"],
    ["2013", "2013"],
    ["2015", "2015"],
    ["2015alt", "2015 (alternatif)"],
    ["2017", "2017 (YouTube varsayılanı)"]
  ];
  const FAVICON_OPTIONS = [
    ["1", "Klasik 1"],
    ["2", "Klasik 2"],
    ["3", "YouTube varsayılanı"]
  ];
  const SVG_MARKUP = "<g><path d=\"M14.4848 20C14.4848 20 23.5695 20 25.8229 19.4C27.0917 19.06 28.0459 18.08 28.3808 16.87C29 14.65 29 9.98 29 9.98C29 9.98 29 5.34 28.3808 3.14C28.0459 1.9 27.0917 0.94 25.8229 0.61C23.5695 0 14.4848 0 14.4848 0C14.4848 0 5.42037 0 3.17711 0.61C1.9286 0.94 0.954148 1.9 0.59888 3.14C0 5.34 0 9.98 0 9.98C0 9.98 0 14.65 0.59888 16.87C0.954148 18.08 1.9286 19.06 3.17711 19.4C5.42037 20 14.4848 20 14.4848 20Z\" fill=\"#FF0033\"/><path d=\"M19 10L11.5 5.75V14.25L19 10Z\" fill=\"white\"/></g><g id=\"youtube-paths_yt19\"><path d=\"M32.1819 2.10016V18.9002H34.7619V12.9102H35.4519C38.8019 12.9102 40.5619 11.1102 40.5619 7.57016V6.88016C40.5619 3.31016 39.0019 2.10016 35.7219 2.10016H32.1819ZM37.8619 7.63016C37.8619 10.0002 37.1419 11.0802 35.4019 11.0802H34.7619V3.95016H35.4519C37.4219 3.95016 37.8619 4.76016 37.8619 7.13016V7.63016Z\"/><path d=\"M41.982 18.9002H44.532V10.0902C44.952 9.37016 45.992 9.05016 47.302 9.32016L47.462 6.33016C47.292 6.31016 47.142 6.29016 47.002 6.29016C45.802 6.29016 44.832 7.20016 44.342 8.86016H44.162L43.952 6.54016H41.982V18.9002Z\"/><path d=\"M55.7461 11.5002C55.7461 8.52016 55.4461 6.31016 52.0161 6.31016C48.7861 6.31016 48.0661 8.46016 48.0661 11.6202V13.7902C48.0661 16.8702 48.7261 19.1102 51.9361 19.1102C54.4761 19.1102 55.7861 17.8402 55.6361 15.3802L53.3861 15.2602C53.3561 16.7802 53.0061 17.4002 51.9961 17.4002C50.7261 17.4002 50.6661 16.1902 50.6661 14.3902V13.5502H55.7461V11.5002ZM51.9561 7.97016C53.1761 7.97016 53.2661 9.12016 53.2661 11.0702V12.0802H50.6661V11.0702C50.6661 9.14016 50.7461 7.97016 51.9561 7.97016Z\"/><path d=\"M60.1945 18.9002V8.92016C60.5745 8.39016 61.1945 8.07016 61.7945 8.07016C62.5645 8.07016 62.8445 8.61016 62.8445 9.69016V18.9002H65.5045L65.4845 8.93016C65.8545 8.37016 66.4845 8.04016 67.1045 8.04016C67.7745 8.04016 68.1445 8.61016 68.1445 9.69016V18.9002H70.8045V9.49016C70.8045 7.28016 70.0145 6.27016 68.3445 6.27016C67.1845 6.27016 66.1945 6.69016 65.2845 7.67016C64.9045 6.76016 64.1545 6.27016 63.0845 6.27016C61.8745 6.27016 60.7345 6.79016 59.9345 7.76016H59.7845L59.5945 6.54016H57.5445V18.9002H60.1945Z\"/><path d=\"M74.0858 4.97016C74.9858 4.97016 75.4058 4.67016 75.4058 3.43016C75.4058 2.27016 74.9558 1.91016 74.0858 1.91016C73.2058 1.91016 72.7758 2.23016 72.7758 3.43016C72.7758 4.67016 73.1858 4.97016 74.0858 4.97016ZM72.8658 18.9002H75.3958V6.54016H72.8658V18.9002Z\"/><path d=\"M79.9516 19.0902C81.4116 19.0902 82.3216 18.4802 83.0716 17.3802H83.1816L83.2916 18.9002H85.2816V6.54016H82.6416V16.4702C82.3616 16.9602 81.7116 17.3202 81.1016 17.3202C80.3316 17.3202 80.0916 16.7102 80.0916 15.6902V6.54016H77.4616V15.8102C77.4616 17.8202 78.0416 19.0902 79.9516 19.0902Z\"/><path d=\"M90.0031 18.9002V8.92016C90.3831 8.39016 91.0031 8.07016 91.6031 8.07016C92.3731 8.07016 92.6531 8.61016 92.6531 9.69016V18.9002H95.3131L95.2931 8.93016C95.6631 8.37016 96.2931 8.04016 96.9131 8.04016C97.5831 8.04016 97.9531 8.61016 97.9531 9.69016V18.9002H100.613V9.49016C100.613 7.28016 99.8231 6.27016 98.1531 6.27016C96.9931 6.27016 96.0031 6.69016 95.0931 7.67016C94.7131 6.76016 93.9631 6.27016 92.8931 6.27016C91.6831 6.27016 90.5431 6.79016 89.7431 7.76016H89.5931L89.4031 6.54016H87.3531V18.9002H90.0031Z\"/></g>";

  function createYouTubeLogoStyleModule(storage) {
    const settings = [
      { key: "classicLogoChoice", label: "YouTube logosu", value: "2017",
        options: LOGO_OPTIONS.map(([value, label]) => ({ value, label })),
        description: "Üst çubukta kullanılacak YouTube logosunu seçer." },
      { key: "favicon", label: "Tarayıcı sekmesi simgesi", value: "3",
        options: FAVICON_OPTIONS.map(([value, label]) => ({ value, label })),
        description: "Tarayıcı sekmesindeki YouTube simgesini seçer." }
    ];
    let enabled = false;
    let style = null;
    let observer = null;
    let observedRoot = null;
    let faviconObserver = null;
    let observedHead = null;
    let headObserver = null;
    const originalFavicons = new Map();
    const originalLogos = new Map();
    const originalLogoFlags = new Map();

    function getExtensionRuntime() {
      const candidates = [globalThis.chrome?.runtime, globalThis.browser?.runtime];
      return candidates.find(runtime => typeof runtime?.getURL === "function") || null;
    }

    const extensionURL = path => {
      const runtime = getExtensionRuntime();
      if (!runtime) throw new Error("Uzantı çalışma zamanı bulunamadı; logo dosyası URL'si üretilemiyor.");
      const url = runtime.getURL("src/vendor/youtube-redux/images/" + path);
      if (typeof url !== "string" || !url) throw new Error("Logo görsellerinin uzantı URL'si alınamadı.");
      return url;
    };

    async function loadSettings() {
      const [storedEnabled, storedChoice, storedFavicon, legacy, oldPremium] = await Promise.all([
        storage.get(ENABLED_KEY, null),
        storage.get(CHOICE_KEY, null),
        storage.get(FAVICON_KEY, null),
        storage.get(LEGACY_SETTINGS_KEY, {}),
        storage.get(LEGACY_PREMIUM_KEY, false)
      ]);
      const legacyChoice = String(legacy?.classicLogoChoice ?? "2017");
      const legacyFavicon = String(legacy?.favicon ?? "3");
      const choice = storedChoice == null
        ? (oldPremium === true ? "premium" : (LOGO_OPTIONS.some(item => item[0] === legacyChoice) ? legacyChoice : "2017"))
        : String(storedChoice);
      const favicon = storedFavicon == null
        ? (FAVICON_OPTIONS.some(item => item[0] === legacyFavicon) ? legacyFavicon : "3")
        : String(storedFavicon);
      if (storedChoice == null) await storage.set(CHOICE_KEY, choice);
      if (storedFavicon == null) await storage.set(FAVICON_KEY, favicon);
      const nextEnabled = storedEnabled == null
        ? (oldPremium === true || choice !== "2017" || favicon !== "3")
        : storedEnabled === true;
      if (storedEnabled == null) await storage.set(ENABLED_KEY, nextEnabled);
      settings[0].value = choice;
      settings[1].value = favicon;
      enabled = nextEnabled;
    }

    function logoSelector() {
      return [
        "ytd-masthead #logo-icon-container",
        "#contentContainer #logo-icon-container",
        "ytd-topbar-logo-renderer > #logo",
        "#start > #masthead-logo",
        "#masthead > #masthead-logo"
      ].join(", ");
    }

    function captureLatestNativeLogo(svg, original) {
      if (!original?.appliedChildren) return false;
      const children = [...svg.childNodes];
      const rewritten = children.length !== original.appliedChildren.length ||
        children.some((node, index) => node !== original.appliedChildren[index]);
      if (rewritten) {
        // The page replaced/recycled its SVG while Premium was selected.
        // Keep the site's new child nodes, never our injected paths.
        original.children = children.filter(node => !original.appliedChildren.includes(node));
      }
      if (svg.getAttribute("width") !== "101") original.width = svg.getAttribute("width");
      if (svg.getAttribute("viewBox") !== "0 0 101 20") original.viewBox = svg.getAttribute("viewBox");
      original.height = svg.getAttribute("height");
      return rewritten;
    }

    function restorePremiumLogos() {
      for (const [svg, original] of originalLogos) {
        captureLatestNativeLogo(svg, original);
        for (const [name, value] of [["width", original.width], ["height", original.height], ["viewBox", original.viewBox]]) {
          if (value === null) svg.removeAttribute(name);
          else svg.setAttribute(name, value);
        }
        svg.replaceChildren(...original.children);
        if (original.premiumMarker === null) svg.removeAttribute("data-ytmh-premium-logo");
        else svg.setAttribute("data-ytmh-premium-logo", original.premiumMarker);
      }
      for (const [logo, original] of originalLogoFlags) {
        if (original.hadRed) logo.setAttribute("is-red-logo", original.redValue ?? "");
        else logo.removeAttribute("is-red-logo");
      }
      originalLogos.clear();
      originalLogoFlags.clear();
    }

    function collectOpenShadowElements(root, selector) {
      const found = new Set();
      const visited = new WeakSet();
      const visit = current => {
        if (!current || (typeof current === "object" && visited.has(current))) return;
        if (typeof current === "object") visited.add(current);
        if (current.nodeType === Node.ELEMENT_NODE && current.matches?.(selector)) found.add(current);
        if (typeof current.querySelectorAll !== "function") return;
        for (const element of current.querySelectorAll(selector)) found.add(element);
        for (const element of current.querySelectorAll("*")) {
          if (element.shadowRoot) visit(element.shadowRoot);
        }
        if (current.shadowRoot) visit(current.shadowRoot);
      };
      visit(root);
      return [...found];
    }

    function applyPremiumLogo(logo) {
      if (!enabled || settings[0].value !== "premium" ||
          !logo?.matches?.("ytd-logo, ytd-topbar-logo-renderer, #logo-icon-container, ytd-logo > yt-icon > span > div")) return;

      const redTargets = collectOpenShadowElements(logo, "ytd-logo");
      const logoHost = logo.matches?.("ytd-logo") ? logo : logo.closest?.("ytd-logo");
      if (logoHost && !redTargets.includes(logoHost)) redTargets.push(logoHost);
      if (!redTargets.length) redTargets.push(logo);
      for (const target of redTargets) {
        if (!originalLogoFlags.has(target)) originalLogoFlags.set(target, {
          hadRed: target.hasAttribute("is-red-logo"),
          redValue: target.getAttribute("is-red-logo")
        });
        target.setAttribute("is-red-logo", "");
      }

      for (const svg of collectOpenShadowElements(logo, "svg")) {
        const previous = originalLogos.get(svg);
        if (svg.getAttribute("data-ytmh-premium-logo") === "true" &&
            (!previous || !captureLatestNativeLogo(svg, previous))) continue;
        if (!originalLogos.has(svg)) originalLogos.set(svg, {
          width: svg.getAttribute("width"),
          height: svg.getAttribute("height"),
          viewBox: svg.getAttribute("viewBox"),
          premiumMarker: svg.getAttribute("data-ytmh-premium-logo"),
          children: [...svg.childNodes]
        });
        const parsed = new DOMParser().parseFromString(
          '<svg xmlns="http://www.w3.org/2000/svg">' + SVG_MARKUP + "</svg>",
          "image/svg+xml"
        );
        if (parsed.querySelector("parsererror")) {
          originalLogos.delete(svg);
          continue;
        }
        svg.setAttribute("width", "101");
        svg.setAttribute("viewBox", "0 0 101 20");
        svg.setAttribute("data-ytmh-premium-logo", "true");
        svg.replaceChildren(...[...parsed.documentElement.childNodes].map(node => document.importNode(node, true)));
        originalLogos.get(svg).appliedChildren = [...svg.childNodes];
      }
    }

    function applyPremiumRoot(root) {
      if (!enabled || settings[0].value !== "premium" || !root) return;
      const selector = "ytd-logo, ytd-topbar-logo-renderer, #logo-icon-container, ytd-logo > yt-icon > span > div";
      const candidates = new Set();
      if (root.nodeType === Node.ELEMENT_NODE && root.matches?.(selector)) candidates.add(root);
      if (root.nodeType === Node.ELEMENT_NODE) {
        const closestLogo = root.closest?.("ytd-logo, ytd-topbar-logo-renderer, #logo-icon-container");
        if (closestLogo) candidates.add(closestLogo);
      }
      // YouTube keeps the masthead/logo inside nested open Shadow DOM roots.
      // querySelectorAll(document) cannot cross those boundaries.
      for (const logo of collectOpenShadowElements(root, selector)) candidates.add(logo);
      for (const logo of candidates) applyPremiumLogo(logo);
    }

    function applyClassicLogo() {
      if (!style) {
        style = document.createElement("style");
        style.id = STYLE_ID;
      }
      if (!style.isConnected) (document.head || document.documentElement).append(style);
      const choice = settings[0].value;
      if (choice === "premium" || choice === "2017") {
        style.textContent = "";
        return;
      }
      const extension = choice === "XL" ? "png" : "svg";
      let light;
      let dark;
      try {
        light = extensionURL(choice + "logo." + extension);
        dark = extensionURL(choice + "logo-dark." + extension);
      } catch (error) {
        style.textContent = "";
        console.warn("[YouTube Master Hub] Seçilen eski logo yüklenemedi; mevcut logo korunuyor.", error);
        return;
      }
      const selector = logoSelector();
      style.textContent = `
        ${selector} {
          content: url("${light}") !important;
          width: 72px !important;
          padding: 18px 14px 18px 16px !important;
        }
        ytd-masthead[dark] #logo-icon-container,
        html[dark] #contentContainer #logo-icon-container,
        ytd-masthead[dark] ytd-topbar-logo-renderer > #logo,
        html[dark] ytd-topbar-logo-renderer > #logo,
        html[dark] #start > #masthead-logo,
        html[dark] #masthead > #masthead-logo {
          content: url("${dark}") !important;
          width: 72px !important;
          padding: 18px 14px 18px 16px !important;
        }
        ${choice === "2005alt" ? selector + " { height: 40px !important; }" : ""}
      `;
    }

    function faviconURL(value) {
      const extension = value === "1" || value === "3" ? "ico" : "png";
      return value === "3" ? null : extensionURL("favicon" + value + "." + extension);
    }

    function applyFavicons() {
      let target = null;
      try {
        target = faviconURL(settings[1].value);
      } catch (error) {
        // A missing tab-icon asset must never stop Premium logo discovery.
        console.warn("[YouTube Master Hub] Sekme simgesi yüklenemedi; logo değişimi devam ediyor.", error);
        return;
      }
      if (!target) {
        restoreFavicons();
        return;
      }
      for (const link of document.querySelectorAll('link[rel~="icon"], link[rel="shortcut icon"]')) {
        const current = link.getAttribute("href");
        const previous = originalFavicons.get(link);
        // Site icon can change while we own an override. Remember the newest
        // native value, not the previous extension-managed icon.
        if (!previous || current !== previous.applied) originalFavicons.set(link, { href: current, applied: target });
        else previous.applied = target;
        if (current !== target) link.setAttribute("href", target);
      }
    }

    function restoreFavicons() {
      for (const [link, original] of originalFavicons) {
        // A native update just before disable is already the intended value.
        if (link.getAttribute("href") !== original.applied) continue;
        if (original.href === null) link.removeAttribute("href");
        else link.setAttribute("href", original.href);
      }
      originalFavicons.clear();
    }

    function observe() {
      // Classic logos are CSS-only; favicon changes have their own head
      // observer. Do not watch the masthead when Premium is not selected.
      const root = settings[0].value === "premium"
        ? document.querySelector("ytd-masthead, #masthead-container") ||
          document.querySelector("ytd-app") || document.documentElement
        : null;
      if (root !== observedRoot) {
        observer?.disconnect();
        observer = null;
        observedRoot = root;
      }
      if (root && !observer) {
        const observedTargets = new Set();
        const observeTree = target => {
          if (!target) return;
          // The masthead's subtree observation already covers light DOM.
          // Only open shadow roots need their own observation registration.
          if (target === root || target.nodeType === 11) {
            if (observedTargets.has(target)) return;
            observer.observe(target, { childList: true, subtree: true });
            observedTargets.add(target);
          }
          if (target.shadowRoot) observeTree(target.shadowRoot);
          for (const element of target.querySelectorAll?.("*") || []) {
            if (element.shadowRoot) observeTree(element.shadowRoot);
          }
        };
        const containsObservedShadow = node => {
          if (node.nodeType !== Node.ELEMENT_NODE) return false;
          if (node.shadowRoot && observedTargets.has(node.shadowRoot)) return true;
          return Array.from(node.querySelectorAll?.("*") || [])
            .some(element => element.shadowRoot && observedTargets.has(element.shadowRoot));
        };
        const belongsToRoot = node => {
          for (let current = node; current; current = current.getRootNode?.()?.host) {
            if (current === root || root.contains?.(current)) return true;
          }
          return false;
        };
        observer = new MutationObserver(records => {
          let removedShadow = false;
          for (const record of records) {
            if (!removedShadow) removedShadow = Array.from(record.removedNodes || []).some(containsObservedShadow);
            for (const node of record.addedNodes) {
              if (node.nodeType === Node.ELEMENT_NODE && node.isConnected && belongsToRoot(node)) {
                applyPremiumRoot(node);
                observeTree(node);
              }
            }
          }
          // MutationObserver has no unobserve(target). When an observed
          // shadow host departs, rebuild only the connected scope's targets.
          if (removedShadow) {
            observer.disconnect();
            observedTargets.clear();
            observeTree(root);
          }
        });
        observeTree(root);
      }
      if (document.head !== observedHead) {
        faviconObserver?.disconnect();
        faviconObserver = null;
        observedHead = document.head;
      }
      if (observedHead && !faviconObserver) {
        faviconObserver = new MutationObserver(records => {
          if (records.some(record => record.type === "childList" || record.attributeName === "href")) applyFavicons();
        });
        faviconObserver.observe(observedHead, { childList: true, subtree: true, attributes: true, attributeFilter: ["href"] });
      }
    }

    function refresh() {
      if (!enabled) return;
      if (settings[0].value !== "premium") restorePremiumLogos();
      applyClassicLogo();
      applyPremiumRoot(document);
      applyFavicons();
      observe();
    }

    function start() {
      if (enabled && style?.isConnected) return;
      enabled = true;
      refresh();
      if (document.documentElement && !headObserver) {
        headObserver = new MutationObserver(() => {
          if (enabled && document.head !== observedHead) refresh();
        });
        headObserver.observe(document.documentElement, { childList: true });
      }
      document.addEventListener("yt-navigate-finish", refresh);
      document.addEventListener("yt-page-data-updated", refresh);
    }

    function stop() {
      enabled = false;
      observer?.disconnect();
      observer = null;
      observedRoot = null;
      faviconObserver?.disconnect();
      faviconObserver = null;
      observedHead = null;
      headObserver?.disconnect();
      headObserver = null;
      document.removeEventListener("yt-navigate-finish", refresh);
      document.removeEventListener("yt-page-data-updated", refresh);
      style?.remove();
      style = null;
      restoreFavicons();
      restorePremiumLogos();
    }

    async function setSetting(key, value) {
      if (key === "classicLogoChoice") {
        const next = String(value);
        if (!LOGO_OPTIONS.some(item => item[0] === next)) throw new Error("Geçersiz YouTube logo seçimi.");
        settings[0].value = next;
        await storage.set(CHOICE_KEY, next);
      } else if (key === "favicon") {
        const next = String(value);
        if (!FAVICON_OPTIONS.some(item => item[0] === next)) throw new Error("Geçersiz sekme simgesi seçimi.");
        settings[1].value = next;
        await storage.set(FAVICON_KEY, next);
      } else {
        throw new Error("Bilinmeyen logo ayarı: " + key);
      }
      if (enabled) refresh();
    }

    return {
      id: ID,
      label: "YouTube Logo Değiştir",
      category: "Görünüm ve kişiselleştirme",
      introducedInVersion: "0.1.0-dev.55",
      description: "YouTube üst çubuğunda ve tarayıcı sekmesinde kullanılacak görselleri seçer.",
      details: "Üst çubukta 2005, 2011, 2013, 2015 veya 2017 dönemine ait YouTube logosunu ya da gerçek YouTube Premium logosunu seçebilirsin. Tarayıcı sekmesindeki simgeyi de ayrıca değiştirebilirsin.",
      defaultEnabled: false,
      settings,
      storageKeys: [LEGACY_SETTINGS_KEY, LEGACY_PREMIUM_KEY, CHOICE_KEY, FAVICON_KEY],
      loadSettings,
      start,
      stop,
      setSetting
    };
  }

  globalThis.YTMH.createYouTubeLogoStyleModule = createYouTubeLogoStyleModule;
})();
