---
title: AGC Instruction - XLQ
aliases:
  - XLQ
  - TC L
  - Execute in L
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

# `XLQ` — Execute Instruction in `L` (`TC L`)

**Navigation:** [[AGC Instruction Set Reference]] | [[AGC Central Registers]] | [[Bibliography Index]]

- **Mnemonic:** `XLQ` (defined in `yaYUL` `Pass.c:354` as an alias for **`TC L`** = **`00001₈`**)
- **Opcode & Encoding:** `00001₈` (binary `000 000 000 000 001`), `EXTEND = 0`.
- **Instruction Class:** Pseudo-Op / Register-Indirect Execution & Return via `L`
- **Operands:** None (targets erasable register `L` at `0001₈`).
- **Addressing Behavior:** Sets `Z <- 0001₈` (`L`).
- **Registers Affected:** `Q` (`<- Z + 1`), `Z` (`<- 0001₈`).
- **Execution Timing:** `1 MCT` (`11.71875 µs`) for `TC L`, followed by execution of whatever instruction resides in `L`!
- **Side Effects:** Because Block II AGC registers `A`, `L`, `Q` live in erasable address space (`0000`–`0002₈`), placing a `15`-bit instruction (commonly `TC RETURN_ADDR` or `TCF TARGET`!) into register `L` and executing `TC L` (`XLQ`) either:
  1. Executes a single dynamically constructed instruction in `L` (e.g., an `INDEX` or `TC`), or
  2. Acts as a **fast secondary return** (`RETURN VIA L`!) when `Q` is busy or used as an argument/return in another call!
- **Architectural Restrictions:** `EXTEND = 0` required. Whatever word is in `L` must be a valid instruction (typically a `TC`/`TCF` branch, otherwise execution falls through `0001₈` into `0002₈` `Q`!). Note that in `Luminary099` and `Comanche055` source code, programmers almost always wrote `TC L` explicitly rather than the `XLQ` mnemonic (e.g., `EXECUTIVE.agc:500`, `INTERPRETER.agc:1091`).

## Worked Octal Example

At [Luminary099 INTERPRETER.agc:1091](../../reference/source/agc/Luminary099/INTERPRETER.agc#L1091) (`TC L # RETURN VIA L.`):
1. Caller placed `TCF NEXT_STEP` (`012400₈`) into `L`.
2. Subroutine finishes and executes `TC L` (`00001₈`).
3. Hardware jumps to `Z = 0001₈` (`L`), fetches `012400₈` (`TCF NEXT_STEP`), and jumps back to `2400₈`!

## Modern Pseudocode

```python
Q = Z & 0o177777  # PC + 1
Z = 0o0001        # Next instruction fetched from register L!
```

## Related Instructions

- [[AGC Instruction - TC]] | [[AGC Instruction - RETURN]] | [[AGC Instruction - TCF]] | [[AGC Instruction - LXCH]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 EXECUTIVE.agc:500](../../reference/source/agc/Luminary099/EXECUTIVE.agc#L500): `TC L` (assembled identically to `XLQ` `00001₈`) ([[REF-AGC-002]])
- [Luminary099 INTERPRETER.agc:1091](../../reference/source/agc/Luminary099/INTERPRETER.agc#L1091): `TC L # RETURN VIA L.` ([[REF-AGC-002]])
- [Comanche055 EXECUTIVE.agc:491](../../reference/source/agc/Comanche055/EXECUTIVE.agc#L491): `TC L` ([[REF-AGC-001]])
