---
title: AGC Instruction - ROR
aliases:
  - ROR
  - WOR
  - Read and OR Channel
  - Write and OR Channel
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

# `ROR` (and `WOR`) — Read/Write OR with I/O Channel

**Navigation:** [[AGC Instruction Set Reference]] | [[AGC IO Channels Reference]] | [[Bibliography Index]]

- **Mnemonic:** `ROR` (sibling write-back form **`WOR`** shares the same structure with `PC = 101₂`)
- **Opcode & Encoding:** `EXTEND` (`00006₈`) followed by `004000₈ + KC` (`ROR`, **`PC = 100₂`**) or `005000₈ + KC` (`WOR`, **`PC = 101₂`**), binary `000 100 kkk kkk kkk` / `000 101 kkk kkk kkk`.
- **Instruction Class:** Extended Input/Output & Logic
- **Operands:** `KC` — `9`-bit I/O channel address (`000₈`–`777₈`).
- **Addressing Behavior:** Direct `9`-bit channel space (`001₈`=`L`, `002₈`=`Q`).
- **Registers Affected:** `A` (`A <- sign_extend(overflow_corrected(A) | Channel[KC])`); **`WOR`** additionally writes the OR'd result back to `Channel[KC]`.
- **Execution Timing:** `2 MCT` (`23.4375 µs`, `3 MCT` including `EXTEND`).
- **Side Effects:** `ROR` non-destructively merges `Channel[KC]` bits into `A` (ubiquitously used with `SUPERBNK` `Channel 7` to pack current Superbank bits into `BBCON` before a job switch!); `WOR` atomically sets discrete output bits in a channel without clearing sibling bits.
- **Architectural Restrictions:** Requires `EXTEND = 1`.

## Worked Octal Example

At `EXECUTIVE.agc:216` (`CAE BANKSET; EXTEND; ROR SUPERBNK`): `A` holds `BBANK` (`bits 15–11` = `FB`, `bits 3–1` = `EB`), and `Channel 7` (`SUPERBNK`) holds `0100₈` (`SB = 1`). `ROR SUPERBNK` (`004007₈`) sets bit `7` in `A`, forming a complete `BBCON` without altering `Channel 7`.

## Modern Pseudocode

```python
# ROR:
A = sign_extend(overflow_correct(A) | io_read(KC))
# WOR (PC=101):
# val = overflow_correct(A) | io_read(KC); io_write(KC, val); A = sign_extend(val)
```

## Related Instructions

- [[AGC Instruction - RAND]] | [[AGC Instruction - WAND]] | [[AGC Instruction - RXOR]] | [[AGC Instruction - READ]] | [[AGC Instruction - WRITE]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 EXECUTIVE.agc:216](../../reference/source/agc/Luminary099/EXECUTIVE.agc#L216): `ROR SUPERBNK # PICK UP CURRENT SBANK FOR BBCON` ([[REF-AGC-002]])
- [Comanche055 EXECUTIVE.agc:213](../../reference/source/agc/Comanche055/EXECUTIVE.agc#L213): `ROR SUPERBNK # PICK UP CURRENT SBANK FOR BBCON` ([[REF-AGC-001]])
- (`WOR` example: [Luminary099 DAPIDLER_PROGRAM.agc:425](../../reference/source/agc/Luminary099/DAPIDLER_PROGRAM.agc#L425): `WOR CHAN12`)
