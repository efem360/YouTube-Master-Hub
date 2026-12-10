(() => {
  "use strict";
  const OPTIONS=[["tr","Türkçe"],["en","English"],["en-GB","English (UK)"],["de","Deutsch"],["fr","Français"],["es","Español"],["it","Italiano"],["pt-BR","Português (Brasil)"],["ru","Русский"],["ar","العربية"],["ja","日本語"],["ko","한국어"],["zh-CN","简体中文"],["zh-TW","繁體中文"],["nl","Nederlands"],["pl","Polski"]];
  function createYouTubeLanguageModule(storage){
    const settings=[{key:"language",label:"YouTube arayüz dili",value:"tr",options:OPTIONS.map(([value,label])=>({value,label}))}];
    function cookie(value){const raw=document.cookie.split("; ").find(x=>x.startsWith("PREF="))?.slice(5)||"";const p=new Map(raw.split("&").filter(Boolean).map(x=>{const i=x.indexOf("=");return i<0?[x,""]:[x.slice(0,i),x.slice(i+1)];}));p.set("hl",value);document.cookie="PREF="+[...p].map(([k,v])=>k+"="+v).join("&")+"; domain=.youtube.com; path=/; max-age=31536000; SameSite=Lax; Secure";}
    async function loadSettings(){settings[0].value=await storage.get("preference.youtube.language","tr");}
    function stop(){}
    async function setSetting(key,value){if(key!=="language"||!OPTIONS.some(x=>x[0]===value))throw Error("Geçersiz dil.");settings[0].value=value;await storage.set("preference.youtube.language",value);cookie(value);const u=new URL(location.href);u.searchParams.set("hl",value);location.assign(u.href);}
    return {id:"youtube-language",label:"YouTube Dilini Değiştir",category:"Kişiselleştirme",introducedInVersion:"0.1.0-dev.18",isNew:true,description:"YouTube arayüz dilini panelden seçer.",details:"YouTube menülerinin ve sayfa yazılarının dilini seçtiğin dile çevirir. Değişiklik için sayfa yenilenir. Google hesabının diğer hizmetlerdeki dilini değiştirmez.",defaultEnabled:false,settings,loadSettings,start(){},stop(){},setSetting};
  }
  globalThis.YTMH.createYouTubeLanguageModule=createYouTubeLanguageModule;
})();
