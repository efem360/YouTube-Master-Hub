# Licensing and source provenance

<a href="../README.md"><img src="../docs/assets/readme/document-strip.svg" width="620" alt="efem360 YouTube Master Hub" /></a>

[Project home](../README.md) · [Documentation](../docs/SOURCE-CATALOG.md) · [Changelog](../CHANGELOG.md) · [Security](../SECURITY.md) · [Türkçe](LICENSING.tr.md)


> Audit status: 2026-12-10. This is a repository provenance review, not a legal opinion or proof that every file's ownership has been established.

## Scope

The repository has two distinct scopes:

1. **Distributed WebExtension:** built from `src/`, `icons/`, and generated manifests by `scripts/build.mjs`.
2. **Source archive:** `sources/` and `sources/incoming/`. These are reference inputs and are not copied into the WebExtension package.
3. **Development experiments:** `experiments/`. These are isolated prototypes and fixtures; they are not copied into the WebExtension package.

A source header is evidence to inspect, not conclusive proof of ownership or licensing. A statement that a header is fictitious does not extinguish third-party copyright or license obligations. This audit does not select a blanket repository license. Do not add a root `LICENSE` until the items in [Unresolved Source Provenance](UNRESOLVED-SOURCES.md) are resolved and the project owner selects a license.

## Identified third-party code

- `src/modules/anti-translate.js`, `src/page/anti-translate-bridge.js`: the audio-track parsing/default-flag strategy is identified in the source as adapted from YouTube-Enhancer, Copyright (c) 2023 Nathaniel Farley, MIT. The MIT notice is in [THIRD-PARTY-NOTICES.md](../THIRD-PARTY-NOTICES.md) and is copied into built packages.
- `sources/efem360 YouTube Yaş Sınırı Atlama.js` and the duplicate body in `sources/efem360 YouTube Sekmeli Görünüm.js`: Simple YouTube Age Restriction Bypass, MIT. Archived only; not in the extension build.
- `sources/efem360 YouTube Yapay Zeka İçerik Filtresi.js`: identifies itself as a Slopout fork of Weedout for YouTube; MIT attribution must be retained. Archived only.
- `sources/incoming/efem360 YouTube Kullanıcı Engelleyici.js`: references GM4 Polyfill, MIT, through an external `@require`. Archived only; the polyfill is not bundled by this build.
- `sources/incoming/efem360 YouTube Beğenmeme Sayacı.js`: contains code matching Return YouTube Dislike 3.2.2 and its GPL-3.0 lineage. Archived only; not in the current build.
- `sources/incoming/efem360 YouTube Gelişmiş Kontrol Paneli.js`: contains Nova YouTube structures and is treated as a likely Apache-2.0-derived archive input pending exact upstream diff. Archived only.

The current WebExtension source review did not identify direct SponsorBlock or DeArrow source-code copies in the corresponding modules. API/data terms are separate from software licenses. The archived inputs have a separate [archived source notices](../THIRD-PARTY-NOTICES.md#archived-source-inputs-not-included-in-the-webextension-build), including the GPL-3.0 text used by the archived RYD source.

## Development-only experiment dependencies

- `experiments/adblock-rust/` uses the `adblock-rs` npm package v0.13.5 for Node.js-only parser/matcher experiments. The package and upstream engine are MPL-2.0. It is not a production dependency and is not included in either browser build.
- `experiments/adblock-rust/fixtures/uassets-youtube.txt` contains a small set of YouTube scriptlet filter lines copied from `uBlockOrigin/uAssets` `filters/quick-fixes.txt`, pinned to commit `fc08b28196e22052fe67565f6da193dddbf51e87`. The source repository is GPL-3.0; the corresponding license text is already present at `sources/licenses/GPL-3.0.txt`. The first fixture rule is conditional upstream and must not be treated as universally active.
- `experiments/adblock-rust/resource-assembler/convert-scriptlets.mjs` imports the pinned uBlock Origin `src/js/resources/scriptlets.js` graph during CI and emits temporary `Resource` JSON containing upstream scriptlet/helper implementations. The source is pinned to `gorhill/uBlock` commit `7713ca5d1fdf9909b0e0bf7f7dccee46b0e3f500`, GPL-3.0-or-later. The generated JSON is a CI workspace artifact only: it is not committed, copied into browser builds, or distributed by the extension. Any future vendoring or distribution of generated scriptlet code requires a separate GPL compatibility and notice review.

## API and service attribution

Return YouTube Dislike API is separate from the GPL-licensed RYD userscript. Where used, retain an attribution link to https://returnyoutubedislike.com and comply with current service terms and limits.

SponsorBlock data/API use is subject to its published data terms, including CC BY-NC-SA 4.0 attribution, non-commercial and share-alike conditions. Do not assume those terms automatically govern DeArrow data; verify DeArrow's terms independently.

## Distribution rules

- Keep third-party notices with the code they cover; do not claim third-party code as wholly project-authored.
- Preserve required copyright, license, attribution and modification notices.
- Keep archived inputs out of extension packages unless separately reviewed and intentionally included.
- Re-run provenance review whenever code is copied, adapted or vendored.
- Review icon artwork and YouTube/Premium logo assets separately; Git commit authorship does not establish artwork rights or trademark permission.
- A successful build or store submission is not license clearance.

## Decision pending

This audit does not choose MIT, GPL-3.0, Apache-2.0 or All Rights Reserved for the repository as a whole. The source archive has mixed and unresolved provenance. The distributed extension has at least one identified MIT-derived code adaptation and must ship its notice. Resolve [Unresolved Source Provenance](UNRESOLVED-SOURCES.md) and confirm icon/artwork rights before choosing a repository-wide license.


## Project owner's licensing preference

Kemal Kalender (efem360) has selected GPL-3.0-only for original project code for which he holds the rights. This preference does not relicense third-party material or resolve outstanding provenance findings. The root LICENSE now applies to project-owned code; unresolved third-party provenance and artwork remain outside any blanket rights claim.


**Current license:** [GPL-3.0-only](../LICENSE) — Copyright © 2026 Kemal Kalender (efem360). Applies to project-owned original code; existing third-party notices and previously granted rights remain intact.
