# The Architecture of Apollo

*Hardware, Software, and the Engineering That Took Humanity to the Moon*

> **About this project:** This is a personal learning project built with AI assistance to aggregate primary Apollo 11 flight software, NASA engineering reports, runnable educational models, and structured study notes into a single portable Obsidian vault to explore and share freely with friends. Treat it as an enthusiast's study guide and curated archive — whenever exact verification matters, check the unmodified primary sources in `reference/`.

### Read Online or Play in Your Browser (GitHub Pages)

- **Web Edition of the Book:** https://polfer.github.io/apollo-architecture/
- **3D Apollo LM Landing Simulator:** https://polfer.github.io/apollo-architecture/sim/

A standalone, illustrated technical book, cross-linked engineering knowledge graph, annotated primary-source library, executable modern code suite, hands-on lab collection, and browser-based 3D Lunar Module landing simulator covering the computing systems of the Apollo program — with deep emphasis on **Apollo 11**, the **Block II Apollo Guidance Computer (AGC)**, and the Lunar Module **Abort Guidance System (AGS)**.

---

## Opening in Obsidian: What to Import (and What to Leave Alone)

> **Import ONLY the `book/` folder into Obsidian.**

1. Open Obsidian and choose **Open folder as vault**.
2. Select the `book/` directory inside this repository (the `book/` directory itself — **not** the repository root).
3. Start at [`00 - Start Here/The Architecture of Apollo.md`](book/00%20-%20Start%20Here/The%20Architecture%20of%20Apollo.md), then use [`Table of Contents.md`](book/00%20-%20Start%20Here/Table%20of%20Contents.md) or [`Reading Guide.md`](book/00%20-%20Start%20Here/Reading%20Guide.md).

### Why `book/` Only?

- **`book/` (Import this):** A complete, standalone Obsidian vault with minimal portable `.obsidian/` settings (`app.json`, `appearance.json`, `core-plugins.json`, `graph.json`), **zero third-party plugins**, **no web server**, and all embedded images (`book/90 - Images/`) and diagrams (`book/91 - Diagrams/` + 51 inline Mermaid diagrams) stored locally.
- **`reference/` (Leave outside Obsidian, keep in place):** Holds 1,060 checksummed archival files — unmodified Apollo 11 AGC/AGS flight software (`.agc`/`.aea`), Virtual AGC emulator C/GTK source code, and 6 NASA NTRS/NARA PDFs (~175 MB). Importing it into Obsidian would clutter search, graph view, and file indexing. **Keep `reference/` as a sibling directory next to `book/`** so relative links (`../reference/...`) inside the vault continue to resolve.
- **`sim/` (Leave outside Obsidian):** Browser-based Three.js Apollo Lunar Module final-landing simulator (`P63`–`P68`) with DSKY, cockpit instrumentation, 4-stage training progression, Apollo 11 Tranquility Base run, and an in-app `book/` reference drawer.
- **`tools/` (Leave outside Obsidian):** Repository validation and Docker-isolated emulator verification tooling.
- **`AGENTS.md` (Leave outside Obsidian):** Repository guide for AI coding assistants and contributors covering vault rules, licensing boundaries, and verification commands.

---

## Repository Layout

```text
apollo-architecture/
├── README.md                  # You are here
├── CHANGELOG.md               # Repository release history (see also book/99 - Project Administration/CHANGELOG.md)
├── LICENSE.md                 # MIT License for original work + third-party/archival license boundaries
├── AGENTS.md                  # Guidelines for AI assistants and contributors
├── book/                      # <-- OPEN THIS FOLDER AS YOUR OBSIDIAN VAULT
│   ├── .obsidian/             # Minimal portable Obsidian config (no third-party plugins)
│   ├── 00 - Start Here/       # Landing note, TOC, Reading Guide, Architecture at a Glance
│   ├── 01 - Historical Context/ ... 20 - Lessons for Modern Engineers/
│   │                          # 20 chapters (Parts I–XV, 108 notes, ~86,226 chapter prose words)
│   ├── 30 - People/ ... 36 - Technical Reference/
│   │                          # Knowledge graph (120 notes: people, missions, hardware, all 40 AGC + AGS opcodes)
│   ├── 40 - Original Source Code/
│   │                          # Searchable bridge indexes linking into ../reference/source/
│   ├── 41 - Annotated Source Code/
│   │                          # 19 annotated routine studies + 9 line-preserving full listings
│   ├── 42 - Modern Code Examples/
│   │                          # Executable & tested Python, TypeScript, and C11 educational models
│   ├── 43 - Laboratory Exercises/
│   │                          # 14 progressive hands-on labs (Lab 01–Lab 14)
│   ├── 44 - Historical Documents/
│   │                          # Study guides for archived NASA/MIT primary documents
│   ├── 90 - Images/           # 20 verified historical photographs, drawings, and schematics
│   ├── 91 - Diagrams/         # 13 original high-contrast SVG & Mermaid diagram files
│   ├── 92 - References/       # 86 REF-* primary-source & image provenance notes
│   ├── 93 - Bibliography/     # Curated primary and secondary bibliographies
│   ├── 94 - Research Notes/   # Canonical Registry, Style Guide, Verification Log
│   ├── 95 - Licenses and Attribution/
│   │                          # Provenance, NASA media policy, and Virtual AGC GPLv2+ notice
│   └── 99 - Project Administration/
│                              # PROJECT, PLAN, PROGRESS, VALIDATION, SOURCE/ASSET manifests, CHANGELOG
├── reference/                 # Checksummed primary-source archive (1,060 files; read-only archive)
│   ├── PROVENANCE.json        # Upstream URLs, exact Git commits, licenses, and discrepancies
│   ├── CHECKSUMS.sha256       # SHA-256 manifest for all 1,060 archived files
│   ├── source/
│   │   ├── agc/               # Comanche055, Luminary099, virtualagc-Comanche055, virtualagc-Luminary099
│   │   ├── ags/               # TRW MARCO 4418 Flight Programs FP6 and FP8
│   │   └── virtualagc/        # Virtual AGC GPLv2+ emulator & cross-assembler sources (yaAGC/yaYUL/yaAGS/yaLEMAP)
│   └── documents/             # 6 verified public-domain NASA NTRS & NARA RG 255 PDFs
├── sim/                       # Three.js + TypeScript Apollo LM final-landing simulator (MIT)
│   ├── index.html             # First-person LM cockpit entry (offline importmap)
│   ├── serve.mjs              # Local 127.0.0.1 HTTP server + /api/book-index for [[Wikilinks]]
│   ├── scripts/               # sync-vendor.mjs (Three.js runtime) and build.mjs (esbuild bundle)
│   ├── src/                   # physics/, scenarios/, references/, audio/, render/, ui/, main.ts
│   ├── styles/                # cockpit.css (dark LM instrumentation & DSKY styling)
│   ├── vendor/                # Vendored MIT Three.js runtime + THREE_LICENSE.txt
│   └── tests/                 # Node physics, DSKY/alarm, book-link, and headless browser tests
└── tools/                     # Verification, static site generator & container-isolated build tooling
    ├── validate_vault.py      # Stdlib-only Python 3.9+ validator (16 structural & provenance checks)
    ├── build_pages.mjs        # Zero-dependency static HTML book + sim Pages builder -> _site/
    └── docker/
        ├── virtualagc.Dockerfile
        └── verify_virtualagc.sh
```

---

## Orienting on the Tools & Verification Suites

All commands below are designed to be run from the repository root without polluting `book/` or `reference/`.

### 1. Vault & Archive Validator (`tools/validate_vault.py`)

Zero external dependencies (Python 3.9+ standard library only). Verifies all 16 checks: repository root integrity, internal wikilinks, ambiguous note names, embedded assets, relative links into `reference/`, YAML frontmatter, Markdown syntax, inline Mermaid syntax, `REF-*` citations, image attribution, orphan notes, duplicate assets, chapter `Prev`/`Next` navigation chains, chapter completeness/word targets, source provenance, and all 1,060 SHA-256 checksums.

```sh
# Run all 16 local validation checks
python3 tools/validate_vault.py

# Emit machine-readable JSON or write a Markdown report
python3 tools/validate_vault.py --json
python3 tools/validate_vault.py --report /tmp/apollo-validation-report.md

# Optional: also check external HTTP(S) Markdown links (requires network)
python3 tools/validate_vault.py --check-external-links
```

### 2. Modern Code Examples & Test Suites (`book/42 - Modern Code Examples/`)

Standalone educational models (`explanatory-model`, distinct from cycle-accurate hardware emulation) in Python, TypeScript, and C11. See [`Modern Code Examples Index.md`](book/42%20-%20Modern%20Code%20Examples/Modern%20Code%20Examples%20Index.md) for architecture guides.

```sh
# Python 3.9+ models (stdlib only — 13 unittest tests)
python3 -m unittest discover -s "book/42 - Modern Code Examples/python/tests" -v

# TypeScript models (strict typecheck + Node native test runner — 4 tests)
tsc -p "book/42 - Modern Code Examples/typescript/tsconfig.json"
node --test "book/42 - Modern Code Examples/typescript/tests/apollo_architecture.test.ts"

# C11 Block II CPU model (compiled into /tmp so no binary is left inside book/)
BIN="$(mktemp /tmp/test_agc_cpu.XXXXXX)" \
  && cc -std=c11 -Wall -Wextra -Werror \
       "book/42 - Modern Code Examples/c/agc_cpu.c" \
       "book/42 - Modern Code Examples/c/test_agc_cpu.c" \
       -o "$BIN" \
  && "$BIN" \
  && rm -f "$BIN"
```

### 3. Docker-Isolated Virtual AGC Verification (`tools/docker/`)

To keep the host machine clean and isolated when compiling historical cross-assemblers and emulators, Virtual AGC verification runs inside a `debian:bookworm-slim` container (`tools/docker/virtualagc.Dockerfile`). It never writes build artifacts into `reference/` or modifies host configuration.

```sh
# Requires a running Docker daemon (Docker Desktop / OrbStack / dockerd)
bash tools/docker/verify_virtualagc.sh
```

What this script verifies:
1. Compiles `yaYUL`, `yaAGC`, `yaLEMAP`, `binLEMAP`, and `yaAGS` from `reference/source/virtualagc/`.
2. Assembles `virtualagc-Comanche055/MAIN.agc` and `virtualagc-Luminary099/MAIN.agc` into 72 KB core-rope binaries.
3. Assembles AGS `FP6.aea` and `FP8.aea` and confirms bit-for-bit equality against `binLEMAP` `.binsource` references.
4. Runs bounded headless `yaAGC` (Luminary 099) and `yaAGS` (FP8) smoke tests.

> **Note:** Interactive GUI `yaDSKY`/`yaDEDA` operation in Chapter 19 is documented from upstream Virtual AGC sources rather than executed headlessly in Docker.

### 4. Primary Archive Integrity Check (`reference/`)

Verify all 1,060 archived source files and PDFs against their recorded SHA-256 digests:

```sh
(cd reference && shasum -a 256 -c CHECKSUMS.sha256 --quiet && echo "ALL_CHECKSUMS_OK")
```

Upstream repository URLs, exact Git commits, transcription notes, and known discrepancies (including why `chrislgarry/Apollo-11` differs from `virtualagc/virtualagc` during `yaYUL` assembly) are documented in [`reference/PROVENANCE.json`](reference/PROVENANCE.json) and [`book/40 - Original Source Code/`](book/40%20-%20Original%20Source%20Code/).

### 5. Apollo LM Landing Simulator (`sim/`) & Static Web Edition (`tools/build_pages.mjs`)

Play the first-person Lunar Module final-landing simulator (`P63`–`P68`) offline in your browser with interactive links into `book/`:

```sh
# Install dev/runtime dependencies once (or use existing sim/vendor/ runtime directly)
npm --prefix sim install --no-audit --no-fund
node sim/scripts/sync-vendor.mjs

# Typecheck & bundle sim/src/main.ts -> sim/dist/main.js (+ static dist/book-index.json)
./sim/node_modules/.bin/tsc -p sim/tsconfig.json --noEmit
node sim/scripts/build.mjs

# Serve locally on http://127.0.0.1:4173/sim/ (serves sim/ + book/ + /api/book-index)
node sim/serve.mjs

# Build the combined static HTML Web Book + Simulator site into _site/ (deployed via GitHub Actions)
node tools/build_pages.mjs --out _site
```

---

## Documentation, History, and Licensing

- **Changelog:** See [`CHANGELOG.md`](CHANGELOG.md) for repository-level milestones and [`book/99 - Project Administration/CHANGELOG.md`](book/99%20-%20Project%20Administration/CHANGELOG.md) for the detailed vault build log.
- **Verification Record:** See [`book/99 - Project Administration/VALIDATION.md`](book/99%20-%20Project%20Administration/VALIDATION.md) for recorded validator, test suite, checksum, and Docker outputs.
- **License & Third-Party Attribution:** Original book prose, diagrams, modern code examples, and tools are licensed under the **MIT License** — see [`LICENSE.md`](LICENSE.md) for full terms and the separate upstream licenses governing brought-in archival materials (`GPLv2+` for `reference/source/virtualagc/`, `CC BY 2.0` for one museum photograph in `book/90 - Images/`, and `Public Domain` for Apollo flight software and NASA records).
