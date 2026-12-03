# Security Policy

## Supported versions

Security fixes target the latest development branch and the latest published stable release. No stable release has been published yet.

## Reporting a vulnerability

Do not publish exploit details in a public issue. Use GitHub's private vulnerability reporting for this repository when available. Include affected files/modules, impact, reproduction steps and any relevant logs. Do not include personal account data or session tokens.

## Security design

- Request the minimum browser permissions and site access.
- Do not collect or transmit browsing data unless a feature explicitly requires it, the behavior is documented, and the user is informed.
- Do not execute remote JavaScript or load remote polyfills at runtime.
- Review third-party proxy endpoints, API calls, update URLs and external dependencies before migration.
- Keep authentication cookies, tokens and private account data out of logs and storage.
- Validate imported settings and reject malformed or oversized payloads.
- Treat YouTube page content and DOM data as untrusted input.

## Known review items

See [Known Issues](docs/project/ISSUES.md), especially the age-restriction proxy and external GM4 polyfill findings.
