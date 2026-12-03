# Playback Speed Module — Migration Notes

## Source

`sources/original/efem360 YouTube Hız Kontrol Paneli.js`, version 1.0.0, author Kemal Kalender, declared license GPL 3.0.

## Preserved behavior

- Adds controls to YouTube's `.ytp-right-controls` area.
- Supports 0.5x through 5.0x in 0.5x increments.
- The center value resets playback speed to 1.0x.
- Reapplies a selected non-default speed when YouTube resets the current video to 1.0x.
- Handles YouTube SPA navigation and dynamic player-toolbar replacement.

## WebExtension adaptation

- The feature is a registered module named `playback-speed-panel`.
- It is disabled by default and enabled from the compact Hub panel.
- Selected speed is persisted in `browser.storage.local` under `playbackSpeed.index`.
- The module removes its observer, navigation listener, style and controls on disable.
- Playback rates are restored to the value captured before the module changed them, but only if the video still has the module's selected rate. This avoids overwriting a later manual speed change.
- Controls are inserted by local extension code; no remote script or polyfill is loaded.

## Known differences and validation

The source userscript uses an in-memory speed index and injects its own inline styles. The WebExtension version persists the speed index and uses a namespaced stylesheet. The module has not yet passed manual Chrome/Firefox acceptance testing on YouTube's live player.
