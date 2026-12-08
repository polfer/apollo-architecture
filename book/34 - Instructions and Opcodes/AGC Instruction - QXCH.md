---
title: AGC Instruction - QXCH
aliases:
  - QXCH
  - Exchange Q
  - ZQ
tags:
  - apollo
  - agc
  - instruction
  - data-transfer
  - extended
type: instruction
chapter: null
section: 34 - Instructions and Opcodes
systems:
  - AGC
status: verified
---

# `QXCH` — Exchange `Q` with Erasable Memory

**Navigation:** [[AGC Instruction Set Reference]] | [[AGC Central Registers]] | [[Bibliography Index]]

- **Mnemonic:** `QXCH` (pseudo-op `ZQ` expands to `QXCH $7`, clearing `Q` via `ZERO` register `0007₈`)
- **Opcode & Encoding:** `EXTEND` (`00006₈`) followed by `022000₈ + K` (binary `010 010 kkk kkk kkk`), `EXTEND = 1`, Quarter-Code **`QC = 01₂`**.
- **Instruction Class:** Extended Register-Memory Data Exchange
- **Operands:** `K` — `10`-bit erasable address (`0000₈`–`1777₈`).
- **Addressing Behavior:** Unswitched or `EB`-switched erasable memory (`< 2000₈`).
- **Registers Affected:** `Q` and erasable location `K` (plus `Z` if `K == 0005₈`). Leaves `A` and `L` untouched!
- **Execution Timing:** `2 MCT` (`23.4375 µs`, `3 MCT` including `EXTEND`).
- **Side Effects:** Swaps `(Q)` and `(K)` without clobbering `A` or `L`—essential at the start of nested subroutines that arrive with an argument in `A` (`EXTEND; QXCH TEMPRET`) and want to preserve `A` while saving `Q`!
- **Architectural Restrictions:** Requires `EXTEND = 1`; erasable memory only (`K < 2000₈`). `QXCH Q` (`K = 0002₈`) is a no-op; `QXCH 7` (`ZQ`) clears `Q` to `+0`.

## Worked Octal Example

At [Luminary099 EXECUTIVE.agc:454](../../reference/source/agc/Luminary099/EXECUTIVE.agc#L454) (`EXTEND; QXCH BUF`): `Q` holds caller return address `3120₈` and `BUF` holds `00000₈`. After `QXCH BUF` (`022140₈` assuming `BUF` at `0140₈`), `BUF = 3120₈` and `Q = 00000₈`, while `A` remains intact.

## Modern Pseudocode

```python
if K == REG_ZERO:  # ZQ
    Q = POS_ZERO
elif K != REG_Q:
    old_q = overflow_correct(Q)
    Q = sign_extend(read_e(K))
    write_e(K, old_q)
```

## Related Instructions

- [[AGC Instruction - XCH]] | [[AGC Instruction - LXCH]] | [[AGC Instruction - RETURN]] | [[AGC Instruction - TC]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 EXECUTIVE.agc:454](../../reference/source/agc/Luminary099/EXECUTIVE.agc#L454): `QXCH BUF # FOR LOCATING CCS PRIORITY + X INSTR.` ([[REF-AGC-002]])
- [Comanche055 EXECUTIVE.agc:445](../../reference/source/agc/Comanche055/EXECUTIVE.agc#L445): `QXCH BUF # FOR LOCATING CCS PRIORITY + X INSTR.` ([[REF-AGC-001]])
