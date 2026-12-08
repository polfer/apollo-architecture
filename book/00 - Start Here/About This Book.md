---
title: About This Book
aliases:
  - Editorial Methodology
  - Project Overview
tags:
  - apollo
  - methodology
  - provenance
  - editorial
type: index
chapter: 0
section: 00 - Start Here
systems:
  - AGC
  - AGS
status: verified
---

# About This Book

**Navigation:** [[The Architecture of Apollo]] | [[Table of Contents]] | [[Reading Guide]] | [[Architecture at a Glance]]

*The Architecture of Apollo* was designed as a permanent, inspectable technical resource rather than a superficial historical summary. Every architectural explanation is traceable back to primary assembly listings, NASA technical reports, or explicitly labeled educational models.

## Epistemic Discipline

Historical computing literature frequently blends verified flight-code behavior with postwar recollections or modern abstractions. To prevent confusion, every note in this vault declares one of five epistemic statuses (defined in [[Terminology and Style Guide]]):

- `verified` — Directly confirmed in `Comanche055` ([[REF-AGC-001]]), `Luminary099` ([[REF-AGC-002]]), `FP6`/`FP8` ([[REF-AGC-004]]), NASA reports ([[REF-NASA-001]], [[REF-NASA-003]], [[REF-NASA-004]]), or MIT GSOPs ([[REF-AGC-005]], [[REF-AGC-006]]).
- `evidence-supported` — Sound engineering interpretation corroborated across multiple primary sources.
- `explanatory-model` — Modern Python, TypeScript, and C code examples (`42 - Modern Code Examples/`) built to teach concepts clearly without falsely claiming electrical or cycle-exact hardware equivalence.
- `unverified-account` — Anecdotes or memoirs lacking primary-record confirmation.
- `open-question` — Surviving archival gaps or transcription discrepancies (tracked in [[OPEN-QUESTIONS]]).

## Primary Archive & Split Workspace Architecture

To keep the Obsidian vault fast, searchable, and portable (`book/`), unmodified primary source collections and large NASA PDFs are stored outside the vault root in `reference/` and bridged via standard Markdown relative links:

- **Flight Software (`reference/source/agc/`, `reference/source/ags/`):** Unmodified copies of `Comanche055`, `Luminary099`, `FP6`, and `FP8` (see [[Apollo Flight Software Provenance and Attribution]]).
- **Virtual AGC Emulator & Cross-Assemblers (`reference/source/virtualagc/`):** Selected GPLv2+ source directories (`yaAGC`, `yaYUL`, `yaAGS`, `yaLEMAP`, `yaDSKY`, `yaDEDA`, `Tools/`) for reproducible headless builds (see [[Virtual AGC GPLv2 License Notice]]).
- **Verified Public-Domain Documents (`reference/documents/`):** Official NTRS and NARA PDFs verified individually for public redistribution rights (see [[Public Domain and NASA Media Policy]] and [[REF-NASA-002]]).
- **Cryptographic Integrity:** Every imported file is recorded in [PROVENANCE.json](../../reference/PROVENANCE.json) and verified against [CHECKSUMS.sha256](../../reference/CHECKSUMS.sha256).

## Originality & Attribution

All narrative prose, derivations, and custom diagrams in this project are newly authored. Commercial works such as O'Brien, Mindell, Eyles, and *Lunar Codex* are never reproduced; all historical code transcriptions and NASA/MIT reports are credited transparently in [[Licenses and Attribution Index]] and `92 - References/`.

See [[PROJECT]] and [[Canonical Registry]] for full governance details.
