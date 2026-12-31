# Versioning and Release Process

<a href="../README.md"><img src="../docs/assets/readme/document-strip.svg" width="620" alt="efem360 YouTube Master Hub" /></a>

[Project home](../README.md) · [Documentation](../docs/SOURCE-CATALOG.md) · [Changelog](../CHANGELOG.md) · [Security](../SECURITY.md) · [Türkçe](RELEASE.tr.md)


**Current project status — 31 December 2026:** Firefox 0.1.2 is [public on Mozilla Add-ons](https://addons.mozilla.org/addon/youtube-master-hub/). The [GitHub Dev.30 prerelease](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30) remains the published development package; Edge 0.1.2 is [public on Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/hbjpapdoflfmkmicdbgepaijghnkeoap); Opera 0.1.2 remains under store review. [Dev.41 PR #96](https://github.com/efem360/YouTube-Master-Hub/pull/96) is a separate unmerged development candidate; [CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52868380869) passed 628/628 automated tests and both builds. [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) is currently closed in GitHub, but its checklist remains 0/37 checked (35 feature checks plus Edge desktop and Android gates); closure is not acceptance. [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) remains open. The next stable release requires full acceptance and the documented release gates.

> **Historical release checkpoint, 30 December 2026:** `0.1.2-dev.30` is available as a [GitHub prerelease](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30); [PR #93](https://github.com/efem360/YouTube-Master-Hub/pull/93) was merged to main (release source `97b7c5d`). 518/518 automated tests, both browser builds, [CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933716), [main CI](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52619252207) and [full native Chrome installation/lifecycle](https://github.com/efem360/YouTube-Master-Hub/actions/runs/52618933758) passed. Actual Firefox 162.0.2 temporary same-numeric replacement of dev.29 and fresh installation passed with saved preferences, pinning, physical keyboard and native restoration. These are actual installation and controlled regression results, not full live YouTube acceptance. Mozilla received numeric 0.1.2, version record 6950611; at this checkpoint it was awaiting review and the [public Firefox listing](https://addons.mozilla.org/addon/youtube-master-hub/) still showed 0.1.1. #62–92 were closed as resolved narrow regressions; the actual cover defect [#61](https://github.com/efem360/YouTube-Master-Hub/issues/61) and the 35 live acceptance items in [#29](https://github.com/efem360/YouTube-Master-Hub/issues/29) were outstanding at that checkpoint (0/35 checked).

Dev.41 is the current local development step in PR #96, not a GitHub/AMO release. Dev.30 packages and tags remain unchanged. #95 dev.31 (521/521) and #103 dev.32 (528/528, controlled native response verification) and #104 dev.33 (531/531, controlled ranked branding) and #105 dev.34 (535/535, controlled contribution acknowledgement) and #106 dev.35 (539/539, controlled thumbnail concurrency) and #107 dev.36 (542/542, synthetic decode deadline) and #108 dev.37 (547/547, controlled application-root lifecycle) and #110 dev.38 (552/552, controlled shared segment reads) and #111 dev.39 (557/557, controlled masthead style lifecycle) and #112 dev.40 (561/561, controlled duration hydration), #113/#114 and PR #109 dev.41 (587/587, controlled layout/toolbar/comment ownership) do not replace #61 field or #29 full live acceptance. [Development record](DEVELOPMENT.md).

## Development version sequence and local builds

Use `0.1.2-dev.1`, `0.1.2-dev.2`, … `0.1.2-dev.10` or later for distinct, tested development increments before considering the target release. These are Semantic Versioning prereleases; a stable `0.1.2` is greater than its development variants. At least ten genuine increments are required, not ten metadata-only commits. Only increment after a real, recorded change and successful verification. A release candidate is optional after feature freeze; it is not permission to publish.

Package version, panel version and changelog heading use the full development identifier. Both browser manifests use the project's existing numeric base `0.1.2` for local loading. Chrome uses `version_name` for the full displayed identifier; Firefox does not support that field and displays the numeric version in its manager, while the extension panel displays the full development identifier in both browsers. See [Chrome manifest version](https://developer.chrome.com/docs/extensions/reference/manifest/version), [MDN version](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/version) and [Mozilla compatibility data](https://github.com/mdn/browser-compat-data/blob/main/webextensions/manifest/version_name.json). A development build with the same numeric manifest version as an evaluation package is not a store update: use an isolated unpacked or temporary installation and reload it explicitly. Never submit interim development packages. The separately authorized, frozen dev.30 cumulative candidate may be submitted to Firefox as numeric 0.1.2 only after final verification; it is not a local same-numeric replacement of the GitHub evaluation artifact.

```sh
npm run check
npm test
npm run build:chrome
npm run build:firefox
```

The existing GitHub tag `v0.1.2` already points to an evaluation artifact. Do not replace or retag those bytes. After the development and live gates pass, I will assign a new stable identifier according to the documented release policy without changing that existing release; Mozilla's store version is a separate channel. For a future approved source archive, use the exact tested commit SHA with `git archive`, not a reused tag.

The cumulative [v0.1.2-dev.30 GitHub prerelease](https://github.com/efem360/YouTube-Master-Hub/releases/tag/v0.1.2-dev.30) is published with verified source, both packages and SHA-256 checksums. The existing `v0.1.2` tag/assets remain unchanged. Firefox numeric 0.1.2 was separately submitted to Mozilla (version 6950611) and subsequently became public; the historical source archive remains immutable. Store approval and public distribution are separate steps. [Acceptance matrix](ACCEPTANCE.md).

## Semantic versioning

Package version, Git tag and GitHub Release version must agree. The project follows Semantic Versioning:

- **MAJOR:** incompatible settings schema, module contract or behavior change.
- **MINOR:** backward-compatible feature or module.
- **PATCH:** backward-compatible bug, security or metadata fix.

Prerelease identifiers include `-dev.N`, `-alpha.N`, `-beta.N` and `-rc.N`.

## Release lifecycle

1. **Development:** prepare focused changes on short-lived development branches and review through PRs before integration into `main`. Static checks and tests are required.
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
- Record source provenance and preserve applicable license/attribution notices before migration.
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
- `main`: the single active development and integration branch.
- Temporary branches and PRs are exceptional, not the default workflow; close them after integration.

Do not maintain a permanent develop branch or parallel feature branches.

## Changelog

Record every user-visible change. Use Added, Changed, Fixed, Security, Deprecated and Removed sections. The Turkish changelog must communicate the same changes in clear Turkish.

## Historical development snapshot — dev.17

dev.17 adds the Subscription Settings module, scan/cancel/TXT export controls and prerequisite management for subscription-dependent modules. Automatic Like uses a compact 1–99 threshold and inline total/reset controls; debug was removed. Recommendations beside comments scroll independently within the viewport. Hide Feed Ads hides statement-banner and mealbar promos and clicks Skip for skippable active player ads. Hide Shorts also hides the guide entry.

Unskippable player ads are not claimed to be blocked. InnerTube/iframe subscription synchronization and advanced filter payload extraction remain Phase 1 work. dev.17 CI run [47542325710](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47542325710) passed 66/66 tests and Chrome/Firefox builds. Live acceptance in both browsers remains pending.

## dev.22 release gate

CI run [47592540094](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47592540094) passed `npm run check`, 90/90 tests, Chrome build and Firefox build. Artifacts: [Chrome artifact 15963132797](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47592540094/artifacts/15963132797), SHA-256 `ca72f95f162f23f1e6dfbf3074127da35f09a73716348c52813c4ed84ffa8218`; [Firefox artifact 15963212592](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47592540094/artifacts/15963212592), SHA-256 `8f229a535c46ce25bc9d30f83b7d6e1a2f6e8eb8d2d0cde2a6f916525b264a9b`. This validates automated checks and packaging only; live YouTube acceptance remains pending in both browsers. Toolbar state, import-difference markers and Other-tab placement have code-level fixes in the branch and require owner retesting. The Age Restriction Bypass module remains excluded because its supplied source forwards Google authorization/session headers to a third-party proxy.

## dev.41 release gate

PR #8 is merged into `main`. The latest main CI [48575074114](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48575074114) passed `npm run check`, 206/206 tests, Chrome/Firefox builds and both artifact uploads.

The Anti-Translate audio implementation now resolves nested track descriptors, handles inverted default flags when the player exposes a unique top-level marker, passes the full track object, supports Shorts and keeps per-video restore state. Automated regression coverage passes. At this historical checkpoint, a manual Chrome/Firefox live YouTube test was recorded as successful; this is separate from the CI result. The original source and standalone Tampermonkey counterpart had not been established at that checkpoint.

No GitHub Release is published for dev.41. Do not label it stable or release-ready from CI success alone.

[CHANGELOG.md](../CHANGELOG.md) · [ROADMAP.md](ROADMAP.md)
