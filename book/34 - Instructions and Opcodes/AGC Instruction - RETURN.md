---
title: AGC Instruction - RETURN
aliases:
  - RETURN
  - TC Q
  - Subroutine Return
tags:
  - apollo
  - agc
  - instruction
  - control-flow
  - pseudo-op
type: instruction
chapter: null
section: 34 - Instructions and Opcodes
systems:
  - AGC
status: verified
---

# `RETURN` — Return from Subroutine (`TC Q`)

**Navigation:** [[AGC Instruction Set Reference]] | [[AGC Central Registers]] | [[Bibliography Index]]

- **Mnemonic:** `RETURN` (assembled by `YUL`/`yaYUL` `Pass.c:329` as **`TC Q`** = **`00002₈`**)
- **Opcode & Encoding:** `00002₈` (binary `000 000 000 000 010`), `EXTEND = 0`.
- **Instruction Class:** Pseudo-Op / Subroutine Return
- **Operands:** None (targets register `Q` at `0002₈`).
- **Addressing Behavior:** Sets `Z <- 0002₈` (`Q`). In Block II AGC hardware (`agc_engine.c:2628-2630`), register `Q` (`0002₈`) holds the `15`-bit return address (`Z + 1`, whose top `3` bits are `000₂`, matching the **`TC`** opcode). When the subroutine executes `RETURN` (`TC Q` = `00002₈`), the CPU sets `Z <- 0002₈` while suppressing the usual writeback of `Z + 1` into `Q` (`if (ValueK != RegQ)`). On the very next cycle, the CPU fetches the word stored in `Q`—which decodes as `TC return_addr` (`00000₈ | return_addr`)—and transfers control back to the caller!
- **Registers Affected:** `Z` (`<- 0002₈`, then `<- return_addr`), `Q` (preserved across `TC Q`, then overwritten with `0003₈` when `Q`'s `TC return_addr` executes).
- **Execution Timing:** `1 MCT` for `TC Q` (`11.71875 µs`) + `1 MCT` to execute the `TC return_addr` stored in `Q` = **`2 MCT` (`23.4375 µs`)** end-to-end (`agc_engine.c:2628-2633`).
- **Side Effects:** Because `Q` holds `return_addr` encoded with `000` top bits (`TC`), executing `Q` jumps to `return_addr` and leaves `0003₈` in `Q` (`2 + 1`!). Notice also that a subroutine can return to `call + 2` or `call + 3` by simply calling `INCR Q` or `INDEX Q` before `RETURN`!
- **Architectural Restrictions:** `EXTEND = 0` required. Assumes `Q` still holds a valid `12`-bit return address (`0000`–`7777₈`, top `3` bits `000₂` = `TC`) in the active bank! Cannot return across fixed banks (`FBANK`); cross-bank returns use `SWRETURN` / `DTCB` (`DXCH Z`).

## Worked Octal Example

At [Luminary099 DAPIDLER_PROGRAM.agc:63](../../reference/source/agc/Luminary099/DAPIDLER_PROGRAM.agc#L63) (`RETURN`, assembled as `00002₈`):
1. Caller at `2410₈` executed `TC SUBR`, leaving `Q = 002411₈` (`= TC 2411₈`).
2. `SUBR` finishes and executes `RETURN` (`TC Q` = `00002₈`): `Z` becomes `0002₈` without overwriting `Q` (`1 MCT`).
3. Hardware fetches `002411₈` from `Q`, executes `TC 2411₈`, and resumes caller at `2411₈` (`+1 MCT` = `2 MCT` total).

## Modern Pseudocode

```python
# TC Q (0o00002)
Z = 0o0002        # Do not overwrite Q
# Next MCT fetches Q (= 0o00000 | return_addr = TC return_addr) -> Z = return_addr
```

## Related Instructions

- [[AGC Instruction - TC]] | [[AGC Instruction - XLQ]] | [[AGC Instruction - QXCH]] | [[AGC Instruction - DXCH]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 DAPIDLER_PROGRAM.agc:63](../../reference/source/agc/Luminary099/DAPIDLER_PROGRAM.agc#L63): `RETURN` ([[REF-AGC-002]])
- [Comanche055 INTER-BANK_COMMUNICATION.agc:102](../../reference/source/agc/Comanche055/INTER-BANK_COMMUNICATION.agc#L102): `RETURN` ([[REF-AGC-001]])
