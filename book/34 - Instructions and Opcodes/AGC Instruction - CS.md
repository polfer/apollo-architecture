---
title: AGC Instruction - CS
aliases:
  - CS
  - COM
  - Clear and Subtract
tags:
  - apollo
  - agc
  - instruction
  - arithmetic
  - data-transfer
type: instruction
chapter: null
section: 34 - Instructions and Opcodes
systems:
  - AGC
status: verified
---

# `CS` — Clear and Subtract

**Navigation:** [[AGC Instruction Set Reference]] | [[Ones Complement Fixed-Point Arithmetic]] | [[Bibliography Index]]

- **Mnemonic:** `CS` (pseudo-op `COM` is `CS A`, forming 1's complement `~A`)
- **Opcode & Encoding:** `040000₈ + K` (binary `100 kkk kkk kkk kkk`), `EXTEND = 0`, no quarter-code.
- **Instruction Class:** Load / Negate (1's Complement)
- **Operands:** `K` — `12`-bit address (`0000₈`–`7777₈`) in erasable or fixed memory.
- **Addressing Behavior:** Full `12`-bit address space (`EB`, `FB`/`SUPERBNK`, or unswitched/fixed-fixed).
- **Registers Affected:** `A` (`A <- ~((K))`, 1's complement negation).
- **Execution Timing:** `2 MCT` (`23.4375 µs`).
- **Side Effects:** Loads the bitwise 1's complement of `(K)` into `A` and sign-extends to `16` bits (unless `K == A`, where `COM` complements all `16` bits of `A`). Triggers edit-restore if `K` is `0020`–`0023₈`, and produces a benign transient on the `TC0` line (`TCTransient = 1` in `agc_engine.c:2836`, relevant to `TC Trap` hardware behavior).
- **Architectural Restrictions:** `EXTEND = 0` required (with `EXTEND = 1`, `04` encodes `DCS`).

## Worked Octal Example

At `EXECUTIVE.agc:79` (`CHANG2 CS LOC`), if `LOC = 02431₈` (`000 010 100 011 001₂`), `CS LOC` (`040075₈` assuming `LOC`) sets `A <- ~02431₈ = 75346₈` (`-2431₈` in 1's complement, `175346₈` in 16-bit `A`) to mark an interpretive job asleep.

## Modern Pseudocode

```python
if K == REG_A:
    A = (~A) & 0o177777  # COM
else:
    val = read_mem_15(K)
    A = sign_extend_16((~val) & 0o77777)
```

## Related Instructions

- [[AGC Instruction - CA]] | [[AGC Instruction - DCS]] | [[AGC Instruction - SU]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 EXECUTIVE.agc:79](../../reference/source/agc/Luminary099/EXECUTIVE.agc#L79): `CHANG2 CS LOC # NEGATIVE LOC SHOWS JOB = INTERPRETIVE.` ([[REF-AGC-002]])
- [Comanche055 EXECUTIVE.agc:79](../../reference/source/agc/Comanche055/EXECUTIVE.agc#L79): `CHANG2 CS LOC # NEGATIVE LOC SHOWS JOB = INTERPRETIVE.` ([[REF-AGC-001]])
