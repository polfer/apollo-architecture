---
title: AGC Instruction - CA
aliases:
  - CA
  - CAE
  - CAF
  - Clear and Add
tags:
  - apollo
  - agc
  - instruction
  - data-transfer
type: instruction
chapter: null
section: 34 - Instructions and Opcodes
systems:
  - AGC
status: verified
---

# `CA` — Clear and Add

**Navigation:** [[AGC Instruction Set Reference]] | [[AGC Central Registers]] | [[Bibliography Index]]

- **Mnemonic:** `CA` (assembler variants `CAE` enforcing erasable `K`, `CAF` enforcing fixed `K`)
- **Opcode & Encoding:** `030000₈ + K` (binary `011 kkk kkk kkk kkk`), `EXTEND = 0`, no quarter-code.
- **Instruction Class:** Load / Data Transfer
- **Operands:** `K` — `12`-bit address (`0000₈`–`7777₈`) in erasable or fixed memory.
- **Addressing Behavior:** Full `12`-bit address space (`E0`–`E2`, `EB`-switched `1400`–`1777₈`, `FB`/`SUPERBNK`-switched `2000`–`3777₈`, or fixed-fixed `4000`–`7777₈`).
- **Registers Affected:** `A` (`A <- sign_extend((K))`). Note `CA A` (`030000₈`) is `NOOP` in erasable memory!
- **Execution Timing:** `2 MCT` (`23.4375 µs`).
- **Side Effects:** Sign-extends `15`-bit `(K)` into `16`-bit `A` (clearing any prior overflow in `A`). If `K` is an erasable editing register (`0020`–`0023₈`), the destructive-read restore cycle triggers the hardware shift/rotate/edit on `(K)` (`agc_engine.c:2824-2826`)!
- **Architectural Restrictions:** `EXTEND = 0` required (with `EXTEND = 1`, `03` becomes `DCA`).

## Worked Octal Example

At `EXECUTIVE.agc:112` (`CA Q`, assembled as `030002₈`): `Q` holds `004512₈`. Executing `CA Q` copies `004512₈` into `A` (cleared of any overflow), leaving `Q` unchanged.

## Modern Pseudocode

```python
if K == REG_A: pass  # NOOP
else:
    val = read_mem_15(K)  # triggers edit-restore if K in 0o20..0o23
    A = sign_extend_16(val)
```

## Related Instructions

- [[AGC Instruction - CS]] | [[AGC Instruction - DCA]] | [[AGC Instruction - XCH]] | [[AGC Instruction - NOOP]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 EXECUTIVE.agc:112](../../reference/source/agc/Luminary099/EXECUTIVE.agc#L112): `CA Q` ([[REF-AGC-002]])
- [Comanche055 EXECUTIVE.agc:112](../../reference/source/agc/Comanche055/EXECUTIVE.agc#L112): `CA Q` ([[REF-AGC-001]])
