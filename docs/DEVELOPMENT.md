# Development, Testing and CI

<a href="../README.md"><img src="../docs/assets/readme/document-strip.svg" width="620" alt="efem360 YouTube Master Hub" /></a>

[Project home](../README.md) · [Documentation](../docs/SOURCE-CATALOG.md) · [Changelog](../CHANGELOG.md) · [Security](../SECURITY.md) · [Türkçe](DEVELOPMENT.tr.md)


**Current releases:** Firefox and [Edge](https://microsoftedge.microsoft.com/addons/detail/hbjpapdoflfmkmicdbgepaijghnkeoap) 0.1.2 are public; Opera is under store review. [Dev.41 PR #96](https://github.com/efem360/YouTube-Master-Hub/pull/96) is a separate development candidate (628/628 tests, both builds). See the [release guide](RELEASE.md) and [acceptance matrix](ACCEPTANCE.md).

**Historical release checkpoint, 30 December 2026:** `0.1.2-dev.30` is available as a [GitHub prerelease](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30); [PR #93](https://github.com/efem360/YouTube-Master-Hub/pull/93) was merged to main (release source `97b7c5d`). 518/518 automated tests, both browser builds, [CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933716), [main CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52619252207) and [full native Chrome installation/lifecycle](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933758) passed. Actual Firefox 162.0.2 temporary same-numeric replacement of dev.29 and fresh installation passed with saved preferences, pinning, physical keyboard and native restoration. These are actual installation and controlled regression results, not full live YouTube acceptance. Mozilla received numeric 0.1.2, version record 6950611; at this checkpoint it was awaiting review and the [public Firefox listing](https://addons.mozilla.org/addon/youtube-master-hub/) still showed 0.1.1. #62–92 were closed as resolved narrow regressions; the actual cover defect [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) and the 35 live acceptance items in [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) were outstanding at that checkpoint (0/35 checked).

**Previous verification record, 29 December 2026:** the frozen integrated local 0.1.2-dev.29 passed 514/514 automated tests and both browser builds. Firefox 162.0.2 temporary replacement from dev.28 and fresh-profile installation passed, preserving the extension ID, saved preferences, pinned module and physical keyboard controls. At that recorded checkpoint, full native Chrome installation acceptance and 34 of 35 live YouTube items remained open. At the next historical checkpoint, the live checklist had 35 unchecked items. See the [acceptance matrix](ACCEPTANCE.md) and [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29).

Reproduce the original defect in a controlled fixture first; after the correction, rerun the same repro, affected normal behavior and teardown/restoration, then build both packages. Run `npm run check`, `npm test`, `npm run build:chrome`, `npm run build:firefox`. Actual installation and live YouTube checks are separate gates; missing targets are recorded as B. Keep the [acceptance matrix](ACCEPTANCE.md) and #29 synchronized.

> **Historical baseline (2026-12-12):** `main` · `0.1.0-dev.57` · consolidated by [PR #14](https://github.com/efem360/YouTube-Master-Hub/pull/14). CI [#48908434248](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48908434248) passed static checks, tests and Chrome/Firefox builds. Live YouTube acceptance is tracked separately.

## Repository workflow

`main` is the integration branch. Prepare focused changes on short-lived development branches and verify them through pull requests. Merge after review and successful required checks; development PRs do not authorize stable releases or store submissions. Update only the existing document affected by a change. Do not create a new Markdown file unless no existing document can hold genuinely independent reference material. A standalone Tampermonkey script is optional and is produced only when planned as a separate deliverable or required by the feature scope.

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

Record a successful command only when its output or CI result is available. Build output is written to ignored `dist/chrome/` and `dist/firefox/` directories.

## Extension context lifecycle

An extension update or reload can invalidate the content-script execution context in already-open YouTube tabs. Once invalidated, that script cannot restore its extension API bindings or re-register runtime listeners. Storage errors are normalized to a single recovery message; refresh the affected YouTube tab to inject a fresh content script. Do not implement retry loops against a permanently invalid context.

Panel state messages are tab-scoped: the content script reports visibility and active state with its sender tab identity, and the background worker updates that tab's toolbar icon/title. A tab switch must not reuse another tab's visibility state. On worker startup and tab activation/navigation, the background requests the active tab's current panel state instead of assuming the default icon. Extension storage is shared across tabs: module enablement changes are applied through each tab's module manager, and modules reload changed settings when their in-memory values differ. Panel position, pinned modules, the shared API key and import-difference marker state are also propagated to other open tabs.

## Import-difference indicators

Import-difference indicators are separate from release-specific new-feature badges. A successful import of an older backup enables differences for modules/settings introduced after the backup version, scoped to the current build. Closing or reopening the panel does not clear them; a later build or a new import changes their scope. Backups contain portable settings and local data, not live toolbar toggle requests, diagnostic probes/acknowledgements, previous import indicators, or browser preference rollback ownership. Import recomputes difference indicators from the backup version instead of replaying session state.

## Source migration workflow

1. Read the complete source file and its source-catalog entry.
2. Record version, provenance, match patterns, grants, connect hosts, storage keys, update URLs and external dependencies. Preserve verified source provenance, original license and attribution notices; follow third-party terms where they apply. Review external code and network behavior before integration.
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

## dev.16 historical manual acceptance record

The recorded dev.16 manual test found no panel opening/closing or visual-use defects in the tested conditions. Absence of feedback is not a pass for untested scenarios. Browser and version were not recorded, so full Chrome/Firefox acceptance remains separate.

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

The module exposes five independent default-off options (title, description, chapters, thumbnail, audio). Audio resolution now handles direct and nested track descriptors, corrects inverted `isDefault` flags when a unique top-level marker is available, prefers non-auto-dubbed tracks and passes the full track object. Shorts player support, video-ID scoping and restore behavior that does not override later user track changes are implemented. CI [48575074114](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48575074114) passed 206/206 tests and both browser builds.

Tests include focused resolver unit cases plus source assertions for the remaining module behavior; they do not execute the live YouTube DOM/player. Before acceptance, test each option in current Chrome/Firefox, including inverted default flags, Shorts, SPA video navigation, missing metadata, absent audio APIs, module stop/start and observer/timer cleanup. The standalone userscript/source mapping is still missing; locate the original input or document an explicit exception.

See [CHANGELOG.md](../CHANGELOG.md) for the version history.

## Historical implementation notes — dev.53 panel feedback fixes

- Removed short/truncated descriptions from inside module setting cards. Selecting a category bubble shows its category explanation, and selecting a setting bubble shows that setting's full description only in the `by Robot efem360` information area.
- Reduced the legacy YouTube UI category navigation to two columns and tightened setting-card minimum height and padding.
- Panel and viewport geometry is captured once on pointerdown. Pointermove no longer reads layout dimensions; movement uses `requestAnimationFrame` and `translate3d`.
- CI [48850596248](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48850596248) passed 235/235 tests, static checks, and Chrome/Firefox builds.
- These changes do not replace live YouTube browser acceptance. Verify explanation selection, narrow panel widths and drag smoothness in the actual browser.
