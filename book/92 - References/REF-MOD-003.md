---
title: REF-MOD-003 - C11 Block II AGC CPU Educational Model
aliases:
  - REF-MOD-003
  - C Block II CPU Reference
tags:
  - apollo
  - agc
  - reference
  - c11
  - cpu
type: reference
chapter: null
section: 92 - References
systems:
  - AGC
status: explanatory-model
---

# REF-MOD-003: C11 Block II AGC CPU Educational Model

- **Title:** *The Architecture of Apollo* — C11 Block II AGC CPU & Banking Model (`agc_cpu.h`, `agc_cpu.c`, `test_agc_cpu.c`)
- **Author / Organization:** *The Architecture of Apollo* Project Authors
- **Publication Date:** 2026-12-08
- **Document Identifier:** `REF-MOD-003`
- **Original URL:** Local project deliverable (`book/42 - Modern Code Examples/c/`)
- **Archival URL:** N/A (authored locally within this vault)
- **Retrieval Date:** 2026-12-08
- **Relevant Pages:** Zero-dependency C11 implementation of Block II central registers, memory banking + Superbank, core/extended opcodes, and interrupt save/resume
- **Local Location:** [C Block II CPU Model Guide](../42%20-%20Modern%20Code%20Examples/C%20Block%20II%20CPU%20Model%20Guide.md) and [agc_cpu.c](../42%20-%20Modern%20Code%20Examples/c/agc_cpu.c)
- **Copyright / License Status:** Original C11 educational code authored for *The Architecture of Apollo*, informed by Public Domain MIT Block II specifications and cross-checked against GPLv2+ `yaAGC` architecture notes ([[REF-AGC-003]]).
- **Reliability / Provenance Notes:** Classified strictly as `explanatory-model`. Models 16-bit internal `A`/`L`/`Q` registers, 15-bit memory words, `EB`/`FB`/`BB`/Channel `07` Superbank translation, and core Block II opcodes, while omitting sub-cycle `T1`–`T12` micro-sequences, `TC Trap` / `Night Watchman` hardware watchdogs, and peripheral socket I/O. For faithful full-rope emulation, use `yaAGC` ([[REF-AGC-003]]).

See also [[Modern Code Examples Index]] and [[REF-AGC-003]].
