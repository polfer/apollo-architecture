---
title: AGC Instruction - INDEX
aliases:
  - INDEX
  - NDX
tags:
  - apollo
  - agc
  - instruction
  - indexing
type: instruction
chapter: null
section: 34 - Instructions and Opcodes
systems:
  - AGC
status: verified
---

# `INDEX` — Add `(K)` to Next Instruction

**Navigation:** [[AGC Instruction Set Reference]] | [[AGC Central Registers]] | [[Bibliography Index]]

- **Mnemonic:** `INDEX` (alias `NDX`; note `INDEX $17` = `50017₈` is [[AGC Instruction - RESUME|RESUME]])
- **Opcode & Encoding:**
  - Standard (`EXTEND = 0`): `050000₈ + K` (binary `101 00 kkk kkk kkk`), `QC = 00₂`, `10`-bit erasable `K`.
  - Extended (`EXTEND = 1`): `050000₈ + K` (binary `101 kkk kkk kkk kkk`), `12`-bit `K` (erasable or fixed!).
- **Instruction Class:** Instruction Modification / Indexed Addressing
- **Operands:** `K` — `10`-bit erasable address (`EXTEND = 0`) or `12`-bit erasable/fixed address (`EXTEND = 1`).
- **Addressing Behavior:** Reads `(K)` using current `EB` (or `FB`/`SUPERBNK` if extended).
- **Registers Affected:** Internal `IndexValue` latch (added via 1's complement `AddSP16` to the next instruction word fetched at `Z + 1`). Does **not** alter `A`, `L`, or `Q`.
- **Execution Timing:** `2 MCT` (`23.4375 µs`).
- **Side Effects:** Inhibits interrupts after execution until the indexed target instruction executes (`agc_engine.c:2490-2491` — note `yaAGC` models this by clearing `IndexValue` after the target instruction; in `EXTEND = 1` form, `KeepExtraCode = 1` preserves `EXTEND` for the target instruction!). Because `(K)` is added to the **entire 15-bit instruction word**, `INDEX` can modify both the operand address **and** the opcode!
- **Architectural Restrictions:** `INDEX 0017₈` (`BRUPT`) with `EXTEND = 0` executes **`RESUME`** instead of indexing. In `EXTEND = 0`, `K` must be erasable (`< 2000₈`).

## Worked Octal Example

At `EXECUTIVE.agc:190` (`INDEX LOCCTR; DXCH LOC`):
1. `LOCCTR` holds `0014₈` (`12` decimal = offset of Core Set `1`).
2. `INDEX LOCCTR` loads `IndexValue = 0014₈`.
3. Next word `DXCH LOC` (`052120₈` if `LOC+1 = 0120₈`) is added with `0014₈` -> executes as `DXCH 0134₈`, accessing Core Set `1`'s `LOC`!

## Modern Pseudocode

```python
if not extend_flag and K == 0o17:
    execute_resume()
else:
    index_value = overflow_correct(read_mem_16(K))
    if extend_flag:
        keep_extend = True
# Next fetch executes: overflow_correct(add_sp16(index_value, mem[Z]))
```

## Related Instructions

- [[AGC Instruction - RESUME]] | [[AGC Instruction - EXTEND]] | [[AGC Instruction - XLQ]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 EXECUTIVE.agc:42](../../reference/source/agc/Luminary099/EXECUTIVE.agc#L42): `INDEX Q # Q WILL BE UNDISTURBED THROUGHOUT.` ([[REF-AGC-002]])
- [Comanche055 EXECUTIVE.agc:42](../../reference/source/agc/Comanche055/EXECUTIVE.agc#L42): `INDEX Q # Q WILL BE UNDISTURBED THROUGHOUT.` ([[REF-AGC-001]])
