# Feature Inventory and Source Migration Status

## Status definitions

- **Integrated:** The source behavior has an extension implementation.
- **Partial:** One or more user-visible source sub-features are still missing.
- **Automated checks pending:** Code is present, but the current change has not yet passed CI.
- **Live acceptance pending:** Automated checks are not a substitute for testing on YouTube in Chrome and Firefox.
- **Not integrated:** The source behavior has no active panel implementation.
- **Source mismatch:** The file name describes a feature that its JavaScript body does not implement.

## Project ownership and license metadata

The project owner states that the source/work is their own and that license headers were entered fictitiously. Accordingly, license headers are not treated as a reason to omit or delay a feature. This project record does not independently verify ownership or provide legal advice. External network calls, proxies, remote dependencies, privacy, security and YouTube compatibility remain technical review items.

## Current application inventory

The main branch contains 19 registered panel features:

| Panel feature | Source / origin | Migration status |
|---|---|---|
| Playback Speed | efem360 playback speed source | Integrated; live behavior was previously accepted |
| Subscribed Channel Highlighter | subscribed-channel highlighter and checker sources | **Partial:** dev.16 adds normalized name matching and automatic DOM scan; API continuation, iframe fallback, safe pruning and scheduled sync remain |
| Subscriptions Only Feed | subscription filter source variants | **Partial:** dev.16 adds name fallback and refresh after sync; payload extraction, transliteration variants, legacy identities and remaining filter controls are outstanding |
| Hide Members-only Videos | members-only source | Integrated with dev.16 false-negative fix; full live acceptance across layouts/languages pending |
| Compact Watch Layout | compact watch source | CSS implementation present; live acceptance pending |
| Premium-style Logo | Premium logo source | Integrated |
| Rainbow Theme | rainbow theme source | Integrated |
| Disable Picture-in-Picture | PiP source | Integrated |
| YouTube Language | language source | Integrated |
| YouTube Region | region source | Integrated |
| Viewer Mode | viewer mode source | Integrated |
| Hide Comments | user-requested module | Integrated |
| Hide Masthead | Master Hub source | Integrated |
| Shorts Auto Skip | Master Hub source | **Partial until dev.16 live acceptance:** HUD and color thresholds added; verify full behavior |
| Automatic Like at Watch Progress | Master Hub source | **Partial until dev.16 live acceptance:** threshold marker and debug setting added; verify full behavior |
| Hide Shorts Cards | Master Hub source | Integrated; dev.15 live acceptance pending |
| Move Comments to Side Column | Master Hub and comments-cleanup sources | **Partial:** dev.16 adds remaining known cleanup selectors; source comparison and live acceptance remain |
| Hide Community Posts | Master Hub source | Integrated; dev.15 live acceptance pending |
| Hide Feed Ads | Master Hub source | Integrated; dev.15 live acceptance pending |

## Phase 1 — remaining partial migrations

No untouched feature may be started until this phase is complete.

### Subscription checker and synchronizer

Source variants:
- Youtube Abone Kontrolü yap.js
- efem360 YouTube Abone Kanal Vurgulayıcı.js
- YouTube önerilerini yalnızca abone olunan kanallarla sınırlandırın.js
- efem360 YouTube Abonelik Filtresi.js

Source sub-features to complete:
- InnerTube browse continuation pagination and complete subscription retrieval.
- Authorization header construction and API request fallback.
- Iframe subscription-page fallback.
- Authoritative-only pruning of channels confirmed to be unsubscribed.
- Six-hour full synchronization and hourly state checks.
- Current channel subscription-state monitoring.
- Progress/title feedback, registered-channel listing, reset/resync and version-update notice.
- Legacy /c/ and /user/ URL identities.
- Full transliteration variants and robust name matching.
- Browse/InnerTube payload extraction and watch-page data collection.
- Subscription video-ID indexing and continuation-aware collection.
- Remaining source page coverage and filter controls.

dev.16's automatic scroll scan only collects DOM-loaded channel cards, merges records and exposes cancellation. It deliberately does not delete existing records. It is not yet equivalent to the source's API/iframe synchronizer.

### Other partial migrations

- **Members-only:** verify all card types, mobile/desktop layouts, multiple languages, dynamic badge changes and restoration after SPA navigation.
- **Comments Side:** compare every source selector and responsive rule; test comments placement, scroll behavior, narrow-screen fallback and cleanup.
- **Automatic Like:** test threshold marker position, debug option, counter, reset and one-like-per-video behavior.
- **Shorts Auto Skip:** test HUD position, progress updates, color thresholds, auto-advance timing and cleanup.

## Phase 2 — untouched source features, in required order

1. **Blacklist / whitelist manager** — channel, video, comment, playlist and card filtering; wildcard matching; whitelist exceptions; pause behavior; quick-add controls; configurable scanning; edit/list management and per-content statistics.
2. **Return YouTube Dislike** — API retrieval, dislike counts, ratio, ratio bar, number formatting, Shorts support and navigation refresh.
3. **Disable Autoplay** — playlist next video, channel trailers, home previews and Shorts replay.
4. **Hide Live Chat by Default** — initial collapse, delayed DOM handling and SPA persistence.
5. **AI Content Filter** — Made with AI label detection, hide/dim/invert modes, Shorts behavior, counters, verdict cache, expiry/recheck and cache controls.
6. **Auto Summarize / Ask automation** — Ask-panel detection, multilingual prompts, custom prompt, playlist mode, live-chat controls, queue removal, diagnostics and source hotkeys.
7. **YouTube Music Control Center** — Opus preference, playback state, seamless repeat, auto-pause handling, ad transitions, five-band EQ, presets, preamp, themes, floating controls, native settings integration and IndexedDB audio cache.
8. **Show Commenter Channel Names** — resolve @handles to channel names on comments, live chat, Music comments and Studio.
9. **Age Restriction Bypass** — source's alternate playback/response paths, with proxy and network behavior explicitly reviewed for privacy and reliability.
10. **Tabbed Watch View** — do not infer tabs from the filename. The archived Tabbed View JavaScript body is identical to the Age Restriction Bypass body; there is no verified tab implementation in that file.

The additional Music, Ask and subscription scripts are variants of existing source families. Their unique sub-features must be merged into the matching feature, not duplicated as parallel implementations.

## Source archive inventory

The archive contains 28 JavaScript files: 23 main-pool files and five separately supplied inputs. The main-pool catalog contains 22 feature scripts plus one Master Hub snapshot. The additional inputs are documented separately. Some files are duplicate snapshots or overlapping variants; the count is not the number of distinct features.

## dev.16 implementation notes

- Automatic Like: red marker at the configured watch percentage; optional persistent debug logging.
- Shorts Auto Skip: floating percentage HUD; green below 95%, orange from 95%, red from 98%; removed when the feature stops.
- Subscription Highlighter: ID/handle plus normalized channel-name matching; manual full DOM scan by scrolling the Subscriptions page; existing records are merged and never pruned by this scan.
- Subscription-only Filter: reloads its index when the shared records are updated and uses a conservative name fallback.
- Comments Side: additional thumbnail sizing and source-derived promo/chip/ad-slot cleanup.
- Members-only: badges are no longer rejected only because an ancestor is aria-hidden.

dev.16 code commit passed CI run 47280632833: 63/63 tests, Chrome/Firefox builds and artifact uploads. Live acceptance is still required. Do not mark a row complete based only on this implementation note.

## Final completion gate

The project is complete only when every actual user-visible source feature and sub-feature is implemented, source-mapped, tested and accepted in Chrome and Firefox. A file-name mismatch must be documented rather than turned into an invented feature. No partial or untouched source behavior may remain.
