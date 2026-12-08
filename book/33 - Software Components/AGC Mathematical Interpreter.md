---
title: AGC Mathematical Interpreter
aliases:
  - Mathematical Interpreter
  - AGC Interpreter
  - Interpreter VM
tags:
  - apollo
  - agc
  - interpreter
  - virtual-machine
  - software
type: software-component
chapter: null
section: 33 - Software Components
systems:
  - AGC
  - PGNCS
status: verified
---

# AGC Mathematical Interpreter

**Navigation:** [[Software Map of Content]] | [[People Map of Content]] | [[Bibliography Index]]

## Purpose & Motivation

The native Block II AGC hardware only executes single-precision (`15-bit`) integer/fractional operations and `15×15 -> 28-bit` multiply/divide (`MP`/`DV`). Yet Apollo guidance, orbital integration, and Kalman filtering demanded **28-bit double-precision (`DP`)** and **42-bit triple-precision (`TP`)** scalars, **3D vectors**, **`3×3` matrices**, and transcendental functions (`SIN`, `COS`, `ASIN`, `SQRT`). As [[Richard Battin]] and MIT programmers recognized, writing those equations in raw native instructions would overwhelm the `36,864`-word [[Core Rope Fixed Memory]] ([[REF-DOC-008]], [[REF-AGC-007]]).

Their solution—implemented in [INTERPRETER.agc](../../reference/source/agc/Luminary099/INTERPRETER.agc)—was a compact, high-density **stack-based virtual machine (`VM`)** integrated with the [[Executive]] ([[REF-AGC-002]], [[REF-AGC-007]]).

## Bytecode Encoding & Execution Model

1. **Entering & Exiting the Interpreter**: Basic assembly switches into interpretive mode via `TC INTPRET` and returns to native instructions via `EXIT` ([[REF-AGC-002]]).
2. **Packed Opcode Pairs (`EDOP`)**: Each `15-bit` word holds **two `7-bit` interpretive opcodes** (plus `1` bit), unpacked rapidly using the hardware editing register **`EDOP` (`0023₈`)** and **`CYR` (`0020₈`)**! This halves instruction fetch overhead in core rope ([[REF-AGC-002]], [[REF-DOC-001]]).
3. **Pushdown Stack & `MPAC`**: Every interpretive job owns a `44`-word **[[VAC Area]]** providing:
   - `MPAC` (`+0..+6`): Multi-purpose accumulator holding a scalar (`DP`/`TP`) or 3D vector (`6` words = `3 × DP`).
   - Pushdown stack (`PUSH` / `PDDL` / `PDVL`) addressed by `PUSHLOC` and `FIXLOC`, plus two interpretive index registers (`X1`, `X2`), step registers (`S1`, `S2`), and return register `QPRET` ([[REF-AGC-002]], [[REF-AGC-007]]).
4. **Rich Scientific Opcode Set**: Supports `DLOAD`, `DAD`, `DSU`, `DMP`, `DDV`, `VLOAD`, `VAD`, `VSU`, `VXV` (cross product), `DOT`, `MXV` (matrix-vector product), `UNIT`, `ABVAL`, `SIN`, `COS`, `SQRT`, `CALL`, `GOTO`, `RTB` (Return to Basic), and conditional branches (`BMN`, `BZE`, `BOV`) ([[REF-AGC-002]], [[REF-AGC-007]]).
5. **Performance Tradeoff**: Interpretive operations run `~10–30×` slower than native instructions (`~0.5–2 ms` per vector op), so time-critical `10 ms`–`100 ms` loops like the [[Digital Autopilot]] are written in native AGC assembly while `1–2 s` guidance/navigation loops run in the Interpreter ([[REF-DOC-008]]).

## Key Connections

- **OS & Math:** [[Executive]], [[VAC Area]], [[Double-Precision Vector Arithmetic]], [[Quaternion and REFSMMAT Rotations]]
- **People & Algorithms:** [[Richard Battin]], [[Battin Recursive Kalman Filter]], [[Lambert Orbital Targeting]], [[Powered Descent Guidance Algorithm]]
