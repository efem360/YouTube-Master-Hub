# adblock-rust prototype

This directory is deliberately isolated from the production extension.

## What this prototype verifies

- The official `adblock-rs` Node binding can be loaded in a Node.js test process.
- A synthetic, narrow YouTube `/pagead/` rule matches.
- An ordinary `googlevideo.com/videoplayback` media URL is not blocked by that rule.
- A cosmetic selector can be returned for a YouTube page.
- A small, pinned sample of upstream uAssets YouTube scriptlet filters can be ingested without treating ingestion as proof of scriptlet execution.

## What it does not verify

- It does not run inside Chrome or Firefox.
- It does not produce or install DNR rules.
- It does not intercept browser network requests.
- It does not execute uBlock Origin scriptlets or load the full uBO resource bundle.
- It does not prove that YouTube's server-side inserted video ads are removed.
- It does not modify the current `src/` ad-protection implementation.

The npm package `adblock-rs` is currently a Node.js native addon, not a browser-ready WASM package. This prototype therefore tests the parser/matcher API in Node only. A browser integration requires a separately built and validated WASM binding or a Rust-to-WASM adapter, plus explicit Chrome/Firefox request interception and DNR translation.

## Run

Requirements: Node.js 20+ and a working Rust toolchain. The npm package builds its native addon during installation.

```sh
npm install
npm test
npm run check
```

## uAssets fixture provenance

`fixtures/uassets-youtube.txt` contains three selected scriptlet rules copied from:

- Repository: https://github.com/uBlockOrigin/uAssets
- File: `filters/quick-fixes.txt`
- Pinned source commit: `fc08b28196e22052fe67565f6da193dddbf51e87`
- License: GPL-3.0-or-later
- License text already present in this repository: [../../../sources/licenses/GPL-3.0.txt](../../../sources/licenses/GPL-3.0.txt)

The first `json-prune` rule is conditional upstream: it is under `!#if !env_mv3`, `!#if !cap_html_filtering`, and `!#if env_firefox`. It must not be treated as a universal Chrome-and-Firefox rule. The other two rules use `trusted-edit-inbound-object`, which requires uBO-compatible trusted scriptlet behavior; parser acceptance alone is insufficient.

## Engine provenance

- Project: https://github.com/brave/adblock-rust
- npm package: https://www.npmjs.com/package/adblock-rs
- Pinned npm version: `0.13.5`
- License: MPL-2.0
- The package's native Node binding is a development-only experiment and is not copied into either extension build.

## Next validation gate

Before any production integration, add a real WASM build, run the same fixture suite against that WASM artifact, validate resource/scriptlet assembly, and test DNR translation independently for Chrome and Firefox. Keep the current YouTube response filter active until those gates pass.
