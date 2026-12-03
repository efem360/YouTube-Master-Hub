# Release Process

## Versioning

Use Semantic Versioning: `MAJOR.MINOR.PATCH`.

- **MAJOR:** incompatible settings, storage schema, public module API or behavior changes.
- **MINOR:** backward-compatible features and modules.
- **PATCH:** backward-compatible fixes, security fixes and metadata corrections.

Pre-release identifiers follow SemVer: `-dev.N`, `-alpha.N`, `-beta.N`, and `-rc.N`. A release candidate is not stable until accepted.

## Lifecycle

1. **Development:** changes land on feature branches; tests and lint/static checks are required.
2. **Alpha:** architecture and core workflows exist; known gaps are documented; not intended for routine use.
3. **Beta:** feature set is substantially complete; regression and browser compatibility testing is underway.
4. **Release Candidate:** feature freeze; only release-blocking fixes; Chrome and Firefox acceptance matrix must pass.
5. **Stable:** tagged SemVer release with changelog, source archive, packaged artifacts, checksums and rollback notes.
6. **Patch / Hotfix:** minimal fix branch based on the affected stable tag; reproduce, test, release and document.

## Required release gates

- Clean install and upgrade test in supported Chrome and Firefox versions.
- Manifest validation for each browser target.
- Automated tests and packaging complete without errors.
- No unresolved critical/high security findings.
- Permissions and host access justified in documentation.
- Changelog updated in English and Turkish.
- Migration status and known issues updated.
- Release artifacts include browser-specific packages and SHA-256 checksums.
- Git tag and GitHub release notes match the package version.

## Branching

- `main`: protected stable integration branch.
- `develop`: optional integration branch when parallel work requires it.
- `feature/<name>`: feature work.
- `fix/<name>`: non-urgent corrections.
- `hotfix/<name>`: urgent stable-branch fixes.
- `release/<version>`: release stabilization.

Use pull requests for reviewable changes. Do not force-push shared release branches.

## Changelog

Keep an Unreleased section and group entries under Added, Changed, Fixed, Security, Deprecated and Removed. Every user-visible change must be described. Link issues and pull requests where available.
