# GitHub SHA-256 Repository Notes

This repository was created using GitHub's SHA-256 object format. GitHub currently documents SHA-256 repositories as a public-preview feature. SHA-256 object IDs are 64 hexadecimal characters; SHA-1 IDs are 40 characters. The object format is fixed at repository creation and cannot be changed in place.

## Tooling impact

- Use Git 2.41 or later when cloning an empty SHA-256 repository.
- Do not assume commit or tree IDs are 40 characters in scripts or integrations.
- Do not attempt to fetch/push between SHA-1 and SHA-256 repositories as though they were directly interoperable.
- Use a SHA-256-aware GitHub Actions checkout action. The initial `actions/checkout@v4` workflow failed during checkout because it initialized/fetched using the wrong object format.
- The workflow now uses `actions/checkout@v7`, which supports the current SHA-256 checkout path. A subsequent run successfully completed checkout and the manifest check; later test and runner-startup issues are tracked separately.

## Security note

The repository's Git object format is independent of release artifact digests. Stable releases should still publish SHA-256 checksums for browser packages and, where available, signed provenance.

## References

- [GitHub: About SHA-256 repositories](https://docs.github.com/en/repositories/creating-and-managing-repositories/about-repositories#about-sha-256-repositories)
- [actions/checkout](https://github.com/actions/checkout)
