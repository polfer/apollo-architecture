---
title: AGC Instruction - DV
aliases:
  - DV
  - Divide
tags:
  - apollo
  - agc
  - instruction
  - arithmetic
  - extended
type: instruction
chapter: null
section: 34 - Instructions and Opcodes
systems:
  - AGC
status: verified
---

# `DV` — Fractional Fixed-Point Divide

**Navigation:** [[AGC Instruction Set Reference]] | [[Ones Complement Fixed-Point Arithmetic]] | [[Bibliography Index]]

- **Mnemonic:** `DV`
- **Opcode & Encoding:** `EXTEND` (`00006₈`) followed by `010000₈ + K` (binary `001 000 kkk kkk kkk`), `EXTEND = 1`, Quarter-Code **`QC = 00₂`**.
- **Instruction Class:** Extended Arithmetic
- **Operands:** `K` — `10`-bit erasable address (`0000₈`–`1777₈`) holding divisor `(K)`.
- **Addressing Behavior:** Unswitched or `EB`-switched erasable memory (`< 2000₈`).
- **Registers Affected:** `A` (receives `15`-bit signed quotient), `L` (receives `15`-bit signed remainder matching dividend sign).
- **Execution Timing:** **`6 MCT` (`70.3125 µs`)** — the longest single instruction in the Block II AGC (`ExtracodeTiming` = `5` extra MCTs, `agc_engine.c:511`).
- **Side Effects:** Divides `28`-bit + sign fractional dividend `(A, L)` (`A` = MSW, `L` = LSW) by `14`-bit + sign divisor `(K)`. When `|dividend| < |divisor|`, produces exact 1's complement quotient in `A` and remainder in `L` (with `±0` sign matching dividend). When `|dividend| == |divisor|` (with `L = +0`), returns `±(1 - 2⁻¹⁴)` (`37777₈`/`40000₈`).
- **Architectural Restrictions:** Requires `EXTEND = 1`; erasable memory only (`K < 2000₈`). **No hardware divide-by-zero trap**: if `|dividend| > |divisor|` or `(K) == ±0` or `(K)` has overflow, the non-restoring hardware shift loop produces deterministic but non-mathematical "total nonsense" (`SimulateDV()` in `agc_engine.c:1758-1829`), so software must scale/guard divisors beforehand!

## Worked Octal Example

Suppose `(A, L) = (+0.25, +0) = (010000₈, 00000₈)` and `BUF = 020000₈` (`+0.5`):
1. `EXTEND; DV BUF` divides `0.25 / 0.5 = +0.5`.
2. `A <- 020000₈` (`+0.5` fractional), `L <- 00000₈` (`+0` remainder).

## Modern Pseudocode

```python
dividend = dp_to_int29(overflow_correct(A), L)
divisor = sp_to_int15(read_e(K))
if abs(dividend) < abs(divisor) * (1 << 14):
    q = int(dividend / divisor)  # truncated toward 0
    r = dividend - q * divisor
    A = sign_extend(int_to_sp15(q))
    L = sign_extend(int_to_sp15_signed_zero(r, dividend_sign))
```

## Related Instructions

- [[AGC Instruction - MP]] | [[AGC Instruction - DCA]] | [[AGC Instruction - AD]] | [[AGC Instruction - SU]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 INTERPRETER.agc:1978](../../reference/source/agc/Luminary099/INTERPRETER.agc#L1978): `DV BUF # A NOW CONTAINS Q AND L, R.` ([[REF-AGC-002]])
- [Comanche055 INTERPRETER.agc:1987](../../reference/source/agc/Comanche055/INTERPRETER.agc#L1987): `DV BUF # A NOW CONTAINS Q AND L, R.` ([[REF-AGC-001]])
