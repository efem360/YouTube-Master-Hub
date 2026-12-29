(() => {
  "use strict";
  function createViewerModeModule(){
    let observer = null;
    let style = null;
    const marked = new Set();
    const hiddenClass = "ytmh-viewer-hidden";
    const ownerAttr = "data-ytmh-viewer-owned";
    const ownerSelector = "[" + ownerAttr + '="added"],[' + ownerAttr + '="existing"]';
    const creatorPath = /^\/(studio|upload|create)(\/|$)/i;
    const blocked = /(?:^|\b)(?:create|oluştur|upload|video yükle|studio|youtube studio)(?:\b|$)/i;
    const rows = "ytd-masthead ytd-topbar-menu-button-renderer,ytd-compact-link-renderer,ytd-guide-entry-renderer,ytd-mini-guide-entry-renderer";
    // Include absolute and relative creator-shaped destinations, then parse
    // origin and exact path below instead of matching arbitrary link wording.
    const selectors = rows + ',a[href*="/studio" i],a[href*="/upload" i],a[href*="/create" i],a[href^="studio" i],a[href^="upload" i],a[href^="create" i],a[href*="studio.youtube.com" i],' + ownerSelector;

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

    function clearOwned(element) {
      const owner = element.getAttribute(ownerAttr);
      if (owner === "added") element.classList.remove(hiddenClass);
      if (owner === "added" || owner === "existing") element.removeAttribute(ownerAttr);
      marked.delete(element);
    }

    function hideOwned(element) {
      const owner = element.getAttribute(ownerAttr);
      if (owner !== "added" && owner !== "existing") {
        element.setAttribute(ownerAttr, element.classList.contains(hiddenClass) ? "existing" : "added");
      }
      element.classList.add(hiddenClass);
      marked.add(element);
    }

    function clearOwnedTree(root) {
      if (root.matches?.(ownerSelector)) clearOwned(root);
      root.querySelectorAll?.(ownerSelector).forEach(clearOwned);
    }

    function update(element) {
      const target = element.closest(rows) || element;
      // A link can move between standalone and row renderers. The row now
      // owns classification; never keep a copied child marker independently.
      if (target !== element) clearOwned(element);
      if (!target.isConnected) {
        clearOwned(target);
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
        hideOwned(target);
      } else {
        clearOwned(target);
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
      style.textContent = ":is(" + ownerSelector + "){display:none!important}";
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
          for (const node of record.removedNodes) if (node.nodeType === 1 && !node.isConnected) clearOwnedTree(node);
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
      const queued = observer?.takeRecords?.() || [];
      observer?.disconnect();
      observer = null;
      // Clones may be inserted or removed in the same task as stop, before
      // the observer has ever registered them in marked.
      for (const record of queued) {
        for (const node of [...record.addedNodes, ...record.removedNodes]) clearOwnedTree(node);
      }
      document.removeEventListener("yt-navigate-start", guard, true);
      document.removeEventListener("yt-navigate-finish", guard, true);
      window.removeEventListener("popstate", guard, true);
      for (const element of marked) clearOwned(element);
      clearOwnedTree(document);
      marked.clear();
      style?.remove();
      style = null;
    }
    return {id:"viewer-mode",label:"İzleyici Modu",category:"Görünüm ve kişiselleştirme",introducedInVersion:"0.1.0-dev.18",isNew:true,description:"Oluştur/Yükle/Studio arayüz girişlerini gizler.",details:"YouTube'daki video yükleme, oluşturma ve Studio girişlerini gizler. Bu özellik hesabındaki yetkileri kaldırmaz; yalnızca bu bağlantıların görünmesini engeller.",defaultEnabled:false,start,stop};
  }
  globalThis.YTMH.createViewerModeModule=createViewerModeModule;
})();
