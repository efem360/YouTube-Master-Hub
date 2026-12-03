# Source Mapping

This document maps the upstream userscript inventory to the planned WebExtension modules. The source files are preserved verbatim in `sources/original/`.

| Original source | Planned module ID | Scope / behavior from source inventory | Migration state |
|---|---|---|---|
| `efem360 Master-Hub.js` | `control-panel` | Master Hub panel and seven built-in modules; source snapshot v2.2.0 | Reference archived |
| `efem360 YouTube Abone Kanal Vurgulayıcı.js` | `subscribed-channel-highlighter` | Identify subscribed channels and highlight channel links | Not started |
| `efem360 YouTube Abonelik Filtresi.js` | `subscriptions-only-feed` | Limit home, watch recommendations and Explore feed to subscribed channels | Not started |
| `efem360 YouTube Akıllı Otomatik Beğeni.js` | `smart-auto-like` | Like at configured watch percentage; progress marker and statistics | Not started |
| `efem360 YouTube Canlı Sohbeti Varsayılan Olarak Gizle.js` | `hide-live-chat` | Collapse live chat by default and preserve state during navigation | Not started |
| `efem360 YouTube Gökkuşağı Teması ve Animasyonlar.js` | `rainbow-theme` | Player and UI color transitions / animated effects | Not started |
| `efem360 YouTube Hız Kontrol Paneli.js` | `playback-speed-panel` | Playback speed controls, 0.5x increments up to 5.0x | Implemented in `src/modules/playback-speed.js`; tests pending |
| `efem360 YouTube Katıla Özel Videoları Gizle.js` | `hide-members-only` | Hide members-only video cards | Not started |
| `efem360 YouTube Kompakt İzleme Görünümü.js` | `compact-watch-layout` | Compact watch-page side column and title layout | Not started |
| `efem360 YouTube Kullanıcı Engelleyici.js` | `channel-user-blocklist` | Hide blacklisted channels/videos/comments; whitelist and Shorts options | Not started |
| `efem360 YouTube Music Kontrol Merkezi.js` | `youtube-music-control` | Floating panel, themes, auto-pause prevention, ad skip, equalizer, repeat and cache | Not started |
| `efem360 YouTube Otomatik Oynatmayı Kapat.js` | `disable-autoplay` | Disable autoplay in playlists, trailers, previews and Shorts | Not started |
| `efem360 YouTube Otomatik Özetleyici.js` | `auto-summarize` | Open YouTube Ask panel and submit a configured summary prompt | Not started |
| `efem360 YouTube Premium Logo.js` | `premium-style-logo` | Apply Premium-style logo appearance; does not grant Premium benefits | Not started |
| `efem360 YouTube Sekmeli Görünüm.js` | `tabbed-view` | Source inventory reports its body is byte-identical to Age Restriction Bypass; feature is unverified | Blocked: source mismatch |
| `efem360 YouTube Yapay Zeka İçerik Filtresi.js` | `ai-content-filter` | Hide, dim or filter items marked Made with AI | Not started |
| `efem360 YouTube Yaş Sınırı Atlama.js` | `age-restriction-bypass` | Attempts to bypass age/content restrictions using alternate proxy endpoints | Security / policy review required |
| `efem360 YouTube Yorum Sütunu ve Temizlik Düzeni.js` | `comments-layout-cleanup` | Move comments to a side column on wide layouts and adjust page clutter | Not started |
| `efem360 YouTube Yorumcu İsimlerini Göster.js` | `show-commenter-channel-names` | Prefer channel names over @handles on supported surfaces | Not started |

## Rules

1. Never edit files under `sources/original/` as part of a migration.
2. Each migrated module must cite its original source path and source version in its header or module metadata.
3. Preserve observable behavior unless a change is explicitly documented as a bug fix, security correction, browser compatibility adaptation, or deliberate deprecation.
4. Record behavior differences and unsupported APIs in the migration status ledger.
5. Do not mark a module complete based only on static inspection; require unit/integration checks and browser acceptance evidence.
6. The tabbed-view source mismatch must be resolved before implementing that module. Do not infer tabbed-view behavior from its filename.
7. Review the age-restriction script's external proxy use, privacy implications, trust boundaries, and applicable platform rules before considering any migration.
