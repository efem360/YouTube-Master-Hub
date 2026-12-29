import test from "node:test";
import assert from "node:assert/strict";
import { classifyCandidateVersion } from "./live/chromium-candidate-version.mjs";

const classify = (manifest, packageVersion) => classifyCandidateVersion(manifest, "0.1.1", "0.1.2", packageVersion);

test("native gate permits same numeric manual unpacked replacement only with the exact distinct development display label", () => {
  assert.equal(classify({version:"0.1.2",version_name:"0.1.2-dev.30"}, "0.1.2-dev.30"), "same-numeric-manual-unpacked-replacement");
  for (const [manifest,version] of [
    [{version:"0.1.2"},"0.1.2"],
    [{version:"0.1.2"},"0.1.2-dev.30"],
    [{version:"0.1.2",version_name:"0.1.2-dev.29"},"0.1.2-dev.30"],
    [{version:"0.1.2",version_name:"0.1.2-rc.1"},"0.1.2-rc.1"],
    [{version:"0.1.2",version_name:"0.1.3-dev.30"},"0.1.3-dev.30"],
    [{version:"0.1.2",version_name:"0.1.2-dev.0"},"0.1.2-dev.0"],
  ]) assert.throws(() => classify(manifest, version));
});
test("native gate retains real newer-numeric upgrade and rejects numeric downgrade or stale display", () => {
  assert.equal(classify({version:"0.1.3"},"0.1.3"), "newer-numeric-unpacked-upgrade");
  assert.equal(classify({version:"0.1.3",version_name:"0.1.3-dev.1"},"0.1.3-dev.1"), "newer-numeric-unpacked-upgrade");
  assert.throws(() => classify({version:"0.1.1",version_name:"0.1.1-dev.30"},"0.1.1-dev.30"));
  assert.throws(() => classify({version:"0.1.3",version_name:"0.1.2"},"0.1.3"));
});
