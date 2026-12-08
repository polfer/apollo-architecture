---
title: "REF-HW-002 - Block II AGC Hardware Timing Registers and I/O Channels"
aliases:
  - REF-HW-002
  - "AGC Hardware Timing and I/O"
tags:
  - apollo
  - reference
  - agc
  - hardware
  - timing
  - io-channels
type: reference
chapter: null
section: 92 - References
systems:
  - AGC
  - DSKY
  - IMU
  - PGNCS
status: verified
---

# REF-HW-002: Block II AGC Hardware Timing, Registers, and I/O Channels (Primary Code & Emulator Cross-Reference)

- **Title:** Block II AGC Timing, Central Register Definitions, Unprogrammed Counter Sequences, and I/O Channel Bit Specifications (`agc_engine.h`, `agc_engine.c`, `INPUT_OUTPUT_CHANNEL_BIT_DESCRIPTIONS.agc`)
- **Author / Organization:** MIT Instrumentation Laboratory (flight software channel specs); Ronald S. Burkey and Mike Stewart / Virtual AGC Project (hardware-verified emulator model)
- **Publication Date:** 1969-07 (Luminary 099); 2003–2025 (Virtual AGC)
- **Document Identifier:** `Luminary099` pp. 54–60, 92–93; `yaAGC/agc_engine.h` & `yaAGC/agc_engine.c`
- **Original URL:** https://github.com/virtualagc/virtualagc/tree/master/yaAGC
- **Archival URL:** https://www.ibiblio.org/apollo/
- **Retrieval Date:** 2026-12-08
- **Relevant Pages:** `INPUT_OUTPUT_CHANNEL_BIT_DESCRIPTIONS.agc` (pp. 54–60), `ERASABLE_ASSIGNMENTS.agc` (pp. 92–93), `agc_engine.h` (lines 204–291), and `agc_engine.c` (lines 495–519, 830–885, 1188–1360, 1850–2550)
- **Local Location:** [agc_engine.c](../../reference/source/virtualagc/yaAGC/agc_engine.c) and [INPUT_OUTPUT_CHANNEL_BIT_DESCRIPTIONS.agc](../../reference/source/agc/Luminary099/INPUT_OUTPUT_CHANNEL_BIT_DESCRIPTIONS.agc)
- **Copyright / License Status:** Public Domain (`Luminary099` flight software); GPLv2+ (`yaAGC` emulator source)
- **Reliability / Provenance Notes:** Directly verifies register octal addresses (`0000`–`0060`), counter increment modes (`PINC`/`MINC`/`PCDU`/`MCDU`/`DINC`/`SHINC`/`SHANC`), hardware alarms (`CH77` Night Watchman, Rupt Lock, TC Trap, Parity Fail), and channel bit assignments against assembled flight code.
