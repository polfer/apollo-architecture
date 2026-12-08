---
title: AGC Instruction - AD
aliases:
  - AD
  - DOUBLE
  - Add
tags:
  - apollo
  - agc
  - instruction
  - arithmetic
  - ones-complement
type: instruction
chapter: null
section: 34 - Instructions and Opcodes
systems:
  - AGC
status: verified
---

# `AD` — 1's Complement Add

**Navigation:** [[AGC Instruction Set Reference]] | [[Ones Complement Fixed-Point Arithmetic]] | [[End-Around Carry]] | [[Bibliography Index]]

- **Mnemonic:** `AD` (pseudo-op `DOUBLE` is `AD A`, doubling `A` in 1's complement)
- **Opcode & Encoding:** `060000₈ + K` (binary `110 kkk kkk kkk kkk`), `EXTEND = 0`, no quarter-code.
- **Instruction Class:** Arithmetic
- **Operands:** `K` — `12`-bit address (`0000₈`–`7777₈`) in erasable or fixed memory.
- **Addressing Behavior:** Full `12`-bit address space (`EB`, `FB`/`SUPERBNK`, unswitched erasable, or fixed-fixed).
- **Registers Affected:** `A` (`A <- A + (K)` with 16-bit [[End-Around Carry]]).
- **Execution Timing:** `2 MCT` (`23.4375 µs`).
- **Side Effects:** Adds `16`-bit `A` and sign-extended `16`-bit `(K)` using end-around carry (`AddSP16`), preserving overflow in `D16:D15` of `A` (which **inhibits interrupts** until overflow is cleared by `TS`/`XCH`/`CA`!). If `K` is an editing register (`0020`–`0023₈`), destructive read-restore triggers the edit operation (`agc_engine.c:3001`).
- **Architectural Restrictions:** `EXTEND = 0` required (with `EXTEND = 1`, `06` encodes `SU` or `BZMF`).

## Worked Octal Example

Suppose `A = 037775₈` (`+16,381`) and `K` contains `00006₈` (`+6`):
1. `AddSP16(0037775₈, 0000006₈) = 0040003₈`.
2. `D16:D15 = 01` (positive overflow: `+16,387` exceeds `15`-bit max `+16,383`).
3. `A` holds `0040003₈`; interrupts remain inhibited until overflow is resolved (e.g., via `TS`).

## Modern Pseudocode

```python
operand = A if K == REG_A else sign_extend(read_mem_15(K))
A = add_sp16(A, operand)  # 16-bit 1's complement EAC
```

## Related Instructions

- [[AGC Instruction - SU]] | [[AGC Instruction - ADS]] | [[AGC Instruction - DAS]] | [[AGC Instruction - TS]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 EXECUTIVE.agc:38](../../reference/source/agc/Luminary099/EXECUTIVE.agc#L38): `AD FAKEPRET # LOC(MPAC +6) - LOC(QPRET)` ([[REF-AGC-002]])
- [Comanche055 EXECUTIVE.agc:38](../../reference/source/agc/Comanche055/EXECUTIVE.agc#L38): `AD FAKEPRET # LOC(MPAC +6) - LOC(QPRET)` ([[REF-AGC-001]])
