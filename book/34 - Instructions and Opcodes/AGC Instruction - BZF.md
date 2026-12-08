---
title: AGC Instruction - BZF
aliases:
  - BZF
  - Branch Zero to Fixed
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

# `BZF` — Branch on Zero to Fixed

**Navigation:** [[AGC Instruction Set Reference]] | [[Ones Complement Fixed-Point Arithmetic]] | [[Bibliography Index]]

- **Mnemonic:** `BZF`
- **Opcode & Encoding:** `EXTEND` (`00006₈`) followed by `010000₈ + K` where `QC != 00₂` (`012000₈`–`017777₈`, binary `001 qq kkk kkk kkk` with `qq != 00₂`), `EXTEND = 1`.
- **Instruction Class:** Extended Conditional Branch (Fixed Memory Target)
- **Operands:** `K` — `12`-bit fixed memory address (`2000₈`–`7777₈`).
- **Addressing Behavior:** Fixed-switchable (`2000`–`3777₈` via `FB`/`SUPERBNK`) or fixed-fixed (`4000`–`7777₈`).
- **Registers Affected:** `Z` (`Z <- K` if branch taken); `A` and `Q` are untouched!
- **Execution Timing:** **`1 MCT`** (`11.71875 µs`) if branch **taken**; **`2 MCT`** (`23.4375 µs`) if **not taken** (`agc_engine.c:2546, 3214-3220`) — plus `1 MCT` for preceding `EXTEND`.
- **Side Effects:** Branches if `A` equals **`+0` (`000000₈`)** OR **`-0` (`177777₈`)** in full `16`-bit representation! Crucially, positive overflow (`040000₈`) or negative overflow (`100000₈`) in `A` is **not** zero and will **not** branch (`agc_engine.c:3214`). Note `TCF0` transient hardware quirk if followed by an instruction other than `EXTEND` (`agc_engine.c:2585`).
- **Architectural Restrictions:** Requires `EXTEND = 1`; target `K` must reside in fixed memory (`2000₈`–`7777₈`, `QC != 0`).

## Worked Octal Example

At `EXECUTIVE.agc:245` (`CA OVFIND; EXTEND; BZF +3`): if `OVFIND == +0` (`00000₈`), `BZF` jumps forward `3` words (`1 MCT`) skipping the `PUSHLOC` negation; if `OVFIND != 0`, execution falls through (`2 MCT`).

## Modern Pseudocode

```python
if A == 0o000000 or A == 0o177777:  # 16-bit +0 or -0 (no overflow)
    Z = K  # 1 MCT
# else fall through (2 MCT)
```

## Related Instructions

- [[AGC Instruction - BZMF]] | [[AGC Instruction - CCS]] | [[AGC Instruction - TCF]] | [[AGC Instruction - EXTEND]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 EXECUTIVE.agc:245](../../reference/source/agc/Luminary099/EXECUTIVE.agc#L245): `BZF +3` ([[REF-AGC-002]])
- [Comanche055 EXECUTIVE.agc:242](../../reference/source/agc/Comanche055/EXECUTIVE.agc#L242): `BZF +3` ([[REF-AGC-001]])
