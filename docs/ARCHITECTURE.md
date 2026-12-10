# Architecture and Project Structure

> **Current baseline (2026-12-10):** package `0.1.0-dev.41`, branch `feature/dev33-compact-ai-panel`, PR [#8](https://github.com/efem360/YouTube-Master-Hub/pull/8) open and unmerged. Last completed code workflow: [48546058182](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48546058182) succeeded for the pre-documentation code commit `1c937475d906b4ebc57b573a203ae573e64c85f39805f9bebb8d2cc91434e02d`. Documentation commit workflow [48554873142](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48554873142) was in progress at last check; no verified test count is claimed. Anti-Translate is default-off with five independent content options; its tests are static source assertions, not live YouTube acceptance. See [Version History](../CHANGELOG.md) and [Master Backlog](ROADMAP.md). Older status notes below are historical records and must not be read as the current baseline.

> **Current baseline (2026-12-10):** package `0.1.0-dev.41`, branch `feature/dev33-compact-ai-panel`, PR [#8](https://github.com/efem360/YouTube-Master-Hub/pull/8) open and unmerged. Latest observed workflow for branch head: [48546058182](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48546058182) — success. The workflow record inspected here did not expose a verified test count. Anti-Translate is default-off with five independent content options; its tests are static source assertions, not live YouTube acceptance. See [Version History](../CHANGELOG.md) and [Master Backlog](ROADMAP.md). Older status notes below are historical records and must not be read as the current baseline.

## Purpose

YouTube Master Hub combines independent YouTube UI features in a small, modular browser extension. The architecture prioritizes low idle overhead, least-privilege permissions, module isolation, Chrome/Firefox compatibility and reversible behavior.

## Repository layout

```text
.
├── .github/workflows/       # CI and browser builds
├── docs/                    # Architecture, development, modules, roadmap and release records
├── scripts/                 # Checks and build scripts
├── sources/                 # 28 original JavaScript reference files and catalogs
├── src/
│   ├── content/             # YouTube page integration and control panel
│   ├── modules/             # Independent feature modules
│   └── shared/              # Storage, runtime and module manager
├── tests/                   # Automated tests
├── manifest.chrome.json
├── manifest.firefox.json
└── package.json
```

## Runtime layers

- **Content entry:** Starts once on YouTube and creates the panel and module manager.
- **Panel:** Opens with Ctrl+Alt+Y or the browser toolbar action. It manages module states but does not implement feature behavior.
- **Module manager:** Handles activation, deactivation, persisted state, prerequisites and lifecycle error isolation.
- **Feature modules:** Each module has a focused responsibility and reversible start/stop lifecycle.
- **Storage adapter:** Uses browser extension storage rather than Tampermonkey GM APIs.
- **Build layer:** Packages shared code with separate Chrome and Firefox manifests.

## Module contract

Every module must:
1. Keep a stable internal ID; the visible label may change.
2. Be disabled by default unless an explicit requirement says otherwise.
3. Implement start and stop lifecycle methods.
4. Remove observers, timers, event listeners, styles and DOM changes on stop.
5. Handle YouTube SPA navigation without duplicate work.
6. Isolate its failures so one module cannot disable the panel or other modules.
7. Document source files, supported pages, settings, permissions and known limitations.

Modules may declare `requiresModule` and `canEnable()` prerequisites. The manager blocks activation when prerequisites are unmet and disables dependent modules when their parent module is turned off.

## Performance principles

- Prefer events, targeted observers and debouncing over continuous polling.
- Avoid separate full-document observers for every module.
- Scan only the relevant page or component after meaningful changes.
- Do no background work while a feature is disabled.
- Bound large data sets and use explicit cache TTL/size limits.
- Respect reduced-motion preferences for animation.

## Security and permissions

Manifest permissions must be justified by feature requirements. Avoid broad host permissions, remote JavaScript, hidden data transfer and unreviewed dependencies. Treat YouTube DOM text and page data as untrusted input.

## Source archive and executable implementation

The `sources/` directory is a reference archive; the extension does not load those userscripts directly. Executable code comes from `src/` and the build output. Porting means reimplementing the source behavior in independent extension modules and documenting any differences.

## dev.15 panel and source modules

Category grids use explicit `display:none !important` rules for hidden content because `display:grid` can override the browser's default `[hidden]` behavior. The Pinned section remains expanded. The automatic-like counter reset persists to extension storage. Quick Access contains only Watch History.

Four optional modules were added: Hide Shorts, Comments Side, Hide Community Posts and Hide Feed Ads. They default to off and remove their injected styles when disabled.

## dev.17 — subscription prerequisites and UI

Subscription Settings is a separate module. Subscribed Channel Highlighter and Subscriptions Only Feed declare a dependency on it and require a non-empty validated subscription list. The manager blocks activation when the prerequisite is not met and disables dependent modules when Subscription Settings is turned off.

Subscription scanning merges existing records, supports cancellation and exports UTF-8 TXT. It does not delete records from an incomplete scan and is not a replacement for the full InnerTube/iframe synchronizer.

Automatic Like uses a compact 1–99 threshold input, inline total counter and small reset action; debug controls were removed. The recommendations column beside comments is height-bounded and independently scrollable. Hide Shorts also targets the guide and mini-guide entry. Hide Feed Ads hides statement-banner and mealbar promos and clicks Skip only when an active player ad exposes an enabled Skip button.

Unskippable player ads are not blocked by this CSS/DOM approach. Network-layer blocking requires a separate declarativeNetRequest design, carefully scoped rules and cross-browser testing; broad YouTube request blocking can break playback.

## dev.22 module architecture

- `blacklist-manager.js`: stored blacklist/whitelist data and event-driven DOM scanning.
- `tabbed-watch-layout.js`: moves and restores description, comments and related nodes using placeholders; it is mutually exclusive with `comments-side`.
- `custom-wallpaper.js`: stores a compressed JPEG data URL in `storage.local`; it performs no image upload.
- `return-dislike-display.js`: reads estimated counts from Return YouTube Dislike; the manifest grants host access only to that API.

## Shared DOM Mutation Bus — dev.25 foundation

`src/shared/dom-mutation-bus.js` provides one shared `MutationObserver` per observed DOM root. Subscribers provide a CSS selector, callback, and optional attribute-name list. Child-list observation is the default; attribute observation is enabled only when requested and uses the union of active subscribers' attribute filters.

- Matching is shallow by default: the added node itself and, optionally, its matching ancestor card are considered.
- Descendant scanning is opt-in via `deep: true`.
- A matching element is delivered at most once per subscriber for each observer callback.
- Unsubscribing recomputes observer options; the observer is disconnected and its root entry removed when the last subscriber leaves.
- A failing subscriber does not prevent delivery to other subscribers.

API: `YTMH.DOMMutationBus.subscribe({ root, selector, attributes, deep, includeAncestors, callback })` returns an `unsubscribe` function. The first dev.25 migration moves Subscribed Channel Highlighter and Subscriptions-only Feed onto the bus. Other modules will be migrated incrementally with separate regression coverage.

## Architecture changes through dev.41

- **dev.25 DOM Mutation Bus:** one shared observer per root; shallow matching by default, explicit deep scan, attribute filters and unsubscribe. First migration covered subscription highlighting and subscriptions-only feed only; migration is not complete across all modules.
- **dev.26 RYD transport:** API calls moved to background with sender/video validation, timeout and stale-response protection.
- **dev.27 startup:** settings reads are concurrent, while module start order remains deterministic.
- **dev.28–30 SponsorBlock/DeArrow:** background API transport, bounded caches/concurrency, segment lifecycle, thumbnail hydration and player controls.
- **dev.35–40 ad protection:** opt-in MAIN-world hooks and DNR rules, targeted known endpoints, bounded response traversal and initial player-response interception. No broad media-stream blocking or universal ad-block guarantee.
- **dev.41 Anti-Translate:** reads exposed original player metadata and attempts default audio-track selection. Current implementation uses a documentElement subtree MutationObserver; per-setting DOM restoration requires correction/review.

The module's original source provenance and standalone userscript counterpart are not present in PR #8's changed-file list. Do not treat the source-to-extension mapping as complete until located or explicitly documented as unavailable.

See [Version History](../CHANGELOG.md) for the complete version ledger.
