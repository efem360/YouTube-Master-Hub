# Resource assembler and scriptlet compatibility plan

## Pinned upstream inputs

The prototype now pins:

- uAssets filter fixture: `uBlockOrigin/uAssets` commit `fc08b28196e22052fe67565f6da193dddbf51e87`.
- uBlock Origin resource source: release `1.77.5b9`, commit `7713ca5d1fdf9909b0e0bf7f7dccee46b0e3f500`.
- Brave engine: Rust crate `adblock = 0.13.6`, with `resource-assembler` enabled.

See [UPSTREAM-PINS.md](UPSTREAM-PINS.md) for provenance and licensing.

## Source responsibilities

- `uBlockOrigin/uAssets` supplies filter lists, including YouTube rules in `filters/quick-fixes.txt`.
- `gorhill/uBlock` supplies the scriptlet and redirect resource implementations consumed by those rules.
- The `resource-assembler` feature belongs to Brave's `adblock` Rust crate, not to uAssets.

## Implemented and CI-verified: redirect-resource assembly prototype

GitHub Actions run [#10](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48633418239) completed successfully on 2026-12-10. The Rust assembler compiled and ran against the pinned upstream checkout.

Observed output:

```json
{
  "assembler": "adblock 0.13.6 resource-assembler",
  "resource_count": 50,
  "noop_js_aliases": ["noopjs", "abp-resource:blank-js"],
  "noop_js_bytes": 38,
  "result": "ok"
}
```

The separate Node native-binding job also passed all four compatibility tests and `npm run check`. The root project CI passed `npm run check`, `npm test`, Chrome build and Firefox build after excluding the isolated prototype test from root test discovery.

This verifies the pinned redirect-resource assembly path and smoke tests only. It does not verify ES-module scriptlet conversion, `injected_script` generation for the selected uAssets rules, trusted-scriptlet permissions, or browser execution.

## Implemented: redirect-resource assembly prototype

`resource-assembler/src/main.rs` calls `assemble_web_accessible_resources()` against the complete pinned uBlock checkout. It verifies that:

- The resource map is parsed.
- `noop.js` is present in the assembled resource set.
- Its `noopjs` alias is preserved.
- Its base64-encoded content decodes to the expected JavaScript source shape.

The CI workflow checks out the full upstream source at the immutable commit SHA and runs this native Rust CLI. This deliberately avoids copying the full uBlock resource tree into Master Hub.

Important implementation boundaries in adblock-rust 0.13.6:

- The assembler expects `export default new Map([...])`, which the pinned uBlock revision uses.
- Entries with a `params` property are skipped.
- Every other referenced file must exist in `src/web_accessible_resources/`; missing files cause the assembler to panic.
- The assembler converts redirect/web-accessible resources only. It does not parse the current ES-module scriptlet directory.

## CI-verified: current ES-module scriptlet conversion and native injection test

GitHub Actions run [#13](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48635361772) completed the pinned resource-assembly job successfully on 2026-12-10. The converter registered 153 resources from the pinned uBlock ESM graph: 54 helper functions and 99 scriptlets. The Rust engine loaded these alongside 50 redirect resources. The native test confirmed `json-prune` injection for untrusted filters, rejection of `trusted-edit-inbound-object` without trust permission, and successful injection when the explicit trust permission bit was granted. The exact job output was:

```json
{
  "redirect_resource_count": 50,
  "scriptlet_resource_count": 153,
  "untrusted_json_prune": true,
  "untrusted_trusted_scriptlet_blocked": true,
  "trusted_inbound_object_injected": true,
  "noop_js_aliases": ["noopjs", "abp-resource:blank-js"],
  "noop_js_bytes": 38,
  "result": "ok"
}
```

This is native engine-level validation only. It does not yet establish browser execution or Chrome/Firefox policy enforcement.

## Implemented: current ES-module scriptlet conversion and native injection test

`resource-assembler/convert-scriptlets.mjs` imports the pinned uBlock Origin `src/js/resources/scriptlets.js` entry point with Node's native ESM loader. The upstream module graph registers functions and metadata through `registerScriptlet`; the converter consumes that registration data rather than flattening source text. It validates unique canonical names, named-function syntax, dependency closure, and the presence of the two fixture-required scriptlets. Each helper is emitted as `fn/javascript`; injectable scriptlets are emitted as `application/javascript`. Canonical names, aliases and dependency edges are retained.

Trust mapping is explicit and conservative: uBO `requiresTrust: true` maps to adblock-rust `PermissionMask` bit 0 (value 1). The Rust test parses the same pinned fixture with and without that permission. The untrusted engine must inject `json-prune` while excluding `trusted-edit-inbound-object`; the trusted engine must inject both. This is a native engine authorization test, not proof that the browser runtime enforces an equivalent policy.

The workflow fails closed for duplicate resource names, missing dependencies, unsupported function source shapes, missing required scriptlets, missing redirect resources, or incorrect trust behavior.

### WASM runtime test finding

The first attempt to execute the generated Node.js bindings exposed a module-format mismatch: the repository is configured as ESM, while `wasm-bindgen --target nodejs` emits CommonJS. The generated `pkg/` directory now receives its own `package.json` with `type: commonjs`, keeping the compatibility adjustment isolated to generated CI output. The actual WASM runtime test must pass in CI before this stage is considered complete.

## Implemented: isolated WASM adapter and target compilation

The separate crate under `wasm-prototype/` wraps the same pinned `adblock = 0.13.6` engine behind a minimal `wasm-bindgen` API. Its input is explicit JSON: filter-list entries carry their own `permissionBits`, and resources are supplied as the generated `Resource[]` JSON. It exposes network checks and URL-specific cosmetic/scriptlet resources. It is not wired into either production extension.

GitHub Actions run [#15](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48636096097) completed successfully on 2026-12-10:
- 3 native adapter integration tests passed.
- The adapter compiled for `wasm32-unknown-unknown`.
- Tests covered explicit trust permission handling, scriptlet injection and the narrow network rule that leaves normal `googlevideo.com/videoplayback` media unblocked.

This milestone proves the adapter compiles for the WebAssembly target; the tests at this run exercised the same adapter natively. A subsequent CI step is now being added to generate the `wasm-bindgen` Node.js bindings and execute the actual WASM binary. Browser execution in Chrome/Firefox remains a separate gate.

### CI-verified: actual WASM runtime execution

GitHub Actions run [#16](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48637786956) completed successfully on 2026-12-10. The workflow generated Node.js bindings with the pinned `wasm-bindgen-cli 0.2.130` and executed the compiled `wasm32-unknown-unknown` binary in Node.js. All three runtime tests passed:

- The actual WASM module injected `json-prune` while rejecting the trusted inbound-object scriptlet without permission.
- The trusted scriptlet was injected when the explicit trust permission bit was supplied.
- The narrow `/pagead/` network rule blocked the synthetic ad request while leaving normal `googlevideo.com/videoplayback` media traffic allowed.

This closes the Node.js WASM runtime gate. It still does not establish execution in a browser extension context, browser network interception, DNR translation, or live YouTube ad removal.

### Next gate: browser-target ESM binding

The CI workflow now additionally generates `wasm-bindgen --target web` output and runs the browser-target ESM wrapper against Node's WebAssembly runtime. This validates the browser-oriented binding format and adapter API before attempting extension packaging. It is not a substitute for Chrome or Firefox extension-context tests.

## Remaining compatibility work

1. Add negative tests for unsupported aliases/parameters, and scriptlets requiring trust semantics not implemented by the target runtime.
2. After native tests pass, exercise the same descriptors and filters through a browser-compatible WASM binding.

## Runtime boundary

Parser acceptance, redirect-resource assembly, scriptlet resource assembly, injected-script generation, and successful execution in a page are separate claims. Tests and reports must keep them separate.

A successful Rust assembly test does not establish that Chrome or Firefox can execute injected scriptlets with uBO-equivalent semantics. Browser execution context, CSP, permission constraints and trusted scriptlet policy require separate integration tests.

## References

- [adblock-rust resource assembler](https://github.com/brave/adblock-rust/blob/v0.13.6/src/resources/resource_assembler.rs)
- [adblock-rust 0.13.6 resource API](https://docs.rs/adblock/0.13.6/adblock/resources/)
- [uBlock Origin pinned redirect map](https://github.com/gorhill/uBlock/blob/7713ca5d1fdf9909b0e0bf7f7dccee46b0e3f500/src/js/redirect-resources.js)
- [uBlock Origin Resources Library](https://github.com/gorhill/uBlock/wiki/Resources-Library)

No production extension files are changed by this experiment.
