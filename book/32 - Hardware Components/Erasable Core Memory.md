---
title: Erasable Core Memory
aliases:
  - AGC Erasable Memory
  - Ferrite Core RAM
tags:
  - apollo
  - agc
  - hardware
  - memory
  - core-memory
type: hardware
chapter: null
section: 32 - Hardware Components
systems:
  - AGC
status: verified
---

# Erasable Core Memory

**Navigation:** [[Hardware Map of Content]] | [[AGC Memory Map and Superbank Table]] | [[Bibliography Index]]

## Architecture & Capacity

The Block II AGC provided **`2,048` (`2K`, `4000₈`) 16-bit words** (`15` data bits + `1` odd parity bit) of non-volatile, coincident-current **ferrite core read-write memory** ("erasable memory"), packaged as two physical 1K stacks inside Tray A ([[REF-DOC-001]], [[REF-DOC-008]]).

- **Banking Organization**: Divided into **`8` banks (`E0`–`E7`) of `256` (`400₈`) words each**:
  - **Unswitched Erasable (`0000₈`–`1377₈`, `768` words)**: Banks `E0`, `E1`, `E2` are always directly addressable (`0000`–`0060` house central registers, interrupt save slots, editing registers, and hardware counters; `0061`–`1377` hold global OS/flag/Executive/Waitlist state) (verified in [ERASABLE_ASSIGNMENTS.agc](../../reference/source/agc/Luminary099/ERASABLE_ASSIGNMENTS.agc) and [agc_engine.c](../../reference/source/virtualagc/yaAGC/agc_engine.c) lines 707–718).
  - **Switched Erasable (`1400₈`–`1777₈`, `256`-word window)**: Displays whichever of banks `E0`–`E7` is selected by the 3-bit `EB` (`EBANK`, bits `9`–`11`) register ([[REF-AGC-003]]).

## Destructive Readout & Editing Hardware

- **Read-Restore Cycle (`11.7 µs` MCT)**: Reading a magnetic ferrite core flips its magnetic polarity (destructive readout), so every read cycle automatically writes the word back into the core during the second half of the `11.7 µs` Memory Cycle Time (`T7`–`T12`) ([[REF-DOC-001]]).
- **Why Reading Can Have Side Effects**: Because the restore pass writes through the central bus, reading one of the four **editing registers** (`0020₈` `CYR`, `0021₈` `SR`, `0022₈` `CYL`, `0023₈` `EDOP`) triggers hardware bit-shifting during restore even on a `CA` or `CCS` read (verified in `agc_engine.c` lines 846–870 and 2652)!
- **Non-Volatility Across Restarts**: Because magnetic core retains magnetization without power, erasable memory survived `GOJAM` hardware restarts, `BAILOUT` software restarts, and power-down standby (`STBY`), enabling [[Restart Protection and PHASE Tables|PHASE table]] checkpoint recovery ([[REF-NASA-001]], [[REF-DOC-008]]).

## Key Connections

- **Memory Map & Companion ROM:** [[Core Rope Fixed Memory]], [[AGC Memory Map and Superbank Table]], [[AGC Central Registers]]
- **Software & Fault Tolerance:** [[Core Set]], [[VAC Area]], [[Restart Protection and PHASE Tables]]
