(() => {
  "use strict";
  const STYLE_ID="ytmh-return-dislike-style", API="https://returnyoutubedislikeapi.com", VIDEO_ID=/^[A-Za-z0-9_-]{11}$/;
  function createReturnDislikeDisplayModule(){
    let style=null,enabled=false,timer=null,current="",badge=null,lastCount="…",anchorObserver=null,requestController=null;
    const cache=new Map();
    function videoId(){const u=new URL(location.href),id=u.searchParams.get("v")||(u.pathname.startsWith("/shorts/")?u.pathname.split("/")[2]:"");return VIDEO_ID.test(id||"")?id:"";}
    function dislikeButton(){
      const buttons=document.querySelectorAll("dislike-button-view-model button,ytd-segmented-like-dislike-button-renderer button[aria-label]");
      for(const button of buttons){const label=(button.getAttribute("aria-label")||button.title||"").toLocaleLowerCase();if(label.includes("beğenme")||label.includes("dislike"))return button;}
      return null;
    }
    function ensure(){
      const button=dislikeButton();if(!button)return false;
      if(!badge||!badge.isConnected){badge=document.createElement("span");badge.className="ytmh-dislike-count";badge.id="ytmh-return-dislike-count";badge.setAttribute("aria-hidden","true");button.append(badge);}
      else if(badge.parentElement!==button)button.append(badge);
      badge.textContent=lastCount;return true;
    }
    function show(value){lastCount=value;ensure();if(badge)badge.textContent=value;}
    function format(n){const v=Number(n);if(!Number.isFinite(v)||v<0)return "—";try{return new Intl.NumberFormat(undefined,{notation:v>=10000?"compact":"standard",maximumFractionDigits:1}).format(v);}catch{return String(Math.round(v));}}
    function watchAnchor(){if(!enabled||anchorObserver||ensure())return;anchorObserver=new MutationObserver(records=>{for(const record of records){for(const node of record.addedNodes){if(node.nodeType!==Node.ELEMENT_NODE)continue;if(node.matches?.("dislike-button-view-model")||node.querySelector?.("dislike-button-view-model")){if(ensure()){anchorObserver.disconnect();anchorObserver=null;return;}}}}});anchorObserver.observe(document.body||document.documentElement,{childList:true,subtree:true});}
    async function load(id){
      const cached=cache.get(id);if(cached&&Date.now()-cached.time<900000){show(format(cached.dislikes));return;}
      try{const response=await fetch(API+"/votes?videoId="+encodeURIComponent(id),{method:"GET",credentials:"omit",cache:"default",headers:{Accept:"application/json"}});
        if(!response.ok)throw new Error("API HTTP "+response.status);
        const data=await response.json();if(!enabled||videoId()!==id||!Number.isFinite(Number(data?.dislikes)))return;
        cache.set(id,{dislikes:Number(data.dislikes),time:Date.now()});show(format(data.dislikes));
      }catch(error){if(enabled&&videoId()===id){show("—");if(badge)badge.title="Beğenmeme sayısı alınamadı: "+(error?.message||"API hatası");}}
    }
    function sync(){if(!enabled)return;const id=videoId();if(!id){badge?.remove();badge=null;current="";return;}
      if(id!==current){current=id;lastCount="…";show("…");void load(id);}
      retryCount=0;if(retryTimer!==null)clearTimeout(retryTimer);retryTimer=null;retryAnchor();
    }
    function schedule(){if(!enabled||timer!==null)return;timer=setTimeout(()=>{timer=null;sync();},0);}
    function start(){if(enabled)return;enabled=true;style=document.createElement("style");style.id=STYLE_ID;
      style.textContent='#ytmh-return-dislike-count{display:inline-block;margin-inline-start:5px;font:600 11px/1 Roboto,Arial,sans-serif;white-space:nowrap;vertical-align:middle;color:inherit}dislike-button-view-model button:has(#ytmh-return-dislike-count){display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:5px!important;width:auto!important;min-width:44px!important;padding-inline:10px!important}';
      (document.head||document.documentElement).append(style);
      window.addEventListener("yt-navigate-finish",schedule,true);window.addEventListener("yt-page-data-updated",schedule,true);window.addEventListener("yt-page-data-fetched",schedule,true);window.addEventListener("popstate",schedule,true);sync();
    }
    function stop(){enabled=false;window.removeEventListener("yt-navigate-finish",schedule,true);window.removeEventListener("yt-page-data-updated",schedule,true);window.removeEventListener("popstate",schedule,true);
      if(timer!==null)clearTimeout(timer);if(retryTimer!==null)clearTimeout(retryTimer);timer=retryTimer=null;badge?.remove();badge=null;style?.remove();style=null;current="";lastCount="…";retryCount=0;
    }
    return {id:"return-dislike-display",label:"Beğenmeme Sayılarını Göster",category:"Oynatıcı",introducedInVersion:"0.1.0-dev.22",description:"Video ve Shorts içeriklerinde tahmini beğenmeme sayısını gerçek YouTube beğenmeme butonunun içinde gösterir.",details:"Sayılar Return YouTube Dislike API üzerinden alınır; YouTube'un doğrulanmış verisi değildir. Mevcut YouTube beğenmeme butonu korunur; ayrı bir buton oluşturulmaz. API yanıtları 15 dakika önbellekte tutulur.",defaultEnabled:false,settings:[],start,stop};
  }
  globalThis.YTMH.createReturnDislikeDisplayModule=createReturnDislikeDisplayModule;
})();