# Source Archive

> **Project scope and status (2026-12-06):** This directory is a preserved reference archive for source comparison and migration tracking in the YouTube Master Hub browser extension. Its JavaScript files are not standalone Tampermonkey deliverables and are not injected or executed as userscripts by the extension. The old request to integrate four scripts into a separate Tampermonkey project is closed. A source file being archived does not mean its behavior has been migrated. Use the [Feature Inventory](../docs/MODULES.md) and [Roadmap](../docs/ROADMAP.md) for current migration and acceptance status. Current version is dev.21; PR #5 is open. The latest owner test failed toolbar icons, backup-difference markers and Other-control placement.


This directory contains all original userscript reference files evaluated for YouTube Master Hub. There are 30 JavaScript files directly in this directory, including two dev.22 standalone deliverables. Eight additional raw JS inputs are stored under `incoming/`.

## Source groups

- **Main source pool:** 23 JavaScript files. See [SOURCE-CATALOG.md](SOURCE-CATALOG.md) and [SOURCE-CATALOG.tr.md](SOURCE-CATALOG.tr.md).
- **Additional source inputs:** five separately supplied JavaScript files. Their provenance is recorded in [ADDITIONAL-SOURCES.md](ADDITIONAL-SOURCES.md) and [ADDITIONAL-SOURCES.tr.md](ADDITIONAL-SOURCES.tr.md).

## Usage

These files are original userscript references; the extension does not load or execute them directly. The browser extension code lives under src/. When a feature is migrated, its behavior and sub-features are mapped, an independent WebExtension module is implemented, and the archived source is preserved unchanged.

## Integrity and ownership

The project owner states that the source/work is their own and that license headers in the archived files were entered fictitiously. License metadata is therefore not used as a migration blocker. This statement is recorded as project-owner input, not as an independent legal verification. External dependencies, network requests, proxies, storage behavior, privacy, security and YouTube compatibility are still reviewed technically.

## dev.15, dev.16 and dev.17 migration notes

dev.15 added four independent modules: Hide Shorts Cards, Move Comments to Side Column, Hide Community Posts and Hide Feed Ads. dev.16 added the Automatic Like marker/debug option, Shorts progress HUD, normalized subscription-name matching and DOM scan, additional comments cleanup selectors and a members-only badge detection correction. The owner tested dev.16 and reported no panel opening/closing or visual-use defects; newly added behavior without negative feedback is recorded as working. dev.17 adds the Subscription Settings module, scan/cancel/TXT export controls, dependent-module gating, compact Automatic Like controls, an independently scrollable recommendations column, Premium promo cleanup, Skip-button automation for skippable ads and Shorts guide-entry hiding. Unskippable video ads are not blocked. The complete remaining work is tracked in [docs/MODULES.md](../docs/MODULES.md) and [docs/ROADMAP.md](../docs/ROADMAP.md).


## dev.22 standalone scripts

- `efem360 YouTube Beğenmeme Sayılarını Göster.js`
- `efem360 YouTube Duvarkağıdı Oluştur.js`

The existing root userscripts for Tabbed View and User Blocker remain preserved.
