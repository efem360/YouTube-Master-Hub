# Versioning and Release Process

> **Current development state (2026-12-06):** `0.1.0-dev.22` is committed on `fix/dev20-stability`; PR [#5](https://github.com/efem360/YouTube-Master-Hub/pull/5) remains open and unmerged. CI run [47592311336](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47592311336) passed `npm run check`, 90/90 tests, Chrome build and Firefox build; both ZIP artifacts were uploaded. Live YouTube acceptance is still pending. The supplied Age Restriction Bypass source is excluded because it forwards Google authorization/session headers to a third-party account proxy. See [Advanced Panel Audit](docs/ADVANCED-PANEL-AUDIT.md), [Feature Inventory](docs/MODULES.md) and [Roadmap](docs/ROADMAP.md).


## Semantic versioning

Package version, Git tag and GitHub Release version must agree. The project follows Semantic Versioning:

- **MAJOR:** incompatible settings schema, module contract or behavior change.
- **MINOR:** backward-compatible feature or module.
- **PATCH:** backward-compatible bug, security or metadata fix.

Prerelease identifiers include `-dev.N`, `-alpha.N`, `-beta.N` and `-rc.N`.

## Release lifecycle

1. **Development:** implement features on a branch; static checks and tests are required.
2. **Alpha:** architecture and primary flows exist, but known gaps remain.
3. **Beta:** the target feature set is largely complete; regression and browser compatibility testing continue.
4. **Release Candidate:** feature freeze; only release-blocking defects are fixed.
5. **Stable:** all release gates pass and packages are published.
6. **Patch / Hotfix:** prepare a small isolated correction for a stable release.

## Required release gates

- Clean install and upgrade from the previous build.
- Chrome and Firefox manifest validation.
- Passing automated tests and package builds for both browsers.
- Recorded live browser acceptance.
- Performance checks with modules enabled and disabled.
- No unresolved critical/high security issue.
- Documented permissions and external network access.
- Owner's source-ownership statement and fictitious license-header metadata recorded; license headers are not migration blockers.
- English and Turkish changelogs.
- Package files and SHA-256 checksums.
- Rollback and storage-schema migration notes.

## dev.21 acceptance notes

dev.21 corrects per-tab toolbar state recovery, synchronizes module toggles/settings across open tabs, fixes backup version parsing and gives module/setting import markers separate ownership. The Other sections no longer use a shared card background, and watch-layout choices use visual previews. CI run [47572762068](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47572762068) passed 77/77 tests and Chrome/Firefox builds; both ZIPs were inspected (51 files and 21 correctly sized icons each). Do not mark dev.21 accepted until live Chrome/Firefox tests pass.

## dev.20 acceptance notes

dev.20 adds independent Other-tab accordions, per-tab toolbar icon state, aligned active/passive header control, normalized invalidated-context errors, and one-session import-difference indicators. A stale content-script context cannot be revived after an extension reload; tab refresh is the supported recovery action.

Do not describe dev.20 as release-ready until the CI workflow passes, both browser ZIPs are built, each ZIP's manifest/source/icon contents are inspected, and live Chrome and Firefox acceptance is recorded. Automated tests and package creation do not substitute for live browser acceptance.

## Branch model

- `main`: integrated and release-ready code.
- `feature/<name>`: feature development.
- `fix/<name>`: normal defect correction.
- `hotfix/<name>`: urgent stable-release correction.
- `release/<version>`: release-candidate stabilization.

Avoid unnecessary branches; a separate develop branch is useful only when parallel integration requires it.

## Changelog

Record every user-visible change. Use Added, Changed, Fixed, Security, Deprecated and Removed sections. The Turkish changelog must communicate the same changes in clear Turkish.

## Historical development snapshot — dev.17

dev.17 adds the Subscription Settings module, scan/cancel/TXT export controls and prerequisite management for subscription-dependent modules. Automatic Like uses a compact 1–99 threshold and inline total/reset controls; debug was removed. Recommendations beside comments scroll independently within the viewport. Hide Feed Ads hides statement-banner and mealbar promos and clicks Skip for skippable active player ads. Hide Shorts also hides the guide entry.

Unskippable player ads are not claimed to be blocked. InnerTube/iframe subscription synchronization and advanced filter payload extraction remain Phase 1 work. dev.17 CI run [47542325710](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47542325710) passed 66/66 tests and Chrome/Firefox builds. Live acceptance in both browsers remains pending.


## dev.22 release gate

CI run [47592311336](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47592311336) passed `npm run check`, 90/90 tests, Chrome build and Firefox build. Artifacts: [Chrome artifact 15962832928](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47592311336/artifacts/15962832928), SHA-256 `62766f42e33d38afd1149cec1dfe464cf730fdc3e5cd04edfb9a22da3e6cae25`; [Firefox artifact 15962857861](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47592311336/artifacts/15962857861), SHA-256 `97c3467d1b6f6f0ccfac093a6475e963126b41873544a0eacc926c4c7eda8be2`. This validates automated checks and packaging only; live YouTube acceptance remains pending in both browsers. Toolbar state, import-difference markers and Other-tab placement have code-level fixes in the branch and require owner retesting. The Age Restriction Bypass module remains excluded because its supplied source forwards Google authorization/session headers to a third-party proxy.
