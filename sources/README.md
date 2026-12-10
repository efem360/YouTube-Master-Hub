# Source Archive

This directory is a **reference archive**, not executable extension code. It preserves historical userscript sources, standalone-script references and source-review records. The extension does not load or execute these JavaScript files; the active WebExtension implementation is under `src/`.

## Contents

- JavaScript files in this directory: a 23-file main source pool plus five additional source inputs.
- `incoming/`: eight separately supplied raw/original JavaScript inputs.
- `SOURCE-CATALOG.md`: inventory and comparisons for the main pool.
- `ADDITIONAL-SOURCES.md`: provenance, duplicates and differences for the additional inputs.
- The `.tr.md` files are the Turkish versions of the corresponding catalogs.

## Important distinction

Presence in this archive does not mean a script is current, safe, compatible with YouTube, or complete as a standalone deliverable. Do not install the archive scripts in bulk. Check the catalog and [feature inventory](../docs/MODULES.md) for migration status and known differences.

## Adding a source

Place a newly supplied original file unchanged under `incoming/`. Source review, the WebExtension module and any independent Tampermonkey deliverable are separate tasks. See the [feature and source workflow](../docs/FEATURE-WORKFLOW.tr.md).

## Preservation

Source files, metadata and provenance are retained for comparison and historical review. Copies with identical code bodies but different metadata may remain because they represent separately supplied inputs. Do not delete them unless their redundancy and lack of future reference have been verified.
