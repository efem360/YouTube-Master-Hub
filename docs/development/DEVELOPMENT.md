# Development Guide

## Prerequisites

- Node.js LTS
- npm
- Current stable Chrome and Firefox for manual acceptance tests

## Working agreement

- Keep original userscripts untouched under `sources/original/`.
- Work in focused branches and use descriptive commits.
- Do not introduce a dependency without documenting its purpose, license and bundle impact.
- Avoid remote executable dependencies.
- Add tests with every behavior change.
- Document YouTube selector assumptions and fallback behavior.
- Never describe a feature as verified until the relevant browser test has actually passed.

## Migration workflow

1. Read the complete original script and its source README entry.
2. Record metadata, permissions, storage keys, network access, external dependencies and page matches.
3. Extract observable behavior and settings into the module mapping.
4. Design the WebExtension-native implementation and identify browser API differences.
5. Implement start/stop lifecycle and cleanup before feature logic.
6. Add unit tests for pure logic and integration tests for DOM behavior.
7. Verify navigation, reload, enable/disable, settings persistence and error isolation.
8. Test Chrome and Firefox separately.
9. Update migration status and changelog.

## Validation layers

- Static checks: syntax, formatting, manifest schema and dependency audit.
- Unit tests: storage migrations, selectors/helpers, matching and state logic.
- DOM integration tests: representative YouTube renderer fixtures.
- Browser acceptance: install, permissions, SPA navigation, keyboard shortcut, module toggles and settings persistence.
- Regression: ensure disabling a module restores the original page behavior.

## Reporting

Test reports must identify browser/version, test date, exact command or manual steps, result and known gaps. Static tests must not be presented as live YouTube validation.
