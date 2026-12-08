---
title: AGS Flight Program 6 and 8
aliases:
  - AGS FP6
  - AGS FP8
  - FP6
  - FP8
tags:
  - apollo
  - ags
  - fp6
  - fp8
  - software
  - trw
type: software-component
chapter: null
section: 33 - Software Components
systems:
  - AGS
  - DEDA
  - Apollo-LM
status: verified
---

# AGS Flight Program 6 (`FP6`) and Flight Program 8 (`FP8`)

**Navigation:** [[Software Map of Content]] | [[Hardware Map of Content]] | [[Bibliography Index]]

## Purpose & Cyclic Execution Architecture

Developed by TRW Systems Group in `LEMAP` assembly language for the `4,096 × 18-bit` [[MARCO 4418 AEA]], **Flight Program 6 (`FP6`)** (flown on [[Apollo 11]]) and **Flight Program 8 (`FP8`)** (flown on later missions including Apollo 13+ lineage) implemented an entirely interrupt-free, deterministic **`50 Hz` (`20 ms`) cyclic executive** ([[REF-AGC-004]], [[REF-NASA-003]], [[REF-NASA-005]]):
- **Fast Loop (`20 ms`)**: Reads [[Abort Sensor Assembly|ASA]] gyro/accelerometer increments (`INP 6001`–`6004`), propagates the software `3×3` direction-cosine attitude matrix (`50` times/sec), computes steering commands, and halts via `DLY` awaiting the `20 ms` hardware clock pulse.
- **Slow Loop (`2.0 s` / `100` minor cycles)**: Time-sliced navigation integration, Rendezvous Radar tracking updates, `CSI`/`CDH`/`TPI` abort-rendezvous targeting, `DEDA` serial I/O, and downlink telemetry ([[REF-NASA-003]], [[REF-NASA-005]]).

## Archival Provenance & Verification Status (`verified` / `open-question`)

Both [FP6.aea](../../reference/source/ags/FP6/FP6.aea) and [FP8.aea](../../reference/source/ags/FP8/FP8.aea) survive in `reference/source/ags/`, transcribed from scanned listings preserved by Davis Peticolas and scanned by John Pultorak ([[REF-AGC-004]]):
- **`FP8.aea`**: Completely transcribed and proofed against the scanned binary listing; assembles cleanly with `yaLEMAP` (checksums verified).
- **`FP6.aea` (Apollo 11)**: Adapted from `FP8.aea`. Lower memory (`0000`–`3777` octal) is fully proofed against the `FP6` scan and matches the Apollo 11 binary checksum. Upper permanent memory (`4000`–`7777` octal) shares an identical checksum with `FP8`; pages `90` and `96` were missing from the surviving `FP6` physical listing and were filled from `FP8`, with comment proofing completed in 2017 (`FP6.aea` lines 32–60) ([[REF-AGC-004]]).

## Key Connections

- **Hardware & ISA:** [[MARCO 4418 AEA]], [[Abort Sensor Assembly]], [[DEDA Hardware]], [[AGS MARCO 4418 Instruction Set]]
- **People & Missions:** [[Judith Love Cohen]], [[Apollo 11]], [[Apollo 13]], [[Apollo 13 Abort Guidance Burn]]
