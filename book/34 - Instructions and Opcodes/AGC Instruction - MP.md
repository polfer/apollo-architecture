---
title: AGC Instruction - MP
aliases:
  - MP
  - SQUARE
  - Multiply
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

# `MP` — Fractional Fixed-Point Multiply

**Navigation:** [[AGC Instruction Set Reference]] | [[Ones Complement Fixed-Point Arithmetic]] | [[Double-Precision Vector Arithmetic]] | [[Bibliography Index]]

- **Mnemonic:** `MP` (pseudo-op `SQUARE` is `MP A`, computing $A^2$)
- **Opcode & Encoding:** `EXTEND` (`00006₈`) followed by `070000₈ + K` (binary `111 kkk kkk kkk kkk`), `EXTEND = 1`, no quarter-code.
- **Instruction Class:** Extended Arithmetic
- **Operands:** `K` — `12`-bit address (`0000₈`–`7777₈`) in erasable or fixed memory.
- **Addressing Behavior:** Full `12`-bit address space (`EB`, `FB`/`SUPERBNK`, unswitched erasable, or fixed-fixed).
- **Registers Affected:** `A` (MSW of `28`-bit product) and `L` (LSW of `28`-bit product).
- **Execution Timing:** **`3 MCT` (`35.15625 µs`)** (`4 MCT` including `EXTEND`).
- **Side Effects:** Multiplies overflow-corrected `15`-bit `A` by `15`-bit `(K)` (treating both as signed fractional 1's complement values in $(-1, +1)$), producing an exact `28`-bit + sign double-precision product in `(A, L)` (`agc_engine.c:3436-3469`). Special `-0`/`+0` rule: if `A` is `±0` and `(K)` is non-zero, the zero product's sign (`±0` in both `A` and `L`) obeys XOR of the operand signs; if `(K)` is `±0`, product is `+0`.
- **Architectural Restrictions:** Requires `EXTEND = 1`. Because both operands are overflow-corrected before multiplication, `MP` cannot overflow a fractional result ($|a| < 1, |b| < 1 \implies |ab| < 1$). Also widely used for bit-shifting (e.g., `MP BIT10` shifts right by `5` bits, moving bits `14`–`1` across the `(A, L)` boundary!).

## Worked Octal Example

At `PINBALL_GAME_BUTTONS_AND_LIGHTS.agc:1425` (`EXTEND; MP BIT10`): `BIT10 = 001000₈` ($2^9 / 2^{14} = 2^{-5}$). Multiplying `A` by `BIT10` shifts `A` right by `5` bits across `(A, L)` in `3 MCT`, placing bits `7`–`6` of `A` into bits `2`–`1` of `L` without needing a loop!

## Modern Pseudocode

```python
a15 = overflow_correct(A)
k15 = overflow_correct(read_mem_15(K))
prod29 = sp15_to_int(a15) * sp15_to_int(k15)
A, L = int29_to_dp_signed_zero(prod29, a15, k15)
```

## Related Instructions

- [[AGC Instruction - DV]] | [[AGC Instruction - AD]] | [[AGC Instruction - DCA]] | [[AGC Instruction - EXTEND]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 PINBALL_GAME_BUTTONS_AND_LIGHTS.agc:1425](../../reference/source/agc/Luminary099/PINBALL_GAME_BUTTONS_AND_LIGHTS.agc#L1425): `MP BIT10 # BITS 7-6 TO BITS 2-1` ([[REF-AGC-002]])
- [Comanche055 PINBALL_GAME_BUTTONS_AND_LIGHTS.agc:1622](../../reference/source/agc/Comanche055/PINBALL_GAME_BUTTONS_AND_LIGHTS.agc#L1622): `MP HIMINCON # MULT BY .6 + 2EXP-7` ([[REF-AGC-001]])
