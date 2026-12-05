# Feature Inventory and Source Migration Status

## Status definitions

- **Integrated:** The source behavior is implemented.
- **Partial:** One or more user-visible source sub-features remain.
- **Live accepted by owner:** The project owner tested the build and did not report a defect in the listed new behavior.
- **CI pending:** The current source revision has not yet passed automated checks and packaging.
- **Not integrated:** No active panel implementation exists.
- **Source mismatch:** The filename describes behavior not present in the JavaScript body.

## Ownership and migration policy

The project owner states that the source/work is theirs and that archived license headers were entered fictitiously. License labels are not a reason to omit, postpone or reorder features. Technical review of external requests, internal YouTube APIs, proxies, storage, privacy, security, reliability and performance remains required.

## Current panel inventory — dev.19

There are 20 registered panel features:

| Panel feature | Source / origin | Current status |
|---|---|---|
| Playback Speed | efem360 playback-speed source | Integrated |
| Subscription Settings | Subscription checker sources and dev.17 UI | New central control; DOM scan, cancel and TXT export; API/iframe sync remains partial |
| Subscribed Channel Highlighter | subscription highlighter/checker variants | Partial: gated by Subscription Settings; full API/iframe sync, safe authoritative pruning, scheduled sync and legacy identities remain |
| Subscriptions Only Feed | subscription filter variants | Partial: gated by Subscription Settings; payload extraction, full transliteration, video-ID index and remaining page coverage remain |
| Hide Members-only Videos | members-only source | dev.16 correction tested without a reported defect; remaining source comparison and full layout/language coverage remain |
| Small Side Recommendations | compact-watch source | Existing CSS behavior; renamed in dev.17 |
| Premium-style Logo | Premium logo source | Integrated |
| Rainbow Theme | rainbow theme source | Integrated |
| Disable Picture-in-Picture | PiP source | Integrated |
| YouTube Language | language source | Integrated |
| YouTube Region | region source | Integrated |
| Viewer Mode | viewer mode source | Integrated |
| Hide Comments | user-requested module | Integrated |
| Hide Masthead | Master Hub source | Integrated |
| Shorts Auto Skip | Master Hub source | dev.16 HUD behavior accepted by owner; remaining source comparison and dev.17 regression test |
| Automatic Like at Watch Progress | Master Hub source | dev.16 marker behavior accepted by owner; dev.17 compact 1–99 counter/reset UI and debug removal |
| Hide Shorts | Master Hub source | Feed cards plus Shorts guide/mini-guide entry hiding added in dev.17; live acceptance pending |
| Move Comments Beside Video | Master Hub and comments-cleanup sources | Independent scrolling and viewport height added in dev.17; responsive/source comparison and live acceptance pending |
| Hide Community Posts | Master Hub source | Existing implementation; no defect reported in dev.16 feedback |
| Hide Feed Ads | Master Hub source plus user-provided selectors | Statement banner and mealbar promo hiding; skippable player ads auto-click Skip; unskippable video ads are not blocked |


## dev.16 owner acceptance record

The project owner tested dev.16 and reported no panel opening/closing or visual-use defects. Under the owner's explicit acceptance rule, newly added behavior without negative feedback is recorded as working in that test. No browser/version detail is inferred.

## dev.19 panel and backup behavior

- The active/passive control is in the panel header: **Ⅱ** pauses the Hub and **▶** resumes it.
- In passive mode, enabled modules are stopped but the panel remains accessible. The panel body and module controls are inert.
- The toolbar icon reflects panel visibility and active state with the supplied **Panel Open**, **Panel Closed**, or **Panel Passive** artwork. Toolbar clicks only open/close the panel.
- Move Comments Beside Video supports all six orderings of Comments, Video and Recommendations. CSS Grid keeps the player and its controls separate from adjacent columns.
- The Other tab contains Quick Access, Shared API Key, and Settings Import/Export.
- JSON backups include extension-local settings and data; the shared API key may be included, so backup files should be kept private.
- Import replaces current local settings and reloads the tab to apply all module states. The backup stores its app version; features missing from older backups remain disabled and newer modules/settings receive red markers.

## Subscription Settings contract

- The **Subscription Settings** module must be enabled before any subscription-data consumer can be enabled.
- A non-empty validated local subscription list must exist before **Subscribed Channel Highlighter** or **Subscriptions Only Feed** can be enabled.
- The settings section owns scan, cancellation, opening the Subscriptions page and TXT export actions.
- Disabling Subscription Settings automatically disables dependent modules.
- The DOM scan merges records and does not delete existing records. TXT export contains channel name, handle and channel ID when available.
- The current DOM scan is not the complete source synchronizer.

## Phase 1 — partial migrations still open

No untouched feature may start before every item below is complete.

### Subscription checker and synchronizer
- InnerTube browse continuation pagination and complete subscription retrieval.
- API authorization/header construction and request fallback.
- Iframe fallback.
- Authoritative-only removal of channels confirmed to be unsubscribed.
- Six-hour full sync and hourly state checks.
- Current-channel subscription-state monitoring.
- Registered-channel listing, reset/resync, progress/title feedback and update-version notice.
- Legacy /c/ and /user/ URL identities.
- Complete ID/handle/name matching and transliteration.
- Browse/InnerTube payload extraction, watch-page data collection and subscription video-ID indexing.
- Continuation-aware collection and complete page coverage.

### Advanced subscriptions-only filter
- Full payload extraction and video-ID indexing.
- Full transliteration/normalization variants.
- Complete source page coverage and all filter controls.
- Unknown or ambiguous cards must remain visible.

### Members-only
- Compare every source behavior and verify home, search, watch recommendations, playlists, Shorts, desktop/mobile, localization, dynamic updates and restoration.

### Comments beside video
- Compare every source selector and responsive rule.
- Verify player, comments and recommendation dimensions; independent mouse-wheel scrolling; narrow-screen fallback and cleanup.

### Automatic Like / Shorts Auto Skip
- Verify 1–99 threshold, marker, one action per video, total counter and reset.
- Verify HUD position, progress, colors, delay, SPA navigation and cleanup.
- Debug controls are intentionally removed from Automatic Like.

### Hide Feed Ads / Hide Shorts
- Verify statement banner, mealbar popup and feed renderers.
- Verify automatic Skip only while an ad is active and the button is enabled.
- Unskippable pre-roll ads are outside the current module's guaranteed capability. Reliable network blocking would require a separate DNR design and may disrupt video playback.
- Verify Shorts cards/shelves and guide/mini-guide entry on desktop and mobile.

## Phase 2 — untouched source features, fixed order

1. Blacklist / whitelist manager.
2. Return YouTube Dislike.
3. Disable Autoplay.
4. Hide Live Chat by Default.
5. AI Content Filter.
6. Auto Summarize / Ask automation.
7. YouTube Music Control Center.
8. Show Commenter Channel Names.
9. Age Restriction Bypass (after proxy/network privacy and reliability review).
10. Tabbed Watch View only if a real implementation is found; the archived file currently duplicates the Age Restriction Bypass JavaScript body.

Overlapping source variants are merged into one behavior, not duplicated as parallel features.

## Final completion gate

The project is complete only when every actual source feature and sub-feature is implemented, source-mapped, tested and accepted in Chrome and Firefox. No partial Phase 1 behavior or untouched Phase 2 feature may remain. CI success alone is not acceptance.
