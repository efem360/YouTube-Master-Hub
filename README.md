# YouTube Master Hub

A compact, modular YouTube browser extension for Chrome and Firefox (Manifest V3).

> **Current development state (2026-12-06):** Build `0.1.0-dev.22` is being prepared on `fix/dev20-stability`; PR [#5](https://github.com/efem360/YouTube-Master-Hub/pull/5) remains open and unmerged. The branch includes the latest `main` source uploads and the dev.22 feature pack. CI is still being corrected; no dev.22 Chrome/Firefox build or live browser acceptance has been confirmed. The supplied age-bypass source is excluded because it forwards captured Google authorization headers to a third-party account proxy. See [Advanced Panel Audit](docs/ADVANCED-PANEL-AUDIT.md), [Feature Inventory](docs/MODULES.md) and [Roadmap](docs/ROADMAP.md).

## Project purpose and scope

YouTube Master Hub consolidates independent YouTube interface and workflow features in one browser extension. Features are independently controlled and default to off unless their behavior requires otherwise. Modules must clean up their own listeners, observers, styles, timers and DOM changes when disabled.

This repository is a **browser-extension project**. The project does not produce or maintain standalone Tampermonkey scripts. The `sources/` directory is a preserved reference archive used for source-to-extension comparison and migration tracking; its files are not injected or executed as userscripts by the extension.

## Current feature groups

- Compact control panel, Ctrl+Alt+Y shortcut, toolbar access, search, categories, pinned modules and per-tab panel visibility.
- Hub active/passive control, module lifecycle management and browser-local settings.
- Playback speed, subscription settings and subscription-dependent features.
- YouTube page appearance and content controls, including members-only filtering, Shorts controls, comments, masthead, community posts and feed promotions.
- Picture-in-Picture control, YouTube interface language and region preferences, and Viewer Mode.
- Automatic Like at a configured watch percentage.
- Watch-page layout controls, including six visual arrangements for video, comments and recommendations.
- JSON settings backup and restore.
- Blacklist Manager with whitelist, wildcard matching, quick-add and content controls.
- Tabbed watch layout for description, comments and related videos.
- User-uploaded local wallpaper image stored in extension-local storage.
- Read-only Return YouTube Dislike estimated count display.
- Cross-tab synchronization for module state, module settings and selected shared panel preferences.

See [Feature Inventory](docs/MODULES.md) for exact implementation and acceptance status. A feature being listed in the interface does not, by itself, prove that all source behavior or all YouTube page variants are complete.

## dev.21 verification and owner acceptance

### Automated verification

- GitHub Actions run [47572762068](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47572762068) passed.
- `npm run check` passed; 77/77 automated tests passed.
- Chrome and Firefox packages built successfully.
- Chrome artifact [15954728526](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47572762068/artifacts/15954728526), SHA-256: `5b1cb3128ef760181f4ba983de7004dc541ee61b3e8fc8f348d0e2466fa01285`.
- Firefox artifact [15954991346](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47572762068/artifacts/15954991346), SHA-256: `db2db0b8afdeb35691a4329711cce4422960e3612b41d5854d418c6df6abb84b`.
- Both ZIPs were inspected: 51 files each, 21 PNG icons, all manifest icon references present and all seven icon dimensions present.

### Latest live-test feedback

The project owner tested the dev.21 build and reported:

- **Passed:** cross-tab module and setting synchronization. Propagation may be delayed by tab startup or machine performance.
- **Passed:** the three Other-tab sections are independent and no longer share a common card/bubble.
- **Passed:** all six visual watch-layout previews.
- **Failed:** toolbar icons do not correctly respond to panel open/closed/passive state; the owner reported that the icons did not work.
- **Failed:** red markers for features/settings newer than an imported backup did not appear.
- **Layout defect:** Quick Access, Shared API Key and Settings Import controls were also visible in the Features area; they must exist only in the Other tab.

These failures remain open. The automated tests and package inspection do not override the owner's live-test results. Do not merge PR #5 until the failures are corrected and Chrome/Firefox acceptance is recorded.

## Work still required

1. Correct toolbar icon state updates and verify all three states per tab.
2. Restore import-difference markers and test older/newer backup combinations, first panel open, close and reload behavior.
3. Remove duplicate/misplaced Quick Access, Shared API Key and Settings Import controls from Features; keep them only in Other.
4. Continue completing the partially migrated source behaviors listed in [Feature Inventory](docs/MODULES.md).
5. Add untouched extension features only in the order defined by [Roadmap](docs/ROADMAP.md).
6. Complete live acceptance in Chrome and Firefox, including upgrade and persistence tests.

The earlier request to integrate four scripts into a standalone Tampermonkey project is obsolete and is **not** part of this repository's scope or backlog. No standalone Tampermonkey deliverable is planned.

## Repository layout

```text
.
├── .github/workflows/   # CI and browser build artifacts
├── docs/                # Architecture, development, modules, roadmap and release docs
├── scripts/             # Checks and build scripts
├── sources/             # Preserved JavaScript reference archive
├── src/                 # Executable browser-extension implementation
├── tests/               # Automated tests
├── manifest.chrome.json
├── manifest.firefox.json
└── package.json
```

The source archive currently contains 28 JavaScript files (23 main-pool files and five additional inputs). File count is not feature count: one source may contain multiple user-visible behaviors. Migration status is tracked separately from source preservation.

## Build and test

Requires Node.js 20 or newer.

```bash
npm install
npm run check
npm test
npm run build:chrome
npm run build:firefox
```

A passing CI run proves the checks and builds recorded by that workflow. It does not prove live behavior against YouTube's changing DOM, APIs or browser-specific behavior.

## Documentation

- [Advanced Control Panel source audit — 78 plugins](docs/ADVANCED-PANEL-AUDIT.md)

- [Architecture](docs/ARCHITECTURE.md)
- [Development and testing](docs/DEVELOPMENT.md)
- [Feature inventory and migration status](docs/MODULES.md)
- [Roadmap](docs/ROADMAP.md)
- [Versioning and release process](docs/RELEASE.md)
- [Licensing and ownership notes](docs/LICENSING.md)
- [Source archive guide](sources/README.md)
- [Source catalog](sources/SOURCE-CATALOG.md)
- [Additional source inputs](sources/ADDITIONAL-SOURCES.md)


## dev.22 additions

- Blacklist Manager (blacklist/whitelist, wildcard matching, quick-add and comment/Shorts controls).
- Tabbed View for description, comments and related videos.
- Local wallpaper upload stored in extension-local storage.
- Read-only Return YouTube Dislike estimated count display.
- Static inventory of all 78 Advanced Control Panel plugins: [audit](docs/ADVANCED-PANEL-AUDIT.md).
- CI and live browser acceptance are still pending; see [release gates](docs/RELEASE.md).
