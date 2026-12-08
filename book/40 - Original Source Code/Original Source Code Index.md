---
title: Original Source Code Index
aliases:
  - Original Source Code
  - Source Code Index
tags:
  - apollo
  - agc
  - ags
  - source-index
  - index
type: source-index
chapter: null
section: 40 - Original Source Code
systems:
  - AGC
  - AGS
  - DSKY
  - DEDA
  - PGNCS
  - Apollo-CM
  - Apollo-LM
status: verified
---

# Original Source Code Index

**Cross-Section Navigation:** [[Table of Contents]] | [[Annotated Source Code Index]] | [[Historical Documents Index]] | [[Transcription Notes and Discrepancies]]
**References:** [[REF-AGC-001]] | [[REF-AGC-002]] | [[REF-AGC-003]] | [[REF-AGC-004]] | [[REF-SRC-001]] | [[REF-SRC-002]]

The `40 - Original Source Code/` section provides complete, searchable Markdown indexes and provenance records linking directly to the **unmodified historical source files and emulator tools** archived under `reference/source/`. Because Obsidian does not natively treat `.agc`, `.aea`, `.c`, or `.binsource` files as Markdown reading notes, these indexes bridge the vault knowledge graph to the raw archive, while [[Annotated Source Code Index]] provides line-annotated studies and line-preserving full listings.

## 1. Source Collection Indexes

| Collection | Index Note | Raw Archive Entry | Scope |
| :--- | :--- | :--- | :--- |
| **Apollo 11 CM (`Comanche 055`)** | [[Comanche055 Source Index]] | [virtualagc-Comanche055/MAIN.agc](../../reference/source/agc/virtualagc-Comanche055/MAIN.agc) & [Comanche055/MAIN.agc](../../reference/source/agc/Comanche055/MAIN.agc) | 84 `.agc` modules + `MAIN.agc` (Colossus 2A) |
| **Apollo 11 LM (`Luminary 099`)** | [[Luminary099 Source Index]] | [virtualagc-Luminary099/MAIN.agc](../../reference/source/agc/virtualagc-Luminary099/MAIN.agc) & [Luminary099/MAIN.agc](../../reference/source/agc/Luminary099/MAIN.agc) | 89 `.agc` modules + `MAIN.agc` (Luminary 1A) |
| **Abort Guidance System (`FP6` & `FP8`)** | [[AGS Source Index]] | [FP6.aea](../../reference/source/ags/FP6/FP6.aea) & [FP8.aea](../../reference/source/ags/FP8/FP8.aea) | TRW MARCO 4418 LEMAP programs (Apollo 11 & 13+) |
| **Virtual AGC Emulator & Assemblers** | [[Virtual AGC Source Index]] | [virtualagc/COPYING](../../reference/source/virtualagc/COPYING) | `yaAGC`, `yaYUL`, `yaAGS`, `yaLEMAP`, `yaDSKY`, `yaDEDA` |
| **Provenance & Checksums** | [[Source Provenance Summary]] | [PROVENANCE.json](../../reference/PROVENANCE.json) & [CHECKSUMS.sha256](../../reference/CHECKSUMS.sha256) | 1,060 SHA-256 verified files & transcription history |

## 2. Quick Jump to Key Annotated Subsystems

- **Operating System & Scheduler:** [[Executive - Overview]], [[Waitlist - Overview]]
- **Virtual Machine & Fault Recovery:** [[Interpreter - Overview]], [[Alarm Handling - Overview]], [[Restart Protection - Overview]]
- **Lunar Landing & AGS:** [[Powered Descent - Overview]], [[Landing Guidance - Overview]], [[Abort Guidance - Overview]]
