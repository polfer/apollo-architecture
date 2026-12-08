---
title: AGC Instruction - EDRUPT
aliases:
  - EDRUPT
  - Ed Rupt
tags:
  - apollo
  - agc
  - instruction
  - interrupts
  - extended
type: instruction
chapter: null
section: 34 - Instructions and Opcodes
systems:
  - AGC
status: verified
---

# `EDRUPT` — Software-Triggered Interrupt Request

**Navigation:** [[AGC Instruction Set Reference]] | [[AGC Memory Map and Superbank Table]] | [[Bibliography Index]]

- **Mnemonic:** `EDRUPT` (named after designer [[Edward Copps]])
- **Opcode & Encoding:** `EXTEND` (`00006₈`) followed by `007000₈ + KC` (binary `000 111 kkk kkk kkk`, typically `007000₈` or `007000 + addr`), `EXTEND = 1`, Peripheral-Code **`PC = 111₂`**.
- **Instruction Class:** Extended Interrupt Control / Checkout
- **Operands:** `K` (dummy/checkout operand in `yaYUL`, e.g., `EDRUPT MAKERUPT` in `Luminary099`; ignored/zeroed in `blk2` mode).
- **Addressing Behavior:** Does not read or write memory; triggers the interrupt-entry hardware cycle.
- **Registers Affected:** `ZRUPT` (`PC + 1`), `BRUPT` (instruction word), `Z` (jumps to highest pending interrupt vector `4000₈ + 4*i`, or **`0000₈` (`A`)** if no external interrupt is pending!), `InIsr` (`1`), `ExtraCode` (`0`).
- **Execution Timing:** `2 MCT` base + `1 MCT` interrupt vector entry (`3 MCT` = `35.15625 µs` total per `agc_engine.c:507, 2540`).
- **Side Effects:** Forces immediate interrupt-service entry even if `AllowInterrupt == 0` (`INHINT` active!). Designed originally for ground hardware checkout ("Ed's Rupt"), it was also cleverly used in `Luminary099` `Q_R-AXIS_RCS_AUTOPILOT.agc` (`WAITLIST`/`T6RUPT` boundary) to yield cleanly to any higher-priority pending `RUPT`—and if none is pending, to vector to `0000₈` (`A`), which must hold a branch such as `TCF`/`RESUME` (`agc_engine.c:2519-2523`).
- **Architectural Restrictions:** Requires `EXTEND = 1`. If no hardware interrupt is pending, `Z` vectors to `0000₈` (`A`), so `A` must contain a valid instruction before executing `EDRUPT`.

## Worked Octal Example

At [Luminary099 Q_R-AXIS_RCS_AUTOPILOT.agc:859](../../reference/source/agc/Luminary099/Q_R-AXIS_RCS_AUTOPILOT.agc#L859) (`EXTEND; EDRUPT MAKERUPT`):
1. `A` is preloaded with `TCF ...` or `RESUME` via `CAF`.
2. `EDRUPT` sets `ZRUPT <- PC + 1`, `BRUPT <- instruction`, `InIsr <- 1`.
3. If `T6RUPT` is pending, `Z` jumps to `4004₈`; otherwise `Z` jumps to `0000₈` (`A`)!

## Modern Pseudocode

```python
ZRUPT = PC + 1
BRUPT = current_instruction
extend_flag = False
in_isr = True
vec = highest_pending_interrupt_vector()  # 0o4004..0o4050
Z = vec if vec is not None else 0o0000
```

## Related Instructions

- [[AGC Instruction - RESUME]] | [[AGC Instruction - INHINT]] | [[AGC Instruction - RELINT]] | [[AGC Instruction - EXTEND]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 Q_R-AXIS_RCS_AUTOPILOT.agc:859](../../reference/source/agc/Luminary099/Q_R-AXIS_RCS_AUTOPILOT.agc#L859): `EDRUPT MAKERUPT` ([[REF-AGC-002]])
- *(Note: `EDRUPT` does not appear in `Comanche055`.)* ([[REF-AGC-001]])
