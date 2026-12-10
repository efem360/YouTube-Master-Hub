# Browser integration plan for the adblock-rust WASM prototype

## Status

The adapter now compiles for `wasm32-unknown-unknown`. GitHub Actions run [#16](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48637786956) executed the actual WASM binary through the generated Node.js bindings; all three tests passed.

A second CI gate now generates `wasm-bindgen --target web` ES-module output and executes that browser-oriented wrapper in Node's WebAssembly runtime. This is a binding-format/runtime check, not a browser-extension test.

No production extension file is changed by this plan.

## Existing extension constraints

- Both manifests use Manifest V3.
- Chrome uses a service worker; Firefox uses `background.scripts`.
- Content scripts are declared as classic scripts, not ES modules.
- The current page-world response filter is a static `MAIN`-world content script at `document_start`.
- `scripts/build.mjs` currently copies only `src/`, `icons/`, notices and the generated manifest. It does not package experiment outputs.
- The extension already has a narrow DNR layer and a separate page-world fetch/XHR/player-response filter.

These differences mean that simply copying the generated ESM glue and `.wasm` file into `src/` would not constitute a working integration.

## Integration responsibilities

Keep the engine's responsibilities separated:

1. **Network decision:** adblock-rust evaluates a request and returns a decision. The engine does not intercept browser requests by itself.
2. **Browser enforcement:** Chrome/Firefox DNR or the existing page-world fetch/XHR hooks enforce only the subset they can safely represent.
3. **Cosmetic filtering:** URL-specific selectors and procedural actions are applied in the appropriate page context.
4. **Scriptlet execution:** generated scriptlet code is executed in the YouTube page's MAIN world, with trust permissions decided before injection.
5. **Resource provenance:** filter lists, redirect resources and scriptlet resources must retain pinned source revisions and licensing notices.

## Browser-specific risks to resolve

- MV3 blocking request interception is not equivalent across Chrome and Firefox. Do not assume `webRequest` blocking is available in both.
- DNR supports a constrained condition/action model; arbitrary adblock-rust filters cannot be translated losslessly. Unsupported filters must be reported, not broadened into unsafe rules.
- The existing content-script declarations are classic scripts. The `--target web` output is ESM and needs a verified loader strategy.
- Content scripts run in an isolated world by default; scriptlets that patch page `fetch`, XHR, player configuration or page globals need MAIN-world execution.
- Page CSP, extension resource URL access, Firefox MV3 background behavior and document-start timing must be tested independently.
- Trusted scriptlet permission must remain explicit per filter-list source. A user-added or untrusted list must never receive trust permission by default.
- `googlevideo.com` media requests must remain allowed unless a narrowly scoped, independently verified rule says otherwise.

## Planned isolated experiments

### Gate A — browser ESM artifact

- Generate `wasm-bindgen --target web` output from the same pinned WASM binary.
- Initialize it using the browser-target ESM API.
- Verify the same three behavioral assertions as the Node-target binary.
- Keep generated output under ignored `pkg-web/`; never commit generated upstream scriptlet payloads.

### Gate A result

The browser-target `wasm-bindgen --target web` output passed all three behavioral assertions in Node's WebAssembly runtime in CI run [#17](https://github.com/efem360/YouTube-Master-Hub/actions/runs/48638555172). This verifies the generated ESM wrapper API and WASM behavior, but not an actual browser.

### Gate B — extension-context WASM loading

Create a minimal test-only extension harness, separate from production manifests. Test Chrome and Firefox independently:

- Load the generated ESM glue and WASM bytes from extension-owned URLs.
- Verify initialization from a document-start content-script context.
- Verify the WASM module can be initialized once and reused without blocking page startup.
- Verify failure handling when the WASM resource is missing or initialization rejects.
- Verify no page-origin script can grant trusted filter permissions or alter engine configuration.

The harness must record browser versions and test results. A Node test is not accepted as a substitute.

### Browser harness implementation

A test-only extension harness now exists under `browser-harness/` with separate Chrome and Firefox MV3 manifests. The harness loads the generated `wasm-bindgen --target no-modules` classic-script glue as a packaged content script, initializes the WASM binary from an extension URL, reads the exported `WasmEngine` constructor from the initialized `wasm_bindgen` namespace, loads pinned fixtures/resources, and checks:

- Synthetic YouTube ad request is blocked by the engine decision.
- Normal `googlevideo.com/videoplayback` media request is allowed.
- Untrusted scriptlet injection works while trusted scriptlets remain denied by default.
- Trusted scriptlet injection works only when the explicit permission bit is supplied.
- The engine API is not exposed as a page-global property.

The harness opts into `wasm-unsafe-eval` in its test-only extension CSP and exposes only the required test assets to the local test origin. It does not change either production manifest. CI now prepares the harness and launches Chrome and Firefox with Selenium. Until that CI run passes, extension-context compatibility remains unverified.

### Gate C — page-world scriptlet bridge

Test candidate mechanisms without changing the current response filter:

- Static MAIN-world bootstrap plus a narrowly validated message bridge from the isolated world.
- Extension-owned script injection using the browser's supported scripting API.
- A self-contained MAIN-world runtime bundle if the engine and generated resources can be packaged without exposing privileged APIs.

For each candidate, verify document-start timing, CSP behavior, message authenticity boundaries, duplicate prevention, cleanup and Firefox parity. Reject any approach that executes page-supplied code or grants trust based on page messages.

### Gate C prototype — static MAIN-world injection

The isolated browser harness now contains a first bridge candidate:

- The WASM engine and filter evaluation remain in the isolated content-script world.
- The isolated content script sends a fixed command to the extension background context; it does not send executable source text.
- The background validates the extension sender, tab and test origin, then injects one packaged, fixed file through `scripting.executeScript({ world: "MAIN", files: [...] })`.
- The MAIN-world probe verifies that it executes in the page world and that extension runtime APIs are not exposed there.
- Chrome and Firefox use separate background implementations because their MV3 event APIs differ.

This tests the trust boundary and static-file injection mechanism only. It does **not** yet execute adblock-rust's dynamically generated `injected_script` payload or uBlock scriptlets. Dynamic payload execution remains deliberately blocked until a design can avoid page-controlled code injection and be tested against page CSP. The production manifests and current response filter remain unchanged.

### Gate D — DNR translation

Build a deliberately small translator for only the network rules that map exactly to DNR. Add round-trip/behavior tests for each supported filter form and explicit rejection tests for unsupported options, regex constructs, party/domain conditions and redirects. Compare resulting DNR behavior in both browsers. Do not translate cosmetic or scriptlet filters into network rules.

### Gate E — acceptance before production

- Browser tests pass in Chrome and Firefox.
- Existing YouTube playback remains functional.
- Normal media URLs, especially `googlevideo.com/videoplayback`, remain unblocked.
- Existing response filtering and DOM ad hiding remain available as fallback.
- A controlled YouTube test matrix covers watch, Shorts, home/feed, navigation and ad response variants.
- Licensing/provenance review is complete before any generated uBlock-origin implementation is shipped.

Only after all gates pass should the production build script or manifests be changed.
