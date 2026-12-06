# Advanced Control Panel — Audit of 78 Source Plugins

> Audit date: 2026-12-06. This inventory statically records source entries, `_runtime` functions and declared page scopes. It is not evidence that the plugins currently work on YouTube.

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
| 1 | `comments-sort` | Comments sort | comments | watch, -mobile | Yes | Orta-yüksek karmaşıklık; ayrıca incele |
| 2 | `comments-popup` | Comments section in popup | comments | watch, -mobile | No | Orta-yüksek karmaşıklık; ayrıca incele |
| 3 | `comments-expand` | Expand comments | comments | watch, -mobile | No | Düşük-orta karmaşıklık; aday |
| 4 | `square-avatars` | Square avatars | comments | *, -live_chat | No | Orta-yüksek karmaşıklık; ayrıca incele |
| 5 | `comments-visibility` | Collapse comments section | comments | watch, -mobile | No | Mevcut modülle çakışma/önce karşılaştır |
| 6 | `metadata-hide` | Hide metadata | details | watch | No | Düşük-orta karmaşıklık; aday |
| 7 | `description-expand` | Expand description | details | watch, -mobile | No | Düşük-orta karmaşıklık; aday |
| 8 | `description-timestamps-scroll` | No scroll to top when clicking timestamps | details | watch, -mobile | No | Düşük-orta karmaşıklık; aday |
| 9 | `redirect-disable` | Clear links from redirect | details | watch, channel | No | Düşük-orta karmaşıklık; aday |
| 10 | `details-buttons` | Buttons | details | watch, -mobile | No | Orta-yüksek karmaşıklık; ayrıca incele |
| 11 | `description-popup` | Description section in popup | details | watch, -mobile | No | Orta-yüksek karmaşıklık; ayrıca incele |
| 12 | `save-to-playlist` | Add sort/filter to  | details | home, feed, channel, results, watch, -mobile | No | Orta-yüksek karmaşıklık; ayrıca incele |
| 13 | `channel-videos-count` | Show channel videos count | details | watch, -mobile | Yes | Orta-yüksek karmaşıklık; ayrıca incele |
| 14 | `video-date-format` | Date format display | details | watch, -mobile | Yes | Orta-yüksek karmaşıklık; ayrıca incele |
| 15 | `return-dislike` | Show dislike count | details | watch, -mobile | No | Mevcut modülle çakışma/önce karşılaştır |
| 16 | `transcript` | Show transcript | details | watch, -mobile | No | Orta-yüksek karmaşıklık; ayrıca incele |
| 17 | `page-logo` | YouTube logo link | header | *, -embed, -mobile, -live_chat | No | Düşük-orta karmaşıklık; aday |
| 18 | `search-query` | Search filter | header | results | No | Orta-yüksek karmaşıklık; ayrıca incele |
| 19 | `header-compact` | Header compact | header | *, -embed, -mobile, -live_chat | No | Düşük-orta karmaşıklık; aday |
| 20 | `header-unfixed` | Header unpinned | header | *, -embed, -mobile, -live_chat | No | Düşük-orta karmaşıklık; aday |
| 21 | `subscriptions-home` | Redirect from home page to subscriptions page | header | home | No | Orta-yüksek karmaşıklık; ayrıca incele |
| 22 | `scroll-to-top` | Add  | other | *, -embed, -mobile, -live_chat | No | Düşük-orta karmaşıklık; aday |
| 23 | `thumbs-title-filter` | Block thumbnails by title | other | *, -embed, -mobile, -live_chat | No | Orta-yüksek karmaşıklık; ayrıca incele |
| 24 | `pages-clear` | Clear pages of junk | other | results, watch, embed, -mobile | No | Düşük-orta karmaşıklık; aday |
| 25 | `thumbnails-clear` | Clear thumbnails | other | home, feed, channel, watch | No | Düşük-orta karmaşıklık; aday |
| 26 | `search-filter` | Blocked channels | other | results, feed, -mobile | No | Mevcut modülle çakışma/önce karşılaştır |
| 27 | `thumbs-hide` | Thumbnails filter | other | home, results, feed, channel, watch, -mobile | No | Orta-yüksek karmaşıklık; ayrıca incele |
| 28 | `thumbnails-watched` | Mark watched thumbnails | other | home, results, feed, channel, watch, -mobile | No | Orta-yüksek karmaşıklık; ayrıca incele |
| 29 | `default-miniplayer-disable` | Disable miniplayer | other | watch, -mobile | No | Orta-yüksek karmaşıklık; ayrıca incele |
| 30 | `channel-trailer-stop-preload` | Stop play channel trailer | channel | channel, -mobile | No | Orta-yüksek karmaşıklık; ayrıca incele |
| 31 | `thumbnails-title-normalize` | Decapitalize thumbnails title | other | home, feed, channel, watch | No | Düşük-orta karmaşıklık; aday |
| 32 | `collapse-navigation-panel` | Collapse navigation panel | other | *, -watch, -embed, -live_chat | No | Düşük-orta karmaşıklık; aday |
| 33 | `shorts-redirect` | Redirect Shorts to regular (watch) URLs | player | shorts | No | Düşük-orta karmaşıklık; aday |
| 34 | `rss-link` | Add RSS feed link | channel | channel, playlist, -mobile | No | Düşük-orta karmaşıklık; aday |
| 35 | `channel-default-tab` | Default tab on channel page | channel | channel | No | Düşük-orta karmaşıklık; aday |
| 36 | `thumbnails-grid-count` | Thumbnails count in row | other | feed, channel, -mobile | No | Düşük-orta karmaşıklık; aday |
| 37 | `thumbs-preview-stop` | Autostop thumbnail playback on hover | other | home, feed, -mobile | No | Düşük-orta karmaşıklık; aday |
| 38 | `player-control-below` | Control panel below the player | player | watch, -mobile | No | Orta-yüksek karmaşıklık; ayrıca incele |
| 39 | `player-hide-elements` | Hide some player buttons/elements | player | watch, embed, -mobile | No | Mevcut modülle çakışma/önce karşılaştır |
| 40 | `player-resize-ratio` | Player force resize 16:9 | player | watch | No | Düşük-orta karmaşıklık; aday |
| 41 | `player-hotkeys-focused` | Player shortcuts always active | player | watch, embed, -mobile | No | Orta-yüksek karmaşıklık; ayrıca incele |
| 42 | `disable-player-sleep-mode` | Disable the  | player | watch, -mobile | No | Güvenlik/uyumluluk incelemesi |
| 43 | `embed-show-control-force` | Force enable control panel (for embed) | player | embed | No | Orta-yüksek karmaşıklık; ayrıca incele |
| 44 | `time-jump` | Jump time/chapter | player | watch, embed, -mobile | No | Orta-yüksek karmaşıklık; ayrıca incele |
| 45 | `player-indicator` | Replace HUD (bezel) | player | watch, embed, -mobile | No | Orta-yüksek karmaşıklık; ayrıca incele |
| 46 | `theater-mode` | Theater mode | player | watch, -mobile | No | Mevcut modülle çakışma/önce karşılaştır |
| 47 | `page-title-time` | Show time in tab title | player | watch | No | Orta-yüksek karmaşıklık; ayrıca incele |
| 48 | `player-progress-bar-color` | Player progress bar color | player | watch, embed, -mobile | No | Mevcut modülle çakışma/önce karşılaştır |
| 49 | `embed-popup` | Open embedded to popup | player | embed, -mobile | No | Orta-yüksek karmaşıklık; ayrıca incele |
| 50 | `sponsor-block` | SponsorBlock | player | watch, embed | No | Orta-yüksek karmaşıklık; ayrıca incele |
| 51 | `player-live-duration` | Show duration on live video | player | watch, embed, -mobile | No | Düşük-orta karmaşıklık; aday |
| 52 | `player-disable-fullscreen-scroll` | Disable scrolling for fullscreen player | player | watch | No | Düşük-orta karmaşıklık; aday |
| 53 | `player-control-autohide` | Hide player control panel if not hovered | player | watch, -mobile | No | Düşük-orta karmaşıklık; aday |
| 54 | `scrollbar-hide` | Hide scrollbar (for watch page) | player | *, -embed, -mobile | No | Düşük-orta karmaşıklık; aday |
| 55 | `player-loop` | Add repeat (loop) playback button | player | watch | No | Düşük-orta karmaşıklık; aday |
| 56 | `video-unblock-warn-content` | Skip warn about inappropriate/offensive content | player | watch, embed, -mobile | No | Güvenlik/uyumluluk incelemesi |
| 57 | `save-channel-state` | Add button  | player | watch, embed | No | Orta-yüksek karmaşıklık; ayrıca incele |
| 58 | `time-remaining` | Remaining time | player | watch, embed, -mobile | No | Düşük-orta karmaşıklık; aday |
| 59 | `player-float-progress-bar` | Float player progress bar | player | watch, embed, -mobile | No | Orta-yüksek karmaşıklık; ayrıca incele |
| 60 | `player-quick-buttons` | Custom player buttons | player | watch, embed, -mobile | No | Orta-yüksek karmaşıklık; ayrıca incele |
| 61 | `video-unblock-region` | Try unblock if video not available in your country | player | watch, -mobile | No | Güvenlik/uyumluluk incelemesi |
| 62 | `subtitle-style` | Subtitles (captions) style | player | watch, embed, -mobile | No | Orta-yüksek karmaşıklık; ayrıca incele |
| 63 | `video-autostop` | Stop video preload | player | watch, embed | No | Düşük-orta karmaşıklık; aday |
| 64 | `player-resume-playback` | Remember playback time | player | watch, embed | No | Düşük-orta karmaşıklık; aday |
| 65 | `video-quality` | Video quality | player | watch, embed | No | Orta-yüksek karmaşıklık; ayrıca incele |
| 66 | `player-pin-scroll` | Pin player while scrolling | player | watch, -mobile | No | Orta-yüksek karmaşıklık; ayrıca incele |
| 67 | `video-volume` | Volume | player | watch, embed, -mobile | No | Düşük-orta karmaşıklık; aday |
| 68 | `video-rate` | Playback speed control | player | home, results, feed, channel, watch, embed, -mobile | No | Mevcut modülle çakışma/önce karşılaştır |
| 69 | `pause-background-tab` | Autopause when switching tabs | player | watch, embed | No | Orta-yüksek karmaşıklık; ayrıca incele |
| 70 | `sidebar-thumbs-channel-link-patch` | Fix channel links in sidebar | sidebar | watch, -mobile | No | Orta-yüksek karmaşıklık; ayrıca incele |
| 71 | `livechat-visibility` | Collapse live chat | sidebar | watch, -mobile | No | Mevcut modülle çakışma/önce karşılaştır |
| 72 | `playlist-collapse` | Collapse playlist | sidebar | watch, -mobile | No | Düşük-orta karmaşıklık; aday |
| 73 | `playlist-extended` | Extended playlist length | sidebar | watch, -mobile | No | Düşük-orta karmaşıklık; aday |
| 74 | `playlist-toggle-autoplay` | Add playlist autoplay control button | sidebar | watch, -mobile | No | Mevcut modülle çakışma/önce karşılaştır |
| 75 | `playlist-reverse` | Add playlist reverse order button | sidebar | watch, -mobile | No | Orta-yüksek karmaşıklık; ayrıca incele |
| 76 | `playlist-duration` | Show playlist duration | sidebar | watch, playlist, -mobile | No | Orta-yüksek karmaşıklık; ayrıca incele |
| 77 | `related-visibility` | Collapse related section | sidebar | watch, -mobile | No | Düşük-orta karmaşıklık; aday |
| 78 | `move-to-sidebar` | Move to sidebar | sidebar | watch, -mobile | No | Mevcut modülle çakışma/önce karşılaştır |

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
