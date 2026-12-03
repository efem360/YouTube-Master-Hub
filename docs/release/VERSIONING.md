# Versioning Policy

The project uses Semantic Versioning 2.0.0. The extension package version, Git tag and release title must agree.

## Examples

- `0.1.0-dev.1`: first development snapshot.
- `0.1.0-alpha.1`: first alpha candidate.
- `0.1.0-beta.1`: beta validation.
- `0.1.0-rc.1`: release candidate.
- `0.1.0`: stable release.
- `0.1.1`: compatible patch.
- `0.2.0`: compatible feature release.
- `1.0.0`: first stable public API / settings contract.

## Compatibility

Persisted settings must be versioned. Any storage migration must be idempotent, preserve user data, and support recovery from interrupted upgrades. Module IDs are stable identifiers; display labels may change without changing IDs.

Browser-specific package metadata may differ, but the logical project version must remain identical across Chrome and Firefox artifacts.
