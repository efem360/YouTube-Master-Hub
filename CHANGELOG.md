# Changelog

This file records user-visible and repository-structure changes. Newest entries appear first.

## [Unreleased]

## [0.1.0-dev.14] — Panel layout, shortcuts and counter fix

### Fixed
- Update the visible automatic-like counter immediately when an automatic like is triggered.
- Track handled video IDs for the current session to avoid counting the same video again after navigating away and returning.

### Changed
- Replace the automatic-like threshold dropdown with a numeric field (1–100) and an explicit Apply button.
- Put the threshold and total counter into a compact horizontal layout.
- Make feature categories collapsible and collapsed on first open; keep the pinned section independent and visible.
- Add YouTube quick links for watch history, subscriptions, Watch Later, liked videos, playlists, library, playback settings, Shorts time management and account management.
- Add user/channel ID copy controls for the advanced account settings page.
- Simplify feature descriptions for everyday users and remove implementation/source-history explanations.

### Verification
- GitHub Actions run [47197629409](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47197629409) passed.
- `npm run check` passed; all 49 automated tests passed.
- Chrome and Firefox builds and both artifact uploads succeeded.
- Live dev.14 browser acceptance is pending.

## [0.1.0-dev.13] — New source features and comment controls

### Added
- Hide Comments: hide YouTube comment containers and renderers with one toggle; remove the injected stylesheet to restore them.
- Hide Masthead: port the behavior from Master Hub 2.2.0; reveal the transparent header on hover or keyboard focus.
- Shorts Auto Skip: event-driven implementation of the Master Hub 2.2.0 Shorts progression behavior; advance at 98% or video end with a configurable delay.
- Automatic Like at Watch Progress: opt-in, once-per-video like at a configurable threshold, defaulting to 50%.
- Scope the red “new” indicator to modules whose introducedInVersion matches the current build.

### Verification
- GitHub Actions run [47187243209](https://github.com/efem360/YouTube-Master-Hub/actions/runs/47187243209) passed.
- `npm run check` passed; all 48 automated tests passed.
- Chrome and Firefox builds and both artifact uploads succeeded.
- I completed live Chrome and Firefox acceptance for the dev.12 fixes; that acceptance does not include these dev.13 additions.

### Changed
- Consolidated all 24 JavaScript source files into one flat `sources/` directory; source contents were verified unchanged by Git blob IDs.
- Removed the former `original/` and `incoming/` source split.
- Consolidated project documentation into a smaller set of focused documents.
- Scoped the playback-speed module's DOM observer to the YouTube player and released references to replaced video elements.

### Added
- A single source archive index and provenance notes.
- Consolidated architecture, development/testing/CI, module inventory, roadmap, release and licensing documentation.
- GitHub Actions uploads for separate Chrome and Firefox build artifacts.

### Verification
- CI run 47124677229 and 47125152915 passed checks, tests, both browser builds and both artifact uploads for commit `9b11ca7621d47edf6f497f8df6cd49c91c3b108b6f46b34ae2191cdb3bcfe7db; latest code validation: 2c17f70194d077ea94ceec295a32699c1372f2c8784f4515d5fb3811310076ed`.
- Live browser acceptance tests remain pending.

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
- License review is incomplete.

## [0.1.0-dev.12] — Visual fixes and panel controls

### Fixed
- Replaced the YouTube logo SVG with the Premium-style source SVG instead of adding a second adjacent label.
- Expanded Viewer Mode matching for the YouTube Studio menu label and its parent menu row.
- Improved Rainbow Theme scrubber styling and preserved the progress color cycle under reduced-motion preferences.
- Suppressed noisy storage warnings when the extension context has already been invalidated.

### Changed
- Added a version information control to the panel header.
- Moved the shared API key explanation behind its information control.
- Isolated keyboard input in the API key field from YouTube player shortcuts.
- Added a compact Paste control and the required clipboard-read permission.

### Verification
- CI run 47178774187 passed checks, 38 tests, Chrome/Firefox builds and both artifact uploads.
- The user completed live Chrome and Firefox acceptance for these fixes.

## 0.1.0-dev.8

- Added a PiP blocking module that keeps playback in the YouTube tab.
- Added panel selectors for YouTube UI language and region.
- Added Viewer Mode to hide creator UI entry points and redirect known Studio/upload routes.
- Deferred live-chat hiding and autoplay disabling after I confirmed they were not working in my browser tests; source files remain archived.
- Chrome and Firefox browser acceptance testing is pending.
