(() => {
  "use strict";
  const STYLE_ID="ytmh-custom-wallpaper-style", KEY="wallpaper.imageDataUrl", MAX_LENGTH=2600000;
  function createCustomWallpaperModule(storage){
    let image="",style=null,enabled=false,applyFrame=null,rootObserver=null,observedRoot=null,observedHead=null,styledRoot=null;
    function apply(){if(!enabled||!image)return;if(!style){style=document.createElement("style");style.id=STYLE_ID;}const target=document.head||document.documentElement;if(!target)return;if(!style.isConnected||style.parentNode!==target)target.append(style);style.textContent='html.ytmh-custom-wallpaper-active{background-color:#0f0f0f!important;background-image:url("'+image+'")!important;background-position:center center!important;background-repeat:no-repeat!important;background-size:cover!important;background-attachment:scroll!important}html.ytmh-custom-wallpaper-active body{background-color:transparent!important;background-image:none!important}html.ytmh-custom-wallpaper-active ytd-app,html.ytmh-custom-wallpaper-active #content,html.ytmh-custom-wallpaper-active #page-manager,html.ytmh-custom-wallpaper-active #masthead-container,html.ytmh-custom-wallpaper-active #masthead,html.ytmh-custom-wallpaper-active ytd-browse,html.ytmh-custom-wallpaper-active ytd-watch-flexy,html.ytmh-custom-wallpaper-active #columns,html.ytmh-custom-wallpaper-active #primary,html.ytmh-custom-wallpaper-active #secondary{background-color:transparent!important}';if(styledRoot&&styledRoot!==document.documentElement)styledRoot.classList.remove("ytmh-custom-wallpaper-active");styledRoot=document.documentElement;styledRoot.classList.add("ytmh-custom-wallpaper-active");}
    function scheduleApply(){if(!enabled||applyFrame!==null)return;applyFrame=requestAnimationFrame(()=>{applyFrame=null;apply();});}
    function watchRoot(){
      if(typeof MutationObserver!=="function")return;
      if(!rootObserver)rootObserver=new MutationObserver(()=>{
        if(observedRoot!==document.documentElement||observedHead!==document.head){watchRoot();scheduleApply();}
      });
      rootObserver.disconnect();
      observedRoot=document.documentElement;
      observedHead=document.head;
      // Only direct document/root children: detect a replacement head or html,
      // never watch the continuously changing YouTube content subtree.
      rootObserver.observe(document,{childList:true});
      if(observedRoot)rootObserver.observe(observedRoot,{childList:true});
    }
    function onNavigation(){scheduleApply();}
    function removeWallpaper() {
      style?.remove();
      style = null;
      styledRoot?.classList.remove("ytmh-custom-wallpaper-active");
      styledRoot=null;
      document.documentElement?.classList.remove("ytmh-custom-wallpaper-active");
    }
    async function loadSettings(){image=await storage.get(KEY,"");if(typeof image!=="string"||!/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(image)||image.length>MAX_LENGTH)image="";settings[0].value={hasImage:Boolean(image),imageDataUrl:image};}
    async function setSetting(key,value){if(key!=="imageDataUrl")throw new Error("Bilinmeyen duvarkağıdı ayarı.");if(value!==""&&(typeof value!=="string"||!/^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(value)||value.length>MAX_LENGTH))throw new Error("Görsel geçersiz veya 1,9 MB sınırını aşıyor.");image=value;await storage.set(KEY,image);settings[0].value={hasImage:Boolean(image),imageDataUrl:image};if (enabled && image) apply();
      else if (!image) removeWallpaper();
    }
    function start(){if(enabled)return;if(!image)throw new Error("Önce ayarlardan bir duvarkağıdı görseli yükleyin.");enabled=true;document.addEventListener("yt-navigate-finish",onNavigation);document.addEventListener("yt-page-data-updated",onNavigation);window.addEventListener("popstate",onNavigation);watchRoot();apply();}
    function stop(){enabled=false;document.removeEventListener("yt-navigate-finish",onNavigation);document.removeEventListener("yt-page-data-updated",onNavigation);window.removeEventListener("popstate",onNavigation);if(applyFrame!==null)cancelAnimationFrame(applyFrame);applyFrame=null;rootObserver?.disconnect();rootObserver=null;observedRoot=null;observedHead=null;removeWallpaper();}
    const settings=[{key:"imageDataUrl",label:"Duvarkağıdı görseli",type:"wallpaper-upload",introducedInVersion:"0.1.0-dev.22",value:{hasImage:false,imageDataUrl:""}}];
    return {id:"custom-wallpaper",storageKeys:[KEY],label:"Duvarkağıdı Oluştur",category:"Görünüm ve kişiselleştirme",introducedInVersion:"0.1.0-dev.22",description:"Bilgisayarından yüklediğin görseli YouTube arka planı olarak kullanır.",details:"Bilgisayarından bir görsel seç. Görsel yalnızca tarayıcında saklanır, başka bir yere gönderilmez. Etkinleştirmeden önce önizlemesini kontrol edebilir; değiştirmek veya kaldırmak için özelliği kapatabilirsin.",defaultEnabled:false,settings,loadSettings,setSetting,canEnable:()=>Boolean(image),disabledReason:"Önce ayarlardan bir duvarkağıdı görseli yükleyin.",start,stop};
  }
  globalThis.YTMH.createCustomWallpaperModule=createCustomWallpaperModule;
})();