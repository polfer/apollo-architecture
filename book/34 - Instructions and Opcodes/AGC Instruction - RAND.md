---
title: AGC Instruction - RAND
aliases:
  - RAND
  - Read and AND Channel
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

# `RAND` — Read I/O Channel and AND with `A`

**Navigation:** [[AGC Instruction Set Reference]] | [[AGC IO Channels Reference]] | [[Bibliography Index]]

- **Mnemonic:** `RAND`
- **Opcode & Encoding:** `EXTEND` (`00006₈`) followed by `002000₈ + KC` (binary `000 010 kkk kkk kkk`), `EXTEND = 1`, Peripheral-Code **`PC = 010₂`**.
- **Instruction Class:** Extended Input/Output & Logic
- **Operands:** `KC` — `9`-bit I/O channel address (`000₈`–`777₈`).
- **Addressing Behavior:** Direct `9`-bit channel space (`001₈`=`L`, `002₈`=`Q`).
- **Registers Affected:** `A` (`A <- sign_extend(overflow_corrected(A) & InputChannel[KC])`). Does **not** write back to channel `KC`!
- **Execution Timing:** `2 MCT` (`23.4375 µs`, `3 MCT` including `EXTEND`).
- **Side Effects:** Tests specific channel bits non-destructively in a single instruction after loading a bitmask (e.g., `BIT5`) into `A`, clearing overflow in `A`.
- **Architectural Restrictions:** Requires `EXTEND = 1`.

## Worked Octal Example

At `THE_LUNAR_LANDING.agc:241` (`CA BIT5; EXTEND; RAND CHAN33`), `A = 000020₈` (`BIT5` = `LR RANGE DATA GOOD`). `RAND CHAN33` (`002033₈`) sets `A <- 000020₈ & InputChannel[033₈]`, letting `BZF` test immediately whether bit `5` of `Channel 33` is `0` (active-low!).

## Modern Pseudocode

```python
if KC in (1, 2): A = A & read_reg_16(KC)
else: A = sign_extend(overflow_correct(A) & io_read(KC))
```

## Related Instructions

- [[AGC Instruction - WAND]] | [[AGC Instruction - READ]] | [[AGC Instruction - ROR]] | [[AGC Instruction - MASK]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 THE_LUNAR_LANDING.agc:241](../../reference/source/agc/Luminary099/THE_LUNAR_LANDING.agc#L241): `RAND CHAN33` ([[REF-AGC-002]])
- [Comanche055 PINBALL_GAME_BUTTONS_AND_LIGHTS.agc:3702](../../reference/source/agc/Comanche055/PINBALL_GAME_BUTTONS_AND_LIGHTS.agc#L3702): `RAND CHAN12` ([[REF-AGC-001]])
