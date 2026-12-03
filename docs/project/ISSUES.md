# Known Issues and Risks

This file tracks confirmed source and engineering issues. It is not a claim that all items have been reproduced in the WebExtension.

| ID | Priority | Area | Issue | Required action |
|---|---|---|---|---|
| SRC-001 | High | Tabbed View | Upstream README reports source body identical to Age Restriction Bypass | Obtain correct source or remove feature from planned scope |
| SEC-001 | High | Age Restriction Bypass | Source uses alternate proxy endpoints | Review endpoints, data exposure, trust and platform rules |
| SEC-002 | High | User Blocklist | Source inventory reports an external GM4 polyfill | Replace with local code or document and approve dependency |
| COMP-001 | Medium | Auto Summarizer | Depends on YouTube Ask panel and unstable DOM selectors | Build selector fallbacks and browser regression fixtures |
| PERF-001 | Medium | Subscription Filter | Source uses DOM observation and periodic filtering | Profile large feeds; centralize observers and throttle work |
| MIG-001 | Medium | Master Hub | Original snapshot is v2.2.0 while later project conversations reference later iterations | Identify the authoritative current behavior before migration |

## Issue policy

A source-level risk is not automatically a runtime defect. Convert it into a reproducible issue when the migrated implementation exists. Include steps, expected/actual behavior, browser version, console output and affected module ID.
