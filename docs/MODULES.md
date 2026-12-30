# Feature Inventory and Implementation Status

**Current dev.40 development candidate ([#112](https://github.com/efem360/YouTube-Master-Hub/issues/112)):** the user reported most thumbnail cards have no DeArrow icon in both Chrome and Firefox (version, surface and fallback setting unconfirmed). In a controlled 12-card fixture with default random fallback, successful empty branding and eligible native images, only two initial durations were ready; ten later duration-text updates produced no new icons (2/12). The existing observer now reschedules the owning card when valid native duration text arrives for random fallback with no owned cover. Same fixture reaches 12/12 controls, one per card, at the expected 30-second timestamp. Original fallback, disabled thumbnails, unrelated/invalid text, existing cover and accepted community thumbnail behavior remain unchanged. A title-only card gaining a cover retains its existing button and explicit original-view choice. Four focused cases (three baseline failures, one preserved success), 561/561 automated tests, source check and both builds passed. No new observer, network permission, endpoint or other module change; SponsorBlock unchanged. This is a controlled cause of missing icons, not confirmation of the user's exact live conditions or proof of #61 resolution. Hosted CI and native installation remain separate. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) all 35 and [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) remain open.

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

**Partial live Dev.31 verification:** signed-out Firefox 162.0.2 official public search, 14 native cards, at 1280×814 and 680×814. #22 voice-search control 40×40 → hidden 0×0 → native 40×40; #14 classic 2013 logo 123×56 → 102×66.05 → native 123×56; all five favicon href/rel/sizes values restored exactly. No account, microphone or playback action. Current Chrome and signed-in/Premium coverage remain open; neither checklist item is closed.

**Partial live DeArrow Dev.31 verification (30 December 2026):** in signed-out Firefox 162.0.2 public YouTube search, the official DeArrow demo video QjjpDhHh_QI supplied a valid decoded visible community image. With title/thumbnail replacement enabled and contribution disabled, four physical mouse clicks on the same card switched community → original → community → original → community. The repeated community and native pixel samples matched their respective prior samples; the original native URL and cached community blob were retained. The first stop assertion encountered a detached browser element reference. In a separate real Firefox run on 30 December, the same visible 500×280 card switched community → original → community through physical clicks; the community decoded at 1280×720 and the original at 720×404. Disabling the module and reselecting the current native image confirmed its exact original URL and original pixel hash, with no remaining controls or original/applied ownership markers. No account, playback, votes or submissions. Live Chrome, other surfaces, repeat coverage and the intermittent field symptom remain open.

**Post-release status, 30 December 2026:** `0.1.2-dev.30` is available as a [GitHub prerelease](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30); [PR #93](https://github.com/efem360/YouTube-Master-Hub/pull/93) was merged to main (release source `97b7c5d`). 518/518 automated tests, both browser builds, [CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933716), [main CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52619252207) and [full native Chrome installation/lifecycle](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933758) passed. Actual Firefox 162.0.2 temporary same-numeric replacement of dev.29 and fresh installation passed with saved preferences, pinning, physical keyboard and native restoration. These are actual installation and controlled regression results, not full live YouTube acceptance. Mozilla Firefox 0.1.2 (version record 6950611) is public: [official listing](https://addons.mozilla.org/addon/youtube-master-hub/), [public API](https://addons.mozilla.org/api/v5/addons/addon/youtube-master-hub/) and the verified [signed XPI download](https://addons.mozilla.org/firefox/downloads/file/5494609/youtube_master_hub-0.1.2.xpi). #62–92 were closed as resolved narrow regressions; the actual cover defect [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) and all 35 live acceptance items in [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) remain open (0/35 checked).

**Previous verification record, 29 December 2026:** the frozen integrated local 0.1.2-dev.29 passed 514/514 automated tests and both browser builds. Firefox 162.0.2 temporary replacement from dev.28 and fresh-profile installation passed, preserving the extension ID, saved preferences, pinned module and physical keyboard controls. At that recorded checkpoint, full native Chrome installation acceptance and 34 of 35 live YouTube items remained open. The current live checklist now has 35 open items. See the [acceptance matrix](ACCEPTANCE.md) and [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29).

The 35 open module-level live checks and defect records are maintained in the [acceptance matrix](ACCEPTANCE.md). Earlier records below are historical evidence; live acceptance remains separate.

> **Historical baseline (2026-12-12):** `main` · `0.1.0-dev.57` · consolidated via [PR #14](https://github.com/efem360/YouTube-Master-Hub/pull/14). Main CI [#48908434248](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48908434248) completed successfully. Automated checks and Chrome/Firefox builds passed; live YouTube acceptance remains separate.

**Historical reconciliation:** 2026-12-12 · **Build:** 0.1.0-dev.57 · **Base:** `main` · **PR:** #14 merged. CI: static checks, automated tests and Chrome/Firefox builds passed; live acceptance remains separate.

## dev.57 regression checks in PR #30

[PR #30](https://github.com/efem360/YouTube-Master-Hub/pull/30) contains fixes for issues #22–#28 and the additional regressions listed below.

| Module | Verified behavior |
|---|---|
| Disable picture-in-picture | When a detached video is reused after the module is stopped, its original PiP setting is restored. In Chromium 156, a real playing video using the native PiP API opened before activation, closed on activation, and stayed blocked after the video element was replaced and its PiP attribute was reset. PiP reopened after disabling the module. The test used a local video fixture. The YouTube menu check remains open. At main `0de1950`, Chromium 158.0.8127.0 and Firefox 162.0.2 confirmed native video PiP entry, blocking, ongoing playback, replacement/SPA navigation and restoration using a local generated silent video. Firefox’s browser-owned context menu remained available and opened a separate PiP window even while the video property was disabled; this manual browser override is outside the website API. Chromium browser-menu behavior and live YouTube playback were not verified. |
| Tabbed watch layout | After SPA navigation replaces comments, the tab shows only the new thread. Disabling the module restores the new thread to its original location. |
| Comments on the side | A new thread replaces the old one when YouTube reuses the columns. Responsive layout changes and stopping while an update is queued were also checked. |
| Shorts auto-skip | A finished background reel does not trigger a skip when an active reel is present. A pending skip from a previous video is ignored after manual navigation. Both checks passed in an automated simulated player. A local Chromium run with a 0.6-second video reproduced native looping missing the 98% sample and suppressing the end event. The module now suspends native looping while it watches a video and restores the original loop setting when it detaches. Playback end, a loop-enabled clip and Arrow Down navigation during a pending skip all passed in the local fixture. |
| Automatic like | A disabled like button leaves the counter untouched and can be retried when enabled. The simulated player test also verified the threshold, one click per video, and counter reset. Chromium playback with a local mock button verified the 60% threshold, a single counter increment, persistence of the reset to zero, and no duplicate click on replay. A video inserted after module startup was missed before the fix. The module now binds when the active player video loads metadata. YouTube returned HTTP 403 during the access check. |
| Custom wallpaper | Clearing the image while the module is active removes its stylesheet immediately. A queued navigation update leaves the wallpaper removed. Verified with a simulated page. The local wallpaper stylesheet also follows replacement of the document head or root without a URL change; disabling removes it and cancels pending work. Head replacement verified in controlled native Chromium and Firefox fixtures; missing head at startup and full root replacement also passed in Chromium. Live acceptance remains pending. |
| Subscription scan and TXT export | Cancelling during a scroll wait saves channels collected up to cancellation and restores the initial scroll position. Export outside an active scan reads the latest saved list. The automated test checked the filename and UTF-8 BOM. |
| Subscribed channel highlighting | Matching uses channel IDs and handles when available. Recycled links lose their highlight, and unrelated channels with the same displayed name stay unmarked. Verified with simulated cards. |
| Anti-Translate | Manual audio selection is preserved through repeated updates on the same video. The original-track preference applies again on the next video. |
| SponsorBlock | Equal start and end times are accepted for point-of-interest markers. Zero-length skip segments are still rejected, and old markers are cleared when the video changes. |
| DeArrow | Branding waits for thumbnail selection before changing the card. A late response is discarded if navigation or card reuse changes the video. A Chromium fixture passed watch-title replacement, late-thumbnail switching in both directions, thumbnail retry after HTTP 204, original restoration on navigation, suggestion validation, and simulated title, image, and casual votes. Real read-only DeArrow requests returned HTTP 200 for branding and a WebP thumbnail. Community writes and full signed-in YouTube acceptance remain open. The browser regression also processed 40 eligible cards across the feed and recommendations, including multiple insertion batches before a render frame, a late video link, and a recycled card with no suggestion. Live Chromium testing of `b26a26d` found 23 initial watch recommendations. Five scrolls loaded 40 more cards in two batches. All 40 triggered a DeArrow lookup and 15 showed a replacement before the observation ended. The signed-out homepage returned no video cards, so homepage scrolling is still unverified. [Live run](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52418224822) User-reported signed-in homepage evidence: 48 initial videos and 118 more after five scrolls. DeArrow visibly changed one initial video and eight newly loaded videos. The console probe counted changes in the page and did not measure lookup coverage or verify the installed build. |
| YouTube Ad Protection | Disabling protection removes its feed styles and local page-filter configuration. A late network-rule reply cannot overwrite the current status. |
| YouTube Logo Style | Favicon ownership follows native icon changes and head replacement; the latest native icon is restored. Premium logo rollback preserves the exact original SVG children and their listeners, including a native SVG rewrite while the override is active. Controlled native Chromium/Firefox fixtures; signed-in Premium acceptance remains open. |
| Rainbow Theme | After a replacement document head the stylesheet and progress animation are restored, and disabling removes them. Controlled native Chromium/Firefox fixtures, including the reduced-motion behavior checked earlier. Live acceptance remains pending. |
| Old YouTube Interface | The grid column count accepts whole numbers from 1 to 10, including numeric strings from older settings. An invalid saved count falls back to six. Ambient-background ownership follows same-URL cinematics, watch renderer, page manager and app replacements. Old observers are detached and the original native style (including priority) is restored on light theme, route exit or stop. Controlled real Chromium/Firefox fixtures; live YouTube acceptance remains pending. |
| Watch area visibility and tabbed layout | In Chromium, hiding or removing the comments or recommendations tabs leaves the other tab contents intact. Side comments rejects activation when the tabbed layout is enabled, including outside watch pages. |
| Hide community posts | In Chromium, a mixed feed section kept its ordinary video visible while its post was hidden. A post-only section was hidden and disabling the module restored the content. |
| Viewer Mode | Direct YouTube Studio links and navigation rows that gain their labels after rendering are hidden. Reusing a row for ordinary navigation or disabling the module restores its visibility. Verified in Chromium. |
| Language and country | A local Chromium page verified that changing and restoring each preference preserved the unrelated PREF cookie field and URL parameter across reloads. Live application by YouTube remains open. |

The other locally checked scenarios covered Join, voice search, dislike, download and community post visibility, four avatar shapes, compact watch layout, masthead focus, comment hiding, legacy comment and upload appearances, viewer mode, the rainbow progress bar, and controlled language/region panel operations in Chromium and Firefox browser engines (mock extension storage API); independent rollback, reload, and preservation of later native PREF changes. This does not establish live server or signed-in behavior.

The last code revision checked was `b67c532`. All 271 automated tests passed, both extension packages built, and GitHub CI passed. The Cloud YouTube connection still returned HTTP 403 on December 29, 2026. The first pending live check is picture-in-picture before enabling the module, after enabling it, during video navigation, and after disabling it. The rest of the checklist remains open. [Issue #29](https://github.com/efem360/YouTube-Master-Hub/issues/29)

The Cloud network policy already reports unrestricted access. The outbound proxy still returned HTTP 403 during CONNECT for both desktop and mobile YouTube, before an HTTP response from YouTube. GitHub returned HTTP 200 in the same environment. The local test suite at `ead2a54` passed GitHub CI. Live checks require a browser environment that can reach YouTube. [CI run](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52415560900)

A separate GitHub-hosted Chromium run reached the live homepage, watch page, and Shorts with HTTP 200, and the dev.57 panel mounted on all three. Video playback remained blocked in the signed-out runner: YouTube returned `LOGIN_REQUIRED` on the watch page and the media element did not load. Playback and account-dependent scenarios in #29 remain open. [Hosted browser run](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52416189009) On a signed-out Chromium homepage, the masthead passed mouse hover, keyboard focus, narrow and wide viewport checks, cross-tab synchronization and cleanup. Favicon replacement, persistence after reload and restoration also passed. These results cover Chromium. Premium logo, Firefox, and account checks remain open. [Live checks](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52416664413)

### December 29 controlled regression checks

- Playback speed restores the last confirmed rate and control label after a failed settings write. A delayed storage read or rejection cannot overwrite a newer preference or restarted module.
- Members-only filtering identifies actual membership badges without hiding normal videos whose title contains membership terms. It follows replacement page roots and restores detached cards.
- These checks used controlled Chromium/Firefox fixtures, not a live signed-in YouTube session. See [the live acceptance checklist](https://github.com/efem360/YouTube-Master-Hub/issues/29).

## dev.54–dev.56 extracted modules

The current `main` baseline retains the 76 legacy Redux settings and extracts the first independent controls into dedicated modules:

| Module | User-facing function |
|---|---|
| `hide-join-button` | Hide the Join button |
| `square-subscriber-avatars` | Square avatars of subscribed channels |
| `square-own-avatar` | Square the account's own avatar |
| `square-search-avatars` | Square search-result avatars |
| `square-comment-avatars` | Square comment avatars |
| `hide-dislike-button` | Hide the dislike button |
| `hide-download-button` | Hide the Download action, including the current video menu entry |
| `hide-voice-search` | Hide the voice-search button |
| `youtube-logo-style` | Select historical logos, the actual YouTube Premium logo, and the browser-tab icon |
| `legacy-upload-icon` | Independently restore the old Create/Upload icon |
| `legacy-comment-view` | Independently restore the legacy comment styling |

The logo module's Turkish panel label is **YouTube Logo Değiştir**. The old upload icon (`altUploadIcon`) and legacy comment appearance (`extraComments`) are now standalone modules. Existing Redux preferences migrate on first load when the legacy Redux module was enabled; their CSS is no longer emitted by the Redux style map. Eight legacy settings were extracted as independent modules; logo and favicon selection are grouped in one additional module. The remaining Redux settings stay in Eski YouTube Arayüzü. This is a partial extraction, not a claim that all 76 settings have become standalone modules.

### 2026-12-12 source fixes

- Premium-logo replacement now uses a Master Hub-owned SVG marker for idempotence rather than inferring logo identity from a single path. The original SVG is restored when the module is disabled; a missing tab-icon asset no longer interrupts logo discovery.
- Aligned SponsorBlock submissions with the official server validation: send the local user ID, use `[0,0]` for full-video actions and `[time,time]` for points of interest, include the required description field, and let the server create the accepted segment UUID. Added a chapter-title field.
- Aligned DeArrow with its official client: use the local user ID, the official `seedrandom.alea(videoID)` random-frame algorithm, and the official thumbnail-cache parameters for title, official time, livestream state and watch-page generation. Thumbnail bytes are fetched through the extension background rather than directly from the page.
- Clear the affected DeArrow cache after submissions and votes. Rewrote user-facing feature explanations and all 78 legacy appearance-setting descriptions in plain Turkish.
- Members-only filtering now recognizes current camelCase badge markup and the membership-star SVG path, alongside legacy badge selectors.
- The toolbar can recover a stale YouTube content-script context after an explicit click by requiring a storage acknowledgement and reloading only a completed tab that does not respond.
- A narrow third-party Googlevideo GET/XHR rule was added; it does not target `media` requests. This is not a complete uBlock Origin integration.
- CI [#48908434248](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48908434248) passed all tests and both browser builds. Live YouTube acceptance, actual video-ad removal and playback integrity remain unverified.

## dev.23 performance hotfix status

CI [47596982810](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47596982810) passed 101/101 tests and both browser builds. This is automated verification only; live YouTube behavior and CPU usage have not yet been accepted.

- Blacklist, subscription-only filtering and subscription highlighting process newly inserted renderer/link subtrees incrementally.
- Premium-style logo processes newly inserted logo subtrees; the members-only filter no longer has a redundant document-wide observer.
- Live-chat observation is scoped to the watch layout.
- Storage changes are routed only to modules declaring the affected keys.
- Panel keyboard events are stopped after internal panel handlers run.
- Dislike API requests have a 7-second timeout and bounded native-button discovery.

The user's reported blacklist, keyboard, dislike latency and overall CPU/fan issues remain open until live retesting confirms them.

## Status vocabulary

- **Implemented (code):** an implementation exists; this does not automatically mean all source sub-features are covered.
- **Partial:** known source behavior or page coverage remains incomplete.
- **Owner-tested pass:** the owner explicitly tested the behavior and reported it working.
- **Owner-tested fail:** the owner explicitly tested it and reported a defect. It must remain open.
- **Automated only:** static/unit/CI checks passed, but live browser behavior has not been accepted.
- **Deferred:** intentionally not part of the active build at this time.
- **Not implemented:** no accepted implementation is available.

## dev.21 release and acceptance status

Historical dev.21 acceptance context: branch `fix/dev20-stability`; PR [#5](https://github.com/efem360/YouTube-Master-Hub/pull/5) was closed without merging.

CI run [47572762068](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47572762068) passed `npm run check`, 77/77 tests, Chrome build and Firefox build. Both ZIP artifacts were inspected: 51 files per package, 21 PNG icons, all manifest icon references present and all seven icon dimensions present. Artifact checksums are recorded in the README and release notes.

### Latest owner test results

| Area | Result | Notes |
|---|---|---|
| Cross-tab module and setting synchronization | **Owner-tested pass** | Changes propagate; latency varies with tab startup and machine performance. |
| Other-tab independent sections | **Owner-tested pass** | Three sections no longer share a common card/bubble. |
| Six visual watch-layout previews | **Owner-tested pass** | All six previews behaved as expected. |
| Toolbar icon states | **Owner-tested fail** | Icons did not work correctly for open, closed and passive states. |
| Import-difference red markers | **Owner-tested fail** | Markers did not appear after importing an older backup. |
| Quick Access / Shared API Key / Settings Import placement | **Owner-tested fail** | These controls were also visible in Features; they must exist only in Other. |

Do not describe dev.21 as live-accepted. PR #5 is closed; the owner-reported toolbar/import placement failures have not been confirmed as retested on the current main build.

## Panel feature inventory

The current content entry registers 38 modules. The table below retains the historical feature inventory and is not the full current live-acceptance matrix; see [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) and #22–#28 for the current verification scope. The table below describes implementation state conservatively; "implemented" is not a claim that every source variant and YouTube page type has passed live acceptance.

| Feature | Current implementation / dependency | Status |
|---|---|---|
| Playback Speed | Player speed control, 0.5x–5.0x | Implemented; browser regression acceptance required |
| Subscription Settings | DOM scan, cancellation, Subscriptions shortcut and TXT export | Partial; source synchronizer is not complete |
| Subscribed Channel Highlighter | Uses local subscription records; gated by Subscription Settings and ready data | Partial |
| Subscriptions Only Feed | Filters using subscription data | Partial; payload/page coverage remains |
| Hide Members-only Videos | Filters members-only cards | Implemented in code; full page/language coverage not accepted |
| Small Side Recommendations | Compact watch-page recommendation layout | Implemented in code; live regression acceptance required |
| Premium-style Logo | YouTube Premium-style logo presentation | Implemented in code |
| Rainbow Theme | Page theme styling | Implemented in code |
| Disable Picture-in-Picture | Blocks supported video/website PiP entry paths; manual browser PiP may remain available | Local Chromium/Firefox video API verified; live YouTube and Chromium browser menu acceptance remain open |
| YouTube Language | Changes YouTube interface language preference | Implemented in code; cookie/locale acceptance required |
| YouTube Region | Changes YouTube region preference | Implemented in code; does not change IP or account country |
| Viewer Mode | Hides selected creator/upload/Studio entry points and handles configured routes | Implemented in code; not an account security boundary |
| Hide Comments | Hides the comments area | Implemented in code |
| Hide Masthead | Hides/reveals the top masthead according to interaction | Implemented in code |
| Shorts Auto Skip | Advances Shorts playback near completion | Implemented in code; live regression acceptance required |
| Automatic Like at Watch Progress | Likes at configured percentage; total counter/reset | Implemented in code; creates a real account interaction when enabled |
| Hide Shorts | Hides Shorts cards/navigation entries | Implemented in code; desktop/mobile acceptance required |
| Move Comments Beside Video | Three-column layout with six orderings and independent areas | Implemented in code; latest visual selector owner-tested pass; full responsive acceptance remains |
| Hide Community Posts | Hides community post surfaces | Implemented in code |
| Hide Feed Ads | Hides selected feed promotions and clicks Skip only for an active skippable player ad | Limited implementation; unskippable ads are not blocked |

## Cross-cutting behavior

- Features are independently controlled through the module manager.
- Features default to disabled unless the module definition explicitly states otherwise.
- Subscription-dependent modules require Subscription Settings and a non-empty validated local subscription list.
- Disabling Subscription Settings disables its dependent modules.
- Settings are stored in browser-local extension storage.
- Module state and settings synchronize across open YouTube tabs. The owner tested this successfully, with variable propagation delay.
- Panel visibility is per tab; shared module/settings values are stored across tabs.
- The toolbar icon must represent the active tab's panel visibility and Hub passive state. This is currently a known live-test failure.
- Backup import is intended to show red markers only for modules/settings introduced after the backup's recorded app version. This is currently a known live-test failure.
- Quick Access, Shared API Key and Settings Import/Export belong only in the Other tab. Their duplicate appearance in Features is a known layout defect.
- The panel's six watch-layout previews and independent Other-tab sections passed the latest owner test.

## Subscription Settings contract and remaining work

The current DOM scan reads rendered channel cards, merges records, supports cancellation and TXT export. It is not equivalent to the full source synchronizer.

Remaining source parity includes continuation-aware InnerTube retrieval, authorization/header handling and fallback paths, iframe fallback, authoritative-only pruning, scheduled synchronization, current-channel state monitoring, legacy channel identities, complete ID/handle/name normalization and complete page coverage.

Never delete existing subscription records based only on incomplete DOM results or ambiguous API responses. Unknown or ambiguous content should remain visible in filtering features.

## Partially migrated source behaviors

1. **Subscription synchronizer:** complete retrieval, continuation pagination, request fallback, iframe fallback, safe pruning, scheduled refresh, state monitoring and legacy identities.
2. **Subscriptions-only filter:** full payload extraction, video-ID indexing, normalization/transliteration and page coverage.
3. **Members-only filter:** compare all source selectors and validate desktop/mobile, search, home, watch recommendations, playlists, Shorts, localization, dynamic updates and restoration.
4. **Comments beside video:** finish selector/responsive comparison, narrow-screen behavior, independent scrolling and cleanup verification.
5. **Automatic Like / Shorts Auto Skip:** verify thresholds, one action per video, counter/reset, HUD, delay, SPA navigation and cleanup.
6. **Hide Feed Ads / Hide Shorts:** verify supported renderers, promotions, active skippable-ad handling and Shorts entry points. Unskippable video ads are outside the current guarantee.

## Deferred or not-yet-implemented extension features

Remaining source-derived extension work is tracked in [Roadmap](ROADMAP.md): AI-content filtering; Ask/summarization automation; YouTube Music controls; commenter channel-name resolution; and any safe age-restriction behavior after privacy/security review. Blacklist Manager, Return YouTube Dislike and Tabbed Watch Layout are now present in dev.22. The standalone Tampermonkey counterpart is tracked separately from the WebExtension module.

Autoplay prevention and default live-chat collapse were explicitly removed from the active panel scope and deferred. They are not current features. The unregistered autoplay source has controlled Chromium/Firefox lifecycle regression coverage: replaced Shorts videos restore their loop attributes and release observers; detached channel previews release play listeners on replacement and stop. This does not activate the module.

## Out of scope

Each accepted feature follows the dual-delivery workflow: preserve the original input in `sources/incoming/`, maintain a standalone efem360 Tampermonkey script in `sources/`, and implement a separate WebExtension module in `src/modules/`. Neither runtime depends on the other. The supplied Age Restriction Bypass source remains excluded for its third-party credential forwarding behavior.

## Completion criteria

Every real user-visible source behavior must be mapped, implemented or explicitly excluded, tested, and accepted in Chrome and Firefox. Automated tests and successful packages are necessary but not sufficient. The project is not complete while known owner-tested failures, partial source migrations or required browser acceptance remain open.

## dev.22 new modules

| Module | Category | Status | Description |
|---|---|---|---|
| `blacklist-manager` | Security & Privacy | Code added; CI 90/90 and Chrome/Firefox builds passed; live acceptance pending | Blacklist/whitelist, wildcard matching, quick-add, comment/Shorts/channel-owner controls |
| `tabbed-watch-layout` | View & Personalization | Code added; CI 90/90 and Chrome/Firefox builds passed; live acceptance pending | Tabs for description, comments and related videos; mutually exclusive with Comments Beside Video |
| `custom-wallpaper` | View & Personalization | Code added; CI 90/90 and Chrome/Firefox builds passed; live acceptance pending | Compresses a user-selected image and stores it in extension-local storage |
| `return-dislike-display` | Player | Code added; CI 90/90 and Chrome/Firefox builds passed; live acceptance pending | Reads estimated count from RYD API; does not submit votes |

The Age Restriction Bypass module was not added. The supplied source captures Google `Authorization` and related session headers and forwards them to a third-party account proxy. The feature remains blocked until that data transfer can be removed safely. The 78-plugin Advanced Control Panel audit is [documented separately](ADVANCED-PANEL-AUDIT.md).

## Incoming source mapping — eight original files

- **Smart Auto Like:** mapped to `auto-like-at-progress`. The extension carries the threshold, progress marker, one-like-per-video behavior and count/reset. The incoming script's debug switch and total-watch-time statistic are not carried over; this is a documented parity gap, consistent with the earlier decision to keep the panel compact.
- **Dislike Counter:** mapped to `return-dislike-display` as a read-only count feature. The 3,642-line source also contains vote-transition/submission logic and extensive Shorts handling; those voting paths are intentionally excluded. The extension does not submit votes or register credentials.
- **Advanced Control Panel:** 78 plugin registrations were statically inventoried in [the audit](ADVANCED-PANEL-AUDIT.md). Registration and `_runtime` presence do not prove current YouTube compatibility; per-plugin behavioral tests remain open. Three entries require an API key.
- **User Blocker:** mapped to `blacklist-manager`, including blacklist/whitelist, wildcard matching, quick-add, comment/Shorts filtering and optional playback pause.
- **Tabbed Watch Layout:** mapped to `tabbed-watch-layout`; six orders are supported and moved DOM nodes are restored on cleanup. The incoming and existing standalone userscript bodies match after excluding metadata.
- **Age Restriction Bypass:** excluded. The source captures Google authorization/session headers and forwards them to a third-party proxy.
- **Comments Column and Cleanup:** its CSS layout and cleanup selectors are distributed across `comments-side`, `hide-feed-ads` and `hide-community-posts`; no duplicate monolithic module is added.
- **Background Changer:** the original CSS references a remote image URL. The requested implementation instead uses a user-uploaded image stored locally by the extension; no remote wallpaper URL is used.

These are source-to-module mappings and static findings. The dev.22 CI validates code and packaging, not live behavior of every source feature or standalone userscript.

## dev.41 module addition — Anti-Translate

- `anti-translate`: default disabled; independent default-off options for title, description, chapters, thumbnail and audio/auto-dubbing. Original metadata is read from `ytInitialPlayerResponse.videoDetails`; the module itself makes no network request.
- **Automated acceptance:** CI [48575074114](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48575074114) passed 206/206 tests and both browser builds. Live Chrome/Firefox YouTube acceptance remains unrecorded.
- **Audio implementation:** nested/non-enumerable descriptors are resolved; unique top-level default markers can correct inverted descriptor flags; non-auto-dubbed tracks are preferred; `setAudioTrack` receives the full track object; Shorts uses `#shorts-player`; state is scoped to the current video and restoration does not override a later user track change.
- **Observer and restoration:** individual options restore their own changes; thumbnail `src`, `srcset` and `sizes` are restored; observer is scoped to watch/Shorts roots and not installed when all options are off.
- **Delivery parity:** no matching raw input under `sources/incoming/` or standalone userscript exists in the current source inventory. Source provenance and dual-delivery status remain open.

See [CHANGELOG.md](../CHANGELOG.md) for the dev.19–dev.41 additions, removals, deferrals and reversions.


## Additional controlled regression checks — 29 December 2026

- **DeArrow:** Native local images and a deferred mock response reproduced three stale writes after stop, manual original-image selection and card reuse. Chromium and Firefox passed all three after the fix, and the replacement card still loaded its valid image and restored the correct original. No external write or signed-in YouTube check was performed.
- **Panel pins:** A rejected storage write previously left a false pinned state; overlapping delayed writes could lose a later pin. Controlled Chromium and Firefox panels now roll failed changes back with a visible error and preserve both rapid selections. Storage is simulated; no global multi-tab atomicity is claimed.
- **Tabbed watch layout:** At 640px, if native related or comment content is replaced inside a moved tab, the selected tab stays visible and disabling restores the latest native nodes, not detached earlier ones. Controlled Chromium and Firefox fixtures.
- **Deferred live chat source:** Manual expansion survives a synchronous page-data event, a late full watch-root replacement restores the old chat and binds the new one, and stopping restores a module-owned collapse. Verified in controlled native Chromium and Firefox alongside the active tab layout; the chat module remains unregistered in both manifests and the entry point.

- **DeArrow branding:** A successful simulated service write invalidated delayed same-video reads at both content and background boundaries; stop/restart discarded pending reads. Native Chromium and Firefox used mocked messages and fetches. No real community write or live acceptance was performed.
- **Comments Side and watch-area visibility:** Controlled native Chromium and Firefox reproduce storage failures, later successful retries, newer external settings, delayed startup cancellation, and native comments replacement. Failed values do not leak into the rendered layout; disabling restores the current native renderer.
- **Diagnostics:** Controlled native panels distinguish a normal acknowledgement from a superseded or cleared probe; the latter has unknown counts and timing rather than a false zero. Copied JSON matches the report. The fixture is not a real CPU or live YouTube performance benchmark.
