---
title: PLAN
aliases:
  - Execution Plan
  - Milestone Plan
tags:
  - apollo
  - admin
  - plan
type: admin
chapter: null
section: 99 - Project Administration
systems: []
status: verified
---

# PLAN: Disjoint-File Milestone Roadmap

Execution follows a deterministic DAG (`M1 -> M2 -> {M3, M4, M5, M6, M7, M8} -> M9`) governed by [[Canonical Registry]].

| Milestone | Scope | Status |
| :--- | :--- | :--- |
| **M1: Foundation, Sources & Vault Bootstrap** | Primary source acquisition (`Comanche055`, `Luminary099`, `FP6`/`FP8`, `virtualagc`, PD NASA/NARA PDFs), `PROVENANCE.json`, `CHECKSUMS.sha256`, `.obsidian/`, `00 - Start Here/`, `Canonical Registry.md`, `Terminology and Style Guide.md`, `95 - Licenses/`, `REF-AGC-*`/`REF-NASA-*`, and initial `99 - Project Administration/` files. | Complete |
| **M1b: Automated Tooling (Validator & Docker)** | `tools/validate_vault.py` (16 checks) and `tools/docker/{virtualagc.Dockerfile,verify_virtualagc.sh}`. | Complete |
| **M2: Visual Assets & Diagrams** | Verified PD NASA/MIT imagery (`90 - Images/`), high-contrast original SVG/PNG/Mermaid sources (`91 - Diagrams/`), `ASSET-MANIFEST.md`, `REF-IMG-*`, and M2 registry entries. | Complete |
| **M3: Chapters 01–07** | Parts I–IV + Part V start (`01`–`07`), Mermaid diagrams, citations (`REF-{HIST,HW,MEM,ISA,ARCH}-*`). | Complete |
| **M4: Chapters 08–13** | OS, Concurrency, Fault Tolerance, DSKY HCI, Nav/Guidance, Flight Control (`08`–`13`, `REF-{OS,HCI,GNC}-*`). | Complete |
| **M5: Chapters 14–20** | Lunar Landing, 1201/1202 Alarms, Ascent/Rendezvous, AGS, Software Eng, Emulation, Modern Lessons (`14`–`20`, `REF-{A11,AGS,SWENG,EMU}-*`). | Complete |
| **M6: Knowledge Graph & Bibliography** | `30 - People/` through `36 - Technical Reference/` (including all 40 Block II instruction notes + AGS ISA) and `93 - Bibliography/` (`REF-{BIO,DOC,WEB}-*`). | Complete |
| **M7: Source Indexes, Annotated Code & Docs** | `40 - Original Source Code/`, `41 - Annotated Source Code/` (8 domains + `Full Listings/`), `44 - Historical Documents/`, `Transcription Notes and Discrepancies.md` (`REF-{SRC,LUM,COM}-*`). | Complete |
| **M8: Modern Code Examples & Labs** | Python 3.9+, TypeScript (Node v24 / `tsc`), C11 examples + unit tests (`42`), and all 14 progressive labs (`43`, `REF-MOD-*`). | Complete |
| **M9: Integration, Cross-Linking & Full QA** | Finalize [[Table of Contents]], reconcile links/orphans, run `validate_vault.py`, Python/TS/C tests, and Docker Virtual AGC verification; record results in [[Verification Log]] and [[VALIDATION]]. | Complete |

See [[PROGRESS]] and [[DECISIONS]].
