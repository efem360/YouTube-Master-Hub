# Changelog

This file records user-visible and repository-structure changes. Newest entries appear first.

## [Unreleased]

### Changed
- Consolidated all 24 JavaScript source files into one flat `sources/` directory.
- Preserved source contents while removing the former `original/` and `incoming/` split.
- Consolidated project documentation into a smaller set of focused documents.

### Added
- A single source archive index and provenance notes.
- Consolidated architecture, development/testing/CI, module inventory, roadmap, release and licensing documentation.

## [0.1.0-dev.1] — Initial foundation

### Added
- Chrome and Firefox Manifest V3 configurations.
- Module lifecycle manager and browser-local storage adapter.
- Compact control panel toggled with Ctrl+Alt+Y.
- Initial WebExtension playback-speed module supporting 0.5x–5.0x.
- Static checks, test scaffolding and GitHub Actions workflow.

### Known gaps
- The remaining source modules have not yet been migrated.
- No live Chrome/Firefox browser acceptance tests have been completed.
- CI is not confirmed green for the current revision.
- License review is incomplete.
