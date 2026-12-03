# Contributing

## Before changing code

- Read `README.md`, `docs/architecture/ARCHITECTURE.md` and the relevant migration entry.
- Keep `sources/original/` and `sources/incoming/` immutable.
- Check source licenses and attribution before copying or adapting code.
- Do not add remote executable scripts or broad host permissions.

## Change process

1. Create a focused branch: `feature/<short-name>` or `fix/<short-name>`.
2. Make the smallest cohesive change.
3. Add or update automated tests.
4. Run `npm run check`, `npm test`, `npm run build:chrome` and `npm run build:firefox`.
5. Update migration status, known issues and both changelogs where relevant.
6. Open a pull request with purpose, behavior changes, permissions impact, test evidence and screenshots when UI changes.

## Code expectations

- Use stable module IDs and namespaced storage keys.
- Ensure every module has deterministic cleanup.
- Avoid unbounded polling and duplicated observers.
- Keep UI accessible by keyboard and respect reduced-motion preferences.
- Handle YouTube SPA navigation and dynamic DOM replacement.
- Treat YouTube selectors as unstable integration points.
- Never claim browser verification without recording browser/version and steps.

## Commit messages

Use concise conventional prefixes such as `feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `build:` and `security:`.
