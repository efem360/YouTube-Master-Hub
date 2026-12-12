# Upstream source pins

This prototype consumes upstream sources only in its isolated validation workflow. No upstream implementation files are copied into the production extension.

| Project | Version / revision | Purpose | License |
|---|---|---|---|
| Brave adblock-rust | crate `adblock = 0.13.6` | Rust engine and `resource-assembler` feature | MPL-2.0 |
| gorhill/uBlock | commit `1492d7f9795e404762998014658984e5fa37aa4c` | `redirect-resources.js`, web-accessible redirect resources, current ES-module scriptlet sources | GPL-3.0-or-later |
| uBlockOrigin/uAssets | commit `db82e51471b53810b36c1e8e1397180d43bfe945` | Selected YouTube filter fixtures | GPL-3.0 |

## Reproducibility

The resource-assembler CI job checks out uBlock Origin by the full commit SHA above, then runs the Rust prototype against:

- `src/js/redirect-resources.js`
- `src/web_accessible_resources/`

The assembler skips entries declaring `params` and expects every other mapped resource file to exist. The test therefore uses the complete pinned upstream directory rather than a hand-copied subset.

The current uBlock Origin source exports its map as `export default new Map([...])`, which matches the declaration expected by adblock-rust 0.13.6's assembler. This is a compatibility observation for these exact pinned revisions, not a promise that future uBlock formats remain compatible.

No full uBlock Origin source tree is vendored into this repository. The workflow fetches it at the pinned revision when CI runs.
