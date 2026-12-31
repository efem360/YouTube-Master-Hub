(() => {
  if (location.pathname !== "/watch") return;
  const player = document.querySelector("ytd-watch-flexy:not([hidden]) #movie_player");
  const width = document.body?.getAttribute("redux-player-width");
  const height = document.body?.getAttribute("redux-player-height");
  const rect = player?.getBoundingClientRect();
  if (!rect || rect.width <= 0 || rect.height <= 0 ||
      typeof player.setInternalSize !== "function" ||
      !Number.isFinite(Number(width)) || !Number.isFinite(Number(height)) ||
      Number(width) <= 0 || Number(height) <= 0) return;
  player.setInternalSize(width, height);
})();
