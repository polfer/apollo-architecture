---
title: AGC Instruction - AUG
aliases:
  - AUG
  - Augment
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

# `AUG` — Augment Magnitude Away from Zero

**Navigation:** [[AGC Instruction Set Reference]] | [[Ones Complement Fixed-Point Arithmetic]] | [[Bibliography Index]]

- **Mnemonic:** `AUG`
- **Opcode & Encoding:** `EXTEND` (`00006₈`) followed by `024000₈ + K` (binary `010 100 kkk kkk kkk`), `EXTEND = 1`, Quarter-Code **`QC = 10₂`**.
- **Instruction Class:** Extended Arithmetic (Read-Modify-Write)
- **Operands:** `K` — `10`-bit erasable address (`0000₈`–`1777₈`).
- **Addressing Behavior:** Unswitched or `EB`-switched erasable memory (`< 2000₈`).
- **Registers Affected:** Memory location `K` only (`A` is untouched unless `K == 0000₈`).
- **Execution Timing:** `2 MCT` (`23.4375 µs`, `3 MCT` including `EXTEND`).
- **Side Effects:** Adds `+1` (`00001₈`) if `(K)` is positive (including `+0` -> `+1`), or `-1` (`77776₈`) if `(K)` is negative (including `-0` -> `-1`), moving `(K)` **away from zero by `1`** without disturbing `A` (`agc_engine.c:3281-3301`). If `K` is a counter register (`TIME3`/`4`/`5`), overflow triggers an interrupt request.
- **Architectural Restrictions:** Requires `EXTEND = 1`; erasable memory only (`K < 2000₈`).

## Worked Octal Example

At [Luminary099 INTERPRETER.agc:829](../../reference/source/agc/Luminary099/INTERPRETER.agc#L829) (`EXTEND; AUG A # FORCE OVERFLOW.`): if `A` holds `037777₈` (`+MAX`), `AUG A` (`024000₈`) adds `+1`, yielding `040000₈` (positive overflow!) in `A`—or if `A = 040000₈` (`-MAX` in 15 bits -> sign bit `1`, extended `140000₈`), adds `-1` (`77776₈`), forcing negative overflow (`137777₈`)!

## Modern Pseudocode

```python
val = read_e16(K)
inc = POS_ONE if (val & 0o100000) == 0 else NEG_ONE
res = add_sp16(inc, val)
write_e(K, overflow_correct(res))  # full 16-bit if K < 3
```

## Related Instructions

- [[AGC Instruction - DIM]] | [[AGC Instruction - INCR]] | [[AGC Instruction - AD]] | [[AGC Instruction - EXTEND]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 INTERPRETER.agc:829](../../reference/source/agc/Luminary099/INTERPRETER.agc#L829): `AUG A # FORCE OVERFLOW.` ([[REF-AGC-002]])
- [Comanche055 INTERPRETER.agc:836](../../reference/source/agc/Comanche055/INTERPRETER.agc#L836): `AUG A` ([[REF-AGC-001]])
