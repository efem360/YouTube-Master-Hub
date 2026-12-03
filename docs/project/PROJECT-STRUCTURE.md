# Project Structure

The repository is organized to keep source snapshots, migrated runtime code, browser-specific packaging and documentation separate.

```text
.
├── src/
│   ├── background/       # Extension background/runtime entry points
│   ├── content/          # YouTube page integration and panel
│   ├── modules/          # Independently enabled feature modules
│   ├── popup/            # Toolbar popup
│   ├── options/          # Full settings page
│   └── shared/           # Browser API, storage and common contracts
├── sources/
│   ├── original/         # Unmodified upstream userscripts and source READMEs
│   ├── migration/        # Source mapping and migration ledger
│   └── LICENSES/         # Per-source license / attribution review
├── docs/
│   ├── architecture/
│   ├── development/
│   ├── project/
│   └── release/
├── tests/
├── scripts/
└── .github/workflows/
```

## Separation rules

- `sources/original/` is archival input, not executable extension output.
- `src/modules/` contains WebExtension-native modules.
- Browser-specific manifest differences belong in build configuration, not duplicated feature implementations.
- Content scripts must not assume Tampermonkey GM APIs exist.
- Shared state must use a documented storage schema and migration strategy.
- Remote executable code is prohibited unless a reviewed exception is explicitly documented.
