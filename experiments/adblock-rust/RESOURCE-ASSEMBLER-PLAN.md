# Resource assembler and scriptlet compatibility plan

## Important source distinction

The two upstream repositories have different responsibilities:

- `uBlockOrigin/uAssets` supplies filter lists, including the YouTube rules in `filters/quick-fixes.txt`.
- `gorhill/uBlock` supplies the scriptlet and redirect resource implementations consumed by those rules.

The `resource-assembler` feature belongs to Brave's `adblock` Rust crate. It is not a feature of the uAssets filter-list repository.

## What the Rust feature actually assembles

In adblock-rust, the feature exposes resource assembly helpers for uBlock Origin resource formats:

- `assemble_web_accessible_resources(web_accessible_resource_dir, redirect_resources_path)` reads the resource index from `redirect-resources.js` and assembles the referenced files from `web_accessible_resources/`.
- `assemble_scriptlet_resources(scriptlets_path)` parses the old, pre-ES-module `scriptlets.js` format. Upstream marks this API deprecated.
- The upstream implementation explicitly says the newer ES-module scriptlet format should be transformed into `Resource` values using JavaScript; the old line-based parser is not a supported parser for the modern format.

After resources are assembled, the Rust API supplies them to the engine with `Engine::use_resources`. The engine uses those resources for redirect substitutions and `##+js(...)` scriptlet injections.

## Required compatibility work

1. Keep the pinned uAssets YouTube filter fixture and its source commit/license provenance.
2. Pin a compatible `gorhill/uBlock` source revision separately from the uAssets revision.
3. Add a small fixture for `redirect-resources.js` plus its referenced web-accessible resource. Verify that the Rust assembler returns the expected resource name, aliases, MIME type, and content.
4. Add a legacy scriptlet fixture only as a regression test for the deprecated parser; do not treat it as coverage for current uBO scriptlets.
5. Implement a separate JavaScript-side adapter for the current ES-module scriptlet sources. It must resolve imports/dependencies and produce the resource descriptors expected by adblock-rust. Do not concatenate source files blindly.
6. Load assembled resources into an engine and test each selected YouTube filter against the matching resource. Assert that `url_cosmetic_resources` contains the expected injected script for supported scriptlets.
7. Add negative tests for missing resources, unsupported aliases/parameters, and scriptlets that require trusted execution semantics not implemented by the target runtime.
8. Only after native tests pass should the same resource descriptors and filter cases be exercised through a browser-compatible WASM binding.

## Runtime boundary

Parser acceptance, resource assembly, scriptlet injection output, and successful scriptlet execution in a page are four different claims. Tests and reports must keep them separate.

A successful Rust resource-assembly test does not establish that Chrome or Firefox can execute the injected scriptlet with uBO-equivalent trusted semantics. Browser execution, isolated-world/MAIN-world placement, CSP behavior, and extension permission constraints require separate integration tests.

## References

- Brave adblock-rust resource assembler source: https://github.com/brave/adblock-rust/blob/master/src/resources/resource_assembler.rs
- Brave adblock-rust Engine resource API: https://docs.rs/adblock/latest/adblock/struct.Engine.html
- uBlock Origin current resource layout: https://github.com/gorhill/uBlock/wiki/Resources-Library
- Existing pinned uAssets sample: `fixtures/uassets-youtube.txt`

No production extension files are changed by this plan.
