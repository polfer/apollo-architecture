---
title: AGC Instruction - NOOP
aliases:
  - NOOP
  - No Operation
tags:
  - apollo
  - agc
  - instruction
  - pseudo-op
type: instruction
chapter: null
section: 34 - Instructions and Opcodes
systems:
  - AGC
status: verified
---

# `NOOP` — Context-Dependent No-Operation

**Navigation:** [[AGC Instruction Set Reference]] | [[AGC Instruction - CA]] | [[AGC Instruction - TCF]] | [[Bibliography Index]]

- **Mnemonic:** `NOOP` (assembler pseudo-op)
- **Opcode & Encoding:** Context-dependent in `YUL`/`yaYUL` (`Pass.c:2155-2187`)!
  - **In Fixed Memory (`>= 2000₈`)**: Assembles as **`TCF +1`** (`010000₈ + (PC + 1)`, `QC != 0`).
  - **In Erasable Memory (`< 2000₈`)**: Assembles as **`CA A`** (`030000₈`, `EXTEND = 0`).
- **Instruction Class:** Assembler Pseudo-Op (Timing / Alignment / Padding)
- **Operands:** None (extra operands trigger a `yaYUL` warning).
- **Addressing Behavior:** Fixed (`TCF +1` advances `Z` directly to `PC + 1`) or Erasable (`CA A` reads `A` into `A`).
- **Registers Affected:** `Z <- PC + 1` (neither form modifies `A`, `L`, `Q`, or memory; note `TCF +1` sets `ExecutedTC = 1` for the `TC Trap` watchdog!).
- **Execution Timing:** **`1 MCT` (`11.71875 µs`)** in fixed memory (`TCF +1`); **`2 MCT` (`23.4375 µs`)** in erasable memory (`CA A`).
- **Side Effects:** Why did `YUL` choose two different encodings? Because `TCF +1` (`1 MCT`) is faster and resets the `TC Trap` in fixed memory, whereas `TCF` cannot target erasable addresses (`< 2000₈`), so `CA A` (`030000₈`) was required when assembling code into erasable RAM!
- **Architectural Restrictions:** `EXTEND = 0` required.

## Worked Octal Example

At [Luminary099 EXECUTIVE.agc:448](../../reference/source/agc/Luminary099/EXECUTIVE.agc#L448) (`NOOP` inside fixed memory, say at `PC = 2350₈`):
- `yaYUL` sees `ProgramCounter.Erasable == 0`, so it emits `TCF 2351₈` (`012351₈`).
- Executing `012351₈` jumps directly to the next word `2351₈` in `1 MCT` (`11.7 µs`).

## Modern Pseudocode

```python
if in_fixed_memory:
    Z = PC + 1  # TCF +1 (1 MCT)
else:
    pass        # CA A (2 MCT)
```

## Related Instructions

- [[AGC Instruction - TCF]] | [[AGC Instruction - CA]] | [[AGC Instruction - TC]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 EXECUTIVE.agc:448](../../reference/source/agc/Luminary099/EXECUTIVE.agc#L448): `NOOP` ([[REF-AGC-002]])
- [Comanche055 EXECUTIVE.agc:439](../../reference/source/agc/Comanche055/EXECUTIVE.agc#L439): `NOOP` ([[REF-AGC-001]])
