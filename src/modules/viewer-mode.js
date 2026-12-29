(() => {
  "use strict";
  function createViewerModeModule(){
    let observer = null;
    let style = null;
    const marked = new Set();
    const hiddenClass = "ytmh-viewer-hidden";
    const creatorPath = /^\/(studio|upload|create)(\/|$)/i;
    const blocked = /(?:^|\b)(?:create|oluştur|upload|video yükle|studio|youtube studio)(?:\b|$)/i;
    const rows = "ytd-masthead ytd-topbar-menu-button-renderer,ytd-compact-link-renderer,ytd-guide-entry-renderer,ytd-mini-guide-entry-renderer";
    const selectors = rows + ',a[href^="/studio"],a[href^="/upload"],a[href^="/create"],a[href*="studio.youtube.com"],a.' + hiddenClass;

    function isCreatorLink(link) {
      const href = link.getAttribute("href");
      if (!href) return false;
      if (creatorPath.test(href.split(/[?#]/, 1)[0])) return true;
      try {
        const url = new URL(href, location.href);
        return url.hostname === "studio.youtube.com" ||
          (url.origin === location.origin && creatorPath.test(url.pathname));
      } catch {
        return false;
      }
    }

    function update(element) {
      const target = element.closest(rows) || element;
      if (!target.isConnected) {
        marked.delete(target);
        target.classList.remove(hiddenClass);
        return;
      }
      const isRow = target.matches(rows);
      const label = [target.getAttribute("aria-label"), target.getAttribute("title"), target.textContent]
        .filter(Boolean).join(" ");
      const links = isRow ? [...(target.hasAttribute("href") ? [target] : []), ...target.querySelectorAll("a[href]")] : [];
      // A creator-looking channel name (e.g. "Studio Ghibli") is not a
      // creator control when the row has an explicit ordinary navigation link.
      const hasOrdinaryDestination = links.some(link => {
        const href = link.getAttribute("href")?.trim();
        if (!href || href.startsWith("#") || isCreatorLink(link)) return false;
        try { return /^https?:$/.test(new URL(href, location.href).protocol); }
        catch { return false; }
      });
      if (isCreatorLink(target) || (isRow &&
          (links.some(isCreatorLink) || (!hasOrdinaryDestination && blocked.test(label))))) {
        target.classList.add("ytmh-viewer-hidden");
        marked.add(target);
      } else if (marked.delete(target)) {
        target.classList.remove(hiddenClass);
      }
    }

    function scan(root) {
      if (root.matches?.(selectors)) update(root);
      root.querySelectorAll?.(selectors).forEach(update);
    }

    function guard() {
      if (creatorPath.test(location.pathname)) location.replace("/");
    }

    function start() {
      if (observer) return;
      style = document.createElement("style");
      style.id = "ytmh-viewer-style";
      style.textContent = ".ytmh-viewer-hidden{display:none!important}";
      (document.head || document.documentElement).append(style);
      scan(document);
      guard();
      observer = new MutationObserver(records => {
        const changed = new Set();
        for (const record of records) {
          const element = record.target.nodeType === 1 ? record.target : record.target.parentElement;
          const target = element?.closest(selectors);
          if (target) changed.add(target);
          for (const node of record.addedNodes) if (node.nodeType === 1) scan(node);
          for (const node of record.removedNodes) if (node.nodeType === 1 && !node.isConnected) scan(node);
        }
        changed.forEach(update);
      });
      observer.observe(document.documentElement, {
        childList: true, subtree: true, characterData: true,
        attributes: true, attributeFilter: ["href", "aria-label", "title"]
      });
      document.addEventListener("yt-navigate-start", guard, true);
      document.addEventListener("yt-navigate-finish", guard, true);
      window.addEventListener("popstate", guard, true);
    }

    function stop() {
      observer?.disconnect();
      observer = null;
      document.removeEventListener("yt-navigate-start", guard, true);
      document.removeEventListener("yt-navigate-finish", guard, true);
      window.removeEventListener("popstate", guard, true);
      for (const element of marked) element.classList.remove(hiddenClass);
      marked.clear();
      style?.remove();
      style = null;
    }
    return {id:"viewer-mode",label:"İzleyici Modu",category:"Görünüm ve kişiselleştirme",introducedInVersion:"0.1.0-dev.18",isNew:true,description:"Oluştur/Yükle/Studio arayüz girişlerini gizler.",details:"YouTube'daki video yükleme, oluşturma ve Studio girişlerini gizler. Bu özellik hesabındaki yetkileri kaldırmaz; yalnızca bu bağlantıların görünmesini engeller.",defaultEnabled:false,start,stop};
  }
  globalThis.YTMH.createViewerModeModule=createViewerModeModule;
})();
