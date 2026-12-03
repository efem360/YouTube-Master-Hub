# Additional Source Inputs

These five files were separately uploaded in the project conversation on 2026-12-03. They are preserved directly beside the 19 main source files in this directory. They are additional inputs, not replacements for similarly named upstream sources.

| File | Declared version / author | Initial classification | Review status |
|---|---|---|---|
| `Master-Hub.js` | 2.2.0 / Kemal Kalender | Additional Master Hub snapshot | JavaScript body is byte-identical to `efem360 Master-Hub.js`; metadata header differs. Main source snapshot is used as the documented baseline. |
| `Youtube Music Control paneli.js` | 7.0.0 / Berumic | Third-party YouTube Music enhancement suite | Separate feature, license and security review required |
| `Youtube Otomatik Soru Sordur.js` | Internal version 0.19 / author not established from the inspected header | Auto-summarizer / Ask-panel automation | Compare behavior with `efem360 YouTube Otomatik Özetleyici.js` |
| `Youtube Abone Kontrolü yap.js` | 36.19 / nagomi | Subscribed-channel recognition/highlighting | Separate implementation; inspect permissions and update mechanism |
| `YouTube önerilerini yalnızca abone olunan kanallarla sınırlandırın.js` | 3.0 / Nyvronis | Subscription-only recommendation filter | Separate implementation; compare behavior and license |

## Provenance rules

- Files in this directory are preserved as supplied through the conversation file interface.
- They must not silently overwrite similarly named files from the main source pool.
- Authorship, license, external requests, storage keys, grants and update URLs must be reviewed before code is reused in the distributable extension.
- Where two files target the same feature, compare behavior and dependencies first; do not concatenate or blindly merge scripts.
- Record the selected baseline and any behavior intentionally omitted in `docs/MODULES.md`.
\n\n## dev.13 comparison result\n\nI compared the two Master Hub snapshots after their `// ==/UserScript==` metadata blocks. Their JavaScript bodies are byte-identical; the files differ in metadata header fields and length. The migration therefore references `efem360 Master-Hub.js` as the main catalogued source while preserving the separately uploaded `Master-Hub.js` unchanged.\n