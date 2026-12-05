(() => {
  "use strict";
  const extensionApi = globalThis.browser || globalThis.chrome;
  const action = extensionApi?.action;
  if (!action?.onClicked) return;

  const ICONS = {
    active: "iVBORw0KGgoAAAANSUhEUgAAABgAAAAYCAYAAADgdz34AAAABHNCSVQICAgIfAhkiAAAAAlwSFlzAAAAsQAAALEBxi1JjQAAABl0RVh0U29mdHdhcmUAd3d3Lmlua3NjYXBlLm9yZ5vuPBoAAASpSURBVEiJlZVrbFRlEIafc9mzZy9dtqXbbm8CLaCpW5FQjIISBGMiKYiJAW9EggQRSEzqD0UDkRgiMeAtkBrBC2IwtBAgWEQhkABiA4iWtiQtEWy3pS2Fdnfp2T2757L+UDBNS2nn53zvvO/MN5kZgdFZvitYdEoNBF3Tqw7W1a9bMUXvbvfcfrRtVTXiWlhvayi77RNGKVARevfjmgkvvaECWMkEokMhbZqIipP+iMi5Nxfp/b8fzAY0AHmUAoIgigD0/LKP/uoqopEIqjeD+zZ+C+4JCII0IHFxFOQDkjFudLN8yctcbaynZPw4zPitYYPUQG5upaqqz6QFIdfj8Yq2bSsul8u2LFNVFNXKzS+Iz5w7p3vfDUsByHthJds/WM0PNXvhqUXkTArR3weiKEpbdu0qeWvJkibAlAFnfmHhmcr1G0K+zExHb1cXvR0daJEoKV1H0/oRLAtfho8CS5go/Ve9IIpMWLeNaNMF/GXldzJ2yJIjr2j8uUmhUNvlxsZSORAIvL7m7bWlx3fvdkxPK5Q4XExzZ5CpqvgVD4LqxS078DoU/qprpP9KE12WDYCUOZas2fPo3LMdwbaJ9UnInS1MvxB2PLv0teKaL7atkV2ejIXBwiLnQ7bM+2WPDtuEKdlB9ooiXQ1/ALC74wo/79jMurzxTMzwA/DAjNlUffQp47a+I3jH+F+RJYcUTGgaMzNzR9TpUFYOoawcAGblj2N/azOLi0sHYPJQ0XojCJAnKopTmVX+CPMKiocl/u7yRWKp5ACfIkmDyAEmuMdwo+ESsqI4pWBBfmVPW7u/JJYg4PIMAt+2peePcqivEzNlMMUfQBDuPqO94Qjn3DpdWswURUGS9LiGIkrDVlAYyOVI3a+Y82Yx78whTna23hXrkmWS8ThpQRBFQUQwDQPHPQQAZFlmxZrVbPpmBwuP1tBws3tInCJJmKkUooAgp8F2KAop27qngKZpNNWdpbv2GKcrXqU0KzAkLmmaOFQXth5Ni7Zp2YrLRcI0hiW/eq2D+TOe4FbV98xPOe9KDpAwTRwuFey0LRumYWQGg1zvvjKswKayGTxdWIIi3fsrr+savqJizNYWQ0wlk6n8SZO4osUAiCT1IYMqxk0eETmkaU3ECIRKMYxUUrQtq92XmcmlxL/bcFbtDtbXH8NK2yMgG2x20uYyt1A9XkTEdjnaG61ubrj4eJvf4z5uxbkv38f4CpE5X39Frts7MFpIUuz1s7FsAU29PRi2RSSpY9o2fckE11I6LZ093Jg4Fqml2Y7e7NkpAFJBUdGxxcuWl7+4bLn3veULqP3y4SGzE+J9rKo8yvOrqjlw+EecbhcOpxPV52NMTg5Z2dmk7TQNjRdTtdV7mlsaG6bKgNURDs/d8cmWRbHePqHvZs9mIH/l2tP8Hf7/iAQDbnZ+OBW307bDpr7/5Nnfym3LNnU9Dml0wzBMURQ0l9vdFYtGa6+FwzsBa9C8P3h/VvOfR56bvPfwVSLRgbvnyWk+qraeMD47pIeAlpH05K432e9TBvlURWK0vR8kELuVOl9eccD3+YbH6n86Ec47dbb7zh5XSCmxWFoHwiMV+Acb4tiD/QlQpAAAAABJRU5ErkJggg==",
    passive: "iVBORw0KGgoAAAANSUhEUgAAABgAAAAYCAYAAADgdz34AAAABHNCSVQICAgIfAhkiAAAAAlwSFlzAAAAsQAAALEBxi1JjQAAABl0RVh0U29mdHdhcmUAd3d3Lmlua3NjYXBlLm9yZ5vuPBoAAAJmSURBVEiJndVLiI5RGAfw3zdet3G/hGwYJKKkZCVWysL9FoqUS3a2ipViZWkhyiUkxMKIcktSYuWWnUHI/c4YgxmL57zm7evzfTP+9fa+55znPJfz/M//LekaRuIEPmEFdmFMmc0XLO6i37+Yi02FcW/UoUdh7jj65IO6LgYooT19L8cF3MVVjE7zbcmuywGysvEIHMUUPEG/apt6YSNmYCia0TO96/Edj3GxsHc39mEpjuFeYa0u+f6VJUencRgHMDw9/dNantn3suTasAHTcKtsbRR2YkkJ6/EL83A7ZfoCH/BRnHkzvmIsduBMcvQe57AqZV3CGszBMrSVcASHMAvb1MZkcf6wMFWwH01p7gHW4TrWZhgkaHWjE87hfnrgGhbgZJnNMwzGkJxFl3C+huM1oi9FtFZwDo/QgPZu4vzG4zneVglwEPMFO+7ouA+V0BfTMTyvoD5lUw3PRPMy0diZVWxbxC2XpUy642eNAATb9gpaXhHEuFfBrlWSj6x8ogb6YJK4JzMEYyqhJ37Qwd2/JVVBAxrFxWus4pxQhhY6KniDYTUCbBHiVqtXRIVvUMoryGkFA/+x6WwnnRPK+igP8FrIwoS0eA3b0a2TziphAj7jVYbLonHDROOe4KFgyasKm5uwNe3pLirOFWGE0KsBKciVUsr0qKDefqGq86pkt0dI9SqhsK34hnfSuWNiSnZlht/JeJGOvxLB94bC+CVWJ2eZEL12wZgfgpHfxIW8iZX4nbOoDafKMr2Yyi5iXHozC9moifLfYBEfK8y1KPxv/zdAk8h+M6ZidmFto2js084G+AOKD4fV3aQbTgAAAABJRU5ErkJggg=="
  };

  async function applyActionState(active) {
    const title = active
      ? "YouTube Master Hub panelini aç/kapat"
      : "YouTube Master Hub pasif — etkinleştirmek için tıklayın";
    try { await action.setTitle({ title }); } catch {}
    try {
      const encoded = ICONS[active ? "active" : "passive"];
      const binary = atob(encoded);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      const bitmap = await createImageBitmap(new Blob([bytes], { type: "image/png" }));
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
      const context = canvas.getContext("2d");
      context.drawImage(bitmap, 0, 0);
      await action.setIcon({ imageData: context.getImageData(0, 0, bitmap.width, bitmap.height) });
      bitmap.close?.();
    } catch (error) {
      console.warn("[YTMH] toolbar icon could not be updated:", error);
    }
  }

  const storage = extensionApi?.storage?.local;
  storage?.get("panel.active").then(values => {
    applyActionState(values?.["panel.active"] !== false);
  }).catch(() => applyActionState(true));
  extensionApi?.storage?.onChanged?.addListener((changes, areaName) => {
    if (areaName === "local" && changes["panel.active"]) {
      applyActionState(changes["panel.active"].newValue !== false);
    }
  });

  action.onClicked.addListener(tab => {
    if (tab?.id == null) return;
    const result = extensionApi.tabs.sendMessage(tab.id, { type: "YTMH_TOGGLE_PANEL" });
    if (result && typeof result.catch === "function") {
      result.catch(error => console.debug("[YTMH] panel message unavailable:", error));
    }
  });
})();