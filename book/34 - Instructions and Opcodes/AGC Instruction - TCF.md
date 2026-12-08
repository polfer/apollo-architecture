---
title: AGC Instruction - TCF
aliases:
  - TCF
  - Transfer Control to Fixed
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

# `TCF` — Transfer Control to Fixed

**Navigation:** [[AGC Instruction Set Reference]] | [[AGC Memory Map and Superbank Table]] | [[Bibliography Index]]

- **Mnemonic:** `TCF` (in `yaYUL` `ParseTCF`, a bare `TCF` with no operand assembles as `TCF +0`, whereas the `NOOP` pseudo-op in fixed memory assembles as `TCF +1`)
- **Opcode & Encoding:** `010000₈ + K` where `QC != 00₂` (`012000₈`–`017777₈`, binary `001 qq kkk kkk kkk` with `qq in {01, 10, 11}`). `EXTEND = 0`.
- **Instruction Class:** Unconditional Branch (Fixed Memory Only)
- **Operands:** `K` — `12`-bit fixed memory address (`2000₈`–`7777₈`).
- **Addressing Behavior:** Fixed-switchable (`2000`–`3777₈` via current `FB`/`SUPERBNK`) or fixed-fixed (`4000`–`7777₈`). Why `QC != 0`? Because fixed memory starts at `2000₈` (`bit 11 = 1` or `bit 12 = 1`), leaving `QC = 00₂` (`0000`–`1777₈`) free for `CCS`!
- **Registers Affected:** `Z` only (`Z <- K`). Does **not** alter `Q`!
- **Execution Timing:** `1 MCT` (`11.71875 µs`).
- **Side Effects:** Preserves `Q` (critical inside subroutines and ISRs that must not clobber `Q`); clears `TC Trap` (`ExecutedTC = 1`).
- **Architectural Restrictions:** Target `K` **must** reside in fixed memory (`2000₈`–`7777₈`); cannot jump to erasable memory (`< 2000₈`, which would decode as `CCS`). `EXTEND = 0` required (with `EXTEND = 1`, `QC != 0` under opcode `01` encodes `BZF`).

## Worked Octal Example

At `EXECUTIVE.agc:48`, `TCF NOVAC2` jumps to `NOVAC2` (suppose `NOVAC2` is at `FB = 01`, address `2142₈`). The assembled word is `010000₈ | 02142₈ = 012142₈` (`QC = 01₂`). `Z` becomes `2142₈` in `11.7 µs` while `Q` retains `NOVAC`'s caller return address.

## Modern Pseudocode

```python
assert 0o2000 <= K <= 0o7777
Z = K  # Q is untouched
```

## Related Instructions

- [[AGC Instruction - TC]] | [[AGC Instruction - BZF]] | [[AGC Instruction - BZMF]] | [[AGC Instruction - NOOP]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 EXECUTIVE.agc:48](../../reference/source/agc/Luminary099/EXECUTIVE.agc#L48): `TCF NOVAC2 # ENTER EXECUTIVE BANK.` ([[REF-AGC-002]])
- [Comanche055 EXECUTIVE.agc:48](../../reference/source/agc/Comanche055/EXECUTIVE.agc#L48): `TCF NOVAC2 # ENTER EXECUTIVE BANK.` ([[REF-AGC-001]])
