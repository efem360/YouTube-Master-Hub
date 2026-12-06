# Additional Source Inputs

> **Current development state (2026-12-06):** Build `0.1.0-dev.22` is being prepared on `fix/dev20-stability`; PR [#5](https://github.com/efem360/YouTube-Master-Hub/pull/5) remains open and unmerged. The branch includes the latest `main` source uploads and the dev.22 feature pack. CI is still being corrected; no dev.22 Chrome/Firefox build or live browser acceptance has been confirmed. The supplied age-bypass source is excluded because it forwards captured Google authorization headers to a third-party account proxy. See [Advanced Panel Audit](../docs/ADVANCED-PANEL-AUDIT.md), [Feature Inventory](../docs/MODULES.md) and [Roadmap](../docs/ROADMAP.md).


These five files were supplied separately and are preserved beside the 23 main-pool files. They are additional inputs, not replacements for similarly named source files.

| File | Header metadata | Feature family | Migration notes |
|---|---|---|---|
| Master-Hub.js | 2.2.0 / Kemal Kalender | Additional Master Hub snapshot | JavaScript body is byte-identical to efem360 Master-Hub.js; only the metadata header differs. |
| Youtube Music Control paneli.js | 7.0.0 / header lists Berumic | YouTube Music control suite | Project owner states the work is theirs. Compare its unique playback, EQ, theme, floating UI and cache functions with the main Music source before merging. |
| Youtube Otomatik Soru Sordur.js | 0.19 / author field not established from inspected header | Auto Summarize / Ask automation | Project owner states the work is theirs. Compare prompts, playlist handling, chat controls, queue actions and hotkeys with the main Auto Summarizer source. |
| Youtube Abone Kontrolü yap.js | 36.19 / header lists nagomi | Subscription checker and synchronizer | Project owner states the work is theirs. Compare API pagination, iframe fallback, sync schedule and pruning behavior with the highlighter source. |
| YouTube önerilerini yalnızca abone olunan kanallarla sınırlandırın.js | 3.0 / header lists Nyvronis | Subscriptions-only recommendation filter | Project owner states the work is theirs. Compare transliteration, name matching, page coverage and subscription payload extraction with the main filter source. |

## Ownership and metadata

The project owner states that all work/source material is theirs and that license headers were entered fictitiously. Header author strings and license labels are preserved as source metadata, but are not treated as independent proof of ownership or as migration gates. This records the owner's statement; it is not independent legal verification.

## Technical review rules

- Preserve each supplied source file unchanged.
- Compare behavior and dependencies before merging overlapping scripts.
- Inspect external requests, API endpoints, storage keys, grants, update URLs, proxy use, privacy and security.
- Do not copy remote executable code into the extension.
- Record the selected baseline and any behavior intentionally not migrated in docs/MODULES.md.

## Master Hub snapshot comparison

The JavaScript bodies of Master-Hub.js and efem360 Master-Hub.js are byte-identical after their userscript metadata blocks. The files differ in metadata header fields and length. The migration uses efem360 Master-Hub.js as the main catalogued baseline and preserves the additional snapshot unchanged.

## dev.16 migration note

The subscription checker and filter variants remain part of Phase 1 because some source sub-functions are not yet present in the extension. The Music and Ask variants belong to Phase 2 and will be integrated after all partially migrated features are complete.


## sources/incoming — 2026-12-06

Eight raw JavaScript inputs are preserved under `main/sources/incoming/`: Smart Auto Like, Dislike Counter, Advanced Control Panel, User Blocker, Tabbed Watch Layout, Age Restriction Bypass, Comments Column and Cleanup, and YouTube Background Changer. These remain original inputs; extension implementations are separate modules. See the [Feature Inventory](../docs/MODULES.md) for the four dev.22 modules.


## sources/incoming — 2026-12-06

Eight raw JavaScript inputs are preserved under `main/sources/incoming/`: Smart Auto Like, Dislike Counter, Advanced Control Panel, User Blocker, Tabbed Watch Layout, Age Restriction Bypass, Comments Column and Cleanup, and YouTube Background Changer. These remain original inputs; extension implementations are separate modules. See the [Feature Inventory](../docs/MODULES.md) for the four dev.22 modules.
