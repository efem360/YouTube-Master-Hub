(() => {
  "use strict";
  function createDisablePictureInPictureModule() {
    let observer = null;
    let style = null;
    const previous = new Map();

    function apply(video) {
      if (!(video instanceof HTMLVideoElement) || previous.has(video)) return;
      previous.set(video, {
        property: video.disablePictureInPicture,
        attribute: video.getAttribute("disablepictureinpicture")
      });
      video.disablePictureInPicture = true;
      video.setAttribute("disablepictureinpicture", "");
    }

    function restore(video) {
      const state = previous.get(video);
      if (!state) return;
      video.disablePictureInPicture = state.property;
      if (state.attribute === null) video.removeAttribute("disablepictureinpicture");
      else video.setAttribute("disablepictureinpicture", state.attribute);
      previous.delete(video);
    }

    function visitVideos(root, visit) {
      if (root instanceof HTMLVideoElement) visit(root);
      root.querySelectorAll?.("video").forEach(visit);
    }

    function start() {
      if (observer) return;
      style = document.createElement("style");
      style.id = "ytmh-disable-pip-style";
      style.textContent = ".ytp-pip-button{display:none!important}";
      (document.head || document.documentElement).append(style);
      visitVideos(document, apply);
      observer = new MutationObserver(records => {
        // Head/style hydration can remove the website-button rule without
        // changing the watched video. Keep the existing rule while enabled.
        if (style && !style.isConnected) (document.head || document.documentElement).append(style);
        for (const record of records) {
          if (record.type === "attributes") {
            const video = record.target;
            if (video.isConnected && previous.has(video) && !video.hasAttribute("disablepictureinpicture")) {
              video.setAttribute("disablepictureinpicture", "");
            }
            continue;
          }
          for (const node of record.removedNodes) {
            visitVideos(node, video => { if (!video.isConnected) restore(video); });
          }
          for (const node of record.addedNodes) {
            visitVideos(node, video => { if (video.isConnected) apply(video); });
          }
        }
      });
      observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["disablepictureinpicture"]
      });
      if (document.pictureInPictureElement) document.exitPictureInPicture?.().catch(() => {});
    }

    function stop() {
      observer?.disconnect();
      observer = null;
      style?.remove();
      style = null;
      for (const video of previous.keys()) restore(video);
    }
    return {id:"disable-picture-in-picture",label:"YouTube Oynatıcısında Ayrı Pencereyi Engelle",category:"Oynatıcı",introducedInVersion:"0.1.0-dev.18",isNew:true,
      description:"YouTube oynatıcısının ayrı PiP penceresi açmasını engeller; tarayıcının kendi PiP menüsü kullanılabilir kalabilir.",
      details: "Videonun desteklenen PiP özelliğini devre dışı bırakır ve YouTube’un PiP düğmesini gizler. Oynatma sekmede sürer. Tarayıcının kendi sağ tık menüsü gibi kullanıcıya ait PiP komutları bu kısıtlamayı geçersiz kılabilir; örneğin Firefox’ta ayrı pencere elle açılabilir.",
      defaultEnabled:false,start,stop};
  }
  globalThis.YTMH.createDisablePictureInPictureModule=createDisablePictureInPictureModule;
})();
