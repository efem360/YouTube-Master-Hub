# YouTube Master Hub

A minimal, modular YouTube browser extension for Chrome and Firefox. I develop and maintain this project, define its feature scope, run its automated checks, and perform its browser acceptance tests.

> **Current build: 0.1.0-dev.16.** dev.16 continues the source-completion phase. It adds the automatic-like threshold marker and debug option, a Shorts progress HUD, normalized channel-name matching and an automatic DOM scan for subscriptions, remaining comments-side cleanup selectors, and a members-only badge detection correction. The subscription scan merges records and does not delete existing entries. Some source sub-features remain outstanding, especially the API/iframe subscription synchronizer and advanced filter payload extraction. dev.15 and dev.16 both require live acceptance in Chrome and Firefox; CI is tracked separately.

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
- Picture-in-Picture blocking, YouTube UI language and region selectors, Viewer Mode, Shorts auto-skip and opt-in automatic likes at a selected watch percentage, with a resettable total counter.
- Premium-style logo label and Rainbow Theme.
- dev.15 options: hide Shorts cards, move comments beside the player on wide screens, hide community posts and hide feed ad cards.
- dev.16 completion work: Automatic Like threshold marker and debug option, Shorts progress HUD, subscription name matching and DOM scan, additional comments cleanup and members-only badge detection fix.

General autoplay prevention and default live-chat collapse remain out of the active build; their source files are archived and are not included in the dev.16 package. Shorts Auto Skip is a separate feature limited to /shorts/ pages. All active features are off by default.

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

The `sources/` archive contains 28 JavaScript files (23 main-pool files and five separately supplied inputs). The files in `sources/` are reference inputs and are not loaded directly by the extension.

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

## Project completion status

The current work is Phase 1: completing partially migrated source features. Untouched source features will be added sequentially only after Phase 1 is complete. The project is complete only when every real user-visible source feature and sub-feature is implemented, source-mapped and accepted in Chrome and Firefox. A CI pass or a package build alone does not mark the project complete.

The project owner states that the work is their own and that license headers in source files are fictitious; license headers are not used as migration blockers. Technical review of external requests, proxies, privacy, security and compatibility remains required.

## Documentation

- [Roadmap — English](docs/ROADMAP.md)
- [Roadmap — Turkish](docs/ROADMAP.tr.md)
- [Feature inventory — English](docs/MODULES.md)
- [Feature inventory — Turkish](docs/MODULES.tr.md)
- [Ownership and license metadata](docs/LICENSING.md)
