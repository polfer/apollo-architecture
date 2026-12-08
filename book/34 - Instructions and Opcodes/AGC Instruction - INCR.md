---
title: AGC Instruction - INCR
aliases:
  - INCR
  - Increment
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

# `INCR` — Increment Erasable Memory

**Navigation:** [[AGC Instruction Set Reference]] | [[Ones Complement Fixed-Point Arithmetic]] | [[Bibliography Index]]

- **Mnemonic:** `INCR`
- **Opcode & Encoding:** `024000₈ + K` (binary `010 10 kkk kkk kkk`), `EXTEND = 0`, Quarter-Code **`QC = 10₂`**.
- **Instruction Class:** Arithmetic (Read-Modify-Write)
- **Operands:** `K` — `10`-bit erasable address (`0000₈`–`1777₈`).
- **Addressing Behavior:** Unswitched erasable (`0000`–`1377₈`) or switched erasable via `EB` (`1400`–`1777₈`).
- **Registers Affected:** Memory location `K` only; **`A` is not modified** (unless `K == 0000₈`).
- **Execution Timing:** `2 MCT` (`23.4375 µs`).
- **Side Effects:** Adds `+1` (`00001₈`) in 1's complement to `(K)` in place (`agc_engine.c:2774-2785`). Note that `-0` (`77777₈`) + `1` wraps with end-around carry to `+1` (`00001₈`). If `K` is a timer counter (`TIME3`/`4`/`5`), hardware overflow can set an interrupt request!
- **Architectural Restrictions:** Erasable memory only; `EXTEND = 0` required.

## Worked Octal Example

At `WAITLIST.agc:153` (`INCR Q`), `Q` holds `3114₈`. Executing `INCR Q` (`024002₈`) advances `Q` to `3115₈` in `2 MCT` without touching `A` or `L`, skipping one inline parameter word past the subroutine call.

## Modern Pseudocode

```python
val = add_sp16(POS_ONE, read_e16(K))
write_e(K, overflow_correct(val))  # full 16-bit if K < 3
```

## Related Instructions

- [[AGC Instruction - AUG]] | [[AGC Instruction - DIM]] | [[AGC Instruction - ADS]] | [[AGC Instruction - AD]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 WAITLIST.agc:153](../../reference/source/agc/Luminary099/WAITLIST.agc#L153): `INCR Q # IN WHICH THEY WERE CALLED.` ([[REF-AGC-002]])
- [Comanche055 WAITLIST.agc:167](../../reference/source/agc/Comanche055/WAITLIST.agc#L167): `INCR Q # IN WHICH THEY WERE CALLED.` ([[REF-AGC-001]])
