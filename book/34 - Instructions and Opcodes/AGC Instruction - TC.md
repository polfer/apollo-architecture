---
title: AGC Instruction - TC
aliases:
  - TC
  - TCR
  - Transfer Control
tags:
  - apollo
  - agc
  - instruction
  - control-flow
type: instruction
chapter: null
section: 34 - Instructions and Opcodes
systems:
  - AGC
status: verified
---

# `TC` — Transfer Control

**Navigation:** [[AGC Instruction Set Reference]] | [[AGC Central Registers]] | [[Bibliography Index]]

- **Mnemonic:** `TC` (alias `TCR` in YUL)
- **Opcode & Encoding:** `00000₈ + K` (binary `000 kkk kkk kkk kkk`), `EXTEND = 0`, no quarter-code. Note special operands `K = 00001₈` (`XLQ`), `00002₈` (`RETURN`), `00003₈` (`RELINT`), `00004₈` (`INHINT`), `00006₈` (`EXTEND`).
- **Instruction Class:** Control Transfer / Subroutine Call
- **Operands:** `K` — `12`-bit address (`0000₈`–`7777₈`), erasable or fixed memory.
- **Addressing Behavior:** Direct `12`-bit address using current `EB` (`1400`–`1777₈`) or `FB`/`SUPERBNK` (`2000`–`3777₈`) if `K` lies in a switched bank; unswitched erasable (`0000`–`1377₈`) or fixed-fixed (`4000`–`7777₈`) otherwise.
- **Registers Affected:** `Q` (receives return address `Z + 1` unless `K == 00002₈` `Q`), `Z` (loaded with `K`).
- **Execution Timing:** `1 MCT` (`11.71875 µs`).
- **Side Effects:** Resets `TC Trap` hardware watchdog (`ExecutedTC = 1`). Special addresses `3`, `4`, `6` do **not** jump or modify `Q`—instead they execute `RELINT`, `INHINT`, or `EXTEND`!
- **Architectural Restrictions:** Cannot be preceded by `EXTEND` (since `EXTEND + 000` encodes `READ`/`WRITE`/etc.). Because `Q` is overwritten on every `TC` (except `TC Q`), nested subroutines must save `Q` (e.g., `QXCH` or `TS ITEMP1`) before calling another `TC`.

## Worked Octal Example

Suppose `Z = 4120₈` contains `TC 4250₈` (`004250₈`):
1. Before execution: `Z` has already advanced to `4121₈` (`NextZ`).
2. `TC` stores `Q <- 4121₈` and sets `Z <- 4250₈`.
3. Execution continues at `4250₈` in `1 MCT`; a subsequent `RETURN` (`TC Q`) jumps back to `4121₈`.

## Modern Pseudocode

```python
if K == 3: allow_interrupt = True
elif K == 4: allow_interrupt = False
elif K == 6: extend_flag = True
else:
    if K != REG_Q:
        Q = Z & 0o177777  # Z already holds PC + 1
    Z = K & 0o7777
```

## Related Instructions

- [[AGC Instruction - TCF]] | [[AGC Instruction - RETURN]] | [[AGC Instruction - XLQ]] | [[AGC Instruction - EXTEND]] | [[AGC Instruction - RELINT]] | [[AGC Instruction - INHINT]] | [[AGC Instruction - QXCH]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 EXECUTIVE.agc:146](../../reference/source/agc/Luminary099/EXECUTIVE.agc#L146): `TC BAILOUT1` (`FINDVAC2` invoking `1201` alarm handler) ([[REF-AGC-002]])
- [Comanche055 EXECUTIVE.agc:145](../../reference/source/agc/Comanche055/EXECUTIVE.agc#L145): `TC BAILOUT` ([[REF-AGC-001]])
