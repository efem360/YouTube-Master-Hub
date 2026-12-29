<div align="center">

<img src="./icons/panel-active-128.png" width="112" alt="YouTube Master Hub">

# ✦ efem360 YouTube Master Hub

[English](./README.md) · [Türkçe](./README.TR.md)

### Make YouTube fit the way you watch.

**Playback · Appearance · Subscriptions · Content filters**

[![Firefox 0.1.2](https://img.shields.io/badge/Firefox-0.1.2-FF7139?style=for-the-badge&logo=firefoxbrowser&logoColor=white)](https://addons.mozilla.org/addon/youtube-master-hub/)
[![GPL-3.0](https://img.shields.io/badge/License-GPL--3.0--only-2563EB?style=for-the-badge)](./LICENSE)

[**🦊 Add to Firefox**](https://addons.mozilla.org/addon/youtube-master-hub/) · [**Download for Chrome**](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30) · [**Features**](#modules) · [**Help**](#troubleshooting)

[Installation](#installation) · [Screenshots](#screenshots) · [Privacy](./PRIVACY.md) · [Developer library](#library)

</div>

---

<a id="purpose"></a>

## One panel, your YouTube experience

YouTube Master Hub brings multiple customization tools into one free, open-source browser extension. Enable only the modules you want, switch off the rest, and pin your favorites. No need to install separate scripts.

<a id="installation"></a>

## 🚀 Get started

| 🦊 Firefox | 🌐 Chrome |
|---|---|
| [**Install Firefox 0.1.2 from Mozilla**](https://addons.mozilla.org/addon/youtube-master-hub/) and review its permissions. No Node.js required. | Download the [**Dev.30 development package**](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30). Extract the Chrome ZIP, open `chrome://extensions`, enable Developer mode and choose Load unpacked with the folder containing the manifest. |
| [Official signed XPI](https://addons.mozilla.org/firefox/downloads/file/5494609/youtube_master_hub-0.1.2.xpi) · Firefox 140+ | Chrome store publication is not verified; this is a GitHub development prerelease. |

1. Open YouTube and select the extension toolbar icon, or press **Ctrl+Alt+Y**.
2. Open a category in **Features** and enable the modules you want.
3. Star your frequently used modules and back up your settings from **Other**.

[Build from source and temporary Firefox installation](./docs/SOURCE-CATALOG.md#development-installation-from-source) · [Updates and troubleshooting](#troubleshooting)

<a id="modules"></a>

## 🎨 Make it your own

<table>
<tr><td width="50%" valign="top"><h3>🎬 Playback</h3><p>Adjust speed from 0.5× to 5×. Control Shorts advancement and supported picture-in-picture entry points.</p></td><td width="50%" valign="top"><h3>🖌️ Appearance</h3><p>Choose classic YouTube logos, favicons, rainbow styling, custom wallpaper, avatars and button appearance.</p></td></tr>
<tr><td valign="top"><h3>📺 Subscriptions</h3><p>Highlight channels, scan visible subscriptions and export TXT. Filter recommendations using your valid local list; coverage is partial.</p></td><td valign="top"><h3>🚦 Content filters</h3><p>Hide Shorts, members-only content, community posts and selected promotions. Manage your local channel blocklist and allowlist.</p></td></tr>
<tr><td valign="top"><h3>💬 Comments and layout</h3><p>Hide comments or place them beside the video, with six layout previews and compact recommendations.</p></td><td valign="top"><h3>🌍 Language and original content</h3><p>Change interface language and region preference. Anti-Translate offers supported title, description, chapter, thumbnail and audio options; live acceptance continues.</p></td></tr>
<tr><td valign="top"><h3>🤝 Community services</h3><p>Optional estimated Return YouTube Dislike counts, SponsorBlock segments and DeArrow alternative titles and thumbnails.</p></td><td valign="top"><h3>⚙️ Your controls</h3><p>Switch modules on or off individually, synchronize settings across tabs and keep local settings backups.</p></td></tr>
</table>

**Note:** We do not claim comprehensive ad blocking or free access to paid YouTube Premium features. Automatic Like creates a real account interaction when enabled. Subscription-dependent filters require a valid, non-empty local list.

[All features and verification status](./docs/MODULES.md) · [Detailed source catalog](./docs/SOURCE-CATALOG.md)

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

## Privacy and user control

Settings are kept in browser-local extension storage. The project operates no analytics or data-collection server. Optional Return YouTube Dislike, SponsorBlock and DeArrow features may contact independent services. Contribution actions are user-initiated. Read the privacy policy for details and data scope.

[Privacy policy](./PRIVACY.md)

[Permissions and technical scope](./docs/SOURCE-CATALOG.md#permissions-and-technical-scope) · [Firefox manifest](./manifest.firefox.json)

<a id="testing"></a>

## 🛡️ Reliability and development

<div align="center">
  <img src="./docs/assets/browser-test-matrix.svg" alt="Browser verification matrix: package, native browser and live acceptance" width="900">
</div>

| Release | Status |
|---|---|
| Firefox **0.1.2** | [Public Mozilla store](https://addons.mozilla.org/addon/youtube-master-hub/) · [Official record](https://addons.mozilla.org/api/v5/addons/addon/youtube-master-hub/) |
| GitHub **0.1.2-dev.30** | [Development prerelease](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30) · [518 automated tests](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933716) and [native Chrome installation](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933758) passed; actual temporary Firefox installation also passed. |
| Current source candidate **0.1.2-dev.31** | [Development PR #96](https://github.com/efem360/YouTube-Master-Hub/pull/96), not released; [521 automated tests and both builds](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52634770107) passed; actual Firefox 162 temporary replacement and fresh installation also passed. |

**Actual YouTube check:** Dev.31 Firefox 162.0.2 switched the same visible DeArrow cover between community and original pixels on four physical clicks in signed-out search. A separate run confirmed the exact original native image after disabling, with all module markers and controls removed. Chrome and other surfaces remain open. [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) and [35 live acceptance items](https://github.com/efem360/YouTube-Master-Hub/issues/29) therefore remain open. No playback, votes, contributions or account actions were performed. In the same development build, the classic logo and voice-search button were switched and restored in signed-out Firefox at desktop and narrow widths.

### Planned BrowserStack testing

We're excited to get started with [BrowserStack](https://www.browserstack.com/) as we expand real-browser compatibility testing across Chrome and Firefox. Open-source access is still being arranged. We plan to verify installation, panel and keyboard behavior, module transitions, settings persistence and navigation.

Functional BrowserStack testing and sponsorship are not yet verified. We'll report its evidence separately from existing local and GitHub testing.

[Acceptance matrix](./docs/ACCEPTANCE.md) · [Roadmap](./docs/ROADMAP.md) · [Version history](./CHANGELOG.md)

<a id="catalog"></a>
<a id="library"></a>

## 📚 Guides and developer library

| For users | For developers |
|---|---|
| [Features and modules](./docs/MODULES.md) | [Detailed source code catalog and project library](./docs/SOURCE-CATALOG.md) |
| [Privacy and permissions](./PRIVACY.md) | [Architecture](./docs/ARCHITECTURE.md) · [Development and tests](./docs/DEVELOPMENT.md) |
| [Version history](./CHANGELOG.md) | [Release process](./docs/RELEASE.md) · [Source locations](./docs/SOURCES.md) |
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

[Code of conduct](./CODE_OF_CONDUCT.md#english) · [Contributing](./CONTRIBUTING.md) · [Security](./SECURITY.md)

When reporting a bug, include browser and extension versions, the affected module, reproduction steps and any console errors with personal information removed.

[Report a bug](https://github.com/efem360/YouTube-Master-Hub/issues/new?title=%5BBug%5D%20&body=Browser%20and%20extension%20versions%0A%0AAffected%20module%20and%20page%0A%0ASteps%20to%20reproduce%0A%0AExpected%20result%0A%0AActual%20result%0A%0ARemove%20private%20data.%20Follow%20SECURITY.md%20for%20security%20reports.) · [Request a feature](https://github.com/efem360/YouTube-Master-Hub/issues/new?title=%5BFeature%5D%20&body=What%20problem%20are%20you%20trying%20to%20solve%3F%0A%0ASuggested%20behavior%0A%0AExample%20use%20case%0A%0AAlternatives%20considered) · [All issues](https://github.com/efem360/YouTube-Master-Hub/issues)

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
