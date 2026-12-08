---
title: AGC Instruction - WAND
aliases:
  - WAND
  - Write and AND Channel
tags:
  - apollo
  - agc
  - instruction
  - io
  - extended
type: instruction
chapter: null
section: 34 - Instructions and Opcodes
systems:
  - AGC
status: verified
---

# `WAND` — Read, AND with `A`, and Write I/O Channel

**Navigation:** [[AGC Instruction Set Reference]] | [[AGC IO Channels Reference]] | [[Bibliography Index]]

- **Mnemonic:** `WAND`
- **Opcode & Encoding:** `EXTEND` (`00006₈`) followed by `003000₈ + KC` (binary `000 011 kkk kkk kkk`), `EXTEND = 1`, Peripheral-Code **`PC = 011₂`**.
- **Instruction Class:** Extended Input/Output Read-Modify-Write
- **Operands:** `KC` — `9`-bit I/O channel address (`000₈`–`777₈`).
- **Addressing Behavior:** Direct `9`-bit channel space (`001₈`=`L`, `002₈`=`Q`).
- **Registers Affected:** `A` and I/O channel `KC` (both receive `overflow_corrected(A) & Channel[KC]`).
- **Execution Timing:** `2 MCT` (`23.4375 µs`, `3 MCT` including `EXTEND`).
- **Side Effects:** Atomically clears discrete output bits in channel `KC` without disturbing other bits in the same channel (e.g., turning off `COMP ACTY` bit `2` in `DSALMOUT` while preserving `TEMP`, `KEY REL`, or engine discretes).
- **Architectural Restrictions:** Requires `EXTEND = 1`.

## Worked Octal Example

At `EXECUTIVE.agc:469` (`CS BIT2; EXTEND; WAND DSALMOUT`): `A` holds `~000002₈ = 77775₈`. `WAND DSALMOUT` (`003011₈`) clears bit `2` (`COMP ACTY` green lamp) in `Channel 11` (`DSALMOUT`) while leaving every other lamp/engine bit untouched.

## Modern Pseudocode

```python
if KC in (1, 2):
    val = A & read_reg_16(KC)
    write_reg_16(KC, val)
    A = val
else:
    val = overflow_correct(A) & io_read(KC)
    io_write(KC, val)
    A = sign_extend(val)
```

## Related Instructions

- [[AGC Instruction - RAND]] | [[AGC Instruction - ROR]] | [[AGC Instruction - WRITE]] | [[AGC Instruction - EXTEND]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 EXECUTIVE.agc:469](../../reference/source/agc/Luminary099/EXECUTIVE.agc#L469): `WAND DSALMOUT` ([[REF-AGC-002]])
- [Comanche055 EXECUTIVE.agc:460](../../reference/source/agc/Comanche055/EXECUTIVE.agc#L460): `WAND DSALMOUT` ([[REF-AGC-001]])
