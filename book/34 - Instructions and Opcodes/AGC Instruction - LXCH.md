---
title: AGC Instruction - LXCH
aliases:
  - LXCH
  - Exchange L
  - ZL
tags:
  - apollo
  - agc
  - instruction
  - data-transfer
type: instruction
chapter: null
section: 34 - Instructions and Opcodes
systems:
  - AGC
status: verified
---

# `LXCH` — Exchange `L` with Erasable Memory

**Navigation:** [[AGC Instruction Set Reference]] | [[AGC Central Registers]] | [[Bibliography Index]]

- **Mnemonic:** `LXCH` (pseudo-op `ZL` expands to `LXCH $7`, clearing `L` using `ZERO` register `0007₈`)
- **Opcode & Encoding:** `022000₈ + K` (binary `010 01 kkk kkk kkk`), `EXTEND = 0`, Quarter-Code **`QC = 01₂`**.
- **Instruction Class:** Register-Memory Data Exchange
- **Operands:** `K` — `10`-bit erasable address (`0000₈`–`1777₈`).
- **Addressing Behavior:** Unswitched erasable (`0000`–`1377₈`) or switched erasable via `EB` (`1400`–`1777₈`).
- **Registers Affected:** `L` and memory location `K` (plus `Z` if `K == 0005₈`). Leaves `A` completely untouched!
- **Execution Timing:** `2 MCT` (`23.4375 µs`).
- **Side Effects:** Swaps `(L)` and `(K)` atomically without disturbing `A`. When `K == 0007₈` (`ZERO` / `ZL`), `L` is cleared to `+0` (`00000₈`). When `K` is an editing register (`0020`–`0023₈`), writing `(L)` triggers the hardware edit operation.
- **Architectural Restrictions:** Erasable memory only; `EXTEND = 0` required. `L` is overflow-corrected (`15`-bit) when written to memory.

## Worked Octal Example

At `EXECUTIVE.agc:72` (`CHANG1 LXCH Q`): `A` holds a priority/value that must stay intact, `L = 00000₈`, and `Q = 2410₈` (caller's return address). After `LXCH Q` (`022002₈`), `L = 2410₈` and `Q = 00000₈`.

## Modern Pseudocode

```python
if K == REG_ZERO:  # ZL
    L = POS_ZERO
elif K != REG_L:
    tmp = read_e(K)
    write_e(K, overflow_correct(L))
    L = sign_extend(tmp)
```

## Related Instructions

- [[AGC Instruction - XCH]] | [[AGC Instruction - QXCH]] | [[AGC Instruction - DXCH]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 EXECUTIVE.agc:72](../../reference/source/agc/Luminary099/EXECUTIVE.agc#L72): `CHANG1 LXCH Q` ([[REF-AGC-002]])
- [Comanche055 EXECUTIVE.agc:72](../../reference/source/agc/Comanche055/EXECUTIVE.agc#L72): `CHANG1 LXCH Q` ([[REF-AGC-001]])
