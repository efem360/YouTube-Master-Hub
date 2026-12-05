# Project Roadmap

This roadmap defines the mandatory source-migration order. Archiving a file or partially implementing a feature does not count as completion.

## Completion contract

The project is complete only when every actual user-visible feature and sub-feature found in all 28 archived JavaScript files has been implemented, mapped to its source, tested, and accepted in Chrome and Firefox. A filename/body mismatch must be recorded as a verified source mismatch rather than converted into an invented feature.

There is no license-based exclusion or delay. The project owner states that the source/work is theirs and that license headers were entered fictitiously. Those headers are not migration gates. Technical correctness, privacy, security, YouTube compatibility, performance and browser acceptance remain mandatory.

A successful build or CI run is not live acceptance. Completion means there is no remaining source feature, partial migration, unimplemented sub-feature, or unresolved source-to-module mapping.

## Current stage — 0.1.0-dev.17

**Phase 1: finish every partially migrated feature. Phase 1 is still open.**

The panel has 20 registered features, including the new central **Subscription Settings** control. The archive has 28 JavaScript files: 23 main-pool files and five additional supplied inputs. File count is not feature count; one source file can contain many user-visible features.

### dev.16 user acceptance

- [x] The project owner tested dev.16 and reported no opening/closing or visual interaction defects.
- [x] Per the owner's explicit acceptance rule, newly added dev.16 functions not reported negatively are recorded as working in that test.
- [x] No unreported browser or browser-version detail is inferred from this feedback.
- [ ] dev.15 must not be marked independently accepted unless its separate test result is recorded.

### dev.17 changes and verification

Code commit `40fa3d29e814c7c764fe8e7848cd7d4d0b22970f8583e00f324ef8ec6444f5a4` passed CI. This is not live YouTube acceptance.

- [x] Rename **Compact Watch Layout** to **Small Side Recommendations** (Turkish panel label: **Küçük Kenar Önerilenler**).
- [x] Make the Automatic Like threshold input compact (1–99), put **Total Counter** and its count on one line, add a small adjacent reset control, and remove Debug completely.
- [x] Rename **Move Comments to Side Column** to **Move Comments Beside Video**.
- [x] Bound the recommendations column to the viewport height and give it its own vertical scroll area.
- [x] Extend Hide Feed Ads to hide statement-banner promotions and Premium mealbar popups.
- [x] Add automatic clicking of the player Skip button when a skippable ad is active. Unskippable video ads are not claimed to be blocked.
- [x] Extend Hide Shorts to remove the Shorts navigation entry from the guide/mini-guide.
- [x] Add a dedicated **Subscription Settings** toggle under the Subscriptions category.
- [x] Move subscription scan, cancel, open-subscriptions and TXT export actions into Subscription Settings.
- [x] Gate Subscribed Channel Highlighter and Subscriptions Only Feed until Subscription Settings is enabled and at least one subscription record exists.
- [x] Turning Subscription Settings off also turns off dependent subscription modules.
- [x] CI run 47542325710 passed: `npm run check`, 66/66 tests, Chrome/Firefox builds and artifact uploads.
- [ ] User live acceptance of dev.17 in Chrome and Firefox.

### Phase 1 — remaining partial migrations

No untouched Phase 2 feature may be started until every Phase 1 item is complete.

1. **Subscription data and synchronizer**
   - Current dev.17 DOM scan loads rendered channel cards, merges records, supports cancellation and exports UTF-8 TXT.
   - Still required from the sources: InnerTube browse continuation pagination; complete subscription retrieval; authorization/header construction and request fallback; iframe fallback; authoritative-only pruning; six-hour full sync and hourly status checks; current-channel subscription-state monitoring; registered-channel listing; reset/resync; progress/title feedback; update-version notification.
   - Add legacy /c/ and /user/ identities and reconcile channel ID, handle and normalized-name matching.
   - Never delete existing records based on an incomplete DOM scan or ambiguous API response.

2. **Advanced subscriptions-only filter**
   - Complete transliteration variants and normalization.
   - Complete browse/InnerTube payload extraction and watch-page data collection.
   - Add subscription video-ID indexing and continuation-aware collection.
   - Reconcile all source page types and filter controls.
   - Keep unknown or ambiguous cards visible.

3. **Members-only filter**
   - dev.16's false-negative correction was not reported as defective by the owner.
   - Complete the remaining source-to-extension comparison and test desktop/mobile, search, home, watch recommendations, playlists, Shorts, localized labels, dynamic updates and restoration.

4. **Comments beside video / cleanup**
   - dev.17 constrains the recommendation list to the viewport and gives it independent vertical scrolling.
   - Compare all remaining source selectors and responsive rules; verify the video/comments/recommendations widths, wheel scrolling, narrow-screen fallback and full cleanup after disable.

5. **Automatic Like and Shorts Auto Skip**
   - dev.17 removes the debug option and redesigns the counter; verify the 1–99 input, threshold marker, one-like-per-video behavior, total count and reset.
   - Verify Shorts HUD position, progress, color thresholds, auto-advance delay, SPA navigation and cleanup.

6. **Hide Feed Ads and Hide Shorts**
   - Verify statement banners, mealbar dialogs and feed ad renderers.
   - Verify the player Skip-button automation only clicks while an ad is active and only when the button is enabled.
   - Unskippable pre-roll ads are not reliably blockable through the current CSS/content-script implementation. Network-level blocking would require a separate Manifest V3 declarativeNetRequest design, permissions, carefully scoped rules and cross-browser testing; broad YouTube request blocking can break playback.
   - Verify Shorts shelves/cards and the guide/mini-guide Shorts entry across desktop/mobile layouts.

### Phase 2 — untouched source features, strictly in this order

Only after Phase 1 is fully complete, integrate each untouched feature in sequence:

1. **Blacklist / whitelist manager** — channel, video, comment, playlist and card filtering; wildcard matching; whitelist exceptions; pause behavior; quick-add controls; configurable scanning; list editing and per-content statistics.
2. **Return YouTube Dislike** — API retrieval, dislike counts, ratio, ratio bar, number formatting, Shorts support and navigation refresh.
3. **Disable Autoplay** — playlist next video, channel trailers, home previews and Shorts replay.
4. **Hide Live Chat by Default** — initial collapse, delayed DOM handling and SPA persistence.
5. **AI Content Filter** — Made with AI detection, hide/dim/invert modes, Shorts behavior, counters, verdict cache, expiry/recheck and cache controls.
6. **Auto Summarize / Ask automation** — Ask-panel detection, multilingual prompts, custom prompt, playlist mode, live-chat controls, queue removal, diagnostics and source hotkeys.
7. **YouTube Music Control Center** — Opus preference, playback state, seamless repeat, auto-pause handling, ad transitions, five-band EQ, presets, preamp, themes, floating controls, native settings integration and IndexedDB audio cache.
8. **Show Commenter Channel Names** — resolve @handles to channel names in comments, live chat, Music comments and Studio.
9. **Age Restriction Bypass** — implement the source's actual playback/response fallback behavior only after technical, privacy and reliability review of proxy/network dependencies.
10. **Tabbed Watch View** — the archived file named Tabbed View has a JavaScript body identical to the Age Restriction Bypass source. Do not invent tabs from its filename. Revisit only if a real tabbed-view implementation is identified.

Overlapping source variants must be reconciled by behavior, not duplicated as parallel modules. This includes the Music, Ask, subscription checker/filter and Master Hub variants.

### Phase 3 — final verification and completion

- [ ] Every source file and user-visible sub-feature has a source-to-module mapping.
- [ ] No partial Phase 1 migration remains.
- [ ] No untouched Phase 2 feature remains.
- [ ] Lifecycle cleanup, storage migration, error handling and permission rationale are documented for every module.
- [ ] Automated tests pass.
- [ ] Chrome and Firefox packages build.
- [ ] Every feature passes live acceptance in Chrome and Firefox.
- [ ] Upgrade tests from dev.16 through the final build pass without losing settings or subscription data.
- [ ] Performance and idle resource usage are measured.
- [ ] English and Turkish README, changelog, roadmap, feature inventory, source catalog and release notes match the shipped code.

The project must not be called complete while any source feature or sub-feature remains to be implemented, tested, reconciled or accepted.
