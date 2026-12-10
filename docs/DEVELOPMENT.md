# Development, Testing and CI

> **Current baseline (2026-12-10):** `0.1.0-dev.41` on `feature/dev33-compact-ai-panel`; PR [#8](https://github.com/efem360/YouTube-Master-Hub/pull/8) is open and unmerged. Last completed code workflow [48546058182](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48546058182) succeeded for the pre-documentation code commit `1c937475d906b4ebc57b573a203ae573e64c85f39805f9bebb8d2cc91434e02d`. Documentation commit workflow [48554873142](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48554873142) was in progress at last check; no verified test count is claimed. Anti-Translate has five default-off options and only static source assertions are recorded; live browser acceptance is pending. Full version movement is recorded in [CHANGELOG.md](../CHANGELOG.md). The older dev.24/dev.23 notes in this README are retained as historical snapshots.

## Requirements

- Node.js 20 or newer
- npm
- Current stable Chrome and Firefox for manual acceptance

## Commands

```bash
npm install
npm run check
npm test
npm run build:chrome
npm run build:firefox
```

Do not claim a command succeeded unless its output or CI result confirms it. Build output is written to ignored `dist/chrome/` and `dist/firefox/` directories.

## Extension context lifecycle

An extension update or reload can invalidate the content-script execution context in already-open YouTube tabs. Once invalidated, that script cannot restore its extension API bindings or re-register runtime listeners. Storage errors are normalized to a single recovery message; refresh the affected YouTube tab to inject a fresh content script. Do not implement retry loops against a permanently invalid context.

Panel state messages are tab-scoped: the content script reports visibility and active state with its sender tab identity, and the background worker updates that tab's toolbar icon/title. A tab switch must not reuse another tab's visibility state. On worker startup and tab activation/navigation, the background requests the active tab's current panel state instead of assuming the default icon. Extension storage is shared across tabs: module enablement changes are applied through each tab's module manager, and modules reload changed settings when their in-memory values differ. Panel position, pinned modules, the shared API key and import-difference marker state are also propagated to other open tabs.

## Import-difference indicators

New-feature indicators are not general release badges. They are enabled only by a successful settings import, and only for modules/settings whose introduction version is newer than the imported backup's app version. They remain visible for the first panel session after import and are cleared when that session closes. Normal upgrades and ordinary panel/card clicks must not create or consume these indicators.

## Source migration workflow

1. Read the complete source file and its source-catalog entry.
2. Record version, provenance, match patterns, grants, connect hosts, storage keys, update URLs and external dependencies. The owner states that archived license headers are fictitious and are not migration gates; external code and network behavior still require technical/security review.
3. Extract every user-visible behavior, setting, sub-feature and control. One JS file can contain multiple independent functions.
4. Identify supported YouTube page types and SPA transitions.
5. Justify permissions and network access; do not request unnecessary access.
6. Design lifecycle cleanup before implementation.
7. Implement an independent extension module; move helpers to shared code only when genuinely shared.
8. Add unit tests for pure logic and DOM/integration tests for page behavior.
9. Document source/extension differences and known limitations.
10. Test Chrome and Firefox separately and record the evidence.

## Test layers

| Layer | Verifies | Does not prove by itself |
|---|---|---|
| Static checks | Syntax, manifests and source paths | Live behavior on YouTube |
| Unit tests | Matching, state, settings and helpers | Real YouTube DOM behavior |
| DOM integration tests | Representative renderers and page fragments | Resilience to every live YouTube change |
| Browser acceptance | Install, navigation, panel, modules and storage | Untested browser versions |
| Performance tests | Observer, CPU, memory and DOM cost | Every hardware/network condition |

## Acceptance checklist

- The extension installs in a clean profile.
- Only required permissions are requested.
- Supported YouTube home, watch, Shorts and Music surfaces behave as documented.
- Ctrl+Alt+Y opens and closes the panel.
- The panel remains usable at narrow viewport sizes and with keyboard navigation.
- Module toggles work without a page reload.
- Disabling a module removes its styles, DOM additions, listeners, observers and timers.
- SPA navigation does not create duplicate observers or repeated actions.
- Settings and subscription records survive extension reloads and upgrades.
- No uncaught errors appear in the console.
- Chrome and Firefox are tested separately.

## Subscription Settings acceptance

- Subscription Settings can be enabled independently, including when the stored list is empty.
- Scan navigates to the Subscriptions page when needed, collects rendered channel cards and shows progress.
- Stop cancels the scan without deleting existing records.
- TXT export includes channel name, handle and ID when available, using UTF-8.
- Highlighter and subscriptions-only filtering remain disabled until settings are enabled and a non-empty list is ready.
- Turning Subscription Settings off disables dependent modules.
- An incomplete DOM scan never prunes existing records.

## dev.16 owner acceptance record

The project owner tested dev.16 and reported no panel opening/closing or visual-use defects. Under the owner's explicit acceptance rule, newly added behavior without negative feedback is recorded as working in that test. The browser and browser version were not specified, so Chrome/Firefox acceptance is not inferred.

## dev.17 verification plan

- Automatic Like: 1–99 validation, compact input, Total Counter and small reset; no debug option.
- Subscription Settings: module toggle, scan, stop, open Subscriptions page, TXT export and dependent-module gating.
- Comments Beside Video: recommendations height limit and independent vertical scrolling.
- Hide Feed Ads: statement banner, mealbar dialogs and Skip clicks only while an ad is active and the button is enabled.
- Hide Shorts: feed cards/shelves and guide/mini-guide navigation entries.
- Verify cleanup after disabling modules.
- Install and upgrade separately in Chrome and Firefox; confirm settings and subscription records remain intact.

Unskippable pre-roll ads are not considered blocked. Network-layer filtering needs a separate DNR architecture and narrow rules; broad YouTube request blocking may break playback. The subscription DOM scan does not replace InnerTube continuation pagination, iframe fallback or scheduled synchronization.

CI 47542325710 passed for code commit `40fa3d29e814c7c764fe8e7848cd7d4d0b22970f8583e00f324ef8ec6444f5a4`: `npm run check`, 66/66 tests, Chrome/Firefox builds and both artifacts. Chrome artifact [15941817616](https://api.github.com/repos/efem360/YouTube-Master-Hub/actions/artifacts/15941817616/zip); Firefox artifact [15941982500](https://api.github.com/repos/efem360/YouTube-Master-Hub/actions/artifacts/15941982500/zip). Live acceptance remains pending.

## dev.22 test scope

The new `dev22-feature-pack.test.mjs` checks syntax, registration, manifest entries, local wallpaper storage, read-only API usage and panel category presentation for the four modules. These tests do not prove live YouTube DOM behavior. CI has not yet run for this commit.

## dev.41 Anti-Translate review and acceptance boundary

The module exposes five independent default-off options (title, description, chapters, thumbnail, audio). Automated tests currently assert source patterns and default values; they do not execute a representative YouTube DOM or prove live behavior. Before acceptance, test each option independently, option-off restoration, SPA navigation, player replacement, missing original metadata, audio-track API absence, module stop/start and observer/timer cleanup in Chrome and Firefox. The current observer watches the full document subtree; measure its callback volume and narrow its root/filter if possible. Verify a standalone userscript/source mapping or explicitly document why the dual-delivery rule is not applicable.

See [CHANGELOG.md](../CHANGELOG.md) for the version history.
