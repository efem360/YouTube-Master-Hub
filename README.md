# YouTube Master Hub

A minimal, modular YouTube browser extension for Chrome and Firefox.

> **Status: 0.1.0-dev.6 — early development snapshot.** Three existing features were user-accepted in both Chrome and Firefox. Dev.6 adds three more features and isolates search-field keystrokes from YouTube player shortcuts; live browser acceptance for these changes is pending. The compact panel now groups features by category, shows full descriptions in a branded detail area, supports pinning and custom pin order, and places search beside the creator label.

## Project goals

Bring useful YouTube userscript features into one browser-friendly extension without turning the page into a heavy control suite. Modules are independent, disabled by default, and must release their observers, timers, listeners and DOM changes when disabled.

Design priorities:
- Compact UI and low idle overhead.
- No unnecessary polling or duplicate full-document observers.
- Least-privilege permissions and locally packaged code.
- Explicit Chrome and Firefox compatibility.
- Traceable source-to-module mapping, tests and documentation.

## Current development build

- Compact panel toggled with **Ctrl+Alt+Y** or the toolbar icon.
- Categorized module cards with compact names and switches; selecting a card opens its detailed description.
- Search beside “by Robot efem360”, pinned features with custom ordering, and a new-feature marker that expires after two detail views.
- Shared module lifecycle manager and browser storage adapter.
- Playback speed control from 0.5x to 5.0x in 0.5x increments, subscribed-channel highlighting, and subscriptions-only feed filtering.
- Members-only video card filtering, live-chat default collapse, and autoplay prevention for playlist advance, homepage previews, channel previews and Shorts looping.
- Search-field keystrokes are isolated from YouTube player shortcuts while preserving normal text entry.
- Chrome and Firefox Manifest V3 build configurations, static checks, automated tests and browser-specific packaging.

All six features are off by default. The first three features and the previous panel behavior were user-accepted in both Chrome and Firefox. Dev.6 additions still require live browser acceptance.

## Repository layout

```text
.
├── .github/workflows/   # CI and browser build artifacts
├── docs/                # Architecture, development, modules, roadmap, release and licensing
├── scripts/             # Checks and build scripts
├── sources/             # All 24 original JavaScript source files in one flat directory
├── src/                 # Executable extension implementation
├── tests/               # Automated tests
├── manifest.chrome.json
├── manifest.firefox.json
└── package.json
```

All 24 JavaScript sources are directly inside [sources/](sources/): 19 from the main source pool and five additional inputs. There are no separate `original/` or `incoming/` source subfolders. These files are immutable reference inputs and are not loaded by the extension.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Development, tests and CI](docs/DEVELOPMENT.md)
- [Feature inventory and migration status](docs/MODULES.md)
- [Roadmap](docs/ROADMAP.md)
- [Versioning and release process](docs/RELEASE.md)
- [Licensing and attribution](docs/LICENSING.md)
- [Source archive index](sources/README.md)

## Build

```bash
npm install
npm run check
npm test
npm run build:chrome
npm run build:firefox
```

Chrome and Firefox builds are also uploaded as separate GitHub Actions artifacts. Download them from the [latest documented successful run](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47145879241). Artifacts are retained for 14 days. A CI pass does not replace live browser acceptance tests.

## Licensing

Each source retains its own author and license notice. No single license is assumed for the whole source archive. See [licensing review](docs/LICENSING.md) before redistributing a combined build.
