# Architecture and Project Structure

<a href="../README.md"><img src="../docs/assets/readme/document-strip.svg" width="620" alt="efem360 YouTube Master Hub" /></a>

[Project home](../README.md) · [Documentation](../docs/SOURCE-CATALOG.md) · [Changelog](../CHANGELOG.md) · [Security](../SECURITY.md) · [Türkçe](ARCHITECTURE.tr.md)


**Dev.35 DeArrow thumbnail queue:** independent three-request native image work per content-module instance, user request then visible-at-enqueue priority and FIFO within tiers; current-owner checks and abort remove waiting work. Already dispatched work holds its slot to reply/timeout. No cross-tab limit is claimed. Existing decoded cache and branding queue remain independent. [Development evidence](DEVELOPMENT.md). Dev.36 bounds each image decode wait to 10 seconds; load/abort/cached completion cancels the deadline, and an absent terminal event enters the existing retry/native-cover path (controlled event test, not new native-browser verification). Dev.37 observes direct child-list changes on the app ancestor chain; no second subtree or polling. Existing scope moves and detached cards restore (controlled event fixture). Dev.38 shares in-flight random-cover segment reads for the existing video/duration key; retired replies cannot update the current cache. Dev.40 requeues a card without an owned cover when valid late duration text arrives for random fallback; no new observer.

Dev.39 Hide Masthead preserves its existing CSS through direct document/html/head lifecycle observation. Owned copies are removed; unrelated same-ID styles are retained. Controlled tests only.

Dev.41 Watch resize is scoped to a visible current Watch player; toolbar synchronization uses a current per-tab token and serial writes. Optional comment channel names read same-origin public metadata without credentials and restore only owned text. Controlled verification.

Current lifecycle approach: native DOM ownership and bounded observation, current identity checks, serialized preference writes and verified values, and restoration of detached elements/styles/markers. Failed blacklist or DeArrow preference drafts do not become active state; browser storage is not transactional. These are locally verified corrections; the [acceptance matrix](ACCEPTANCE.md) tracks live status separately.

> **Historical baseline (2026-12-12):** `main` · `0.1.0-dev.57` · consolidated via [PR #14](https://github.com/efem360/YouTube-Master-Hub/pull/14). Main CI [#48908434248](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48908434248) completed successfully. Automated checks and Chrome/Firefox builds passed; live YouTube acceptance remains separate.

## Purpose

YouTube Master Hub combines independent YouTube UI features in a small, modular browser extension. The architecture prioritizes low idle overhead, least-privilege permissions, module isolation, Chrome/Firefox compatibility and reversible behavior.

## Repository layout

```text
.
├── .github/workflows/       # CI and browser builds
├── docs/                    # Architecture, development, modules, roadmap and release records
├── scripts/                 # Checks and build scripts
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

When a backup import writes new values but fails to remove obsolete keys, the storage adapter attempts to restore the prior values and remove import-only keys. It checks the latest stored values so it does not knowingly overwrite later changes from another tab. Browser storage provides no transaction across these operations; the import reports an error, including an explicit warning if rollback itself cannot finish.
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

Standalone userscripts are maintained in the separate [Tampermonkey-Scripts / YouTube](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube) repository. The extension does not load those scripts directly; executable code comes from `src/` and the build output. Porting means reimplementing the source behavior in independent extension modules and documenting any differences.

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


## Pin and thumbnail persistence

Panel pin and reorder actions update the interface immediately, but writes to `panel.pinnedModules` run in click order. The last pending action reads the authoritative stored value, rolls the interface back on failure, and reports the result. This is ordered within one panel, not an atomic multi-tab transaction. DeArrow checks thumbnail request, card, image, video identity and display mode ownership again after an asynchronous service response and before writing the image; stopping or recycling the record cancels pending image listeners and releases its temporary object URL.

The tabbed watch layout restores a native replacement inside its panel through the existing placeholder rather than reviving a detached prior DOM node. Deferred live-chat source maintains per-root observer and collapse ownership and preserves native manual expansion; it is still not registered.

## Service cache invalidation and layout settings

A successful DeArrow submission or vote invalidates the affected video's pending branding lookup as well as its cached value. The background request's identity guards its response, cache write and cleanup; the content module likewise ignores invalidated callers and clears pending lookups on stop. Other video identities remain independent. Invalidating a lookup does not automatically retry a community write.

The comments-side grid and watch-area visibility commit a setting only after a successful storage write; a newer settings load supersedes a delayed completion. Stopping during layout startup invalidates that startup, and restoring moved comments selects the current native renderer rather than a detached predecessor. These are local lifecycle guarantees, not storage transactions across arbitrary simultaneous writers.

A diagnostic cross-tab probe reports an unknown tab count and unknown timings when another probe replaces or clears it. Timing runs from immediately before the storage write until the receiving tab completes settings synchronization; it is not event-only latency or CPU utilization.
