---
title: AGC Instruction - WRITE
aliases:
  - WRITE
  - Write IO Channel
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

# `WRITE` — Write `A` to I/O Channel

**Navigation:** [[AGC Instruction Set Reference]] | [[AGC IO Channels Reference]] | [[Bibliography Index]]

- **Mnemonic:** `WRITE`
- **Opcode & Encoding:** `EXTEND` (`00006₈`) followed by `001000₈ + KC` (binary `000 001 kkk kkk kkk`), `EXTEND = 1`, Peripheral-Code **`PC = 001₂`**.
- **Instruction Class:** Extended Input/Output
- **Operands:** `KC` — `9`-bit I/O channel address (`000₈`–`777₈`).
- **Addressing Behavior:** Directly addresses `512` I/O channels (`KC = 1, 2` write directly to `L, Q`).
- **Registers Affected:** Output channel `KC` (or `L`/`Q` if `KC in {1, 2}`); `A` is preserved.
- **Execution Timing:** `2 MCT` (`23.4375 µs`, `3 MCT` including `EXTEND`).
- **Side Effects:** Writes `overflow_corrected(A)` (`15`-bit) to channel `KC`. Special hardware latches: writing `Channel 33` resets latch bits `15–11` (`agc_engine.c:621-637`), writing `Channel 77` clears alarm latches (unless Night Watchman holds its bit for `1.28 s`), and writing `Channel 34`+`35` schedules `DOWNRUPT` (`20 ms`).
- **Architectural Restrictions:** Requires `EXTEND = 1`.

## Worked Octal Example

At `EXECUTIVE.agc:224` (`CAE BANKSET; EXTEND; WRITE SUPERBNK`), `A` holds the new job's `BBCON` (`bits 7–5` = superbank bits). `WRITE SUPERBNK` (`001007₈` preceded by `000006₈`) updates `Channel 7` (`007₈`) so subsequent `2000`–`3777₈` fetches reach the correct Superbank.

## Modern Pseudocode

```python
if KC in (1, 2): write_reg_16(KC, A)
else: io_write(KC, overflow_correct(A))
```

## Related Instructions

- [[AGC Instruction - READ]] | [[AGC Instruction - WAND]] | [[AGC Instruction - ROR]] | [[AGC Instruction - EXTEND]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 EXECUTIVE.agc:224](../../reference/source/agc/Luminary099/EXECUTIVE.agc#L224): `WRITE SUPERBNK # SET SBANK FOR NEW JOB.` ([[REF-AGC-002]])
- [Comanche055 EXECUTIVE.agc:221](../../reference/source/agc/Comanche055/EXECUTIVE.agc#L221): `WRITE SUPERBNK # SET SBANK FOR NEW JOB.` ([[REF-AGC-001]])
