# Third-Party Notices

<a href="./README.md"><img src="./docs/assets/readme/document-strip.svg" width="620" alt="efem360 YouTube Master Hub" /></a>

[Project home](./README.md) · [Documentation](./docs/SOURCE-CATALOG.md) · [Changelog](./CHANGELOG.md) · [Security](./SECURITY.md)


This file records third-party software, services and development dependencies used by YouTube Master Hub. See [Licensing and source scope](./docs/LICENSING.md) for the current distribution boundary.

## Distributed WebExtension

### YouTube-Enhancer — MIT

The audio-track parsing/default-flag strategy in `src/modules/anti-translate.js`, `src/page/anti-translate-bridge.js` is identified in the source as adapted from YouTube-Enhancer.

Copyright (c) 2023 Nathaniel Farley

MIT License

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS
IN THE SOFTWARE.

## Standalone sources

Standalone userscripts are maintained in the separate [Tampermonkey-Scripts / YouTube](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube) repository. They are not copied into the WebExtension build; their historical notices remain with the original source records.

## External APIs and data

- **Return YouTube Dislike API:** separate from the RYD userscript license. Where used, provide attribution/link to https://returnyoutubedislike.com and observe current API terms and rate limits.
- **SponsorBlock data/API:** published data terms identify CC BY-NC-SA 4.0 conditions, including attribution, non-commercial use and share-alike. Review current terms before distribution or commercial use: https://wiki.sponsor.ajay.app/
- **DeArrow:** do not assume SponsorBlock data terms automatically cover DeArrow. Verify DeArrow's current data/API terms independently: https://dearrow.ajay.app/

## Scope note

This notice is copied into generated extension packages by `scripts/build.mjs` so the applicable software notices accompany the distributed code. This notice does not grant rights to YouTube trademarks, logos, icons or other artwork.


## Development-only experiments

### Brave adblock-rust — MPL-2.0

The isolated prototype under `experiments/adblock-rust/` uses the `adblock-rs` npm package v0.13.5 for Node.js-only parser and matcher tests. Upstream: https://github.com/brave/adblock-rust. License: MPL-2.0. This package is not a production dependency and is not copied into Chrome or Firefox builds.

### uBlock Origin scriptlet implementation sources — GPL-3.0-or-later

The isolated CI converter imports the pinned uBlock Origin scriptlet ES-module graph at commit `7713ca5d1fdf9909b0e0bf7f7dccee46b0e3f500` and creates temporary adblock-rust resource descriptors for native tests. Generated source is not committed or included in browser packages. Any future distribution of generated implementations requires a separate GPL compatibility and notice review. Upstream: https://github.com/gorhill/uBlock

### uBlock Origin uAssets filter fixtures — GPL-3.0

`experiments/adblock-rust/fixtures/uassets-youtube.txt` contains a small compatibility sample copied from `uBlockOrigin/uAssets/filters/quick-fixes.txt`, pinned to commit `fc08b28196e22052fe67565f6da193dddbf51e87`. Upstream: https://github.com/uBlockOrigin/uAssets. License: GPL-3.0-or-later as identified by the fixture header. The GNU GPL version 3 text is available in [LICENSE](./LICENSE). These fixtures are not included in the extension build.


## YouTube Redux 3.12.0

- Project: https://github.com/omnidevZero/YouTubeRedux
- Copyright: the-omnipotent
- License: MIT
- Integration: upstream Chrome runtime logic, styling and selected assets are adapted in `src/modules/youtube-redux.js` and `src/vendor/youtube-redux/`. The upstream `browser.storage.sync` interface is bridged to Master Hub local extension storage. Settings are exposed in the Master Hub module panel. Disabling the module or changing a setting reloads the YouTube tab to fully discard upstream timers and anonymous event listeners.

MIT License notice:

Copyright (c) the-omnipotent

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
