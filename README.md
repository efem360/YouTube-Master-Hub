<div align="center">

<a href="#purpose"><img src="./docs/assets/readme/hero.en.svg" width="1040" alt="YouTube Master Hub — Make YouTube fit the way you watch. Conceptual control illustration."></a>

# YouTube Master Hub

[![English](./docs/assets/readme/lang-en.svg)](./README.md) [![Türkçe](./docs/assets/readme/lang-tr.svg)](./README.TR.md)

### Take your YouTube experience to the next level.

**Playback · Appearance · Subscriptions · Content filters**

[![Firefox 0.1.2 — available](https://img.shields.io/badge/Firefox-0.1.2%20Available-FF7139?style=for-the-badge&logo=firefoxbrowser&logoColor=white)](https://addons.mozilla.org/addon/youtube-master-hub/)
[![Edge 0.1.2](./docs/assets/readme/edge-store.svg)](https://microsoftedge.microsoft.com/addons/detail/hbjpapdoflfmkmicdbgepaijghnkeoap)
[![Opera 0.1.2 — in review](https://img.shields.io/badge/Opera-0.1.2%20In%20review-FF1B2D?style=for-the-badge&logo=opera&logoColor=white)](#installation)
[![Chrome Dev.30 — GitHub prerelease](https://img.shields.io/badge/Chrome-Dev.30%20GitHub-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30)
[![GPL-3.0](https://img.shields.io/badge/License-GPL--3.0--only-7C3AED?style=for-the-badge&logo=gnu&logoColor=white)](./LICENSE)

[![Browser stores](./docs/assets/readme/nav-stores.en.svg)](#installation) [![Chrome developer package](./docs/assets/readme/nav-chrome.en.svg)](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30) [![Features](./docs/assets/readme/nav-features.en.svg)](#modules) [![Help](./docs/assets/readme/nav-help.en.svg)](#troubleshooting)

[![Installation](./docs/assets/readme/nav-installation.en.svg)](#installation) [![Screenshots](./docs/assets/readme/nav-screenshots.en.svg)](#screenshots) [![Privacy](./docs/assets/readme/nav-privacy.en.svg)](./PRIVACY.md) [![Developer library](./docs/assets/readme/nav-library.en.svg)](#library)


[![Report a bug](./docs/assets/readme/nav-bug.en.svg)](https://github.com/efem360/YouTube-Master-Hub/issues/new?title=%5BBug%5D%20&body=Browser%20and%20extension%20versions%0A%0AAffected%20module%20and%20page%0A%0ASteps%20to%20reproduce%0A%0AExpected%20result%0A%0AActual%20result%0A%0ARemove%20private%20data.%20Follow%20SECURITY.md%20for%20security%20reports.) [![Request a feature](./docs/assets/readme/nav-feature.en.svg)](https://github.com/efem360/YouTube-Master-Hub/issues/new?title=%5BFeature%5D%20&body=What%20problem%20are%20you%20trying%20to%20solve%3F%0A%0ASuggested%20behavior%0A%0AExample%20use%20case%0A%0AAlternatives%20considered) [![Star the project](./docs/assets/readme/nav-star.en.svg)](https://github.com/efem360/YouTube-Master-Hub)

</div>

---

<a id="purpose"></a>

## Take your YouTube experience to the next level.

Personalize how you watch videos, find the content you enjoy more easily and manage your everyday viewing preferences from one smart dashboard. YouTube Master Hub brings playback, appearance, subscription, content filtering and community tools into one open-source browser extension.

### What can you do with YouTube Master Hub?

- ▶️ **Playback control:** Set video speed from 0.5–5×; manage Shorts progression and supported picture-in-picture blocking according to your preferences.
- 🎨 **Appearance and layout:** Personalize the YouTube logo, themes, background and interface buttons; hide comments or display them beside the video.
- 📺 **Subscriptions and discovery:** Highlight subscribed channels, export your visible subscription list and filter supported recommendations using your local channel list.
- 🔎 **Content filters:** Filter Shorts, community posts and selected content types; manage channel and commenter blocklists and allowlists.
- 🌐 **Language and original content:** Set your interface language and region preferences; access supported original title, description, thumbnail and audio options.
- 🧩 **Community tools:** Use optional estimated dislike counts from Return YouTube Dislike, video segments from SponsorBlock, and alternative titles and thumbnails from DeArrow. Availability may depend on YouTube and the data provided by independent services.

### Why YouTube Master Hub?

- Selectable modules in one panel: enable what you need and disable the rest.
- Pin favorites, store your settings locally and back them up.
- Clean, user-friendly interface and multilingual experience.
- Easy access to advanced viewing controls.
- Privacy-first open-source design without a developer-operated tracking or usage-analytics system.

Optional community services communicate only when the relevant modules are enabled; contributions and votes are initiated by you.

Whether you watch videos every day, create content or conduct research, YouTube Master Hub helps you shape your viewing experience around your own preferences.

**Watch more freely. Discover more easily. Stay in control.**

<a id="installation"></a>

## 🚀 Get started

| Browser | Installation and release status |
|---|---|
| 🦊 **Firefox 140+** | [Install from the store](https://addons.mozilla.org/addon/youtube-master-hub/) · 0.1.2 available |
| <a id="edge-review"></a> **Microsoft Edge** | [Install from the store](https://microsoftedge.microsoft.com/addons/detail/hbjpapdoflfmkmicdbgepaijghnkeoap) · 0.1.2 available; native Edge acceptance remains pending. |
| <a id="opera-review"></a> **Opera** | 0.1.2 in review; installation link will be added after store approval. |
| **Chrome** | [GitHub Dev.30 development prerelease](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30) · Store publication not verified. |

All three stores are distribution channels for the same project. Review status reflects the current store state; install links are not shown for unpublished packages. [Official signed Firefox XPI](https://addons.mozilla.org/firefox/downloads/file/5494609/youtube_master_hub-0.1.2.xpi).

**🌐 Chrome — GitHub development prerelease**\
Download the [**Dev.30 development package**](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30). Extract the Chrome ZIP, open `chrome://extensions`, enable Developer mode and choose Load unpacked with the folder containing the manifest.\
Chrome store publication is not verified; this is a GitHub development prerelease.

**Microsoft Edge (desktop)** — the same Chromium package is expected to work. Extract the Chrome ZIP, open `edge://extensions`, enable Developer mode and select Load unpacked. [Microsoft installation guide](https://learn.microsoft.com/en-us/microsoft-edge/extensions/getting-started/extension-sideloading). The [Edge Add-ons 0.1.2 release](https://microsoftedge.microsoft.com/addons/detail/hbjpapdoflfmkmicdbgepaijghnkeoap) is published; native Edge acceptance is pending.

**Android / Kiwi Browser (historical, experimental)** — a user reported installing the extension on Kiwi on 31 December 2026; the browser/package versions and functionality are not independently verified. [Kiwi has ended maintenance](https://github.com/kiwibrowser/src.next) after January 2025, so we do not recommend it for ongoing secure browsing. This is not a general Android, Chrome Android or Edge Android compatibility claim.

<table>
<tr><td align="center" width="33%"><a href="./docs/SOURCE-CATALOG.md#library"><img src="./docs/assets/readme/controls.svg" width="32" height="32" alt="Developer library"></a><br><strong>One panel</strong><br>Enable only what you need.</td><td align="center" width="33%"><a href="./docs/SOURCE-CATALOG.md#category-playback"><img src="./docs/assets/readme/playback.svg" width="32" height="32" alt="Playback"></a><br><strong>Quick access</strong><br>Pin your favorite tools.</td><td align="center" width="33%"><a href="./docs/SOURCE-CATALOG.md#category-appearance"><img src="./docs/assets/readme/appearance.svg" width="32" height="32" alt="Appearance"></a><br><strong>Your settings</strong><br>Keep local backups.</td></tr>
</table>

1. Open YouTube and select the extension toolbar icon, or press **Ctrl+Alt+Y**.
2. Open a category in **Features** and enable the modules you want.
3. Star your frequently used modules and back up your settings from **Other**.

[Build from source and temporary Firefox installation](./docs/SOURCE-CATALOG.md#development-installation-from-source) · [Updates and troubleshooting](#troubleshooting)

<div align="center">

<a href="#screenshots"><img src="./docs/assets/youtube-master-hub-controlled-demo.gif" width="760" alt="YouTube Master Hub extension demonstration, controlled local test page"></a>

</div>

**15-second silent demonstration.** Recorded with the signed Firefox 0.1.2 add-on on a controlled, synthetic local test page, not live YouTube. This illustrates the interface; it is not full functional acceptance.

<a id="modules"></a>

## 🎨 Make it your own

<table>
<tr><td width="50%" valign="top"><a href="./docs/SOURCE-CATALOG.md#category-playback"><img src="./docs/assets/readme/playback.svg" width="48" height="48" alt="Playback"></a>
<h3>01 · Playback</h3><p>Adjust speed from 0.5× to 5×. Control Shorts advancement and supported picture-in-picture entry points.</p></td><td width="50%" valign="top"><a href="./docs/SOURCE-CATALOG.md#category-appearance"><img src="./docs/assets/readme/appearance.svg" width="48" height="48" alt="Appearance"></a>
<h3>02 · Appearance</h3><p>Choose classic YouTube logos, favicons, rainbow styling, custom wallpaper, avatars and button appearance.</p></td></tr>
<tr><td valign="top"><a href="./docs/SOURCE-CATALOG.md#category-subscriptions"><img src="./docs/assets/readme/subscriptions.svg" width="48" height="48" alt="Subscriptions"></a>
<h3>03 · Subscriptions</h3><p>Highlight channels, scan visible subscriptions and export TXT. Filter recommendations using your valid local list; coverage is partial.</p></td><td valign="top"><a href="./docs/SOURCE-CATALOG.md#category-filtering"><img src="./docs/assets/readme/filters.svg" width="48" height="48" alt="Content filters"></a>
<h3>04 · Content filters</h3><p>Hide Shorts, members-only content, community posts and selected promotions. Manage your local channel blocklist and allowlist.</p></td></tr>
<tr><td valign="top"><a href="./docs/SOURCE-CATALOG.md#category-layout"><img src="./docs/assets/readme/layout.svg" width="48" height="48" alt="Layout"></a>
<h3>05 · Comments and layout</h3><p>Hide comments or place them beside the video, with six layout previews and compact recommendations.</p></td><td valign="top"><a href="./docs/SOURCE-CATALOG.md#category-localization"><img src="./docs/assets/readme/language.svg" width="48" height="48" alt="Localization"></a>
<h3>06 · Language and original content</h3><p>Change interface language and region preference. Anti-Translate offers supported title, description, chapter, thumbnail and audio options; live acceptance continues.</p></td></tr>
<tr><td valign="top"><a href="./docs/SOURCE-CATALOG.md#category-services"><img src="./docs/assets/readme/community.svg" width="48" height="48" alt="Community services"></a>
<h3>07 · Community services</h3><p>Optional estimated Return YouTube Dislike counts, SponsorBlock segments and DeArrow alternative titles and thumbnails.</p></td><td valign="top"><a href="./docs/SOURCE-CATALOG.md#library"><img src="./docs/assets/readme/controls.svg" width="48" height="48" alt="Developer library"></a>
<h3>08 · Your controls</h3><p>Switch modules on or off individually, synchronize settings across tabs and keep local settings backups.</p></td></tr>
</table>

**Comment author names (Dev.41 source candidate, off by default).** Enable **Yorumlarda Kanal Adlarını Göster** under Appearance to show public channel names on supported YouTube comments and replies. The module reads public metadata from the author’s same-origin YouTube channel page without sending credentials; it does not infer a legal name. If the lookup fails, the handle stays visible. Switching the module off restores handles.

**Note:** We do not claim comprehensive ad blocking or free access to paid YouTube Premium features. Automatic Like creates a real account interaction when enabled. Subscription-dependent filters require a valid, non-empty local list.

[All features and verification status](./docs/MODULES.md) · [Detailed source catalog](./docs/SOURCE-CATALOG.md)

<a id="screenshots"></a>

## Screenshots

[![YouTube Master Hub panel showing playback, subscription, appearance and content controls in Turkish](https://addons.mozilla.org/user-media/previews/thumbs/476/476422.jpg?modified=1796919634)](https://addons.mozilla.org/addon/youtube-master-hub/)

[Panel preview on Firefox Add-ons](https://addons.mozilla.org/addon/youtube-master-hub/) · In the **Features** tab, select a category to expand its settings. Use the star to pin frequently used controls.

### Current promotional previews

These feature previews use the extension's established interface and illustrate its controls, not a new store release. Click any image to enlarge it.

<div align="center">
  <a href="#modules"><img src="./docs/assets/Large-Promotional-1400x560.png" width="760" alt="YouTube Master Hub promotional overview"></a>
</div>

<table><tr><td align="center" width="50%"><a href="./docs/SOURCE-CATALOG.md#category-playback"><img src="./docs/screenshots/05-Playback-Detail.png" width="400" alt="Playback control feature preview"></a><p><strong>Playback controls</strong></p></td><td align="center" width="50%"><a href="./docs/SOURCE-CATALOG.md#library"><img src="./docs/screenshots/06-Settings-Detail.png" width="400" alt="Settings and backup feature preview"></a><p><strong>Personal settings</strong></p></td></tr></table>

[Compact promotional artwork](./docs/assets/Small-Promotional-440x280.png)

<details>
<summary><strong>Panel screenshots — dev.57 reference</strong></summary>

Historical reference images captured from the 0.1.0-dev.57 source on a local Chromium test page; they are not claimed to match the current build exactly. Select an image to open it at full size.

<div align="center">
  <a href="./docs/screenshots/panel-overview.png"><img src="./docs/screenshots/panel-overview.png" width="420" alt="Panel overview — Features and playback controls"></a>
  <p><strong>Panel overview — Features and playback controls</strong></p>
</div>

<table>
<tr>
<td width="50%" valign="top" align="center"><a href="./docs/screenshots/playback-module.png"><img src="./docs/screenshots/playback-module.png" width="340" alt="Playback speed — pinned module"></a><p><strong>Playback speed — pinned module</strong></p></td>
<td width="50%" valign="top" align="center"><a href="./docs/screenshots/settings-and-backup.png"><img src="./docs/screenshots/settings-and-backup.png" width="340" alt="Settings and backup — Other tab"></a><p><strong>Settings and backup — Other tab</strong></p></td>
</tr>
</table>

*Select a screenshot to open the original, full-resolution image.*

</details>

## Privacy and user control

Settings are kept in browser-local extension storage. The project operates no analytics or data-collection server. Optional Return YouTube Dislike, SponsorBlock and DeArrow features may contact independent services. Contribution actions are user-initiated. Read the privacy policy for details and data scope.

[Privacy policy](./PRIVACY.md)

[Permissions and technical scope](./docs/SOURCE-CATALOG.md#permissions-and-technical-scope) · [Firefox manifest](./manifest.firefox.json)

<a id="testing"></a>

## 🛡️ Reliability and development

<div align="center">
  <a href="./docs/ACCEPTANCE.md"><img src="./docs/assets/browser-test-matrix.svg" alt="Browser verification matrix: package, native browser and live acceptance" width="900"></a>
</div>

| Release | Status |
|---|---|
| Firefox **0.1.2** | [Public Mozilla store](https://addons.mozilla.org/addon/youtube-master-hub/) · [Official record](https://addons.mozilla.org/api/v5/addons/addon/youtube-master-hub/) |
| GitHub **0.1.2-dev.30** | [Development prerelease](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30) · [518 automated tests](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933716) and [native Chrome installation](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933758) passed; actual temporary Firefox installation also passed. |
| Previous development **0.1.2-dev.31** | [Development PR #96](https://github.com/efem360/YouTube-Master-Hub/pull/96), not released; [521 automated tests and both builds](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52635376093) passed; actual Firefox 162 temporary replacement and fresh installation also passed. |
| Previous development **0.1.2-dev.32** | [PR #96](https://github.com/efem360/YouTube-Master-Hub/pull/96), not released; 528/528 local tests and both builds passed. [Scoped response-reader regression #103](https://github.com/efem360/YouTube-Master-Hub/issues/103) passed controlled native browser checks; [hosted CI passed](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52640302137); actual installation is separate. |
| Previous development **0.1.2-dev.33** | [PR #96](https://github.com/efem360/YouTube-Master-Hub/pull/96), not released; 531/531 local tests and both builds passed. [Ranked community suggestion regression #104](https://github.com/efem360/YouTube-Master-Hub/issues/104) passed controlled native browser tests; [hosted CI passed](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52641758800); actual installation is separate. |
| Previous development **0.1.2-dev.34** | [PR #96](https://github.com/efem360/YouTube-Master-Hub/pull/96), not released; 535/535 local tests and both builds passed. [Contribution acknowledgement #105](https://github.com/efem360/YouTube-Master-Hub/issues/105) passed controlled native browser tests; skip behavior unchanged, [hosted CI passed](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52643454068); actual installation separate. |
| Current source candidate **0.1.2-dev.41** | [PR #96](https://github.com/efem360/YouTube-Master-Hub/pull/96), not released; 633/633 automated tests and both builds passed locally; [prior 632-test development CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52876646999) passed before the latest Shorts root correction. [Watch-only resize #113](https://github.com/efem360/YouTube-Master-Hub/issues/113), [toolbar state #114](https://github.com/efem360/YouTube-Master-Hub/issues/114) and [optional comment names #109](https://github.com/efem360/YouTube-Master-Hub/pull/109) controlled tests passed; Live acceptance remains a separate gate. |

**Actual YouTube check:** Dev.31 Firefox 162.0.2 switched the same visible DeArrow cover between community and original pixels on four physical clicks in signed-out search. A separate run confirmed the exact original native image after disabling, with all module markers and controls removed. Chrome and other surfaces remain open. [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) and [35 live acceptance items](https://github.com/efem360/YouTube-Master-Hub/issues/29) therefore remain open. No playback, votes, contributions or account actions were performed. In the same development build, the classic logo and voice-search button were switched and restored in signed-out Firefox at desktop and narrow widths.

### <a href="https://www.browserstack.com/"><img src="https://avatars.githubusercontent.com/u/1119453?s=40&amp;v=4" alt="BrowserStack" width="19" height="19"></a> BrowserStack testing

BrowserStack sponsors access for this open-source project.

Open-source access to BrowserStack Live, Automate and Percy is confirmed. The read-only account plan connection through GitHub Actions was verified. Full BrowserStack Chrome and Firefox functional verification, including panel and keyboard behavior, module transitions, settings persistence and navigation, remains a separate next step. Results are reported separately from local native and GitHub CI tests.

[Acceptance matrix](./docs/ACCEPTANCE.md) · [Roadmap](./docs/ROADMAP.md) · [Version history](./CHANGELOG.md)

<a id="catalog"></a>
<a id="library"></a>

## 📚 Guides and developer library

**Technology stack:** **JavaScript** powers the extension; HTML/CSS are used in its embedded interface templates. Rust and Python are used in isolated experiments and test tooling, not the browser runtime.

<sub>GitHub language snapshot: JavaScript 98.96% · Rust 0.60% · Python 0.42% · HTML 0.02%. Embedded CSS is not a standalone detected language.</sub>

| For users | For developers |
|---|---|
| [Features and modules](./docs/MODULES.md) | [Detailed source code catalog and project library](./docs/SOURCE-CATALOG.md) |
| [Privacy and permissions](./PRIVACY.md) | [Architecture](./docs/ARCHITECTURE.md) · [Development and tests](./docs/DEVELOPMENT.md) |
| [Version history](./CHANGELOG.md) | [Release process](./docs/RELEASE.md) · [Source locations](./docs/SOURCE-CATALOG.md#library) |
| [Report a bug or request a feature](https://github.com/efem360/YouTube-Master-Hub/issues) | [Contributing](./CONTRIBUTING.md) · [Security](./SECURITY.md) · [License scope](./docs/LICENSING.md) |

Source descriptions, technical installation details and repository directories are preserved in the [source catalog](./docs/SOURCE-CATALOG.md). Standalone Tampermonkey scripts are maintained separately in the [YouTube source repository](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube).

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

Before updating a development package, back up your settings, rebuild if needed, reload the extension and refresh open YouTube tabs.

<a id="languages"></a>

## Languages

[English README](./README.md) · [Türkçe README](./README.TR.md)

These links switch the guide language. Look for the `.tr.md` suffix in the library for Turkish documentation.

## Support and contributions

[Support and contact](./SUPPORT.md#english)

[Code of conduct](./CODE_OF_CONDUCT.md#english) · [Contributing](./CONTRIBUTING.md) · [Security](./SECURITY.md)

When reporting a bug, include browser and extension versions, the affected module, reproduction steps and any console errors with personal information removed.

[Report a bug](https://github.com/efem360/YouTube-Master-Hub/issues/new?title=%5BBug%5D%20&body=Browser%20and%20extension%20versions%0A%0AAffected%20module%20and%20page%0A%0ASteps%20to%20reproduce%0A%0AExpected%20result%0A%0AActual%20result%0A%0ARemove%20private%20data.%20Follow%20SECURITY.md%20for%20security%20reports.) · [Request a feature](https://github.com/efem360/YouTube-Master-Hub/issues/new?title=%5BFeature%5D%20&body=What%20problem%20are%20you%20trying%20to%20solve%3F%0A%0ASuggested%20behavior%0A%0AExample%20use%20case%0A%0AAlternatives%20considered) · [All issues](https://github.com/efem360/YouTube-Master-Hub/issues)

### Acknowledgements and testing ecosystem

Thank you to everyone who contributes ideas, reports defects and helps make YouTube Master Hub better.

| Support and contribution | Status |
|---|---|
| <a href="https://www.browserstack.com/"><img src="https://avatars.githubusercontent.com/u/1119453?s=40&amp;v=4" alt="" width="19" height="19"> <strong>BrowserStack</strong></a> | [Open-source access and account connection verified.](#testing) Full functional cloud verification remains pending. |

## License and developer

**Copyright © 2026 Kemal Kalender (efem360)**

Original project code: [GNU General Public License v3.0 — GPL-3.0-only](./LICENSE).

Third-party material retains its respective license and copyright notices, and previously granted rights remain intact. Trademark, logo and artwork rights are distinct from software licensing. No official affiliation with YouTube or Google is claimed.

[License scope](./docs/LICENSING.md) · [Third-party notices](./THIRD-PARTY-NOTICES.md)

---

<div align="center">

**Developer & Maintainer — [Kemal Kalender · efem360](https://github.com/efem360)**

[Official portfolio](https://efem360.github.io/) · [GitHub](https://github.com/efem360)

</div>
