---
title: Licenses and Attribution Index
aliases:
  - Licenses Index
  - Attribution Index
tags:
  - apollo
  - license
  - attribution
  - provenance
type: license
chapter: null
section: 95 - Licenses and Attribution
systems:
  - AGC
  - AGS
  - DSKY
  - DEDA
status: verified
---

# Licenses and Attribution Index

*The Architecture of Apollo* integrates newly authored technical prose and diagrams with primary historical source code, NASA engineering reports, and modern open-source emulation software. Each component carries distinct legal and archival provenance rules.

## Governance Documents

- [[Public Domain and NASA Media Policy]] — Rules governing U.S. Government works, NASA Technical Reports Server (NTRS) determinations, contractor documents, and third-party copyright exclusions.
- [[Virtual AGC GPLv2 License Notice]] — GNU General Public License v2+ terms applying to `yaAGC`, `yaYUL`, `yaAGS`, `yaLEMAP`, `yaDSKY`, and `yaDEDA` in `reference/source/virtualagc/`.
- [[Apollo Flight Software Provenance and Attribution]] — Archival history, MIT Museum digitization credits, Virtual AGC transcription history, and known edition discrepancies for `Comanche055`, `Luminary099`, `FP6`, and `FP8`.

## Summary Matrix

| Collection | Local Location | License / Status | Primary Reference |
| :--- | :--- | :--- | :--- |
| Original Book Prose, Original Diagrams, Modern Code Examples & Tooling | `book/` (excl. `90 - Images/`), `tools/` | MIT License ([LICENSE.md](../../LICENSE.md)) | [[About This Book]] |
| Historical Photographs & Drawings (`90 - Images/`) | `book/90 - Images/` | 19 Public Domain (NASA) + 1 CC BY 2.0 (`AGC-Block-II-LM2-Assembly-Jurvetson.jpg`, Steve Jurvetson) | [[ASSET-MANIFEST]], [[REF-IMG-001]] |
| `Comanche055` & `Luminary099` | `reference/source/agc/` | Public Domain (Public Domain Mark 1.0) | [[REF-AGC-001]], [[REF-AGC-002]] |
| `FP6` & `FP8` AGS Listings | `reference/source/ags/` | Public Domain | [[REF-AGC-004]] |
| Virtual AGC Tools (`yaAGC`, `yaYUL`, `yaAGS`, `yaLEMAP`) | `reference/source/virtualagc/` | GPLv2+ ([COPYING](../../reference/source/virtualagc/COPYING)) | [[REF-AGC-003]] |
| NASA NTRS & NARA Historical PDFs | `reference/documents/` | Public Domain / U.S. Gov Use Permitted | [[REF-NASA-001]], [[REF-NASA-002]], [[REF-NASA-003]], [[REF-NASA-004]], [[REF-AGC-005]], [[REF-AGC-006]] |
| Restricted / Unverified Contractor Manuals | External URL only | External citation only | [[REF-AGC-007]], [[REF-NASA-005]] |

See also [LICENSE.md](../../LICENSE.md), [[SOURCE-MANIFEST]], [PROVENANCE.json](../../reference/PROVENANCE.json), and [CHECKSUMS.sha256](../../reference/CHECKSUMS.sha256).
