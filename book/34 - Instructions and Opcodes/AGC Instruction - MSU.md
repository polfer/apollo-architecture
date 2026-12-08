---
title: AGC Instruction - MSU
aliases:
  - MSU
  - Modular Subtract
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

# `MSU` — Modular Subtract (2's Complement Difference)

**Navigation:** [[AGC Instruction Set Reference]] | [[Ones Complement Fixed-Point Arithmetic]] | [[Bibliography Index]]

- **Mnemonic:** `MSU`
- **Opcode & Encoding:** `EXTEND` (`00006₈`) followed by `020000₈ + K` (binary `010 000 kkk kkk kkk`), `EXTEND = 1`, Quarter-Code **`QC = 00₂`**.
- **Instruction Class:** Extended Arithmetic (2's Complement Modular)
- **Operands:** `K` — `10`-bit erasable address (`0000₈`–`1777₈`).
- **Addressing Behavior:** Unswitched or `EB`-switched erasable memory (`< 2000₈`).
- **Registers Affected:** `A` (`A <- (A_15 - K_15) mod 2^15`, then converted back to 1's complement via hardware end-around borrow adjustment).
- **Execution Timing:** `2 MCT` (`23.4375 µs`, `3 MCT` including `EXTEND`).
- **Side Effects:** Computes `(overflow_corrected(A) + (~K & 077777₈) + 1)` (true `15`-bit **2's complement** subtraction, without end-around carry wraparound on unsigned wrap!), then sign-extends bit `15` to `16` and subtracts `1` if negative (`agc_engine.c:3224-3251`). Designed specifically to subtract **2's complement `CDU` angle counters** (`CDUX/Y/Z/T/S`, which wrap cleanly across `360° -> 0°` in 15-bit 2's complement) and yield a signed **1's complement** angular error in `A`!
- **Architectural Restrictions:** Requires `EXTEND = 1`; erasable memory only (`K < 2000₈`).

## Worked Octal Example

At [Luminary099 P20-P25.agc:1983](../../reference/source/agc/Luminary099/P20-P25.agc#L1983) (`EXTEND; MSU CDUT`): if desired angle `A = 00010₈` and `CDUT = 77770₈` (just below `360°`, `-8` LSBs in 2's complement), 2's complement difference is `00010₈ - 77770₈ = +00020₈` (`+16` LSBs in 1's complement) with zero `±0` wrap error!

## Modern Pseudocode

```python
ui = overflow_correct(A) & 0o77777
uj = (~read_e(K)) & 0o77777
diff = ui + uj + 1  # 2's complement subtraction
if diff & 0o40000:
    diff = (diff | 0o100000) - 1
A = sign_extend(diff & 0o77777)
```

## Related Instructions

- [[AGC Instruction - SU]] | [[AGC Instruction - AD]] | [[AGC Instruction - EXTEND]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 P20-P25.agc:1983](../../reference/source/agc/Luminary099/P20-P25.agc#L1983): `MSU CDUT` ([[REF-AGC-002]])
- [Comanche055 P20-P25.agc:475](../../reference/source/agc/Comanche055/P20-P25.agc#L475): `MSU L # CONNECTS TRUNBIAS FROM 2'S TO 1'S` ([[REF-AGC-001]])
