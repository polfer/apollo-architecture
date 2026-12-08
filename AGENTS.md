# AGENTS.md — Contributor & AI Assistant Guide

This file describes the structure, editorial standards, licensing boundaries, and verification workflow for *The Architecture of Apollo* so AI coding assistants and human contributors can work cleanly without breaking the Obsidian vault, primary-source archive, or attribution rules.

## Project Overview

*The Architecture of Apollo* is a personal learning project built with AI assistance to aggregate primary Apollo 11 flight software (`Comanche055`, `Luminary099`), Lunar Module Abort Guidance System software (`FP6`, `FP8`), public-domain NASA/MIT engineering reports, runnable educational code models, and cross-linked study notes into one portable Obsidian vault.

## Repository Layout & Boundaries

- **`book/` — Standalone Obsidian Vault**
  - Must open directly in Obsidian with zero third-party plugins, no web server, and no external network requirements.
  - Only portable Obsidian settings live in `book/.obsidian/` (`app.json`, `appearance.json`, `core-plugins.json`, `graph.json`). Never commit volatile workspace files (`workspace.json`, `workspace-mobile.json`, `cache`, `.trash`).
  - Every `.md` file inside `book/` must have a **globally unique filename stem** (no duplicate stems like `README.md` or `Index.md`).
  - Use Obsidian wikilinks (`[[Note Name]]`) for internal vault links and relative Markdown links (`../reference/...`) for files outside `book/`.
  - Keep all embedded visual assets inside `book/90 - Images/` or `book/91 - Diagrams/`.
- **`reference/` — Read-Only Primary Archive**
  - Contains 1,060 unmodified archival files verified by `reference/CHECKSUMS.sha256` and documented in `reference/PROVENANCE.json`.
  - **Do not edit or write build artifacts inside `reference/`.** If an archival file is ever intentionally added or updated, update both `reference/PROVENANCE.json` and `reference/CHECKSUMS.sha256`.
- **`sim/` — Browser-Based 3D Apollo LM Landing Simulator**
  - MIT-licensed TypeScript + Three.js cockpit simulator (`P63`–`P68`) with offline vendored Three.js runtime (`sim/vendor/`), static `sim/dist/book-index.json`, and local server (`sim/serve.mjs`). Never import GPLv2+ code from `reference/source/virtualagc/`.
- **`tools/` — Validation, Static Site & Isolated Build Tooling**
  - `tools/validate_vault.py`: stdlib-only Python 3.9+ validator implementing 16 vault, provenance, and checksum checks.
  - `tools/build_pages.mjs`: zero-dependency static HTML book + simulator builder generating `_site/` (gitignored) for GitHub Pages via `.github/workflows/pages.yml`.
  - `tools/docker/`: isolated `debian:bookworm-slim` container setup for compiling and testing Virtual AGC tools (`yaYUL`, `yaAGC`, `yaLEMAP`, `binLEMAP`, `yaAGS`) without touching host configuration or `reference/`.

## Editorial & Epistemic Standards

1. **Ground claims in primary sources:** Never fabricate assembly listings, register addresses, instruction timings, citations, or historical quotes. Cite primary records using `[[REF-*]]` notes in `book/92 - References/`.
2. **Use the five epistemic statuses in YAML frontmatter:**
   - `verified` — directly confirmed in primary flight software or official NASA/MIT documents
   - `evidence-supported` — corroborated engineering interpretation across primary sources
   - `explanatory-model` — standalone modern educational code (`book/42 - Modern Code Examples/`)
   - `unverified-account` — participant recollections or anecdotes lacking contemporaneous documentation
   - `open-question` — surviving archival gaps or transcription discrepancies
3. **Keep YAML frontmatter stdlib-parseable:** LF line endings, 2-space list indentation, single-line scalars, double-quoted values containing `:`, `#`, `[`, `]`, or `[[...]]`, and kebab-case tags (no bare numeric tags like `1201`; use `alarm-1201`).
4. **Maintain chapter navigation and non-orphan structure:** Every note in `book/` must be reachable via wikilinks and chapter notes must maintain valid `Prev`/`Next` links.

## Licensing & Attribution Guardrails

- **MIT License (Original Work):** Original prose, diagrams (`book/91 - Diagrams/`), standalone modern educational models (`book/42 - Modern Code Examples/`), tooling (`tools/`), and root documentation are MIT-licensed (`LICENSE.md`).
- **GPLv2+ Boundary (`reference/source/virtualagc/`):** Virtual AGC is GPLv2+ by Ronald S. Burkey and contributors. **Never copy, incorporate, or link Virtual AGC GPL source code** into `book/42 - Modern Code Examples/` or `tools/`. Keep `reference/source/virtualagc/COPYING` and `LICENSE.txt` intact.
- **No Copyrighted Commercial Material:** Never copy text, diagrams, or photographs from commercial books (e.g., O'Brien, Mindell, Eyles) or unverified museum/contractor archives. Cite them externally only.
- **Image Attribution:** Every image in `book/90 - Images/` must have a verified Public Domain or permissive Creative Commons license, a `REF-IMG-*` provenance note, and a figure caption with attribution within 5 lines of every embed. Preserve Steve Jurvetson's CC BY 2.0 credit for `AGC-Block-II-LM2-Assembly-Jurvetson.jpg`.

## Cleanliness & Host Safety

- Never commit absolute local filesystem paths (`/Users/...`, `/home/...`), personal secrets/tokens, `.DS_Store`, or compiled binaries.
- Compile C test binaries to `/tmp` and remove them after running.
- Use Docker (`tools/docker/verify_virtualagc.sh`) for building and running Virtual AGC binaries so builds remain isolated from the host machine.

## Required Verification Before Committing

Run from the repository root:

```sh
# 1. Vault, links, frontmatter, Mermaid syntax, provenance & 1,060 archive checksums
python3 tools/validate_vault.py

# 2. Modern educational code test suites (run whenever book/42 - Modern Code Examples/ changes)
python3 -m unittest discover -s "book/42 - Modern Code Examples/python/tests" -v
tsc -p "book/42 - Modern Code Examples/typescript/tsconfig.json"
node --test "book/42 - Modern Code Examples/typescript/tests/apollo_architecture.test.ts"
BIN="$(mktemp /tmp/test_agc_cpu.XXXXXX)" \
  && cc -std=c11 -Wall -Wextra -Werror \
       "book/42 - Modern Code Examples/c/agc_cpu.c" \
       "book/42 - Modern Code Examples/c/test_agc_cpu.c" \
       -o "$BIN" \
  && "$BIN" \
  && rm -f "$BIN"

# 3. Docker-isolated Virtual AGC build & assembly verification (requires Docker daemon)
bash tools/docker/verify_virtualagc.sh
```

All 16 checks in `tools/validate_vault.py` should pass with **0 errors and 0 warnings** before pushing changes.
