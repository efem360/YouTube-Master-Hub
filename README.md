<div align="center">

<img src="./icons/panel-active-128.png" width="112" alt="YouTube Master Hub">

# ✦ efem360 YouTube Master Hub

[English](./README.md) · [Türkçe](./README.TR.md)

### YouTube Control Center · Playback · Content Filtering · Appearance

**Personalize your YouTube experience from one modular control panel.**

[![Development](https://img.shields.io/badge/Development-0.1.2--dev.31-E11D48?style=for-the-badge)](./CHANGELOG.md)
[![License](https://img.shields.io/badge/License-GPL--3.0--only-2563EB?style=for-the-badge)](./LICENSE)
[![Firefox Add-ons](https://img.shields.io/badge/Firefox%20Add--ons-0.1.2-FF7139?style=for-the-badge&logo=firefoxbrowser&logoColor=white)](https://addons.mozilla.org/addon/youtube-master-hub/)

[![Download](https://img.shields.io/badge/Download-0F766E?style=for-the-badge)](https://addons.mozilla.org/addon/youtube-master-hub/)
[![Installation](https://img.shields.io/badge/Installation-0F766E?style=for-the-badge)](#installation)
[![Documentation](https://img.shields.io/badge/Documentation-0F766E?style=for-the-badge)](#library)
[![Features](https://img.shields.io/badge/Features-0F766E?style=for-the-badge)](#modules)

[![Screenshots](https://img.shields.io/badge/Screenshots-1D4ED8?style=for-the-badge)](#screenshots)
[![Roadmap](https://img.shields.io/badge/Roadmap-1D4ED8?style=for-the-badge)](./docs/ROADMAP.md)
[![Changelog](https://img.shields.io/badge/Changelog-1D4ED8?style=for-the-badge)](./CHANGELOG.md)
[![Privacy Policy](https://img.shields.io/badge/Privacy%20Policy-1D4ED8?style=for-the-badge)](./PRIVACY.md)

[![FAQ](https://img.shields.io/badge/FAQ-6D28D9?style=for-the-badge)](#troubleshooting)
[![Report a Bug](https://img.shields.io/badge/Report%20a%20Bug-6D28D9?style=for-the-badge)](https://github.com/efem360/YouTube-Master-Hub/issues/new?title=%5BBug%5D%20&body=Browser%20and%20extension%20versions%0A%0AAffected%20module%20and%20page%0A%0ASteps%20to%20reproduce%0A%0AExpected%20result%0A%0AActual%20result%0A%0ARemove%20private%20data.%20Follow%20SECURITY.md%20for%20security%20reports.)
[![Feature Request](https://img.shields.io/badge/Feature%20Request-6D28D9?style=for-the-badge)](https://github.com/efem360/YouTube-Master-Hub/issues/new?title=%5BFeature%5D%20&body=What%20problem%20are%20you%20trying%20to%20solve%3F%0A%0ASuggested%20behavior%0A%0AExample%20use%20case%0A%0AAlternatives%20considered)
[![Languages](https://img.shields.io/badge/Languages-6D28D9?style=for-the-badge)](#languages)

**More control. A more personal YouTube.**

[**Get it for Firefox**](https://addons.mozilla.org/addon/youtube-master-hub/) · [Download source](https://github.com/efem360/YouTube-Master-Hub/archive/refs/heads/main.zip)

</div>

---

> [!IMPORTANT]
> **Firefox 0.1.2 is public.** [Mozilla store](https://addons.mozilla.org/addon/youtube-master-hub/) · [Official signed XPI 0.1.2](https://addons.mozilla.org/firefox/downloads/file/5494609/youtube_master_hub-0.1.2.xpi). [Mozilla's public API](https://addons.mozilla.org/api/v5/addons/addon/youtube-master-hub/) confirms version 0.1.2 and public file 5494609; the direct download was also verified. The [GitHub 0.1.2-dev.30 development prerelease](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30) is published; the earlier v0.1.2 evaluation package is unchanged. [Dev.31 development PR #96](https://github.com/efem360/YouTube-Master-Hub/pull/96) remains open and unpublished. This is not full live YouTube acceptance or a stable Chrome-store release.

[Current acceptance and regression status](docs/ACCEPTANCE.md): 518/518 automated tests, both builds, [actual Chrome installation/lifecycle](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933758) and actual Firefox 162 temporary replacement/fresh installation passed. #22–28 and #62–92 completed; [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) actual DeArrow cover issue and all 35 live #29 acceptance items remain open.

Local `0.1.2-dev.31` development candidate: [#95](https://github.com/efem360/YouTube-Master-Hub/issues/95) same-video replaced visible cover corrected in controlled tests; local integrated 521/521 and both builds passed; actual Firefox 162 temporary replacement/fresh installation passed; PR #96 hosted verification for this reconciled source remains pending. Actual cover issue #61 remains unresolved.

## Overview

![Chrome](https://img.shields.io/badge/Chrome-Extension-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)
![Firefox](https://img.shields.io/badge/Firefox-Extension-FF7139?style=for-the-badge&logo=firefoxbrowser&logoColor=white)
![Manifest](https://img.shields.io/badge/Manifest-V3-7C3AED?style=for-the-badge)
![JavaScript](https://img.shields.io/badge/JavaScript-ES-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Source](https://img.shields.io/badge/Source-Active%20Development-F59E0B?style=for-the-badge)

YouTube Master Hub is a modular Manifest V3 browser extension for Chrome and Firefox. It brings playback, subscriptions, content filtering, appearance and comment management into a single panel with independently controlled features.

## Contents

[Purpose](#purpose) · [Installation](#installation) · [Modules](#modules) · [Detailed module catalog](#catalog) · [Repository library](#library) · [Testing](#testing) · [Troubleshooting](#troubleshooting) · [License](./LICENSE)

<a id="purpose"></a>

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
| Next development | [0.1.2-dev.31 PR #96](https://github.com/efem360/YouTube-Master-Hub/pull/96) — open; not a release |
| Firefox requirement | Firefox 140+ in source manifest |
| Chrome | Unpacked source installation; store publication not verified |

The store release and GitHub development version may differ. Consult the store listing for its current version and compatibility.

<a id="modules"></a>

## Features and modules

| Category | Current scope |
|---|---|
| Playback | 0.5–5× speed, Shorts advancement, PiP control |
| Subscriptions | Channel scan, TXT export, highlighting and filtering; partial source parity |
| Appearance | Logo and favicon, rainbow theme, legacy interface settings, avatar and button controls |
| Comments and layout | Hide comments, comments beside video, six layout previews, compact recommendations |
| Content filters | Shorts, members-only videos, community posts, selected promotional surfaces |
| Anti-Translate | Title, description, chapter, thumbnail and audio options; live acceptance pending |
| External services | Return YouTube Dislike, SponsorBlock, DeArrow |
| Settings | Module management, local storage, cross-tab synchronization, backups |

Full feature inventory and individual acceptance status: [MODULES.md](./docs/MODULES.md).

> [!NOTE]
> Ad filtering is limited; comprehensive video-ad blocking is not claimed. Extraction of legacy Redux settings into independent modules is ongoing.

<a id="screenshots"></a>

## Screenshots

[![YouTube Master Hub panel showing playback, subscription, appearance and content controls in Turkish](https://addons.mozilla.org/user-media/previews/thumbs/476/476422.jpg?modified=1796919634)](https://addons.mozilla.org/addon/youtube-master-hub/)

[Panel preview on Firefox Add-ons](https://addons.mozilla.org/addon/youtube-master-hub/) · In the **Features** tab, select a category to expand its settings. Use the star to pin frequently used controls.

### Panel screenshots — dev.57 reference

Historical reference images captured from the 0.1.0-dev.57 source on a local Chromium test page; they are not claimed to match the current build exactly. Select an image to open it at full size.

<table>
<tbody>
<tr>
<td width="33%" valign="top">
<a href="./docs/screenshots/panel-overview.png"><img src="./docs/screenshots/panel-overview.png" width="290" alt="Features panel with the Playback category expanded"></a>
<p><strong>Features panel with the Playback category expanded</strong></p>
</td>
<td width="33%" valign="top">
<a href="./docs/screenshots/playback-module.png"><img src="./docs/screenshots/playback-module.png" width="290" alt="Pinned and enabled playback speed module"></a>
<p><strong>Pinned and enabled playback speed module</strong></p>
</td>
<td width="33%" valign="top">
<a href="./docs/screenshots/settings-and-backup.png"><img src="./docs/screenshots/settings-and-backup.png" width="290" alt="Other tab with the settings backup section expanded"></a>
<p><strong>Other tab with the settings backup section expanded</strong></p>
</td>
</tr>
</tbody>
</table>


<a id="installation"></a>

## Installation

### Firefox — store installation

Open the [Mozilla Add-ons listing](https://addons.mozilla.org/addon/youtube-master-hub/), choose Add to Firefox, review permissions and complete installation. Open YouTube and use the extension toolbar icon. Node.js is not required for store installation.

### Development installation from source

Requirements: Node.js 20+, npm and a current Chrome or Firefox browser.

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

### Firefox

1. Open `about:debugging#/runtime/this-firefox`.
2. Select Load Temporary Add-on.
3. Choose `dist/firefox/manifest.json`. Temporary installations may be removed on browser restart.

## Usage and updates

Open YouTube and use the toolbar icon or Ctrl+Alt+Y. Enable the modules you need. Subscription-dependent filters require valid local subscription data. Automatic Like creates a real account interaction when enabled. Before updating, back up settings, rebuild, reload the extension and refresh open YouTube tabs.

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

[Architecture guide](./docs/ARCHITECTURE.md)

## Privacy and user control

Settings are kept in browser-local extension storage. The project operates no analytics or data-collection server. Optional Return YouTube Dislike, SponsorBlock and DeArrow features may contact independent services. Contribution actions are user-initiated. Read the privacy policy for details and data scope.

[Privacy policy](./PRIVACY.md)

<a id="testing"></a>

## Testing and roadmap

<div align="center">
  <img src="./docs/assets/browser-test-matrix.svg" alt="Browser verification matrix — package integrity, native browser behavior and live acceptance" width="900">
</div>

Every published package is tied to its exact source and test evidence. We distinguish automated checks, native browser installation and feature behavior on actual YouTube pages, rather than treating a build or installation as a complete compatibility test.

| Verification layer | Scope | Evidence |
|---|---|---|
| **Automated regression** | Manifest validation, module behavior, state management, teardown and Chrome/Firefox builds | [Dev.30 CI — 518/518](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933716) |
| **Chrome native lifecycle** | Previous packages, clean installation, manual development replacement, toolbar, preferences and keyboard | [Native Chrome acceptance](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933758) |
| **Firefox native lifecycle** | Temporary replacement, clean profile, settings and native UI restoration | [Acceptance notes](./docs/ACCEPTANCE.md) |
| **BrowserStack cloud compatibility** | Identified OS and browser, extension version and actual interactive feature checks | **Functional verification pending** |
| **Live YouTube acceptance** | Playback, account-dependent features, real service behavior and matched performance | [35 open scenarios](https://github.com/efem360/YouTube-Master-Hub/issues/29) |

### Planned BrowserStack testing

[BrowserStack](https://www.browserstack.com/) provides real-browser environments for cross-browser compatibility testing. We keep its results separate from GitHub CI and local native browser tests.

We're excited to get started with [BrowserStack](https://www.browserstack.com/) as we expand real-browser compatibility testing for YouTube Master Hub. Access to its open-source testing program is still being arranged. Once our functional runs are complete, we'll share the tested version, environment and evidence.

| Planned check | What we want to verify |
|---|---|
| **Browser and installation** | The correct Manifest V3 package works in the selected Chrome/Firefox release |
| **Panel and keyboard** | Toolbar, Ctrl+Alt+Y, visible panel and native focus |
| **Module transitions** | A safe visible feature changes the page as expected and restores it when disabled |
| **Settings lifecycle** | Reload, saved preferences and SPA navigation in a suitable test environment |

BrowserStack functionality is not yet verified, and open-source program acceptance or sponsorship is not confirmed. BrowserStack results will be reported separately from GitHub CI and local native browser tests.

### Engineering references

| Document | Contents |
|---|---|
| [Acceptance matrix](./docs/ACCEPTANCE.md) | Browser-by-browser evidence and remaining live checks |
| [Development](./docs/DEVELOPMENT.md) | Testing and development |
| [Roadmap](./docs/ROADMAP.md) | Open work and priorities |
| [Release](./docs/RELEASE.md) | Release gates |
| [Changelog](./CHANGELOG.md) | Version history |
| [Source locations](./docs/SOURCES.md) | Where to find standalone scripts |
| [Feature workflow](./docs/FEATURE-WORKFLOW.tr.md) | Feature migration workflow (TR) |


<a id="catalog"></a>

## Detailed module and source code catalog

The catalog groups the 40 module files in the repository by function. File presence does not prove activation in the store release or live acceptance. In particular, disable-autoplay and hide-live-chat are not registered in the current manifest list.

### Playback

| Source file | Function |
|---|---|
| [`playback-speed.js`](./src/modules/playback-speed.js) | Adjust playback speed from 0.5× to 5×. |
| [`shorts-auto-skip.js`](./src/modules/shorts-auto-skip.js) | Advance Shorts near completion. |
| [`disable-picture-in-picture.js`](./src/modules/disable-picture-in-picture.js) | Block supported video/website PiP entry paths; manual browser controls may still open PiP. |
| [`disable-autoplay.js`](./src/modules/disable-autoplay.js) | Autoplay-related controls; verify registration before use. |
| [`auto-like-at-progress.js`](./src/modules/auto-like-at-progress.js) | Optional real like at a configured watch percentage. |

### Subscriptions

| Source file | Function |
|---|---|
| [`subscriptions-settings.js`](./src/modules/subscriptions-settings.js) | Scan rendered subscriptions, cancel and export TXT; full sync remains partial. |
| [`subscribed-channel-highlighter.js`](./src/modules/subscribed-channel-highlighter.js) | Highlight channels using validated local subscriptions. |
| [`subscriptions-only-feed.js`](./src/modules/subscriptions-only-feed.js) | Filter recommendations using local subscriptions; coverage is partial. |

### Filtering

| Source file | Function |
|---|---|
| [`blacklist-manager.js`](./src/modules/blacklist-manager.js) | Manage local blocklist and allowlist. |
| [`hide-members-only.js`](./src/modules/hide-members-only.js) | Hide detected members-only cards. |
| [`hide-shorts.js`](./src/modules/hide-shorts.js) | Hide Shorts cards and navigation entries. |
| [`hide-community-posts.js`](./src/modules/hide-community-posts.js) | Hide community post surfaces. |
| [`hide-feed-ads.js`](./src/modules/hide-feed-ads.js) | Hide selected promotions; limited ad filtering. |

### Layout

| Source file | Function |
|---|---|
| [`comments-side.js`](./src/modules/comments-side.js) | Arrange comments beside video; six layout previews. |
| [`compact-watch-layout.js`](./src/modules/compact-watch-layout.js) | Compact watch-page recommendations. |
| [`tabbed-watch-layout.js`](./src/modules/tabbed-watch-layout.js) | Organize watch content in tabs; conflicts with comments-side. |
| [`hide-comments.js`](./src/modules/hide-comments.js) | Hide comment area. |
| [`hide-live-chat.js`](./src/modules/hide-live-chat.js) | Live-chat controls; verify registration before use. |
| [`hide-masthead.js`](./src/modules/hide-masthead.js) | Hide/reveal the top header. |
| [`viewer-mode.js`](./src/modules/viewer-mode.js) | Hide selected creator entry points; not a security boundary. |

### Appearance

| Source file | Function |
|---|---|
| [`custom-wallpaper.js`](./src/modules/custom-wallpaper.js) | Store a custom wallpaper locally. |
| [`rainbow-theme.js`](./src/modules/rainbow-theme.js) | Apply rainbow page styling. |
| [`youtube-logo-style.js`](./src/modules/youtube-logo-style.js) | Select historical logos and favicon. |
| [`youtube-redux.js`](./src/modules/youtube-redux.js) | Legacy appearance settings; extraction ongoing. |
| [`legacy-upload-icon.js`](./src/modules/legacy-upload-icon.js) | Restore legacy Create icon. |
| [`legacy-comment-view.js`](./src/modules/legacy-comment-view.js) | Restore legacy comment styling. |
| [`square-comment-avatars.js`](./src/modules/square-comment-avatars.js) | Square comment avatars. |
| [`square-own-avatar.js`](./src/modules/square-own-avatar.js) | Square own account avatar. |
| [`square-search-avatars.js`](./src/modules/square-search-avatars.js) | Square search avatars. |
| [`square-subscriber-avatars.js`](./src/modules/square-subscriber-avatars.js) | Square subscribed-channel avatars. |
| [`hide-join-button.js`](./src/modules/hide-join-button.js) | Hide Join button. |
| [`hide-dislike-button.js`](./src/modules/hide-dislike-button.js) | Hide dislike button. |
| [`hide-download-button.js`](./src/modules/hide-download-button.js) | Hide Download action. |
| [`hide-voice-search.js`](./src/modules/hide-voice-search.js) | Hide voice-search button. |

### Localization

| Source file | Function |
|---|---|
| [`youtube-language.js`](./src/modules/youtube-language.js) | Change interface language preference. |
| [`youtube-region.js`](./src/modules/youtube-region.js) | Change region preference, not IP or account country. |
| [`anti-translate.js`](./src/modules/anti-translate.js) | Original title, description, chapters, thumbnail and audio options. |

### Services

| Source file | Function |
|---|---|
| [`return-dislike-display.js`](./src/modules/return-dislike-display.js) | Estimated dislike counts from external API. |
| [`sponsorblock.js`](./src/modules/sponsorblock.js) | Community segment lookup and optional contributions. |
| [`dearrow.js`](./src/modules/dearrow.js) | Community title and thumbnail alternatives. |

<a id="library"></a>

## Repository library — where to find everything

| What you need | File or directory |
|---|---|
| Feature status | [docs/MODULES.md](./docs/MODULES.md) |
| Architecture | [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) |
| Development and tests | [docs/DEVELOPMENT.md](./docs/DEVELOPMENT.md) |
| Roadmap | [docs/ROADMAP.md](./docs/ROADMAP.md) |
| Release gates | [docs/RELEASE.md](./docs/RELEASE.md) |
| Advanced panel audit | [docs/ADVANCED-PANEL-AUDIT.md](./docs/ADVANCED-PANEL-AUDIT.md) |
| Licensing | [docs/LICENSING.md](./docs/LICENSING.md) |
| Unresolved sources | [docs/UNRESOLVED-SOURCES.md](./docs/UNRESOLVED-SOURCES.md) |
| Source locations | [docs/SOURCES.md](./docs/SOURCES.md) |
| Standalone scripts | [Tampermonkey-Scripts / YouTube](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube) |
| Source lookup guide | [docs/SOURCES.md](./docs/SOURCES.md) |
| Privacy | [PRIVACY.md](./PRIVACY.md) |
| Version history | [CHANGELOG.md](./CHANGELOG.md) |
| Panel UI | [`src/content/panel.js`](./src/content/panel.js) |
| Content startup | [`src/content/entry.js`](./src/content/entry.js) |
| Background | [`src/background.js`](./src/background.js) |
| Module lifecycle | [`src/shared/module-manager.js`](./src/shared/module-manager.js) |
| Storage | [`src/shared/storage.js`](./src/shared/storage.js) |
| Shared DOM observer | [`src/shared/dom-mutation-bus.js`](./src/shared/dom-mutation-bus.js) |
| Runtime adapter | [`src/shared/runtime.js`](./src/shared/runtime.js) |
| Service identity | [`src/shared/service-identity.js`](./src/shared/service-identity.js) |
| Membership detection | [`src/shared/membership.js`](./src/shared/membership.js) |
| Page response filtering | [`src/page/youtube-ad-response-filter.js`](./src/page/youtube-ad-response-filter.js) |
| Vendor assets | [`src/vendor/youtube-redux`](./src/vendor/youtube-redux) |
| Standalone UserScript sources | [Tampermonkey-Scripts / YouTube](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube) |
| Third-party notices | [`THIRD-PARTY-NOTICES.md`](./THIRD-PARTY-NOTICES.md) |
| Security | [`SECURITY.md`](./SECURITY.md) |
| Contribution | [`CONTRIBUTING.md`](./CONTRIBUTING.md) |
| CI | [`.github/workflows/ci.yml`](./.github/workflows/ci.yml) |
| Tests | [`tests`](./tests) |
| Build utility | [`scripts/build.mjs`](./scripts/build.mjs) |
| Static checker | [`scripts/check.mjs`](./scripts/check.mjs) |
| Adblock experiments | [`experiments/adblock-rust/README.md`](./experiments/adblock-rust/README.md) |

### Executable extension versus standalone sources

This repository contains the runtime code for YouTube Master Hub and its development/verification files. Standalone Tampermonkey scripts are maintained separately and are not loaded by this extension. To locate or inspect original standalone scripts, use the [Tampermonkey-Scripts / YouTube repository](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube). See [Source locations](./docs/SOURCES.md). The `experiments/` directory contains prototypes, not production feature guarantees.

<a id="troubleshooting"></a>

## Troubleshooting and frequently asked questions

| Problem | Suggested action |
|---|---|
| Panel does not open | Check that the extension is enabled, refresh YouTube, then use the toolbar icon or Ctrl+Alt+Y. |
| Error after updating | Refresh open YouTube tabs; old content-script contexts may be invalidated. |
| Subscription filter cannot be enabled | Enable Subscription Settings and create a valid non-empty local list. |
| Comment layouts conflict | Do not use tabbed watch layout and comments-side together. |
| Ads still appear | Filtering is limited; not all ads are blocked. |
| Temporary Firefox install disappeared | Use the store installation or reload the temporary package. |
| Moving settings | Use panel backup options and review new settings after importing older backups. |

## Permissions and technical scope

Source manifests declare storage, clipboardRead, clipboardWrite and declarativeNetRequest. Content scripts match www.youtube.com and m.youtube.com. External service hosts are explicitly listed in the manifests. Review the [privacy policy](./PRIVACY.md) and [Firefox manifest](./manifest.firefox.json) together for declared data categories and actual processing scope.

<a id="languages"></a>

## Languages

[English README](./README.md) · [Türkçe README](./README.TR.md)

These links switch the guide language. Look for the `.tr.md` suffix in the library for Turkish documentation.

## Support and contributions

[Code of conduct](./CODE_OF_CONDUCT.md#english) · [Contributing](./CONTRIBUTING.md) · [Security](./SECURITY.md)

When reporting a bug, include browser and extension versions, the affected module, reproduction steps and any console errors with personal information removed.

[Report an issue / suggest a feature](https://github.com/efem360/YouTube-Master-Hub/issues)

### Acknowledgements and testing ecosystem

Thank you to everyone who contributes ideas, reports defects and helps make YouTube Master Hub better.

| Support and contribution | Status |
|---|---|
| **[BrowserStack](https://www.browserstack.com/)** | Planned real-browser testing platform. We appreciate the guidance during our open-source program enquiry and are excited to get started. Access and functional verification are not yet complete. |

## License and developer

**Copyright © 2026 Kemal Kalender (efem360)**

Original project code: [GNU General Public License v3.0 — GPL-3.0-only](./LICENSE).

Third-party material retains its respective license and copyright notices, and previously granted rights remain intact. Outstanding source provenance and artwork rights are documented separately. No official affiliation with YouTube or Google is claimed.

[License scope](./docs/LICENSING.md) · [Third-party notices](./THIRD-PARTY-NOTICES.md) · [Provenance review](./docs/UNRESOLVED-SOURCES.md)

---

<div align="center">

**Developer & Maintainer — [Kemal Kalender · efem360](https://github.com/efem360)**

[GitHub](https://github.com/efem360) · [YouTube Master Hub](https://github.com/efem360/YouTube-Master-Hub)

</div>
