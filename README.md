# YouTube Master Hub

A minimal, modular YouTube browser extension for Chrome and Firefox. The project owner maintains the source archive and defines the required feature scope and acceptance criteria.

 > **Current development build: 0.1.0-dev.20.** dev.20 adds tab-specific toolbar artwork for active/open, active/closed and passive states (seven PNG sizes), three independently collapsible sections in the Other tab, and aligned active/passive controls. Red markers are now limited to module/settings differences in an imported older backup: they appear during the first panel session after import and are cleared when that panel session closes. Invalidated extension contexts are reported with an actionable tab-refresh instruction; an already-invalidated content script cannot reconnect until the YouTube tab is refreshed. The six watch-column orders and JSON backup/restore from dev.19 remain. CI passed: `npm run check`, all 76 tests, and Chrome/Firefox builds. Both generated ZIPs were inspected (51 files each, 21 correctly sized icons, all manifest icon paths present). Live YouTube acceptance is not yet recorded.

## Project goals

I bring useful YouTube userscript features into one browser-friendly extension without turning the page into a heavy control suite. Each feature is independent, disabled by default, and must release its observers, timers, listeners, styles, and DOM changes when disabled.

Design priorities:
- Compact UI and low idle overhead.
- No unnecessary polling or duplicate full-document observers.
- Least-privilege permissions and locally packaged code.
- Explicit Chrome and Firefox compatibility.
- Traceable source-to-module mapping, tests, and documentation.

## Current features

- Compact panel toggled with **Ctrl+Alt+Y** or the toolbar icon. The panel header play/pause control switches the Hub active/passive state without reloading the tab.
- Categorized feature cards, search, detailed descriptions, pinning, custom pin order, and JSON settings import/export.
- Shared feature lifecycle manager and browser storage adapter.
- Playback speed control from 0.5x to 5.0x in 0.5x increments.
- Subscription Settings with scan, cancel, TXT export and a prerequisite gate for subscribed-channel highlighting and subscriptions-only feed filtering.
- Members-only video card filtering, Small Side Recommendations, comment hiding and hover-to-reveal masthead.
- Picture-in-Picture blocking, YouTube UI language and region selectors, Viewer Mode, Shorts auto-skip and opt-in automatic likes at a selected watch percentage, with a resettable total counter.
- Premium-style logo label and Rainbow Theme.
- dev.15 options: hide Shorts cards, move comments beside the player on wide screens, hide community posts and hide feed ad cards.
- dev.17 changes: Automatic Like uses a compact 1–99 threshold and inline total/reset control; debug is removed. Comments beside video use an independently scrollable recommendations column. Hide Shorts also hides the guide entry. Hide Feed Ads hides statement banners/mealbar promos and clicks Skip when an active player ad becomes skippable.
- dev.19 changes: choose any of six comments/video/recommendations orders; backup and restore all extension-local settings as JSON; older backups keep missing/new modules disabled and display red markers for newer features.

General autoplay prevention and default live-chat collapse remain out of the active build; their source files are archived and are not included in the dev.17 package. Shorts Auto Skip is a separate feature limited to /shorts/ pages. All active features are off by default. Subscription-dependent features remain disabled until Subscription Settings is enabled and a non-empty list is ready.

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

The `sources/` archive contains 28 JavaScript files (23 main-pool files and five separately supplied inputs). A source file may contain multiple independent user-facing functions; the project is complete only when every real function and sub-function is migrated and accepted in Chrome and Firefox.

## Build

```bash
npm install
npm run check
npm test
npm run build:chrome
npm run build:firefox
```

GitHub Actions also builds separate Chrome and Firefox artifacts. A CI pass confirms automated checks and packaging, not live behavior on YouTube; I record browser acceptance separately.

## Project completion status

The current work is Phase 1: completing partially migrated source features. Untouched source features will be added sequentially only after Phase 1 is complete. The project is complete only when every real user-visible source feature and sub-feature is implemented, source-mapped and accepted in Chrome and Firefox. A CI pass or a package build alone does not mark the project complete.

The project owner states that the work is their own and that license headers in source files are fictitious; license headers are not used as migration blockers. Technical review of external requests, proxies, privacy, security and compatibility remains required.

## Documentation

- [Architecture](docs/ARCHITECTURE.md) · [Türkçe](docs/ARCHITECTURE.tr.md)
- [Development, tests and CI](docs/DEVELOPMENT.md) · [Türkçe](docs/DEVELOPMENT.tr.md)
- [Feature inventory](docs/MODULES.md) · [Türkçe](docs/MODULES.tr.md)
- [Roadmap](docs/ROADMAP.md) · [Türkçe](docs/ROADMAP.tr.md)
- [Versioning and release process](docs/RELEASE.md) · [Türkçe](docs/RELEASE.tr.md)
- [Licensing and attribution](docs/LICENSING.md)
- [Source archive index](sources/README.md)
- [Source catalog](sources/SOURCE-CATALOG.md)
- [Additional source inputs](sources/ADDITIONAL-SOURCES.md)
