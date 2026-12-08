---
title: Table of Contents
aliases:
  - TOC
  - Book Contents
tags:
  - apollo
  - index
  - table-of-contents
type: index
chapter: 0
section: 00 - Start Here
systems:
  - AGC
  - AGS
  - DSKY
  - DEDA
  - PGNCS
  - Ground
status: verified
---

# Table of Contents

**Frontmatter:** [[The Architecture of Apollo]] | [[Reading Guide]] | [[Architecture at a Glance]] | [[About This Book]]

This master index outlines all 15 Parts (20 linear chapters) and the accompanying Knowledge Graph, Source Code, Modern Examples, Laboratory Exercises, Research Notes, and Reference sections.

---

## Frontmatter (`00 - Start Here/`)

1. [[The Architecture of Apollo]] — Book landing page and entry point
2. [[Table of Contents]] — Master reading sequence
3. [[Reading Guide]] — Recommended reading tracks by background
4. [[Architecture at a Glance]] — System-wide AGC, AGS, and Ground architecture overview
5. [[About This Book]] — Methodology, epistemic levels, and primary archive provenance

---

## Part I: Historical and Engineering Context

- **[[Chapter 01 - Historical Context]] (`01 - Historical Context/`):** Early 1960s computing, mission requirements, MIT Instrumentation Laboratory, RTL integrated circuits, SWaP-C constraints, and Block I to Block II evolution.
- **[[Chapter 02 - Spacecraft Systems]] (`02 - Spacecraft Systems/`):** Apollo mission architecture, Command Module (`CM`) vs. Lunar Module (`LM`) environments, PGNCS sensor/engine interfaces, and Ground RTCC/MSFN integration.

## Part II: Hardware Architecture

- **[[Chapter 03 - Computer Hardware]] (`03 - Computer Hardware/`):** Block II chassis trays and wire-wrap, dual 3-input NOR flatpacks, 2.048 MHz clock and T1–T12 timing pulses, central registers, parity, ALU, I/O channels, interrupts, and electrical reliability.

## Part III: Memory and Arithmetic

- **[[Chapter 04 - Memory Architecture]] (`04 - Memory Architecture/`):** Coincident-current erasable ferrite core (`2,048` words), hand-woven core rope fixed memory (`36,864` words), 15-bit + parity word format, and `EB`/`FB`/`BB`/Superbank banking.
- **[[Chapter 06 - Arithmetic and Mathematics]] (`06 - Arithmetic and Mathematics/`):** 1's complement arithmetic (`+0`/`-0`, end-around carry), overflow detection, fixed-point binary-point scaling, double/triple precision, vector/matrix ops, and numerical error.

## Part IV: Instruction Set and Programming

- **[[Chapter 05 - Instruction Set]] (`05 - Instruction Set/`):** 3-bit opcode + `EXTEND` encoding, quarter-code instructions, `INDEX`, `TC`/`TCF`/`CCS`/`BZF`/`BZMF`, `EDRUPT`/`RESUME`/`INHINT`/`RELINT`, bank switching, and YUL assembler directives.

## Part V: Software Architecture and Operating System

- **[[Chapter 07 - Software Architecture]] (`07 - Software Architecture/`):** Programs, Routines, Jobs, and Tasks taxonomy; the Mathematical Interpreter VM and pushdown stack; native vs. interpretive tradeoffs.
- **[[Chapter 08 - Operating System]] (`08 - Operating System/`):** Priority `Executive` (`NOVAC`/`FINDVAC`/`JOBS`), Core Sets and VAC areas, `Waitlist` delta-queue timer tasks, program dispatch, and comparison with modern RTOSes.
- **[[Chapter 09 - Concurrency and Interrupts]] (`09 - Concurrency and Interrupts/`):** Hardware `RUPT` priority, `T1`–`T6` timers and counter increments, critical sections (`INHINT`/`RELINT`/`RESUME`), and cooperative vs. preemptive concurrency.
- **[[Chapter 10 - Fault Tolerance]] (`10 - Fault Tolerance/`):** Hardware parity and fail-detect watchdogs, software `BAILOUT` and alarm codes, `PHASE` restart groups, and overload degradation.

## Part VI: Human-Computer Interaction

- **[[Chapter 11 - Human Computer Interface]] (`11 - Human Computer Interface/`):** DSKY physical hardware and electroluminescent displays, Verbs/Nouns/Programs, `KEY REL`/`OPR ERR`/`COMP ACTY`, `PINBALL GAME BUTTONS AND LIGHTS`, and crew workflows.

## Part VII: Navigation, Guidance, and Control

- **[[Chapter 12 - Navigation and Guidance]] (`12 - Navigation and Guidance/`):** IMU gimbals and `REFSMMAT`, coordinate frames and state vectors, coasting integration, Battin recursive Kalman filter, and Lambert/conic targeting.
- **[[Chapter 13 - Flight Control]] (`13 - Flight Control/`):** Digital Autopilot (DAP), RCS phase-plane attitude control and jet selection, DPS/SPS thrust-vector control, and bending-mode stability.

## Part VIII: Apollo 11 Lunar Landing

- **[[Chapter 14 - Landing on the Moon]] (`14 - Landing on the Moon/`):** Powered Descent Initiation (`PDI`), Landing Radar updates, `P63` braking, `P64` approach and LPD, `P65` auto terminal vs. `P66` semiautomatic ROD on Apollo 11, and touchdown shutdown.

## Part IX: The 1201 and 1202 Alarms

- **[[Chapter 15 - The Apollo 11 Computer Alarms]] (`15 - The Apollo 11 Computer Alarms/`):** Rendezvous radar `CDU` 800 Hz cycle stealing (~15% CPU), `1201` (VAC) vs. `1202` (Core Set) exhaustion, `BAILOUT` restart preservation, ground decisions (Bales/Garman), and modern backpressure comparisons.

## Part X: Lunar Ascent and Rendezvous

- **[[Chapter 16 - Ascent and Rendezvous]] (`16 - Ascent and Rendezvous/`):** `P12` lunar ascent, `P20`–`P35` CSI/CDH/TPI rendezvous sequence, docking, `Comanche055` CM coordination, TEI, and atmospheric reentry guidance.

## Part XI: Abort Guidance System

- **[[Chapter 17 - The Abort Guidance System]] (`17 - The Abort Guidance System/`):** Independent backup rationale, TRW and Judith Love Cohen's documented contributions, `MARCO 4418` AEA (18-bit 2's complement), ASA, DEDA, `FP6`/`FP8` software, AGC vs. AGS comparison, and Apollo 13 PC+2 burn.

## Part XII: The Engineers (Knowledge Graph Integration)

- **[[People Map of Content|People]] (`30 - People/`):** Substantive biographical and technical attribution notes (Hamilton, Cohen, Draper, Hall, Laning, Battin, Hoag, Eyles, Klumpp, Blair-Smith, Garman, Bales, Copps, Alonso, Tindall, Armstrong/Aldrin/Collins).

## Part XIII: Software Engineering Practices

- **[[Chapter 18 - Software Engineering]] (`18 - Software Engineering/`):** GSOP requirements, YUL assembly and desk checks, configuration management, digital/hybrid/HITL verification, core rope weaving, and factory release freeze.

## Part XIV: Running Apollo Today

- **[[Chapter 19 - Emulation and Reconstruction]] (`19 - Emulation and Reconstruction/`):** Building Virtual AGC (`yaYUL`, `yaAGC`, `yaLEMAP`, `yaAGS`, `yaDSKY`), assembling `Comanche055`/`Luminary099`/`FP8`, inspecting registers/memory, and reproducing scheduler overload.

## Part XV: Lessons for Modern Engineers

- **[[Chapter 20 - Lessons for Modern Engineers]] (`20 - Lessons for Modern Engineers/`):** Synthesis across SWaP-C reliability, simplicity, co-design, determinism, static allocation, fault containment, heterogeneous redundancy, graceful degradation, and human-in-the-loop observability.

---

## Knowledge Graph, Code, Labs, & Reference Sections

| Folder | Entry Point / Role |
| :--- | :--- |
| `30 - People/` – `36 - Technical Reference/` | [[People Map of Content]] · [[Missions Map of Content]] · [[Hardware Map of Content]] · [[Software Map of Content]] · [[AGC Instruction Set Reference]] · [[Apollo Computing Glossary]] · [[AGC Memory Map and Superbank Table]] |
| `40 - Original Source Code/` | [[Original Source Code Index]] — Searchable Markdown source indexes bridging to `reference/source/` |
| `41 - Annotated Source Code/` | [[Annotated Source Code Index]] — Line-by-line annotated editions across 8 domains + `Full Listings/` |
| `42 - Modern Code Examples/` | [[Modern Code Examples Index]] — Runnable & tested Python 3.9+, TypeScript (Node v24 / `tsc`), and C11 models |
| `43 - Laboratory Exercises/` | [[Laboratory Exercises Index]] — 14 progressive hands-on labs from 1's complement arithmetic to reproducing `1202` |
| `44 - Historical Documents/` | [[Historical Documents Index]] — Study guides bridging to `reference/documents/` |
| `90 - Images/` & `91 - Diagrams/` | [[ASSET-MANIFEST]] — Verified NASA/MIT public-domain imagery and high-contrast vector diagrams |
| `92 - References/` & `93 - Bibliography/` | [[Bibliography Index]] — Dedicated `REF-*` citation records (`86` notes) and structured bibliographies |
| `94 - Research Notes/` | [[Canonical Registry]], [[Terminology and Style Guide]], [[Transcription Notes and Discrepancies]], [[Verification Log]] |
| `95 - Licenses and Attribution/` | [[Licenses and Attribution Index]] and legal/provenance notices |
| `99 - Project Administration/` | [[PROJECT]], [[PLAN]], [[PROGRESS]], [[SOURCE-MANIFEST]], [[VALIDATION]], [[CHANGELOG]] |
