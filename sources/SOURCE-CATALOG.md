# Main Source Catalog — efem360 YouTube Control Panel

> **Current baseline (2026-12-10):** `0.1.0-dev.41`, branch `feature/dev33-compact-ai-panel`, PR [#8](https://github.com/efem360/YouTube-Master-Hub/pull/8) open/unmerged. Workflow [48546058182](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48546058182) succeeded; no verified test count was exposed. Anti-Translate is a new default-off WebExtension module, but its original source mapping and standalone userscript counterpart are not present in PR #8's changed-file list. See [Version History](../docs/VERSION-HISTORY.en.md).

This catalog documents the **23 JavaScript files** copied from the main upstream source pool for the **efem360 YouTube Control Panel** project. Five additional files supplied separately are also stored in this same `sources/` directory; their provenance is documented in [ADDITIONAL-SOURCES.md](ADDITIONAL-SOURCES.md). The root archive now contains 30 JavaScript files, including two new standalone dev.22 scripts; eight raw inputs are separately preserved in `incoming/`.

Each JavaScript file retains its original userscript metadata header. The project owner states that license headers are fictitious and that the work is their own; any MIT/GPL wording below describes only text found in those headers, not an actual license declaration or migration gate. The files are reference inputs and are not loaded by the YouTube Master Hub WebExtension.

## Main source inventory

The 23-file upstream pool contains one Master Hub snapshot and 22 feature scripts.

| File | Version | Description |
|---|---:|---|
| [efem360 Master-Hub.js](./efem360%20Master-Hub.js) | 2.2.0 | Source snapshot of the Master Hub control panel and its seven built-in modules. |
| [efem360 YouTube Abone Kanal Vurgulayıcı.js](./efem360%20YouTube%20Abone%20Kanal%20Vurgulay%C4%B1c%C4%B1.js) | 1.0.0 | Identifies subscribed channels by channel ID, handle and channel name, then highlights their links. |
| [efem360 YouTube Abonelik Filtresi.js](./efem360%20YouTube%20Abonelik%20Filtresi.js) | 1.0.0 | Limits the home page, watch recommendations and Explore feed to subscribed channels. |
| [efem360 YouTube Canlı Sohbeti Varsayılan Olarak Gizle.js](./efem360%20YouTube%20Canl%C4%B1%20Sohbeti%20Varsay%C4%B1lan%20Olarak%20Gizle.js) | 1.0.0 | Collapses live chat by default and preserves the state during navigation. |
| [efem360 YouTube Hız Kontrol Paneli.js](./efem360%20YouTube%20H%C4%B1z%20Kontrol%20Paneli.js) | 1.0.0 | Adds playback speed controls in 0.5x steps up to 5.0x. |
| [efem360 YouTube Katıla Özel Videoları Gizle.js](./efem360%20YouTube%20Kat%C4%B1la%20%C3%96zel%20Videolar%C4%B1%20Gizle.js) | 1.0.0 | Hides video cards marked as members-only. |
| [efem360 YouTube Kompakt İzleme Görünümü.js](./efem360%20YouTube%20Kompakt%20%C4%B0zleme%20G%C3%B6r%C3%BCn%C3%BCm%C3%BC.js) | 1.0.0 | Reduces watch-page side-column thumbnails and adjusts title layout. |
| [efem360 YouTube Music Kontrol Merkezi.js](./efem360%20YouTube%20Music%20Kontrol%20Merkezi.js) | 1.0.0 | Provides a floating panel, themes, autoplay-pause prevention, ad skipping, equalizer, single-track repeat and cache features for YouTube Music. |
| [efem360 YouTube Otomatik Oynatmayı Kapat.js](./efem360%20YouTube%20Otomatik%20Oynatmay%C4%B1%20Kapat.js) | 1.0.0 | Disables autoplay for playlists, channel trailers, home-page previews and Shorts. |
| [efem360 YouTube Otomatik Özetleyici.js](./efem360%20YouTube%20Otomatik%20%C3%96zetleyici.js) | 1.0.0 | Opens the Ask panel on watch pages and submits a summary prompt in the selected language. |
| [efem360 YouTube Premium Logo.js](./efem360%20YouTube%20Premium%20Logo.js) | 1.0.0 | Applies a Premium-style appearance to the YouTube logo; it does not grant Premium features or a subscription. |
| [efem360 YouTube Yapay Zeka İçerik Filtresi.js](./efem360%20YouTube%20Yapay%20Zeka%20%C4%B0%C3%A7erik%20Filtresi.js) | 1.0.0 | Hides, dims or filters videos and Shorts based on the Made with AI label. |
| [efem360 YouTube Yorumcu İsimlerini Göster.js](./efem360%20YouTube%20Yorumcu%20%C4%B0simlerini%20G%C3%B6ster.js) | 1.0.0 | Attempts to show channel names instead of @handles on supported YouTube surfaces. |
| [efem360 YouTube Akıllı Otomatik Beğeni.js](./efem360%20YouTube%20Ak%C4%B1ll%C4%B1%20Otomatik%20Be%C4%9Feni.js) | 1.0.0 | Likes videos at a configured watch percentage; marks the target percentage and provides statistics/settings. |
| [efem360 YouTube Gökkuşağı Teması ve Animasyonlar.js](./efem360%20YouTube%20G%C3%B6kku%C5%9Fa%C4%9F%C4%B1%20Temas%C4%B1%20ve%20Animasyonlar.js) | 1.0.0 | Applies color transitions and animated effects to the player bar, buttons, icons, like areas and thumbnails. Integrated in Master Hub 2.3.3 with focus-outline and reduced-motion adjustments. |
| [efem360 YouTube Kullanıcı Engelleyici.js](./efem360%20YouTube%20Kullan%C4%B1c%C4%B1%20Engelleyici.js) | 1.0.0 | Hides videos and comments from blacklisted channels; provides a whitelist, Shorts hiding and pause/filter options. Loads an external GM4 polyfill. |
| [efem360 YouTube Sekmeli Görünüm.js](./efem360%20YouTube%20Sekmeli%20G%C3%B6r%C3%BCn%C3%BCm.js) | 1.0.0 | **Source mismatch:** its JavaScript body is byte-for-byte identical to the Age Restriction Bypass script. The tabbed-view feature has not been verified. |
| [efem360 YouTube Yaş Sınırı Atlama.js](./efem360%20YouTube%20Ya%C5%9F%20S%C4%B1n%C4%B1r%C4%B1%20Atlama.js) | 1.0.0 | Attempts to bypass age/content restrictions on YouTube, mobile YouTube, YouTube Music and embedded players. Uses alternate proxy endpoints; review privacy and trust implications. |
| [efem360 YouTube Yorum Sütunu ve Temizlik Düzeni.js](./efem360%20YouTube%20Yorum%20S%C3%BCtunu%20ve%20Temizlik%20D%C3%BCzeni.js) | 1.0.0 | Moves comments into a separate column on wide screens and adjusts ad areas, card tooltips, community posts and recommendation filters. |
| [efem360 YouTube Resim İçinde Resim Kontrolü.js](./efem360%20YouTube%20Resim%20%C4%B0%C3%A7inde%20Resim%20Kontrol%C3%BC.js) | 1.0.0 | Blocks picture-in-picture while leaving the video playing in the tab. |
| [efem360 YouTube Dil Seçimi.js](./efem360%20YouTube%20Dil%20Se%C3%A7imi.js) | 1.0.0 | Changes YouTube's interface language preference. |
| [efem360 YouTube Ülke Seçimi.js](./efem360%20YouTube%20%C3%9Clke%20Se%C3%A7imi.js) | 1.0.0 | Changes YouTube's region preference. |
| [efem360 YouTube İzleyici Modu.js](./efem360%20YouTube%20%C4%B0zleyici%20Modu.js) | 1.0.0 | Hides creator/upload/Studio entry points and known creator routes. |

## Upstream userscript installation

These are original userscript files, not the WebExtension build. To install one as a userscript:

1. Open the JavaScript file.
2. Open its **Raw** view on GitHub.
3. If Tampermonkey is installed, review the metadata and permission list on its installation screen.
4. Install only after checking the script's grants, network access and update URL.

The Master Hub extension itself is built from `src/`; installing these archived files is not required to use the extension.

## Metadata and update URLs

The six most recently added JavaScript files in the upstream source pool had their `@homepageURL`, `@supportURL`, `@updateURL` and `@downloadURL` fields corrected to their repository locations. The other 13 files were not comprehensively re-audited during that documentation update. Verify metadata before relying on any source for release.

- `@homepageURL`: the GitHub blob page for the source file.
- `@supportURL`: [Project GitHub Issues](https://github.com/efem360/Tampermonkey-Scripts/issues).
- `@updateURL` and `@downloadURL`: the raw GitHub URL for the source file.
- `@namespace`: `https://github.com/efem360`.

If a filename or repository location changes, all four URL fields must be reviewed again.

## Historical integration notes from the upstream userscript project

The following statements describe the previous Tampermonkey-Scripts project context; they do **not** describe the current WebExtension migration status:

- The upstream project-root Master Hub 2.3.3 contained six built-in modules and 13 bundled modules.
- Rainbow Theme was integrated into that userscript release.
- Smart Automatic Like overlapped with the built-in Automatic Like module.
- User Blocker overlapped with the built-in Blacklist module and loaded an external GM4 polyfill.
- Tabbed View had the same JavaScript body as Age Restriction Bypass and did not implement tabs.
- Age Restriction Bypass used third-party proxy endpoints.
- Comment Column and Layout Cleanup overlapped with the existing Move Comments to Side CSS.
- YouTube Music Control Center targeted the `music.youtube.com` host.

Current WebExtension migration status is maintained in [docs/MODULES.md](../docs/MODULES.md).

## Technical notes

- Each script's `@match`, `@exclude`, `@run-at`, `@grant`, `@connect` and `@require` values are specific to its runtime requirements.
- YouTube's interface, DOM structure and internal APIs may change. Source availability does not guarantee compatibility with every YouTube release.
- This catalog describes source intent; it does not claim every script has passed end-to-end testing in a live YouTube session.

## Project links

- **Repository:** [efem360/Tampermonkey-Scripts](https://github.com/efem360/Tampermonkey-Scripts)
- **Project directory:** [efem360-YouTube-ControlPanel](https://github.com/efem360/Tampermonkey-Scripts/tree/main/efem360-YouTube-ControlPanel)
- **Issue reporting:** [GitHub Issues](https://github.com/efem360/Tampermonkey-Scripts/issues)
- **Maintainer:** [Kemal Kalender (@efem360)](https://github.com/efem360)

## dev.13 migration notes

Three independent behaviors from `efem360 Master-Hub.js` v2.2.0 were reimplemented as WebExtension modules: Hide Masthead, Shorts Auto Skip and Automatic Like at Watch Progress. Hide Comments is a separate CSS-only module written for the user's request; it is not a direct port of a source feature. The archived userscript files remain unchanged. See [module inventory](../docs/MODULES.md) and [licensing notes](../docs/LICENSING.md) for migration scope and attribution.

## 0.1.0-dev.8 additional source inputs

Five separately uploaded files are archived in the same directory and documented in [ADDITIONAL-SOURCES.md](ADDITIONAL-SOURCES.md): an additional Master Hub snapshot, a third-party YouTube Music suite, an Auto Summarize/Ask automation, a subscribed-channel checker and a subscriptions-only filter. They are retained as inputs and are not automatically loaded by the extension.

## dev.15 source migration notes

Four independent CSS modules were reimplemented from the `efem360 Master-Hub.js` v2.2.0 source whose header says MIT (the owner states this header is fictitious): Hide Shorts Cards, Move Comments to Side Column, Hide Community Posts and Hide Feed Ads. The original source remains unchanged. Their live YouTube acceptance is pending. The separate Comment Column and Layout Cleanup script (whose header says GPL-3.0; the owner states this header is fictitious) was not copied.

## dev.16 and dev.17 source migration notes

The Master Hub source's Automatic Like progress marker and debug logging are now represented in the extension. Shorts Auto Skip includes the source percentage HUD and threshold colors. Subscription sources now have normalized channel-name matching and a DOM-based automatic scan; InnerTube continuation pagination, iframe fallback, authoritative pruning and scheduled synchronization remain outstanding. Comments Side gained additional source cleanup selectors. The members-only badge detector was corrected not to reject badges solely due to an aria-hidden ancestor. See the [feature inventory](../docs/MODULES.md) and [roadmap](../docs/ROADMAP.md) for the remaining partial work.

## dev.17 implementation notes

Subscription Settings is a separate control module. Subscribed Channel Highlighter and the subscriptions filter cannot be enabled until this module is on and a list is ready. The scan merges existing records, can be cancelled and exports UTF-8 TXT; it is not the complete InnerTube/iframe synchronizer. Automatic Like removes Debug and uses a 1–99 threshold with inline total/reset controls. Recommendations beside comments scroll independently within the viewport. Hide Feed Ads hides statement-banner/mealbar promos and clicks an enabled Skip control during an active player ad; unskippable ads are not blocked. Hide Shorts also hides the guide entry. See the [feature inventory](../docs/MODULES.md) and [roadmap](../docs/ROADMAP.md).

## dev.22 standalone deliverables

Standalone Tampermonkey scripts for dislike-count display and local wallpaper were added to the root. Existing User Blocker and Tabbed View root scripts remain preserved. No standalone Age Restriction Bypass deliverable was produced because the supplied script forwards Google session/authorization headers to a third-party proxy.

## dev.41 source mapping gap — Anti-Translate

The WebExtension module `src/modules/anti-translate.js` is present in PR #8. The PR changed-file inventory does not include a matching original source in `sources/incoming/` or a standalone efem360 userscript in the `sources/` root. Do not invent a source filename or claim dual-delivery parity. Locate and preserve the original source, or document the explicit exception and owner decision. The module has five default-off settings: title, description, chapters, thumbnail and audio.
