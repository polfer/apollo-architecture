---
title: AGC Instruction - DIM
aliases:
  - DIM
  - Diminish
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

# `DIM` — Diminish Magnitude Toward Zero

**Navigation:** [[AGC Instruction Set Reference]] | [[Ones Complement Fixed-Point Arithmetic]] | [[Bibliography Index]]

- **Mnemonic:** `DIM`
- **Opcode & Encoding:** `EXTEND` (`00006₈`) followed by `026000₈ + K` (binary `010 110 kkk kkk kkk`), `EXTEND = 1`, Quarter-Code **`QC = 11₂`**.
- **Instruction Class:** Extended Arithmetic (Read-Modify-Write)
- **Operands:** `K` — `10`-bit erasable address (`0000₈`–`1777₈`).
- **Addressing Behavior:** Unswitched or `EB`-switched erasable memory (`< 2000₈`).
- **Registers Affected:** Memory location `K` only (`A` is untouched unless `K == 0000₈`).
- **Execution Timing:** `2 MCT` (`23.4375 µs`, `3 MCT` including `EXTEND`).
- **Side Effects:** Moves `(K)` **toward zero by `1`** (`-1` if positive non-zero, `+1` if negative non-zero). If `(K)` is already `+0` (`00000₈`) or `-0` (`77777₈`), `DIM` leaves `(K)` unchanged (`agc_engine.c:3314-3324`). Ideal for decrementing signed or unsigned loop counters without risking wraparound!
- **Architectural Restrictions:** Requires `EXTEND = 1`; erasable memory only (`K < 2000₈`).

## Worked Octal Example

At `PINBALL_GAME_BUTTONS_AND_LIGHTS.agc:774` (`EXTEND; DIM VERBREG`): if `VERBREG = 00025₈` (`21` decimal), `DIM VERBREG` decrements it in place to `00024₈` (`20` decimal) without clobbering `A`. If `VERBREG` were already `+0`, it remains `+0`.

## Modern Pseudocode

```python
val = read_e16(K)
if val not in (POS_ZERO_16, NEG_ZERO_16):
    inc = NEG_ONE if (val & 0o100000) == 0 else POS_ONE
    write_e(K, overflow_correct(add_sp16(inc, val)))
```

## Related Instructions

- [[AGC Instruction - AUG]] | [[AGC Instruction - INCR]] | [[AGC Instruction - CCS]] | [[AGC Instruction - EXTEND]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 PINBALL_GAME_BUTTONS_AND_LIGHTS.agc:774](../../reference/source/agc/Luminary099/PINBALL_GAME_BUTTONS_AND_LIGHTS.agc#L774): `DIM VERBREG # DECREMENT VERB AND RE-DISPLAY` ([[REF-AGC-002]])
- [Comanche055 PINBALL_GAME_BUTTONS_AND_LIGHTS.agc:722](../../reference/source/agc/Comanche055/PINBALL_GAME_BUTTONS_AND_LIGHTS.agc#L722): `DIM VERBREG # DECREMENT VERB AND RE-DISPLAY` ([[REF-AGC-001]])
