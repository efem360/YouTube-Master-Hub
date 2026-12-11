# YouTube Master Hub

A modular Manifest V3 YouTube control extension for Chrome and Firefox.

**Current development baseline:** `0.1.0-dev.53` on `feature/dev53-redux-performance-panel-polish`, based on `main` / dev.52. CI [#48847353634](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48847353634) passed 234/234 tests and both browser builds. This branch is not merged into main; live YouTube acceptance remains separate.

## Repository structure

| Directory / file | Purpose |
|---|---|
| `src/` | Executable extension code: panel, background, shared infrastructure and modules. |
| `tests/` | Automated tests. The dev-version prefixes in some filenames identify historical regression suites; they do not mean the tests are obsolete. |
| `scripts/` | The two utilities used by `npm run check` and browser builds. |
| `sources/` | Historical userscript source pool and standalone-script references; the extension does not execute these files. |
| `sources/incoming/` | Separately supplied raw/original JavaScript inputs. |
| `docs/` | Architecture, feature inventory, development, testing, source mapping and release documentation. |
| `.github/workflows/` | GitHub Actions CI and browser packaging workflow. |

## Start here

1. [Feature inventory and implementation status](docs/MODULES.md)
2. [Architecture](docs/ARCHITECTURE.md)
3. [Development, testing and CI](docs/DEVELOPMENT.md)
4. [Feature and source workflow](docs/FEATURE-WORKFLOW.tr.md)
5. [Roadmap and outstanding work](docs/ROADMAP.md)
6. [Versioning and release gates](docs/RELEASE.md)
7. [Privacy policy](PRIVACY.md) · [Türkçe gizlilik politikası](PRIVACY.tr.md)
8. [Source archive guide](sources/README.md)

The historical change record lives in [CHANGELOG.md](CHANGELOG.md). This README is a project entry point, not a chronological development log.

## Feature scope

The panel groups playback, subscriptions, appearance, comments, Shorts, content filtering, backup and module-management features. The [feature inventory](docs/MODULES.md) distinguishes implemented, partial and code-only behavior.

## Install, test and build

Requires Node.js 20 or newer.

```bash
npm install
npm run check
npm test
npm run build:chrome
npm run build:firefox
```

CI verifies static checks, automated tests and package builds. Live YouTube acceptance must be performed separately for each feature; automated tests do not prove live behavior.
