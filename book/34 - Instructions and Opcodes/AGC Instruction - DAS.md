---
title: AGC Instruction - DAS
aliases:
  - DAS
  - Double Precision Add to Storage
  - DDOUBL
tags:
  - apollo
  - agc
  - instruction
  - arithmetic
  - double-precision
type: instruction
chapter: null
section: 34 - Instructions and Opcodes
systems:
  - AGC
status: verified
---

# `DAS` — Double Precision Add to Storage

**Navigation:** [[AGC Instruction Set Reference]] | [[Double-Precision Vector Arithmetic]] | [[Bibliography Index]]

- **Mnemonic:** `DAS` (`DDOUBL` pseudo-op is `DAS A`, doubling `(A,L)`)
- **Opcode & Encoding:** `020000₈ + K` (binary `010 00 kkk kkk kkk`), `EXTEND = 0`, Quarter-Code **`QC = 00₂`**. Note `yaYUL` encodes operand `K + 1` (`KPLUS1` flag in `ParseDAS`) pointing to the **low-order word** of the DP pair `(K-1, K)` (so `DAS L` / `DAS A` encodes `020001₈`).
- **Instruction Class:** Double-Precision Arithmetic (Read-Modify-Write)
- **Operands:** `K` — `10`-bit erasable address (`0001₈`–`1777₈`), specifying `LSW` at `K` and `MSW` at `K - 1`. (In assembly source, programmer writes `DAS PAIR` where `PAIR` is `MSW` at `K-1`, and `YUL` emits `PAIR + 1`.)
- **Addressing Behavior:** Erasable memory (`0000`–`1377₈` unswitched or `1400`–`1777₈` via `EB`).
- **Registers Affected:** `A`, `L`, and memory pair `(K-1, K)`.
- **Execution Timing:** `3 MCT` (`35.15625 µs`).
- **Side Effects:** Adds `L + (K)` first (1's complement `AddSP16`), propagates any positive (`+1`) or negative (`-1`) overflow carry into `A + (K-1)`, stores overflow-corrected results back to `(K-1, K)`, and leaves **overflow indicator** in `A` (`+1`, `-1`, or `+0`) and `+0` in `L` (except for `DDOUBL` / `DAS A`, which leaves the doubled DP value directly in `(A, L)`) (`agc_engine.c:2696-2740`).
- **Architectural Restrictions:** Erasable memory only; `EXTEND = 0` required. Do not cross a switched-erasable bank boundary between `K - 1` and `K`.

## Worked Octal Example

If `(A, L) = (+0, 00005₈)` and `LONGTIME` (`MSW=00001₈, LSW=37775₈`) is updated by `DAS LONGTIME`:
1. `LSW`: `00005₈ + 37775₈ = 40002₈` (`D16:D15 = 01`, positive overflow! Overflow-corrected `LSW = 00002₈`, carry `+1`).
2. `MSW`: `00000₈ + 00001₈ + 1 = 00002₈` (no overflow).
3. Memory `LONGTIME` becomes `(00002₈, 00002₈)`; `A <- +0`, `L <- +0`.

## Modern Pseudocode

```python
lsw = add_sp16(L, read_e(K))
msw = add_sp16(A, read_e(K - 1))
if overflow_sign(lsw) == +1: msw = add_sp16(msw, POS_ONE)
elif overflow_sign(lsw) == -1: msw = add_sp16(msw, NEG_ONE)
write_e(K, overflow_correct(lsw))
write_e(K - 1, overflow_correct(msw))
A = overflow_indicator(msw)  # +1, -1, or +0
L = POS_ZERO
```

## Related Instructions

- [[AGC Instruction - AD]] | [[AGC Instruction - DCA]] | [[AGC Instruction - DCS]] | [[AGC Instruction - DXCH]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 WAITLIST.agc:518](../../reference/source/agc/Luminary099/WAITLIST.agc#L518): `DAS LONGTIME` ([[REF-AGC-002]])
- [Comanche055 WAITLIST.agc:516](../../reference/source/agc/Comanche055/WAITLIST.agc#L516): `DAS LONGTIME` ([[REF-AGC-001]])
