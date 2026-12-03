# Roadmap

## 0.1.x — Foundation
- [x] Create target repository and establish source archive.
- [x] Inventory all 19 upstream userscripts and preserve source READMEs.
- [x] Record source mismatch and migration risks.
- [x] Add WebExtension manifests and build pipeline.
- [x] Implement browser storage adapter and module lifecycle manager.
- [x] Implement compact panel and Ctrl+Alt+Y toggle.
- [x] Add CI and manifest tests.
- [x] Migrate initial playback-speed module (automated/browser verification pending).

## 0.2.x — Core migration
- [ ] Migrate low-risk visual and playback modules.
- [ ] Migrate subscribed-channel highlighting and subscription filtering.
- [ ] Migrate members-only filtering and live-chat default state.
- [ ] Migrate comment layout and commenter-name display.
- [ ] Add per-module settings and import/export.

## 0.3.x — Advanced modules
- [ ] Migrate blocklist and AI-content filtering with performance safeguards.
- [ ] Migrate YouTube Music controls as independently testable capabilities.
- [ ] Migrate auto-summarizer with robust Ask-panel detection and user-configurable prompt.
- [ ] Review and decide the age-restriction source; do not port proxy behavior without security review.
- [ ] Resolve the tabbed-view source mismatch.

## 0.4.x — Stabilization
- [ ] Chrome and Firefox compatibility matrix.
- [ ] Accessibility, reduced-motion and keyboard review.
- [ ] Performance profiling on home, watch, Shorts and Music routes.
- [ ] Upgrade and storage migration tests.
- [ ] Documentation and release automation.

## 1.0.0 — Stable
- [ ] All included modules have documented behavior and acceptance evidence.
- [ ] No unresolved critical/high security issues.
- [ ] Reproducible browser-specific packages and SHA-256 checksums.
- [ ] Stable release and rollback instructions.
