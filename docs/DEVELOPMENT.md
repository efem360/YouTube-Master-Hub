# Development, Testing and CI

**Current dev.39 development candidate ([#111](https://github.com/efem360/YouTube-Master-Hub/issues/111), #29 item 35):** a controlled lifecycle fixture found that Hide Masthead left its stylesheet in a retired head, did not recover after direct removal, and could delete an unrelated same-ID style on stop. The exact existing opacity/hover/focus-within CSS is unchanged. Direct child-list observation of document/html/head now preserves the owned stylesheet across head and document-root replacement, late head, cloned heads and same-task teardown; copied owned styles are removed and foreign styles retained. No extra full-document subtree or polling. Five scenarios failed on dev.38 and passed on this candidate; 557/557 automated tests, source checks and both builds passed. This is controlled stylesheet identity and teardown evidence, not actual CSS-engine rendering, physical keyboard, narrow screen or live acceptance. No other module, DeArrow, SponsorBlock, background or settings behavior changed. Hosted CI and native installation remain separate. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) all 35 and [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) remain open.

**Dev.38 development record ([#110](https://github.com/efem360/YouTube-Master-Hub/issues/110)):** the DeArrow random-cover helper previously sent two concurrent segment reads for the same video/existing duration key. A successful synthetic reply and a 503 reply produced inconsistent results, 20.5 s and 50 s for the same 50 s candidate. The shared in-flight lookup now uses one reply (20.5 s for both), reuses successful empty/nonempty ranges, leaves failures retryable and skips queued retired-route work. Late responses from retired routes cannot write the current cache; active slots remain held until their existing reply. Existing duration keys, categories, selection, caches, queue bounds, background and SponsorBlock behavior remain unchanged for successful single calls. Four of five controlled cases failed on dev.37; all five pass on the candidate, including existing distinct-key isolation. Source check, 552/552 local tests and both builds passed. No external requests, actual account, playback, vote or new native browser test. #61 field cause remains unproved; [Dev.38 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52798437512) passed; native installation remains separate. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) all 35 and [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) remain open.

**Dev.37 development record ([#108](https://github.com/efem360/YouTube-Master-Hub/issues/108)):** controlled same-URL DOM events exposed an outer app-root replacement that did not trigger a new scan or move the native image-load listener. A direct child-list observer on the ancestor chain now rebinds the existing scoped observer, handles a delayed app/body and restores detached card ownership even if the retired root was emptied. Same-root and connected card moves preserve ownership. No second document subtree or polling; both scopes and listener are disconnected at stop. Five new deterministic regressions failed on dev.36 and passed in this candidate; 547/547 automated tests, source checks and both builds passed. Existing test fixtures receive the browser observer capability; assertions are unchanged. SponsorBlock, background, queue and branding/thumbnail selection remain unchanged. No new real browser or live service verification; #61 field cause not established. [Dev.37 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52669978340) passed; native installation remains separate. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) all 35 and [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) remain open.

**Dev.36 development record ([#107](https://github.com/efem360/YouTube-Master-Hub/issues/107)):** in a deterministic network-free DOM-event fixture, a valid thumbnail response with neither a `load` nor an `error` event left the owned pending blob, two listeners and loading state unresolved. A 10-second decode deadline checks whether the requested image is actually displayed; otherwise the existing failure/retry path restores the native cover and releases its resources. Successful and cached loads and aborts cancel the deadline; exhausting every silent attempt leaves native imagery with no pending timer, blob or loading state. Three behavioral regressions, 542/542 automated tests and both builds passed. Existing request concurrency, retry delays, stored settings and SponsorBlock are unchanged. No new native browser or live service verification for this correction; the missing-event fixture is not evidence of the actual #61 field cause. [Dev.36 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52661713957) passed; native installation remains separate. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) all 35 and [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) remain open.

**Dev.35 development record ([#106](https://github.com/efem360/YouTube-Master-Hub/issues/106), [legacy review #101](https://github.com/efem360/YouTube-Master-Hub/issues/101)):** recover only the measurable useful thumbnail traffic correction from old #19. In a 125-card synthetic localhost fixture (120 distinct video IDs), actual Chromium 159 and Firefox 162 showed branding deduplication and peak 3, but 125 simultaneously awaiting thumbnail replies. A separate queue now limits thumbnail runtime requests to three per content-module instance, independently of branding/segment reads. It prioritizes deliberate user requests, then visible-at-enqueue cards, FIFO within tiers; already-started work is not preempted. Waiting aborted or retired owners are cleared or skipped before dispatch; active slots remain occupied until the existing reply/timeout. Both native engines measured peak 3 and preserved branding deduplication. On early stop just three requests had started and the other 122 were cancelled without dispatch. In a separate full drain all 125 decoded correctly, the manually selected queued card ran next, four synthetic original/community button transitions reused the decoded image with no extra request, and stop restored 125 native images with no controls or ownership markers. Four new automated queue tests and the existing lifecycle coverage passed; 539/539 tests and both builds passed. SponsorBlock, background transport, existing retry timings and stored preferences are unchanged. No external traffic, actual account or live YouTube content. This is per-instance protection, not a cross-tab/global guarantee or proof of #61's actual field cause. [Dev.35 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52647075511) passed; actual native installation remains separate. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) all 35 and [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) remain open.

**Legacy review disposition (#101):** all five review items are evaluated, not all live acceptance completed. Narrow corrections #103, #104, #105 and #106 are in the development sequence; old #20's optional per-card diagnostic snapshot/reset/copy was not a proved defect or necessary for this work. Existing general panel diagnostics and copy remain intact, with no added video-ID collection, telemetry or automatic sharing. The older branches remain historical; no broad old scheduler, metadata requests or hidden media rendering was imported.

**Dev.34 development record ([#105](https://github.com/efem360/YouTube-Master-Hub/issues/105), [legacy review #101](https://github.com/efem360/YouTube-Master-Hub/issues/101)):** recover the useful contribution acknowledgement correction from old #17/#18 without changing working automatic/manual skipping, mute, Undo, timing, segment processing or background transport. In controlled native Chromium 159 and Firefox 162 localhost tests, positive/category controls falsely displayed a saved checkmark while pending and after a synthetic HTTP 503 rejection. Retired identity work could also use the next route's video ID, and a delayed success could replace a newer notice. The correction presents a pending state until a positive acknowledgement, restores the label and retry on failure, captures the notice's video identity, and suppresses stale requests/confirmations. Native controlled checks confirmed rejected/successful replies, one request per pending same-button click, no stale identity request and no replaced newer notice. Four new behavioral tests passed; an existing category wiring assertion was adapted to the acknowledged handler. The exact local candidate passed 535/535 automated tests and both builds. Only the notice and acknowledgement action functions changed; all other SponsorBlock logic and the background file are byte-identical. No actual vote, user account, playback or external service request was used. The old automatic re-skip change is deliberately not imported; the existing working skip/mute/Undo behavior is preserved. [Dev.34 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52643454068) passed; actual native installation remains separate. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) all 35 and [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) remain open.

**Dev.33 development record ([#104](https://github.com/efem360/YouTube-Master-Hub/issues/104), [legacy review #101](https://github.com/efem360/YouTube-Master-Hub/issues/101)):** recover only the useful ranking correction from the old #16 draft. DeArrow's [official ranked selection](https://github.com/ajayyy/DeArrow/blob/c7510c336e7f0148f4e2cdb0ade872772841359f/src/dataFetching.ts#L57-L75) considers the first ranked thumbnail, and [the first ranked title](https://github.com/ajayyy/DeArrow/blob/c7510c336e7f0148f4e2cdb0ade872772841359f/src/dataFetching.ts#L156-L162). A controlled synthetic response containing an unlocked negative first entry and a later positive entry previously selected the lower-ranked title and timestamp despite original fallback. The correction considers only the first entry using the existing trust rule; it preserves locked and valid first entries, explicit original choices, zero timestamps, and the configured random fallback. Actual Chromium 159 and Firefox 162 synthetic localhost full-module tests reproduced the unwanted later title, blue image, controls and timestamp 42; after correction the rejected card retained its native title markup and red image with no marker, control or thumbnail request. Locked and valid first records still rendered exact titles and images; toggle and stop restored native values. Three new local tests passed, including the random fallback; 531/531 automated tests and both builds passed. No hidden media/canvas rendering, extra player metadata requests or title formatting from the old draft were imported. Those optional features are not established defects and remain outside this correction. No live service sample, user account, vote, playback or SponsorBlock change. [Dev.33 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52641758800) passed; actual installation remains separate; [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) and all 35 live items in [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) remain open.

**Dev.32 development record ([#103](https://github.com/efem360/YouTube-Master-Hub/issues/103), [legacy review #101](https://github.com/efem360/YouTube-Master-Hub/issues/101)):** the older #15 draft contained a useful unresolved response-reader discrepancy. With the existing video filter explicitly enabled, a synthetic HAR-shaped `get_watch` JSON fixture returned the established neutralized fields through `json()` but not through the native body stream, `arrayBuffer()` or cloned byte reader. A scoped bounded native-response transformation now gives those readers the same result. It only handles successful JSON `get_watch` responses, preserves the current transformation and configuration, returns the original response for retired requests, and retains the existing method wrapper when bounded reading cannot safely replace the body. Native Chromium 159 and Firefox 162 controlled localhost HTTP fixtures failed before and passed after for stream, bytes and clone; disabled and unrelated responses remained unchanged. URL/type/redirected and clone metadata were preserved in the tested interface. Seven new tests cover these paths, metadata, bounded reads and policy changes. The exact local build passed 528/528 automated tests and both builds. No live YouTube playback or ad sample was used, no network rule/default or SponsorBlock change was made, and no new release is authorized. [Hosted CI for dev.32](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52640302137) passed; actual installation remains a separate gate. [PR #96](https://github.com/efem360/YouTube-Master-Hub/pull/96) remains a development branch; [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) and all 35 live items in [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) remain open.

**Dev.31 development record ([#95](https://github.com/efem360/YouTube-Master-Hub/issues/95)):** real controlled Chromium 158 and Firefox 162 reproduced a same-video visible thumbnail clone retaining the community pixels while the physical toggle restored only a detached image. The scoped candidate adopts the current same-video visible image before toggle/stop, preserves the original `src`/`srcset`, protects it from late responses for the retired image, and clears retired ownership markers. Author and independent controlled native pixel tests passed same-video switching, replacement, late response and stop; the isolated functional candidate passed 521/521 automated tests and both browser builds. In a separate cross-video controlled scenario, both the dev.30 baseline and this candidate displayed interim blue before the new purple image after approximately 2.18 seconds; that is not claimed fixed. The integrated local dev.31 source passed the manifest/source check, 521/521 automated tests and both browser builds; actual Firefox 162 temporary replacement/fresh installation passed; [PR #96 CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52634770107) passed for the user-focused documentation reconciliation. The published dev.30 tag and assets are unchanged; actual YouTube cover issue #61 and all 35 live acceptance items #29 remain open.

**Partial live Dev.31 verification:** signed-out Firefox 162.0.2 official public search, 14 native cards, at 1280×814 and 680×814. #22 voice-search control 40×40 → hidden 0×0 → native 40×40; #14 classic 2013 logo 123×56 → 102×66.05 → native 123×56; all five favicon href/rel/sizes values restored exactly. No account, microphone or playback action. Current Chrome and signed-in/Premium coverage remain open; neither checklist item is closed.

**Partial live DeArrow Dev.31 verification (30 December 2026):** in signed-out Firefox 162.0.2 public YouTube search, the official DeArrow demo video QjjpDhHh_QI supplied a valid decoded visible community image. With title/thumbnail replacement enabled and contribution disabled, four physical mouse clicks on the same card switched community → original → community → original → community. The repeated community and native pixel samples matched their respective prior samples; the original native URL and cached community blob were retained. The first stop assertion encountered a detached browser element reference. In a separate real Firefox run on 30 December, the same visible 500×280 card switched community → original → community through physical clicks; the community decoded at 1280×720 and the original at 720×404. Disabling the module and reselecting the current native image confirmed its exact original URL and original pixel hash, with no remaining controls or original/applied ownership markers. No account, playback, votes or submissions. Live Chrome, other surfaces, repeat coverage and the intermittent field symptom remain open.

**Post-release status, 30 December 2026:** `0.1.2-dev.30` is available as a [GitHub prerelease](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30); [PR #93](https://github.com/efem360/YouTube-Master-Hub/pull/93) was merged to main (release source `97b7c5d`). 518/518 automated tests, both browser builds, [CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933716), [main CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52619252207) and [full native Chrome installation/lifecycle](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933758) passed. Actual Firefox 162.0.2 temporary same-numeric replacement of dev.29 and fresh installation passed with saved preferences, pinning, physical keyboard and native restoration. These are actual installation and controlled regression results, not full live YouTube acceptance. Mozilla Firefox 0.1.2 (version record 6950611) is public: [official listing](https://addons.mozilla.org/addon/youtube-master-hub/), [public API](https://addons.mozilla.org/api/v5/addons/addon/youtube-master-hub/) and the verified [signed XPI download](https://addons.mozilla.org/firefox/downloads/file/5494609/youtube_master_hub-0.1.2.xpi). #62–92 were closed as resolved narrow regressions; the actual cover defect [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) and all 35 live acceptance items in [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) remain open (0/35 checked).

**Previous verification record, 29 December 2026:** the frozen integrated local 0.1.2-dev.29 passed 514/514 automated tests and both browser builds. Firefox 162.0.2 temporary replacement from dev.28 and fresh-profile installation passed, preserving the extension ID, saved preferences, pinned module and physical keyboard controls. At that recorded checkpoint, full native Chrome installation acceptance and 34 of 35 live YouTube items remained open. The current live checklist now has 35 open items. See the [acceptance matrix](ACCEPTANCE.md) and [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29).

Reproduce the original defect in a controlled fixture first; after the correction, rerun the same repro, affected normal behavior and teardown/restoration, then build both packages. Run `npm run check`, `npm test`, `npm run build:chrome`, `npm run build:firefox`. Actual installation and live YouTube checks are separate gates; missing targets are recorded as B. Keep the [acceptance matrix](ACCEPTANCE.md) and #29 synchronized.

> **Historical baseline (2026-12-12):** `main` · `0.1.0-dev.57` · consolidated by [PR #14](https://github.com/efem360/YouTube-Master-Hub/pull/14). CI [#48908434248](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48908434248) passed static checks, tests and Chrome/Firefox builds. Live YouTube acceptance is tracked separately.

## Repository workflow

`main` is the only working branch. Routine changes are committed directly to `main`; do not create feature/fix branches or pull requests unless a technical constraint or an explicit user request requires one. Update only the existing document affected by a change. Do not create a new Markdown file unless no existing document can hold genuinely independent reference material. A standalone Tampermonkey script is optional and is produced only when explicitly requested or required by the feature scope.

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

Import-difference indicators are separate from release-specific new-feature badges. A successful import of an older backup enables differences for modules/settings introduced after the backup version, scoped to the current build. Closing or reopening the panel does not clear them; a later build or a new import changes their scope. Backups contain portable settings and local data, not live toolbar toggle requests, diagnostic probes/acknowledgements, previous import indicators, or browser preference rollback ownership. Import recomputes difference indicators from the backup version instead of replaying session state.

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

The module exposes five independent default-off options (title, description, chapters, thumbnail, audio). Audio resolution now handles direct and nested track descriptors, corrects inverted `isDefault` flags when a unique top-level marker is available, prefers non-auto-dubbed tracks and passes the full track object. Shorts player support, video-ID scoping and restore behavior that does not override later user track changes are implemented. CI [48575074114](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48575074114) passed 206/206 tests and both browser builds.

Tests include focused resolver unit cases plus source assertions for the remaining module behavior; they do not execute the live YouTube DOM/player. Before acceptance, test each option in current Chrome/Firefox, including inverted default flags, Shorts, SPA video navigation, missing metadata, absent audio APIs, module stop/start and observer/timer cleanup. The standalone userscript/source mapping is still missing; locate the original input or document an explicit exception.

See [CHANGELOG.md](../CHANGELOG.md) for the version history.

## Historical implementation notes — dev.53 panel feedback fixes

- Removed short/truncated descriptions from inside module setting cards. Selecting a category bubble shows its category explanation, and selecting a setting bubble shows that setting's full description only in the `by Robot efem360` information area.
- Reduced the legacy YouTube UI category navigation to two columns and tightened setting-card minimum height and padding.
- Panel and viewport geometry is captured once on pointerdown. Pointermove no longer reads layout dimensions; movement uses `requestAnimationFrame` and `translate3d`.
- CI [48850596248](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48850596248) passed 235/235 tests, static checks, and Chrome/Firefox builds.
- These changes do not replace live YouTube browser acceptance. Verify explanation selection, narrow panel widths and drag smoothness in the actual browser.
