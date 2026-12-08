---
title: Ones Complement Fixed-Point Arithmetic
aliases:
  - Ones Complement Arithmetic
  - Fixed-Point Arithmetic
tags:
  - apollo
  - agc
  - math-concept
  - ones-complement
  - fixed-point
type: math-concept
chapter: null
section: 36 - Technical Reference
systems:
  - AGC
status: verified
---

# One's Complement Fixed-Point Arithmetic

**Navigation:** [[Hardware Map of Content]] | [[AGC Instruction Set Reference]] | [[Bibliography Index]]

## 15-Bit Word & 16-Bit Accumulator Layout

In the Block II AGC, every memory word holds `15` data bits (`D15` MSB down to `D1` LSB, plus `1` hardware odd-parity bit `P`) in **signed 1's complement** format ([[REF-DOC-001]], [[REF-AGC-003]]):
- **Sign Bit (`D15`)**: `0` = positive, `1` = negative. Negation (`CS`, `COM`) is bitwise inversion (`~x & 077777₈`).
- **Dual Zeroes**: **`+0` = `00000₈`** (`000000000000000₂`), **`-0` = `77777₈`** (`111111111111111₂`).
- **Integer Range**: `−16,383` (`40000₈`) through `+16,383` (`37777₈`).
- **Fractional Fixed-Point Range (`B0`)**: Placing the binary point immediately right of the sign bit represents signed fractions $x \in (-1, +1)$ in units of $2^{-14}$ (`1 LSB = 2⁻¹⁴ ≈ 6.1035 × 10⁻⁵`), so `037777₈ = +1 - 2⁻¹⁴` and `040000₈ = -(1 - 2⁻¹⁴)`.
- **16-Bit Accumulator `A` (`0000₈`)**: Sign-extends `D15` into `D16` (`S2`/`S1` bits `16:15`):
  - `00` (`D16=0, D15=0`): Non-negative, no overflow.
  - `11` (`D16=1, D15=1`): Non-positive, no overflow.
  - `01` (`D16=0, D15=1`): **Positive overflow** (`+1` carried into sign bit `15`).
  - `10` (`D16=1, D15=0`): **Negative overflow** (`-1` borrowed from sign bit `15`).

## End-Around Carry & Overflow Correction

- **Addition (`AD`)**: Adds two 16-bit extended values; any carry out of bit `16` wraps into bit `1` ([[End-Around Carry]], `AddSP16()` in [agc_engine.c](../../reference/source/virtualagc/yaAGC/agc_engine.c) lines 1142–1152) ([[REF-AGC-003]]).
- **Overflow Correction on Store (`TS`, `XCH`, `DXCH`)**: Storing `A` into `15`-bit memory copies `D16` (`true sign`) over `D15` and keeps `D14..D1` (`OverflowCorrected(A) = (A & 037777) | ((A >> 1) & 040000)`). If `A` contained overflow (`01` or `10`), **`TS`** additionally sets `A` to `+1` (`00001₈`) or `-1` (`77776₈`) and skips the next instruction (`Z += 1`) ([[AGC Instruction - TS]]).

## Binary-Point Scaling (`Bn` Notation)

Because the AGC had no floating-point hardware, MIT programmers tracked power-of-two scale factors explicitly in YUL comments (`B0`, `B-7`, `B28`, etc.): a physical quantity $q$ stored at binary scale $B_k$ represents $q = N_{\text{frac}} \cdot 2^k$, where $N_{\text{frac}} \in (-1, +1)$. Multiplying two fractions at scales $B_a$ and $B_b$ yields scale $B_{a+b}$ automatically without overflow (since $|f_1 f_2| < 1$), requiring only shifts (`SL`/`SR`) when adding quantities of different scales ([[REF-AGC-002]], [[REF-DOC-008]]).

## Related

- [[End-Around Carry]] | [[Double-Precision Vector Arithmetic]] | [[AGC Instruction - AD]] | [[AGC Instruction - TS]]
