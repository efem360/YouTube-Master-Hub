(() => {
  "use strict";
  const OPTIONS=[["TR","Türkiye"],["US","United States"],["GB","United Kingdom"],["DE","Deutschland"],["FR","France"],["CA","Canada"],["AU","Australia"],["JP","日本"],["KR","대한민국"],["IN","India"],["BR","Brasil"],["MX","México"],["ES","España"],["IT","Italia"],["NL","Nederland"],["PL","Polska"],["RU","Россия"],["SA","السعودية"],["AE","United Arab Emirates"],["EG","مصر"],["ID","Indonesia"],["PH","Philippines"]];
  function createYouTubeRegionModule(storage){
    const settings=[{key:"region",label:"YouTube ülkesi / bölgesi",value:"TR",options:OPTIONS.map(([value,label])=>({value,label}))}];
    const storageKey = "preference.youtube.region";
    const controller = globalThis.YTMH.createYouTubePreferenceController(storage, "gl", storageKey, OPTIONS.map(x=>x[0]));
    let loaded=false, initiallyRunning=false, firstStart=true;
    async function loadSettings(){
      const saved=await storage.get(storageKey,"TR");
      settings[0].value=OPTIONS.some(x=>x[0]===saved)?saved:"TR";
      if(!loaded){
        loaded=true;
        initiallyRunning=await storage.get("module.youtube-region.enabled",false)===true && await storage.get("panel.active",true)!==false;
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
      if(key!=="region"||!OPTIONS.some(x=>x[0]===value))throw Error("Geçersiz tercih.");
      const previous=await storage.get(storageKey,"TR");
      settings[0].value=value;
      try {
        await storage.set(storageKey,value);
        await controller.select(value);
      } catch(error) {
        const current=await storage.get(storageKey,"TR");
        if(current===value) {
          await storage.set(storageKey,previous);
          settings[0].value=OPTIONS.some(x=>x[0]===previous)?previous:"TR";
        } else if(settings[0].value===value) {
          // A rejected save must not leave the unsaved selection visible.
          // Preserve a newer local selection made while this write was pending.
          settings[0].value=OPTIONS.some(x=>x[0]===current)?current:"TR";
        }
        throw error;
      }
    }
    async function onStorageChange(changes){
      if(!(storageKey in changes))return;
      const value=await storage.get(storageKey,"TR");
      await controller.select(OPTIONS.some(x=>x[0]===value)?value:"TR");
    }
    return {id:"youtube-region",label:"YouTube Ülkesini Değiştir",category:"Kişiselleştirme",introducedInVersion:"0.1.0-dev.18",isNew:true,description:"YouTube arama ve öneri bölgesini panelden seçer.",details:"YouTube'un arama sonuçları ve önerilerinde kullanacağı ülke veya bölgeyi seçmeni sağlar. Etkinleştirildiğinde seçilen bölge uygulanır. Kapattığında yalnız modülün kendi değiştirdiği tercih geri alınır; sonradan elle yaptığın seçim korunur. IP adresini ya da Google hesabının kayıtlı ülkesini değiştirmez.",defaultEnabled:false,settings,storageKeys:[storageKey],settingsRequireReload:true,loadSettings,start,stop,setSetting,onStorageChange};
  }
  globalThis.YTMH.createYouTubeRegionModule=createYouTubeRegionModule;
})();
