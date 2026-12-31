# Project Roadmap

<a href="../README.md"><img src="../docs/assets/readme/document-strip.svg" width="620" alt="efem360 YouTube Master Hub" /></a>

**Original dev.41 development integration record:** three reviewed changes were combined on the dev.40 development branch. [#113](https://github.com/efem360/YouTube-Master-Hub/issues/113) scopes Legacy YouTube Interface small-player CSS, delayed resize/alignment and main-world helper to a current visible Watch player, rejecting retained/hidden/zero-sized players on Shorts; 10 failing baseline cases and one preserved case now all pass (11/11). This is a controlled layout leak, not proof of the reported Shorts first-frame freeze cause. [#114](https://github.com/efem360/YouTube-Master-Hub/issues/114) serializes per-tab background icon writes, rejects obsolete visibility/storage/removed-tab responses, preserves branded passive default for unknown documents and existing current-error single-size fallback; baseline 1/11 → 11/11. Actual toolbar appearance remains unverified for this version. The requested optional Comment Channel Names feature from [PR #109](https://github.com/efem360/YouTube-Master-Hub/pull/109) is incorporated by scoped six-path source diff plus the reviewed lifecycle correction. It uses public same-origin YouTube channel metadata without credentials, not legal-name inference, keeps the handle on failed lookup, restores only still-owned text on recycle/disable, and remains off by default. Four isolated lifecycle cases failed before correction and pass after; the original feature PR remains separate and open. Total 26/26 targeted combined regressions, 587/587 automated tests, source checks and both builds passed. SponsorBlock, DeArrow and current stored preferences remain unchanged. No actual user account, media playback, external service or new actual browser test was used. Hosted CI and actual native installation remain separate. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) all 35, [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) and the actual missing-icon field check [#112](https://github.com/efem360/YouTube-Master-Hub/issues/112) remain open.

**Dev.40 development record ([#112](https://github.com/efem360/YouTube-Master-Hub/issues/112)):** the user reported most thumbnail cards have no DeArrow icon in both Chrome and Firefox (version, surface and fallback setting unconfirmed). In a controlled 12-card fixture with default random fallback, successful empty branding and eligible native images, only two initial durations were ready; ten later duration-text updates produced no new icons (2/12). The existing observer now reschedules the owning card when valid native duration text arrives for random fallback with no owned cover. Same fixture reaches 12/12 controls, one per card, at the expected 30-second timestamp. Original fallback, disabled thumbnails, unrelated/invalid text, existing cover and accepted community thumbnail behavior remain unchanged. A title-only card gaining a cover retains its existing button and explicit original-view choice. Four focused cases (three baseline failures, one preserved success), 561/561 automated tests, source check and both builds passed. No new observer, network permission, endpoint or other module change; SponsorBlock unchanged. This is a controlled cause of missing icons, not confirmation of the user's exact live conditions or proof of #61 resolution. [Dev.40 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52804443703) passed; native installation remains separate. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) all 35 and [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) remain open.

**Dev.39 development record ([#111](https://github.com/efem360/YouTube-Master-Hub/issues/111), #29 item 35):** a controlled lifecycle fixture found that Hide Masthead left its stylesheet in a retired head, did not recover after direct removal, and could delete an unrelated same-ID style on stop. The exact existing opacity/hover/focus-within CSS is unchanged. Direct child-list observation of document/html/head now preserves the owned stylesheet across head and document-root replacement, late head, cloned heads and same-task teardown; copied owned styles are removed and foreign styles retained. No extra full-document subtree or polling. Five scenarios failed on dev.38 and passed on this candidate; 557/557 automated tests, source checks and both builds passed. This is controlled stylesheet identity and teardown evidence, not actual CSS-engine rendering, physical keyboard, narrow screen or live acceptance. No other module, DeArrow, SponsorBlock, background or settings behavior changed. [Dev.39 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52801063428) passed; native installation remains separate. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) all 35 and [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) remain open.

**Dev.38 development record ([#110](https://github.com/efem360/YouTube-Master-Hub/issues/110)):** the DeArrow random-cover helper previously sent two concurrent segment reads for the same video/existing duration key. A successful synthetic reply and a 503 reply produced inconsistent results, 20.5 s and 50 s for the same 50 s candidate. The shared in-flight lookup now uses one reply (20.5 s for both), reuses successful empty/nonempty ranges, leaves failures retryable and skips queued retired-route work. Late responses from retired routes cannot write the current cache; active slots remain held until their existing reply. Existing duration keys, categories, selection, caches, queue bounds, background and SponsorBlock behavior remain unchanged for successful single calls. Four of five controlled cases failed on dev.37; all five pass on the candidate, including existing distinct-key isolation. Source check, 552/552 local tests and both builds passed. No external requests, actual account, playback, vote or new native browser test. #61 field cause remains unproved; [Dev.38 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52798437512) passed; native installation remains separate. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) all 35 and [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) remain open.

**Dev.37 development record ([#108](https://github.com/efem360/YouTube-Master-Hub/issues/108)):** controlled same-URL DOM events exposed an outer app-root replacement that did not trigger a new scan or move the native image-load listener. A direct child-list observer on the ancestor chain now rebinds the existing scoped observer, handles a delayed app/body and restores detached card ownership even if the retired root was emptied. Same-root and connected card moves preserve ownership. No second document subtree or polling; both scopes and listener are disconnected at stop. Five new deterministic regressions failed on dev.36 and passed in this candidate; 547/547 automated tests, source checks and both builds passed. Existing test fixtures receive the browser observer capability; assertions are unchanged. SponsorBlock, background, queue and branding/thumbnail selection remain unchanged. No new real browser or live service verification; #61 field cause not established. [Dev.37 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52669978340) passed; native installation remains separate. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) all 35 and [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) remain open.

**Dev.36 development record ([#107](https://github.com/efem360/YouTube-Master-Hub/issues/107)):** in a deterministic network-free DOM-event fixture, a valid thumbnail response with neither a `load` nor an `error` event left the owned pending blob, two listeners and loading state unresolved. A 10-second decode deadline checks whether the requested image is actually displayed; otherwise the existing failure/retry path restores the native cover and releases its resources. Successful and cached loads and aborts cancel the deadline; exhausting every silent attempt leaves native imagery with no pending timer, blob or loading state. Three behavioral regressions, 542/542 automated tests and both builds passed. Existing request concurrency, retry delays, stored settings and SponsorBlock are unchanged. No new native browser or live service verification for this correction; the missing-event fixture is not evidence of the actual #61 field cause. [Dev.36 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52661713957) passed; native installation remains separate. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) all 35 and [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) remain open.

**Dev.35 development record ([#106](https://github.com/efem360/YouTube-Master-Hub/issues/106), [legacy review #101](https://github.com/efem360/YouTube-Master-Hub/issues/101)):** recover only the measurable useful thumbnail traffic correction from old #19. In a 125-card synthetic localhost fixture (120 distinct video IDs), actual Chromium 159 and Firefox 162 showed branding deduplication and peak 3, but 125 simultaneously awaiting thumbnail replies. A separate queue now limits thumbnail runtime requests to three per content-module instance, independently of branding/segment reads. It prioritizes deliberate user requests, then visible-at-enqueue cards, FIFO within tiers; already-started work is not preempted. Waiting aborted or retired owners are cleared or skipped before dispatch; active slots remain occupied until the existing reply/timeout. Both native engines measured peak 3 and preserved branding deduplication. On early stop just three requests had started and the other 122 were cancelled without dispatch. In a separate full drain all 125 decoded correctly, the manually selected queued card ran next, four synthetic original/community button transitions reused the decoded image with no extra request, and stop restored 125 native images with no controls or ownership markers. Four new automated queue tests and the existing lifecycle coverage passed; 539/539 tests and both builds passed. SponsorBlock, background transport, existing retry timings and stored preferences are unchanged. No external traffic, actual account or live YouTube content. This is per-instance protection, not a cross-tab/global guarantee or proof of #61's actual field cause. [Dev.35 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52647075511) passed; actual native installation remains separate. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) all 35 and [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) remain open.

**Legacy review disposition (#101):** all five review items are evaluated, not all live acceptance completed. Narrow corrections #103, #104, #105 and #106 are in the development sequence; old #20's optional per-card diagnostic snapshot/reset/copy was not a proved defect or necessary for this work. Existing general panel diagnostics and copy remain intact, with no added video-ID collection, telemetry or automatic sharing. The older branches remain historical; no broad old scheduler, metadata requests or hidden media rendering was imported.

**Dev.34 development record ([#105](https://github.com/efem360/YouTube-Master-Hub/issues/105), [legacy review #101](https://github.com/efem360/YouTube-Master-Hub/issues/101)):** recover the useful contribution acknowledgement correction from old #17/#18 without changing working automatic/manual skipping, mute, Undo, timing, segment processing or background transport. In controlled native Chromium 159 and Firefox 162 localhost tests, positive/category controls falsely displayed a saved checkmark while pending and after a synthetic HTTP 503 rejection. Retired identity work could also use the next route's video ID, and a delayed success could replace a newer notice. The correction presents a pending state until a positive acknowledgement, restores the label and retry on failure, captures the notice's video identity, and suppresses stale requests/confirmations. Native controlled checks confirmed rejected/successful replies, one request per pending same-button click, no stale identity request and no replaced newer notice. Four new behavioral tests passed; an existing category wiring assertion was adapted to the acknowledged handler. The exact local candidate passed 535/535 automated tests and both builds. Only the notice and acknowledgement action functions changed; all other SponsorBlock logic and the background file are byte-identical. No actual vote, user account, playback or external service request was used. The old automatic re-skip change is deliberately not imported; the existing working skip/mute/Undo behavior is preserved. [Dev.34 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52643454068) passed; actual native installation remains separate. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) all 35 and [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) remain open.

**Dev.33 development record ([#104](https://github.com/efem360/YouTube-Master-Hub/issues/104), [legacy review #101](https://github.com/efem360/YouTube-Master-Hub/issues/101)):** recover only the useful ranking correction from the old #16 draft. DeArrow's [official ranked selection](https://github.com/ajayyy/DeArrow/blob/c7510c336e7f0148f4e2cdb0ade872772841359f/src/dataFetching.ts#L57-L75) considers the first ranked thumbnail, and [the first ranked title](https://github.com/ajayyy/DeArrow/blob/c7510c336e7f0148f4e2cdb0ade872772841359f/src/dataFetching.ts#L156-L162). A controlled synthetic response containing an unlocked negative first entry and a later positive entry previously selected the lower-ranked title and timestamp despite original fallback. The correction considers only the first entry using the existing trust rule; it preserves locked and valid first entries, explicit original choices, zero timestamps, and the configured random fallback. Actual Chromium 159 and Firefox 162 synthetic localhost full-module tests reproduced the unwanted later title, blue image, controls and timestamp 42; after correction the rejected card retained its native title markup and red image with no marker, control or thumbnail request. Locked and valid first records still rendered exact titles and images; toggle and stop restored native values. Three new local tests passed, including the random fallback; 531/531 automated tests and both builds passed. No hidden media/canvas rendering, extra player metadata requests or title formatting from the old draft were imported. Those optional features are not established defects and remain outside this correction. No live service sample, user account, vote, playback or SponsorBlock change. [Dev.33 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52641758800) passed; actual installation remains separate; [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) and all 35 live items in [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) remain open.

**Dev.32 development record ([#103](https://github.com/efem360/YouTube-Master-Hub/issues/103), [legacy review #101](https://github.com/efem360/YouTube-Master-Hub/issues/101)):** the older #15 draft contained a useful unresolved response-reader discrepancy. With the existing video filter explicitly enabled, a synthetic HAR-shaped `get_watch` JSON fixture returned the established neutralized fields through `json()` but not through the native body stream, `arrayBuffer()` or cloned byte reader. A scoped bounded native-response transformation now gives those readers the same result. It only handles successful JSON `get_watch` responses, preserves the current transformation and configuration, returns the original response for retired requests, and retains the existing method wrapper when bounded reading cannot safely replace the body. Native Chromium 159 and Firefox 162 controlled localhost HTTP fixtures failed before and passed after for stream, bytes and clone; disabled and unrelated responses remained unchanged. URL/type/redirected and clone metadata were preserved in the tested interface. Seven new tests cover these paths, metadata, bounded reads and policy changes. The exact local build passed 528/528 automated tests and both builds. No live YouTube playback or ad sample was used, no network rule/default or SponsorBlock change was made, and no new release is authorized. [Hosted CI for dev.32](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52640302137) passed; actual installation remains a separate gate. [PR #96](https://github.com/efem360/YouTube-Master-Hub/pull/96) remains a development branch; [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) and all 35 live items in [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) remain open.

**Dev.31 development record ([#95](https://github.com/efem360/YouTube-Master-Hub/issues/95)):** real controlled Chromium 158 and Firefox 162 reproduced a same-video visible thumbnail clone retaining the community pixels while the physical toggle restored only a detached image. The scoped candidate adopts the current same-video visible image before toggle/stop, preserves the original `src`/`srcset`, protects it from late responses for the retired image, and clears retired ownership markers. Author and independent controlled native pixel tests passed same-video switching, replacement, late response and stop; the isolated functional candidate passed 521/521 automated tests and both browser builds. In a separate cross-video controlled scenario, both the dev.30 baseline and this candidate displayed interim blue before the new purple image after approximately 2.18 seconds; that is not claimed fixed. The integrated local dev.31 source passed the manifest/source check, 521/521 automated tests and both browser builds; actual Firefox 162 temporary replacement/fresh installation passed; [PR #96 CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52634770107) passed for the user-focused documentation reconciliation. The published dev.30 tag and assets are unchanged; actual YouTube cover issue #61 and all 35 live acceptance items #29 remain open.

**Post-release status, 30 December 2026:** `0.1.2-dev.30` is available as a [GitHub prerelease](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30); [PR #93](https://github.com/efem360/YouTube-Master-Hub/pull/93) was merged to main (release source `97b7c5d`). 518/518 automated tests, both browser builds, [CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933716), [main CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52619252207) and [full native Chrome installation/lifecycle](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933758) passed. Actual Firefox 162.0.2 temporary same-numeric replacement of dev.29 and fresh installation passed with saved preferences, pinning, physical keyboard and native restoration. These are actual installation and controlled regression results, not full live YouTube acceptance. Mozilla Firefox 0.1.2 (version record 6950611) is public: [official listing](https://addons.mozilla.org/addon/youtube-master-hub/), [public API](https://addons.mozilla.org/api/v5/addons/addon/youtube-master-hub/) and the verified [signed XPI download](https://addons.mozilla.org/firefox/downloads/file/5494609/youtube_master_hub-0.1.2.xpi). #62–92 were closed as resolved narrow regressions; the actual cover defect [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) and all 35 live acceptance items in [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) remain open (0/35 checked).

[Project home](../README.md) · [Documentation](../docs/SOURCE-CATALOG.md) · [Changelog](../CHANGELOG.md) · [Security](../SECURITY.md) · [Türkçe](ROADMAP.tr.md)

Priorities: dev.41 #113/#114 and PR #109, dev.40 #112, dev.39 #111, dev.38 #110, dev.37 #108, dev.36 #107, dev.35 #106, dev.34 #105, dev.33 #104, dev.32 #103 and dev.31 #95 integration/verification, legacy review outcomes in #101, the valid live cover sample (#61) and all 35 current live acceptance items in #29, including account/playback conditions and real-page performance. #22–28 and #62–92 are completed; cumulative dev.30 is published as a GitHub prerelease. Mozilla Firefox 0.1.2 (version record 6950611) is public: [official listing](https://addons.mozilla.org/addon/youtube-master-hub/), [public API](https://addons.mozilla.org/api/v5/addons/addon/youtube-master-hub/) and the verified [signed XPI download](https://addons.mozilla.org/firefox/downloads/file/5494609/youtube_master_hub-0.1.2.xpi).

**Last reconciled:** 2026-12-30. This document defines current priorities and open work. Historical release details belong in CHANGELOG.md.


**Current releases:** Firefox and [Edge](https://microsoftedge.microsoft.com/addons/detail/hbjpapdoflfmkmicdbgepaijghnkeoap) 0.1.2 are public; Opera is under store review. [Dev.41 PR #96](https://github.com/efem360/YouTube-Master-Hub/pull/96) is a separate development candidate (628/628 tests, both builds). See the [release guide](RELEASE.md) and [acceptance matrix](ACCEPTANCE.md).

**Historical release checkpoint, 30 December 2026:** `0.1.2-dev.30` is available as a [GitHub prerelease](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30); [PR #93](https://github.com/efem360/YouTube-Master-Hub/pull/93) was merged to main (release source `97b7c5d`). 518/518 automated tests, both browser builds, [CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933716), [main CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52619252207) and [full native Chrome installation/lifecycle](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933758) passed. Actual Firefox 162.0.2 temporary same-numeric replacement of dev.29 and fresh installation passed with saved preferences, pinning, physical keyboard and native restoration. These are actual installation and controlled regression results, not full live YouTube acceptance. Mozilla received numeric 0.1.2, version record 6950611; at this checkpoint it was awaiting review and the [public Firefox listing](https://addons.mozilla.org/addon/youtube-master-hub/) still showed 0.1.1. #62–92 were closed as resolved narrow regressions; the actual cover defect [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) and the 35 live acceptance items in [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) were outstanding at that checkpoint (0/35 checked).

**Previous verification record, 29 December 2026:** the frozen integrated local 0.1.2-dev.29 passed 514/514 automated tests and both browser builds. Firefox 162.0.2 temporary replacement from dev.28 and fresh-profile installation passed, preserving the extension ID, saved preferences, pinned module and physical keyboard controls. At that recorded checkpoint, full native Chrome installation acceptance and 34 of 35 live YouTube items remained open. At the next historical checkpoint, the live checklist had 35 unchecked items. See the [acceptance matrix](ACCEPTANCE.md) and [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29).

Priorities: #61 full cross-browser cover verification and all 37 outstanding acceptance checks (including Edge desktop and Android), account/playback conditions and real-page performance. #22–28 and #62–92 are completed narrow corrections; Dev.30 is published as a GitHub prerelease and Firefox 0.1.2 is public. Edge 0.1.2 is public; Opera review and the next stable release gates remain pending.

**Last reconciled:** 2026-12-31. This document defines current priorities and open work. Historical release details belong in CHANGELOG.md.

At main `fc3ee7f` after [PR #57](https://github.com/efem360/YouTube-Master-Hub/pull/57), 383 automated tests and both Chrome and Firefox builds passed ([main CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52539595770)). The earlier PR #30 results and the Cloud HTTP 403 are historical. Later signed-out live and controlled browser runs are recorded in issue #29; the recorded checkpoint had 34 acceptance boxes open; the current checklist contains 37 outstanding acceptance checks, including account-dependent and playback conditions. [Module verification](MODULES.md#dev57-regression-checks-in-pr-30) · [Issue #29](https://github.com/efem360/YouTube-Master-Hub/issues/29)

## Historical baseline — dev.57 on main

The dev.53–dev.56 line was consolidated through [PR #13](https://github.com/efem360/YouTube-Master-Hub/pull/13); dev.57 was merged through [PR #14](https://github.com/efem360/YouTube-Master-Hub/pull/14). CI [#48908434248](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48908434248) passed static checks, all automated tests, and Chrome/Firefox builds.

Completed source-code fixes:
- Premium-logo replacement now uses a Master Hub-owned SVG marker for idempotence instead of inferring logo identity from a single SVG path. This avoids treating a default logo variant as already modified; the original Premium userscript's target selector remains supported.
- Aligned SponsorBlock submission payloads with the official server rules: local user ID, correct full-video/point-of-interest time ranges, required description field, and server-generated accepted segment UUID. Added a chapter-title input.
- Aligned DeArrow with its official client: local user ID, official Alea random-frame algorithm, thumbnail-cache parameters, background-based image retrieval, and cache invalidation after submissions/votes.
- The old upload icon and legacy comment appearance are standalone modules. Rewrote the feature explanations and all 78 legacy appearance-setting descriptions in plain Turkish.
- Members-only filtering now recognizes YouTube's current camelCase badge markup and the membership-star SVG path, in addition to legacy selectors.
- The toolbar-triggered recovery probes for a live content script and reloads a completed YouTube tab only when its context is stale.
- A narrow third-party Googlevideo GET/XHR DNR rule was added without matching `media` requests; it is not a complete uBlock Origin engine integration.
- Seven temporary timers in Eski YouTube Arayüzü are registered for SPA cleanup and covered by regression tests.

Live acceptance and remaining work:
- Dev.57 adds a toolbar-triggered acknowledgement check and reload recovery for completed YouTube tabs whose content script no longer responds after an extension context invalidation. This is not a background auto-reload and does not interrupt ordinary tab switching.
- Video-ad blocking remains incomplete: Dev.57 adds a narrow GET/XHR rule based on a uBlock-style pattern, but the isolated uBlock Origin Rust/WASM prototype is still not running in a browser extension context. The new rule requires live playback regression testing.
- Verify the Premium logo on current YouTube in Chrome and Firefox.
- Perform a controlled end-to-end SponsorBlock test before any real public submission. No real community submission was made during this work; the official API contract and request code were reviewed.
- Test DeArrow titles, thumbnails, random frames, livestream handling and voting on real YouTube pages.
- Profile CPU/fan usage in a real browser. Source changes alone do not prove that the user's freezes or overheating are resolved.
- Continue extracting remaining independent appearance settings without losing saved preferences.
- Audit and remove remaining files only with dependency/test evidence. Old branches require a separate retention review before removal.
- Complete live acceptance for YouTube SPA navigation and module cleanup. CI is not a substitute for browser testing.

## Historical acceptance notes — dev.53

1. Verify auto-confirm installs no observer when disabled and only watches the popup container when enabled.
2. Test home playlist sorting against the current YouTube layout; confirm the six-second timeout cleans up when the selector is absent.
3. Inspect all module menus at normal and narrow panel widths; confirm labels, descriptions and controls remain readable.
4. Compare observer/timer counts before and after SPA navigation to ensure no lifecycle accumulation.
5. Measure real tab CPU/long-task behavior with the extension disabled, enabled, and Redux enabled.


- Anti-Translate has five default-off options. At the time of this historical record, checks were static. [PR #37](https://github.com/efem360/YouTube-Master-Hub/pull/37) later verified the page-data bridge in controlled native Chromium and Firefox and title restoration on signed-out Firefox. Full live dubbed-audio playback acceptance remains open.
- The dev.21 toolbar/import-marker failures are historical manual-test findings. Later browser regressions and signed-out test results are recorded in #29; full reacceptance is still separate.
- Current open work is tracked in this roadmap. Historical version movement is recorded in [CHANGELOG.md](../CHANGELOG.md).
Older dev.21–dev.24 priority records below are retained as historical acceptance context.

## Historical acceptance context — dev.41 Anti-Translate

The code-level defects identified during review have been corrected on the dev.41 branch:
- Each option restores only its own DOM/audio changes immediately when switched off.
- Thumbnail restoration preserves the original `src`, `srcset` and `sizes` attributes.
- The observer is bound to the watch page; it is not installed when all options are off, and cleanup disconnects it.
- Audio switching requires an explicit `audioIsDefault` signal and a known current track. A later user-selected track is not overridden.

Latest branch CI [48578388636](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48578388636) passed 202/202 automated tests and both browser builds. The tests include source-level regression assertions; they are not a full simulated-DOM or live YouTube acceptance suite.

Remaining acceptance gates:
1. Verify all five options on current Chrome and Firefox against original and auto-translated metadata, chapter changes, thumbnail variants and multiple audio tracks.
2. Confirm on live YouTube that `audioIsDefault` reliably identifies the original-language track. If it does not, leave audio unchanged rather than guessing.
3. Add behavior-level DOM tests for option rollback, SPA video changes, reused/replaced player nodes, missing metadata and cleanup.
4. Decide whether Anti-Translate is intentionally WebExtension-only or requires a supplied raw source and standalone userscript. The corresponding original source has not been provided; source parity cannot be fabricated.

## Priority 0 — dev.24 fix acceptance

The first source-level fixes are committed; CI passed 102/102 tests and both browser builds. Live YouTube acceptance and CPU profiling are pending. PR #5 head tracks dev.24. The blacklist now also matches exact UC channel IDs and watches late identity hydration. The wallpaper reapplies after SPA navigation, and the dislike badge reattaches to replaced native controls.

1. Verify blacklist hiding on Home, Search, comments and Shorts renderer types.
2. Use CPU profiling to confirm subscription filtering/highlighting process only affected inserted cards in mutation callbacks.
3. Test keyboard isolation in Chrome and Firefox with text input, Enter, Space, K/J/L/M and checkbox controls.
4. Test Premium logo with signed-in/signed-out state, delayed avatar hydration and SPA navigation.
5. Test live chat on first load, video navigation, user expansion and module disable.
6. Measure observer/timer/listener counts at startup, navigation and module enable/disable.
7. Do not mark dev.24 stable until these acceptance checks pass.

## Priority 1 — shared DOM and video lifecycle architecture

1. Build a shared DOM Mutation Bus inspired by YouTube Enhancer: shallow matching by default, explicit deep opt-in, attributeFilter and mandatory unsubscribe.
2. Build a shared route/video lifecycle manager; separate video ID changes, player DOM replacement and navigation.
3. Exact UC ID + handle + visible-name matching is implemented; alias merging and Shorts videoId-to-channelId learning remain.
4. Add exact videoId-to-channelId learned mapping for Shorts and fail-open behavior when identity is uncertain.
5. Add API request budget and route deduplication to dislike display; scoped native-button replacement observation landed in dev.24.
6. Test wallpaper storage quota, payload size, image decode, CSS persistence and SPA reapplication separately.

Repository comparisons and external research references are summarized in this roadmap and the existing source catalog.

## Priority 0 — dev.23 performance and behavior acceptance

The code-level hotfix adds incremental DOM processing, module-specific storage synchronization and panel keyboard isolation. CI passed 101/101 tests and both browser builds. This is not live browser acceptance or a measured CPU profile.

1. Measure CPU/fan behavior on YouTube home, watch, Shorts and search pages.
2. Verify that blacklist rules hide only the selected channel's video cards, comments and Shorts.
3. Verify whitelist exemptions across the same renderer types.
4. Confirm that typing in panel text fields does not trigger Space/K/J/L or other YouTube player shortcuts.
5. Verify dislike count placement and latency on normal videos and Shorts, including API timeout and SPA navigation.
6. Enable features one at a time and measure CPU deltas to isolate remaining load.
7. Record Chrome and Firefox acceptance separately. CI does not replace live testing.

## Priority 0 — dev.21 acceptance blockers

1. **Toolbar icon state**
   - Panel visible + Hub active: open icon.
   - Panel hidden + Hub active: closed icon.
   - Hub passive: passive icon.
   - Each YouTube tab must reflect its own panel visibility; switching tabs must not reuse another tab's state.
   - Worker startup, tab activation, navigation and panel visibility events must converge on the actual state.
   - Verify each state in Chrome and Firefox.

2. **Backup import-difference markers**
   - Parse the backup's app version correctly.
   - Show red markers only for modules/settings introduced after the backup version.
   - Normal installation, ordinary version upgrades and routine panel use must not create markers.
   - Verify first open, panel close, tab refresh and cross-tab scenarios against the defined lifecycle.
   - Historical manual result: markers did not appear; this condition required correction and reacceptance.

3. **Other-tab control placement**
   - Quick Access, Shared API Key and Settings Import/Export must exist only in Other.
   - No duplicate or leaked controls may appear in Features.
   - Historical manual test showed these controls in Features as well.

4. **Cross-tab synchronization regression**
   - Historical manual test passed; propagation delay was observed.
   - Preserve module and setting synchronization; measure startup/activation delay.
   - Keep per-tab panel visibility separate from shared module/settings storage.

## Priority 1 — finish partial migrations

The following behaviors are marked partial in the current source inventory. Compare each against its source, then record tests and owner acceptance before marking complete.

### Subscription data and synchronization
- InnerTube browse continuation pagination and complete subscription collection.
- Authorization/header construction and request fallback.
- Iframe fallback.
- Safe removal only for channels conclusively confirmed unsubscribed.
- Source-defined periodic full synchronization and state checks.
- Current-channel subscription-state monitoring.
- Registered-channel listing, reset/resync and progress feedback.
- Legacy /c/ and /user/ identities plus ID/handle/name matching.
- Incomplete DOM scans or ambiguous API responses must never delete existing records.

### Subscriptions-only feed filter
- Full payload extraction, video-ID index and continuation support.
- Source transliteration/normalization variants.
- All source page types and filter controls.
- Unknown or ambiguous cards must remain visible.

### Members-only videos
- Compare source selectors and membership badge variants.
- Validate home, search, watch recommendations, playlists, Shorts, desktop/mobile, localization, dynamic updates and restoration.

### Move comments beside video
- Compare source selectors and responsive rules.
- Verify video/comments/recommendations dimensions, independent scrolling and narrow-screen fallback.
- Verify DOM/style cleanup when disabled.

### Automatic Like and Shorts Auto Skip
- Verify threshold, one action per video, counter and reset.
- Verify Shorts HUD position, progress, color thresholds, delay, SPA navigation and cleanup.
- Do not reintroduce the debug UI that was explicitly removed.

### Feed promotions and Shorts
- Verify statement banners, mealbar and feed renderers.
- Click Skip only when a player ad is active and the Skip control is enabled.
- Do not claim unskippable ads are blocked.
- Test Shorts cards/shelves and navigation entries on desktop and mobile.

## Priority 2 — remaining source-derived extension features

The dev.22 pack now includes Blacklist Manager, Tabbed Watch Layout, local wallpaper and read-only Return YouTube Dislike display. Remaining candidates, subject to technical, privacy, permission and YouTube compatibility review:

1. AI content filter.
2. Auto-summarize / Ask automation.
3. YouTube Music controls (separate large feature package).
4. Resolve commenter channel names.
5. Safe age-restriction behavior only if it can avoid third-party account/session credential forwarding.

Autoplay prevention and default live-chat collapse were previously removed from the active panel scope and deferred. They are not current features; reconsideration requires an explicit scope decision.

## Out of scope

Standalone Tampermonkey scripts are part of the dual-delivery workflow, but they are not injected into or executed by the WebExtension. Original inputs, standalone userscripts and extension modules remain separate artifacts.

## Final completion gate

- Every actual source behavior has a source-to-module mapping.
- Partial migrations are complete or explicitly excluded.
- Automated tests pass.
- Chrome and Firefox packages build.
- Every feature is live-tested in both browsers.
- Upgrade, storage preservation, cleanup and performance are verified.
- README, changelog, feature inventory, architecture, development, roadmap, source catalog and release documents match the actual code and acceptance evidence.

A CI pass or archived source file alone does not make a feature complete.


## Post-dev.22 priorities

1. Live-test the four dev.22 modules in Chrome and Firefox: blacklist matching/cleanup, tabbed DOM relocation/restoration, local image persistence, and RYD API CORS/DOM placement.
2. Retest toolbar icons, import-difference markers and Other-tab control placement after the dev.22 code fixes.
3. Review the existing [module inventory](MODULES.md) and source catalog before selecting any additional feature; classify usefulness, overlap, permissions and risk, then implement only selected items one at a time.
4. Verify upgrades, storage preservation, cleanup and performance in both browsers.
5. Keep Age Restriction Bypass excluded unless account/session credential forwarding can be removed entirely.


## Historical repository and branch inventory — 10 December 2026

- Main commit at that checkpoint: `9b89eecd01fb90641bf4eeb4899288af3d8dfd0e1c52bfa37446645e2b37a8e1`.
- There were no open PRs at that checkpoint. All 10 branches outside `main` were re-compared.
- PRs #2, #3, #8 and #9 were merged. PR #1 has exactly the same head commit as merged PR #2.
- All 11 changed paths in PR #4 are included in the merged file scope of PR #8.
- Of the changed paths in PRs #5 and #6, 67/77 and 70/80 respectively are included in PR #8; the remaining 10 documentation paths are included in PR #9.
- All 20 changed paths in PR #7 are included in PR #8.
- All 11 changed paths in `dev/0.1.0-dev.20` and all 68 changed paths in `fix/dev24-stability` overlap the merged file scope of PR #8 or #9.
- This establishes that no unique changed file path remains outside the merged main work; it does not claim byte-for-byte identity of every old line. The later merged implementations are authoritative.
- At that checkpoint, the ten historical non-main branches had no unique file paths identified for preservation. Branch retention or deletion is evaluated separately against current commits and active PRs. [GitHub Branches](https://github.com/efem360/YouTube-Master-Hub/branches).

## Permanent development policy

- `main` is the integration branch; focused changes use short-lived development branches and review through pull requests.
- Merge only after required checks and review; stable deployment follows a separate release gate.
- Do not create new Markdown files by default. Update only the existing document affected by the change; do not duplicate the same information across documents.
- A standalone Tampermonkey script is not a default deliverable; create one only when explicitly requested or clearly required by scope.

## Priority order

1. **P0 — live acceptance:** test Anti-Translate, members-only filtering, RYD, SponsorBlock/DeArrow, ad protection and panel behavior in current Chrome/Firefox.
2. **P1 — source parity:** locate the original Anti-Translate source or record an explicit exception.
3. **P1 — feature parity:** finish subscription synchronization, subscriptions-only filtering and remaining SponsorBlock/DeArrow work against the existing inventory.
4. **P1 — performance:** measure CPU, long tasks, heap and observers on Home/Watch/Search/Shorts.
5. **P2 — release:** do not publish a GitHub Release until live acceptance, checksums and user-facing packages are ready.
