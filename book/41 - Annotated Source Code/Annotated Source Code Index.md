---
title: Annotated Source Code Index
aliases:
  - Annotated Source Code
  - Annotated Source Index
tags:
  - apollo
  - agc
  - ags
  - annotated-source
  - index
type: index
chapter: null
section: 41 - Annotated Source Code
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

# Annotated Source Code Index

**Cross-Section Navigation:** [[Table of Contents]] | [[Original Source Code Index]] | [[Historical Documents Index]] | [[Transcription Notes and Discrepancies]]
**References:** [[REF-AGC-001]] | [[REF-AGC-002]] | [[REF-AGC-004]] | [[REF-LUM-001]] | [[REF-LUM-002]] | [[REF-LUM-003]] | [[REF-LUM-004]] | [[REF-LUM-005]] | [[REF-COM-001]]

This section provides two complementary reading experiences for the primary Apollo flight software archived under [reference/source/](../../reference/source/agc/virtualagc-Luminary099/MAIN.agc):
1. **Domain-by-Domain Annotated Studies (19 notes across 8 subsystems):** Verbatim assembly excerpts with full 15-field architectural metadata blocks, register/memory side-effect analyses, calling conventions, and cross-links to the chapters and knowledge graph.
2. **Line-Preserving Full Listings (9 complete files under `Full Listings/`):** Complete, 100%-verbatim Markdown editions preserving exact line numbers and original hardcopy page boundaries (`## Page N`) so every line of key `.agc` and `.aea` modules can be read inside Obsidian without leaving the vault.

## 1. Domain-by-Domain Annotated Studies

### Operating System: Executive (`Executive/`)
- [[Executive - Overview]] — Fixed-bank stubs vs. switched-bank `BANK 01` core, 7 Core Sets + 5 VAC areas, `DUMMYJOB` idle loop (`EXECUTIVE.agc`, pp. 1103–1116)
- [[Executive - Job Allocation]] — `FINDVAC`, `FINDVAC2`, `SPVAC`, `VAC1USE`–`VAC5USE` scanning, and `NOVAC2`/`CORFOUND` Core Set claiming
- [[Executive - NOVAC]] — Zero-VAC job creation via `FAKEPRET` (`ADRES MPAC -36D`), `NEWPRIO`, and `NEWLOC`
- [[Executive - Priority Handling]] — `CHANJOB` context swap, `PRIOCHNG`, `EJSCAN` priority scan, `JOBSLEEP`/`JOBWAKE`, and `CHANG1`/`CHANG2` preemption
- [[Executive - Resource Exhaustion]] — `OCT 1201` (VAC exhaustion in `FINDVAC2`) and `OCT 1202` (Core Set exhaustion in `NEXTCORE`) -> `BAILOUT1`

### Operating System: Waitlist (`Waitlist/`)
- [[Waitlist - Overview]] — 10 ms `TIME3` delta-queue architecture, 9-slot `LST1`/`LST2` tables, `T3RUPT`, `TASKOVER`, and `LONGCALL` (`WAITLIST.agc`, pp. 1117–1132)
- [[Waitlist - Task Registration and Timing]] — `WAITLIST`, `TWIDDLE`, `FIXDELAY`/`VARDELAY`, `WTLST5`/`WTLST2`/`WTLST4` sorted delta insertion, and `1203`/`1204` alarms

### Virtual Machine: Mathematical Interpreter (`Interpreter/`)
- [[Interpreter - Overview]] — `INTPRET`/`INTRSM` entry, dual-7-bit packed opcode pairs, `MPAC` 7-word accumulator, and `MODE` (`INTERPRETER.agc`, pp. 1002–1025)
- [[Interpreter - Dispatch and Stack]] — `DANZIG`/`NEWOPS`/`OPJUMP` dispatch, `DOSTORE`, `DIRADRES`/`INDEX`/`PUSHUP`, `PDDL`/`PDVL`/`PUSH`, and `EXIT`

### Fault Tolerance: Alarm Handling (`Alarm Handling/`)
- [[Alarm Handling - Overview]] — `FAILREG` 3-word fault buffer, `ALARM`/`VARALARM`/`PRIOLARM`, and `DSPTAB +11D` `PROG` lamp (`ALARM_AND_ABORT.agc`, pp. 1381–1385)
- [[Alarm Handling - BAILOUT and POODOO]] — `BAILOUT`/`BAILOUT1` -> `WHIMPER` -> `ENEMA` restart vs. `POODOO`/`GOPOODOO` phase cleanup and `SERVIDLE`

### Fault Tolerance: Restart Protection (`Restart Protection/`)
- [[Restart Protection - Overview]] — Six restart groups (`-PHASE1`..`-PHASE6`), `MR.KLEAN`/`V37KLEAN`, and hardware `GOJAM` (`4000`) -> `GOPROG` (`FRESH_START_AND_RESTART.agc`)
- [[Restart Protection - PHASE Tables and GOPROG]] — `PHASCHNG` Type A/B/C bitfields, `GOPROG` erasable validation (`ERESTORE`), `RESTARTS` dispatcher, and `RESTART_TABLES.agc`

### Lunar Landing: Powered Descent (`Powered Descent/`)
- [[Powered Descent - Overview]] — `P63LM` braking entry, `IGNALG`/`DDUMCALC` ignition solver, `BURNBABY`, and `P68` (`LANDJUNK`) (`THE_LUNAR_LANDING.agc`, pp. 785–792)
- [[Powered Descent - P63 to P66 Transitions]] — `WCHPHASE` sequence tables, `GUILDEN`/`STERN` R13 auto-modes monitor, `STARTP64`, `P65START`, `STARTP66`, `STARTP67`, and `RODCOMP`

### Lunar Landing: Guidance & Throttle (`Landing Guidance/`)
- [[Landing Guidance - Overview]] — `LUNLAND`, `TTFINCR`, `REDESIG`/`PITFALL` LPD redesignation, `RGVGCALC`, `CGCALC`, and `EXTLOGIC` (`LUNAR_LANDING_GUIDANCE_EQUATIONS.agc`)
- [[Landing Guidance - Target Polynomial and Throttle]] — `TTF/8CL` & Allan Klumpp's `ROOTPSRS` Newton root-finder, `QUADGUID` equation, `THROTTLE`, `DOPIF`, `FWCOMP`, and `FLATOUT`

### Abort Guidance System (`Abort Guidance/`)
- [[Abort Guidance - Overview]] — TRW `MARCO 4418` 18-bit 2's complement architecture, `ORG 0000`/`1000`/`4000` memory layout, and `FP6` vs. `FP8` (`FP8.aea`)
- [[Abort Guidance - FP8 Executive and Ascent]] — `TIMEA`/`EXEC`/`EXEC1`/`EXEC2` 40 ms & 2 s scheduling (`BRANCH` state machine) and `ORBIT INSERTION` / `Q5` / `STEER` equations

## 2. Line-Preserving Full Listings (`Full Listings/`)

| Listing Note | Underlying File | Lines | Scope |
| :--- | :--- | ---: | :--- |
| [[Listing - Luminary099 MAIN]] | [virtualagc-Luminary099/MAIN.agc](../../reference/source/agc/virtualagc-Luminary099/MAIN.agc) | 170 | Apollo 11 LM master build include manifest |
| [[Listing - Luminary099 EXECUTIVE]] | [EXECUTIVE.agc](../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) | 508 | Priority job scheduler, VAC & Core Set allocator |
| [[Listing - Luminary099 WAITLIST]] | [WAITLIST.agc](../../reference/source/agc/virtualagc-Luminary099/WAITLIST.agc) | 577 | Centisecond `TIME3` delta-queue & `LONGCALL` |
| [[Listing - Luminary099 ALARM_AND_ABORT]] | [ALARM_AND_ABORT.agc](../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc) | 256 | `ALARM`, `BAILOUT`, `POODOO`, `WHIMPER`, `CCSHOLE` |
| [[Listing - Luminary099 THE_LUNAR_LANDING]] | [THE_LUNAR_LANDING.agc](../../reference/source/agc/virtualagc-Luminary099/THE_LUNAR_LANDING.agc) | 341 | `P63LM` braking initialization & `P68` landing confirmation |
| [[Listing - Luminary099 PINBALL_GAME_BUTTONS_AND_LIGHTS]] | [PINBALL_GAME__BUTTONS_AND_LIGHTS.agc](../../reference/source/agc/virtualagc-Luminary099/PINBALL_GAME__BUTTONS_AND_LIGHTS.agc) | 3,812 | Complete DSKY keyboard/display monitor |
| [[Listing - Comanche055 MAIN]] | [virtualagc-Comanche055/MAIN.agc](../../reference/source/agc/virtualagc-Comanche055/MAIN.agc) | 172 | Apollo 11 CM master build include manifest |
| [[Listing - AGS FP8]] | [FP8.aea](../../reference/source/ags/FP8/FP8.aea) | 4,767 | Complete AGS Flight Program 8 (`yaLEMAP`, Apollo 13+) |
| [[Listing - AGS FP6]] | [FP6.aea](../../reference/source/ags/FP6/FP6.aea) | 4,761 | Complete AGS Flight Program 6 (`yaLEMAP`, Apollo 11) |
