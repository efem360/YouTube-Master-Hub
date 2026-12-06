# YouTube Master Hub

A compact, modular YouTube browser extension for Chrome and Firefox (Manifest V3).

> **Current development state (2026-12-06):** `0.1.0-dev.24` is committed on `fix/dev24-stability`; CI [47602002277](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47601168199) passed `npm run check`, 103/103 tests, and both Chrome/Firefox builds. Artifacts: [Chrome 15966764721](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47601168199/artifacts/15966927813) and [Firefox 15967735275](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47601168199/artifacts/15967117786). Live YouTube acceptance and CPU profiling remain outstanding. PR [#5](https://github.com/efem360/YouTube-Master-Hub/pull/5) remains open and unmerged. CI [47596982810](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47596982810) passed `npm run check`, 101/101 tests, Chrome and Firefox builds. Artifacts: [Chrome 15964599867](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47596982810/artifacts/15964599867) and [Firefox 15964879408](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47596982810/artifacts/15964879408). This is automated verification only; live YouTube acceptance and CPU profiling remain outstanding. The supplied Age Restriction Bypass source remains excluded because it forwards Google authorization/session headers to a third-party account proxy.

## dev.24 stability pass

- Fixed the blacklist marker/CSS selector mismatch found during owner acceptance; added exact UC channel-ID matching and targeted reprocessing for late href/identity hydration.
- Subscription filtering and highlighting now process affected inserted card/link subtrees in mutation callbacks instead of rescanning the full feed after each mutation.
- Corrected Premium logo SVG reuse/navigation handling and preserved manual live-chat preference across SPA navigation.
- Moved keyboard isolation ahead of YouTube page listeners; manifests now inject at `document_start`.
- External project findings and the next architecture work are documented in [External Project Research and Stability Plan](docs/EXTERNAL-RESEARCH-AND-STABILITY-PLAN.tr.md).
- CI passed 102/102 tests and both browser builds. Real Chrome/Firefox acceptance and CPU profiling remain outstanding.

## Project purpose and scope

YouTube Master Hub consolidates independent YouTube interface and workflow features in one browser extension. Features are independently controlled and default to off unless their behavior requires otherwise. Modules must clean up their own listeners, observers, styles, timers and DOM changes when disabled.

This repository maintains **two independent deliverables** for each accepted feature: a WebExtension module under `src/modules/` and a standalone efem360 Tampermonkey script under `sources/`. Original inputs are preserved under `sources/incoming/`. The extension never injects or executes the standalone userscripts; each implementation has its own runtime and tests. See [Feature Workflow](docs/FEATURE-WORKFLOW.tr.md).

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

## dev.23 performance hotfix

- Blacklist, subscription filtering and subscription highlighting use incremental DOM processing for newly inserted renderer/link subtrees.
- Premium-style logo and members-only filtering avoid redundant document-wide work; the live-chat observer is scoped to the watch layout.
- Storage synchronization is limited to modules affected by changed storage keys.
- Panel keyboard events no longer bubble into YouTube document shortcuts after panel controls process them.
- Dislike count requests have a timeout and bounded native-button discovery.
- CI passed 101/101 tests and produced Chrome/Firefox packages.
- Live browser acceptance and CPU profiling have not been performed. Complete resolution of the reported performance issue is not claimed.

## dev.21 owner test and dev.22 follow-up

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

The dev.22 branch now contains code-level corrections for toolbar state synchronization, import-difference markers and Other-tab visibility. These corrections have passed the current automated suite, but the owner has not yet repeated the live Chrome/Firefox checks. Keep PR #5 open until that acceptance is recorded.

## Work still required

1. Re-test toolbar open/closed/passive icons independently in Chrome and Firefox.
2. Test import-difference markers with older and newer backups, first panel open, close and reload behavior.
3. Verify Quick Access, Shared API Key and Settings Import appear only in Other.
4. Live-test the four dev.22 modules, including cleanup, local image persistence and RYD API failure handling.
5. Continue the source-to-module work in [Feature Inventory](docs/MODULES.md) and [Roadmap](docs/ROADMAP.md).
6. Complete upgrade, storage preservation and performance acceptance in both browsers.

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
- CI passed 90/90 tests and both browser builds. Chrome ZIP SHA-256: `ca72f95f162f23f1e6dfbf3074127da35f09a73716348c52813c4ed84ffa8218`; Firefox ZIP SHA-256: `8f229a535c46ce25bc9d30f83b7d6e1a2f6e8eb8d2d0cde2a6f916525b264a9b`. Live browser acceptance remains pending. See [release gates](docs/RELEASE.md).
