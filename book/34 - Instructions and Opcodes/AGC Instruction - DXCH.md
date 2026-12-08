---
title: AGC Instruction - DXCH
aliases:
  - DXCH
  - Double Exchange
  - DTCB
  - DTCF
tags:
  - apollo
  - agc
  - instruction
  - data-transfer
  - double-precision
type: instruction
chapter: null
section: 34 - Instructions and Opcodes
systems:
  - AGC
status: verified
---

# `DXCH` — Double Exchange `(A, L)` with Erasable Pair

**Navigation:** [[AGC Instruction Set Reference]] | [[Double-Precision Vector Arithmetic]] | [[Bibliography Index]]

- **Mnemonic:** `DXCH` (`DTCB` expands to `DXCH Z`, `DTCF` expands to `DXCH $4` [`FBANK`])
- **Opcode & Encoding:** `052000₈ + K` (binary `101 01 kkk kkk kkk`), `EXTEND = 0`, Quarter-Code **`QC = 01₂`**. `yaYUL` encodes operand `K + 1` (`KPLUS1` in `ParseDXCH`) pointing to the low-order word of pair `(K-1, K)`.
- **Instruction Class:** Double-Precision Register-Memory Exchange / Far Bank Switch
- **Operands:** `K` — `10`-bit erasable address (`0001₈`–`1777₈`), addressing pair `(K-1, K)`.
- **Addressing Behavior:** Unswitched or `EB`-switched erasable memory (`< 2000₈`).
- **Registers Affected:** `A`, `L`, memory pair `(K-1, K)`, and `Z`/`FB`/`BB` when `K = 0006₈` (`DTCB` swaps `(A,L)` with `(Z,BB)`!).
- **Execution Timing:** `3 MCT` (`35.15625 µs`).
- **Side Effects:** Swaps `L <-> (K)` first (overflow-correcting `L`), then `A <-> (K-1)` (overflow-correcting `A` when written to memory). Causes a `TCF0` transient on the `TC` trap monitor (`agc_engine.c:2897`). Crucially, **`DTCB`** (`DXCH Z`, i.e. `K-1 = Z = 0005₈, K = BB = 0006₈`) atomically switches both `Z` and `BB` (`FB` + `EB`) in a single instruction (`35.2 µs`) while saving the old `(Z, BB)` in `(A, L)`!
- **Architectural Restrictions:** Erasable memory only; `EXTEND = 0` required. `DXCH L` (`K = 0001₈`) overflow-corrects `L` (`agc_engine.c:2900-2903`).

## Worked Octal Example

At `EXECUTIVE.agc:272` (`DTCB`, assembled as `DXCH 0006₈` = `052006₈`): `(A, L)` holds the `2CADR` `(NEW_Z, NEW_BB)` of the winning job. Executing `DXCH 0006₈` atomically loads `Z <- NEW_Z` and `BB <- NEW_BB` (updating `FB` and `EB` simultaneously) and dispatches straight into the job's fixed/erasable bank!

## Modern Pseudocode

```python
tmp_l = read_e(K)
write_e(K, overflow_correct(L))
L = sign_extend(overflow_correct(tmp_l))
tmp_a = read_e(K - 1)
write_e(K - 1, overflow_correct(A))
A = sign_extend(tmp_a)
if K in (REG_Z, REG_BB): update_banks_and_next_z()
```

## Related Instructions

- [[AGC Instruction - DCA]] | [[AGC Instruction - DCS]] | [[AGC Instruction - XCH]] | [[AGC Instruction - LXCH]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 EXECUTIVE.agc:44](../../reference/source/agc/Luminary099/EXECUTIVE.agc#L44): `DXCH NEWLOC` ([[REF-AGC-002]])
- [Comanche055 EXECUTIVE.agc:44](../../reference/source/agc/Comanche055/EXECUTIVE.agc#L44): `DXCH NEWLOC` ([[REF-AGC-001]])
