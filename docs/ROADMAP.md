# Project Roadmap

**Last reconciled:** 2026-12-10. This document defines current priorities and open work. Historical release details belong in CHANGELOG.md.

## Current baseline — dev.41

- Package: `0.1.0-dev.41`; branch: `feature/dev33-compact-ai-panel`.
- PR [#8](https://github.com/efem360/YouTube-Master-Hub/pull/8) is open and unmerged; its base is the dev.32 branch.
- Latest dev.41 branch-head workflow [48559770509](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48559770509) succeeded: 200/200 tests, Chrome and Firefox builds. This is automated validation only. The docs merge triggered `main` workflow [48563380102](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48563380102), which failed 17/85 tests on the older `main` source baseline; do not conflate it with the dev.41 branch run.
- Anti-Translate has five default-off options. Its tests are static source checks; live Chrome/Firefox acceptance remains outstanding.
- The dev.21 toolbar/import-marker owner-test failures are not evidenced as retested after later fixes.
- Current open work is tracked in this roadmap. Historical version movement is recorded in [CHANGELOG.md](../CHANGELOG.md).

Older dev.21–dev.24 priority records below are retained as historical acceptance context.

## Priority 0 — dev.41 Anti-Translate acceptance and fixes

1. Implement per-option rollback: when title, description, chapters, thumbnail or audio is switched off, restore only that feature's captured pre-change state immediately. Preserve all original attributes, including thumbnail `srcset`, not just the `src` value.
2. Make snapshots video-scoped. Reset/capture title, description, chapter and audio baselines on every video-ID change; do not reuse the first video's WeakMap baseline when YouTube reuses DOM/player nodes during SPA navigation.
3. Scope the observer to the watch metadata, chapter label and player thumbnail/audio surfaces. Do not install it when every content option is off; ignore mutations caused by the module itself and disconnect all observers/listeners/timers on stop.
4. Verify audio semantics. A track marked `audioIsDefault` or `isDefault` is only a default-track signal; confirm it represents original-language audio before selecting it. If the player cannot identify the original track, leave audio unchanged.
5. Replace regex-only source assertions with behavior tests for each option's enable/disable rollback, missing metadata, SPA video changes, player replacement, audio-track absence, responsive thumbnail restoration and cleanup.
6. Run live acceptance in current Chrome and Firefox: original and auto-translated title/description, chapters, thumbnail and dubbing; test signed-in/out states, videos with no chapters, videos with multiple audio tracks, navigation without full reload, and module/option toggles.
7. Resolve delivery parity: decide whether Anti-Translate is intentionally WebExtension-only or must also have a matching archived source and standalone userscript. Do not mark the feature accepted until that decision is documented.

The dev.41 branch CI is green (200/200 tests and both browser builds), but all seven items above remain open until verified.\n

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
   - The owner must verify each state in Chrome and Firefox.

2. **Backup import-difference markers**
   - Parse the backup's app version correctly.
   - Show red markers only for modules/settings introduced after the backup version.
   - Normal installation, ordinary version upgrades and routine panel use must not create markers.
   - Verify first open, panel close, tab refresh and cross-tab scenarios against the defined lifecycle.
   - Latest owner result: markers did not appear; this is not fixed/accepted.

3. **Other-tab control placement**
   - Quick Access, Shared API Key and Settings Import/Export must exist only in Other.
   - No duplicate or leaked controls may appear in Features.
   - Latest owner result reports these controls were also visible in Features.

4. **Cross-tab synchronization regression**
   - Latest owner test passed, but propagation can be delayed.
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
