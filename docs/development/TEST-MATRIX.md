# Test Matrix

## Automated checks

| Check | Chrome | Firefox | Status |
|---|---|---|---|
| Manifest JSON parsing | Required | Required | Implemented |
| Content script path validation | Required | Required | Implemented |
| Storage permission declaration | Required | Required | Implemented |
| Firefox Gecko ID and data disclosure | N/A | Required | Implemented |
| Node unit tests | Required | Required | CI in progress |
| Browser package build | Required | Required | CI in progress |

## Manual acceptance

| Scenario | Chrome | Firefox |
|---|---|---|
| Load unpacked extension | Pending | Pending |
| Open YouTube home and watch page | Pending | Pending |
| Toggle panel with Ctrl+Alt+Y | Pending | Pending |
| Open/close panel with launcher | Pending | Pending |
| Enable playback-speed module | Pending | Pending |
| Increase/decrease speed in 0.5x steps | Pending | Pending |
| Reset speed to 1.0x | Pending | Pending |
| Disable module and restore previous speed | Pending | Pending |
| Navigate between videos without duplicate controls | Pending | Pending |
| Reload and verify module state persists | Pending | Pending |
| Check console for uncaught errors | Pending | Pending |

A CI pass does not replace manual browser acceptance. YouTube's live DOM behavior must be tested in both browsers.
