# Project Roadmap

**Last reconciled:** 2026-12-06. This document defines current priorities and open work. Historical release details belong in CHANGELOG.md.

## Current baseline

- Version: `0.1.0-dev.22`
- Working branch: `fix/dev20-stability`
- PR: [#5](https://github.com/efem360/YouTube-Master-Hub/pull/5), open and not merged into `main`.
- CI: [47572762068](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47572762068) passed; 77/77 tests and both browser builds passed.
- Package inspection: both ZIPs contain 51 files; 21 PNG icons and all seven icon sizes were verified.
- Live acceptance: incomplete. The owner passed cross-tab synchronization, independent Other sections and six visual layout previews; toolbar icons and import-difference markers failed; the three Other controls were also visible in Features.

CI and package creation are not live acceptance. Do not merge PR #5 until the live-test failures below are corrected.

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

The following order is retained from the source inventory. Before implementation, review technical feasibility, privacy, permissions and YouTube compatibility:

1. Blacklist/whitelist manager.
2. Return YouTube Dislike.
3. Disable autoplay.
4. Hide live chat by default.
5. AI content filter.
6. Auto-summarize / Ask automation.
7. YouTube Music controls.
8. Resolve commenter channel names.
9. Age-restriction behavior, only after proxy/network privacy and security review.
10. Tabbed watch view: the archived candidate currently has the same JavaScript body as the age-restriction source. Do not infer a feature from its filename.

Autoplay prevention and default live-chat collapse were previously removed from the active panel scope and deferred. They are not current features; reconsideration requires an explicit scope decision.

## Out of scope

Creating standalone Tampermonkey scripts or integrating the old four-script request into a separate Tampermonkey project is closed and excluded. The `sources/` archive is retained as reference material for the browser-extension project only.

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

1. Run CI; distinguish stale test expectations from real regressions.
2. Live-test the four dev.22 modules in Chrome and Firefox: blacklist matching/cleanup, tabbed DOM relocation/restoration, local image persistence, and RYD API CORS/DOM placement.
3. Close the previously reported dev.21 acceptance defects for toolbar icons, import-difference markers and Other-tab control placement.
4. Port low-to-medium complexity candidates from the [78-plugin audit](ADVANCED-PANEL-AUDIT.md) one at a time; consolidate overlaps.
5. Do not create an Age Restriction Bypass module unless it can avoid sending account/session authorization data to a third-party proxy.
