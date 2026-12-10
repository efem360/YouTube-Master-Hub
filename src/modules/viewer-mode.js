(() => {
  "use strict";
  function createViewerModeModule(){
    let observer=null,style=null;const marked=new Set();const blocked=/(?:^|\b)(?:create|oluştur|upload|video yükle|studio|youtube studio)(?:\b|$)/i;
    // Restrict text inspection to YouTube navigation controls. The previous
    // [aria-label], [title] and yt-formatted-string selectors matched huge
    // portions of the page and forced layout through innerText on every scan.
    const selectors='a[href^="/studio"],a[href^="/upload"],a[href^="/create"],ytd-masthead ytd-topbar-menu-button-renderer,ytd-guide-entry-renderer,ytd-mini-guide-entry-renderer';
    function scan(root){const nodes=[];if(root.matches?.(selectors))nodes.push(root);root.querySelectorAll?.(selectors).forEach(x=>nodes.push(x));for(const el of nodes){const href=el.getAttribute("href")||"";const label=[el.getAttribute("aria-label"),el.getAttribute("title"),el.textContent].filter(Boolean).join(" ");if(/^\/(studio|upload|create)(\/|$)/i.test(href)||blocked.test(label)){const target=el.closest("ytd-compact-link-renderer,ytd-guide-entry-renderer,ytd-mini-guide-entry-renderer,ytd-button-renderer,ytd-topbar-menu-button-renderer,a")||el;target.classList.add("ytmh-viewer-hidden");marked.add(target);}}}
    function guard(){if(/^\/(studio|upload|create)(\/|$)/i.test(location.pathname))location.replace("/");}
    function start(){style=document.createElement("style");style.id="ytmh-viewer-style";style.textContent=".ytmh-viewer-hidden{display:none!important}";(document.head||document.documentElement).append(style);scan(document);guard();observer=new MutationObserver(rs=>rs.forEach(r=>r.addedNodes.forEach(n=>{if(n.nodeType===1)scan(n)})));observer.observe(document.documentElement,{childList:true,subtree:true});document.addEventListener("yt-navigate-start",guard,true);document.addEventListener("yt-navigate-finish",guard,true);window.addEventListener("popstate",guard,true);}
    function stop(){observer?.disconnect();observer=null;document.removeEventListener("yt-navigate-start",guard,true);document.removeEventListener("yt-navigate-finish",guard,true);window.removeEventListener("popstate",guard,true);for(const e of marked)e.classList.remove("ytmh-viewer-hidden");marked.clear();style?.remove();style=null;}
    return {id:"viewer-mode",label:"İzleyici Modu",category:"Görünüm ve kişiselleştirme",introducedInVersion:"0.1.0-dev.18",isNew:true,description:"Oluştur/Yükle/Studio arayüz girişlerini gizler.",details:"YouTube'daki video yükleme, oluşturma ve Studio girişlerini gizler. Bu özellik hesabındaki yetkileri kaldırmaz; yalnızca bu bağlantıların görünmesini engeller.",defaultEnabled:false,start,stop};
  }
  globalThis.YTMH.createViewerModeModule=createViewerModeModule;
})();
