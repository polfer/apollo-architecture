---
title: Chapter 06 - Arithmetic and Mathematics
aliases:
  - Chapter 06
  - Arithmetic and Mathematics
tags:
  - apollo
  - arithmetic
  - ones-complement
  - fixed-point
  - mathematics
type: chapter-index
chapter: 6
section: 06 - Arithmetic and Mathematics
systems:
  - AGC
status: verified
order: 1
prev: "[[YUL Assembly Conventions and Directives]]"
next: "[[Ones Complement Arithmetic and End-Around Carry]]"
sources:
  - REF-ISA-001
  - REF-HW-002
  - REF-ARCH-001
  - REF-NASA-002
---

# Chapter 06: Arithmetic and Mathematics

**Navigation:** [[Table of Contents]] | [[Chapter 06 - Arithmetic and Mathematics]] | Prev: [[YUL Assembly Conventions and Directives]] | Next: [[Ones Complement Arithmetic and End-Around Carry]]
**Related:** [[Chapter 05 - Instruction Set]] | [[Chapter 07 - Software Architecture]] | [[Ones Complement Fixed-Point Arithmetic]] | [[Double-Precision Vector Arithmetic]]
**Sources & Docs:** [[REF-ISA-001]] | [[REF-HW-002]] | [[REF-ARCH-001]] | [[REF-NASA-002]] | [agc_engine.c](../../reference/source/virtualagc/yaAGC/agc_engine.c) | [INTERPRETER.agc](../../reference/source/agc/Luminary099/INTERPRETER.agc)

---

Every trajectory equation that guided Apollo 11—Kepler's universal variable anomaly, Battin's recursive Kalman filter, powered descent quartic throttle polynomials, and 3×3 direction-cosine matrix rotations—was solved **without IEEE-754 floating point**, **without a hardware barrel shifter**, and **inside a 15-bit signed 1's-complement machine**!

To modern engineers raised on `double` (`64`-bit IEEE-754 floating point) and linear-algebra libraries like NumPy or Eigen, doing orbital mechanics in 15-bit integer hardware sounds fragile. Yet MIT Instrumentation Laboratory achieved sub-meter navigational precision across 384,400 kilometers of cislunar space by combining three mathematical disciplines:

1. **1's-Complement Arithmetic (`+0`/`-0` and End-Around Carry)** paired with a 16-bit overflow-guard accumulator (`A16:A15`).
2. **Rigorous Fixed-Point Binary Scaling (`B-n` notation)** across single (`14`-bit magnitude), double (`28`-bit magnitude), and triple (`42`-bit magnitude) precision words.
3. **Software Vector/Matrix Arithmetic & Error Control** inside the `INTERPRETER`, carefully balancing truncation, rounding, and catastrophic cancellation.

## Reading Sequence

1. [[Ones Complement Arithmetic and End-Around Carry]] — Mathematical definition of $n$-bit 1's complement, why MIT chose it over 2's complement (symmetric range, single-gate negation `CS`, trivial `DABS` in `CCS`), and how End-Around Carry (`EAC`) works in the 16-bit adder.
2. [[Positive Zero Negative Zero and Overflow]] — Dual zeros (`+0 = 00000₈`, `-0 = 77777₈`), why `-0` was both a trap (sign bugs in `CCS`/`DV`) and a useful sentinel, and how `A16:A15` handles transient overflow cleanly via `TS` (`OVSK`).
3. [[Fixed-Point Scaling and Binary Point Discipline]] — How programmers represented physical quantities (`meters`, `m/s`, `radians`, `PIPA` pulses) as normalized fractions $[-1, +1)$ multiplied by power-of-two scale factors (`B1`, `B2`, ..., `B28`), with worked scaling derivations from `Luminary099`.
4. [[Double-Precision and Triple-Precision Arithmetic]] — Multi-word 1's-complement encoding (`28`-bit DP and `42`-bit TP), why upper and lower words can legitimately have opposite signs ("mixed-sign DP"), `DAS` carry/borrow propagation, `DMPSUB`, and `ROUNDSUB`.
5. [[Vector Matrix Math and Numerical Error]] — 3D vector storage (`6` words in DP), dot/cross products (`DOT`, `VXV`, `MXV`), `UNIT` normalization, Chebyshev/Horner polynomials (`POLY`), and how MIT controlled quantization, overflow, and rounding error—compared directly to modern IEEE-754 floating point.

## Arithmetic Precision Hierarchy

```mermaid
flowchart LR
    SP["Single Precision (15b: Sign + 14 Mag, ~1 in 16,384)"] -->|"Pair of Words (DAS / DCA)"| DP["Double Precision (29b Eff: Sign + 28 Mag, ~1 in 2.68e8)"]
    DP -->|"Multiply / Accumulate (DMPSUB / TAD)"| TP["Triple Precision (43b Eff: Sign + 42 Mag, ~1 in 4.4e12)"]
    DP -->|"3 Components (X, Y, Z)"| Vec["DP 3D Vector (6 Words / 90 Data Bits)"]
```

## Knowledge Graph Links

- **Knowledge Graph & Code:** [[Ones Complement Fixed-Point Arithmetic]] | [[Double-Precision Vector Arithmetic]] | [[End-Around Carry]] | [[Python AGC Models Guide]] | [[Lab 01 - Ones Complement Arithmetic]] | [[Lab 02 - Fixed-Point Scaling]]
- **Next Chapter:** [[Chapter 07 - Software Architecture]]
