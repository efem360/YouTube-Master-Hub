# Migration Status

Last updated: 2026-12-03

This ledger distinguishes source preservation from feature migration. An archived source is not a migrated feature.

## Milestones

| Milestone | Status | Evidence / exit criteria |
|---|---|---|
| Repository bootstrap | Complete | Target GitHub repository exists and is writable |
| Original source snapshot | Complete | 19 JavaScript files and 2 README files copied to `sources/original/`; five separately uploaded files archived under `sources/incoming/2026-12-03/` |
| Source inventory and mapping | In progress | Mapping document created; additional source inputs catalogued; per-module code review remains |
| WebExtension architecture | In progress | MV3 manifests, storage adapter, module manager, content entry point and compact panel committed; broader API and UI contracts remain |
| Feature migration | In progress | Playback speed module implemented; automated and live browser acceptance still pending |
| Chrome acceptance | Not started | Install, navigation, storage, keyboard shortcut and module tests |
| Firefox acceptance | Not started | Install, navigation, storage, keyboard shortcut and module tests |
| Release automation | In progress | GitHub Actions CI and Chrome/Firefox build scripts committed; release packaging, signing and artifacts remain |

## Source-specific risks discovered in upstream documentation

- **Tabbed View:** upstream README explicitly says its JavaScript body is byte-for-byte identical to the Age Restriction Bypass script. Treat as an unresolved source mismatch.
- **Age Restriction Bypass:** upstream README says it uses alternate proxy endpoints. A security/privacy review is required before any migration or distribution.
- **User Blocklist:** upstream README notes an external GM4 polyfill dependency. Replace or isolate that dependency during migration; do not load remote executable code without a documented security decision.
- **Auto Summarizer:** depends on YouTube's Ask panel UI. DOM selectors and interaction flow require regression testing against YouTube changes.
- **YouTube Music Control:** broad feature surface; split into independently testable sub-capabilities rather than porting as one opaque content script.

## Status vocabulary

- `Not started`: no migration implementation.
- `In analysis`: source reviewed; design and edge cases being documented.
- `In progress`: implementation exists but acceptance criteria are incomplete.
- `Blocked`: unresolved source, permission, security or platform issue.
- `Implemented`: code exists and static checks pass.
- `Verified`: required automated tests and browser acceptance checks pass.
- `Deferred`: intentionally postponed with rationale.
- `Deprecated`: intentionally removed with migration notes.

A feature may be called **complete** only when its acceptance evidence is recorded.
