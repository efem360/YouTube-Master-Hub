## 0.1.0-dev.61 — DeArrow and SponsorBlock reliability fixes

- Accumulate DeArrow DOM work while an animation frame is pending so newly added cards are not dropped.
- Reprocess recycled YouTube cards when their title or thumbnail element changes, even when the video ID remains the same.
- Resolve DeArrow original/community toggles against the card's current DOM elements.
- Validate SponsorBlock full-video and point-of-interest segments using their action-specific range rules.
- Do not mark an automatic SponsorBlock skip as completed until the player duration is available.
- Show vote success only after the API confirms the vote; failed votes remain retryable.
- Observe the document root so SponsorBlock detects players mounted after SPA navigation.
- Stop requesting truncated segment UUIDs so full IDs remain compatible with vote validation.
- Add DeArrow/SponsorBlock regression checks. Live YouTube acceptance remains separate.

## 0.1.0-dev.60 — DeArrow upstream behavior rework

- Align DeArrow result trust handling with upstream ordering: only the first result is considered, and untrusted first results are not applied.
- Fetch missing duration and direct playback formats through the YouTube Innertube player endpoint.
- Add isolated local video-frame rendering when the DeArrow thumbnail cache cannot provide the requested frame; preserve the original thumbnail if rendering fails.
- Reprocess recycled YouTube cards on video-link changes and avoid duplicate nested-card processing.
- Add DeArrow metadata, rendering, trust and SPA regression coverage.

## 0.1.0-dev.59 — HAR-driven response-body filtering

- Confirmed from the supplied HAR captures that `get_watch` returns a top-level array containing ad placements under `playerResponse.playerAds`, `adPlacements`, and `adSlots`.
- The fetch filter now sanitizes the response body and returns a new `Response`, so `body` streams and `arrayBuffer()` receive the filtered payload as well as `json()` / `text()` consumers.
- When no page-local config exists on first load, the default-enabled ad filter starts at `document_start`. Explicitly disabled state is persisted and is not overridden by the first-run default.
- Added a regression test for the HAR-shaped `get_watch` array response body.
- Switched the Chrome CI harness to Selenium BiDi because branded Chrome 137+ ignores `--load-extension`.
## 0.1.0-dev.58 — uAssets-based ad filtering

- Added selected current uAssets quick-fix attestation/embed request edits to the YouTube MAIN-world filter. Only matching YouTube request objects are modified; the original `JSON.stringify` is restored when the module is disabled.
- Raw `adPlacements` / `adSlots` keys are neutralized to the uAssets `no_ads` sentinel in `player`, `get_watch`, and `resolve_url` responses; remaining known ad fields are pruned from parsed responses.
- Removed Dev.57's broad Googlevideo XHR rule. Replaced it with the conditional `expire` regex from uAssets quick-fixes; `media` resource types are not blocked.
- Added outbound request-hook status to ad-filter diagnostics.
- Expanded regression coverage for request edits, raw response rewriting, and absence of the broad Googlevideo rule.
- CI and Chrome/Firefox builds must pass. This release is not accepted as fully blocking live YouTube pre-roll/mid-roll ads until verified in a real session. The complete uBlock Origin scriptlet engine is not yet integrated into production.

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
- The audio-track resolver adapts the parsing/default-flag strategy from the MIT-licensed YouTube-Enhancer project; attribution and the license notice are recorded in `docs/GITHUB-FEATURE-RESEARCH.tr.md`. The Anti-Translate original input and standalone Tampermonkey counterpart are still absent from the source archive.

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
- CI does not measure live YouTube CPU usage. Browser profiling and owner acceptance remain outstanding; complete performance resolution is not claimed.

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
- [x] The project owner tested dev.16 and reported no panel opening/closing or visual-use defects. Newly added dev.16 behavior without negative feedback is recorded as working; the browser/version was not specified.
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
- All four features are off by default and remove their injected stylesheet when disabled. They are independent WebExtension implementations based on the MIT-licensed `sources/efem360 Master-Hub.js` v2.2.0.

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
