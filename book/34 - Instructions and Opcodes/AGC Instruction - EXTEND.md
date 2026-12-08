---
title: AGC Instruction - EXTEND
aliases:
  - EXTEND
  - TC 6
tags:
  - apollo
  - agc
  - instruction
  - prefix
  - pseudo-op
type: instruction
chapter: null
section: 34 - Instructions and Opcodes
systems:
  - AGC
status: verified
---

# `EXTEND` — Set Extracode Flag (`TC $6`)

**Navigation:** [[AGC Instruction Set Reference]] | [[AGC Central Registers]] | [[Bibliography Index]]

- **Mnemonic:** `EXTEND` (assembled by `YUL`/`yaYUL` as `TC $6` = **`00006₈`**)
- **Opcode & Encoding:** `00006₈` (binary `000 000 000 000 110`), `EXTEND = 0` before execution.
- **Instruction Class:** Special Hardware Prefix / Mode Switch
- **Operands:** None (address `0006₈` = `BBANK` acts as a hardware decode trigger when targeted by `TC`).
- **Addressing Behavior:** Does **not** jump to `0006₈` or overwrite `Q`; advances `Z` normally (`PC + 1`).
- **Registers Affected:** Internal hardware **`ExtraCode`** flip-flop set to `1` (`agc_engine.c:2618-2624`). `A`, `L`, `Q`, and `BB` are untouched.
- **Execution Timing:** `1 MCT` (`11.71875 µs`).
- **Side Effects:** Inhibits hardware interrupts between `EXTEND` and the following instruction (`!State->ExtraCode` guard in `agc_engine.c:2490`) so an ISR cannot hijack the prefix state! If the next instruction is `INDEX` (`EXTEND; INDEX K`), `ExtraCode` stays set across `INDEX` (`KeepExtraCode = 1`) to extend the indexed target (`agc_engine.c:2892`). Does **not** satisfy the `TC Trap` `ExecutedTC` reset (`agc_engine.c:2618`).
- **Architectural Restrictions:** Only affects the immediately following instruction (unless chained through `INDEX`). Preceding a non-extended instruction with `EXTEND` is flagged as a fatal error by `yaYUL`.

## Worked Octal Example

At `EXECUTIVE.agc:41`–`43`:
```text
EXTEND        # Assembles to 00006₈ -> sets ExtraCode = 1
INDEX Q       # Assembles to 050002₈ -> KeepExtraCode = 1
DCA 0         # Assembles to 030001₈ -> executes DCA (extended 03), not CA!
```

## Modern Pseudocode

```python
extend_flag = True
keep_extend = True
# Interrupts inhibited for next instruction
```

## Related Instructions

- [[AGC Instruction - INDEX]] | [[AGC Instruction - READ]] | [[AGC Instruction - DV]] | [[AGC Instruction - MP]] | [[AGC Instruction - BZF]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 EXECUTIVE.agc:41](../../reference/source/agc/Luminary099/EXECUTIVE.agc#L41): `EXTEND` ([[REF-AGC-002]])
- [Comanche055 EXECUTIVE.agc:41](../../reference/source/agc/Comanche055/EXECUTIVE.agc#L41): `EXTEND` ([[REF-AGC-001]])
