# YouTube Master Hub

A cross-browser YouTube control center for Chrome and Firefox.

> **Project status:** development snapshot `0.1.0-dev.1`. The 19 upstream userscripts, source READMEs and five additional conversation uploads are archived. The first WebExtension shell and playback-speed module are implemented; broader feature migration and browser acceptance testing remain incomplete.

## Project goals

- Preserve every upstream userscript as an immutable migration reference.
- Migrate features into a modular WebExtension architecture without silently dropping behavior.
- Keep Chrome and Firefox compatibility explicit, including browser-specific manifests and APIs.
- Provide a compact, keyboard-accessible control panel and persistent per-module settings.
- Maintain developer-grade documentation, tests, release automation, and a traceable migration ledger.

## Source of truth

Original files are copied from [Tampermonkey-Scripts / efem360-YouTube-ControlPanel / Kaynaklar](https://github.com/efem360/Tampermonkey-Scripts/tree/main/efem360-YouTube-ControlPanel/Kaynaklar). The copies in `sources/original/` are reference snapshots; future changes to migrated modules must not overwrite them.

The first migrated runtime feature is the playback-speed control (`src/modules/playback-speed.js`). It is disabled by default and is controlled from the compact panel with **Ctrl+Alt+Y**.

See:
- [Migration mapping](sources/migration/SOURCE-MAPPING.md)
- [Migration status](sources/migration/MIGRATION-STATUS.md)
- [Release lifecycle](docs/release/RELEASE-PROCESS.md)

## Development status

The first milestone is source preservation and repository structure. Feature migration, browser installation tests, and YouTube live-site validation are tracked separately. A successful static check is not equivalent to a real-browser acceptance test.

## License and attribution

Source files retain their original headers and license notices. Their individual licensing terms must be reviewed before redistribution or publication of packaged builds.
