# CI Status Notes

Last reviewed: 2026-12-03

## SHA-256 checkout issue

The first workflow used `actions/checkout@v4`. GitHub Actions failed during checkout with a 64-character SHA-256 commit reference that the older checkout path could not initialize correctly. The workflow was updated to `actions/checkout@v7` and `actions/setup-node@v6`.

A subsequent run successfully completed checkout and `npm run check`. Its test stage then failed because the test expected a `host_permissions` array even though the manifests intentionally omit that redundant permission. The test was corrected to treat the field as optional.

## Current verification boundary

The later workflow runs returned GitHub's `startup_failure` conclusion without creating a job, so the corrected test and build steps have not yet been confirmed by a completed green run. Do not describe CI as passing until a run for the current main commit completes successfully.
