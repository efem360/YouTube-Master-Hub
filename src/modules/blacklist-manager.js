(() => {
  "use strict";
  const STYLE_ID="ytmh-blacklist-manager-style", BLOCKED="data-ytmh-blacklisted", ADD="ytmh-blacklist-add";
  const RENDERERS="ytd-rich-item-renderer,ytd-video-renderer,ytd-channel-renderer,ytd-playlist-renderer,ytd-playlist-video-renderer,ytd-playlist-panel-video-renderer,ytd-movie-renderer,ytd-compact-video-renderer,ytd-compact-movie-renderer,ytd-compact-radio-renderer,ytd-compact-autoplay-renderer,ytd-compact-playlist-renderer,ytd-grid-video-renderer,ytd-grid-playlist-renderer,yt-lockup-view-model,ytd-reel-item-renderer,ytm-shorts-lockup-view-model,yt-shorts-lockup-view-model,ytd-comment-thread-renderer,ytd-comment-view-model,yt-comment-view-model,ytd-comment-renderer";
  const USERS="#metadata #text.ytd-channel-name,#channel-info #text.ytd-channel-name,#channel-title.ytd-channel-renderer,#info #text.ytd-channel-name,#byline.ytd-playlist-panel-video-renderer,yt-content-metadata-view-model a[href^='/@'],yt-content-metadata-view-model a[href^='/channel/'],.yt-content-metadata-view-model-wiz__metadata-row a[href^='/@'],.yt-content-metadata-view-model-wiz__metadata-row a[href^='/channel/'],.yt-content-metadata-view-model-wiz__metadata-text:first-of-type,.ytp-modern-videowall-still-info-author,#author-text,[id*='author'] yt-formatted-string#text[title],#name #text.ytd-channel-name";
  const USER_LINK="a[href^='/@'],a[href^='/channel/']";
  const DEFAULTS={blacklist:[],whitelist:[],separator:",",scanDelay:650,showButtons:true,includeOwner:false,pauseVideo:false,hideComments:false,hideShorts:false,paused:false};
  function parseNames(v,sep){if(Array.isArray(v))return [...new Set(v.map(x=>String(x).trim()).filter(Boolean))];return [...new Set(String(v||"").split(sep||",").map(x=>x.trim()).filter(Boolean))];}
  function normalize(v){const sep=typeof v?.separator==="string"&&v.separator.length===1&&!/[*"\s]/.test(v.separator)?v.separator:",";return {blacklist:parseNames(v?.blacklist,sep),whitelist:parseNames(v?.whitelist,sep),separator:sep,scanDelay:Math.min(5000,Math.max(250,Number(v?.scanDelay)||650)),showButtons:v?.showButtons!==false,includeOwner:v?.includeOwner===true,pauseVideo:v?.pauseVideo===true,hideComments:v?.hideComments===true,hideShorts:v?.hideShorts===true,paused:v?.paused===true};}
  function createBlacklistManagerModule(storage){
    let config={...DEFAULTS},observer=null,style=null,scanTimer=null,enabled=false,lastVideo="";
    let identityNodes=new WeakSet();
    let saveTail=Promise.resolve(), readRevision=0;
    function matches(name,handle="",channelId=""){const candidates=[name,handle].map(x=>String(x||"").trim().replace(/^@/,"").toLocaleLowerCase("tr-TR")).filter(Boolean);const id=/^UC[a-zA-Z0-9_-]{22}$/.test(channelId)?channelId:"";const isExactMatch=value=>candidates.includes(value.toLocaleLowerCase("tr-TR"))||(id&&value===id);if(config.whitelist.some(x=>isExactMatch(String(x).trim().replace(/^@/,""))))return false;return config.blacklist.some(x=>{const raw=String(x).trim().replace(/^@/,"");const value=raw.toLocaleLowerCase("tr-TR");return value.startsWith("*")?value.slice(1).length>0&&candidates.some(user=>user.includes(value.slice(1))):isExactMatch(raw);});}
    function getChannelId(node,userEl){const href=userEl?.getAttribute("href")||node.querySelector('a[href^="/channel/"]')?.getAttribute("href")||"";const fromHref=href.match(/^\/channel\/(UC[a-zA-Z0-9_-]{22})(?:[/?#]|$)/)?.[1]||"";const raw=fromHref||node.getAttribute("channel-id")||node.getAttribute("data-channel-id")||node.querySelector("[channel-id],[data-channel-id]")?.getAttribute("channel-id")||node.querySelector("[data-channel-id]")?.getAttribute("data-channel-id")||"";return /^UC[a-zA-Z0-9_-]{22}$/.test(raw)?raw:"";}
    function getUser(node){const el=node.querySelector("a[href^='/@'],a[href^='/channel/']")||node.querySelector(USERS);if(!el)return "";return (el.getAttribute("title")||el.textContent||"").trim();}
    function clearBlockedMarks(){document.querySelectorAll("["+BLOCKED+"]").forEach(x=>x.removeAttribute(BLOCKED));}
    function clearMarks(){clearBlockedMarks();document.querySelectorAll("."+ADD).forEach(x=>x.remove());}
    function readIdentity(node) {
      const userEl = node.matches(USER_LINK) ? node : node.querySelector(USER_LINK) || node.querySelector(USERS);
      const name = getUser(node);
      const handle = (userEl?.getAttribute("href") || "").match(/^\/@([^/?#]+)/)?.[1] || "";
      const channelId = getChannelId(node, userEl);
      return { userEl, name, handle, channelId };
    }
    function addButton(renderer,userEl,name,handle,channelId) {
      if (!config.showButtons) { renderer.querySelectorAll("." + ADD).forEach(x => x.remove()); return; }
      if (!userEl) return;
      const displayName = name || (handle ? "@" + handle : channelId);
      let button = renderer.querySelector("." + ADD);
      if (button) {
        button.setAttribute("aria-label", displayName + " kanalını karalisteye ekle");
        if (button.nextElementSibling !== userEl) userEl.parentNode?.insertBefore(button, userEl);
        return;
      }
      button = document.createElement("button");
      button.type = "button";
      button.className = ADD;
      button.textContent = "×";
      button.title = "Bu kanalı karalisteye ekle";
      button.setAttribute("aria-label", displayName + " kanalını karalisteye ekle");
      button.style.cssText = "display:inline-grid;place-items:center;width:18px;height:18px;margin-inline-end:5px;border:0;border-radius:50%;background:#b3261e;color:#fff;font:700 13px/1 Arial;cursor:pointer;vertical-align:middle;";
      button.addEventListener("click", event => {
        event.preventDefault();
        event.stopPropagation();
        // YouTube reuses card DOM. Resolve the channel at click time instead of
        // retaining the old identity in the quick-add button's closure.
        const current = button.closest(RENDERERS);
        if (!current) return;
        const identity = readIdentity(current);
        const value = identity.channelId || identity.handle || identity.name;
        if (value) {
          void queueConfigChange(current => {
            if (current.blacklist.some(x => x.toLocaleLowerCase("tr-TR") === value.toLocaleLowerCase("tr-TR"))) return null;
            return {...current, blacklist:[...current.blacklist,value]};
          }, true).catch(error => console.warn("[YTMH] blacklist quick-add save failed:", error));
        }
      });
      userEl.parentNode?.insertBefore(button, userEl);
    }
    function scanNode(node) {
      if (!(node instanceof Element) || node.closest("#" + STYLE_ID) || node.matches("." + ADD)) return;
      const comment = node.matches("ytd-comment-thread-renderer,ytd-comment-view-model,yt-comment-view-model,ytd-comment-renderer");
      const isShort = node.matches("ytd-reel-item-renderer,ytm-shorts-lockup-view-model,yt-shorts-lockup-view-model") ||
        Boolean(node.querySelector('a[href^="/shorts/"]'));
      if (comment && !config.hideComments) {
        node.removeAttribute(BLOCKED);
        return;
      }
      const { userEl, name, handle, channelId } = readIdentity(node);
      if (userEl) identityNodes.add(userEl);
      if (!name && !handle && !channelId) {
        node.removeAttribute(BLOCKED);
        node.querySelectorAll("." + ADD).forEach(button => button.remove());
        return;
      }
      if (userEl) addButton(node, userEl, name, handle, channelId);
      node.toggleAttribute(BLOCKED, !config.paused && matches(name, handle, channelId) && (!isShort || config.hideShorts));
    }
    function collectIdentityCards(element,cards,titleOnly=false) {
      if (!enabled || config.paused || !(element instanceof Element)) return;
      // Track only native channel/author nodes already identified by a card.
      // Frequent unrelated text mutations (timestamps, titles, captions) do
      // not trigger any renderer scan. A title-only author can appear late.
      let identity=element;
      if (titleOnly) {
        if (!identityNodes.has(identity) && !identity.matches(USER_LINK+","+USERS)) return;
      } else {
        while (identity && !identityNodes.has(identity)) identity=identity.parentElement;
        if (!identity) return;
      }
      for (let renderer=identity.closest(RENDERERS);renderer;renderer=renderer.parentElement?.closest(RENDERERS)) {
        const current=readIdentity(renderer).userEl;
        if (current===identity || (!current && identityNodes.has(identity))) cards.add(renderer);
      }
    }
    function scan(){if(!enabled||config.paused)return;document.querySelectorAll(RENDERERS).forEach(scanNode);if((config.includeOwner||config.pauseVideo)&&location.pathname==="/watch"){const owner=document.querySelector("#owner #upload-info #channel-name,#owner #channel-name"),video=document.querySelector("#movie_player video,video.html5-main-video"),name=owner?.textContent?.trim()||"",id=new URL(location.href).searchParams.get("v")||"";if(video&&matches(name)&&id!==lastVideo){lastVideo=id;if(config.pauseVideo){video.pause();try{video.currentTime=0;}catch{}}}else if(!matches(name))lastVideo="";}}
    function scanAdded(root){if(!enabled||config.paused||!(root instanceof Element))return;const candidates=new Set();const ancestor=root.closest?.(RENDERERS);if(ancestor)candidates.add(ancestor);if(root.matches?.(RENDERERS))candidates.add(root);for(const item of root.querySelectorAll?.(RENDERERS)||[])candidates.add(item);for(const item of candidates)scanNode(item);}
    function schedule(){if(!enabled||config.paused||scanTimer!==null)return;scanTimer=setTimeout(()=>{scanTimer=null;scan();},config.scanDelay);}
    function renderStyle(){if(!style){style=document.createElement("style");style.id=STYLE_ID;(document.head||document.documentElement).append(style);}style.textContent="["+BLOCKED+"]{display:none!important;}";}
    function commitConfig(next, refresh) {
      config=next;
      settings[0].value=JSON.parse(JSON.stringify(config));
      if (refresh && enabled) {
        renderStyle();
        if (config.paused) clearBlockedMarks();
        else scan();
      }
    }
    async function readConfig(refresh=false) {
      const revision=++readRevision;
      const next=normalize(await storage.get("blacklist.manager",DEFAULTS));
      if(revision===readRevision) commitConfig(next,refresh);
    }
    async function readIncrementalBase() {
      // An additive quick action must merge into actual storage, even if a
      // cross-tab change notification or its earlier read is still pending.
      // Retry only a superseded read, never repeat a write.
      for(let attempt=0;attempt<3;attempt++){
        const revision=readRevision;
        const latest=normalize(await storage.get("blacklist.manager",DEFAULTS));
        if(revision!==readRevision)continue;
        ++readRevision;
        if(JSON.stringify(latest)!==JSON.stringify(config))commitConfig(latest,true);
        return latest;
      }
      throw new Error("Karaliste aynı anda değişti; lütfen yeniden deneyin.");
    }
    function queueConfigChange(transform, incremental=false) {
      // Local requests are serialized. A failed save cannot leak its draft
      // into DOM hydration, the next request, or module restart.
      const work=saveTail.then(async()=>{
        const requested=transform(incremental ? await readIncrementalBase() : config);
        if(!requested)return;
        const next=normalize(requested), revision=readRevision;
        await storage.set("blacklist.manager",next);
        if(revision===readRevision){
          ++readRevision; // discard any earlier in-flight storage read
          commitConfig(next,true);
        }else{
          // A newer cross-tab read raced the write ACK. Reconcile the
          // authoritative persisted value rather than replaying the old ACK.
          try{await readConfig(true);}
          catch(error){console.warn("[YTMH] blacklist settings reconciliation failed:",error);}
        }
      });
      saveTail=work.catch(()=>{});
      return work;
    }
    async function loadSettings(){await readConfig();}
    async function setSetting(key,value){
      if(key!=="manager"||!value||typeof value!=="object"||Array.isArray(value))throw new Error("Karaliste ayarları geçersiz.");
      const next=normalize(value);
      await queueConfigChange(()=>next);
    }
    function start() {
      if (enabled) return;
      enabled = true;
      renderStyle();
      scan();
      observer = new MutationObserver(records => {
        const identityCards = new Set();
        for (const record of records) {
          const target = record.target;
          if (target.closest?.("." + ADD)) continue;
          if (record.type === "characterData") {
            collectIdentityCards(target.parentElement,identityCards);
            continue;
          }
          if (record.type === "attributes") {
            if (record.attributeName === "title") collectIdentityCards(target,identityCards,true);
            else scanAdded(target);
            continue;
          }
          const reusedCard = target.closest?.(RENDERERS);
          if (!config.paused && reusedCard && [...record.removedNodes].some(node => !node.matches?.("." + ADD))) {
            scanNode(reusedCard);
          }
          for (const node of record.addedNodes) {
            if (node instanceof Element && !node.matches("." + ADD) && !node.closest("#" + STYLE_ID)) scanAdded(node);
          }
        }
        for (const card of identityCards) if (card.isConnected) scanNode(card);
      });
      if (document.body) observer.observe(document.body, {
        childList: true, subtree: true, characterData: true, attributes: true,
        attributeFilter: ["href", "channel-id", "data-channel-id", "title"]
      });
      document.addEventListener("yt-navigate-finish", schedule);
      document.addEventListener("yt-page-data-updated", schedule);
    }
    function stop(){enabled=false;observer?.disconnect();observer=null;identityNodes=new WeakSet();document.removeEventListener("yt-navigate-finish",schedule);document.removeEventListener("yt-page-data-updated",schedule);if(scanTimer!==null)clearTimeout(scanTimer);scanTimer=null;clearMarks();style?.remove();style=null;lastVideo="";}
    const settings=[{key:"manager",label:"Karaliste ve engelleme seçenekleri",type:"blacklist-manager",introducedInVersion:"0.1.0-dev.22",value:{...config}}];
    return {id:"blacklist-manager",storageKeys:["blacklist.manager"],label:"Karaliste Oluştur",category:"İçerik kontrolü",introducedInVersion:"0.1.0-dev.22",description:"Belirlediğin kanalları ve yorumcuları gizler; izin verilenler listesi, hızlı ekleme ve Shorts kontrolü sunar.",details:"Kanal adı veya @kullanıcı adıyla kişi ekleyebilirsin. Adın yalnızca bir bölümünü eşleştirmek için başına * koy. İzin verilenler listesine eklediklerin gizlenmez. Video ve yorum kartlarındaki × düğmesiyle hızlıca engelleme yapabilirsin. Yorumları, kanal videolarını ve Shorts içeriklerini ayrı ayrı gizleyebilir; istersen engellediğin kanalın doğrudan bağlantıyla açılan videosunu da durdurabilirsin.",defaultEnabled:false,settings,loadSettings,setSetting,start,stop};
  }
  globalThis.YTMH.createBlacklistManagerModule=createBlacklistManagerModule;
})();