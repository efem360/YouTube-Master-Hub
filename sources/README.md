# Source Archive

This directory contains all original userscript reference files evaluated for YouTube Master Hub. There are 28 JavaScript files directly in this directory.

## Source groups

- **Main source pool:** 23 JavaScript files. See [SOURCE-CATALOG.md](SOURCE-CATALOG.md) and [SOURCE-CATALOG.tr.md](SOURCE-CATALOG.tr.md).
- **Additional source inputs:** five separately supplied JavaScript files. Their provenance is recorded in [ADDITIONAL-SOURCES.md](ADDITIONAL-SOURCES.md) and [ADDITIONAL-SOURCES.tr.md](ADDITIONAL-SOURCES.tr.md).

## Usage

These files are original userscript references; the extension does not load or execute them directly. The browser extension code lives under src/. When a feature is migrated, its behavior and sub-features are mapped, an independent WebExtension module is implemented, and the archived source is preserved unchanged.

## Integrity and ownership

The project owner states that the source/work is their own and that license headers in the archived files were entered fictitiously. License metadata is therefore not used as a migration blocker. This statement is recorded as project-owner input, not as an independent legal verification. External dependencies, network requests, proxies, storage behavior, privacy, security and YouTube compatibility are still reviewed technically.

## dev.15 and dev.16 migration notes

dev.15 added four independent modules: Hide Shorts Cards, Move Comments to Side Column, Hide Community Posts and Hide Feed Ads. dev.16 adds the Automatic Like marker/debug option, Shorts progress HUD, normalized subscription-name matching and DOM scan, additional comments cleanup selectors and a members-only badge detection correction. The complete remaining work is tracked in [docs/MODULES.md](../docs/MODULES.md) and [docs/ROADMAP.md](../docs/ROADMAP.md).
