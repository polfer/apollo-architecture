---
title: AGC Instruction - READ
aliases:
  - READ
  - Read IO Channel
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

# `READ` — Read I/O Channel into `A`

**Navigation:** [[AGC Instruction Set Reference]] | [[AGC IO Channels Reference]] | [[Bibliography Index]]

- **Mnemonic:** `READ`
- **Opcode & Encoding:** `EXTEND` (`00006₈`) followed by `000000₈ + KC` (binary `000 000 kkk kkk kkk`), `EXTEND = 1`, Peripheral-Code **`PC = 000₂`**.
- **Instruction Class:** Extended Input/Output
- **Operands:** `KC` — `9`-bit I/O channel address (`000₈`–`777₈`).
- **Addressing Behavior:** Directly addresses `512` I/O channels (channels `001₈` and `002₈` alias `L` and `Q` in central registers).
- **Registers Affected:** `A` (`A <- sign_extend(InputChannel[KC])`).
- **Execution Timing:** `2 MCT` (`23.4375 µs`, plus `1 MCT` for preceding `EXTEND` = `3 MCT` total).
- **Side Effects:** Overwrites `A` (clearing any prior overflow). Note that input channels `030₈`–`033₈` are **active-low** (`0` = asserted), so software frequently masks or complements after `READ`.
- **Architectural Restrictions:** Requires `EXTEND = 1`; channel `000₈` is only valid when indexed (`INPUT_OUTPUT_CHANNEL_BIT_DESCRIPTIONS.agc:154`).

## Worked Octal Example

At `PINBALL_GAME_BUTTONS_AND_LIGHTS.agc:1306` (`INDEX MPAC; READ 0`): `MPAC` holds channel number `0033₈` (`CHAN33`). `INDEX` modifies `READ 0` (`000000₈`) into `READ 0033₈` (`000033₈`), loading the 15-bit status flags of `Channel 33` into `A`.

## Modern Pseudocode

```python
if KC in (1, 2): A = read_reg_16(KC)
else: A = sign_extend(io_read(KC))
```

## Related Instructions

- [[AGC Instruction - WRITE]] | [[AGC Instruction - RAND]] | [[AGC Instruction - ROR]] | [[AGC Instruction - RXOR]] | [[AGC Instruction - EXTEND]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 PINBALL_GAME_BUTTONS_AND_LIGHTS.agc:1306](../../reference/source/agc/Luminary099/PINBALL_GAME_BUTTONS_AND_LIGHTS.agc#L1306): `READ 0` ([[REF-AGC-002]])
- [Comanche055 PINBALL_GAME_BUTTONS_AND_LIGHTS.agc:1266](../../reference/source/agc/Comanche055/PINBALL_GAME_BUTTONS_AND_LIGHTS.agc#L1266): `READ 0` ([[REF-AGC-001]])
