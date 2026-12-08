---
title: Double-Precision Vector Arithmetic
aliases:
  - Double Precision Arithmetic
  - Vector Arithmetic
  - DP and TP Math
tags:
  - apollo
  - agc
  - math-concept
  - double-precision
  - interpreter
type: math-concept
chapter: null
section: 36 - Technical Reference
systems:
  - AGC
  - PGNCS
status: verified
---

# Double-Precision Vector Arithmetic

**Navigation:** [[Software Map of Content]] | [[AGC Mathematical Interpreter]] | [[Bibliography Index]]

## AGC Double-Precision (`28-bit + Sign`) Representation

A single `15`-bit AGC word (`14` magnitude bits, $\approx 4.2$ decimal digits) is far too coarse for orbital positions ($\sim 400,000\text{ km}$ down to meters) or velocity integration. The Block II AGC therefore pairs two consecutive `15`-bit words `(MSW, LSW)` into a **Double-Precision (`DP`)** word offering **`28` magnitude bits + sign** ($\approx 8.4$ decimal digits, LSB $= 2^{-28} \approx 3.725 \times 10^{-9}$) ([[REF-DOC-001]], [[REF-AGC-003]]):

$$V_{\text{DP}} = \text{MSW} + 2^{-14} \cdot \text{LSW}$$

- **Sign Consistency & Mixed-Sign Pairs**: Unlike pure `29`-bit packed integers, each half retains its own `bit 15` sign. While canonical DP numbers share the same sign in `MSW` and `LSW`, the native **`DAS`** (Double Precision Add to Storage) instruction adds `L` to `LSW` first and propagates any overflow carry (`+1` or `-1`) into `MSW` without forcing identical signs (`SpToDecent()` in [agc_engine.c](../../reference/source/virtualagc/yaAGC/agc_engine.c) lines 1069–1127 handles mixed-sign normalization accurately) ([[REF-AGC-003]]).
- **Triple-Precision (`TP`, `42-bit + Sign`)**: Critical orbital integration accumulators (`ORBITAL_INTEGRATION.agc`) extend to three `15`-bit words (`42` magnitude bits, $\approx 12.6$ decimal digits) to suppress rounding drift over multi-day coasting arcs ([[REF-AGC-002]]).

## 3D Vector & Matrix Operations in the Interpreter

Inside the [[AGC Mathematical Interpreter]] ([INTERPRETER.agc](../../reference/source/agc/Luminary099/INTERPRETER.agc)), a 3D vector occupies **`6` consecutive words** (`3 × DP` components: `X`, `Y`, `Z`), and a `3×3` matrix (`REFSMMAT`) occupies `18` words:
- **`VLOAD` / `VAD` / `VSU`**: Load, add, or subtract 3D DP vectors in `MPAC` (`+0..+5`).
- **`DOT` / `VXV` / `ABVAL` / `UNIT`**: Compute scalar dot product ($\mathbf{a}\cdot\mathbf{b}$), vector cross product ($\mathbf{a}\times\mathbf{b}$), Euclidean norm ($\|\mathbf{v}\|$ via `LVSQUARE` + `SQRT`), and unit normalization ($\mathbf{v}/\|\mathbf{v}\|$).
- **`MXV` / `VXM`**: Multiply `3×3` DP matrix by 3D DP vector (`ROW` or `COL` order), used ubiquitously in `REFSMMAT` frame transforms and [[Battin Recursive Kalman Filter|Kalman `W`-matrix]] updates (`MEASUREMENT_INCORPORATION.agc`) ([[REF-AGC-002]], [[REF-AGC-007]]).

## Related

- [[Ones Complement Fixed-Point Arithmetic]] | [[Quaternion and REFSMMAT Rotations]] | [[AGC Mathematical Interpreter]] | [[AGC Instruction - DAS]] | [[AGC Instruction - DCA]]
