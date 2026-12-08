---
title: AGC Instruction - RXOR
aliases:
  - RXOR
  - Read and XOR Channel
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

# `RXOR` — Read I/O Channel and XOR with `A`

**Navigation:** [[AGC Instruction Set Reference]] | [[AGC IO Channels Reference]] | [[Bibliography Index]]

- **Mnemonic:** `RXOR`
- **Opcode & Encoding:** `EXTEND` (`00006₈`) followed by `006000₈ + KC` (binary `000 110 kkk kkk kkk`), `EXTEND = 1`, Peripheral-Code **`PC = 110₂`**.
- **Instruction Class:** Extended Input/Output & Logic
- **Operands:** `KC` — `9`-bit I/O channel address (`000₈`–`777₈`).
- **Addressing Behavior:** Direct `9`-bit channel space (`001₈`=`L`, `002₈`=`Q`).
- **Registers Affected:** `A` (`A <- sign_extend(overflow_corrected(A) ^ Channel[KC])`). Does not modify `Channel[KC]`.
- **Execution Timing:** `2 MCT` (`23.4375 µs`, `3 MCT` including `EXTEND`).
- **Side Effects:** Enables bit-level comparison or parity/XOR operations between `A` and an I/O channel (or `L`/`Q` via `KC = 001₈`/`002₈`, making `RXOR LCHAN` / `RXOR QCHAN` the fastest register-to-register XOR in the AGC!).
- **Architectural Restrictions:** Requires `EXTEND = 1`.

## Worked Octal Example

At `Comanche055 FRESH_START_AND_RESTART.agc:417`, `A` holds a reference pattern and `L` (`LCHAN`, channel `001₈`) holds the inverted expected bits. `EXTEND; RXOR LCHAN` (`006001₈`) computes `A ^ L`; if all bits disagree, the result is `-0` (`77777₈`), verified cleanly by `CCS`!

## Modern Pseudocode

```python
if KC in (1, 2): A = A ^ read_reg_16(KC)
else: A = sign_extend(overflow_correct(A) ^ io_read(KC))
```

## Related Instructions

- [[AGC Instruction - RAND]] | [[AGC Instruction - ROR]] | [[AGC Instruction - READ]] | [[AGC Instruction - EXTEND]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 INTERPRETER.agc:3037](../../reference/source/agc/Luminary099/INTERPRETER.agc#L3037): `RXOR QCHAN` ([[REF-AGC-002]])
- [Comanche055 FRESH_START_AND_RESTART.agc:417](../../reference/source/agc/Comanche055/FRESH_START_AND_RESTART.agc#L417): `RXOR LCHAN # RESULT MUST BE -0 FOR AGREEMENT.` ([[REF-AGC-001]])
