# Advanced Control Panel — Audit of 78 Source Plugins

This historical source inventory maps the 78 registered features to the project's development plan. Dev.29's 514/514 local tests and both builds verified bounded observation, preference persistence and native restoration within their tested scope. [Current acceptance and measurement scope](ACCEPTANCE.md) is tracked separately; matched actual-page CPU/heap/console profiling remains open.

**Historical project baseline:** dev.41 on `main`; PR #8 merged on 2026-12-10. Main CI [48569835239](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48569835239) passed 203/203 tests and both browser builds. This remains a historical static source audit, not live compatibility proof. See [CHANGELOG.md](../CHANGELOG.md).


> Audit date: 2026-12-06. This inventory statically records source entries, `_runtime` functions and declared page scopes. It is not evidence that the plugins currently work on YouTube.

## dev.23 runtime performance audit

The WebExtension runtime was statically reviewed separately from the 78-plugin source inventory. The following unnecessary work patterns were corrected:

- Blacklist and subscription filters process added renderer/link subtrees rather than rescanning the entire page after each mutation.
- Premium-style logo processes inserted logo subtrees only.
- The members-only filter's redundant document-wide observer was removed.
- Live-chat observation is scoped to the watch layout.
- Storage synchronization is limited to modules declaring changed keys.
- Panel keyboard events are isolated from document-level shortcuts.
- Dislike count requests have a timeout and bounded button discovery.

CI [47596982810](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47596982810) passed 101/101 tests and both browser builds. Static tests do not measure CPU use; live YouTube profiling and complete acceptance remain separate.

## Summary

- The source contains **78 plugin registrations**, each with a `_runtime` function. Presence in source does not prove current runtime compatibility.
- Plugins depend on the shared `NOVA` runtime, `user_settings`, `NOVA.css`, `NOVA.waitSelector` and shared page lifecycle. They cannot be copied directly into Master Hub; each selected feature must be rewritten as an independent module.
- At least three features explicitly warn that a Google/YouTube Data API key is required: `comments-sort`, `channel-videos-count`, and `video-date-format`.
- Return YouTube Dislike was added in dev.22 as a read-only count module. The source's vote submission and Shorts vote-state logic were not ported.
- Age/content-warning bypass and regional restriction bypass were excluded from this release because of proxy, account/session-data and access-control implications.

## Triage

**Low-to-medium complexity candidates:** mostly DOM/CSS behavior without an external API. Rewrite and test these first.

**Medium-to-high complexity:** API, player control, DOM relocation, channel/account state, advanced comments or playlist interactions. Each needs a separate prototype and acceptance test.

**Overlap with existing modules:** do not add duplicate behavior. Extend the current module or enforce mutual exclusion.

**Security/compatibility review:** proxy, session, region/age restriction or access-control behavior remains outside the default integration scope.

## Inventory of all 78 source plugins

| # | Source ID | Source title | Section | Declared pages | API key | Initial disposition |
|---:|---|---|---|---|---|---|
| 1 | `comments-sort` | Comments sort | comments | watch, -mobile | Yes | Medium-to-high complexity; inspect separately |
| 2 | `comments-popup` | Comments section in popup | comments | watch, -mobile | No | Medium-to-high complexity; inspect separately |
| 3 | `comments-expand` | Expand comments | comments | watch, -mobile | No | Low-to-medium complexity candidate |
| 4 | `square-avatars` | Square avatars | comments | *, -live_chat | No | Medium-to-high complexity; inspect separately |
| 5 | `comments-visibility` | Collapse comments section | comments | watch, -mobile | No | Overlap with existing module; compare first |
| 6 | `metadata-hide` | Hide metadata | details | watch | No | Low-to-medium complexity candidate |
| 7 | `description-expand` | Expand description | details | watch, -mobile | No | Low-to-medium complexity candidate |
| 8 | `description-timestamps-scroll` | No scroll to top when clicking timestamps | details | watch, -mobile | No | Low-to-medium complexity candidate |
| 9 | `redirect-disable` | Clear links from redirect | details | watch, channel | No | Low-to-medium complexity candidate |
| 10 | `details-buttons` | Buttons | details | watch, -mobile | No | Medium-to-high complexity; inspect separately |
| 11 | `description-popup` | Description section in popup | details | watch, -mobile | No | Medium-to-high complexity; inspect separately |
| 12 | `save-to-playlist` | Add sort/filter to  | details | home, feed, channel, results, watch, -mobile | No | Medium-to-high complexity; inspect separately |
| 13 | `channel-videos-count` | Show channel videos count | details | watch, -mobile | Yes | Medium-to-high complexity; inspect separately |
| 14 | `video-date-format` | Date format display | details | watch, -mobile | Yes | Medium-to-high complexity; inspect separately |
| 15 | `return-dislike` | Show dislike count | details | watch, -mobile | No | Overlap with existing module; compare first |
| 16 | `transcript` | Show transcript | details | watch, -mobile | No | Medium-to-high complexity; inspect separately |
| 17 | `page-logo` | YouTube logo link | header | *, -embed, -mobile, -live_chat | No | Low-to-medium complexity candidate |
| 18 | `search-query` | Search filter | header | results | No | Medium-to-high complexity; inspect separately |
| 19 | `header-compact` | Header compact | header | *, -embed, -mobile, -live_chat | No | Low-to-medium complexity candidate |
| 20 | `header-unfixed` | Header unpinned | header | *, -embed, -mobile, -live_chat | No | Low-to-medium complexity candidate |
| 21 | `subscriptions-home` | Redirect from home page to subscriptions page | header | home | No | Medium-to-high complexity; inspect separately |
| 22 | `scroll-to-top` | Add  | other | *, -embed, -mobile, -live_chat | No | Low-to-medium complexity candidate |
| 23 | `thumbs-title-filter` | Block thumbnails by title | other | *, -embed, -mobile, -live_chat | No | Medium-to-high complexity; inspect separately |
| 24 | `pages-clear` | Clear pages of junk | other | results, watch, embed, -mobile | No | Low-to-medium complexity candidate |
| 25 | `thumbnails-clear` | Clear thumbnails | other | home, feed, channel, watch | No | Low-to-medium complexity candidate |
| 26 | `search-filter` | Blocked channels | other | results, feed, -mobile | No | Overlap with existing module; compare first |
| 27 | `thumbs-hide` | Thumbnails filter | other | home, results, feed, channel, watch, -mobile | No | Medium-to-high complexity; inspect separately |
| 28 | `thumbnails-watched` | Mark watched thumbnails | other | home, results, feed, channel, watch, -mobile | No | Medium-to-high complexity; inspect separately |
| 29 | `default-miniplayer-disable` | Disable miniplayer | other | watch, -mobile | No | Medium-to-high complexity; inspect separately |
| 30 | `channel-trailer-stop-preload` | Stop play channel trailer | channel | channel, -mobile | No | Medium-to-high complexity; inspect separately |
| 31 | `thumbnails-title-normalize` | Decapitalize thumbnails title | other | home, feed, channel, watch | No | Low-to-medium complexity candidate |
| 32 | `collapse-navigation-panel` | Collapse navigation panel | other | *, -watch, -embed, -live_chat | No | Low-to-medium complexity candidate |
| 33 | `shorts-redirect` | Redirect Shorts to regular (watch) URLs | player | shorts | No | Low-to-medium complexity candidate |
| 34 | `rss-link` | Add RSS feed link | channel | channel, playlist, -mobile | No | Low-to-medium complexity candidate |
| 35 | `channel-default-tab` | Default tab on channel page | channel | channel | No | Low-to-medium complexity candidate |
| 36 | `thumbnails-grid-count` | Thumbnails count in row | other | feed, channel, -mobile | No | Low-to-medium complexity candidate |
| 37 | `thumbs-preview-stop` | Autostop thumbnail playback on hover | other | home, feed, -mobile | No | Low-to-medium complexity candidate |
| 38 | `player-control-below` | Control panel below the player | player | watch, -mobile | No | Medium-to-high complexity; inspect separately |
| 39 | `player-hide-elements` | Hide some player buttons/elements | player | watch, embed, -mobile | No | Overlap with existing module; compare first |
| 40 | `player-resize-ratio` | Player force resize 16:9 | player | watch | No | Low-to-medium complexity candidate |
| 41 | `player-hotkeys-focused` | Player shortcuts always active | player | watch, embed, -mobile | No | Medium-to-high complexity; inspect separately |
| 42 | `disable-player-sleep-mode` | Disable the  | player | watch, -mobile | No | Security/compatibility review |
| 43 | `embed-show-control-force` | Force enable control panel (for embed) | player | embed | No | Medium-to-high complexity; inspect separately |
| 44 | `time-jump` | Jump time/chapter | player | watch, embed, -mobile | No | Medium-to-high complexity; inspect separately |
| 45 | `player-indicator` | Replace HUD (bezel) | player | watch, embed, -mobile | No | Medium-to-high complexity; inspect separately |
| 46 | `theater-mode` | Theater mode | player | watch, -mobile | No | Overlap with existing module; compare first |
| 47 | `page-title-time` | Show time in tab title | player | watch | No | Medium-to-high complexity; inspect separately |
| 48 | `player-progress-bar-color` | Player progress bar color | player | watch, embed, -mobile | No | Overlap with existing module; compare first |
| 49 | `embed-popup` | Open embedded to popup | player | embed, -mobile | No | Medium-to-high complexity; inspect separately |
| 50 | `sponsor-block` | SponsorBlock | player | watch, embed | No | Medium-to-high complexity; inspect separately |
| 51 | `player-live-duration` | Show duration on live video | player | watch, embed, -mobile | No | Low-to-medium complexity candidate |
| 52 | `player-disable-fullscreen-scroll` | Disable scrolling for fullscreen player | player | watch | No | Low-to-medium complexity candidate |
| 53 | `player-control-autohide` | Hide player control panel if not hovered | player | watch, -mobile | No | Low-to-medium complexity candidate |
| 54 | `scrollbar-hide` | Hide scrollbar (for watch page) | player | *, -embed, -mobile | No | Low-to-medium complexity candidate |
| 55 | `player-loop` | Add repeat (loop) playback button | player | watch | No | Low-to-medium complexity candidate |
| 56 | `video-unblock-warn-content` | Skip warn about inappropriate/offensive content | player | watch, embed, -mobile | No | Security/compatibility review |
| 57 | `save-channel-state` | Add button  | player | watch, embed | No | Medium-to-high complexity; inspect separately |
| 58 | `time-remaining` | Remaining time | player | watch, embed, -mobile | No | Low-to-medium complexity candidate |
| 59 | `player-float-progress-bar` | Float player progress bar | player | watch, embed, -mobile | No | Medium-to-high complexity; inspect separately |
| 60 | `player-quick-buttons` | Custom player buttons | player | watch, embed, -mobile | No | Medium-to-high complexity; inspect separately |
| 61 | `video-unblock-region` | Try unblock if video not available in your country | player | watch, -mobile | No | Security/compatibility review |
| 62 | `subtitle-style` | Subtitles (captions) style | player | watch, embed, -mobile | No | Medium-to-high complexity; inspect separately |
| 63 | `video-autostop` | Stop video preload | player | watch, embed | No | Low-to-medium complexity candidate |
| 64 | `player-resume-playback` | Remember playback time | player | watch, embed | No | Low-to-medium complexity candidate |
| 65 | `video-quality` | Video quality | player | watch, embed | No | Medium-to-high complexity; inspect separately |
| 66 | `player-pin-scroll` | Pin player while scrolling | player | watch, -mobile | No | Medium-to-high complexity; inspect separately |
| 67 | `video-volume` | Volume | player | watch, embed, -mobile | No | Low-to-medium complexity candidate |
| 68 | `video-rate` | Playback speed control | player | home, results, feed, channel, watch, embed, -mobile | No | Overlap with existing module; compare first |
| 69 | `pause-background-tab` | Autopause when switching tabs | player | watch, embed | No | Medium-to-high complexity; inspect separately |
| 70 | `sidebar-thumbs-channel-link-patch` | Fix channel links in sidebar | sidebar | watch, -mobile | No | Medium-to-high complexity; inspect separately |
| 71 | `livechat-visibility` | Collapse live chat | sidebar | watch, -mobile | No | Overlap with existing module; compare first |
| 72 | `playlist-collapse` | Collapse playlist | sidebar | watch, -mobile | No | Low-to-medium complexity candidate |
| 73 | `playlist-extended` | Extended playlist length | sidebar | watch, -mobile | No | Low-to-medium complexity candidate |
| 74 | `playlist-toggle-autoplay` | Add playlist autoplay control button | sidebar | watch, -mobile | No | Overlap with existing module; compare first |
| 75 | `playlist-reverse` | Add playlist reverse order button | sidebar | watch, -mobile | No | Medium-to-high complexity; inspect separately |
| 76 | `playlist-duration` | Show playlist duration | sidebar | watch, playlist, -mobile | No | Medium-to-high complexity; inspect separately |
| 77 | `related-visibility` | Collapse related section | sidebar | watch, -mobile | No | Low-to-medium complexity candidate |
| 78 | `move-to-sidebar` | Move to sidebar | sidebar | watch, -mobile | No | Overlap with existing module; compare first |

## Initial implementation candidates

1. `comments-expand` — expand the comments/description area; check interaction with current comment layout.
2. `metadata-hide` — simple CSS visibility control.
3. `description-expand` — expand the YouTube description area.
4. `header-compact` / `header-unfixed` — masthead layout; merge with the current masthead module.
5. `scroll-to-top` — independent, lightweight scroll action.
6. `thumbnails-title-normalize` — prefer CSS over rewriting DOM text where possible.
7. `channel-default-tab` / `rss-link` — channel-page controls; test SPA navigation and link behavior.
8. `thumbnails-grid-count` — responsive CSS; test against current YouTube grid variants.
9. `player-loop` — video loop behavior; clean up on player recreation.
10. `player-resume-playback` — persisted playback position; define privacy and video/account scope.

## Features to merge with existing modules

- `return-dislike`: dev.22 includes a read-only estimated-count module; no vote submission.
- `comments-visibility`: compare with current `hide-comments` / watch-area visibility module.
- `search-filter`: consolidate its behavior with the new Blacklist Manager.
- `video-rate`: overlaps the current `playback-speed` module.
- `livechat-visibility`: `hide-live-chat.js` exists, but active registration/manifest status must be checked before claiming it is enabled.
- `playlist-toggle-autoplay`: consolidate with autoplay control and test conflicts.
- `move-to-sidebar`: may move the same DOM regions as Tabbed View and Comments Beside Video; do not allow simultaneous activation.
- `theater-mode`, `player-hide-elements`, `player-progress-bar-color`: candidates for merging with current layout/theme modules.

## Excluded for now

- `video-unblock-warn-content`: changes content-warning/access-control behavior; it will not be represented as an age-restriction bypass.
- `video-unblock-region`: includes regional-unblock/proxy behavior; do not port without proxy security, data-flow and terms review.
- `disable-player-sleep-mode`: can interfere with browser/player power and pause behavior; defer until user need and cleanup are verified.
- API-key-dependent plugins require documented key destination and scope.
- External API features such as SponsorBlock require separate permission, data-flow and service-dependency review.

## Verification status

- [x] Extracted all 78 registrations and IDs from the source file.
- [x] Statically inspected section, declared page scope, `_runtime` presence and API-key warnings.
- [ ] Completed behavioral tests for every plugin and setting.
- [ ] Validated selected candidates on live YouTube pages in Chrome and Firefox.
- [ ] Completed performance, SPA navigation, disable/cleanup and DOM restoration tests.

Static source presence is not feature acceptance. Candidates will be ported one at a time; broken or obsolete behavior will not ship merely because it exists in the source.
