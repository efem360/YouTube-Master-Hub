(() => {
  "use strict";
  function createDisablePictureInPictureModule() {
    let observer=null,style=null; const previous=new Map();
    function apply(video) {
      if (!(video instanceof HTMLVideoElement)||previous.has(video)) return;
      previous.set(video,{property:video.disablePictureInPicture,attribute:video.hasAttribute("disablepictureinpicture")});
      video.disablePictureInPicture=true; video.setAttribute("disablepictureinpicture","");
    }
    function scan(root){if(root instanceof HTMLVideoElement)apply(root);root.querySelectorAll?.("video").forEach(apply);}
    function start(){
      style=document.createElement("style");style.id="ytmh-disable-pip-style";style.textContent=".ytp-pip-button{display:none!important}";(document.head||document.documentElement).append(style);
      scan(document);observer=new MutationObserver(records=>{for(const r of records)for(const n of r.addedNodes)if(n.nodeType===1)scan(n);});
      observer.observe(document.documentElement,{childList:true,subtree:true});
      const v=document.pictureInPictureElement;if(v)document.exitPictureInPicture?.().catch(()=>{});
    }
    function stop(){
      observer?.disconnect();observer=null;style?.remove();style=null;
      for(const [v,s] of previous){if(!v.isConnected)continue;v.disablePictureInPicture=s.property;if(s.attribute)v.setAttribute("disablepictureinpicture","");else v.removeAttribute("disablepictureinpicture");}
      previous.clear();
    }
    return {id:"disable-picture-in-picture",label:"Arka Plan PiP Penceresini Kapat",category:"Oynatıcı",isNew:true,
      description:"Videonun sekme dışına ayrı PiP penceresi olarak çıkmasını engeller.",
      details:"Video oynatımını durdurmaz; ses ve görüntü YouTube sekmesinde kalır. Dinamik video öğeleri tek bir DOM gözlemcisiyle işlenir. Kapatıldığında önceki video ayarları geri yüklenir.",
      defaultEnabled:false,start,stop};
  }
  globalThis.YTMH.createDisablePictureInPictureModule=createDisablePictureInPictureModule;
})();
