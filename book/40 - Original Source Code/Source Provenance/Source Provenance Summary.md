---
title: Source Provenance Summary
aliases:
  - Provenance Summary
  - Archive Provenance
tags:
  - apollo
  - provenance
  - checksums
  - licensing
type: source-index
chapter: null
section: 40 - Original Source Code
systems:
  - AGC
  - AGS
  - DSKY
  - DEDA
status: verified
---

# Source Provenance Summary

**Navigation:** [[Original Source Code Index]] | [[Comanche055 Source Index]] | [[Luminary099 Source Index]] | [[AGS Source Index]] | [[Virtual AGC Source Index]]
**Related Admin & Discrepancy Notes:** [[Transcription Notes and Discrepancies]] | [[SOURCE-MANIFEST]] | [[Apollo Flight Software Provenance and Attribution]] | [[Virtual AGC GPLv2 License Notice]]
**References:** [[REF-SRC-001]] | [[REF-SRC-002]] | [[REF-AGC-001]] | [[REF-AGC-002]] | [[REF-AGC-003]] | [[REF-AGC-004]]

All primary sources outside the Obsidian vault are stored unmodified under `reference/`, indexed by [PROVENANCE.json](../../../reference/PROVENANCE.json) and verified against [CHECKSUMS.sha256](../../../reference/CHECKSUMS.sha256) (**1,060** SHA-256 checksummed files).

## 1. Imported Collection Provenance Matrix

| Collection ID | Representative Local Link | Upstream Commit / Revision | Files | License |
| :--- | :--- | :--- | ---: | :--- |
| `Comanche055` | [source/agc/Comanche055](../../../reference/source/agc/Comanche055/MAIN.agc) | `e7576d50f7c279a707cfaa71be2020592dbf43a8` | 86 | Public Domain (Public Domain Mark 1.0 / MIT Instrumentation Laboratory / NASA) |
| `Luminary099` | [source/agc/Luminary099](../../../reference/source/agc/Luminary099/MAIN.agc) | `e7576d50f7c279a707cfaa71be2020592dbf43a8` | 91 | Public Domain (Public Domain Mark 1.0 / MIT Instrumentation Laboratory / NASA) |
| `virtualagc-Comanche055` | [source/agc/virtualagc-Comanche055](../../../reference/source/agc/virtualagc-Comanche055/MAIN.agc) | `52654f19a5f13bf12a98fd840fd82508b5630d76` | 90 | Public Domain (MIT Instrumentation Laboratory / NASA; Virtual AGC transcription) |
| `virtualagc-Luminary099` | [source/agc/virtualagc-Luminary099](../../../reference/source/agc/virtualagc-Luminary099/MAIN.agc) | `52654f19a5f13bf12a98fd840fd82508b5630d76` | 99 | Public Domain (MIT Instrumentation Laboratory / NASA; Virtual AGC transcription) |
| `ags` | [source/ags](../../../reference/source/ags/FP8/FP8.aea) | `52654f19a5f13bf12a98fd840fd82508b5630d76` | 10 | Public Domain (TRW / NASA Abort Guidance System Flight Programs 6 and 8; Virtual AGC transcription) |
| `virtualagc` | [source/virtualagc](../../../reference/source/virtualagc/COPYING) | `52654f19a5f13bf12a98fd840fd82508b5630d76` | 677 | GPLv2+ (GNU General Public License v2 or later; see COPYING and LICENSE.txt) |
| `documents` | [documents](../../../reference/documents/MSC-00171_Apollo_11_Mission_Report.pdf) | `NTRS/NARA archival snapshots as of 2026-12-08` | 6 | Public Domain / U.S. Government Use Permitted (NTRS GOV_PUBLIC_USE_PERMITTED / PUBLIC_USE_PERMITTED; NARA RG 255) |

## 2. Transcription & Verification Pipeline

1. **Hardcopy Digitization (MIT Museum & Peticolas/Pultorak):** MIT Museum hardcopy listings of `Comanche 055` and `Luminary 099` were photographed by Paul Fjeld with arrangement by Deborah Douglas; TRW AGS `FP6` and `FP8` listings were preserved by Davis Peticolas and scanned by John Pultorak ([[REF-SRC-001]], [[REF-SRC-002]]).
2. **OCR / Manual Entry & Cross-Assembly:** Listings were transcribed into `yaYUL` (`.agc`) and `yaLEMAP` (`.aea`) syntax, then assembled and checked word-for-word against octal core-rope `.binsource` dumps (`AP11ROPE.binsource`, `Comanche055.binsource`, `FP6.binsource`, `FP8.binsource`).
3. **Comment Proofing (`ProoferComments`) & Cross-Version Diffs:** Beginning in late 2016–2017, Virtual AGC contributors proofed assembly comments using `octopus/ProoferComments` and multi-version Luminary/Colossus diffs. Because `chrislgarry/Apollo-11` froze a 2016 snapshot prior to those proofing passes, both snapshots are archived side-by-side and reconciled in [[Transcription Notes and Discrepancies]].
4. **Checksum Integrity:** Every file under `reference/` is SHA-256 verified (`1,060 / 1,060 OK` in [[VALIDATION]]).
