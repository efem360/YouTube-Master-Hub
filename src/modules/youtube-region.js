(() => {
  "use strict";
  const OPTIONS=[["TR","Türkiye"],["US","United States"],["GB","United Kingdom"],["DE","Deutschland"],["FR","France"],["CA","Canada"],["AU","Australia"],["JP","日本"],["KR","대한민국"],["IN","India"],["BR","Brasil"],["MX","México"],["ES","España"],["IT","Italia"],["NL","Nederland"],["PL","Polska"],["RU","Россия"],["SA","السعودية"],["AE","United Arab Emirates"],["EG","مصر"],["ID","Indonesia"],["PH","Philippines"]];
  function createYouTubeRegionModule(storage){
    const settings=[{key:"region",label:"YouTube ülkesi / bölgesi",value:"TR",options:OPTIONS.map(([value,label])=>({value,label}))}];
    function cookie(value){const raw=document.cookie.split("; ").find(x=>x.startsWith("PREF="))?.slice(5)||"";const p=new Map(raw.split("&").filter(Boolean).map(x=>{const i=x.indexOf("=");return i<0?[x,""]:[x.slice(0,i),x.slice(i+1)];}));p.set("gl",value);document.cookie="PREF="+[...p].map(([k,v])=>k+"="+v).join("&")+"; domain=.youtube.com; path=/; max-age=31536000; SameSite=Lax; Secure";}
    async function loadSettings(){settings[0].value=await storage.get("preference.youtube.region","TR");}
    function stop(){}
    async function setSetting(key,value){if(key!=="region"||!OPTIONS.some(x=>x[0]===value))throw Error("Geçersiz ülke.");settings[0].value=value;await storage.set("preference.youtube.region",value);cookie(value);const u=new URL(location.href);u.searchParams.set("gl",value);location.assign(u.href);}
    return {id:"youtube-region",label:"YouTube Ülkesini Değiştir",category:"Kişiselleştirme",introducedInVersion:"0.1.0-dev.18",isNew:true,description:"YouTube arama ve öneri bölgesini panelden seçer.",details:"YouTube'un arama sonuçları ve önerilerinde kullanacağı ülke veya bölgeyi seçmeni sağlar. IP adresini ya da Google hesabının kayıtlı ülkesini değiştirmez.",defaultEnabled:false,settings,loadSettings,start(){},stop(){},setSetting};
  }
  globalThis.YTMH.createYouTubeRegionModule=createYouTubeRegionModule;
})();
