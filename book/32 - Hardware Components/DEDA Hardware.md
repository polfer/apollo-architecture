---
title: DEDA Hardware
aliases:
  - DEDA
  - Data Entry and Display Assembly
tags:
  - apollo
  - ags
  - deda
  - hardware
  - hci
type: hardware
chapter: null
section: 32 - Hardware Components
systems:
  - DEDA
  - AGS
  - Apollo-LM
status: verified
---

# DEDA Hardware (Data Entry and Display Assembly)

**Navigation:** [[Hardware Map of Content]] | [[Missions Map of Content]] | [[Bibliography Index]]

## Crew Interface to the AGS

Mounted on the right-hand Lunar Module main panel beside the Lunar Module Pilot (see Figure 31.5 in [[Apollo Lunar Module]]), the **Data Entry and Display Assembly (`DEDA`)** was TRW's compact crew keypad and numeric readout for the [[MARCO 4418 AEA]] ([[REF-NASA-003]], [[REF-NASA-005]]).

## Physical Controls & Display Format

Unlike the AGC's dual-mode Verb/Noun [[DSKY Hardware|DSKY]], the DEDA operated directly on **octal AGS memory addresses** and **scaled decimal/octal data words**:
- **Keypad (`16` pushbuttons)**: Digits `0`–`9`, `+`, `-`, **`ENTR`**, **`CLR`**, **`READ OUT`**, and **`HOLD`**.
- **Display**:
  - **`3`-digit octal Address readout** (`000`–`777₈` mapped via AGS address tables).
  - **`+`/`-` Sign** + **`5`-digit Data readout** (decimal scaled or octal depending on address).
  - **`OPR ERR`** indicator lamp for invalid key sequences or parity/protocol faults.
- **9-Character Serial Shift Protocol**: The AEA communicated with the DEDA over a bit-serial/4-bit nibble shift register via `INP 2200` / `OUT 2200`, `OUT 2500` (shift-in discrete), and `OUT 2600` (shift-out discrete): `3` address digits (`ENTR`/`READ OUT`) and `6` sign+data characters (`9` total) (verified in [aea_engine.c](../../reference/source/virtualagc/yaAGS/aea_engine.c) lines 277–295 and 329–352) ([[REF-AGC-003]], [[REF-DOC-004]]).

## Operational Role

Astronauts used the DEDA to:
- Initialize AGS mode, lunar-orbit state vectors, and epoch alignment (`400`–`500`-series addresses) or cross-check against `V47` (`R47`) PGNCS-to-AGS digital transfer (`INP 2001`–`2040`).
- Read out AGS velocity-to-be-gained (`ΔVx`, `ΔVy`, `ΔVz`), altitude, and attitude during lunar ascent or emergency burns like the [[Apollo 13 Abort Guidance Burn]] ([[REF-NASA-004]], [[REF-NASA-005]]).

## Key Connections

- **AGS Suite:** [[MARCO 4418 AEA]], [[Abort Sensor Assembly]], [[AGS Flight Program 6 and 8]]
- **Comparison:** [[DSKY Hardware]], [[AGC-AGS Comparative Specification Table]]
