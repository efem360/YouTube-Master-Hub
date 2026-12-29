(() => {
  "use strict";
  const STYLE_ID="ytmh-tabbed-watch-layout-style", CONTAINER_ID="ytmh-tabbed-watch-layout", DEFAULT_ORDER="description-comments-related";
  const OPTIONS=[
    {value:"description-comments-related",label:"Açıklama · Yorumlar · Videolar"},
    {value:"description-related-comments",label:"Açıklama · Videolar · Yorumlar"},
    {value:"comments-description-related",label:"Yorumlar · Açıklama · Videolar"},
    {value:"comments-related-description",label:"Yorumlar · Videolar · Açıklama"},
    {value:"related-description-comments",label:"Videolar · Açıklama · Yorumlar"},
    {value:"related-comments-description",label:"Videolar · Yorumlar · Açıklama"}
  ];
  function createTabbedWatchLayoutModule(storage){
    let style=null,observer=null,container=null,currentFlexy=null,order=DEFAULT_ORDER,activeTab="comments",frame=0,enabled=false;
    const moved=new Map(), info={description:{label:"Açıklama",selectors:["#primary ytd-watch-metadata #description-inner","#primary ytd-watch-metadata #description"]},comments:{label:"Yorumlar",selectors:["#primary ytd-comments#comments","#primary ytd-comments"]},related:{label:"Videolar",selectors:["#secondary-inner #related","#secondary #related","#secondary-inner ytd-watch-next-secondary-results-renderer","#secondary ytd-watch-next-secondary-results-renderer"]}};
    const styleOwnerAttr = "data-ytmh-layout-style-owner";
    const styleOwnerSelector = 'style[' + styleOwnerAttr + '="' + STYLE_ID + '"]';
    let styleGuard = null, styleTarget = null;
    function removeStyleCopies(target) {
      for (const copy of target?.querySelectorAll?.(styleOwnerSelector) || []) {
        if (copy !== style) copy.remove();
      }
    }
    function cleanRetiredHeads(records) {
      for (const record of records || []) {
        for (const node of record.removedNodes) {
          if (node.nodeName === "HEAD") removeStyleCopies(node);
        }
      }
    }
    function guardStyle() {
      if (!style || typeof MutationObserver !== "function") return;
      style.setAttribute(styleOwnerAttr, STYLE_ID);
      const sync = records => {
        if (!style) return;
        cleanRetiredHeads(records);
        const target = document.head || document.documentElement;
        if (!target) return;
        if (styleTarget === target && style.parentNode === target &&
            !records?.some(record => [...record.addedNodes].some(node => node !== style && node.getAttribute?.(styleOwnerAttr) === STYLE_ID))) return;
        // Native head replacement may include a cloned extension style.
        // Retain the actual owned node, never accumulate copied styles.
        removeStyleCopies(target);
        if (style.parentNode !== target) target.append(style);
        if (styleTarget !== target) {
          styleGuard.disconnect();
          styleTarget = target;
          styleGuard.observe(document.documentElement, { childList: true });
          if (target !== document.documentElement) styleGuard.observe(target, { childList: true });
        }
      };
      styleGuard?.disconnect();
      styleTarget = null;
      styleGuard = new MutationObserver(sync);
      sync();
    }
    function stopStyleGuard() {
      // A cloned head may be installed and the module stopped in the same
      // task, before the MutationObserver callback runs.
      cleanRetiredHeads(styleGuard?.takeRecords?.());
      removeStyleCopies(document.head || document.documentElement);
      styleGuard?.disconnect();
      styleGuard = null;
      styleTarget = null;
    }
    const ownedSelectors={description:"#description-inner, #description",comments:"ytd-comments",related:"#related, ytd-watch-next-secondary-results-renderer"};
    function currentMovedElement(name, record) {
      const panel = container?.querySelector('[data-ytmh-tab-panel="' + name + '"]');
      if (!panel) return null;
      if (panel.contains(record.element)) return record.element;
      // YouTube can replace the moved element in-place, inside our panel.
      // Never resurrect the retired node or discard its live replacement.
      return Array.from(panel.children).find(node => node.matches(ownedSelectors[name])) || null;
    }
    function restore(name){
      const record=moved.get(name);if(!record)return;
      const element=currentMovedElement(name,record);
      if(element&&record.placeholder?.parentNode)record.placeholder.parentNode.insertBefore(element,record.placeholder);
      record.placeholder?.remove();moved.delete(name);
    }
    function restoreAll(){Object.keys(info).forEach(restore);}
    function switchTab(name,persist=true){if(!info[name]||!container)return;activeTab=name;container.querySelectorAll("[data-ytmh-tab]").forEach(b=>{const yes=b.dataset.ytmhTab===name;b.classList.toggle("active",yes);b.setAttribute("aria-selected",String(yes));});container.querySelectorAll("[data-ytmh-tab-panel]").forEach(p=>p.hidden=p.dataset.ytmhTabPanel!==name);if(persist)void storage.set("tabbedWatch.activeTab",name).catch(()=>{});}
    function reorder(){if(!container)return;const h=container.querySelector(".ytmh-tabs-header"),b=container.querySelector(".ytmh-tabs-body");order.split("-").forEach(name=>{const btn=container.querySelector('[data-ytmh-tab="'+name+'"]'),panel=container.querySelector('[data-ytmh-tab-panel="'+name+'"]');if(btn)h.append(btn);if(panel)b.append(panel);});}
    function build(parent){
      if (container) {
        if (container.parentNode !== parent) {
          // Recommendations belong to the old secondary column. Keep the
          // original node there; description/comments can move with the tabs.
          restore("related");
          parent.insertBefore(container, parent.firstChild);
        }
        return;
      }container=document.createElement("section");container.id=CONTAINER_ID;container.setAttribute("aria-label","Sekmeli izleme alanı");const h=document.createElement("div");h.className="ytmh-tabs-header";const body=document.createElement("div");body.className="ytmh-tabs-body";Object.entries(info).forEach(([name,data])=>{const btn=document.createElement("button");btn.type="button";btn.className="ytmh-watch-tab";btn.dataset.ytmhTab=name;btn.textContent=data.label;btn.addEventListener("click",()=>switchTab(name));const p=document.createElement("div");p.className="ytmh-watch-tab-panel";p.dataset.ytmhTabPanel=name;p.hidden=true;h.append(btn);body.append(p);});container.append(h,body);parent.insertBefore(container,parent.firstChild);reorder();switchTab(activeTab,false);}
    function move(name, element) {
      if (!element || !container) return;
      const panel = container.querySelector('[data-ytmh-tab-panel="' + name + '"]');
      if (!panel || panel.contains(element)) return;
      const previous = moved.get(name);
      if (previous) {
        currentMovedElement(name, previous)?.remove();
        previous.placeholder.remove();
      }
      const placeholder = document.createComment("YTMH restore " + name);
      element.parentNode.insertBefore(placeholder, element);
      moved.set(name, { element, placeholder });
      panel.append(element);
    }

    function isExternalCandidate(node, previous, name, secondary) {
      return !container.contains(node) &&
        (name !== "related" || secondary.contains(node)) &&
        // After moving a preferred nested node its original fallback
        // wrapper still contains our placeholder. Do not replace that
        // live moved node with its own now-empty original wrapper.
        !(previous?.placeholder && node.contains(previous.placeholder));
    }

    function sync() {
      if (!enabled) return;
      if (!location.pathname.startsWith("/watch")) {
        restoreAll();
        container?.remove();
        container = null;
        currentFlexy = null;
        document.documentElement.classList.remove("ytmh-tabbed-watch-layout-active");
        return;
      }
      const flexy = document.querySelector("ytd-watch-flexy");
      if (flexy !== currentFlexy) {
        restoreAll();
        container?.remove();
        container = null;
        currentFlexy = flexy;
      }
      // Resolve through the current secondary first instead of a retired
      // #secondary-inner still mounted elsewhere during responsive updates.
      const secondaryColumn = flexy?.querySelector("#secondary");
      const secondary = secondaryColumn?.querySelector("#secondary-inner") || secondaryColumn || flexy?.querySelector("#secondary-inner");
      if (!secondary) {
        restoreAll();
        container?.remove();
        container = null;
        document.documentElement.classList.remove("ytmh-tabbed-watch-layout-active");
        return;
      }
      document.documentElement.classList.add("ytmh-tabbed-watch-layout-active");
      build(secondary);
      for (const [name, { selectors }] of Object.entries(info)) {
        for (const selector of selectors) {
          const previous = moved.get(name);
          const element = Array.from(flexy.querySelectorAll(selector)).find(node =>
            isExternalCandidate(node, previous, name, secondary));
          if (!element) continue;
          move(name, element);
          break;
        }
      }
      switchTab(activeTab, false);
    }
    function schedule(){if(!enabled||frame)return;frame=requestAnimationFrame(()=>{frame=0;sync();});}
    function inject(){style=document.createElement("style");style.id=STYLE_ID;style.textContent='#'+CONTAINER_ID+'{display:flex;flex-direction:column;width:100%;margin:0 0 12px;border:1px solid var(--yt-spec-10-percent-layer,rgba(255,255,255,.12));border-radius:12px;overflow:hidden;background:var(--yt-spec-badge-chip-background,rgba(255,255,255,.06));contain:layout style}#'+CONTAINER_ID+' .ytmh-tabs-header{display:flex;gap:4px;padding:6px;border-bottom:1px solid var(--yt-spec-10-percent-layer,rgba(255,255,255,.12));background:var(--yt-spec-additive-background,rgba(255,255,255,.04))}#'+CONTAINER_ID+' .ytmh-watch-tab{flex:1 1 0;min-width:0;padding:8px 5px;border:0;border-radius:8px;background:transparent;color:var(--yt-spec-text-secondary,#aaa);font:500 12px/18px Roboto,Arial,sans-serif;cursor:pointer}#'+CONTAINER_ID+' .ytmh-watch-tab:hover{background:var(--yt-spec-10-percent-layer,rgba(255,255,255,.1));color:var(--yt-spec-text-primary,#fff)}#'+CONTAINER_ID+' .ytmh-watch-tab.active{background:var(--yt-spec-text-primary,#fff);color:var(--yt-spec-base-background,#0f0f0f);font-weight:700}#'+CONTAINER_ID+' .ytmh-tabs-body{max-height:75vh;min-height:80px;overflow:auto;padding:10px;scrollbar-width:thin}#'+CONTAINER_ID+' .ytmh-watch-tab-panel[hidden]{display:none!important}#'+CONTAINER_ID+' .ytmh-watch-tab-panel:not([hidden]){display:block}';(document.head||document.documentElement).append(style);}
    async function loadSettings(){order=DEFAULT_ORDER;activeTab=await storage.get("tabbedWatch.activeTab","comments");if(!info[activeTab])activeTab="comments";if(enabled) switchTab(activeTab,false);}
    async function setSetting(){throw new Error("Sekmeli Görünüm için ek ayar bulunmuyor.");}
    function start(){if(enabled)return;if(document.documentElement.classList.contains("ytmh-youtube-redux-active"))throw new Error("Sekmeli Görünüm, Eski YouTube Arayüzü ile aynı anda kullanılamaz. Önce Eski YouTube Arayüzü modülünü kapatın.");if(document.documentElement.classList.contains("ytmh-comments-side-active"))throw new Error("Sekmeli Görünüm, Yorumları Video Yanına Taşı ile aynı anda kullanılamaz.");enabled=true;document.documentElement.classList.add("ytmh-tabbed-watch-layout-enabled");inject();guardStyle();schedule();observer=new MutationObserver(m=>{if(m.every(x=>x.target?.closest?.("#"+CONTAINER_ID)))return;schedule();});if(document.body)observer.observe(document.body,{childList:true,subtree:true});window.addEventListener("yt-navigate-finish",schedule,true);window.addEventListener("yt-page-data-updated",schedule,true);window.addEventListener("popstate",schedule,true);}
    function stop(){enabled=false;document.documentElement.classList.remove("ytmh-tabbed-watch-layout-enabled");observer?.disconnect();observer=null;window.removeEventListener("yt-navigate-finish",schedule,true);window.removeEventListener("yt-page-data-updated",schedule,true);window.removeEventListener("popstate",schedule,true);if(frame)cancelAnimationFrame(frame);frame=0;restoreAll();container?.remove();container=null;currentFlexy=null;stopStyleGuard();style?.remove();style=null;document.documentElement.classList.remove("ytmh-tabbed-watch-layout-active");}
    const settings=[];
    return {id:"tabbed-watch-layout",storageKeys:["tabbedWatch.activeTab"],label:"Sekmeli Görünüm",category:"Görünüm ve kişiselleştirme",introducedInVersion:"0.1.0-dev.22",description:"Açıklama, yorumlar ve önerilen videoları tek bir sekmeli alanda toplar.",details:"Video sayfasının sağ tarafında Açıklama, Yorumlar ve Videolar sekmeleri oluşturur. İstediğin sekmeye geçerek bu alanları aynı yerde görüntüleyebilirsin. Yorumları videonun yanına taşıma özelliğiyle aynı anda kullanılamaz.",defaultEnabled:false,settings,loadSettings,setSetting,start,stop};
  }
  globalThis.YTMH.createTabbedWatchLayoutModule=createTabbedWatchLayoutModule;
})();