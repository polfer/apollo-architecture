---
title: "REF-IMG-021 - Original High-Contrast Architectural Diagrams Suite"
aliases:
  - REF-IMG-021
  - Original Diagrams Suite
tags:
  - apollo
  - reference
  - diagram
  - svg
  - mermaid
type: reference
chapter: null
section: 92 - References
systems:
  - AGC
  - AGS
  - DSKY
  - DEDA
  - IMU
  - PGNCS
  - Apollo-LM
status: verified
---

# REF-IMG-021: Original High-Contrast Architectural Diagrams Suite

- **Title:** *The Architecture of Apollo* Original High-Contrast Explanatory SVG and Mermaid Diagram Suite
- **Author / Organization:** Freshly authored for *The Architecture of Apollo* (grounded in primary Apollo 11 flight code and NASA/MIT documentation)
- **Publication Date:** 2026-12-08
- **Document Identifier:** `book/91 - Diagrams/` (10 SVG diagrams + 3 editable `.mmd` Mermaid sources)
- **Original URL:** Local original artwork derived from `Luminary099`, `Comanche055`, `FP8`, `MSC-00171`, `yaAGC`, and `yaAGS`
- **Archival URL:** See [[REF-AGC-001]], [[REF-AGC-002]], [[REF-AGC-003]], [[REF-AGC-004]], and [[REF-NASA-001]]
- **Retrieval Date:** 2026-12-08
- **Relevant Pages:** 13 original vector/Mermaid diagram files under `book/91 - Diagrams/`:
  - [AGC-Instruction-Encoding-and-Quarter-Codes.svg](../91%20-%20Diagrams/AGC-Instruction-Encoding-and-Quarter-Codes.svg) (14,207 bytes, SHA-256 `a3fdc1ea434166c4...`)
  - [AGC-vs-AGS-Architecture-Comparison.svg](../91%20-%20Diagrams/AGC-vs-AGS-Architecture-Comparison.svg) (14,841 bytes, SHA-256 `cf3b492459054527...`)
  - [Apollo-11-1202-Alarm-Cycle-Stealing-Timeline.svg](../91%20-%20Diagrams/Apollo-11-1202-Alarm-Cycle-Stealing-Timeline.svg) (12,190 bytes, SHA-256 `b9d7b2b6ad6f0977...`)
  - [Apollo-11-Powered-Descent-Profile-P63-P66.svg](../91%20-%20Diagrams/Apollo-11-Powered-Descent-Profile-P63-P66.svg) (12,416 bytes, SHA-256 `1f3042b7dc38c29f...`)
  - [Block-II-AGC-15bit-Word-and-Memory-Banking.svg](../91%20-%20Diagrams/Block-II-AGC-15bit-Word-and-Memory-Banking.svg) (19,518 bytes, SHA-256 `de86fb22c88b25fc...`)
  - [Block-II-AGC-Central-Registers-and-Bus.svg](../91%20-%20Diagrams/Block-II-AGC-Central-Registers-and-Bus.svg) (17,112 bytes, SHA-256 `464c6efd097b9c47...`)
  - [Core-Rope-Sense-Line-Principle.svg](../91%20-%20Diagrams/Core-Rope-Sense-Line-Principle.svg) (11,957 bytes, SHA-256 `9120226711c23d1e...`)
  - [DSKY-Front-Panel-Annotated.svg](../91%20-%20Diagrams/DSKY-Front-Panel-Annotated.svg) (20,993 bytes, SHA-256 `b4b14f3442beaff4...`)
  - [Executive-Waitlist-Interrupt-Flow.mmd](../91%20-%20Diagrams/Executive-Waitlist-Interrupt-Flow.mmd) (695 bytes, SHA-256 `dfd17d17d627ecf9...`)
  - [LM-Coordinate-Frames-and-IMU-Gimbals.svg](../91%20-%20Diagrams/LM-Coordinate-Frames-and-IMU-Gimbals.svg) (8,952 bytes, SHA-256 `88a34ad0dc70f164...`)
  - [PGNCS-and-AGS-Redundancy-Architecture.mmd](../91%20-%20Diagrams/PGNCS-and-AGS-Redundancy-Architecture.mmd) (721 bytes, SHA-256 `cac77a6a2160b9ff...`)
  - [RCS-Phase-Plane-Deadband-Control.svg](../91%20-%20Diagrams/RCS-Phase-Plane-Deadband-Control.svg) (9,762 bytes, SHA-256 `209a3d917b521f95...`)
  - [Restart-Group-PHASE-Recovery.mmd](../91%20-%20Diagrams/Restart-Group-PHASE-Recovery.mmd) (667 bytes, SHA-256 `ababd271ef8e1beb...`)
- **Local Location:** [91 - Diagrams](../91%20-%20Diagrams/Block-II-AGC-15bit-Word-and-Memory-Banking.svg)
- **Copyright / License Status:** Original educational artwork created for this vault; free of proprietary commercial book illustrations.
- **Reliability / Provenance Notes:** Every bit-field, opcode, quarter-code, Core Set (7 dynamic / 8 total), VAC (5 areas), and alarm code (`1201` = NO VAC AREAS, `1202` = NO CORE SETS AVAILABLE) was cross-verified directly against `Luminary099/EXECUTIVE.agc`, `Luminary099/ERASABLE_ASSIGNMENTS.agc`, `yaAGC/agc_disassembler.c`, and `yaAGS/aea_engine.h`. All SVGs use explicit `#F8FAFC` light cards for crisp rendering across Obsidian light and dark themes and pass `xml.etree.ElementTree` XML validation.
