# YouTube Redux vendor integration

- Upstream repository: https://github.com/omnidevZero/YouTubeRedux
- Upstream version: 3.12.0
- Upstream branch at integration review: master
- Upstream tree: 27e7fbb203da8add71113363563fd24a2e1e6844
- License: MIT; copyright the-omnipotent.
- Runtime logic is embedded in `src/modules/youtube-redux.js` from the upstream Chrome helper, initial setup and main runtime sources. The storage bridge maps Redux's `reduxSettings` object to the Master Hub `youtubeRedux.settings` key.
- Assets used by the runtime are stored under this directory. The resize helper is loaded as an extension resource.
- The upstream runtime uses persistent timers and anonymous listeners without a teardown API. To avoid orphaned handlers, disabling Redux or saving a setting reloads the YouTube tab.
- The upstream compatibility switch for Return YouTube Dislike is disabled by default to avoid coupling Redux to Master Hub's separate dislike module. The upstream `oldIcons` option is retained but may be inert in upstream 3.12.0 because its invocation is commented out.
