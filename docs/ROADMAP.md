# Project Roadmap

This roadmap defines the required migration order. A source file being archived or a feature being partially present does not count as completion.

## Completion contract

The project is complete only when every user-visible feature and sub-feature actually present in the 28 archived JavaScript sources has either:
1. been implemented in the extension and passed its acceptance criteria, or
2. been confirmed not to exist in the source body (for example, a filename/body mismatch), with that finding documented.

There is no license-based exclusion or delay in this project. The project owner states that the work is their own and that license headers in the source files were entered fictitiously. These headers are therefore not treated as migration gates. Technical correctness, security, privacy, YouTube compatibility, performance and browser acceptance remain mandatory.

A successful build or CI run is not proof of live YouTube behavior. Completion requires source-to-feature mapping, automated checks, Chrome and Firefox acceptance, and confirmation that no source feature remains unimplemented.

## Current stage — 0.1.0-dev.16

**Stage: Phase 1 — completing partially migrated features. Phase 1 is not complete.**

The main branch has 19 registered panel features. The source archive contains 28 JavaScript files: 23 main-pool files and five separately supplied inputs. File count and feature count are not interchangeable because individual files contain multiple independent features.

### dev.15 baseline
- [x] Category collapse behavior, pinned section behavior, automatic-like counter reset, shortcut cleanup and new-feature marker visibility fixes were committed.
- [x] Four optional features were added: Hide Shorts Cards, Move Comments to Side Column, Hide Community Posts and Hide Feed Ads.
- [x] The previously recorded dev.15 CI run passed 56 tests and Chrome/Firefox packaging.
- [ ] Live acceptance of dev.15 on YouTube in Chrome and Firefox remains pending.

### dev.16 changes
- [x] Automatic Like: add the red watch-progress threshold marker.
- [x] Automatic Like: add a persistent debug logging option.
- [x] Shorts Auto Skip: add a floating percentage HUD with green/orange/red thresholds and cleanup on disable.
- [x] Subscription records: add normalized channel-name matching as a fallback to channel ID and handle matching.
- [x] Subscription records: add an automatic DOM-loading scan on the Subscriptions page, with visible progress and cancellation. Existing records are merged; the scan does not prune records.
- [x] Subscription-only filter: refresh its in-memory index after subscription records are updated and use the normalized name fallback conservatively.
- [x] Comments Side: add the remaining source-derived thumbnail sizing, promo/chip cleanup and known ad-slot cleanup selectors.
- [x] Members-only filter: stop ignoring membership badges solely because their ancestor has aria-hidden=true; live acceptance is still required.
- [x] dev.16 CI run 47280632833 passed: 63/63 tests, Chrome/Firefox builds and both artifact uploads.
- [ ] Live acceptance of dev.16 on YouTube in Chrome and Firefox.
- [ ] Verify the combined dev.15 → dev.16 upgrade path and persistence of existing settings.

### Phase 1 — remaining partial migrations
These must be completed before any untouched feature is started.

1. **Subscribed-channel checker / synchronizer**
   - InnerTube browse continuation pagination and complete result collection.
   - API authorization/header construction and fallback behavior.
   - Iframe-based subscription-page fallback.
   - Authoritative-only pruning of channels confirmed to be unsubscribed.
   - Six-hour full sync, hourly state checks and safe cancellation.
   - Current channel subscription-state monitor.
   - Progress/title status, registered-channel listing, reset/resync and update-version notification.
   - Current dev.16 DOM scan is not a replacement for these source functions.

2. **Advanced subscriptions-only filter**
   - Legacy /c/ and /user/ channel identities.
   - Full transliteration variants and robust name normalization.
   - Browse payload, InnerTube response and watch-page data extraction.
   - Subscription video-ID indexing and continuation-aware collection.
   - Complete source page coverage and filter controls.
   - Preserve unknown/ambiguous cards; never hide a card without reliable evidence.

3. **Membership-only filter**
   - Verify badge detection on home, search, watch recommendations, playlists, Shorts, mobile layout and multiple interface languages.
   - Confirm both hide and restore behavior after SPA navigation and dynamic badge changes.

4. **Comments-side / cleanup**
   - Compare every remaining selector and responsive rule in the source against the dev.16 implementation.
   - Verify comments placement, scrolling, narrow-screen fallback and cleanup after disable.

5. **Automatic Like and Shorts Auto Skip**
   - Live-test the dev.16 marker, debug switch, threshold action, counter reset, HUD, thresholds, navigation and cleanup.
   - Resolve any source/extension behavior differences before marking these migrations complete.

## Phase 2 — features not yet integrated

Only after every Phase 1 item is complete will untouched source features be added, one after another, in this order:

1. Blacklist and whitelist manager: channel/video/comment filtering, wildcard matching, quick-add controls, pause behavior, configurable scan and statistics.
2. Return YouTube Dislike: API lookup, counts, ratio/bar, formatting and Shorts support.
3. Disable Autoplay: playlist next, channel trailers, home previews and Shorts replay.
4. Hide Live Chat by Default: initial collapse, delayed DOM handling and SPA persistence.
5. AI Content Filter: Made with AI detection, hide/dim modes, cache, counters and controls.
6. Auto Summarize / Ask automation: language detection, custom prompts, playlist mode, chat controls, queue actions, diagnostics and hotkeys.
7. YouTube Music Control Center: Opus preference, audio state, repeat, auto-pause handling, ad transitions, five-band EQ, presets, preamp, themes, floating UI, native settings integration and IndexedDB cache.
8. Commenter Channel Names: resolve @handles to channel names on supported comments, live chat, Music and Studio surfaces.
9. Age Restriction Bypass: implement the source's actual playback/response fallback behavior only after explicit technical and privacy review of its proxy/network dependencies.
10. Tabbed Watch View: the archived file named Tabbed View currently has a JavaScript body identical to the Age Restriction Bypass source. Do not invent tab functionality from its filename. Revisit only if an actual tabbed-view implementation is supplied or independently specified.

Overlapping source files are merged by behavior, not duplicated as separate panel features. The Music and Ask source variants, subscription checker variants and Master Hub snapshots must be reconciled into one feature implementation per behavior.

## Phase 3 — final completion and release

- [ ] Every source file and every user-visible sub-feature has a source-to-module mapping.
- [ ] No partially migrated feature remains.
- [ ] No untouched source feature remains.
- [ ] All modules have lifecycle cleanup, storage migration and failure handling.
- [ ] Automated tests pass.
- [ ] Chrome and Firefox package builds pass.
- [ ] Live acceptance passes in Chrome and Firefox for every feature.
- [ ] Upgrade test from dev.15 to dev.16 and then to the final build passes.
- [ ] Performance and idle resource usage are measured.
- [ ] Final changelogs, source catalog, module inventory and release notes match the shipped code.

The project must not be called complete while any source feature or sub-feature remains to be added, tested or reconciled.
