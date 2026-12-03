# YouTube Master Hub

A minimal, modular YouTube browser extension for Chrome and Firefox. I develop and maintain this project, define its feature scope, run its automated checks, and perform its browser acceptance tests.

> **Current build: 0.1.0-dev.14.** The dev.13 modules have been tried in live YouTube use: automatic liking, Shorts auto-skip, masthead hiding and comment hiding work; the automatic-like counter needs a live panel refresh fix. dev.14 adds live counter updates, a manually entered threshold, more compact settings, collapsible categories, YouTube shortcuts and plain-language feature descriptions. CI passed `npm run check`, all 49 automated tests, Chrome/Firefox builds and both artifact uploads.

## Project goals

I bring useful YouTube userscript features into one browser-friendly extension without turning the page into a heavy control suite. Each feature is independent, disabled by default, and must release its observers, timers, listeners, styles, and DOM changes when disabled.

Design priorities:
- Compact UI and low idle overhead.
- No unnecessary polling or duplicate full-document observers.
- Least-privilege permissions and locally packaged code.
- Explicit Chrome and Firefox compatibility.
- Traceable source-to-module mapping, tests, and documentation.

## Current features

- Compact panel toggled with **Ctrl+Alt+Y** or the toolbar icon.
- Categorized feature cards, search, detailed descriptions, pinning, and custom pin order.
- Shared feature lifecycle manager and browser storage adapter.
- Playback speed control from 0.5x to 5.0x in 0.5x increments.
- Subscribed-channel highlighting and subscriptions-only feed filtering.
- Members-only video card filtering, compact watch layout, comment hiding and hover-to-reveal masthead.
- Picture-in-Picture blocking, YouTube UI language and region selectors, Viewer Mode, Shorts auto-skip and opt-in automatic likes at a selected watch percentage.
- Premium-style logo label and Rainbow Theme.

I have kept general autoplay prevention and default live-chat collapse out of the active build; their sources remain archived. Shorts Auto Skip is a separate feature limited to /shorts/ pages. All active features are off by default.

## Repository layout

```text
.
├── .github/workflows/   # CI and browser build artifacts
├── docs/                # Architecture, development, modules, roadmap, release and licensing
├── scripts/             # Checks and build scripts
├── sources/             # Original JavaScript reference sources
├── src/                 # Executable extension implementation
├── tests/               # Automated tests
├── manifest.chrome.json
├── manifest.firefox.json
└── package.json
```

The files in `sources/` are reference inputs and are not loaded directly by the extension.

## Build

```bash
npm install
npm run check
npm test
npm run build:chrome
npm run build:firefox
```

GitHub Actions also builds separate Chrome and Firefox artifacts. A CI pass confirms automated checks and packaging, not live behavior on YouTube; I record browser acceptance separately.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Development, tests and CI](docs/DEVELOPMENT.md)
- [Feature inventory and migration status](docs/MODULES.md)
- [Roadmap](docs/ROADMAP.md)
- [Versioning and release process](docs/RELEASE.md)
- [Licensing and attribution](docs/LICENSING.md)
- [Source archive index](sources/README.md)

## Licensing

Each source retains its own author and license notice. I do not assume a single license for the whole source archive. See [licensing review](docs/LICENSING.md) before redistributing a combined build.
