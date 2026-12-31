# Standalone Source Locations

<a href="../README.md"><img src="../docs/assets/readme/document-strip.svg" width="620" alt="efem360 YouTube Master Hub" /></a>

[Project home](../README.md) · [Documentation](../docs/SOURCE-CATALOG.md) · [Changelog](../CHANGELOG.md) · [Security](../SECURITY.md) · [Türkçe](SOURCES.tr.md)


The YouTube Master Hub repository contains the WebExtension runtime and its development/verification files. Standalone Tampermonkey scripts are maintained outside this repository.

**Obtain standalone sources here:**

[efem360 / Tampermonkey-Scripts — YouTube](https://github.com/efem360/Tampermonkey-Scripts/tree/main/YouTube)

Each standalone script is maintained in its own project folder. When researching a Master Hub feature, locate the corresponding script there and independently review its version, metadata, permissions, network access, storage keys, and license notices.

## Runtime boundary

- Master Hub runtime code is under `src/`.
- Chrome and Firefox manifests explicitly list the scripts loaded by the extension.
- External Tampermonkey scripts are not remotely loaded or automatically executed by Master Hub.
- Presence in the source repository does not establish compatibility or safety.
- If a feature must be ported to WebExtension, implement it as a separate module under `src/modules/`; do not copy the raw UserScript into this repository.

This keeps the Master Hub repository focused on runtime code while maintaining a single location for standalone scripts.
