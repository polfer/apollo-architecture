---
title: AGC Instruction - DCS
aliases:
  - DCS
  - DCOM
  - Double Clear and Subtract
tags:
  - apollo
  - agc
  - instruction
  - arithmetic
  - double-precision
  - extended
type: instruction
chapter: null
section: 34 - Instructions and Opcodes
systems:
  - AGC
status: verified
---

# `DCS` — Double Clear and Subtract

**Navigation:** [[AGC Instruction Set Reference]] | [[Double-Precision Vector Arithmetic]] | [[Bibliography Index]]

- **Mnemonic:** `DCS` (pseudo-op `DCOM` is `DCS A`, complementing `(A,L)` in place)
- **Opcode & Encoding:** `EXTEND` (`00006₈`) followed by `040000₈ + K` (binary `100 kkk kkk kkk kkk`), `EXTEND = 1`, no quarter-code. `yaYUL` encodes `K + 1` (`KPLUS1` in `ParseDCS`).
- **Instruction Class:** Extended Double-Precision Load / Negate
- **Operands:** `K` — `12`-bit address (`0001₈`–`7777₈`) in erasable or fixed memory (`(K-1)` = MSW, `(K)` = LSW).
- **Addressing Behavior:** Full `12`-bit address space (`EB`, `FB`/`SUPERBNK`, unswitched erasable, or fixed-fixed).
- **Registers Affected:** `A` (`<- ~(K-1)`), `L` (`<- ~(K)`).
- **Execution Timing:** `3 MCT` (`35.15625 µs`, `4 MCT` including `EXTEND`).
- **Side Effects:** Loads the 1's complement of the double-precision pair `(K-1, K)` into `(A, L)` (`agc_engine.c:3365-3387`). Used both to negate DP numbers (`DCOM`) and to load double-precision `-0` (`DCA` vs `DCS POS0` / `NEG0` for clearing `PHASE` tables!).
- **Architectural Restrictions:** Requires `EXTEND = 1`. Same bank-boundary alignment constraint as `DCA`.

## Worked Octal Example

At [Luminary099 WAITLIST.agc:402](../../reference/source/agc/Luminary099/WAITLIST.agc#L402) (`EXTEND; DCS ENDTASK`): loads the 1's complement of the `ENDTASK` `2CADR` into `(A, L)` for negative flagging / subtraction.

## Modern Pseudocode

```python
if K == REG_L:  # DCOM
    A = (~A) & 0o177777
    L = sign_extend(overflow_correct((~L) & 0o177777))
else:
    L = sign_extend(overflow_correct((~read_mem_15(K)) & 0o77777))
    A = sign_extend((~read_mem_15(K - 1)) & 0o77777)
```

## Related Instructions

- [[AGC Instruction - DCA]] | [[AGC Instruction - CS]] | [[AGC Instruction - DXCH]] | [[AGC Instruction - DAS]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 WAITLIST.agc:402](../../reference/source/agc/Luminary099/WAITLIST.agc#L402): `DCS ENDTASK` ([[REF-AGC-002]])
- [Comanche055 WAITLIST.agc:400](../../reference/source/agc/Comanche055/WAITLIST.agc#L400): `DCS ENDTASK` ([[REF-AGC-001]])
