# Versioning and Release Process

> **Current release baseline (2026-12-10):** `main` contains `0.1.0-dev.41`, merged via [PR #8](https://github.com/efem360/YouTube-Master-Hub/pull/8). Latest main CI [48570518130](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48570518130) passed `npm run check`, 203/203 tests, and Chrome/Firefox builds. This is a development prerelease; live YouTube acceptance in current Chrome and Firefox remains outstanding.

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

CI run [47592540094](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47592540094) passed `npm run check`, 90/90 tests, Chrome build and Firefox build. Artifacts: [Chrome artifact 15963132797](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47592540094/artifacts/15963132797), SHA-256 `ca72f95f162f23f1e6dfbf3074127da35f09a73716348c52813c4ed84ffa8218`; [Firefox artifact 15963212592](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47592540094/artifacts/15963212592), SHA-256 `8f229a535c46ce25bc9d30f83b7d6e1a2f6e8eb8d2d0cde2a6f916525b264a9b`. This validates automated checks and packaging only; live YouTube acceptance remains pending in both browsers. Toolbar state, import-difference markers and Other-tab placement have code-level fixes in the branch and require owner retesting. The Age Restriction Bypass module remains excluded because its supplied source forwards Google authorization/session headers to a third-party proxy.

## dev.41 release gate

PR #8 is merged into `main`. The latest main CI run [48570518130](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48570518130) passed `npm run check`, 203/203 tests, Chrome and Firefox builds, and both artifact uploads. This is automated verification only; no live YouTube acceptance in current Chrome/Firefox is recorded.

Anti-Translate remains a default-off development feature. Its automated tests are source-level assertions and do not execute YouTube's live player. The original source and standalone Tampermonkey counterpart are still missing from the source archive. Upstream research identified an audio-track parity risk: the current implementation assumes a single `audioIsDefault` flag, passes a track ID to `setAudioTrack`, and does not support Shorts. Review this against the current YouTube player API before acceptance.

No GitHub Release is published for dev.41. Do not label it stable or release-ready from CI success alone.

[CHANGELOG.md](../CHANGELOG.md) · [ROADMAP.md](ROADMAP.md)
