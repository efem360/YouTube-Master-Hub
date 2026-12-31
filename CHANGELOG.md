# Changelog

<a href="./README.md"><img src="./docs/assets/readme/document-strip.svg" width="620" alt="efem360 YouTube Master Hub" /></a>

[Project home](./README.md) · [Documentation](./docs/SOURCE-CATALOG.md) · [Security](./SECURITY.md) · [Türkçe](./CHANGELOG.tr.md)

## 0.1.2-dev.41 — Development candidate

**Development follow-up, 31 December 2026 (not released):** Three additional controlled native Firefox 162.0.2 regressions were verified. Disable Autoplay revalidates the current channel preview before pausing (retained channel media on synthetic Shorts: 0.000043s paused → 1.135s playing); DeArrow restores exact responsive raw src/srcset attributes for fallback, absent and empty src (0/3 → 3/3, physical toggle and stop), including native hydration; Shorts auto-skip rebinds after same-URL root replacement and restores retired loop/HUD (Next 0 → 1 after the original silent test video ends). 633/633 local automated tests and both builds passed. [Previous 632-test CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52876646999) passed. These are controlled local results, not reproduction of the user’s exact live issue or full current Chrome/Firefox/Edge acceptance. Store 0.1.2 packages and stable version remain unchanged.

**Current dev.41 development candidate:** three reviewed changes were combined on the dev.40 development branch. [#113](https://github.com/efem360/YouTube-Master-Hub/issues/113) scopes Legacy YouTube Interface small-player CSS, delayed resize/alignment and main-world helper to a current visible Watch player, rejecting retained/hidden/zero-sized players on Shorts; 10 failing baseline cases and one preserved case now all pass (11/11). This is a controlled layout leak, not proof of the reported Shorts first-frame freeze cause. [#114](https://github.com/efem360/YouTube-Master-Hub/issues/114) serializes per-tab background icon writes, rejects obsolete visibility/storage/removed-tab responses, preserves branded passive default for unknown documents and existing current-error single-size fallback; baseline 1/11 → 11/11. Actual toolbar appearance remains unverified for this version. The requested optional Comment Channel Names feature from [PR #109](https://github.com/efem360/YouTube-Master-Hub/pull/109) is incorporated by scoped six-path source diff plus the reviewed lifecycle correction. It uses public same-origin YouTube channel metadata without credentials, not legal-name inference, keeps the handle on failed lookup, restores only still-owned text on recycle/disable, and remains off by default. Four isolated lifecycle cases failed before correction and pass after; the original feature PR remains separate and open. Total 26/26 targeted combined regressions, 587/587 automated tests, source checks and both builds passed. SponsorBlock, DeArrow and current stored preferences remain unchanged. No actual user account, media playback, external service or new actual browser test was used. Hosted CI and actual native installation remain separate. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) all 35, [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) and the actual missing-icon field check [#112](https://github.com/efem360/YouTube-Master-Hub/issues/112) remain open.

## 0.1.2-dev.40 — Development candidate

**Dev.40 development record ([#112](https://github.com/efem360/YouTube-Master-Hub/issues/112)):** the user reported most thumbnail cards have no DeArrow icon in both Chrome and Firefox (version, surface and fallback setting unconfirmed). In a controlled 12-card fixture with default random fallback, successful empty branding and eligible native images, only two initial durations were ready; ten later duration-text updates produced no new icons (2/12). The existing observer now reschedules the owning card when valid native duration text arrives for random fallback with no owned cover. Same fixture reaches 12/12 controls, one per card, at the expected 30-second timestamp. Original fallback, disabled thumbnails, unrelated/invalid text, existing cover and accepted community thumbnail behavior remain unchanged. A title-only card gaining a cover retains its existing button and explicit original-view choice. Four focused cases (three baseline failures, one preserved success), 561/561 automated tests, source check and both builds passed. No new observer, network permission, endpoint or other module change; SponsorBlock unchanged. This is a controlled cause of missing icons, not confirmation of the user's exact live conditions or proof of #61 resolution. [Dev.40 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52804443703) passed; native installation remains separate. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) all 35 and [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) remain open.

## 0.1.2-dev.39 — Development candidate

**Dev.39 development record ([#111](https://github.com/efem360/YouTube-Master-Hub/issues/111), #29 item 35):** a controlled lifecycle fixture found that Hide Masthead left its stylesheet in a retired head, did not recover after direct removal, and could delete an unrelated same-ID style on stop. The exact existing opacity/hover/focus-within CSS is unchanged. Direct child-list observation of document/html/head now preserves the owned stylesheet across head and document-root replacement, late head, cloned heads and same-task teardown; copied owned styles are removed and foreign styles retained. No extra full-document subtree or polling. Five scenarios failed on dev.38 and passed on this candidate; 557/557 automated tests, source checks and both builds passed. This is controlled stylesheet identity and teardown evidence, not actual CSS-engine rendering, physical keyboard, narrow screen or live acceptance. No other module, DeArrow, SponsorBlock, background or settings behavior changed. [Dev.39 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52801063428) passed; native installation remains separate. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) all 35 and [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) remain open.

## 0.1.2-dev.38 — Development candidate

**Dev.38 development record ([#110](https://github.com/efem360/YouTube-Master-Hub/issues/110)):** the DeArrow random-cover helper previously sent two concurrent segment reads for the same video/existing duration key. A successful synthetic reply and a 503 reply produced inconsistent results, 20.5 s and 50 s for the same 50 s candidate. The shared in-flight lookup now uses one reply (20.5 s for both), reuses successful empty/nonempty ranges, leaves failures retryable and skips queued retired-route work. Late responses from retired routes cannot write the current cache; active slots remain held until their existing reply. Existing duration keys, categories, selection, caches, queue bounds, background and SponsorBlock behavior remain unchanged for successful single calls. Four of five controlled cases failed on dev.37; all five pass on the candidate, including existing distinct-key isolation. Source check, 552/552 local tests and both builds passed. No external requests, actual account, playback, vote or new native browser test. #61 field cause remains unproved; [Dev.38 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52798437512) passed; native installation remains separate. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) all 35 and [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) remain open.

## 0.1.2-dev.37 — Development candidate

**Dev.37 development record ([#108](https://github.com/efem360/YouTube-Master-Hub/issues/108)):** controlled same-URL DOM events exposed an outer app-root replacement that did not trigger a new scan or move the native image-load listener. A direct child-list observer on the ancestor chain now rebinds the existing scoped observer, handles a delayed app/body and restores detached card ownership even if the retired root was emptied. Same-root and connected card moves preserve ownership. No second document subtree or polling; both scopes and listener are disconnected at stop. Five new deterministic regressions failed on dev.36 and passed in this candidate; 547/547 automated tests, source checks and both builds passed. Existing test fixtures receive the browser observer capability; assertions are unchanged. SponsorBlock, background, queue and branding/thumbnail selection remain unchanged. No new real browser or live service verification; #61 field cause not established. [Dev.37 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52669978340) passed; native installation remains separate. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) all 35 and [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) remain open.

## 0.1.2-dev.36 — Development candidate

**Dev.36 development record ([#107](https://github.com/efem360/YouTube-Master-Hub/issues/107)):** in a deterministic network-free DOM-event fixture, a valid thumbnail response with neither a `load` nor an `error` event left the owned pending blob, two listeners and loading state unresolved. A 10-second decode deadline checks whether the requested image is actually displayed; otherwise the existing failure/retry path restores the native cover and releases its resources. Successful and cached loads and aborts cancel the deadline; exhausting every silent attempt leaves native imagery with no pending timer, blob or loading state. Three behavioral regressions, 542/542 automated tests and both builds passed. Existing request concurrency, retry delays, stored settings and SponsorBlock are unchanged. No new native browser or live service verification for this correction; the missing-event fixture is not evidence of the actual #61 field cause. [Dev.36 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52661713957) passed; native installation remains separate. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) all 35 and [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) remain open.

## 0.1.2-dev.35 — Development candidate

**Dev.35 development record ([#106](https://github.com/efem360/YouTube-Master-Hub/issues/106), [legacy review #101](https://github.com/efem360/YouTube-Master-Hub/issues/101)):** recover only the measurable useful thumbnail traffic correction from old #19. In a 125-card synthetic localhost fixture (120 distinct video IDs), actual Chromium 159 and Firefox 162 showed branding deduplication and peak 3, but 125 simultaneously awaiting thumbnail replies. A separate queue now limits thumbnail runtime requests to three per content-module instance, independently of branding/segment reads. It prioritizes deliberate user requests, then visible-at-enqueue cards, FIFO within tiers; already-started work is not preempted. Waiting aborted or retired owners are cleared or skipped before dispatch; active slots remain occupied until the existing reply/timeout. Both native engines measured peak 3 and preserved branding deduplication. On early stop just three requests had started and the other 122 were cancelled without dispatch. In a separate full drain all 125 decoded correctly, the manually selected queued card ran next, four synthetic original/community button transitions reused the decoded image with no extra request, and stop restored 125 native images with no controls or ownership markers. Four new automated queue tests and the existing lifecycle coverage passed; 539/539 tests and both builds passed. SponsorBlock, background transport, existing retry timings and stored preferences are unchanged. No external traffic, actual account or live YouTube content. This is per-instance protection, not a cross-tab/global guarantee or proof of #61's actual field cause. [Dev.35 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52647075511) passed; actual native installation remains separate. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) all 35 and [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) remain open.

**Legacy review disposition (#101):** all five review items are evaluated, not all live acceptance completed. Narrow corrections #103, #104, #105 and #106 are in the development sequence; old #20's optional per-card diagnostic snapshot/reset/copy was not a proved defect or necessary for this work. Existing general panel diagnostics and copy remain intact, with no added video-ID collection, telemetry or automatic sharing. The older branches remain historical; no broad old scheduler, metadata requests or hidden media rendering was imported.

## 0.1.2-dev.34 — Development candidate

**Dev.34 development record ([#105](https://github.com/efem360/YouTube-Master-Hub/issues/105), [legacy review #101](https://github.com/efem360/YouTube-Master-Hub/issues/101)):** recover the useful contribution acknowledgement correction from old #17/#18 without changing working automatic/manual skipping, mute, Undo, timing, segment processing or background transport. In controlled native Chromium 159 and Firefox 162 localhost tests, positive/category controls falsely displayed a saved checkmark while pending and after a synthetic HTTP 503 rejection. Retired identity work could also use the next route's video ID, and a delayed success could replace a newer notice. The correction presents a pending state until a positive acknowledgement, restores the label and retry on failure, captures the notice's video identity, and suppresses stale requests/confirmations. Native controlled checks confirmed rejected/successful replies, one request per pending same-button click, no stale identity request and no replaced newer notice. Four new behavioral tests passed; an existing category wiring assertion was adapted to the acknowledged handler. The exact local candidate passed 535/535 automated tests and both builds. Only the notice and acknowledgement action functions changed; all other SponsorBlock logic and the background file are byte-identical. No actual vote, user account, playback or external service request was used. The old automatic re-skip change is deliberately not imported; the existing working skip/mute/Undo behavior is preserved. [Dev.34 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52643454068) passed; actual native installation remains separate. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) all 35 and [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) remain open.

## 0.1.2-dev.33 — Development candidate

**Dev.33 development record ([#104](https://github.com/efem360/YouTube-Master-Hub/issues/104), [legacy review #101](https://github.com/efem360/YouTube-Master-Hub/issues/101)):** recover only the useful ranking correction from the old #16 draft. DeArrow's [official ranked selection](https://github.com/ajayyy/DeArrow/blob/c7510c336e7f0148f4e2cdb0ade872772841359f/src/dataFetching.ts#L57-L75) considers the first ranked thumbnail, and [the first ranked title](https://github.com/ajayyy/DeArrow/blob/c7510c336e7f0148f4e2cdb0ade872772841359f/src/dataFetching.ts#L156-L162). A controlled synthetic response containing an unlocked negative first entry and a later positive entry previously selected the lower-ranked title and timestamp despite original fallback. The correction considers only the first entry using the existing trust rule; it preserves locked and valid first entries, explicit original choices, zero timestamps, and the configured random fallback. Actual Chromium 159 and Firefox 162 synthetic localhost full-module tests reproduced the unwanted later title, blue image, controls and timestamp 42; after correction the rejected card retained its native title markup and red image with no marker, control or thumbnail request. Locked and valid first records still rendered exact titles and images; toggle and stop restored native values. Three new local tests passed, including the random fallback; 531/531 automated tests and both builds passed. No hidden media/canvas rendering, extra player metadata requests or title formatting from the old draft were imported. Those optional features are not established defects and remain outside this correction. No live service sample, user account, vote, playback or SponsorBlock change. [Dev.33 hosted CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52641758800) passed; actual installation remains separate; [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) and all 35 live items in [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) remain open.

## 0.1.2-dev.32 — Development candidate

**Dev.32 development record ([#103](https://github.com/efem360/YouTube-Master-Hub/issues/103), [legacy review #101](https://github.com/efem360/YouTube-Master-Hub/issues/101)):** the older #15 draft contained a useful unresolved response-reader discrepancy. With the existing video filter explicitly enabled, a synthetic HAR-shaped `get_watch` JSON fixture returned the established neutralized fields through `json()` but not through the native body stream, `arrayBuffer()` or cloned byte reader. A scoped bounded native-response transformation now gives those readers the same result. It only handles successful JSON `get_watch` responses, preserves the current transformation and configuration, returns the original response for retired requests, and retains the existing method wrapper when bounded reading cannot safely replace the body. Native Chromium 159 and Firefox 162 controlled localhost HTTP fixtures failed before and passed after for stream, bytes and clone; disabled and unrelated responses remained unchanged. URL/type/redirected and clone metadata were preserved in the tested interface. Seven new tests cover these paths, metadata, bounded reads and policy changes. The exact local build passed 528/528 automated tests and both builds. No live YouTube playback or ad sample was used, no network rule/default or SponsorBlock change was made, and no new release is authorized. [Hosted CI for dev.32](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52640302137) passed; actual installation remains a separate gate. [PR #96](https://github.com/efem360/YouTube-Master-Hub/pull/96) remains a development branch; [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) and all 35 live items in [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) remain open.

## 0.1.2-dev.31 — Development build (local evaluation)

**Dev.31 development record ([#95](https://github.com/efem360/YouTube-Master-Hub/issues/95)):** real controlled Chromium 158 and Firefox 162 reproduced a same-video visible thumbnail clone retaining the community pixels while the physical toggle restored only a detached image. The scoped candidate adopts the current same-video visible image before toggle/stop, preserves the original `src`/`srcset`, protects it from late responses for the retired image, and clears retired ownership markers. Author and independent controlled native pixel tests passed same-video switching, replacement, late response and stop; the isolated functional candidate passed 521/521 automated tests and both browser builds. In a separate cross-video controlled scenario, both the dev.30 baseline and this candidate displayed interim blue before the new purple image after approximately 2.18 seconds; that is not claimed fixed. The integrated local dev.31 source passed the manifest/source check, 521/521 automated tests and both browser builds; actual Firefox 162 temporary replacement/fresh installation passed; [PR #96 CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52634770107) passed for the user-focused documentation reconciliation. The published dev.30 tag and assets are unchanged; actual YouTube cover issue #61 and all 35 live acceptance items #29 remain open.

- Mozilla Firefox 0.1.2 (version record 6950611) is public: [official listing](https://addons.mozilla.org/addon/youtube-master-hub/), [public API](https://addons.mozilla.org/api/v5/addons/addon/youtube-master-hub/) and the verified [signed XPI download](https://addons.mozilla.org/firefox/downloads/file/5494609/youtube_master_hub-0.1.2.xpi).

## 0.1.2-dev.30 — Cumulative GitHub prerelease

- DeArrow native card-title ownership ([#91](https://github.com/efem360/YouTube-Master-Hub/issues/91)): controlled native Chromium and Firefox fixtures reproduced loss of the original title's child markup after switching title display or stopping the module. The scoped candidate preserves the actual native title nodes and their current hydration/replacement identity, restores only the content it owns, and leaves the thumbnail path unchanged. Independent review reproduced a copied active title retaining the community text after the card was restored or stopped. The revised title layer preserves the actual retired native children, restores the corresponding cloned native markup to the current title, and captures fresh hydrated children rather than reviving stale text. Both real controlled engines and independent physical tests passed same-task clone/click/stop, original-mode clone, fresh same-text markup, retired-node cleanup and unchanged decoded cover pixels. The existing watch-title interoperation with Anti-Translate passed all four enable/disable orders in each engine. The isolated functional candidate passed 516/516 tests and both builds. The exact integrated candidate passed 518/518 tests and both builds, including the Chrome version policy tests. The functional module is byte-identical in source and both packages; actual Firefox 162.0.2 temporary dev.29→dev.30 replacement and fresh installation passed, including saved preferences, pin, physical keyboard and native restoration. Chrome prepare-only passed at the local freeze; later [actual native Chrome installation and lifecycle CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933758) passed. This is a controlled title fix, not proof that the separately reported real live cover defect [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) is resolved.

- Native Chromium installation gate ([#92](https://github.com/efem360/YouTube-Master-Hub/issues/92)): the same numeric 0.1.2 developer build is now permitted only for an explicitly distinct valid development display label, as a manual unpacked replacement. Higher numeric upgrades remain strictly checked; runtime manifest identity and native browser assertions remain required. The stale prepare-only report has been removed and new generated reports are excluded from source control. Two policy tests and independent boundary checks passed; actual native Chrome installation [CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933758) subsequently passed.

**Current project status — 31 December 2026:** Firefox 0.1.2 is [public on Mozilla Add-ons](https://addons.mozilla.org/addon/youtube-master-hub/). The [GitHub Dev.30 prerelease](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30) remains the published development package; Edge 0.1.2 is [public on Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/hbjpapdoflfmkmicdbgepaijghnkeoap); Opera 0.1.2 remains under store review. [Dev.41 PR #96](https://github.com/efem360/YouTube-Master-Hub/pull/96) is a separate unmerged development candidate; [CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52868380869) passed 628/628 automated tests and both builds. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) is currently closed in GitHub, but its checklist remains 0/37 checked (35 feature checks plus Edge desktop and Android gates); closure is not acceptance. [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) remains open. The next stable release requires full acceptance and the documented release gates.

**Historical release checkpoint, 30 December 2026:** `0.1.2-dev.30` is available as a [GitHub prerelease](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30); [PR #93](https://github.com/efem360/YouTube-Master-Hub/pull/93) was merged to main (release source `97b7c5d`). 518/518 automated tests, both browser builds, [CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933716), [main CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52619252207) and [full native Chrome installation/lifecycle](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933758) passed. Actual Firefox 162.0.2 temporary same-numeric replacement of dev.29 and fresh installation passed with saved preferences, pinning, physical keyboard and native restoration. These are actual installation and controlled regression results, not full live YouTube acceptance. Mozilla received numeric 0.1.2, version record 6950611; at this checkpoint it was awaiting review and the [public Firefox listing](https://addons.mozilla.org/addon/youtube-master-hub/) still showed 0.1.1. #62–92 were closed as resolved narrow regressions; the actual cover defect [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) and the 35 live acceptance items in [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) were outstanding at that checkpoint (0/35 checked). The published frozen source and earlier v0.1.2 evaluation archive remain immutable.

## 0.1.2-dev.29 — Development build (local evaluation only)

- DeArrow preference acknowledgement race ([#62](https://github.com/efem360/YouTube-Master-Hub/issues/62)): controlled native tests reproduced a delayed acknowledgement or a later rejected local save leaving the in-memory thumbnail preference inconsistent with the successfully persisted setting. The scoped correction serializes writes per preference, reconciles racing reads against the authoritative persisted value, preserves the last verified successful value on rejection, and refreshes active rendering only from verified preference state. Controlled native Chromium and Firefox author and independent tests passed delayed acknowledgement, concurrent and rejected saves, and original/community rendering restoration. The exact isolated candidate passed 514/514 tests and both builds. The exact integrated candidate passed 514/514 tests and both builds with byte-identical source and package module; actual Firefox 162.0.2 temporary dev.28→dev.29 replacement and fresh installation passed; the issue remains pending public-main integration/release. The separately reported real live DeArrow cover behavior ([#61](https://github.com/efem360/YouTube-Master-Hub/issues/61)) has not been conclusively diagnosed or accepted. No live account/media action or dev.29 publication is claimed. The cumulative dev.30 release is a separate authorized step pending verification.

## 0.1.2-dev.28 — Development build (local evaluation only)

- Hide Community Posts (#29 acceptance item 5): a controlled native fixture reproduced a mixed feed section being hidden when its independent media used a valid canonical watch/live/playlist/Shorts link rather than a recognized renderer. The scoped CSS candidate keeps sections containing independent supported YouTube media visible, while excluding media attached to the community post itself and avoiding matches based on external lookalikes, queries or fragments. Existing lifecycle and route behavior are unchanged. Controlled native Chromium and Firefox author and independent checks passed. The independent tests included 18 sections per engine: 10 genuine mixed sections remained visible, 8 post-only/negative wrappers collapsed, every post remained hidden in the feed, and nested/recycled/late media, dedicated Posts route, return and stop restored the expected native state. The exact isolated candidate passed 512/512 tests and both builds. The exact integrated candidate passed 512/512 tests and both builds; the functional module is byte-identical in source and both packages. Actual native Firefox temporary dev.27→dev.28 replacement and fresh installation passed with the same extension ID, seeded preferences, pinned module, physical keyboard checks and native module restoration. No actual site, account or media interaction occurred. The separate live cover issue remains unverified; no publication is claimed.

## 0.1.2-dev.27 — Development build (local evaluation only)

- Legacy comment appearance (#29 acceptance item 24): controlled native Chromium and Firefox fixtures reproduced three unscoped comment CSS IDs styling unrelated video controls, including controls exposed through a generic shadow root. The scoped candidate limits these appearance rules to the actual native comment structure while retaining the intended legacy comment presentation and restoration. Preliminary controlled native browser tests passed genuine comment elements and unrelated video-control negatives. Independent native Chromium and Firefox checks confirmed unrelated video/watch and generic app-shadow controls retained original order and margins, while genuine legacy/current/reply and nested comment-owned shadow controls retained intended layout. Moving the same nested control out of and back into a comment renderer updated styling natively; detach and stop removed owned styles and restored visible native elements. The exact isolated candidate passed 512/512 tests and both builds. The exact integrated candidate passed 512/512 tests and both builds; the functional module is byte-identical in source and both packages. Actual native Firefox temporary dev.26→dev.27 replacement and fresh installation passed with the same extension ID, seeded preferences, pinned module, physical keyboard checks and native module restoration. No real voting, playback or account action occurred; the separate live cover issue remains unverified. No publication is claimed.

## 0.1.2-dev.26 — Development build (local evaluation only)

- Old Upload Icon (#29 acceptance item 23): controlled native Chromium and Firefox fixtures reproduced the icon style being applied to an arbitrary first button in the top bar instead of the actual Create/Upload control. The scoped candidate targets recognized English and Turkish Create/Upload controls by exact accessible label or title, without altering sign-in, notifications or unrelated controls. Preliminary controlled native Chromium and Firefox checks passed the intended target and negative cases. Independent controlled native Chromium and Firefox checks verified a genuine Create button in the same renderer as an unrelated Notifications button, recognized EN/TR labels, accessible-label priority over stale titles, empty-label title fallback, signed-out and unknown controls, recycling, dark/light computed icon URLs, open shadow scope, removed detached shadow style and native identity/restoration. Unknown labels intentionally remain native. The exact isolated candidate passed 512/512 tests and both builds. The exact integrated candidate passed 512/512 tests and both builds; the functional module is byte-identical in source and both packages. Actual native Firefox temporary dev.25→dev.26 replacement and fresh installation passed with the same extension ID, seeded preferences, pinned module, physical keyboard checks and native module restoration. No upload, account action, live cover diagnosis or publication is claimed.

## 0.1.2-dev.25 — Development build (local evaluation only)

- Channel blacklist and allowlist settings: controlled native Chromium and Firefox fixtures reproduced a failed settings save changing the active card filter even though the stored list had not changed. The synthetic quick-add control could also leave visible state inconsistent after a rejected save. The scoped candidate serializes writes, applies only verified stored state, reconciles later reads and acknowledgements, and preserves native restoration when the module stops with a write pending. Initial controlled native Chromium and Firefox checks passed rejected saves, synthetic quick-add retry, ordered saves, remote-read reconciliation and stop behavior. Independent actual Firefox two-tab storage testing reproduced a lost update when a remote list was already stored but its read was delayed. The revised incremental quick-add obtains a fresh authoritative base, retains the confirmed remote channel and allowlist, avoids duplicate writes and does not write on failed reads. Explicit full replacement remains intentional. Both controlled native engines and independent actual Firefox verified the held-read case, rejection, merge, duplicate, failed-read and stop/restart behavior. The exact isolated candidate passed 512/512 tests and both builds. The optional playback block is byte-identical to the baseline. The exact integrated candidate passed 512/512 tests and both builds; the functional module is byte-identical in source and both packages. Actual native Firefox temporary dev.24→dev.25 replacement and fresh installation passed with the same extension ID, seeded preferences, pinned module, physical keyboard checks and native module restoration. No real account actions, live cover diagnosis or publication are claimed.

## 0.1.2-dev.24 — Development build (local evaluation only)

- Hide Shorts: controlled native Chromium and Firefox fixtures reproduced unrelated ordinary video cards disappearing when their URL query, fragment or an external lookalike contained the text `/shorts/`, while some absolute and protocol-relative YouTube Shorts links escaped the filter. The scoped CSS-only candidate matches the actual Shorts path on supported YouTube origins and handles the native Shorts menu variants; unrelated cards, mixed shelves and ordinary links remain visible. Initial controlled Chromium and Firefox checks passed native/absolute/protocol-relative paths, negative URL cases, recycled card identity and native restoration on stop. Independent review reproduced a false hide when a normal card had a secondary Shorts link. The revised CSS prioritizes recognizable primary title and thumbnail links, leaves conflicting recycled or unknown-primary mixed routes visible, and still hides primary Shorts with an unrelated secondary watch link. Both controlled Chromium and Firefox independently passed 26 cases including primary/secondary, mixed paths, recycling and restoration. The exact isolated candidate passed 508/508 tests and both builds. The exact integrated candidate passed 508/508 tests and both builds; the functional module is byte-identical in source and both packages. Actual native Firefox temporary dev.23→dev.24 replacement and fresh installation passed with the same extension ID, seeded preferences, pinned module, physical keyboard checks and native module restoration. Other module behavior is unchanged; the separate live cover issue remains unverified. No publication is claimed.

## 0.1.2-dev.23 — Development build (local evaluation only)

- Video, comments and recommendations layout (#29 acceptance item 10): controlled native Chromium and Firefox fixtures reproduced a copied watch-column or comment-aside wrapper retaining stale ownership and restoring the wrong comment node after switching to a narrow layout or disabling the module. The scoped candidate marks its owned wrappers, adopts the current native comment node when the layout is copied or replaced, and restores the native placement on narrow layout or stop without reviving a retired node. Initial controlled native Chromium and Firefox checks passed copied columns and aside, current native identity, narrow layout and stop restoration. Unrelated ad CSS, layout settings and other modules are unchanged. Independent review reproduced a primary-inner-only clone leaving the recorded placeholder detached so stop moved the current comment into the retired parent. The revised restoration resolves the current native primary position and adopts a fresh authoritative comment when one exists, rather than resurrecting a retired node. Both controlled native engines and independent mixed clone tests verified narrow/wide, whole-column and direct-aside replacements, primary rehydration and newer native comment precedence, synchronous clone/stop, exact order and native identity, zero stale marked wrappers/placeholders and preservation of unrelated elements. The exact isolated candidate passed 508/508 tests and both builds. The exact integrated candidate passed 508/508 tests and both builds; the tested functional module is byte-identical. Actual native Firefox temporary dev.22→dev.23 replacement and fresh installation passed with the same extension ID, seeded preferences, pinned module, physical keyboard checks and native module restoration. The separate live cover issue remains unverified; no publication is claimed.

## 0.1.2-dev.22 — Development build (local evaluation only)

- Members-only badge localization (#29): controlled native Chromium and Firefox fixtures reproduced uppercase structural membership labels in English, German and Spanish being missed because one Turkish-specific case-folding rule was used for all languages. The scoped helper correction recognizes the supported localized membership labels while preserving Turkish matching and negative cases. Initial native Chromium and Firefox checks passed the localized labels and dynamic badge hydration, without changes to the renderer ownership or DOM module. Independent native Chromium and Firefox before/after fixtures each verified 33 structural cards: 22 valid member badges hidden and 11 unrelated/public negatives visible, including mixed/uppercase EN/DE/ES, existing Turkish dotted/dotless variants, nonbreaking/fullwidth text and a public-title negative. Text-node-only badge hydration and clean stop restored native visibility. The membership DOM module and existing patterns are unchanged; only locale case folding and expanded regression assertions differ. The exact isolated candidate passed 504/504 tests and both builds. The exact integrated candidate passed 504/504 tests and both builds; functional helper bytes match the independently tested source. Actual native Firefox temporary dev.21→dev.22 replacement and fresh installation passed with the same extension ID, seeded preferences, pinned module, physical keyboard checks and native module restoration. The separate live cover issue remains unverified; no publication is claimed.

## 0.1.2-dev.21 — Development build (local evaluation only)

- Live Chat default-collapse preference: controlled native Chromium and Firefox fixtures reproduced a deliberate manual opening being reversed when the native state acknowledgement arrived about 80 ms later, and a same-video navigation echo incorrectly resetting the user's choice. The scoped candidate tracks the current native state and a bounded manual acknowledgement for that video. It applies the configured default collapse to a genuinely new watch/live video identity, without overriding a deliberate choice on the same video. Initial controlled native Chromium and Firefox scenarios passed delayed acknowledgement, same-video echo and new-video default behavior. Independent review also reproduced a late previous-video acknowledgement opening the next video, invalid/non-watch payload mutation, and opposite-order completion of a prior close and a current open. The revised source retains only one bounded retired acknowledgement on the same native chat alongside the current choice, distinguishes its own route default write, and reconciles crossed acknowledgements within the original one-second deadline without additional clicks. Native Chromium and Firefox and independent tests passed both physical acknowledgement orders, new-video reset, current manual choice, malformed/non-watch payloads, and prior same-video echo/stop/hydration scenarios. Late indistinguishable changes beyond the original deadline are not owned or automatically corrected until normal native data events; no indefinite observer. The exact isolated candidate passed 504/504 tests and both builds. The exact integrated candidate passed 504/504 tests and both builds; functional module bytes match the independently tested source. Actual native Firefox temporary dev.20→dev.21 replacement and fresh installation passed with the same extension ID, seeded preferences, pinned module, physical keyboard checks and native module restoration. No actual chat, playback or account interaction occurred. The separate live cover issue remains unverified; no publication is claimed.

## 0.1.2-dev.20 — Development build (local evaluation only)

- Viewer Mode (#29 acceptance item 26): controlled native Chromium and Firefox fixtures reproduced a copied creator-navigation row retaining the hidden ownership marker after being rehydrated as an ordinary navigation row. A same-origin absolute upload URL could also escape creator-link classification. The scoped candidate recognizes only validated creator destinations and cleans copied owned markers as the actual native row is rehydrated, while preserving ordinary navigation and external links. Initial controlled native Chromium and Firefox checks passed ordinary-row restoration, creator-target classification and module cleanup. Independent native Chromium and Firefox tests verified exact same-origin creator routes and Studio hostname, preserved unrelated external and lookalike destinations and ordinary creator-like labels, revealed rehydrated normal cloned rows, transferred ownership when moving standalone links into native rows, and restored native child identity and existing classes across reparent, detach/reinsert, same-task clone/stop and restart. All owned markers and styles are removed at stop; no navigation or account action occurred. The exact isolated candidate passed 498/498 tests and both builds with expanded existing regressions. This is a visual preference, not an account security boundary. The exact integrated candidate passed 498/498 tests and both builds with the functional module byte-identical to the tested source. Actual native Firefox temporary dev.19→dev.20 replacement and fresh installation passed with the same extension ID, seeded preferences, pinned module, physical keyboard checks and native module restoration. No real account interactions, live cover diagnosis or publication are claimed.

## 0.1.2-dev.19 — Development build (local evaluation only)

- View-progress auto-like settings (#29 acceptance item 3): controlled native Chromium and Firefox reproduced a threshold marker appearing while the module was disabled, and a failed settings save changing the marker to an unverified threshold. The settings-only candidate scopes marker visibility to the active module, serializes setting changes and updates the displayed threshold only from verified persisted state. Initial controlled native Chromium and Firefox tests passed with a paused local video and no like or playback interaction. The auto-like trigger block remains byte-identical; this change concerns settings and visual state, not the triggering behavior. Independent review also reproduced duplicated/cloned progress markers surviving stop, and actual two-tab Firefox storage where a local acknowledgement for 60 arrived after storage had been updated to and verified at 85. The revised marker owner uses scoped direct child-list observation and marked cleanup on stop; unrelated native elements are preserved. The revised settings readback retains the verified authoritative current threshold instead of a stale acknowledgement. Both native engines and independent tests passed clone/reparent, synchronous stop, late/rejected/serial settings, disabled marker absent and exact native node preservation; real temporary Firefox extension storage independently preserved 85 through late ACK60. Every video remained paused with no like button or interaction. The exact isolated candidate passed 498/498 tests and both builds. The exact integrated candidate passed 498/498 tests and both builds; the tested functional module is byte-identical. Actual native Firefox temporary dev.18→dev.19 replacement and fresh installation passed with the same extension ID, seeded preferences, pinned module, physical keyboard checks and native module restoration. The separate live cover issue has not been conclusively diagnosed; no live account actions or publication are claimed.

## 0.1.2-dev.18 — Development build (local evaluation only)

- Disable Autoplay: controlled native Chromium and Firefox reproduced an incorrect restore after player replacement. The module disabled an older native autoplay control that was on, then a new already-off control appeared at the same watch page; stopping the module incorrectly enabled the new control. The scoped candidate tracks the current native control and restores only the change it actually owns, not the remembered state of a retired control, an unknown native state or a later manual choice. Initial controlled native Chromium and Firefox checks passed player replacement, late state hydration, manual choices, detached/reinserted control and stop restoration. Existing playlist and Shorts logic is kept separate. Independent review additionally reproduced delayed native acknowledgement losing the undo, acknowledged control reuse after a native state reset, and an already-dispatched delayed undo crossing an immediate restart. The revised source uses a bounded acknowledgement tied to the exact control, original route and lifecycle, distinguishes its own disable and restore, and adopts a pending undo acknowledgement only on a valid restart. It cancels on external/manual actions, unknown state, route changes or replacement and does not repeat or click detached controls. Independent native Chromium and Firefox verified four timed restart combinations, known control reuse/reset and valid same-route reparent retaining the original undo; the exact isolated candidate passed 494/494 tests and both builds. Final controlled native repeats passed in both engines: connected click counts, delayed acknowledgement/stop/restart, route and unknown cancellations, acknowledged reuse, pure reparent and standalone playlist/Shorts/preview behavior. The exact integrated candidate passed 494/494 tests and both builds, with byte-identical tested module. Actual native Firefox temporary dev.17→dev.18 replacement and fresh installation passed with the same extension ID, seeded preferences, pinned module, physical keyboard checks and native module restoration. No real playback or account actions, live cover diagnosis or publication are claimed.

## 0.1.2-dev.17 — Development build (local evaluation only)

- Subscription settings and subscribed-channel highlighting (#29 acceptance item 7 and 8): controlled Chromium and Firefox fixtures reproduced an older asynchronous saved-list read completing after a newer read and overriding the current card visibility/highlighting state. The scoped candidate accepts only the latest relevant read, invalidates pending reads on stop, and retains the last successfully verified list when a read fails. Initial controlled native Chromium and Firefox checks passed out-of-order updates, failed-read recovery, and cleanup of the current rendered cards. Independent review also reproduced a newer saved-list event being lost while the initial read was pending. The revised source registers its listener before the initial read, advances startup when the latest generation settles, cancels pending startup on stop, removes the listener on initial failure and preserves a verified active list on read failure. Both controlled native engines and independent tests passed newest-Beta-before-old-Alpha startup bursts, late stale replies, stop/restart, active/startup failures, documented fail-open empty list, unknown publisher visibility, hydrated card and SPA updates, independent module stop and native restoration, zero writes. The isolated revised candidate passed 487/487 tests and both builds. The exact integrated candidate passed 487/487 tests and both builds; its functional modules match the independently tested source byte-for-byte. Actual native Firefox temporary dev.16→dev.17 replacement and fresh installation passed with the same extension ID, seeded preferences, pinned module, physical keyboard checks and native module restoration. No real subscription changes, live cover diagnosis or publication are claimed.

## 0.1.2-dev.16 — Development build (local evaluation only)

- Watch-layout visibility (#29 acceptance item 4) and tabbed view (#29 acceptance item 11): controlled native Chromium and Firefox reproduced loss of the owned stylesheets when YouTube's document head was replaced while comments were set to be removed and the tabbed layout was enabled. The modules still reported active state, but a physical comment-tab selection exposed the removed panel and the tab container reverted to the native display style. The scoped candidate retains the actual owned style nodes through head/child-list replacement, removes copied duplicates, and restores native layout on disable without broad attribute monitoring. Initial controlled native Chromium and Firefox checks passed stylesheet recovery, physical extension-tab selection, route changes, cloned head handling and independent stop/native-parent restoration. Independent review also reproduced a same-task head clone followed by immediate stop leaving cloned styles, and an unrelated same-ID stylesheet being removed. The revised guard tracks private module ownership, drains pending direct child-list records at stop, removes only its marked copies from current/retired heads and preserves unrelated CSS. Both controlled native engines and an independent three-clone race showed zero owned styles on stop, native parents restored, only the restarted module recovering its style, unrelated same-ID outline preserved, no automatic setting writes, and no post-stop re-enable. The isolated revised candidate passed 485/485 tests and both builds. The exact integrated candidate passed 485/485 tests and both builds, with the tested functional source matching package bytes. Actual native Firefox temporary dev.15→dev.16 replacement and fresh installation passed with the same extension ID, seeded preferences, pinned module, physical keyboard checks and native module restoration. No live cover diagnosis or new publication is claimed.

## 0.1.2-dev.15 — Development build (local evaluation only)

- Anti-Translate and DeArrow watch-title interaction: a controlled Chromium and Firefox fixture reproduced repeated title mutations when both modules claim a watch title, and the loss of native title markup after disabling them. The proposed narrow title-ownership correction coordinates the two modules so the community title remains stable, the original/community control continues to work, and the native title nodes are restored only when still owned. The controlled Chromium candidate passed both enable orders and both disable orders, explicit original/community selection, native title hydration and SPA identity changes with stable idle mutation counts, two mocked branding requests and no contribution writes. Both controlled native Chromium and Firefox passed all eight browser/order scenarios and 48 physical original/community clicks, including same-node SPA changes and exact native node recovery. Independent testing additionally confirmed a fresh native child with the same literal text as the community title is recognized by identity, preserved through physical toggles and returned on stop. No observer tug-of-war, extra branding request per video or storage writes occurred. The exact isolated candidate passed 483/483 tests and both builds. Four physical cover alternations also passed in both controlled engines, including exact installed Firefox with decoded pixels, two mocked thumbnail GETs, no hidden-sibling marker and native recovery. The thumbnail path was not changed. The exact integrated candidate passed 483/483 tests and both builds, with byte-identical tested functional modules; actual native Firefox temporary dev.14→dev.15 replacement and fresh installation passed with the same extension ID, seeded preferences, pinned module, physical keyboard checks and native module restoration. This addresses a controlled watch-title interaction, not the cause of the separately reported live cover problem. No new publication or full live YouTube acceptance is claimed.

## 0.1.2-dev.14 — Development build (local evaluation only)

- Legacy YouTube interface (#29 acceptance item 25), moving the autoplay control (`moveAutoplay`): a controlled native fixture reproduced a stale moved control after a same-URL replacement of the native player control. A physical click still invoked the detached original native element rather than the current control. The scoped correction rebinds the moved control to the current native owner and cleans up retired ownership without changing the separate autoplay setting. Independent review also reproduced stale moved state when only the native inner `aria-checked` child was replaced. The revised source observes child-list changes inside the current native control only, synchronizes a known state, leaves the native control visible when state is unknown, and remounts a single moved control after late hydration. Controlled native Chromium and Firefox verified physical clicks and keyboard use with exact current-control dispatch, inner state replacement, app clone/reparent, playlist and normal SPA, and native stop/reload restoration, without additional clicks or storage writes. The isolated revised candidate passed 480/480 tests and both builds; independent Chromium and Firefox testing of the byte-identical module confirmed the new state replacement, exact five user-triggered native calls, playlist and normal restoration, zero automatic clicks/writes, and no stale markers. The exact integrated candidate passed 480/480 tests and both builds. Actual native Firefox temporary dev.13→dev.14 replacement and fresh installation passed with the same extension ID, seeded preferences, pinned module, physical keyboard checks and native module restoration. No live account/playback changes or publication are claimed.

## 0.1.2-dev.13 — Development build (local evaluation only)

- Legacy YouTube interface (#29 acceptance item 25), view-count trimming (`trimViews`): controlled native Chromium and Firefox reproduced two issues in both layout modes. An already compact Turkish count, `1,2 Mn görüntüleme`, lost its unit and appeared as `1,2`; subsequent native text hydration left the displayed count stale. An unambiguously grouped count, `1.250.000 görüntüleme`, was not compacted as documented. The proposed correction uses conservative locale-aware conversion, retains existing compact and unknown units, follows scoped text/owner and SPA lifecycle changes, and restores the native view count on disable. The completed scoped correction also observes direct ancestor child-list changes through the document root: independent review reproduced a cloned `#primary-inner` leaving stale `5,2 Mn` and a hidden native `7.250.000` count. Controlled native Chromium and Firefox, both layouts, now preserve the correct `7,2 Mn` → `8,2 Mn` → `9,2 Mn` across ancestor cloning and reparenting with one replacement, no retired ownership markers and no storage writes. Turkish and English grouped values, ambiguous input, source/metadata cloning, SPA updates, and native stop/reload restore passed. The isolated functional candidate passed 477/477 tests and both builds. Independent testing of the exact module confirmed all four browser/layout combinations and the complete ancestor-clone, reparent, outer-clone and stop/reload sequence. The exact combined candidate passed 477/477 tests and both builds; actual native Firefox temporary dev.12→dev.13 replacement and fresh installation passed with the same extension ID, preferences, pins and keyboard checks. No publication or live YouTube acceptance is claimed.

## 0.1.2-dev.12 — Development build (local evaluation only)

- Legacy YouTube interface (#29 acceptance item 25): with subscriber-count trimming (`trimSubs`) enabled and the independent information-layout option (`rearrangeInfo2`) disabled, native Chromium and Firefox fixtures reproduced the native subscriber count disappearing with no trimmed replacement. The runtime waits for a legacy count container created only by the independently disabled layout option. The correction uses the appropriate native or legacy subscriber-count owner for the selected layout, hides native count only after its own visible replacement exists, observes current owner and direct ancestor replacement without global polling, and discards old detached/copied ownership markers. Both controlled native engines passed rearrange OFF/ON and native text/source/SPA/whole owner/metadata cloning, preserving one visible compact count 125→250→375→500→625→750→875, zero writes. Actual stop/reload restored native original; independent root-clone review passed all eight transitions. The exact integrated candidate passed 474/474 tests and both builds. Actual native Firefox temporary dev.11→dev.12 replacement and fresh installation passed; the Redux source used in independent native tests of both layout modes and root cloning matched the exact build byte-for-byte, and actual stop/reload restored the native count. No publication or live closure.

## 0.1.2-dev.11 — Development build (local evaluation only)

- DeArrow visible cover targeting: a full temporary Firefox extension fixture reconstructed a previously captured legacy search-card structure with two legitimately owned image elements. The first was an unclassified hidden 0×0 native sibling (not the known blur layer); the marker and community blob were assigned there, while the decoded foreground red cover stayed unchanged over four physical original/community clicks. The correction ranks rendered eligible candidates narrowly without breaking lazy, offscreen or single-image ownership and teardown behavior.

The controlled native Firefox and Chromium before/after passes show the actual foreground alternates correctly in all four physical click cycles while the hidden sibling remains native and unmarked; no additional thumbnail request after the existing 204/200 mock sequence. Only multiple candidates use geometry/style; single/lazy/offscreen and ownership/cache behavior preserved. Independent scoped review found no blocker; the exact integrated candidate passed 471/471 tests and both builds. Actual native Firefox temporary dev.10→dev.11 replacement and fresh installation passed; the independently verified full native visible-cover fixture used byte-identical functional files and passed four physical clicks with the hidden sibling unmarked and exactly two mock thumbnail GETs. Controlled actual Firefox wallpaper input/preview, decoded pixels, two-tab storage synchronization, SPA/reload, image replacement and clear/native restoration also passed without code changes. Public signed-out Firefox search (dev.10) and watch (dev.11) yielded partial UI evidence only. The actual live cover issue has not been definitively diagnosed. No release is authorized and existing working behavior must be preserved.

## 0.1.2-dev.10 — Development build (local evaluation only)

- Picture-in-picture control: with the actual Firefox extension enabled, playing local video retained its disabled-PiP attribute and its website control was hidden. A same-document `head` replacement detached the module's stylesheet and made that control visible despite the module remaining active. The correction reattaches the existing owned stylesheet from the running observer, without changing the browser's separate manual PiP behavior.

- Channel blacklist/allowlist identity: controlled native Chromium and Firefox reproduced missed updates when an existing channel-name text node's `data` or channel title attribute changes. A newly whitelisted card can remain hidden, a newly blocked card can stay visible and the displayed channel label becomes stale. The correction observes only scoped channel identity text/title changes and reevaluates existing owner-managed data, without creating automatic filter writes or network requests.

Native controlled Firefox and Chromium verified PiP reattachment and restoration during silent local playback; native attribute, playing state and browser manual PiP unchanged. Controlled native Chromium and Firefox verified channel text/title swaps, strict whitelist precedence, wrapper cleanup, title removal, single quick-add control, stop cleanup; 20 unrelated mutations produced zero renderer queries and no filter writes. Independent review of both scoped patches found no blocker. The SponsorBlock behavior and code remain unchanged; native backup/export/import passed without changes. The exact integrated dev.10 candidate passed 470/470 tests, both builds, and actual native Firefox temporary dev.9→dev.10 replacement and clean installation with preferences, pins and keyboard. Physical panel toggles for voice search, download, Join and dislike synchronized through actual storage in two Firefox tabs and survived native DOM clone replacement and reload; reverse toggles restored both tabs. This was controlled native evidence, not a live acceptance check. Reaching the tenth development number does not authorize a release; 34 live acceptance checks remain open in [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29). No publication or full live YouTube acceptance is claimed.

## 0.1.2-dev.9 — Development build (local evaluation only)

- Return YouTube Dislike: in native Chromium, a native button text refresh removed the displayed synthetic count 321, and a same-URL watch-metadata root replacement left the badge absent despite the API having been called once. Use scoped direct ancestor replacement and targeted visibility observation; cached count is restored on native button text replacement, CSS-only reveal, metadata and whole-app replacement or retired-root reuse. Old badge is removed, at most one remains, stop removes it, no repeat fetch.
- Playback speed: in native Firefox with playing local silent media, the user explicitly reset 1.5x to 1.0x and the setting was saved. After SPA video replacement, the new video's native rate was 2.0x while the panel still showed 1.0x. Distinguish an explicit persisted 1.0x selection from an absent preference; never force absent default, restore only still-owned previous rate on failure/key removal, preserve later manual rate and explicit cross-tab setting.

Native Chromium and Firefox RYD independent 10/10 each: hidden CSS-only reveal, native text and whole-root replacement, retired-root duplicate cleanup and 0 unrelated hidden finder scans, one synthetic GET. Exact full Firefox extension fixture confirmed these paths including actual panel disable. Native Chromium and Firefox independent speed 6/6 each: absent rate, failed first save, manual rate, deletion and explicit1 replacement; actual Firefox package physical reset, reload, restore passed. Integrated 467/467 tests and both builds passed. The exact candidate passed actual native Firefox temporary extension replacement and fresh installation with preferences, pins and keyboard. The independently verified RYD 10/10 and speed 6/6 fixtures in each native engine used byte-identical functional product files. No publication or full live YouTube acceptance is claimed.

## 0.1.2-dev.8 — Development build (local evaluation only)

- Anti-Translate watch-root lifecycle: full native Firefox testing reproduced a same-URL root replacement where the newly localized title/description was not processed until a player event, and the old detached root retained altered text and ownership markers after stopping or reuse. The correction watches the scoped parent chain for replacement and restores only genuinely owned detached/current elements, preserving native same-text replacement nodes and restoring chapter child identities/handlers.

- DeArrow transient branding failure: an initial HTTP 503 on a static card formerly prevented the title/cover from ever being applied. Use one bounded 1.2s transient-only retry, do not immediately retry 429/other 4xx, deduplicate by video, and cancel delayed stale retries on lifecycle changes. A native isolated full Firefox package recovered from a simulated 503→200 and thumbnail 204→WebP; 12/12 physical cover clicks and exactly two branding/two thumbnail GETs.

The controlled native Firefox and Chromium Anti-Translate tests pass the root/ancestor replacement, detached native recovery, exact child ownership cases; independent review passed 5/5 both engines. Integrated 457/457 tests and both packages passed. The exact candidate passed native Firefox temporary dev.7→dev.8 replacement and fresh installation with extension identity, preferences, pins and keyboard. The focused DeArrow 503 and Anti-Translate functional files match the independently verified native browser fixtures byte-for-byte, including the independent 5/5 scenarios. These are controlled checks, not full live YouTube acceptance. No claim of the precise live cover failure mechanism. No publication or full live YouTube acceptance is claimed.

## 0.1.2-dev.7 — Development build (local evaluation only)

- YouTube language and region preferences: native Firefox extension checkboxes revert even though the native `navigator.locks.request` callback runs. Awaiting its cross-compartment returned promise throws `Permission denied to access property 'then'`. Use an extension-internal validated Firefox FIFO shared by www/m.youtube.com and allowlisted lifecycle owner reads/writes. Preserve recoverable journal before native cookie mutation; recover on disconnect/failed verification and respect later manual native preferences. Chromium native Web Locks are unchanged.

Native Firefox full extension-controlled fixtures reproduced the checkbox failure and now pass language/region apply and restore, exact original cookie/URL, same-host two-tab synchronization and manual preference preservation. Native www/m cross-host test confirms serialization; independent 15/15 recovery/fault tests passed, scoped sender validation and pregrant cancellation checked. Integrated 451/451 tests and both builds passed. The exact candidate passed native Firefox temporary extension replacement and fresh installation with preferences, pins and keyboard checks. The independently verified language/region and two-tab www/m FIFO/recovery fixtures used byte-identical functional files. No new permissions. Actual live acceptance, hard-crash atomicity, separate browser cookie-jar isolation and the existing Chromium per-origin lock limitation are not claimed resolved. This issue is not an established cause of the live DeArrow cover report. No publication.

## 0.1.2-dev.6 — Development build (local evaluation only)

- DeArrow lazy cover hydration: a realistic offscreen native Firefox image with `loading="lazy"` and only `srcset` can initially have an empty `currentSrc`. The title/control mounts, but no image marker exists. After scrolling, the browser decodes its native cover without an attribute mutation; the existing image discovery is not rerun and genuine cover-control clicks leave the displayed pixels unchanged. The correction captures native image load on an eligible owned image, schedules the existing bounded discovery pipeline and removes that listener on teardown.

Native Chromium and Firefox reproduced and corrected the lazy image failure, including keeping a selected original-view preference through hydration. With the actual Firefox extension background/runtime and a saved official branding response plus a locally simulated 204 then WebP response, the baseline stayed title-only with zero thumbnail GETs after native decode; the patched build created the image marker and decoded the community cover, four physical clicks alternated red/blue correctly and thumbnail GETs remained two. The integrated build passed 440/440 tests and both packages. The exact local module/background files matched the full native Firefox proxy fixture byte-for-byte, using the saved official response. Actual Firefox temporary dev.5→dev.6 replacement and fresh installation preserved preferences/pins and passed keyboard checks; both native engines decoded the true lazy srcset pixels. An eager card DOM reconstructed from the live structure passed 12/12 physical toggles in the full local extension with no further DeArrow change. Live cover acceptance remains open: the first public-page harness failed before module activation and the second timed out during page startup. This is a confirmed controlled hydration mechanism, not a definitive diagnosis of the uncaptured live DOM. No publication or full live YouTube acceptance is claimed.

## 0.1.2-dev.5 — Development build (local evaluation only)

- DeArrow cover toggle: a modern card can select the blurred decorative image instead of the visible thumbnail. In a native Firefox fixture, four icon clicks changed the hidden image but the decoded visible cover remained red; the legacy card alternated correctly. The isolated Firefox selector correction targets the visible cover; decoded 160px pixels alternated blue/red/blue/red/blue, the gray blur image remained unchanged, and legacy/Shorts and watch scope checks passed.
- Repeated original/community cover changes can discard an already decoded image and trigger another thumbnail request. In a controlled Chromium fixture, the initial blue community cover loaded, but four returns to community mode remained visibly red despite the toggle state, with five synthetic GETs and delayed/204 responses. The correction keeps a valid decoded per-card/video image across cover toggles and render replacement, and releases its object URL on teardown. In separate native Chromium and Firefox runs all eight physical click cycles alternated the decoded visible pixels correctly; synthetic GETs fell from five to one, lazy source/renderer replacement restored the latest native image and stale delayed replies were ignored.

These are reproduced field-related symptoms in controlled native browser fixtures with synthetic image/service data. Both isolated fixes passed native Chromium and Firefox checks. The combined build passed 439/439 automated tests and both packages. Controlled physical cover clicks passed 32/32 across both engines (eight legacy and eight modern-card clicks per engine). Actual Firefox temporary extension replacement and clean installation passed with preferences and keyboard checks; controlled Chromium keyboard checks passed 7/7. The public signed-out @YouTube page confirmed panel startup only. A live sample card with an independently accepted HTTP 200 response still showed no decoded cover; its cause was not established, and live cover acceptance remains open. No publication, real service submission or full live YouTube acceptance is claimed.

## 0.1.2-dev.4 — Development build (local evaluation only)

- Shorts auto-skip: when the navigation event precedes the active renderer attribute change, the old video can keep looping disabled while the new active video loops indefinitely and never advances. The correction rebinds the current active renderer when its active state changes, restores the prior video's native loop setting and watches the new player.

- DeArrow title replacement: a same-video title link swap could strand the only original-view control inside the hidden old heading, skip the control in keyboard navigation and leave community-state markers on old text even after stopping. Move the same control beside the current title, restore old native text/markers and keep the original-view choice across subsequent swaps.

Real local Shorts media in native Chromium and Firefox reproduced the loop failure; both engines then restored both players' loop settings, transferred the HUD and advanced once on genuine two-second playback completion. Controlled native Chromium and Firefox reproduced and corrected the DeArrow title/control problem; the same visible control supports Tab/Enter/Space and preserves original-view preference and native old text/markers across swaps. Combined 434/434 automated tests and both builds passed. Actual Firefox temporary dev.3→dev.4 replacement with the same numeric manifest version, fresh installation, preferences/pins and keyboard passed. Both real browser engines verified the exact built source on local silent two-second Shorts media (late active switch, loop/HUD handoff and one advance) and DeArrow title reparenting (one visible control, Tab/Enter/Space and native restoration). Full native Chrome extension installation was not available locally. No publication or live YouTube playback/account acceptance is claimed.

## 0.1.2-dev.3 — Development build (local evaluation only)

- Contribution controls: duplicate submissions can escape while asynchronous preparation is pending, and a later route change, module stop or vote-state change can leave the original action stale. Reserve the action before awaiting, keep same-video controls locked during a pending response even after a form remount, and recheck the current form/video/opt-in before dispatch. Valid submissions and error recovery remain available.
- Logo lifecycle: repeated page/root replacement can accumulate observers and leave detached SVG elements subject to later mutations. Restrict observation to the masthead and connected open shadow roots, disconnect logo watching when not in Premium mode, and prune detached targets without losing native logo/favicon restoration.

Controlled real Chromium and Firefox fixtures reproduced and corrected these failures; duplicate mock writes fell from 2 to 1, stale writes from 1 to 0, logo observer registrations from 414 to 6 in the measured fixture. Integrated automated checks passed 430/430 and both builds. Actual Firefox 162.0.2 temporary extension replacement and clean installation preserved preferences and pins and passed shortcut checks. The combined built source passed controlled Chromium and Firefox logo fixtures (10/10 each) and DeArrow mock contribution checks (one duplicate-protected write, zero stale writes, one write across form remount and failure recovery). Controlled Chromium keyboard checks passed 7/7; full native Chrome extension installation was not completed locally. Real votes, submissions, account actions, publication and full live YouTube acceptance are outside this local development step.

## 0.1.2-dev.2 — Development build (local evaluation only)

- DeArrow card identity: reject external-origin links, non-video routes carrying a video parameter and malformed Shorts IDs. If a reused card's title and thumbnail links disagree, restore native title/image and wait for both to identify the same video before requesting or applying new branding.
- Firefox toolbar bootstrap: a user click queued before the panel finishes loading can open it while the toolbar reports it closed. Report the panel's actual visibility after bootstrap so the native icon/title follows the open state.

These four DeArrow identity failures and the toolbar bootstrap mismatch were reproduced and corrected in controlled native Chromium/Firefox browser fixtures. The integrated build passed 425/425 automated tests and both browser packages. Actual Firefox 162.0.2 temporary extension replacement, fresh installation and physical toolbar interaction passed. Two controlled Chromium fixture groups passed 7/7 and 8/8; full native Chrome extension installation was not completed locally. No publication or live YouTube acceptance.

## 0.1.2-dev.1 — Development build (local evaluation only)

- DeArrow keeps title, thumbnail and original-view controls scoped to the nearest eligible video card. Stopped or detached cards release owned images and restore native state without overwriting later native images.
- Shorts auto-skip cancels pending navigation after rewinding and checks the current media position immediately before advancing.
- Ctrl+Alt+Y opens and closes the focused panel without swallowing ordinary text input; editable website controls are not interrupted.
- DeArrow retains fresh native lazy-loaded thumbnail URLs and srcset when toggling original view, and cleans retired image markers.
- The draggable panel stays within a resized viewport and restores its preferred saved position when space allows.
- Legacy comment styling avoids scanning all registered shadow roots for ordinary text/element replacement while pruning detached hosts correctly.
- Native Chromium installation/upgrade test infrastructure covers a pinned previous package and controlled same-profile scenarios. The previously published 0.1.2 evaluation package is preserved unchanged.

Verification: 421/421 automated tests, both builds, actual temporary Firefox clean installation and 0.1.1-to-dev.1 upgrade, and controlled Chromium keyboard/storage tests passed. Full native Chrome installation on this local environment was blocked; live acceptance remains open.

Versioning: this is the first actual development increment toward the intended 0.1.2 store release. At least ten distinct, tested development increments are required; do not create artificial version entries or publish any development build. Full live playback, account-dependent operations and comparative CPU/fan profiling remain open in [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29).

## 0.1.2 — Maintenance update

- Playback controls, SPA navigation and module teardown: restored native state when players, cards and document roots are replaced.
- Channel filtering, membership badges, Shorts and subscription matching: improved identity and visibility handling for reused cards.
- Panel and settings: safer backup import/export, best-effort recovery after failed storage writes, ordered pin and speed changes, keyboard/focus handling, and clearer diagnostics.
- SponsorBlock, DeArrow and Return YouTube Dislike: corrected stale response, retry, cache and restoration paths. Community actions were tested with synthetic responses, not real votes or submissions.
- Packaging: synchronized extension and panel version, retained existing permissions, bundled LICENSE and third-party notices.
- DeArrow now keeps random-frame duration and live state scoped to the video being changed, rejects missing or invalid returned timestamps, and never borrows thumbnails from related cards inside the watch root.
- Toolbar recovery verifies the current YouTube tab before any reload. Unknown URLs and unrelated pages are left untouched, including unsaved work.
- DeArrow retains the original-view choice on same-video language/data updates, commits preferences only after successful storage writes, and keeps the original-title control usable when thumbnail loading fails.

Verification: the combined 0.1.2 candidate passed 409 automated tests and both browser builds; Mozilla web-ext reported zero errors and one pre-existing Android minimum-version warning. Source through [PR #58](https://github.com/efem360/YouTube-Master-Hub/pull/58) passed 398 automated tests and both browser builds. Controlled Chromium and Firefox regressions and limited signed-out live checks are recorded in [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29). Full live playback, account-dependent features and comparative CPU/fan measurements remain open. This update is not a claim of complete live acceptance.

## 0.1.0-dev.57 — Stale extension-context recovery

- The toolbar toggle now sends a per-tab storage acknowledgement probe when direct content-script messaging fails.
- Added a narrowly scoped YouTube `googlevideo.com/videoplayback` GET/XHR DNR rule based on the uBlock-style filter pattern. It does not match `media` resource requests; normal video media remains outside this rule.
- Expanded the members-only filter for YouTube's camelCase `ytBadgeShapeText` / `ytBadgeShapeCommerce` markup and the membership-star SVG path, in addition to the older dash-case badges.
- Made Premium-logo replacement idempotent with a Master Hub-owned SVG marker instead of inferring that the logo is already Premium from a single path shared across logo variants. Original SVG content and the marker are restored when the module is disabled.
- If a completed YouTube tab does not acknowledge the request, the background reloads that tab so the current extension content script is injected again. The recovery runs only after an explicit toolbar click; normal tab switching and navigation are not interrupted.
- The production filter still does not include the isolated uBlock Origin Rust/WASM engine. The new GET/XHR rule is a narrow additional network rule, not proof that all in-video ads are blocked; real playback regression testing remains required.
- Automated regression coverage checks acknowledgement handling and prevents reloads of tabs that are still loading. Chrome/Firefox CI and live browser acceptance are pending.

## Main follow-up — 2026-12-12

- Fixed Premium-logo detection so the default YouTube play-button path cannot be mistaken for the Premium wordmark; the preserved Premium SVG is applied directly.
- SponsorBlock submissions now use the local user ID, the server-required description field, correct full-video/point-of-interest time ranges, and server-generated segment UUIDs. Added a chapter-title input.
- DeArrow submissions and votes now use the local user ID and invalidate the video's cache after successful requests.
- Matched the official DeArrow Alea random-frame algorithm and thumbnail-cache request parameters. Thumbnail images are retrieved through the extension background and validated by content type and returned timestamp.
- Rewrote user-facing feature descriptions and all 78 legacy appearance-setting explanations in plain Turkish.
- Registered seven temporary legacy-interface timers for SPA cleanup.
- CI [48901941905](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48901941905) passed 257/257 tests, static checks, and Chrome/Firefox builds. Live YouTube acceptance and a real public SponsorBlock submission remain unperformed.


- Registered seven temporary polling timer paths in Eski YouTube Arayüzü for centralized SPA cleanup and added regression coverage. This is not a real CPU measurement or live performance acceptance.

## 0.1.0-dev.56 — Panel fixes and user-facing descriptions

- Fixed the `flattened is not defined` control-panel error.
- The download action is also hidden through YouTube's current video-menu element.
- Renamed the subscription avatar option to "Abone Olduklarının Avatarını Kare Yap".
- Rewrote new module descriptions for end users and removed implementation details.
- Synchronized the release version to dev.56.
- No original Redux settings were deleted: eight settings moved to standalone modules, logo and favicon choices are grouped in the Logo Change, and the remaining settings stay in the legacy UI module.
- Added regression tests. Live YouTube acceptance still requires manual verification.

## 0.1.0-dev.55 — Unified YouTube logo selectors

- Combined historical YouTube logos, the Premium-style logo, and the browser-tab favicon under one "YouTube Logo Change" module card.
- Logo and favicon remain independently selectable from the module's settings menu and apply without a page reload.
- Migrates legacy `classicLogoChoice`, `favicon`, and the old Premium-style module enabled state into the new module storage.
- Prevents the legacy Redux runtime from applying a competing logo or favicon.
- Disabling the module restores the prior favicon links and Premium SVG markup and removes its own CSS.
- Live YouTube acceptance testing has not yet been performed.

## 0.1.0-dev.54 — Independent Redux modules

- Added a complete classification inventory for all 76 settings in the old YouTube interface integration.
- Extracted Hide Join Button, four avatar-shape controls, and hide-dislike/download/voice-search controls into independent modules, migrating their legacy preferences on first run.
- Prevented the Redux runtime from applying the legacy Join button CSS.
- Removed synthetic category cards that represented one Redux module as multiple modules.
- Confirmed and retained the existing independent `youtube-language` module.
- This is the first extraction slice; remaining feature migrations and live YouTube acceptance tests are not complete.

## 0.1.0-dev.53 — Redux performance and panel experience

- Fresh installs now default Redux auto-confirm and home-page playlist sorting to off; previously saved user preferences are preserved.
- Auto-confirm replaces its 500 ms polling loop with a popup-scoped MutationObserver and cleans it up during SPA navigation.
- Playlist sorting observes only the home-page subtree and silently gives up after 6 seconds.
- Module settings show readable inline explanations; Redux uses compact horizontal category pills and explained two-column setting cards.
- Runtime, panel, entry and package version markers are aligned to dev.53.
- Regression tests were added. CI [48850596248](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48850596248) passed 236/236 tests, static checks and Chrome/Firefox builds.
- If an extension update invalidates an already-open YouTube tab's content-script context, SponsorBlock now shows a single refresh-tab notice instead of repeating the unavailable-runtime warning.
- In that state, panel position is preserved in a YouTube-origin local fallback and migrated back to extension storage when a fresh content-script context is available.
- Removed the redundant single-action Setup Guide category and the ineffective “Show changelog” control from the user-facing settings.
- Category navigation now uses a compact three-column/two-row layout; setting cards remain a separate two-column grid.
- Clicking a setting card or its caption only displays its explanation. Only the actual checkbox hit target changes the setting, including ad-protection options.
- Category DOM is created once and cached, avoiding repeated control reconstruction during navigation.
- Panel dragging applies the latest coalesced pointer position in an animation frame; compositor promotion starts only after an actual drag and is cleaned up on lost pointer capture.
- Distributed Eski YouTube Arayüzü settings into the main panel sections: player/watch-page settings under Player, subscriber avatar/count and Join-button settings under Subscription Settings, layout and information presentation under Appearance and personalization, and element hiding/filtering under Content control. Remaining advanced/filter-bar options stay under Personalization.
- The Eski YouTube Arayüzü master switch remains single and authoritative; the four additional category views configure the same module without creating duplicate module toggles. Nested category menus are removed.
- Clicking a setting card or its caption only displays the explanation. The actual switch track and thumb form the only toggle hit target.
- YouTube Ad Protection is enabled by default on fresh installs. On the first upgrade, the module, video filter and network rules are re-enabled once; user changes made after that migration are preserved.
- The page-world response filter now sends a readiness acknowledgement. The panel reports actual player-filter and dynamic network-rule status separately from modified-response counters.
- There is no GitHub tag or branch for dev.49; it exists as a changelog entry. The ad-filter implementation files were unchanged from the dev.41 baseline through the pre-patch dev.53 branch. This update changes activation default and readiness reporting, not the response-pruning algorithm.
- CI [48860901419](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48860901419) passed 236/236 tests, static checks, Chrome/Firefox builds and both artifact uploads.
- Live YouTube preroll acceptance remains outstanding.
- Live YouTube acceptance remains outstanding.

## 0.1.0-dev.41 — Anti-Translate / preserve original content

- Add the `anti-translate` module with five independent options: title, description, chapters, thumbnail and audio/auto-dubbing. The module and every option default to off.
- Read original title/description/thumbnail/chapter metadata from the YouTube player response `videoDetails`. Do not guess when original metadata is unavailable.
- Fix audio selection after upstream comparison: resolve direct and nested/non-enumerable track descriptors, correct inverted default flags when a unique top-level flag identifies the original track, prefer non-auto-dubbed tracks, and pass the complete track object to `setAudioTrack`.
- Add Shorts player support, per-video audio state, generation guards against stale async work, and restore the prior track only when the current track is still the one selected by this module.
- Retain per-option restoration, responsive thumbnail attributes and the watch/Shorts-scoped observer. No observer is installed when all options are off.
- Add focused regression tests for inverted flags, nested descriptors, placeholders, non-dubbed fallback and Shorts integration.
- CI [48575074114](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48575074114) passed `npm run check`, 206/206 tests, Chrome/Firefox builds and both artifact uploads. Live YouTube acceptance remains outstanding; this is not a stable release.
- The audio-track resolver adapts the parsing/default-flag strategy from the MIT-licensed YouTube-Enhancer project; attribution and the license notice are recorded in [the historical source record](https://github.com/efem360/YouTube-Master-Hub/blob/522393715622890e06b2816d5edfa0b45843beda436419e828edcea475ed59a7/docs/GITHUB-FEATURE-RESEARCH.tr.md). The Anti-Translate original input and standalone Tampermonkey counterpart are still absent from the source archive.

## 0.1.0-dev.40 — DeArrow thumbnail and ad-filter reliability

- Validate DeArrow thumbnail cache responses before applying them: require HTTP 200, an image MIME type, non-empty binary data and a matching timestamp header. HTTP 204 is treated as pending, not as an image.
- Add bounded retries, preserve the original thumbnail when generation fails, prefer YouTube's lazy-loaded `currentSrc`, and prevent stale requests from overwriting newer results. Expand selectors for current rich-grid, movie and playlist cards.
- Capture initial `ytInitialPlayerResponse` and `ytInitialData` assignments before YouTube consumes them; prune known nested player and feed ad renderers without hiding generic player ad controls.
- Compact subscription action cards and add regression coverage for initial response interception, cache validation and companion ad containers.
- CI passed 198/198 tests and Chrome/Firefox builds. Live YouTube ad and thumbnail acceptance remains outstanding.

## 0.1.0-dev.39 — bounded ad filtering and queued thumbnail work

- Restore the compact module-card row; keep pin, active/passive switch and pinned ordering controls together. Keep Subscription Settings collapsed by default and move its actions into the selected module's settings.
- Wrap SponsorBlock in-player controls on narrow layouts. Bound ad-response traversal by depth/node count and remove nested pre-roll/mid-roll markers from targeted responses.
- Queue DeArrow thumbnail generation for off-screen cards; prioritize the currently watched video. Retry transient cache responses at bounded intervals and observe lazy-load URL changes.
- CI passed 192/192 tests and Chrome/Firefox builds. Browser acceptance is still required.

## 0.1.0-dev.38 — subscription controls, DOM repair and drag performance

- Keep the four subscription actions inside the Subscription Settings card, including when pinned. Correct setting-row DOM insertion to avoid the reported `NotFoundError` during module updates and cross-tab synchronization.
- Align DeArrow thumbnail selectors with upstream maze-utils, add companion/sidebar ad selectors, and install the targeted ad-filter hooks before YouTube's first player request when enabled.
- Clarify that the ad counter measures modified responses, not ad impressions. Coalesce panel dragging with `requestAnimationFrame` and persist position only at drag end.
- CI passed 185/185 tests and Chrome/Firefox builds; real YouTube acceptance remains required.

## 0.1.0-dev.37 — contribution handling, toolbar states and response filtering

- Prevent SponsorBlock Shadow DOM form clicks from triggering the parent setting card. Restore visible Subscription Settings actions.
- Update DeArrow selectors and upstream hash generation; hide the enclosing feed grid item for ad cards. Add targeted `get_watch` response neutralization for known ad-placement fields.
- Add three toolbar states: panel visible, panel active but hidden, and panel passive. Update feature badges on version changes.
- Automated checks and Chrome/Firefox builds passed; live browser acceptance is still pending.

## 0.1.0-dev.36 — persistent settings navigation and current YouTube selectors

- Preserve the selected settings group and explanation when module cards refresh; restore the Subscription Settings label and valid action-row markup.
- Add separate descriptions for SponsorBlock and ad-protection groups. Expand DeArrow selectors for current YouTube lockup layouts and recognize localized skip buttons.
- Extend targeted player-response cleanup to known nested response objects and add an initplayback ad-request rule.

## 0.1.0-dev.35 — opt-in ad protection and compact panel

- Add optional, endpoint-scoped player/get_watch/resolve_url/Shorts ad-response filtering and conditional declarative network rules. No network hook is started while the module is disabled.
- Refine SponsorBlock/DeArrow explanations, subscription controls, members-only badge selectors and compact panel layout. This is not a guarantee that every video ad is blocked.

## 0.1.0-dev.34 — panel clarity and subscription-control restoration

- Close all module categories by default, widen the panel and improve setting/category descriptions. Restore visible Subscription Settings labels and action controls.
- Improve SponsorBlock control typography and descriptions; remove hover-only setting explanations so the information remains accessible through the panel's creator-information area.
- Update the runtime and service user-agent version identifiers. This release is primarily a panel usability and consistency pass.

## 0.1.0-dev.33 — compact module controls and contribution-flow repair

- Introduce compact AI-style module controls, keep Subscription Settings expanded by default and tighten category chips to a three-column layout.
- Move SponsorBlock and DeArrow contribution controls inline, clarify their descriptions, and prevent an end marker from being submitted before a start marker.
- Add DeArrow thumbnail generation parameters and use the shared SponsorBlock category list for submission validation. Update service user-agent identifiers.

## Version-history note

The existing English and Turkish changelogs are the version record for dev.19–dev.41. Entries describe changes supported by repository history; they do not imply live browser acceptance unless explicitly stated.

---

## 0.1.0-dev.32
- SponsorBlock segment categories now use distinct readable labels in timeline tooltips and skip notices, including Intro and Outro.
- SponsorBlock skip notices display a category-colored label.
- DeArrow feed-card targeting and inline original-value control placement were tightened; thumbnail fallback now restores the original src/srcset.
- Master Hub module controls use more visual tab/card controls; setting explanations are routed to the creator information area.
- Improved the visual hierarchy of the Other tab and subscription actions; renamed the watch-area control to “İzleme Alanı Gizle-Kaldır”.

# Changelog

This file records user-visible changes and repository history. Newest entries appear first.

> **Current baseline (2026-12-12): `main` · `0.1.0-dev.56`, merged through [PR #13](https://github.com/efem360/YouTube-Master-Hub/pull/13). Main CI [48901941905](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48901941905) passed. Live YouTube acceptance remains a separate manual gate.

## [Unreleased]

## 0.1.0-dev.31 — SponsorBlock and DeArrow controls integrated into Master Hub

- Integrate the SponsorBlock and DeArrow modules into the central panel, including their grouped settings and opt-in contribution controls.
- Add service-specific local/public identity management for SponsorBlock and DeArrow, with background hashing and storage-backed caching.
- Expand the panel's visual setting controls and previews for watch-layout, tabbed-view and wallpaper options.
- Extend module-manager restoration and cross-tab synchronization so settings load before dependent modules start and external storage changes are reconciled.
- Add regression coverage for SponsorBlock observer behavior, DeArrow queued lookups, opt-in contribution controls and shared module state. Automated CI does not constitute live YouTube acceptance.

## 0.1.0-dev.30 — SponsorBlock / DeArrow parity work

- Add category-colored SponsorBlock timeline markers, hover time details, per-category colors/opacities and individual category skip toggles.
- Add SponsorBlock mute segments and restore the previous audio state when the module stops.
- Add positive/negative segment voting and player controls to mark a segment's start/end and submit it to the SponsorBlock API. Basic full-video, POI and chapter submission action types are included.
- DeArrow random-thumbnail fallback avoids timestamps covered by SponsorBlock skip segments when segment data is available.
- Place the DeArrow original-restore control immediately after the title.
- Shorts progress uses black percentage text with an "İlerleme" caption.
- Move Blacklist to Content Control and remove the empty Security & Privacy category.
- This is not complete upstream parity: segment editing/withdrawal, category voting, advanced profiles/rules, complete upstream POI/chapter/full-video workflows, DeArrow contribution/voting and local thumbnail capture remain outstanding.


## 0.1.0-dev.30 — SponsorBlock timeline preview foundation

- Add category-colored SponsorBlock markers to the native YouTube player timeline.
- Show segment category and exact time range on hover; add timeline visibility and opacity controls.
- Preserve the existing automatic/manual skip, five-second undo, request validation and hash-prefix transport.
- First dev.30 parity tranche only; full SponsorBlock and DeArrow feature parity is not complete.


## 0.1.0-dev.29 — DeArrow, SponsorBlock expansion and Shorts Remix replacement

### Added
- Integrate DeArrow community-approved titles and thumbnails on common YouTube video cards and watch metadata. A per-card ↺ control restores the original title and thumbnail.
- Title and thumbnail replacement are independent settings. When no submitted thumbnail exists, users can choose a random-time fallback or keep the original thumbnail.
- Add SponsorBlock manual skip and a five-second undo notice after automatic skips; include the hook and music_offtopic skip categories.
- Add separate SponsorBlock and DeArrow identity management to the Other tab. Each service's Public User ID can be viewed/copied; its private local ID can be imported or regenerated. Each service uses the upstream 36-character local ID and 5,000-round SHA-256 public hash model. Hashing runs in the extension background only when the identity accordion is opened, and is cached rather than running on the YouTube page thread.

### Fixed and optimized
- Move SponsorBlock lookups from raw video-ID query parameters to the upstream single-round SHA-256 prefix endpoint.
- Route DeArrow branding lookups through the extension background; deduplicate concurrent requests per video, cache for 30 minutes and bound cache size.
- Process added DeArrow card subtrees incrementally instead of rescanning the entire page for each mutation.
- Stop trying to inject the Shorts percentage inside Remix. Replace Remix in the same DOM slot with a disabled progress control; restore the original Remix control when the Shorts module stops.
- Keep the replacement progress control disabled and non-interactive.

### Not yet implemented
- SponsorBlock voting, segment submission, mute/full/POI/chapter action types and advanced skip profiles.
- DeArrow submissions, voting, casual voting, channel override profiles and all upstream page types.
- Public User ID management is present, but read-only segment/branding requests do not send the user ID; vote/submission flows are not included in this version.
- See docs/DEARROW-SPONSORBLOCK-INTEGRATION.tr.md for the upstream mapping and remaining parity list.

### Verification
- Add regression coverage for DeArrow, the separate service identity manager, SponsorBlock manual/automatic skip, and the Shorts progress replacement.
- GitHub Actions Run #943 passed: npm run check, npm test, Chrome/Firefox builds and both artifact uploads completed successfully.
- Live Chrome/Firefox acceptance for Remix placement, DeArrow title/thumbnail replacement, and SponsorBlock manual/undo behavior has not been performed.
- No CPU/Long Task/heap profile has been recorded; code-level performance measures are not presented as measured gains.
- PR #5 was later closed without merging; its development line is preserved in the consolidated dev.41 tree.


## 0.1.0-dev.28 — Shorts lifecycle, SponsorBlock and native typography

### Fixed
- Move the Shorts progress percentage into the Remix control's `.ytSpecTouchFeedbackShapeStroke` area; the overlay is non-interactive and does not intercept Remix clicks.
- Remove Return YouTube Dislike from Shorts entirely: Shorts IDs are not sent to the RYD API and no dislike count is injected into the Shorts action bar.
- Rebind the Shorts module on YouTube SPA lifecycle events and video changes inside the Shorts player subtree.
- Reset media state on `loadedmetadata`, `durationchange`, `emptied`, and `loadstart` when YouTube reuses the same video element for a new Short.
- Prevent the previous video's 98%+ progress state from repeatedly triggering skips; each media identity is advanced at most once.
- Throttle the Shorts HUD so it avoids redundant DOM writes on every `timeupdate` event and remove its continuous visual effects.
- Bound Return YouTube Dislike fallback button polling from 100×200 ms to 20×250 ms while retaining the scoped watch/Shorts MutationObserver.
- Apply YouTube's `ytSpecButtonShapeNextButtonTextContent ytSpecButtonShapeNextElevatedContent` classes to the dislike count and inherit native button typography.

### New feature
- Add a SponsorBlock module that skips community-submitted segments. Users can select sponsor-only or all supported categories; responses are cached for 10 minutes per video/category.
- Fetch SponsorBlock data through the extension background after validating the YouTube sender, video ID and category list. Omit credentials and enforce a six-second timeout.
- The integration only skips segments; it does not vote or submit reports.

### Verification
- Add regression coverage for Shorts media lifecycle, SponsorBlock registration/background transport and native dislike typography.
- GitHub Actions [Run #892](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48394779492) passed: `npm run check`, `npm test`, Chrome/Firefox builds and both artifact uploads. Chrome artifact [16329559142](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48394779492/artifacts/16329559142), SHA-256 `6e2f74d7bae672dfcb5f3fd2ec6ab136151dc7764f8b28aa0d1619e1ab55a1b8`; Firefox artifact [16329324137](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48394779492/artifacts/16329324137), SHA-256 `33c9cd9fdd4a6ad06b3b6be429a30970b1f43990c1347d804ee7b54303ed31e0`.
- No live YouTube Chrome/Firefox acceptance test or CPU profile has been performed.
- PR #5 was later closed without merging; its development line is preserved in the consolidated dev.41 tree.


## 0.1.0-dev.27 — Startup initialization optimization

- Load independent module settings concurrently during restore, then start modules in their existing registration order so module dependencies remain deterministic.
- Add a regression test verifying concurrent settings reads and that no module starts before all settings have loaded.
- CI validates checks, tests, and Chrome/Firefox builds. This is a startup sequencing optimization; no live browser startup-time benchmark is claimed.

## 0.1.0-dev.26 — Dislike API transport and Shorts display

### Fixed
- Move Return YouTube Dislike API requests out of the page content script and into the extension background context to avoid page-origin CORS restrictions.
- Validate YouTube sender origin and 11-character video IDs; omit credentials and enforce an 8-second timeout.
- Bind responses to the requested video ID and request generation so stale SPA-navigation responses are ignored.
- Add a disabled, display-only dislike count control on desktop Shorts when YouTube exposes no native dislike control. It does not submit votes.

### Verification
- Added tests for background API transport, absence of direct content-script fetch, stale-response rejection, and Shorts display wiring.
- Live Chrome/Firefox YouTube acceptance, API reachability, and Shorts layout still require browser verification.

## 0.1.0-dev.25 — Shared DOM Mutation Bus and first module migration

### Added
- Shared MutationObserver subscription infrastructure for a common DOM root.
- Migrated subscription highlighting and subscription-only feed modules to the shared bus.
- Added unsubscribe, attribute-filtering, and observer-cleanup coverage.


## [0.1.0-dev.24] — Stability and DOM processing fixes

### Fixed
- Match the blacklist CSS selector to the empty-valued marker attribute created by JavaScript. Add exact UC channel-ID matching; reprocess late href/channel-ID hydration and prefer the stable channel ID for quick-add.
- Subscription-only filtering and subscription highlighting now process added card/link subtrees in their MutationObserver callbacks instead of scheduling full-page scans; relevant href/channel identity changes re-evaluate the affected item.
- Premium-style logo application no longer depends on transient avatar/account DOM state and is reapplied when YouTube reuses the same SVG or navigates.
- Reapply the wallpaper after YouTube SPA navigation and reattach the dislike badge when YouTube replaces its native button, using a scoped watch/Shorts observer.
- Live chat no longer overwrites its collapsed-by-default preference with YouTube's initial expanded state; manual user expansion/collapse is preserved across SPA navigation.
- Move panel keyboard isolation to an early window-capture listener, forward keydown to the focused panel control, use `document_start`, and defer module startup until DOMContentLoaded.

### Research
- Reviewed YouTube Enhancer, FilterTube, BlockTube, SponsorBlock, ImprovedTube, Return YouTube Dislike and YouTube Live Chat Filter.
- Prioritized a shared DOM Mutation Bus, stable UC channel identity/video mapping, and a common video/player lifecycle manager.


### Verification
- GitHub Actions [47602002277](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47602002277) passed: `npm run check`, 103/103 tests, Chrome and Firefox builds.
- Chrome artifact [15966764721](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47602002277/artifacts/15966927813); Firefox artifact [15967735275](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47602002277/artifacts/15967117786).
- This CI result is not live YouTube acceptance or a measured CPU improvement. Live Chrome/Firefox testing and CPU profiling remain outstanding.


## [0.1.0-dev.23] — Performance and interaction hotfix

### Fixed
- Blacklist filtering now processes newly inserted renderer subtrees instead of rescanning the entire page; quick-add prefers the channel handle.
- Subscription highlighting and subscribed-only filtering process newly inserted links/cards incrementally.
- Premium-style logo handling processes newly inserted logo subtrees rather than rescanning the document after every mutation.
- Removed the redundant document-wide observer from the members-only filter and scoped the live-chat observer to the watch layout.
- Storage synchronization reloads only modules that declare the changed storage key.
- Panel keyboard events are stopped at the host boundary after panel controls process them; the global panel shortcut ignores events originating inside the panel.
- Dislike count lookup follows YouTube page-data events, has a 7-second request timeout and bounded native-button discovery.

### Verification
- GitHub Actions [47596982810](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47596982810) passed: 101/101 tests, Chrome and Firefox builds.
- Chrome artifact [15964599867](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47596982810/artifacts/15964599867); Firefox artifact [15964879408](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47596982810/artifacts/15964879408).
- CI does not measure live YouTube CPU usage. Browser profiling and full acceptance remained outstanding at that checkpoint.

## [0.1.0-dev.22] — Blacklist, tabbed view, local wallpaper and dislike counts

- Added the Blacklist Manager with blacklist/whitelist, wildcard matching, quick-add buttons, comment/Shorts controls and direct-watch owner handling.
- Added Tabbed View for description, comments and related videos, with six tab-order previews. It is mutually exclusive with Comments Beside Video.
- Added local custom wallpaper upload. Images are resized/compressed and stored in extension-local storage; no remote image host is used.
- Added read-only Return YouTube Dislike count display. It reads the public votes endpoint and does not submit votes.
- Added a static audit of all 78 Advanced Control Panel source plugins.
- Age-restriction bypass was not integrated: the supplied source forwards captured Google authorization headers to a third-party account proxy.
- CI run [47592540094](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47592540094) passed `npm run check`, 90/90 tests, Chrome build and Firefox build. The workflow now uses `actions/upload-artifact@v7.0.2`, removing the Node 20 / `punycode` / `url.parse()` deprecation warnings. Artifacts: [Chrome 15963132797](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47592540094/artifacts/15963132797), SHA-256 `ca72f95f162f23f1e6dfbf3074127da35f09a73716348c52813c4ed84ffa8218`; [Firefox 15963212592](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47592540094/artifacts/15963212592), SHA-256 `8f229a535c46ce25bc9d30f83b7d6e1a2f6e8eb8d2d0cde2a6f916525b264a9b`. Live YouTube acceptance remains pending.

## [0.1.0-dev.21]

### Live acceptance follow-up — 2026-12-06

The owner tested the dev.21 package after the CI run. Cross-tab module/setting synchronization passed (with variable propagation delay); the three independent Other-tab sections passed; and all six visual watch-layout previews passed. Toolbar icon states failed in live use, import-difference red markers did not appear, and Quick Access / Shared API Key / Settings Import controls were also visible in Features instead of only in Other. These were open defects at the time of the dev.21 test. Code-level corrections are included in dev.22; the owner must retest them in Chrome and Firefox before PR #5 is merged.
 — Cross-tab synchronization and visual settings feedback

### Fixed
- Correct backup-version parsing so imported app versions are compared as semantic version strings rather than falling back to `0.0.0`.
- Separate module-introduction markers from setting-introduction markers; each red marker now belongs only to the module or setting introduced after the imported backup.
- Reconcile the toolbar icon from the active tab's actual panel visibility when the background worker starts, a tab becomes active, or navigation completes.
- Synchronize module enablement, stored module settings, panel position, pinned modules, the shared API key and import-difference marker state across open YouTube tabs.

### Changed
- Replace text chips in the six watch-layout choices with miniature visual column previews.
- Remove the shared card/bubble treatment from the three independent Other-tab sections.
- Keep the supplied 21 toolbar PNG assets and seven size variants.

### Verification
- GitHub Actions [47572762068](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47572762068) passed: `npm run check`, 77/77 tests, Chrome build and Firefox build.
- Chrome artifact [15954728526](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47572762068/artifacts/15954728526) — SHA-256 `5b1cb3128ef760181f4ba983de7004dc541ee61b3e8fc8f348d0e2466fa01285`.
- Firefox artifact [15954991346](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47572762068/artifacts/15954991346) — SHA-256 `db2db0b8afdeb35691a4329711cce4422960e3612b41d5854d418c6df6abb84b`.
- Both ZIPs inspected: 51 files each, 21 PNG icons, all manifest icon paths present, and all seven icon dimensions valid. Live Chrome and Firefox acceptance is still required.

## [0.1.0-dev.20] — Panel communication, Other accordions and import-diff feedback

### Fixed
- Normalize the `Extension context invalidated` storage failure into a single actionable message. When an extension update/reload invalidates an existing content-script context, the affected YouTube tab must be refreshed; an invalidated context cannot re-register its listeners by itself.
- Vertically center the active/passive control alongside the panel header buttons.
- Replace click-count-based red markers with one-time import-difference markers.

### Changed
- The Other tab now has three independent collapsible sections: Quick Access, Shared API Key, and Settings Import/Export.
- Red markers are generated only after importing a backup, and only for modules/settings introduced after that backup's recorded app version. They remain visible for the first panel session and are permanently cleared when that session closes.
- Keep per-tab toolbar icon state and all seven supplied icon sizes in both browser manifests.

### Verification
- GitHub Actions [47565002839](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47565002839) passed: `npm run check`, 76/76 tests, Chrome build and Firefox build.
- Chrome artifact [15952110352](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47565002839/artifacts/15952110352) — SHA-256 `ae4c4b756d88798fd41c49e691a02446134a977797e16dc8110d570ded3fb098`.
- Firefox artifact [15951801291](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47565002839/artifacts/15951801291) — SHA-256 `67c5608c50840cf2ccb6a2c5486334c89987b6235212d681c951e497ab28b2d9`.
- Both ZIPs inspected: 51 entries each, 21 PNG icons, all referenced icon files present and all seven icon dimensions valid. Live Chrome/Firefox YouTube acceptance remains unperformed.

## [0.1.0-dev.19] — Active/passive lifecycle, column ordering and settings backup

### Fixed
- Replaced the incorrect extension artwork in the panel's active/passive control with YouTube-like pause/play glyphs (**Ⅱ / ▶**).
- Active/passive transitions now use module lifecycle start/stop in the current tab; no page reload is required. The panel remains accessible while passive, with only its header activation control available.
- The browser toolbar action only opens/closes the panel; it never changes active/passive state. The toolbar displays the supplied PNGs for active/open, active/closed and passive states.
- Replaced the watch-page side-column flex layout with a three-column CSS Grid and explicit player stacking so the recommendation column cannot cover the player's controls.

### Added
- Added all six permutations for the Comments / Video / Recommendations column order.
- Renamed the secondary tab to **Other** and organized it as Quick Access, Shared API Key, and Settings Import/Export.
- Added JSON export of extension-local settings and full replacement import. Import reloads the current tab once so all module states and settings are restored consistently.
- Backups carry the source app version. Older version backups keep missing/new modules disabled and show red new-feature markers for modules/settings introduced after the backup. Legacy flat key/value JSON backups are also accepted.
- Added the supplied Panel Open, Panel Closed and Panel Passive icon assets (16px and 32px) to both browser packages.

### Performance
- Active/passive control uses existing module lifecycle hooks; no new polling loop or background scan was added.
- Backup operations run only after an explicit user action. Pre-roll ad interception remains conservative.

### Verification
- GitHub Actions run [47554597222](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47554597222) passed: `npm run check`, all 72 tests, Chrome/Firefox builds and artifact uploads. Live YouTube acceptance remains pending.
- Chrome artifact [15947013131](https://api.github.com/repos/efem360/YouTube-Master-Hub/actions/artifacts/15947013131/zip); Firefox artifact [15947595741](https://api.github.com/repos/efem360/YouTube-Master-Hub/actions/artifacts/15947595741/zip).


## [0.1.0-dev.18] — Draggable panel, active/passive mode and watch-page layout fix

### Added
- Added a draggable panel header; the panel position is saved locally and restored on later visits.
- Added a persistent Master Hub active/passive switch beside the version indicator. Passive mode skips module creation, restoration and panel initialization; the extension toolbar icon changes to the supplied passive image and a toolbar click re-enables the Hub.
- Added the supplied active/passive icon artwork to the panel control and browser toolbar state.

### Changed
- Reworked **Move Comments Beside Video**: comments are placed to the left of the video, recommendations remain on the right, and the video player is no longer squeezed to make room for comments.
- The three-column comments layout now activates only on wide screens (1280px and above); narrower screens retain YouTube's normal layout.
- Kept pre-roll video ad blocking unchanged. Unskippable ads are not aggressively intercepted to avoid unnecessary CPU/network overhead and playback regressions.

### Verification
- CI passed: 70/70 tests, manifest/source checks, Chrome build and Firefox build.
- Live browser acceptance is pending.


## [0.1.0-dev.17] — Subscription controls, compact panel and ad/Shorts cleanup

### Changed
- Renamed **Compact Watch Layout** to **Small Side Recommendations**.
- Renamed **Move Comments to Side Column** to **Move Comments Beside Video**.
- Automatic Like now uses a compact 1–99 threshold field and an inline **Total Counter** with a small reset button. The debug setting and debug logging control were removed.
- The recommendations column is constrained to the viewport height and scrolls independently with the mouse wheel.

### Added
- Added a dedicated **Subscription Settings** module under the Subscriptions category.
- Moved full DOM scan, scan cancellation, opening the Subscriptions page and UTF-8 TXT export into Subscription Settings.
- Subscription-dependent modules remain disabled until Subscription Settings is enabled and a non-empty subscription list is available. Disabling Subscription Settings disables its dependents.
- Hide Shorts now also hides the Shorts entry in the desktop guide and mini-guide.
- Hide Feed Ads now hides statement-banner promotions and Premium mealbar promo dialogs.
- Hide Feed Ads automatically clicks the Skip control only while a player ad is active and the Skip button is enabled.

### Limitations
- This does not guarantee blocking of unskippable pre-roll video ads. Network-level blocking requires a separate Manifest V3 declarativeNetRequest design, carefully scoped rules and browser-specific validation; broad YouTube request blocking may break playback.
- Subscription DOM scanning merges records and does not prune existing records. InnerTube continuation pagination, iframe fallback, authoritative pruning and scheduled sync remain Phase 1 work.

### Verification
- GitHub Actions [47542325710](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47542325710) passed for code commit `40fa3d29e814c7c764fe8e7848cd7d4d0b22970f8583e00f324ef8ec6444f5a4`: `npm run check`, 66/66 tests, Chrome/Firefox builds and both artifact uploads. Chrome artifact [15941817616](https://api.github.com/repos/efem360/YouTube-Master-Hub/actions/artifacts/15941817616/zip); Firefox artifact [15941982500](https://api.github.com/repos/efem360/YouTube-Master-Hub/actions/artifacts/15941982500/zip). Live YouTube acceptance is still pending.
- dev.17 live acceptance in Chrome and Firefox is pending.

---

## [0.1.0-dev.16] — Source migration completion, part 1

### Added
- Automatic Like now draws a red marker at the configured watch-progress threshold.
- Automatic Like now has a persistent debug logging option, disabled by default.
- Shorts Auto Skip now displays a floating playback-percentage HUD. The border changes from green to orange at 95% and red at 98%; the HUD is removed when the feature stops.
- Subscription Highlighter now supports normalized channel-name matching in addition to channel IDs and handles.
- Subscription Highlighter now offers an automatic DOM scan of the Subscriptions page. It scrolls to load channel cards, shows progress and supports cancellation.
- Subscription-only Feed refreshes its in-memory index when the shared subscription records are updated and uses a conservative channel-name fallback.
- Comments Side now includes additional source-derived thumbnail sizing, promo/chip cleanup and known ad-slot cleanup selectors.

### Fixed
- Members-only badge detection no longer rejects a badge only because an ancestor has aria-hidden=true.
- Panel action settings now display feature-specific success/error messages instead of automatic-like-specific feedback.

### Safety and limitations
- Subscription DOM scanning merges records and does not delete existing records. It is not yet the source's complete InnerTube/iframe synchronizer.
- API continuation pagination, iframe fallback, authoritative pruning, scheduled sync, current-channel state monitoring and advanced subscription payload extraction remain outstanding.
- The source-completion phase is still in progress. Untouched features will not be started until all partial migrations are completed.

### Verification
- [x] Code commit `ced04497068b5cc7496fb638c0d7fd31b260379d7ec8c9a15ebc948d85121e26` passed [CI run 47280632833](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47280632833): `npm run check`, 63/63 tests, Chrome and Firefox builds, and both artifact uploads.
- [x] The dev.16 manual test recorded no panel opening/closing or visual-use defects in the tested conditions. Browser/version was not specified; untested behavior remains outside that result.
- [ ] dev.15 has no separately recorded acceptance result.
- Do not treat a successful package build as project completion.


## [0.1.0-dev.15] — Panel fixes and four source-based features

### Fixed
- Fixed category collapse: the grid's explicit `display:grid` rule overrode the browser's `hidden` behavior. Hidden grids now use `display:none !important`.
- Fixed the red new-feature marker: `.new-dot { display:inline-block }` overrode `hidden`; hidden markers are now explicitly removed from layout.
- Kept the Pinned section independent and always expanded.

### Changed
- Added a **Reset** action for the automatic-like total. It updates the visible counter and resets the value in extension storage.
- Reduced Quick Access to **Watch History** only. Removed subscriptions, playlist/account links, ID-copy controls and the nonfunctional Info Cards control.
- Category buttons now update both content visibility and `aria-expanded`.

### Added
- **Hide Shorts Cards:** hides Shorts cards in home, search and recommendation feeds.
- **Move Comments to Side Column:** positions comments beside the player on screens 1100 px and wider.
- **Hide Community Posts:** hides community post areas in feeds.
- **Hide Feed Ads:** hides known YouTube feed ad renderers.
- All four features are off by default and remove their injected stylesheet when disabled. They are independent WebExtension implementations based on the historical archived `sources/efem360 Master-Hub.js` v2.2.0 reference. Its then-recorded metadata is historical; current source provenance and license obligations are maintained in [Licensing](docs/LICENSING.md).

### User acceptance feedback
- The dev.14 live test confirmed automatic likes, immediate counter increments and the compact threshold/counter layout.
- The user reported that category contents did not collapse, most shortcuts were incorrect, and the Info Cards control only opened the settings page. These defects are addressed in dev.15.
- GitHub Actions run [47202026124](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47202026124) passed: `npm run check`, all 56 automated tests, Chrome/Firefox builds and both artifact uploads. Live Chrome/Firefox acceptance remains pending.

## [0.1.0-dev.14] — Panel layout and automatic-like counter

### Fixed
- Updated the visible automatic-like counter immediately after the like action.
- Tracked handled video IDs to avoid counting the same video twice after navigating away and returning.

### Changed
- Replaced the threshold dropdown with a numeric 1–100 field and Apply button.
- Placed the threshold and total counter in a compact horizontal layout.
- Added category-collapse controls and multiple YouTube/account shortcuts. The user’s live test later found that category content remained visible, most shortcuts were incorrect, and the Info Cards control did not change the YouTube setting; dev.15 records and fixes those defects.
- Simplified feature descriptions for everyday users.

### Verification
- GitHub Actions run [47197629409](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47197629409) passed.
- `npm run check`, all 49 automated tests, Chrome/Firefox builds and both artifact uploads passed.
- The user’s live test confirmed automatic liking, immediate counter updates and the compact settings layout; other panel controls failed as described above.

## [0.1.0-dev.13] — Comment controls and source features

### Added
- Hide Comments, Hide Masthead, Shorts Auto Skip and Automatic Like at Watch Progress.
- Scoped the red new-feature marker to modules whose `introducedInVersion` matches the current build.

### Changed
- Consolidated the 24 JavaScript source files into one flat `sources/` directory and retained the original source contents.
- Consolidated architecture, development/testing, module inventory, roadmap, release and licensing documentation.
- Scoped the playback-speed observer to the YouTube player and released replaced video references.

### Verification
- GitHub Actions run [47187243209](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47187243209) passed 48 tests and Chrome/Firefox builds.
- The dev.12 fixes had passed user acceptance in Chrome and Firefox; dev.13 additions awaited separate live acceptance.

## [0.1.0-dev.12] — Visual and panel fixes

- Fixed Rainbow Theme scrubber styling and reduced-motion behavior.
- Replaced the YouTube logo SVG with the Premium-style SVG and restored the original SVG when disabled.
- Improved Viewer Mode matching for YouTube Studio labels and menu rows.
- Suppressed noisy storage warnings after extension-context invalidation.
- Added version information, shared API-key information, keyboard isolation and compact Paste controls.
- CI passed 38 tests and Chrome/Firefox packaging; the user completed live Chrome/Firefox acceptance.

## [0.1.0-dev.11] — Members-only badge detection

- Improved Turkish/English members-only badge matching, Unicode normalization, apostrophes, whitespace and accessibility labels.
- Added independent tests for localized badge text and manifest script ordering.
- CI passed 32 tests and Chrome/Firefox builds; live retesting of the updated filter remained pending.

## [0.1.0-dev.10] — Shared API key and summarizer source fixes

- Added a shared API-key field with show/hide, save and clear controls.
- Improved Turkish Ask-panel labels and summary-button discovery in the archived Auto Summarize source.
- The Auto Summarize feature remained outside the active module list pending live Ask-panel validation.
- Documented that extension storage does not encrypt the API key.

## [0.1.0-dev.9] — Visual modules

- Added Premium-style logo appearance and Rainbow Theme.
- Connected both features to module start/stop cleanup and kept them disabled by default.
- Automated source checks and Chrome/Firefox builds passed; live acceptance was tracked separately.

## [0.1.0-dev.8] — Viewer and preference controls

- Added Picture-in-Picture blocking, YouTube UI language and region selectors, Viewer Mode, generic setting controls and four additional archived sources.
- Deferred live-chat hiding and autoplay disabling after browser testing found them nonfunctional; their source files were retained.
- Documented that language/region preferences do not change IP or account country and that Viewer Mode is not a server-side account restriction.

## [0.1.0-dev.7] — Compact watch layout and behavior fixes

- Added a CSS-only compact watch layout.
- Improved autoplay and live-chat module handling for playlist manager state, player controls and late DOM insertion.
- Live acceptance of those two behaviors remained pending.

## [0.1.0-dev.6] — Members-only, live chat and autoplay prototypes

- Added members-only card hiding, default live-chat collapse and autoplay prevention.
- Fixed keyboard shortcut leakage from the panel search field and improved lifecycle cleanup.
- CI run [47145879241](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47145879241) passed 20 tests and Chrome/Firefox builds.
- YouTube DOM and localized badge matching limitations were documented.

## [0.1.0-dev.5] — Compact panel and source archive

- Reworked the panel into categories with feature details, search, pinning and ordering.
- Consolidated 19 main and five additional JavaScript sources into `sources/`.
- Added new-feature indicators, source provenance and consolidated project documentation.
- Removed the floating page button in favor of Ctrl+Alt+Y and the browser toolbar icon.
- The panel and then-existing features passed the recorded Chrome/Firefox acceptance tests.

## [0.1.0-dev.4] — Panel navigation

- Added the browser toolbar action and adapted the panel to the efem360 Google Control Panel visual language.
- No new YouTube feature module was added in this version.
- Chrome acceptance covered playback speed, subscribed-channel highlighting and subscriptions-only filtering.

## [0.1.0-dev.2] — Subscription modules

- Added subscribed-channel highlighting and the first subscriptions-only feed filter.
- Added shared channel identity storage and lifecycle cleanup.

## [0.1.0-dev.1] — Initial foundation

- Added Chrome and Firefox Manifest V3 configurations, the module lifecycle manager, browser storage adapter and Ctrl+Alt+Y panel.
- Added the initial playback-speed control (0.5x–5.0x), static checks, test scaffolding and GitHub Actions.
- Known gaps included incomplete source migration, pending live acceptance and license review.

## Version history note

The repository history did not contain a separate dev.3 version increment. No dev.3 changes are invented or listed.


## [0.1.0-dev.25] — Shared DOM Mutation Bus foundation

### Added
- Added `YTMH.DOMMutationBus`, sharing one MutationObserver per DOM root.
- Added selector subscriptions, unioned attribute filters, shallow-by-default matching, opt-in `deep: true`, callback error isolation, and unsubscribe/cleanup.
- Registered the shared bus in Chrome and Firefox content-script manifests.
- Migrated Subscribed Channel Highlighter and Subscriptions-only Feed to the shared bus, replacing their independent observers with subscription/unsubscribe lifecycle management.
- Added tests for observer sharing, attribute filtering, shallow/deep matching, and subscription cleanup.

### Scope note
- Other feature modules have not yet migrated; further migrations will be incremental and separately regression-tested.
