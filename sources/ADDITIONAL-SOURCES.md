# Additional Source Inputs

These files were separately uploaded in the project conversation on 2026-12-03. They are preserved as additional inputs, not replacements for the 19-file upstream source inventory in `sources/original/`.

| File | Declared version / author | Initial classification | Review status |
|---|---|---|---|
| `Master-Hub.js` | 2.2.0 / Kemal Kalender | Additional Master Hub snapshot | Compare with archived upstream snapshot before selecting a migration baseline |
| `Youtube Music Control paneli.js` | 7.0.0 / Berumic | Third-party YouTube Music enhancement suite | Separate feature and license/security review required |
| `Youtube Otomatik Soru Sordur.js` | Internal version 0.19 / author not established from the inspected header | Auto-summarizer / Ask-panel automation | Compare behavior with the upstream auto-summarizer source |
| `Youtube Abone Kontrolü yap.js` | 36.19 / nagomi | Subscribed-channel recognition/highlighting | Separate upstream implementation; inspect permissions and update mechanism |
| `YouTube önerilerini yalnızca abone olunan kanallarla sınırlandırın.js` | 3.0 / Nyvronis | Subscription-only recommendation filter | Separate upstream implementation; compare behavior and license |

## Provenance rules

- Files in this directory are preserved exactly as supplied through the conversation file interface.
- They must not silently overwrite similarly named files under `sources/original/`.
- Their authorship, license, external requests, storage keys, grants and update URLs must be reviewed before any code is reused in the distributable extension.
- Where two files target the same feature, compare behavior and dependencies first; do not concatenate or blindly merge scripts.
- Keep a record of the selected baseline and any behavior intentionally omitted.
