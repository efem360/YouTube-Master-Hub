# Source Ownership and License Metadata

> **Current development state (2026-12-06):** Build `0.1.0-dev.22` is being prepared on `fix/dev20-stability`; PR [#5](https://github.com/efem360/YouTube-Master-Hub/pull/5) remains open and unmerged. The branch includes the latest `main` source uploads and the dev.22 feature pack. CI is still being corrected; no dev.22 Chrome/Firefox build or live browser acceptance has been confirmed. The supplied age-bypass source is excluded because it forwards captured Google authorization headers to a third-party account proxy. See [Advanced Panel Audit](../docs/ADVANCED-PANEL-AUDIT.md), [Feature Inventory](../docs/MODULES.md) and [Roadmap](../docs/ROADMAP.md).


## Project-owner statement

The project owner has stated that the work and source material are their own and that license headers in the archived JavaScript files were entered fictitiously. Under this project instruction, those headers are not treated as real license declarations and are not used to exclude, postpone or reorder feature migration.

This is a record of the project owner's statement. It is not an independent verification of authorship, ownership or legal status, and it is not legal advice.

## Migration policy

- Do not use a source file's fictitious license header as a migration blocker.
- Preserve source files as supplied; do not silently rewrite their metadata.
- Reconcile duplicate and overlapping source implementations by behavior.
- Review external libraries, remote scripts, polyfills, APIs, proxy endpoints, network requests and data handling as technical/security dependencies.
- Do not add remote executable code to the extension.
- Keep user data local unless a feature explicitly requires a documented network request.
- Document source-to-module mapping and any behavior intentionally not migrated.

## Technical review remains mandatory

The absence of a license gate does not remove technical risks. In particular:
- The Age Restriction Bypass source uses alternate proxy/network paths; assess privacy, reliability and data exposure.
- The YouTube Music source modifies playback/audio behavior, handles ad transitions and stores audio chunks in IndexedDB; review resource use and storage cleanup.
- The Ask automation interacts with YouTube's internal panel and queue controls; test focus, navigation and hotkeys.
- Subscription synchronizers may call internal YouTube endpoints; avoid destructive pruning unless the result is authoritative.
- Blacklist and AI-filter modules may scan large feeds; measure observer, CPU and memory overhead.

## Completion rule

No feature may be omitted or postponed because of the archived license header. Features may still be sequenced for technical dependencies, correctness, safety, privacy, performance or acceptance testing. The project is complete only after every actual user-visible source feature and sub-feature has been implemented and accepted in Chrome and Firefox.


## dev.22 source and delivery record

Four new modules and two new standalone Tampermonkey scripts were added to the owner's GPL-3.0 source pool. The eight inputs under `sources/incoming/` remain preserved unchanged. The external Return YouTube Dislike service and the supplied age-bypass source require data-flow/privacy review independently of source licensing.


## dev.22 source and delivery record

Four new modules and two new standalone Tampermonkey scripts were added to the owner's GPL-3.0 source pool. The eight inputs under `sources/incoming/` remain preserved unchanged. The external Return YouTube Dislike service and the supplied age-bypass source require data-flow/privacy review independently of source licensing.
