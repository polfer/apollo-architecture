---
title: AGC Instruction - DCA
aliases:
  - DCA
  - Double Clear and Add
tags:
  - apollo
  - agc
  - instruction
  - data-transfer
  - double-precision
  - extended
type: instruction
chapter: null
section: 34 - Instructions and Opcodes
systems:
  - AGC
status: verified
---

# `DCA` — Double Clear and Add

**Navigation:** [[AGC Instruction Set Reference]] | [[Double-Precision Vector Arithmetic]] | [[Bibliography Index]]

- **Mnemonic:** `DCA`
- **Opcode & Encoding:** `EXTEND` (`00006₈`) followed by `030000₈ + K` (binary `011 kkk kkk kkk kkk`), `EXTEND = 1`, no quarter-code. `yaYUL` encodes `K + 1` (`KPLUS1` in `ParseDCA`), pointing to the low-order word of pair `(K-1, K)`.
- **Instruction Class:** Extended Double-Precision Load
- **Operands:** `K` — `12`-bit address (`0001₈`–`7777₈`) in erasable or fixed memory (`(K-1)` = MSW, `(K)` = LSW).
- **Addressing Behavior:** Full `12`-bit address space (`EB`, `FB`/`SUPERBNK`, unswitched erasable, or fixed-fixed).
- **Registers Affected:** `A` (`<- (K-1)`), `L` (`<- (K)`, overflow-corrected).
- **Execution Timing:** `3 MCT` (`35.15625 µs`, `4 MCT` including `EXTEND`).
- **Side Effects:** Loads double-precision pair `(K-1, K)` into `(A, L)` (`agc_engine.c:3335-3355`). If either word is an editing register (`0020`–`0023₈`), the read-restore pass triggers the hardware edit. Note `DCA L` (`030001₈`) overflow-corrects `L` without disturbing `A`.
- **Architectural Restrictions:** Requires `EXTEND = 1`. Do not place a `DP` pair straddling a bank boundary (`1377`/`1400`, `1777`/`2000`, `3777`/`4000`, `5777`/`6000`).

## Worked Octal Example

At [Luminary099 EXECUTIVE.agc:43](../../reference/source/agc/Luminary099/EXECUTIVE.agc#L43) (`EXTEND; INDEX Q; DCA 0`): `Q` points to an inline `2CADR` constant `(GENADR, BBCON)` stored at `Q` and `Q+1`. `YUL` encodes `DCA 0` as `030001₈`; adding `Q` reads `Q` into `A` and `Q+1` into `L` in `3 MCT`.

## Modern Pseudocode

```python
if K == REG_L:
    L = sign_extend(overflow_correct(L))
else:
    L = sign_extend(overflow_correct(read_mem_15(K)))
    A = sign_extend(read_mem_15(K - 1))
```

## Related Instructions

- [[AGC Instruction - DCS]] | [[AGC Instruction - DXCH]] | [[AGC Instruction - DAS]] | [[AGC Instruction - CA]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 EXECUTIVE.agc:43](../../reference/source/agc/Luminary099/EXECUTIVE.agc#L43): `DCA 0 # 2CADR OF JOB ENTERED.` ([[REF-AGC-002]])
- [Comanche055 EXECUTIVE.agc:43](../../reference/source/agc/Comanche055/EXECUTIVE.agc#L43): `DCA 0 # 2CADR OF JOB ENTERED.` ([[REF-AGC-001]])
