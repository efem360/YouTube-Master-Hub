# Unresolved Source Provenance Register

<a href="../README.md"><img src="../docs/assets/readme/document-strip.svg" width="620" alt="efem360 YouTube Master Hub" /></a>

[Project home](../README.md) · [Documentation](../docs/SOURCE-CATALOG.md) · [Changelog](../CHANGELOG.md) · [Security](../SECURITY.md) · [Türkçe](UNRESOLVED-SOURCES.tr.md)


> Audit date: 2026-12-10. These items require evidence or a deliberate exclusion decision before a repository-wide license or unrestricted redistribution claim is made. “Unresolved” does not mean infringement has been established.

| Item | Repository location / asset | Current finding | Required resolution |
|---|---|---|---|
| Nagomi subscription highlighter lineage | `sources/efem360 YouTube Abone Kanal Vurgulayıcı.js`; related input `Youtube Abone Kontrolü yap.js` | Update URL/config identifiers and catalog indicate Nagomi lineage; exact upstream source and license/permission are not established. | Identify exact upstream URL/revision; obtain license/permission evidence or exclude third-party-derived material from redistribution. |
| Berumic YouTube Music lineage | `sources/efem360 YouTube Music Kontrol Merkezi.js`; `Youtube Music Control paneli.js` | Additional input header names Berumic; repository copies have matching JavaScript bodies. Ownership/license evidence is insufficient. | Identify source and license/permission; document modifications and preserve required notices. |
| Nyvronis subscription filter lineage | `sources/efem360 YouTube Abonelik Filtresi.js`; `YouTube önerilerini yalnızca abone olunan kanallarla sınırlandırın.js` | Additional input header names Nyvronis; repository copies have matching JavaScript bodies. Exact upstream license/permission is not established. | Identify source and license/permission or exclude from redistribution. |
| Auto Ask/Summarize source | `Youtube Otomatik Soru Sordur.js` | Author/source provenance was not established from inspected metadata; body differs from main summarizer source. | Establish author, origin and license/permission; record source revision and modifications. |
| Nova YouTube exact mapping | `sources/incoming/efem360 YouTube Gelişmiş Kontrol Paneli.js` | Nova-specific structures suggest Apache-2.0 lineage, but a complete upstream diff and exact version mapping were not completed. | Confirm upstream repository/revision; retain Apache-2.0 license, copyright, NOTICE and modification notices as applicable. |
| Return YouTube Dislike archive notices | `sources/incoming/efem360 YouTube Beğenmeme Sayacı.js` | Code matches RYD 3.2.2 lineage; exact upstream file mapping and complete preserved license text need verification. | Map copied sections to upstream; include full GPL-3.0 text and preserve upstream copyright/modification notices. Keep excluded from WebExtension build unless separately reviewed. |
| Background image | `sources/incoming/efem360 Youtube Arka Planı Değiştir.js` | References `i.hizliresim.com/qp4gsji.png`; creator and reuse rights are unknown. | Establish creator, source and license/permission; otherwise remove/exclude the image. |
| Extension icons | `icons/` (21 files) | Commit author metadata alone does not prove original creation or rights. | Confirm authorship or obtain asset licenses/permission; record any third-party icon set and notice. |
| YouTube / Premium logo artwork | `src/modules/premium-style-logo.js` and related assets | Trademark and artwork rights are separate from software licensing. | Review whether assets are official marks, modified artwork or independently drawn; document permitted use and avoid implying affiliation. |
| Anti-Translate upstream mapping | `src/modules/anti-translate.js`, `src/page/anti-translate-bridge.js` | Source identifies a YouTube-Enhancer MIT-derived audio-track parsing/default-flag strategy, but exact upstream file/revision evidence should be recorded. | Record upstream URL, revision and adapted scope; retain the MIT notice already included in the package. |
| DeArrow data terms | DeArrow integration/API use | SponsorBlock CC BY-NC-SA data terms must not be assumed to govern DeArrow automatically. | Verify DeArrow's current terms and attribution requirements independently. |

## Handling rule

Do not turn an unresolved row into an ownership assertion based only on a project-owner statement, Git commit author or unverified file header. Keep the source archived with clear scope, or exclude it from redistribution until evidence is recorded. The source archive is not automatically covered by the WebExtension build or by the MIT grant in the notice file.
