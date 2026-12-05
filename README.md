# YouTube Master Hub

A minimal, modular YouTube browser extension for Chrome and Firefox. The project owner maintains the source archive and defines the required feature scope and acceptance criteria.

 > **Current build: 0.1.0-dev.17.** The project remains in Phase 1: completing partially migrated source features. dev.16 was tested by the owner; no panel opening/closing or visual-use defect was reported, and newly added behavior without negative feedback is recorded as working. dev.17 adds the dedicated Subscription Settings gate, scan/cancel/TXT export controls, compact Automatic Like controls (1–99, no debug option), independent recommendation scrolling, statement-banner/mealbar hiding, skippable-ad Skip automation, Shorts navigation hiding and updated labels. CI and live acceptance for dev.17 are pending.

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
- Subscription Settings with scan, cancel, TXT export and a prerequisite gate for subscribed-channel highlighting and subscriptions-only feed filtering.
- Members-only video card filtering, Small Side Recommendations, comment hiding and hover-to-reveal masthead.
- Picture-in-Picture blocking, YouTube UI language and region selectors, Viewer Mode, Shorts auto-skip and opt-in automatic likes at a selected watch percentage, with a resettable total counter.
- Premium-style logo label and Rainbow Theme.
- dev.15 options: hide Shorts cards, move comments beside the player on wide screens, hide community posts and hide feed ad cards.
- dev.17 changes: Automatic Like uses a compact 1–99 threshold and inline total/reset control; debug is removed. Comments beside video use an independently scrollable recommendations column. Hide Shorts also hides the guide entry. Hide Feed Ads hides statement banners/mealbar promos and clicks Skip when an active player ad becomes skippable.

General autoplay prevention and default live-chat collapse remain out of the active build; their source files are archived and are not included in the dev.16 package. Shorts Auto Skip is a separate feature limited to /shorts/ pages. All active features are off by default. Subscription-dependent features remain disabled until Subscription Settings is enabled and a non-empty list is ready.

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
- [Current source completion roadmap](docs/ROADMAP.md)
