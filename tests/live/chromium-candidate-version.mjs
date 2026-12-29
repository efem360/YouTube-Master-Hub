import assert from "node:assert/strict";

function numericCompare(left, right) {
  assert.match(left, /^\d+\.\d+\.\d+$/);
  assert.match(right, /^\d+\.\d+\.\d+$/);
  const a = left.split(".").map(Number), b = right.split(".").map(Number);
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return a[i] > b[i] ? 1 : -1;
  return 0;
}

// A same-numeric development package is a manual unpacked replacement,
// not an automatic Chrome Web Store upgrade. Require its unique manifest
// display identity to match the tested source's package version.
export function classifyCandidateVersion(candidate, prior, released, packageVersion) {
  assert.ok(numericCompare(candidate.version, prior) > 0,
    "Candidate must have a newer numeric manifest version than the old 0.1.1 package");
  const comparison = numericCompare(candidate.version, released);
  assert.ok(comparison >= 0, "Candidate must not downgrade the released numeric manifest version");
  assert.equal(packageVersion.split("-")[0], candidate.version, "Candidate numeric version must match the source package");
  if (packageVersion !== candidate.version) {
    assert.equal(candidate.version_name, packageVersion, "Candidate display version must match the source package");
  } else if (candidate.version_name !== undefined) {
    assert.equal(candidate.version_name, packageVersion, "Stable candidate display version must not differ");
  }
  if (comparison === 0) {
    assert.match(packageVersion, /^\d+\.\d+\.\d+-dev\.[1-9]\d*$/,
      "Same numeric replacement requires a distinct development identifier");
    assert.equal(candidate.version_name, packageVersion);
    return "same-numeric-manual-unpacked-replacement";
  }
  return "newer-numeric-unpacked-upgrade";
}
