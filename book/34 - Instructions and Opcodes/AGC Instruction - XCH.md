---
title: AGC Instruction - XCH
aliases:
  - XCH
  - Exchange A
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

# `XCH` — Exchange `A` with Erasable Memory

**Navigation:** [[AGC Instruction Set Reference]] | [[AGC Central Registers]] | [[Bibliography Index]]

- **Mnemonic:** `XCH`
- **Opcode & Encoding:** `056000₈ + K` (binary `101 11 kkk kkk kkk`), `EXTEND = 0`, Quarter-Code **`QC = 11₂`**.
- **Instruction Class:** Register-Memory Data Exchange
- **Operands:** `K` — `10`-bit erasable address (`0000₈`–`1777₈`).
- **Addressing Behavior:** Unswitched or `EB`-switched erasable memory (`< 2000₈`).
- **Registers Affected:** `A`, memory location `K`, and `Z` if `K == 0005₈`.
- **Execution Timing:** `2 MCT` (`23.4375 µs`).
- **Side Effects:** Atomically swaps `A` and `(K)`: `(K)` is sign-extended into `16`-bit `A` (clearing any overflow), while `A` is overflow-corrected (`15`-bit) and written to `K` (unless `K < 3`). Causes a `TCF0` transient (`agc_engine.c:2970`). Unlike `TS`, `XCH` **never skips** on overflow.
- **Architectural Restrictions:** Erasable memory only; `EXTEND = 0` required. `XCH A` (`056000₈`) is a `2`-MCT no-op.

## Worked Octal Example

At `EXECUTIVE.agc:46` (`CAF EXECBANK; XCH FBANK`): `A` holds `EXECBANK` (`002000₈`, bank `01`), and `FBANK` holds caller's bank (`012000₈`, bank `05`). `XCH FBANK` (`056004₈`) switches `FBANK` to `01` while saving `012000₈` in `A` (`TS EXECTEM1` next line saves caller's bank).

## Modern Pseudocode

```python
if K != REG_A:
    old_k = read_e(K)
    write_e(K, overflow_correct(A))
    A = sign_extend(old_k)
```

## Related Instructions

- [[AGC Instruction - TS]] | [[AGC Instruction - LXCH]] | [[AGC Instruction - QXCH]] | [[AGC Instruction - DXCH]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 EXECUTIVE.agc:46](../../reference/source/agc/Luminary099/EXECUTIVE.agc#L46): `XCH FBANK` ([[REF-AGC-002]])
- [Comanche055 EXECUTIVE.agc:46](../../reference/source/agc/Comanche055/EXECUTIVE.agc#L46): `XCH FBANK` ([[REF-AGC-001]])
