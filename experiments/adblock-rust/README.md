# adblock-rust prototype

This directory is deliberately isolated from the production extension.

## What this prototype verifies

- The official `adblock-rs` Node binding can be loaded in a Node.js test process.
- A synthetic, narrow YouTube `/pagead/` rule matches.
- An ordinary `googlevideo.com/videoplayback` media URL is not blocked by that rule.
- A cosmetic selector can be returned for a YouTube page.
- A small, pinned sample of upstream uAssets YouTube scriptlet filters can be ingested without treating ingestion as proof of scriptlet execution.
- A separate Rust CLI assembles 50 redirect resources and 153 scriptlet/helper resources from the complete, commit-pinned uBlock Origin checkout.
- Native engine tests verify scriptlet injection and explicit trust permission behavior.
- CI compiles the adapter to `wasm32-unknown-unknown`, generates Node.js bindings, and executes the actual WASM binary. The three actual-WASM runtime tests pass.

## What it does not verify

- It does not yet run inside a Chrome or Firefox extension context.
- It does not yet produce or install DNR rules.
- It does not intercept browser network requests.
- It now loads the pinned uBlock Origin ES-module registration graph through Node's native ESM loader and converts registered scriptlets/helpers into adblock-rust `Resource` descriptors, preserving aliases, dependency edges and trust metadata. CI validates the resulting engine injection for the pinned YouTube fixture.
- It does not prove that YouTube's server-side inserted video ads are removed.
- It does not modify the current `src/` ad-protection implementation.

The npm package `adblock-rs` is a Node.js native addon, not a browser-ready WASM package. The separate Rust adapter uses crate `adblock = 0.13.6` and is now compiled to WASM and runtime-tested under Node.js. Browser extension integration remains unverified and requires browser-target ESM validation, packaging, extension-context execution tests, and a separate design for network filtering and DNR translation.

## Run: existing Node prototype

Requirements: Node.js 20+ and a working Rust toolchain for the npm native addon.

```sh
npm install
npm test
npm run check
```

## Run: Rust resource assembler

Requirements: Rust stable (Rust 1.85+; the pinned crate uses edition 2024) and a full checkout of the pinned uBlock Origin source.

```sh
git clone https://github.com/gorhill/uBlock.git upstream/uBlock
git -C upstream/uBlock checkout 7713ca5d1fdf9909b0e0bf7f7dccee46b0e3f500
cargo run --manifest-path experiments/adblock-rust/resource-assembler/Cargo.toml -- \
  upstream/uBlock/src/web_accessible_resources \
  upstream/uBlock/src/js/redirect-resources.js
```

The workflow also runs `convert-scriptlets.mjs` against the same full pinned source tree. The converter imports uBO's `src/js/resources/scriptlets.js` entry point using Node's native ES-module loader, so the actual registration graph supplies each function, canonical name, alias, dependency edge and `requiresTrust` flag. It emits JSON `Resource` descriptors; it does not concatenate source files or infer dependency names from import text. The Rust CLI merges those descriptors with redirect resources, loads them into the real engine, and checks the pinned YouTube fixture twice: without trust permission, `json-prune` is injected but trusted inbound-object scriptlets are rejected; with the explicit trust bit, the trusted inbound-object scriptlet is injected.

## Upstream pins and licensing

See [UPSTREAM-PINS.md](UPSTREAM-PINS.md) for exact revisions and licenses.

- uAssets filter fixture: `fc08b28196e22052fe67565f6da193dddbf51e87`, GPL-3.0.
- uBlock Origin resources: `7713ca5d1fdf9909b0e0bf7f7dccee46b0e3f500`, GPL-3.0-or-later.
- adblock-rust crate: `0.13.6`, MPL-2.0.

No full uBlock Origin source tree is vendored. CI checks out the exact upstream commit and assembles resources directly from it.

## Known assembler boundary

The Rust assembler supports the current `export default new Map([...])` declaration in the pinned uBlock revision. It skips map entries with `params` and expects every other referenced file to exist. It parses the redirect-resource map and web-accessible resource files; it does not convert the current ES-module scriptlet tree under `src/js/resources/`.

The old `assemble_scriptlet_resources()` API handles the deprecated pre-ES-module `scriptlets.js` format. It is not a valid substitute for a current ES-module dependency-aware bundler.

## Validation gates

1. Run the pinned resource-assembler CI job and inspect its actual output.
2. Implement and test an ES-module-aware scriptlet resource converter, including dependency closure and permission/trust metadata.
3. Load assembled resources into the engine and assert actual `injected_script` output for the pinned YouTube filters.
4. Test missing resources, unsupported aliases/parameters and trusted-scriptlet restrictions.
5. Native adapter tests, WASM target compilation, and actual WASM execution in Node.js are CI-verified.
6. Validate the `wasm-bindgen --target web` ESM output before packaging it into either extension.
7. Add isolated Chrome and Firefox extension-context tests; do not modify production ad filtering until those tests pass.
8. Keep the current YouTube response filter active until browser integration and live acceptance pass.
