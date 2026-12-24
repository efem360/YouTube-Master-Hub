<div align="center">

<img src="./icons/panel-active-128.png" width="112" alt="YouTube Master Hub">

# ✦ efem360 YouTube Master Hub

### YouTube Control Center · Playback · Content Filtering · Appearance

**Personalize your YouTube experience from one modular control panel.**

[![Version](https://img.shields.io/badge/Version-0.1.0--dev.57-E11D48?style=for-the-badge)](./CHANGELOG.md)
![Chrome](https://img.shields.io/badge/Chrome-Extension-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)
![Firefox](https://img.shields.io/badge/Firefox-Extension-FF7139?style=for-the-badge&logo=firefoxbrowser&logoColor=white)
![Manifest](https://img.shields.io/badge/Manifest-V3-7C3AED?style=for-the-badge)
![JavaScript](https://img.shields.io/badge/JavaScript-ES-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
[![License](https://img.shields.io/badge/License-GPL--3.0--only-2563EB?style=for-the-badge)](./LICENSE)
![Status](https://img.shields.io/badge/Status-Development-F59E0B?style=for-the-badge)

[English](./README.md) · [Türkçe](./README.TR.md) · [Installation](#installation) · [Modules](#modules) · [Roadmap](./docs/ROADMAP.md) · [GitHub Issues](https://github.com/efem360/YouTube-Master-Hub/issues)

**More control. A more personal YouTube.**

</div>

---

> [!IMPORTANT]
> Development baseline: `0.1.0-dev.57` · `main` · [PR #14](https://github.com/efem360/YouTube-Master-Hub/pull/14). The recorded CI run passed static checks, automated tests and both browser builds. Live YouTube acceptance remains separate and incomplete. [CI #48908434248](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48908434248)

## Overview

YouTube Master Hub is a modular Manifest V3 browser extension for Chrome and Firefox. It brings playback, subscriptions, content filtering, appearance and comment management into a single panel with independently controlled features.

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

<a id="installation"></a>

## Installation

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
| `sources/`, `sources/incoming/` | Historical userscripts and raw source archive; not executed directly |
| `docs/` | Technical documentation |
| `.github/workflows/` | CI / packaging |

[Architecture guide](./docs/ARCHITECTURE.md)

## Privacy and user control

Settings are kept in browser-local extension storage. The project operates no analytics or data-collection server. Optional Return YouTube Dislike, SponsorBlock and DeArrow features may contact independent services. Contribution actions are user-initiated. Read the privacy policy for details and data scope.

[Privacy policy](./PRIVACY.md)

## Testing and roadmap

Automated tests and both browser builds passed in the recorded dev.57 CI run. Live playback, performance, logos, external services, subscription source parity and module cleanup still require acceptance work.

| Document | Contents |
|---|---|
| [Development](./docs/DEVELOPMENT.md) | Testing and development |
| [Roadmap](./docs/ROADMAP.md) | Open work and priorities |
| [Release](./docs/RELEASE.md) | Release gates |
| [Changelog](./CHANGELOG.md) | Version history |
| [Source archive](./sources/README.md) | Source archive |
| [Feature workflow](./docs/FEATURE-WORKFLOW.tr.md) | Feature migration workflow (TR) |

## Support and contributions

When reporting a bug, include browser and extension versions, the affected module, reproduction steps and any console errors with personal information removed.

[Report an issue / suggest a feature](https://github.com/efem360/YouTube-Master-Hub/issues)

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
