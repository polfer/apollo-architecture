---
title: Reading Guide
aliases:
  - How to Read This Book
  - Reader Tracks
tags:
  - apollo
  - guide
  - navigation
type: index
chapter: 0
section: 00 - Start Here
systems:
  - AGC
  - AGS
  - DSKY
  - DEDA
  - PGNCS
status: verified
---

# Reading Guide

**Navigation:** [[The Architecture of Apollo]] | [[Table of Contents]] | [[Architecture at a Glance]] | [[About This Book]]

*The Architecture of Apollo* is structured simultaneously as a **linear technical book** (`01`–`20`) and a **cross-linked reference vault** (`30`–`44`). Depending on your engineering background and goals, choose one of the reading tracks below.

## Track 1: Linear End-to-End Architecture (Recommended First Pass)

Read sequentially from **Chapter 01** through **Chapter 20** using the `Prev` / `Next` navigation header at the top and bottom of every note. Start with [[Architecture at a Glance]] to build a mental map of the whole system before diving into gates, registers, and flight routines.

## Track 2: Embedded Systems, OS, & Concurrency Engineers

Focus on how a 2.048 MHz machine with 2,048 words of RAM survived hard real-time spacecraft control and runtime overload:
1. [[Architecture at a Glance]] (system boundaries and timing budgets)
2. **Chapter 03–04**: Hardware timing pulses, memory banking, and core rope storage
3. **Chapter 07–10**: Mathematical Interpreter VM, `Executive`, `Waitlist`, `RUPT` interrupts, `PHASE` restart groups, and `BAILOUT`
4. **Chapter 15**: The Apollo 11 `1201`/`1202` overload case study
5. **Labs 06–09 & 13** in `43 - Laboratory Exercises/` + Python/TypeScript scheduler models in `42 - Modern Code Examples/`

## Track 3: Computer Architecture & ISA Specialists

Explore the Block II 15-bit 1's complement ISA alongside TRW's 18-bit 2's complement `MARCO 4418`:
1. **Chapter 03–06**: RTL NOR flatpacks, 1's complement ALU, `EB`/`FB`/`BB`/Superbank banking, and `EXTEND`/`INDEX` encoding
2. **Section `34 - Instructions and Opcodes/`**: Standalone reference for all 40 Block II instructions/pseudo-ops and the AGS ISA
3. **Chapter 17**: Architectural comparison between AGC and AGS (`[[REF-NASA-003]]`, `[[REF-AGC-004]]`)
4. **C11 CPU Model & Labs 01–05** (`agc_cpu.c`, `yaYUL`, `yaLEMAP`)

## Track 4: Navigation, Guidance, Control & Mission History

Trace spacecraft physics into fixed-point assembly code and mission transcripts:
1. **Chapter 02 & 11**: Spacecraft interfaces and DSKY human-machine interaction
2. **Chapter 12–14 & 16**: Coordinate frames, Battin's recursive Kalman filter, DAP phase-plane control, `P63`–`P66` landing, `P12` ascent, and `P20` rendezvous
3. **Chapter 17 & `30 - People/`**: Apollo 13 AGS burn and the engineers behind PGNCS and AGS

## How Epistemic Status Tags Work

Every note displays a `status` property in its YAML header so you can tell at a glance whether a statement rests on surviving source code/mission reports (`verified`), multi-source inference (`evidence-supported`), modern pedagogical code (`explanatory-model`), uncorroborated memoir (`unverified-account`), or a surviving historical gap (`open-question`). See [[Terminology and Style Guide]] for full definitions.
