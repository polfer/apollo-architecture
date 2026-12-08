---
title: AGC Instruction - BZMF
aliases:
  - BZMF
  - Branch Zero or Minus to Fixed
tags:
  - apollo
  - agc
  - instruction
  - branching
  - extended
type: instruction
chapter: null
section: 34 - Instructions and Opcodes
systems:
  - AGC
status: verified
---

# `BZMF` — Branch on Zero or Minus to Fixed

**Navigation:** [[AGC Instruction Set Reference]] | [[Ones Complement Fixed-Point Arithmetic]] | [[Bibliography Index]]

- **Mnemonic:** `BZMF`
- **Opcode & Encoding:** `EXTEND` (`00006₈`) followed by `060000₈ + K` where `QC != 00₂` (`062000₈`–`067777₈`, binary `110 qq kkk kkk kkk` with `qq != 00₂`), `EXTEND = 1`.
- **Instruction Class:** Extended Conditional Branch (Fixed Memory Target)
- **Operands:** `K` — `12`-bit fixed memory address (`2000₈`–`7777₈`).
- **Addressing Behavior:** Fixed-switchable (`2000`–`3777₈` via `FB`/`SUPERBNK`) or fixed-fixed (`4000`–`7777₈`).
- **Registers Affected:** `Z` (`Z <- K` if branch taken); `A` and `Q` are preserved.
- **Execution Timing:** **`1 MCT`** (`11.71875 µs`) if branch **taken**; **`2 MCT`** (`23.4375 µs`) if **not taken** (`agc_engine.c:2546, 3413-3418`) — plus `1 MCT` for preceding `EXTEND`.
- **Side Effects:** Branches when `A` is **`+0` (`000000₈`)** OR **negative** (`bit 16` = `1`, covering `-0`, negative values, and negative overflow `10xxxx₈`!). Positive non-zero values and positive overflow (`04xxxx₈`) do **not** branch (`agc_engine.c:3413`).
- **Architectural Restrictions:** Requires `EXTEND = 1`; target `K` must be in fixed memory (`2000₈`–`7777₈`, `QC != 0`).

## Worked Octal Example

At [Luminary099 EXECUTIVE.agc:196](../../reference/source/agc/Luminary099/EXECUTIVE.agc#L196) (`CS PRIORITY; AD NEWPRIO; EXTEND; BZMF ENDFIND`): computes `NEWPRIO - PRIORITY`. If `NEWPRIO <= PRIORITY` (`<= 0`, including `+0`, `-0`, or negative), `BZMF` branches to `ENDFIND` (`1 MCT`), leaving `NEWJOB` unchanged!

## Modern Pseudocode

```python
if A == 0o000000 or (A & 0o100000) != 0:  # +0 or bit 16 sign set
    Z = K  # 1 MCT
# else fall through (2 MCT)
```

## Related Instructions

- [[AGC Instruction - BZF]] | [[AGC Instruction - CCS]] | [[AGC Instruction - TCF]] | [[AGC Instruction - EXTEND]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 EXECUTIVE.agc:196](../../reference/source/agc/Luminary099/EXECUTIVE.agc#L196): `BZMF ENDFIND` ([[REF-AGC-002]])
- [Comanche055 EXECUTIVE.agc:195](../../reference/source/agc/Comanche055/EXECUTIVE.agc#L195): `BZMF ENDFIND` ([[REF-AGC-001]])
