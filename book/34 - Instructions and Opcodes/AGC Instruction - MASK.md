---
title: AGC Instruction - MASK
aliases:
  - MASK
  - MSK
  - Logical AND
tags:
  - apollo
  - agc
  - instruction
  - logic
type: instruction
chapter: null
section: 34 - Instructions and Opcodes
systems:
  - AGC
status: verified
---

# `MASK` — Bitwise Logical AND

**Navigation:** [[AGC Instruction Set Reference]] | [[AGC Central Registers]] | [[Bibliography Index]]

- **Mnemonic:** `MASK` (Raytheon alias `MSK` also supported in `yaYUL`)
- **Opcode & Encoding:** `070000₈ + K` (binary `111 kkk kkk kkk kkk`), `EXTEND = 0`, no quarter-code.
- **Instruction Class:** Bitwise Logic
- **Operands:** `K` — `12`-bit address (`0000₈`–`7777₈`) in erasable or fixed memory.
- **Addressing Behavior:** Full `12`-bit address space (`EB`, `FB`/`SUPERBNK`, unswitched erasable, or fixed-fixed).
- **Registers Affected:** `A` (`A <- overflow_corrected(A) & (K)`, then sign-extended into `16`-bit `A`).
- **Execution Timing:** `2 MCT` (`23.4375 µs`).
- **Side Effects:** Clears any overflow in `A` before masking (`agc_engine.c:3017-3019`, unless `K < 3` where `16`-bit register AND is performed). Does **not** modify `(K)`.
- **Architectural Restrictions:** `EXTEND = 0` required (with `EXTEND = 1`, `07` encodes `MP`).

## Worked Octal Example

At `EXECUTIVE.agc:170` (`MASK LOW9`, where `LOW9 = 00777₈`): `A = 030142₈` (priority `30₈` + VAC address `0142₈`). `MASK LOW9` (`07xxxx₈`) computes `030142₈ & 00777₈ = 000142₈`, isolating the 9-bit VAC base address for `PUSHLOC`.

## Modern Pseudocode

```python
if K < 3:
    A = A & read_reg_16(K)
else:
    A = sign_extend(overflow_correct(A) & read_mem_15(K))
```

## Related Instructions

- [[AGC Instruction - RAND]] | [[AGC Instruction - WAND]] | [[AGC Instruction - ROR]] | [[AGC Instruction - RXOR]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 EXECUTIVE.agc:170](../../reference/source/agc/Luminary099/EXECUTIVE.agc#L170): `MASK LOW9 # OF THE WORK AREA AND OVERFLOW INDICATOR.` ([[REF-AGC-002]])
- [Comanche055 EXECUTIVE.agc:169](../../reference/source/agc/Comanche055/EXECUTIVE.agc#L169): `MASK LOW9 # OF THE WORK AREA AND OVERFLOW INDICATOR` ([[REF-AGC-001]])
