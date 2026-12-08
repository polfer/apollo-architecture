---
title: AGC Instruction - ADS
aliases:
  - ADS
  - Add to Storage
tags:
  - apollo
  - agc
  - instruction
  - arithmetic
type: instruction
chapter: null
section: 34 - Instructions and Opcodes
systems:
  - AGC
status: verified
---

# `ADS` — Add `A` to Storage

**Navigation:** [[AGC Instruction Set Reference]] | [[Ones Complement Fixed-Point Arithmetic]] | [[Bibliography Index]]

- **Mnemonic:** `ADS`
- **Opcode & Encoding:** `026000₈ + K` (binary `010 11 kkk kkk kkk`), `EXTEND = 0`, Quarter-Code **`QC = 11₂`**.
- **Instruction Class:** Arithmetic (Read-Modify-Write)
- **Operands:** `K` — `10`-bit erasable address (`0000₈`–`1777₈`).
- **Addressing Behavior:** Unswitched erasable (`0000`–`1377₈`) or switched erasable via `EB` (`1400`–`1777₈`).
- **Registers Affected:** Both `A` and erasable location `K` receive `A + (K)`.
- **Execution Timing:** `2 MCT` (`23.4375 µs`).
- **Side Effects:** Performs 1's complement addition with [[End-Around Carry]], leaving the full `16`-bit sum (including overflow in bit `16`) in `A` and the overflow-corrected `15`-bit value in `K` (unless `K < 3`) (`agc_engine.c:2790-2807`). Unlike `TS`, `ADS` does **not** skip on overflow.
- **Architectural Restrictions:** Erasable memory only; `EXTEND = 0` required.

## Worked Octal Example

At `EXECUTIVE.agc:100` (`CS TWO; ADS Q`): `A` holds `-2` (`77775₈` in `15` bits, `177775₈` in `16`-bit `A`) and `Q = 2210₈`. `ADS Q` (`026002₈`) computes `2210₈ + (-2) = 2206₈`, storing `2206₈` in both `A` and `Q`.

## Modern Pseudocode

```python
sum16 = add_sp16(A, read_e16(K))
A = sum16
write_e(K, overflow_correct(sum16))
```

## Related Instructions

- [[AGC Instruction - AD]] | [[AGC Instruction - DAS]] | [[AGC Instruction - INCR]] | [[AGC Instruction - TS]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 EXECUTIVE.agc:100](../../reference/source/agc/Luminary099/EXECUTIVE.agc#L100): `ADS Q` ([[REF-AGC-002]])
- [Comanche055 EXECUTIVE.agc:100](../../reference/source/agc/Comanche055/EXECUTIVE.agc#L100): `ADS Q` ([[REF-AGC-001]])
