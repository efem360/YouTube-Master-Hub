(() => {
  "use strict";
  const OPTIONS=[["tr","Türkçe"],["en","English"],["en-GB","English (UK)"],["de","Deutsch"],["fr","Français"],["es","Español"],["it","Italiano"],["pt-BR","Português (Brasil)"],["ru","Русский"],["ar","العربية"],["ja","日本語"],["ko","한국어"],["zh-CN","简体中文"],["zh-TW","繁體中文"],["nl","Nederlands"],["pl","Polski"]];
  function createYouTubeLanguageModule(storage){
    const settings=[{key:"language",label:"YouTube arayüz dili",value:"tr",options:OPTIONS.map(([value,label])=>({value,label}))}];
    const storageKey = "preference.youtube.language";
    const controller = globalThis.YTMH.createYouTubePreferenceController(storage, "hl", storageKey, OPTIONS.map(x=>x[0]));
    let loaded=false, initiallyRunning=false, firstStart=true;
    async function loadSettings(){
      const saved=await storage.get(storageKey,"tr");
      settings[0].value=OPTIONS.some(x=>x[0]===saved)?saved:"tr";
      if(!loaded){
        loaded=true;
        initiallyRunning=await storage.get("module.youtube-language.enabled",false)===true && await storage.get("panel.active",true)!==false;
        if(!initiallyRunning){
          try { await controller.stop(); }
          catch(error){ console.warn("[YTMH] YouTube tercihi geri alınamadı:",error); }
        }
      }
    }
    async function start(){
      const activation=!firstStart || !initiallyRunning;
      firstStart=false;
      await controller.start(settings[0].value,activation);
    }
    async function stop(){await controller.stop();}
    async function setSetting(key,value){
      if(key!=="language"||!OPTIONS.some(x=>x[0]===value))throw Error("Geçersiz tercih.");
      const previous=await storage.get(storageKey,"tr");
      settings[0].value=value;
      try {
        await storage.set(storageKey,value);
        await controller.select(value);
      } catch(error) {
        const current=await storage.get(storageKey,"tr");
        if(current===value) {
          await storage.set(storageKey,previous);
          settings[0].value=OPTIONS.some(x=>x[0]===previous)?previous:"tr";
        } else if(settings[0].value===value) {
          // A rejected save must not leave the unsaved selection visible.
          // Preserve a newer local selection made while this write was pending.
          settings[0].value=OPTIONS.some(x=>x[0]===current)?current:"tr";
        }
        throw error;
      }
    }
    async function onStorageChange(changes){
      if(!(storageKey in changes))return;
      const value=await storage.get(storageKey,"tr");
      await controller.select(OPTIONS.some(x=>x[0]===value)?value:"tr");
    }
    return {id:"youtube-language",label:"YouTube Dilini Değiştir",category:"Kişiselleştirme",introducedInVersion:"0.1.0-dev.18",isNew:true,description:"YouTube arayüz dilini panelden seçer.",details:"YouTube menülerinin ve sayfa yazılarının dilini seçtiğin dile çevirir. Etkinleştirildiğinde seçilen tercih uygulanır. Kapattığında yalnız modülün kendi değiştirdiği tercih geri alınır; sonradan elle yaptığın seçim korunur. Değişiklik için sayfa yenilenir. Google hesabının diğer hizmetlerdeki dilini değiştirmez.",defaultEnabled:false,settings,storageKeys:[storageKey],settingsRequireReload:true,loadSettings,start,stop,setSetting,onStorageChange};
  }
  globalThis.YTMH.createYouTubeLanguageModule=createYouTubeLanguageModule;
})();
