# Live acceptance and regression matrix

<a href="../README.md"><img src="../docs/assets/readme/document-strip.svg" width="620" alt="efem360 YouTube Master Hub" /></a>

[Project home](../README.md) · [Documentation](../docs/SOURCE-CATALOG.md) · [Changelog](../CHANGELOG.md) · [Security](../SECURITY.md) · [Türkçe](ACCEPTANCE.tr.md)


[English](ACCEPTANCE.md) · [Türkçe](ACCEPTANCE.tr.md)

**Post-release status, 30 December 2026:** `0.1.2-dev.30` is available as a [GitHub prerelease](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30); [PR #93](https://github.com/efem360/YouTube-Master-Hub/pull/93) was merged to main (release source `97b7c5d`). 518/518 automated tests, both browser builds, [CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933716), [main CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52619252207) and [full native Chrome installation/lifecycle](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933758) passed. Actual Firefox 162.0.2 temporary same-numeric replacement of dev.29 and fresh installation passed with saved preferences, pinning, physical keyboard and native restoration. These are actual installation and controlled regression results, not full live YouTube acceptance. Mozilla received numeric 0.1.2, version record 6950611, now **Awaiting Review**. The [public Firefox listing](https://addons.mozilla.org/addon/youtube-master-hub/) remains 0.1.1. #62–92 were closed as resolved narrow regressions; the actual cover defect [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) and all 35 live acceptance items in [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) remain open (0/35 checked).

**Previous verification record, 29 December 2026:** the frozen integrated local 0.1.2-dev.29 passed 514/514 automated tests and both browser builds. Firefox 162.0.2 temporary replacement from dev.28 and fresh-profile installation passed, preserving the extension ID, saved preferences, pinned module and physical keyboard controls. At that recorded checkpoint, full native Chrome installation acceptance and 34 of 35 live YouTube items remained open. The current live checklist now has 35 open items. See the [acceptance matrix](ACCEPTANCE.md) and [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29).

Maintain this record alongside [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29). The current public checklist has **0/35 checked, 35 open**. Hide Masthead has historical live acceptance in both browsers but is now unchecked and requires current reacceptance; the earlier evidence is retained. An open item does not mean it has never been tested. K: controlled real browser engine; E: actual temporary extension installation/local fixture; L: limited live YouTube page evidence; B: missing target or access, neither failure nor pass. K/E do not replace live acceptance. Playback, account and network checks require an appropriate authorized environment; actual likes, votes, submissions and uploads are outside these checks.

Historical evidence, not a current check: **Hide Masthead** passed Chrome and Firefox live acceptance, mouse/keyboard, narrow screen and restoration. [Chrome CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52439288722); Firefox 162.0.2. Current public checkbox is unchecked.

## Open live acceptance items (35)

| No. | #29 item | Existing evidence | Remaining live verification |
|---:|---|---|---|
| 1 | Prevent Picture-in-Picture | K/E: Local video, site control, head replacement and restoration passed. | Live watch playback and browser menu in both browsers. |
| 2 | Auto-skip Shorts | K: Local video end, loop and active-player transition. | Actual Shorts end, navigation, keyboard and next video. |
| 3 | Auto-like at playback progress | K: Threshold, marker, save failure and restoration; no real like sent. | Playback/account conditions; only authorized non-engagement verification. |
| 4 | Hide/remove watch areas | K/E: Comments/related panels, replaced roots and style ownership; earlier partial L. | Live watch, SPA and restoration in both current browsers. |
| 5 | Hide Community Posts | K: Dev.28, 18 mixed sections per engine; independent media preserved. | Actual home/feed and channel Posts page. |
| 6 | YouTube ad protection | K: Request rules, cleanup and stale-response safety. | Normal playback and an available ad sample; navigation and cleanup. |
| 7 | Subscription settings | K: Scan, cancellation, local TXT and record lifecycle. | Authorized account's actual subscription list, scrolling and TXT. |
| 8 | Highlight subscribed channels | K: IDs/handles, same name, delayed read and removed records. | Actual subscriptions, feed and late-loading cards. |
| 9 | Compact watch recommendations | K: Wide/narrow layout; earlier partial Firefox L. | Current browsers, live recommendations, SPA and restoration. |
| 10 | Video, comments and recommendations layout | K: Six layouts and dev.23 current comment identity; earlier partial L. | Six layouts, independent scrolling and responsiveness with real comments/recommendations. |
| 11 | Tabbed watch layout | K: Three tabs, side-comments interaction and root replacement; earlier partial L. | Actual video transition, description/comments/recommendations and restoration. |
| 12 | Custom wallpaper | E: Firefox local PNG, pixels, two tabs, SPA/reload and removal. | Same lifecycle on actual pages in current Chrome and Firefox. |
| 13 | Rainbow theme | E/K: Actual local Firefox hover, reduced motion and style cleanup. | Live player/progress, icons and reduced motion. |
| 14 | YouTube logo | L: Dev.28 Firefox 162.0.2, classic 2013 logo and all 5 favicon links restored exactly. | Current Chrome, Premium/signed-in appearance and full restoration in both browsers. |
| 15 | Hide Join button | K/E: Local actual two-tab visibility and restoration; earlier search lacked target (B). | Visible Join control on real channel and watch pages. |
| 16 | Square subscribed avatars | K: Local subscribed avatar shape and restoration. | Authorized actual subscriptions and corresponding avatars. |
| 17 | Square own avatar | K: Local avatar shape and restoration. | Authorized signed-in account avatar and restoration. |
| 18 | Square search avatars | K/L: Earlier Firefox avatar sample passed; dev.28 live search had 13 cards but no matching visible avatar (B). | Current matching live avatar, new search and SPA in both browsers. |
| 19 | Square comment avatars | K/L: Earlier sample; dev.12 live comments skeleton had no text (B). | Actual initial and later-loaded comments and restoration. |
| 20 | Hide Dislike button | K/E and earlier L: Button visibility/restoration and two tabs. | Current live watch; other player actions preserved. |
| 21 | Hide Download button | K/E: Two tabs, local visible button and restoration. | Actual visible button and menu; B if target absent. |
| 22 | Hide voice search | L: Dev.28 Firefox native 40×40→0×0→40×40 restoration passed. | Current Chrome and narrow layout/restoration in both; no voice recording. |
| 23 | Legacy upload icon | K: Dev.26 TR/EN target, unrelated buttons, shadow and theme. | Actual Create/Upload control; without uploading. |
| 24 | Legacy comments | K: Dev.27 comment scope and native restoration; dev.12 live skeleton B. | Actual initial and late-loaded comments, both browsers. |
| 25 | Legacy YouTube interface | K: Selected counters/layout/moved-control regressions; not all 76 options. | Individual supported settings, migration and module interactions. |
| 26 | Viewer Mode | K: Dev.20 local creator/normal navigation, cloning and restoration. | Authorized creator/Studio views and ordinary navigation; UI only. |
| 27 | Change YouTube language | E/K: Dev.7 Firefox local queue, errors and recovery; earlier partial L. | Isolated live page preference, reload and restoration in both browsers. |
| 28 | Change YouTube country | E/K: Dev.7 Firefox local queue, errors and recovery; earlier partial L. | Isolated live page region, reload/restore; preserve language. |
| 29 | Anti-Translate | K: Dev.8/15 roots, ownership and title interaction between modules. | Actual translated title, description, chapter, thumbnail, dubbed audio/manual choice. |
| 30 | SponsorBlock | K: Local skip/Undo and failure; user reports it works. | Actual segment playback and navigation; no live submission/vote. |
| 31 | DeArrow | K/E: Dev.2–29 identity, visible pixels, lazy images, transient failure, titles and preference acknowledgement. L: actual cover remains unresolved (#61). | Decoded visible-pixel switching on the same valid live card, both browsers and surfaces. |
| 32 | Chrome/Firefox clean install, toolbar and module toggles | E: Dev.30 Firefox 162 temporary same-numeric replacement/fresh; [actual Chrome installation and lifecycle](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933758) passed. Installation evidence in both browsers, live YouTube remains separate. | Live toolbar and module transitions on current YouTube pages; store update is separate. |
| 33 | Multi-tab sync, reload, SPA and teardown | K/E: Actual local storage, delayed/rejected saves, root replacement; dev.25/29. | Current actual YouTube tabs, synchronization and restoration. |
| 34 | Live-page performance and console | K: Controlled measurement, observer scope and cleanup; no full live comparison. | Matched home/watch/search/Shorts CPU/heap, long tasks, console and cleanup. |
| 35 | Hide Masthead | L: Historical two-browser acceptance retained. Dev.30 live Firefox 162 desktop 1280×56: pointer away opacity 0, hover 1, exit 0 passed. Masthead focus did not occur in 30 Tab steps (B); narrow layout and final restoration not tested. | Current two-browser keyboard, narrow layout, pointer and full restoration. Partial pointer result does not close the box. |

## Tracked defects

**Closed original defects:** [#22](https://github.com/efem360/YouTube-Master-Hub/issues/22), [#23](https://github.com/efem360/YouTube-Master-Hub/issues/23), [#24](https://github.com/efem360/YouTube-Master-Hub/issues/24), [#25](https://github.com/efem360/YouTube-Master-Hub/issues/25), [#26](https://github.com/efem360/YouTube-Master-Hub/issues/26), [#27](https://github.com/efem360/YouTube-Master-Hub/issues/27), [#28](https://github.com/efem360/YouTube-Master-Hub/issues/28). PR [#30](https://github.com/efem360/YouTube-Master-Hub/pull/30) and [#31](https://github.com/efem360/YouTube-Master-Hub/pull/31) merged; all seven original local reproductions were retested, and 63/63 focused dev.28 regression tests passed. This does not close live #29 items.

**Open field defect:** [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) Intermittent visible DeArrow cover switching. The cause and pixel switching on a valid live sample remain unverified.

**Closed, dev.29 correction:** [#62](https://github.com/efem360/YouTube-Master-Hub/issues/62) delayed/rejected cover-preference save; integrated in dev.30 PR93 and published prerelease, closed as completed.

**Closed, dev.30 corrections:** [#91](https://github.com/efem360/YouTube-Master-Hub/issues/91) native card-title child identity, markup, hydration, cloning and replacement; independent controlled tests in both engines and actual local Firefox installation passed. [#92](https://github.com/efem360/YouTube-Master-Hub/issues/92) same-numeric manual Chrome replacement policy; policy tests and [actual Chrome installation CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933758) passed. PR93 merged to main and the prerelease is published. Actual cover defect #61 stays open.

**Closed records verified in dev.1–28 and integrated into main with dev.30 (#63–90):**

- [#63](https://github.com/efem360/YouTube-Master-Hub/issues/63), [#64](https://github.com/efem360/YouTube-Master-Hub/issues/64), [#65](https://github.com/efem360/YouTube-Master-Hub/issues/65), [#66](https://github.com/efem360/YouTube-Master-Hub/issues/66) — DeArrow and Anti-Translate.
- [#67](https://github.com/efem360/YouTube-Master-Hub/issues/67), [#68](https://github.com/efem360/YouTube-Master-Hub/issues/68), [#69](https://github.com/efem360/YouTube-Master-Hub/issues/69), [#70](https://github.com/efem360/YouTube-Master-Hub/issues/70), [#71](https://github.com/efem360/YouTube-Master-Hub/issues/71) — Blacklist, Shorts filter, subscriptions, dislike count and speed.
- [#72](https://github.com/efem360/YouTube-Master-Hub/issues/72), [#73](https://github.com/efem360/YouTube-Master-Hub/issues/73), [#74](https://github.com/efem360/YouTube-Master-Hub/issues/74), [#75](https://github.com/efem360/YouTube-Master-Hub/issues/75), [#76](https://github.com/efem360/YouTube-Master-Hub/issues/76), [#77](https://github.com/efem360/YouTube-Master-Hub/issues/77) — Language/region, legacy UI, comment layout, icon and community.
- [#78](https://github.com/efem360/YouTube-Master-Hub/issues/78), [#79](https://github.com/efem360/YouTube-Master-Hub/issues/79), [#80](https://github.com/efem360/YouTube-Master-Hub/issues/80), [#81](https://github.com/efem360/YouTube-Master-Hub/issues/81), [#82](https://github.com/efem360/YouTube-Master-Hub/issues/82), [#83](https://github.com/efem360/YouTube-Master-Hub/issues/83) — Autoplay, styles, threshold, Viewer Mode, chat and membership.
- [#84](https://github.com/efem360/YouTube-Master-Hub/issues/84), [#85](https://github.com/efem360/YouTube-Master-Hub/issues/85), [#86](https://github.com/efem360/YouTube-Master-Hub/issues/86), [#87](https://github.com/efem360/YouTube-Master-Hub/issues/87), [#88](https://github.com/efem360/YouTube-Master-Hub/issues/88), [#89](https://github.com/efem360/YouTube-Master-Hub/issues/89), [#90](https://github.com/efem360/YouTube-Master-Hub/issues/90) — Shorts advance, logo, toolbar, contribution form and panel.

#82 concerns the deferred, unregistered chat source module. #87 was tested only with simulated contribution actions. The records were closed for narrow, merged and verified code corrections, not full live feature acceptance. 31 records #62–92 and seven #22–28 are completed, 38 in total. Only #61 and #29 remain open in the GitHub issue tracker.

## Release status

[GitHub prerelease v0.1.2-dev.30](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30) is published. The prior v0.1.2 evaluation release, tag and assets remain unchanged. Firefox numeric 0.1.2 was submitted to Mozilla (version record 6950611, Awaiting Review); the [public store](https://addons.mozilla.org/addon/youtube-master-hub/) remains 0.1.1. No stable release or store approval is claimed. Current main documentation records the post-release status; the published source archive and tag remain immutable.
