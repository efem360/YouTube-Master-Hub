# Licensing and source provenance

<a href="../README.md"><img src="../docs/assets/readme/document-strip.svg" width="620" alt="efem360 YouTube Master Hub" /></a>

[Project home](../README.md) · [Documentation](../docs/SOURCE-CATALOG.md) · [Changelog](../CHANGELOG.md) · [Security](../SECURITY.md) · [Türkçe](LICENSING.tr.md)



**Copyright © 2026 Kemal Kalender (efem360).** Original project code is licensed under the [GNU General Public License v3.0 — GPL-3.0-only](../LICENSE). Third-party material retains its own licenses, copyright notices and previously granted rights.

## Package scope

- `scripts/build.mjs` includes `src/`, `icons/`, the generated manifest, the root LICENSE and [THIRD-PARTY-NOTICES.md](../THIRD-PARTY-NOTICES.md) in browser packages.
- Standalone userscripts are maintained separately in [Tampermonkey-Scripts / YouTube](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube). They are not remotely loaded or distributed by the WebExtension.
- `experiments/` is for development and verification; it is not included in browser packages.

## Software components

| Component | License and scope |
|---|---|
| YouTube-Enhancer adaptation | MIT — Copyright (c) 2023 Nathaniel Farley. Anti-Translate audio-track parsing/default-flag strategy; exact upstream version mapping is reviewed separately. |
| YouTube Redux 3.12.0 | MIT — the-omnipotent. [Integration and source](../src/vendor/youtube-redux/UPSTREAM.md); related runtime logic, styling and assets are included in the package. |
| Brave adblock-rust v0.13.5 | MPL-2.0 — Node.js development experiments, not a production dependency. |
| uBlock Origin / uAssets | GPL-3.0-or-later — pinned sources and small test fixtures for development; generated temporary scriptlet code is not included in browser packages. |

License notices and pinned experimental source references are retained in [Third-Party Notices](../THIRD-PARTY-NOTICES.md).

## External services and artwork

- The Return YouTube Dislike API is an external service separate from its software license: [returnyoutubedislike.com](https://returnyoutubedislike.com).
- SponsorBlock data/API use is subject to its published data terms, including CC BY-NC-SA 4.0 attribution, non-commercial use and share-alike conditions. DeArrow data terms are reviewed independently; do not assume the same license automatically applies.
- Trademarks, logos and artwork may be subject to rights distinct from software licensing. Respect their applicable use and notices; the project claims no official affiliation with YouTube or Google.

For modifications and redistribution, retain applicable copyright, license, attribution and source-code obligations. Update source and license notices when adding third-party components.

[Third-party notices](../THIRD-PARTY-NOTICES.md) · [GPL-3.0 license text](../LICENSE)
