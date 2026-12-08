---
title: AGC Instruction - RELINT
aliases:
  - RELINT
  - TC 3
  - Release Interrupts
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

# `RELINT` — Enable Hardware Interrupts (`TC $3`)

**Navigation:** [[AGC Instruction Set Reference]] | [[AGC Memory Map and Superbank Table]] | [[Bibliography Index]]

- **Mnemonic:** `RELINT` (assembled by `YUL`/`yaYUL` as `TC $3` = **`00003₈`**)
- **Opcode & Encoding:** `00003₈` (binary `000 000 000 000 011`), `EXTEND = 0`.
- **Instruction Class:** Special Interrupt Control
- **Operands:** None (hardware decodes `TC` to erasable address `0003₈`).
- **Addressing Behavior:** Does **not** branch to `0003₈` (`EBANK`) or overwrite `Q`; increments `Z` normally.
- **Registers Affected:** Internal **`AllowInterrupt`** flip-flop set to `1` (`agc_engine.c:2602-2609`).
- **Execution Timing:** `1 MCT` (`11.71875 µs`).
- **Side Effects:** Enables pending hardware interrupts (`T6RUPT`–`HANDRUPT`) starting **after** the instruction immediately following `RELINT` (`Instruction != 3` guard in `agc_engine.c:2491` — note that interrupts remain inhibited if `InIsr == 1` or if `A` currently contains overflow!).
- **Architectural Restrictions:** `EXTEND = 0` required. Should be paired cleanly with `INHINT` around critical sections modifying `PHASE` tables, `NEWJOB`, or `Waitlist` queues.

## Worked Octal Example

At `EXECUTIVE.agc:268` (`ENDPRCHG RELINT; DXCH LOC; EXTEND; BZMF +2; DTCB`): after completing an atomic `CHANJOB` Core Set swap under `INHINT`, `RELINT` (`00003₈`) re-enables interrupts so normal `T3RUPT`/`T5RUPT`/`T6RUPT` servicing resumes as the winning job starts.

## Modern Pseudocode

```python
allow_interrupt = True
# Pending interrupts service after next instruction (if not in_isr and no A overflow)
```

## Related Instructions

- [[AGC Instruction - INHINT]] | [[AGC Instruction - RESUME]] | [[AGC Instruction - EDRUPT]] | [[AGC Instruction - TC]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 EXECUTIVE.agc:268](../../reference/source/agc/Luminary099/EXECUTIVE.agc#L268): `ENDPRCHG RELINT` ([[REF-AGC-002]])
- [Comanche055 EXECUTIVE.agc:265](../../reference/source/agc/Comanche055/EXECUTIVE.agc#L265): `ENDPRCHG RELINT` ([[REF-AGC-001]])
