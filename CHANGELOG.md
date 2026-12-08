# Changelog

All notable changes to *The Architecture of Apollo* repository are documented in this file.

For the detailed vault-internal build and verification log, see:
- [`book/99 - Project Administration/CHANGELOG.md`](book/99%20-%20Project%20Administration/CHANGELOG.md)
- [`book/99 - Project Administration/VALIDATION.md`](book/99%20-%20Project%20Administration/VALIDATION.md)

---

## [1.1.0] — 2026-12-08

### Added
- **Browser-Based 3D Apollo LM Landing Simulator (`sim/`):**
  - First-person Commander's canted triangular window with `0°–46°` LPD reticle, Three.js lunar terrain (`tranquility-base` with West Crater boulder field, `flat-mare`, `hadley-rille`, `fra-mauro`), low-altitude lunar dust obscuration, and offline vendored MIT Three.js `0.172.0`.
  - 50 Hz guidance & flight physics (`P63`–`P68`, LPD redesignation, `±1 ft/s` ROD clicks, TTCA manual mode, `1201`/`1202` Executive alarms, `CONTACT LIGHT` / `ENGINE STOP`), working DSKY, FDAI, dual-scale X-pointer, Alt/Alt-Rate tape, and propellant bingo timers.
  - 4-stage NASA training progression (`T1`–`T4`), 3 difficulty levels (`ROOKIE`, `ASTRONAUT`, `COMMANDER`), 5 post-training scenarios including the Apollo 11 Historical Run (`H1`), simulated voice callouts with captions, and a Flight Reference Drawer linking directly into `book/` with static `sim/dist/book-index.json` support.
  - Comprehensive unit, regression, book-link, and headless Chromium WebGL E2E tests under `sim/tests/`.
- **Static HTML Web Book & GitHub Pages Deployment (`tools/build_pages.mjs`, `.github/workflows/pages.yml`):**
  - Zero-dependency static site builder compiling all 397 Obsidian notes in `book/` (with working `[[Wikilinks]]`, embedded NASA photos & SVG diagrams, callouts, Mermaid rendering, client-side search, and dark/light theme) alongside the playable 3D simulator (`sim/`) and raw `book/` files into `_site/` with `.nojekyll`.
  - Automated GitHub Actions workflow deploying the combined Web Book and Simulator to GitHub Pages on every push to `main`.

---

## [1.0.2] — 2026-12-08

### Added
- Added [`AGENTS.md`](AGENTS.md) describing repository architecture, Obsidian vault rules, epistemic standards, licensing boundaries, and required verification commands for AI assistants and human contributors.
- Added an upfront note in [`README.md`](README.md) framing the repository clearly as an AI-assisted personal learning project and curated primary-source archive.

### Changed
- Removed the initial drafting `prompt.md` from the repository root and updated `tools/validate_vault.py` Check 1 to verify repository root integrity (`README.md`, `CHANGELOG.md`, `LICENSE.md`, `AGENTS.md`, `book/`, `reference/`, `tools/`).
- Cleaned up internal build-pipeline terminology across `CHANGELOG.md`, `tools/validate_vault.py`, and vault administration notes.

---

## [1.0.1] — 2026-12-08

### Added
- Added root [`README.md`](README.md) documenting the split `book/` / `reference/` / `tools/` layout, Obsidian vault import instructions (import `book/` only; leave `reference/` and `tools/` outside Obsidian), tool orientation, and verification commands.
- Added root [`CHANGELOG.md`](CHANGELOG.md) summarizing repository releases and linking to the vault-internal administration log.
- Added root [`LICENSE.md`](LICENSE.md) establishing the **MIT License** for all original project prose, diagrams, modern educational code, and tooling, while delineating upstream licenses for archival and third-party components (`GPLv2+` for `reference/source/virtualagc/`, `CC BY 2.0` for `AGC-Block-II-LM2-Assembly-Jurvetson.jpg`, and `Public Domain` for Apollo flight software and NASA/NARA records).

### Updated
- Synchronized [`book/95 - Licenses and Attribution/Licenses and Attribution Index.md`](book/95%20-%20Licenses%20and%20Attribution/Licenses%20and%20Attribution%20Index.md) and [`book/99 - Project Administration/CHANGELOG.md`](book/99%20-%20Project%20Administration/CHANGELOG.md) with root license and documentation updates.

---

## [1.0.0] — 2026-12-08

Initial complete build of *The Architecture of Apollo: Hardware, Software, and the Engineering That Took Humanity to the Moon*.

### Added
- **Split Workspace Architecture:**
  - Standalone Obsidian vault in `book/` with minimal portable `.obsidian/` settings (`app.json`, `appearance.json`, `core-plugins.json`, `graph.json`) and zero third-party plugins.
  - Checksummed primary-source archive in `reference/` (`1,060/1,060` SHA-256 verified files in `reference/CHECKSUMS.sha256` with metadata in `reference/PROVENANCE.json`).
- **Primary Source & Document Archive (`reference/`):**
  - Apollo 11 Command Module (`Comanche055`, 86 files) and Lunar Module (`Luminary099`, 91 files) from `chrislgarry/Apollo-11` (`e7576d50f7c279a707cfaa71be2020592dbf43a8`).
  - Maintained Virtual AGC editions `virtualagc-Comanche055` (90 files) and `virtualagc-Luminary099` (99 files) from `virtualagc/virtualagc` (`52654f19a5f13bf12a98fd840fd82508b5630d76`).
  - Surviving TRW Abort Guidance System (AGS) Flight Programs `FP6` (5 files) and `FP8` (5 files).
  - Virtual AGC emulator and cross-assembler source subset (`yaAGC`, `yaYUL`, `yaAGS`, `yaLEMAP`, `yaDEDA`, `yaDSKY`, `Tools/`, `COPYING`, `LICENSE.txt` — 677 files).
  - 6 verified public-domain NASA NTRS and NARA RG 255 historical engineering PDFs.
- **Technical Book, Knowledge Graph & Visuals (`book/`):**
  - 397 interlinked Markdown notes (`148,567` prose words across `00`–`20`, `30`–`36`, `41`, `43`).
  - All 15 technical parts across Chapters `01`–`20` (`108` chapter notes, `86,226` chapter prose words, `51` linted inline Mermaid diagrams, full `Prev`/`Next` navigation chains).
  - Knowledge Graph (`30`–`36`, `120` notes) covering people, missions, hardware components, software routines, all 40 Block II AGC instructions, AGS MARCO 4418 ISA, glossary, and technical reference tables.
  - 20 verified local historical photographs/drawings (`book/90 - Images/`), 13 original high-contrast SVG/Mermaid diagrams (`book/91 - Diagrams/`), 86 `REF-*` provenance notes (`book/92 - References/`), bibliographies (`93`), research notes (`94`), license/attribution docs (`95`), and 10 project administration files (`99`).
- **Annotated Source Editions, Modern Code Examples & Labs (`book/40`–`44`):**
  - Searchable source indexes (`40`) linking directly to `../reference/source/`, 19 annotated routine studies and 9 line-preserving full listings (`41`, `15,364` source lines verified verbatim), and 6 historical document study guides (`44`).
  - Standalone tested modern educational models (`42`) in Python 3.9+ (`13/13` `unittest` pass), TypeScript (`tsc` strict + `4/4` `node:test` pass), and C11 (`cc -std=c11 -Wall -Wextra -Werror` test binary pass).
  - 14 progressive hands-on laboratory exercises (`43`, `Lab 01`–`Lab 14`).
- **Validation & Safe Container Tooling (`tools/`):**
  - Stdlib-only vault and archive validator (`tools/validate_vault.py`, `16/16` checks PASS, `0` errors, `0` warnings).
  - Docker-isolated Virtual AGC build, assembly, and bounded headless emulation verification harness (`tools/docker/virtualagc.Dockerfile`, `tools/docker/verify_virtualagc.sh`).
