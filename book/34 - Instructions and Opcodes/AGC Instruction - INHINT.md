---
title: AGC Instruction - INHINT
aliases:
  - INHINT
  - TC 4
  - Inhibit Interrupts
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

# `INHINT` — Inhibit Hardware Interrupts (`TC $4`)

**Navigation:** [[AGC Instruction Set Reference]] | [[AGC Memory Map and Superbank Table]] | [[Bibliography Index]]

- **Mnemonic:** `INHINT` (assembled by `YUL`/`yaYUL` as `TC $4` = **`00004₈`**)
- **Opcode & Encoding:** `00004₈` (binary `000 000 000 000 100`), `EXTEND = 0`.
- **Instruction Class:** Special Interrupt Control / Critical Section Entry
- **Operands:** None (hardware decodes `TC` to erasable address `0004₈`).
- **Addressing Behavior:** Does **not** jump to `0004₈` (`FBANK`) or alter `Q`; increments `Z` normally.
- **Registers Affected:** Internal **`AllowInterrupt`** flip-flop cleared to `0` (`agc_engine.c:2610-2617`).
- **Execution Timing:** `1 MCT` (`11.71875 µs`).
- **Side Effects:** Prevents all maskable hardware interrupts (`T6RUPT`–`HANDRUPT`) until a matching `RELINT` or `GOJAM` restart (`agc_engine.c:2489`). Does **not** stop unprogrammed [[Cycle Stealing]] (`PINC`, `PCDU`, etc.) or `EDRUPT`.
- **Architectural Restrictions:** `EXTEND = 0` required. Critical sections under `INHINT` must remain brief (`< 140 ms` max; hardware **`Rupt Lock`** watchdog triggers `GOJAM` if interrupts stay disabled or locked inside an ISR for `140 ms`, `agc_engine.c:2115-2126`).

## Worked Octal Example

At `EXECUTIVE.agc:37` (`NOVAC INHINT`), entering the Executive disables interrupts immediately (`00004₈`) so `ITEMP1`–`ITEMP6`, `NEWPRIO`, and `PRIORITY` tables cannot be corrupted by a concurrent `T3RUPT` Waitlist task also calling `NOVAC`.

## Modern Pseudocode

```python
allow_interrupt = False  # Enter critical section (cycle stealing still active)
```

## Related Instructions

- [[AGC Instruction - RELINT]] | [[AGC Instruction - RESUME]] | [[AGC Instruction - EDRUPT]] | [[AGC Instruction - TC]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 EXECUTIVE.agc:37](../../reference/source/agc/Luminary099/EXECUTIVE.agc#L37): `NOVAC INHINT` ([[REF-AGC-002]])
- [Comanche055 EXECUTIVE.agc:37](../../reference/source/agc/Comanche055/EXECUTIVE.agc#L37): `NOVAC INHINT` ([[REF-AGC-001]])
