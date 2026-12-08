---
title: CHANGELOG
aliases:
  - Project Changelog
tags:
  - apollo
  - admin
  - changelog
type: admin
chapter: null
section: 99 - Project Administration
systems:
  - AGC
  - AGS
status: verified
---

# CHANGELOG

## 2026-12-08 — Milestone M1: Foundation, Sources & Vault Bootstrap

- Bootstrapped split repository layout (`book/`, `reference/`, `tools/`).
- Acquired unmodified primary flight software into `reference/source/agc/`:
  - `Comanche055/` (86 files) and `Luminary099/` (91 files) from `chrislgarry/Apollo-11` (`e7576d50f7c279a707cfaa71be2020592dbf43a8`).
  - `virtualagc-Comanche055/` (90 files) and `virtualagc-Luminary099/` (99 files) from `virtualagc/virtualagc` (`52654f19a5f13bf12a98fd840fd82508b5630d76`).
- Acquired surviving AGS flight software `FP6/` (5 files) and `FP8/` (5 files) into `reference/source/ags/`.
- Acquired Virtual AGC GPLv2+ emulator & cross-assembler source subset (`yaAGC`, `yaYUL`, `yaAGS`, `yaLEMAP`, `yaDEDA`, `yaDSKY`, `Tools/`, `COPYING`, `LICENSE.txt` — 677 files) into `reference/source/virtualagc/`.
- Downloaded 6 verified public-domain NASA NTRS and NARA RG 255 PDFs into `reference/documents/`; documented external-only references (`R-489`, `17618-H110-RO-00`) in [[SOURCE-MANIFEST]].
- Generated `reference/PROVENANCE.json` and `reference/CHECKSUMS.sha256` (1,060 files verified).
- Created minimal portable Obsidian configuration in `book/.obsidian/` (`app.json`, `appearance.json`, `core-plugins.json`, `graph.json`).
- Authored `book/00 - Start Here/` (5 notes), `book/92 - References/` (12 `REF-AGC-*`/`REF-NASA-*` notes), `book/94 - Research Notes/` (`Canonical Registry.md`, `Terminology and Style Guide.md`), `book/95 - Licenses and Attribution/` (4 notes), and all 10 `book/99 - Project Administration/` files.

## 2026-12-08 — Milestones M2–M8: Assets, Book Chapters, Knowledge Graph, Source Editions, Code & Labs

- **M2:** Acquired 20 verified public-domain / CC-BY-2.0 images into `book/90 - Images/`, authored 13 high-contrast SVG/Mermaid diagrams into `book/91 - Diagrams/`, and added [[REF-IMG-001]]–[[REF-IMG-022]] and [[ASSET-MANIFEST]].
- **M3–M5:** Authored all 20 chapters (`01`–`20`, 108 notes, `86,226` chapter prose words after primary-source accuracy review across `Ch 03`–`17`) with `Prev`/`Next` chains, 51 Mermaid diagrams, image captions, and `REF-*` citations.
- **M6:** Authored Knowledge Graph sections `30 - People/` through `36 - Technical Reference/` (120 notes, including all 40 Block II AGC instructions and AGS ISA) and `93 - Bibliography/` (4 notes).
- **M7:** Authored `40 - Original Source Code/` (6 bridge indexes), `41 - Annotated Source Code/` (29 notes across 8 subsystems and `Full Listings/`), `44 - Historical Documents/` (6 study guides), and [[Transcription Notes and Discrepancies]].
- **M8:** Implemented and tested Python 3 (`13` `unittest` tests including hyperbolic Lambert transfer), TypeScript (`tsc` strict + `4` `node:test` tests), and C11 (`agc_cpu.c` + `test_agc_cpu.c` with `odabs` and overflow interrupt-inhibit regression tests) models in `42 - Modern Code Examples/`, plus all 14 progressive labs in `43 - Laboratory Exercises/`.

## 2026-12-08 — Milestone M9: Final Integration, Cross-Linking & Full QA

- Standardized `alarm-1201` / `alarm-1202` kebab-case YAML tags across `book/15`, `book/19`, and [[REF-A11-003]].
- Renamed `Alarm 1201 Core Set vs Alarm 1202 VAC Exhaustion.md` to [[Alarm 1201 VAC vs Alarm 1202 Core Set Exhaustion]] (`01201 = NO VAC AREAS`, `01202 = NO CORE SETS AVAILABLE` per `Luminary099/EXECUTIVE.agc`) and updated all wikilinks across `07`, `08`, `10`, `15`, `19`, `41`, `43`, and [[Canonical Registry]].
- Finalized [[Table of Contents]] with active clickable wikilinks across all 20 chapters and Knowledge Graph / Source / Code / Lab / Reference / Research / Admin sections, and corrected `1201`/`1202` and `MARCO 4418` timing summaries in [[Table of Contents]] and [[Architecture at a Glance]].
- Created [[Verification Log]] (`book/94 - Research Notes/Verification Log.md`) and updated [[Canonical Registry]], [[PLAN]], [[PROGRESS]], [[VALIDATION]], and [[CHANGELOG]].
- Completed editorial & verification refinement pass: `Ch 03`–`17` primary-source fixes, `10/10` SVG & `.mmd` updates, Python `13/13` + C11 `odabs`/overflow-interrupt-inhibit regression tests, and `tools/validate_vault.py` coverage updates.
- Verified `tools/validate_vault.py` (`16/16` checks `PASS`, `0` errors, `0` warnings across `397` notes and `148,567` prose words), Python (`13/13`), TypeScript (`4/4`), C11 tests, `reference/CHECKSUMS.sha256` (`1,060/1,060`), and `tools/docker/verify_virtualagc.sh`.

## 2026-12-08 — Repository Root Documentation, Licensing & Contributor Guide (`v1.0.1`–`v1.0.2`)

- Added root [README.md](../../README.md) with an upfront note framing the repository as an AI-assisted personal learning project, standalone Obsidian import instructions (import `book/` only; keep `reference/` and `tools/` outside Obsidian), repository layout, validator usage, modern code test commands, and Docker-isolated Virtual AGC verification.
- Added root [AGENTS.md](../../AGENTS.md) documenting vault conventions, licensing boundaries, and required verification steps for AI assistants and human contributors, replacing the initial drafting prompt file.
- Added root [CHANGELOG.md](../../CHANGELOG.md) summarizing repository releases and linking to this detailed vault administration log and [[VALIDATION]].
- Added root [LICENSE.md](../../LICENSE.md) applying the **MIT License** to all original project prose, diagrams, standalone modern educational code, and tooling, while documenting separate upstream licenses (`GPLv2+` for `reference/source/virtualagc/`, `CC BY 2.0` for `AGC-Block-II-LM2-Assembly-Jurvetson.jpg`, and `Public Domain` for Apollo flight software and NASA/NARA records).
- Updated [[Licenses and Attribution Index]] to cross-link [LICENSE.md](../../LICENSE.md) and reflect the MIT and CC BY 2.0 scope accurately.
