# Source code catalog and developer library

<a href="../README.md"><img src="../docs/assets/readme/document-strip.svg" width="620" alt="efem360 YouTube Master Hub" /></a>

[Project home](../README.md) · [Changelog](../CHANGELOG.md) · [Security](../SECURITY.md) · [Türkçe](SOURCE-CATALOG.tr.md)


[User guide](../README.md) · [Türkçe](SOURCE-CATALOG.tr.md)

This catalog is the project's technical source and developer reference. Feature activation and live verification are tracked separately in the [acceptance matrix](ACCEPTANCE.md).

<a id="catalog"></a>

## Detailed module and source code catalog

The catalog groups the 41 module files in the repository by function. File presence does not prove activation in the store release or live acceptance. In particular, disable-autoplay and hide-live-chat are not registered in the current manifest list.

<a id="category-playback"></a>

### Playback

| Source file | Function |
|---|---|
| [`playback-speed.js`](../src/modules/playback-speed.js) | Adjust playback speed from 0.5× to 5×. |
| [`shorts-auto-skip.js`](../src/modules/shorts-auto-skip.js) | Advance Shorts near completion. |
| [`disable-picture-in-picture.js`](../src/modules/disable-picture-in-picture.js) | Block supported video/website PiP entry paths; manual browser controls may still open PiP. |
| [`disable-autoplay.js`](../src/modules/disable-autoplay.js) | Autoplay-related controls; verify registration before use. |
| [`auto-like-at-progress.js`](../src/modules/auto-like-at-progress.js) | Optional real like at a configured watch percentage. |

<a id="category-subscriptions"></a>

### Subscriptions

| Source file | Function |
|---|---|
| [`subscriptions-settings.js`](../src/modules/subscriptions-settings.js) | Scan rendered subscriptions, cancel and export TXT; full sync remains partial. |
| [`subscribed-channel-highlighter.js`](../src/modules/subscribed-channel-highlighter.js) | Highlight channels using validated local subscriptions. |
| [`subscriptions-only-feed.js`](../src/modules/subscriptions-only-feed.js) | Filter recommendations using local subscriptions; coverage is partial. |

<a id="category-filtering"></a>

### Filtering

| Source file | Function |
|---|---|
| [`blacklist-manager.js`](../src/modules/blacklist-manager.js) | Manage local blocklist and allowlist. |
| [`hide-members-only.js`](../src/modules/hide-members-only.js) | Hide detected members-only cards. |
| [`hide-shorts.js`](../src/modules/hide-shorts.js) | Hide Shorts cards and navigation entries. |
| [`hide-community-posts.js`](../src/modules/hide-community-posts.js) | Hide community post surfaces. |
| [`hide-feed-ads.js`](../src/modules/hide-feed-ads.js) | Hide selected promotions; limited ad filtering. |

<a id="category-layout"></a>

### Layout

| Source file | Function |
|---|---|
| [`comments-side.js`](../src/modules/comments-side.js) | Arrange comments beside video; six layout previews. |
| [`compact-watch-layout.js`](../src/modules/compact-watch-layout.js) | Compact watch-page recommendations. |
| [`tabbed-watch-layout.js`](../src/modules/tabbed-watch-layout.js) | Organize watch content in tabs; conflicts with comments-side. |
| [`hide-comments.js`](../src/modules/hide-comments.js) | Hide comment area. |
| [`hide-live-chat.js`](../src/modules/hide-live-chat.js) | Live-chat controls; verify registration before use. |
| [`hide-masthead.js`](../src/modules/hide-masthead.js) | Hide/reveal the top header. |
| [`viewer-mode.js`](../src/modules/viewer-mode.js) | Hide selected creator entry points; not a security boundary. |

<a id="category-appearance"></a>

### Appearance

| Source file | Function |
|---|---|
| [`custom-wallpaper.js`](../src/modules/custom-wallpaper.js) | Store a custom wallpaper locally. |
| [`rainbow-theme.js`](../src/modules/rainbow-theme.js) | Apply rainbow page styling. |
| [`youtube-logo-style.js`](../src/modules/youtube-logo-style.js) | Select historical logos and favicon. |
| [`youtube-redux.js`](../src/modules/youtube-redux.js) | Legacy appearance settings; extraction ongoing. |
| [`legacy-upload-icon.js`](../src/modules/legacy-upload-icon.js) | Restore legacy Create icon. |
| [`legacy-comment-view.js`](../src/modules/legacy-comment-view.js) | Restore legacy comment styling. |
| [`square-comment-avatars.js`](../src/modules/square-comment-avatars.js) | Square comment avatars. |
| [`comment-channel-names.js`](../src/modules/comment-channel-names.js) | Optional public YouTube channel display names in supported comments; no real-identity inference. |
| [`square-own-avatar.js`](../src/modules/square-own-avatar.js) | Square own account avatar. |
| [`square-search-avatars.js`](../src/modules/square-search-avatars.js) | Square search avatars. |
| [`square-subscriber-avatars.js`](../src/modules/square-subscriber-avatars.js) | Square subscribed-channel avatars. |
| [`hide-join-button.js`](../src/modules/hide-join-button.js) | Hide Join button. |
| [`hide-dislike-button.js`](../src/modules/hide-dislike-button.js) | Hide dislike button. |
| [`hide-download-button.js`](../src/modules/hide-download-button.js) | Hide Download action. |
| [`hide-voice-search.js`](../src/modules/hide-voice-search.js) | Hide voice-search button. |

<a id="category-localization"></a>

### Localization

| Source file | Function |
|---|---|
| [`youtube-language.js`](../src/modules/youtube-language.js) | Change interface language preference. |
| [`youtube-region.js`](../src/modules/youtube-region.js) | Change region preference, not IP or account country. |
| [`anti-translate.js`](../src/modules/anti-translate.js) | Original title, description, chapters, thumbnail and audio options. |

<a id="category-services"></a>

### Services

| Source file | Function |
|---|---|
| [`return-dislike-display.js`](../src/modules/return-dislike-display.js) | Estimated dislike counts from external API. |
| [`sponsorblock.js`](../src/modules/sponsorblock.js) | Community segment lookup and optional contributions. |
| [`dearrow.js`](../src/modules/dearrow.js) | Community title and thumbnail alternatives. |

<a id="library"></a>

## Repository library — where to find everything

| What you need | File or directory |
|---|---|
| Feature status | [docs/MODULES.md](../docs/MODULES.md) |
| Architecture | [docs/ARCHITECTURE.md](../docs/ARCHITECTURE.md) |
| Development and tests | [docs/DEVELOPMENT.md](../docs/DEVELOPMENT.md) |
| Roadmap | [docs/ROADMAP.md](../docs/ROADMAP.md) |
| Release gates | [docs/RELEASE.md](../docs/RELEASE.md) |
| Licensing | [docs/LICENSING.md](../docs/LICENSING.md) |
| Standalone scripts | [Tampermonkey-Scripts / YouTube](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube) |
| Privacy | [PRIVACY.md](../PRIVACY.md) |
| Version history | [CHANGELOG.md](../CHANGELOG.md) |
| Panel UI | [`src/content/panel.js`](../src/content/panel.js) |
| Content startup | [`src/content/entry.js`](../src/content/entry.js) |
| Background | [`src/background.js`](../src/background.js) |
| Module lifecycle | [`src/shared/module-manager.js`](../src/shared/module-manager.js) |
| Storage | [`src/shared/storage.js`](../src/shared/storage.js) |
| Shared DOM observer | [`src/shared/dom-mutation-bus.js`](../src/shared/dom-mutation-bus.js) |
| Runtime adapter | [`src/shared/runtime.js`](../src/shared/runtime.js) |
| Service identity | [`src/shared/service-identity.js`](../src/shared/service-identity.js) |
| Membership detection | [`src/shared/membership.js`](../src/shared/membership.js) |
| Page response filtering | [`src/page/youtube-ad-response-filter.js`](../src/page/youtube-ad-response-filter.js) |
| Vendor assets | [`src/vendor/youtube-redux`](../src/vendor/youtube-redux) |
| Standalone UserScript sources | [Tampermonkey-Scripts / YouTube](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube) |
| Third-party notices | [`THIRD-PARTY-NOTICES.md`](../THIRD-PARTY-NOTICES.md) |
| Security | [`SECURITY.md`](../SECURITY.md) |
| Contribution | [`CONTRIBUTING.md`](../CONTRIBUTING.md) |
| CI | [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) |
| Tests | [`tests`](../tests) |
| Build utility | [`scripts/build.mjs`](../scripts/build.mjs) |
| Static checker | [`scripts/check.mjs`](../scripts/check.mjs) |
| Adblock experiments | [`experiments/adblock-rust/README.md`](../experiments/adblock-rust/README.md) |

### Executable extension versus standalone sources


## Architecture and repository structure

| File / directory | Purpose |
|---|---|
| `src/` | Panel, background, shared infrastructure and executable modules |
| `manifest.chrome.json`, `manifest.firefox.json` | Browser-specific manifests |
| `icons/` | Extension icons |
| `tests/` | Automated and regression tests |
| `scripts/` | Check and build utilities |
| External source repository | [Tampermonkey-Scripts / YouTube](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube) — standalone scripts are maintained there |
| `docs/` | Technical documentation |
| `.github/workflows/` | CI / packaging |

[Architecture guide](../docs/ARCHITECTURE.md)

### Development installation from source

Requirements: Node.js 20+, npm and a current Chrome or Firefox browser. Desktop Edge is an additional, not-yet-verified Chromium target.

```bash
git clone https://github.com/efem360/YouTube-Master-Hub.git
cd YouTube-Master-Hub
npm install
npm run check
npm test
npm run build:chrome
npm run build:firefox
```

### Chrome

1. Open `chrome://extensions`.
2. Enable Developer mode.
3. Choose Load unpacked and select `dist/chrome/`.

### Microsoft Edge (desktop, acceptance pending)

Use the same `dist/chrome/` package, enable Developer mode in `edge://extensions`, and choose Load unpacked; see [Microsoft’s sideloading guide](https://learn.microsoft.com/en-us/microsoft-edge/extensions/getting-started/extension-sideloading). The Chromium Manifest V3 service worker and current action, runtime, storage, tabs and declarativeNetRequest APIs are listed in [Microsoft’s supported APIs](https://learn.microsoft.com/en-us/microsoft-edge/extensions/developer-guide/api-support); the manifest has no `update_url` field. This is source compatibility evidence, not native Edge acceptance or Edge Add-ons publication.

### Firefox

1. Open `about:debugging#/runtime/this-firefox`.
2. Select Load Temporary Add-on.
3. Choose `dist/firefox/manifest.json`. Temporary installations may be removed on browser restart.

## Permissions and technical scope

Source manifests declare storage, clipboardRead, clipboardWrite and declarativeNetRequest. Content scripts match www.youtube.com and m.youtube.com. External service hosts are explicitly listed in the manifests. Review the [privacy policy](../PRIVACY.md) and [Firefox manifest](../manifest.firefox.json) together for declared data categories and actual processing scope.

## Testing and roadmap

<div align="center">
  <a href="./ACCEPTANCE.md"><img src="../docs/assets/browser-test-matrix.svg" alt="Browser verification matrix — package integrity, native browser behavior and live acceptance" width="900"></a>
</div>

Every published package is tied to its exact source and test evidence. We distinguish automated checks, native browser installation and feature behavior on actual YouTube pages, rather than treating a build or installation as a complete compatibility test.

| Verification layer | Scope | Evidence |
|---|---|---|
| **Automated regression** | Manifest validation, module behavior, state management, teardown and Chrome/Firefox builds | [Dev.30 CI — 518/518](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933716); [Dev.41 CI — 628/628](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52868380869) |
| **Chrome native lifecycle** | Previous packages, clean installation, manual development replacement, toolbar, preferences and keyboard | [Native Chrome acceptance](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933758) |
| **Firefox native lifecycle** | Temporary replacement, clean profile, settings and native UI restoration | [Acceptance notes](../docs/ACCEPTANCE.md) |
| **BrowserStack cloud compatibility** | Identified OS and browser, extension version and actual interactive feature checks | **Functional verification pending** |
| **Live YouTube acceptance** | Playback, account-dependent features, real service behavior and matched performance | [37 outstanding acceptance checks](https://github.com/efem360/YouTube-Master-Hub/issues/29) |

### Planned BrowserStack testing

[BrowserStack](https://www.browserstack.com/) provides real-browser environments for cross-browser compatibility testing. We keep its results separate from GitHub CI and local native browser tests.

[BrowserStack](https://www.browserstack.com/) open-source access and the read-only GitHub Actions account plan connection are verified. When functional cloud runs are complete, the tested version, environment and evidence will be reported separately.

| Planned check | What we want to verify |
|---|---|
| **Browser and installation** | The correct Manifest V3 package works in the selected Chrome/Firefox release |
| **Panel and keyboard** | Toolbar, Ctrl+Alt+Y, visible panel and native focus |
| **Module transitions** | A safe visible feature changes the page as expected and restores it when disabled |
| **Settings lifecycle** | Reload, saved preferences and SPA navigation in a suitable test environment |

BrowserStack open-source sponsorship is confirmed; full functional cloud verification remains pending. Results are reported separately from GitHub CI and local native browser tests.

### Engineering references

| Document | Contents |
|---|---|
| [Acceptance matrix](../docs/ACCEPTANCE.md) | Browser-by-browser evidence and remaining live checks |
| [Development](../docs/DEVELOPMENT.md) | Testing and development |
| [Roadmap](../docs/ROADMAP.md) | Open work and priorities |
| [Release](../docs/RELEASE.md) | Release gates |
| [Changelog](../CHANGELOG.md) | Version history |


## Purpose and design philosophy

YouTube Master Hub brings independent YouTube customization tools together in a shared browser extension rather than requiring users to install and manage separate scripts. Its goal is to give viewers control over playback, content selection, appearance and interactions while allowing developers to maintain each feature independently.

- **One control center:** Manage modules in a shared panel and enable only the features you need.
- **Personalization:** Adapt playback speed, comment layout, subscription filtering and legacy appearance to your preferences.
- **Transparency:** Executable code, historical sources, tests and outstanding work are kept separate.
- **Reversibility:** Module cleanup is an architectural goal; live acceptance is tracked separately.
- **Cross-browser design:** Separate Chrome and Firefox manifests share a JavaScript runtime.

The project does not provide a YouTube Premium subscription, claim to unlock paid features, or imply official affiliation with Google.

## Publication and distribution

| Channel | Information |
|---|---|
| Firefox Add-ons | **0.1.2 — public** · [Install from Mozilla](https://addons.mozilla.org/addon/youtube-master-hub/) · [Official XPI](https://addons.mozilla.org/firefox/downloads/file/5494609/youtube_master_hub-0.1.2.xpi) |
| GitHub | [Current source](https://github.com/efem360/YouTube-Master-Hub) |
| Source manifest version | 0.1.2 (local build) |
| Published development package | [0.1.2-dev.30 (GitHub prerelease)](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30) |
| Next development | [0.1.2-dev.41 PR #96](https://github.com/efem360/YouTube-Master-Hub/pull/96) — open; not a release |
| Firefox requirement | Firefox 140+ in source manifest |
| Chrome | Unpacked source installation; store publication not verified |
| Microsoft Edge (desktop) | Same Chromium package expected compatible; native acceptance pending; no Edge Add-ons publication claim |
| Android / Kiwi Browser (historical) | User-reported installation on 31 December 2026; versions and functionality unverified; [maintenance ended after January 2025](https://github.com/kiwibrowser/src.next). Not recommended for secure ongoing browsing; no general Android compatibility claim. |

The store release and GitHub development version may differ. Consult the store listing for its current version and compatibility.

[Main source ZIP](https://github.com/efem360/YouTube-Master-Hub/archive/refs/heads/main.zip) · See the [GPL-3.0 license](../LICENSE).


<a id="standalone-sources"></a>

## Standalone source locations

The YouTube Master Hub repository contains the WebExtension runtime and its development/verification files. Standalone Tampermonkey scripts are maintained outside this repository.

**Obtain standalone sources here:**

[efem360 / Tampermonkey-Scripts — YouTube](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube)

Each standalone script is maintained in its own project folder. When researching a Master Hub feature, locate the corresponding script there and independently review its version, metadata, permissions, network access, storage keys, and license notices.

### Runtime boundary

- Master Hub runtime code is under `src/`.
- Chrome and Firefox manifests explicitly list the scripts loaded by the extension.
- External Tampermonkey scripts are not remotely loaded or automatically executed by Master Hub.
- Presence in the source repository does not establish compatibility or safety.
- If a feature must be ported to WebExtension, implement it as a separate module under `src/modules/`; do not copy the raw UserScript into this repository.

This keeps the Master Hub repository focused on runtime code while maintaining a single location for standalone scripts.


[Advanced panel source history](MODULES.md#advanced-panel-source-history) · [Feature development workflow (TR)](DEVELOPMENT.tr.md#feature-workflow)
