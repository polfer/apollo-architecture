---
title: Core Rope Fixed Memory
aliases:
  - Core Rope Memory
  - Fixed Memory
  - AGC ROM
tags:
  - apollo
  - agc
  - hardware
  - memory
  - core-rope
type: hardware
chapter: null
section: 32 - Hardware Components
systems:
  - AGC
status: verified
---

# Core Rope Fixed Memory

**Navigation:** [[Hardware Map of Content]] | [[AGC Memory Map and Superbank Table]] | [[Bibliography Index]]

![[AGC-Core-Rope-Memory-NASA.jpg|650]]

**Figure 32.5:** Physical Block II AGC core rope fixed-memory module showing high-density magnetic cores and hand-woven sense wiring. *Provenance:* NASA/MIT Instrumentation Laboratory public-domain photograph, see [[REF-IMG-005]].

## Architecture & Capacity

The Block II AGC stored all flight programs and immutable mathematical constants in **`36,864` (`36K`, `110000₈`) 16-bit words** (`15` data bits + `1` odd parity bit) of non-volatile **core rope read-only memory** ("fixed memory"), packaged in **six removable rope modules** (`B1`–`B6`, each holding `6` banks of `1,024` words = `6,144` words) inside Tray B ([[REF-DOC-001]], [[REF-DOC-008]]).

- **Banking Organization (`36` banks of `1,024` words, `00`–`43₈`)**:
  - **Fixed-Fixed (`4000₈`–`7777₈`, `2,048` words)**: Always maps Banks `02` and `03` directly into the lower 12-bit address space (`4000`–`5777` = Bank `02`, `6000`–`7777` = Bank `03`) (verified in [agc_engine.c](../../reference/source/virtualagc/yaAGC/agc_engine.c) lines 726–730).
  - **Fixed-Switchable (`2000₈`–`3777₈`, `1,024`-word window)**: Selects Banks `00`–`37₈` via the 5-bit `FB` (`FBANK`, bits `11`–`15`) register, extended to **Superbanks `40₈`–`43₈`** (Banks `32`–`35` decimal) when `FB` is in `30₈`–`37₈` and I/O `Channel 7` (`SUPERBNK`) bit `7` (`0100₈`) is set (see [[Superbank]] and [[AGC Memory Map and Superbank Table]]) ([[REF-AGC-003]]).

![[Core-Rope-Sense-Line-Principle.svg|650]]

**Figure 32.6:** Core rope encoding principle: each ferrite core acts as an addressed transformer; passing a sense wire *through* a core encodes `1`, while bypassing *outside* the core encodes `0`. *Provenance:* Original technical diagram grounded in MIT/IL core-rope documentation, see [[REF-IMG-021]].

## Physical Encoding & Manufacturing Implications

Unlike standard core RAM (one core per bit), **core rope** achieved massive density (~`72,000` bits/in³) by storing up to `192` bits (multiple words) per ferrite transformer core:
- **Sense-Wire Weaving**: When an address decoder drove a single core's inhibit/reset line to switch magnetic flux, a voltage pulse (`1`) appeared only on the bit sense wires threaded **through** that core's aperture, while wires routed **around** the outside read `0` ([[REF-DOC-008]], [[REF-NASA-002]]).
- **Software Freeze & Immutable Code**: Manufactured by skilled textile/assembly operators at Raytheon using semi-automated loom fixtures guided by `YUL` assembly punch cards, each core rope module took weeks to weave and encapsulate in epoxy. Consequently, flight software (`Comanche 055`, `Luminary 099`) had to be frozen months before launch, and bugs could only be patched via small erasable-memory workarounds (`P27`/uplink) rather than reflashing ROM ([[REF-DOC-008]]).

## Key Connections

- **Memory & Banking:** [[Erasable Core Memory]], [[AGC Memory Map and Superbank Table]], [[Superbank]]
- **People & Software:** [[Eldon Hall]], [[Bill Tindall]], [[Comanche055 Overview]], [[Luminary099 Overview]]
