# YouTube Master Hub

[![License](https://img.shields.io/badge/License-GPL--3.0--only-blue?style=for-the-badge)](./LICENSE)

A modular Manifest V3 YouTube control extension for Chrome and Firefox.

**Current baseline:** `main` · `0.1.0-dev.57` · [PR #14](https://github.com/efem360/YouTube-Master-Hub/pull/14) merged. CI [#48908434248](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48908434248) passed static checks, all automated tests and Chrome/Firefox builds. Live YouTube acceptance remains a separate manual check.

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


## Project owner's licensing preference

Kemal Kalender (efem360) has selected GPL-3.0-only for original project code for which he holds the rights. This preference does not relicense third-party material or resolve outstanding provenance findings. The root LICENSE now applies to project-owned code; unresolved third-party provenance and artwork remain outside any blanket rights claim.


**Current license:** [GPL-3.0-only](./LICENSE) — Copyright © 2026 Kemal Kalender (efem360). Applies to project-owned original code; existing third-party notices and previously granted rights remain intact.
