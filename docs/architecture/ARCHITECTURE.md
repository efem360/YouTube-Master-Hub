# Architecture

## Design principles

1. **Feature isolation:** each feature has a stable module ID, lifecycle and settings namespace.
2. **Least privilege:** request only the browser permissions and host access required by implemented features.
3. **No remote code execution:** runtime behavior is packaged locally; external services may provide data only where explicitly reviewed.
4. **Navigation resilience:** YouTube is a client-side application. Modules must handle route changes and DOM replacement without duplicate observers or event handlers.
5. **Reversible lifecycle:** every module exposes deterministic start/stop behavior and releases observers, timers, listeners, styles and patched APIs.
6. **Source traceability:** migrated behavior links to its immutable original source and records intentional differences.

## Runtime boundaries

- **Background:** extension lifecycle, commands, context menus (if justified), and privileged browser APIs.
- **Content integration:** YouTube DOM interaction, compact control panel and module lifecycle coordination.
- **Feature modules:** isolated behavior with explicit dependencies and settings schemas.
- **Shared layer:** browser API abstraction, storage adapter, logging, route detection and typed module contracts.
- **Popup:** quick status and panel entry point; not a duplicate settings surface.
- **Options:** full settings, import/export, diagnostics and module-specific configuration.

## Module contract

Every module should declare:
- stable `id` and user-facing label;
- supported hostnames and page contexts;
- default enabled state (off unless safe and explicitly justified);
- settings schema with defaults and validation;
- `start(context)` and `stop(context)` lifecycle methods;
- optional `onRouteChange(context)`;
- source provenance and known limitations.

A failed module must not prevent unrelated modules or the control panel from starting. Errors are isolated and reported with the module ID.

## Storage

Use browser extension storage, not Tampermonkey GM storage. Define a namespaced schema with an explicit schema version. Validate values at read boundaries. Migrations must be idempotent and must never silently discard unknown user data.

## YouTube integration

Avoid assuming one selector is permanent. Prefer layered selectors, semantic attributes and bounded fallbacks. Use a single route coordinator and shared mutation observation where possible; modules should not each create unbounded full-document observers or high-frequency polling loops.

## Browser compatibility

Keep browser differences behind a shared adapter. Generate or maintain browser-specific manifests as build inputs. Chrome and Firefox packages must be validated independently. Do not assume identical background lifecycle behavior between the browsers.
