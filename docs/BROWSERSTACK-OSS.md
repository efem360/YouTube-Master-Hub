# BrowserStack OSS and native browser checks (draft, not enabled)

The open-source sponsorship does not itself prove active account access, remaining usage, a successful remote run, or no overage. No API key/token, billing or account setting is stored here. Do not enable scheduled runs before a verified successful smoke and a reviewed zero-overage policy.

## Provider coverage and current limits

| Browser / service | Automated route | Current state |
|---|---|---|
| Firefox MV3 | Native GitHub Ubuntu 24.04 Firefox/Geckodriver + Selenium BiDi, temporary install of the exact built XPI | Isolated native Firefox 162.0.2 lab smoke passed (5 checks and 12-second hold); GitHub-hosted run pending. BrowserStack Firefox Playwright officially supports MV2 only. Never downgrade the product. |
| Chrome for Testing | BrowserStack Automate Playwright 1.64, ZIP upload, one desktop Windows 11 session, exact loaded runtime identity and controlled synthetic DOM/keyboard/restore assertions | Account credentials, quota and real run pending. BrowserStack plan API is a read-only check, not a session or monthly-minute entitlement. |
| Microsoft Edge | Native Edge + matching EdgeDriver on Windows runner, official packed CRX startup capability | Binary/driver preflight only. Blocked until the exact extension is truly loaded through an accepted official route (branded Edge CLI sideload restrictions); Chromium is not Edge. |
| Opera | Native Opera + matching official OperaChromiumDriver | Binary/driver preflight only. Blocked until exact browser and extension install can be verified; generic Selenium/browser-only checks are not extension acceptance. |
| Percy on Automate | Separate opt-in, one screenshot of the actual controlled Chrome for Testing extension panel | Requires a Percy Web project with Automate browser selection, distinct token, verified screenshot allowance, and subsequent visual baseline review. A submitted snapshot is not a visual PASS. |
| BrowserStack Live | Separate interactive product, not counted by Automate or native CI | No manual run is required by this draft; no Live usage result claimed. |

Use the same approved source SHA for native/remote package builds. Test only the synthetic fixture returned via browser request interception; abort other page requests. No real YouTube page, account, videos, voting, comments, ads or protected content. Local native install is not a Firefox store upgrade. The GitHub workflow consolidates per-browser results rather than treating a Chromium success as four-browser completion.

## Required private configuration (owner/maintainer only)

Review the actual sponsored Automate and Percy account limits, expiry, dashboard billing and whether overage is disabled; do not assume the Plan API provides those fields. Protect `browserstack-oss` with main-only deployment, required reviewer approval and no administrator bypass. Protected main remains mandatory for package/native/remote sessions, but not for the separately reviewer-gated read-only plan GET. Store secrets **only** there: `BROWSERSTACK_USERNAME`, `BROWSERSTACK_ACCESS_KEY`, and for Percy `PERCY_TOKEN` (project-specific write-only token). Never paste values into issues, chat, logs or documentation. Configure the **repository variable** `YTMH_TEST_APPROVED_SHA` as the exact reviewed candidate commit; do not use an arbitrary moving ref. Actual remote dispatch additionally requires `BROWSERSTACK_SMOKE_ENABLED=true` and `BROWSERSTACK_QUOTA_VERIFIED_UNTIL` as an ISO timestamp no more than 24 hours in the future, only after the owner has verified available usage and no overage. For Percy, also set `PERCY_VISUAL_ENABLED=true` and `PERCY_QUOTA_VERIFIED_UNTIL` under the same restrictions. Expired/unknown approvals fail closed. These environment values are operator attestation, not automatic billing guarantees.

After review and explicit merge of this workflow, choose `plan` in the manual workflow first. It runs a separate main-only, original-attempt reviewer-gated job with only the two Automate credentials; one authenticated GET reports parallel availability only, without a candidate checkout, package upload, Percy token or session. Choose `native` with approved SHA for Firefox and Edge/Opera preflight. After plan and explicit quota checks, choose `chrome` for one real Chrome for Testing session. Choose `percy` only after the correct project and its separate quota are verified. Package build and remote credentials run in separate jobs; pull requests, reruns, unprotected or non-main refs, and schedules cannot start remote sessions. No release or store deployment occurs. The sanitized evidence artifact excludes credentials, private media keys, raw errors and provider session URLs; it includes a session ID digest and verified REST status rather than a shareable session link. Account dashboard retains detailed session context for authorised owners.

## Official references

- [Firefox extension limitations (MV2 only)](https://www.browserstack.com/docs/automate/playwright/references/extension-testing-on-browsers)
- [Chrome extension upload and Chrome for Testing](https://www.browserstack.com/docs/automate/playwright/chrome-extension-testing?fw-lang=nodejs)
- [Plan API](https://www.browserstack.com/docs/automate/api-reference/selenium/plan?fw-lang=nodejs) and [session details](https://www.browserstack.com/docs/automate/playwright/get-session-details)
- [Supported Playwright versions](https://www.browserstack.com/docs/automate/playwright/browsers-and-os)
- [Percy on Automate / Playwright](https://www.browserstack.com/docs/percy/integrate/playwright/js) and [GitHub Actions](https://www.browserstack.com/docs/percy/ci-cd/github-actions)
- [GitHub Ubuntu-24.04 runner browsers](https://github.com/actions/runner-images/blob/main/images/ubuntu/Ubuntu2404-Readme.md), [Windows-2025 browsers](https://github.com/actions/runner-images/blob/main/images/windows/Windows2025-Readme.md)
- [Microsoft EdgeOptions](https://learn.microsoft.com/en-us/microsoft-edge/webdriver/capabilities-edge-options), [Playwright branded extension limitations](https://playwright.dev/docs/chrome-extensions), [Opera official driver](https://github.com/operasoftware/operachromiumdriver), [Opera extension testing](https://help.opera.com/en/extensions/testing/)
