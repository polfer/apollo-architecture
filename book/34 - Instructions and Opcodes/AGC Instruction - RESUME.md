---
title: AGC Instruction - RESUME
aliases:
  - RESUME
  - INDEX 17
  - Return from Interrupt
tags:
  - apollo
  - agc
  - instruction
  - interrupts
  - pseudo-op
type: instruction
chapter: null
section: 34 - Instructions and Opcodes
systems:
  - AGC
status: verified
---

# `RESUME` — Return from Interrupt (`INDEX $17`)

**Navigation:** [[AGC Instruction Set Reference]] | [[AGC Central Registers]] | [[Bibliography Index]]

- **Mnemonic:** `RESUME` (assembled by `YUL`/`yaYUL` as `INDEX $17` = **`50017₈`**)
- **Opcode & Encoding:** `50017₈` (binary `101 00 000 000 1111`), `EXTEND = 0`. Address `0017₈` is register **`BRUPT`**.
- **Instruction Class:** Special Interrupt Return
- **Operands:** None.
- **Addressing Behavior:** Hardware intercepts `INDEX 0017₈` (`EXTEND = 0`) to restore interrupted execution rather than indexing.
- **Registers Affected:** `InIsr` (`<- 0`), `Z` (`<- ZRUPT - 1`), `SubstituteInstruction` (`<- 1`, causing next cycle to execute `BRUPT` instead of reading `[Z]`) (`agc_engine.c:2874-2882`).
- **Execution Timing:** `2 MCT` (`23.4375 µs`).
- **Side Effects:** Clears ISR state (`InIsr = 0`) and re-executes the exact pre-indexed instruction word captured in `BRUPT` when the interrupt occurred, then continues at `ZRUPT`! Crucially, **`RESUME` does NOT restore `A`, `L`, `Q`, or `BB`**—the ISR itself must save/restore `ARUPT`, `LRUPT`, `QRUPT`, and `BBRUPT`!
- **Architectural Restrictions:** `EXTEND = 0` required. Cleverly, `WHIMPER` (`ALARM_AND_ABORT.agc:144-149`) also abuses `RESUME` outside an ISR by loading `ENEMA` jump instructions into `BRUPT` (`TS BRUPT; RESUME`) to exit an arbitrary interrupt/non-interrupt context cleanly into `BAILOUT` restart!

## Worked Octal Example

At `WAITLIST.agc:439` (`TASKOVER` epilogue): after restoring `BBRUPT`, `QRUPT`, `LRUPT`, and `ARUPT` via `DXCH`, `RESUME` (`50017₈`) clears `InIsr`, sets `Z <- ZRUPT - 1`, and substitutes `BRUPT`, seamlessly resuming the interrupted Executive job.

## Modern Pseudocode

```python
in_isr = False
Z = ZRUPT - 1
substitute_instruction = True  # next cycle executes BRUPT
```

## Related Instructions

- [[AGC Instruction - EDRUPT]] | [[AGC Instruction - INDEX]] | [[AGC Instruction - INHINT]] | [[AGC Instruction - RELINT]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 WAITLIST.agc:439](../../reference/source/agc/Luminary099/WAITLIST.agc#L439): `RESUME` ([[REF-AGC-002]])
- [Comanche055 WAITLIST.agc:438](../../reference/source/agc/Comanche055/WAITLIST.agc#L438): `RESUME` ([[REF-AGC-001]])
