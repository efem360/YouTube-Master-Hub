# YouTube Master Hub

A minimal, modular YouTube browser extension for Chrome and Firefox.

> **Status: 0.1.0-dev.1 — early development snapshot.** The initial WebExtension foundation, compact panel (Ctrl+Alt+Y), and playback-speed module exist. The remaining source features have not all been migrated. This snapshot is not a stable or feature-complete release; live Chrome/Firefox acceptance tests and a green CI run for the current revision are still pending.

## Project goals

Bring useful YouTube userscript features into one browser-friendly extension without turning the page into a heavy control suite. Modules are independent, disabled by default, and must release their observers, timers, listeners and DOM changes when disabled.

Design priorities:
- Compact UI and low idle overhead.
- No unnecessary polling or duplicate full-document observers.
- Least-privilege permissions and locally packaged code.
- Explicit Chrome and Firefox compatibility.
- Traceable source-to-module mapping, tests and documentation.

## Current development build

- Compact panel toggled with **Ctrl+Alt+Y**.
- Shared module lifecycle manager and browser storage adapter.
- Playback speed control from 0.5x to 5.0x in 0.5x increments.
- Chrome and Firefox Manifest V3 build configurations.
- Initial static-check and test infrastructure.

The playback-speed module is off by default. Live-site acceptance testing has not yet been recorded for either browser.

## Repository layout

```text
.
├── .github/workflows/   # CI
├── docs/                # Architecture, development, module inventory, roadmap, release and licensing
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

No stable store package is published yet. A successful local build does not replace live browser acceptance tests. Current CI is not confirmed green.

## Licensing

Each source retains its own author and license notice. No single license is assumed for the whole source archive. See [licensing review](docs/LICENSING.md) before redistributing a combined build.
