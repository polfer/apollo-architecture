---
title: VAC Area
aliases:
  - Vector Accumulator Area
  - VAC
tags:
  - apollo
  - agc
  - glossary
  - executive
  - interpreter
type: glossary
chapter: null
section: 35 - Glossary
systems:
  - AGC
status: verified
---

# VAC Area (Vector Accumulator Area)

**Navigation:** [[Apollo Computing Glossary]] | [[Software Map of Content]] | [[Bibliography Index]]

A **VAC Area** (*Vector Accumulator Area*) is a static `44`-word block in unswitched erasable memory (`VAC1USE`–`VAC5USE`) dynamically reserved by the [[Executive]] (`FINDVAC` / `SPVAC`) for any job that executes [[AGC Mathematical Interpreter]] instructions ([[REF-AGC-002]], [[REF-AGC-007]]).

- **Capacity**: `Luminary099` provides **`5` VAC Areas** (`VAC1USE` through `VAC5USE` checked in `FINDVAC2`, [EXECUTIVE.agc](../../reference/source/agc/Luminary099/EXECUTIVE.agc) lines 134–143) ([[REF-AGC-002]]).
- **Internal Layout**: Provides the Interpreter's pushdown stack (`0`–`33D`), vector norm scratchpads (`LVSQUARE` at `+34D`, `LV` at `+36D`), interpretive index/step registers (`X1` at `+38D`, `X2` at `+39D`, `S1` at `+40D`, `S2` at `+41D`), and subroutine return pointer (`QPRET` at `+42D`) (verified in [ERASABLE_ASSIGNMENTS.agc](../../reference/source/agc/Luminary099/ERASABLE_ASSIGNMENTS.agc) lines 144–150) ([[REF-AGC-002]]).
- **Exhaustion (`01201`)**: Basic assembly jobs scheduled via `NOVAC` do **not** consume a VAC Area. When `FINDVAC` finds all `5` VAC Areas occupied, it calls `BAILOUT1` with octal alarm **`01201`** (`EXECUTIVE OVERFLOW - NO VAC AREAS`, `EXECUTIVE.agc:147`), which occurred once during Apollo 11's `P64` approach ([[REF-AGC-002]], [[REF-NASA-001]]).

## Related

- [[Executive]] | [[Core Set]] | [[AGC Mathematical Interpreter]] | [[Apollo 11 1201 and 1202 Alarms]]
