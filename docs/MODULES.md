# Feature Inventory and Implementation Status

**Last reconciled:** 2026-12-06 · **Build:** 0.1.0-dev.22 · **PR:** #5, open and unmerged.

## Status vocabulary

- **Implemented (code):** an implementation exists; this does not automatically mean all source sub-features are covered.
- **Partial:** known source behavior or page coverage remains incomplete.
- **Owner-tested pass:** the owner explicitly tested the behavior and reported it working.
- **Owner-tested fail:** the owner explicitly tested it and reported a defect. It must remain open.
- **Automated only:** static/unit/CI checks passed, but live browser behavior has not been accepted.
- **Deferred:** intentionally not part of the active build at this time.
- **Not implemented:** no accepted implementation is available.

## dev.21 release and acceptance status

The current branch is `fix/dev20-stability`; PR [#5](https://github.com/efem360/YouTube-Master-Hub/pull/5) targets `main` and has not been merged.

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

Do not describe dev.21 as live-accepted. Do not merge PR #5 until the three failures above are fixed and retested in Chrome and Firefox.

## Panel feature inventory

The panel currently registers 20 features. The table below describes implementation state conservatively; "implemented" is not a claim that every source variant and YouTube page type has passed live acceptance.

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
| Disable Picture-in-Picture | Blocks supported PiP entry paths | Implemented in code; browser-specific acceptance required |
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

Autoplay prevention and default live-chat collapse were explicitly removed from the active panel scope and deferred. They are not current features.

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
