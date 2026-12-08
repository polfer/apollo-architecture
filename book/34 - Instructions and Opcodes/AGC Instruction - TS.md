---
title: AGC Instruction - TS
aliases:
  - TS
  - OVSK
  - TCAA
  - Transfer to Storage
tags:
  - apollo
  - agc
  - instruction
  - data-transfer
  - overflow
type: instruction
chapter: null
section: 34 - Instructions and Opcodes
systems:
  - AGC
status: verified
---

# `TS` — Transfer to Storage (with Overflow Skip)

**Navigation:** [[AGC Instruction Set Reference]] | [[Ones Complement Fixed-Point Arithmetic]] | [[Bibliography Index]]

- **Mnemonic:** `TS` (`OVSK` is `TS A`, skipping on overflow without writing memory; `TCAA` is `TS Z`, transferring `A` to `Z`)
- **Opcode & Encoding:** `054000₈ + K` (binary `101 10 kkk kkk kkk`), `EXTEND = 0`, Quarter-Code **`QC = 10₂`**.
- **Instruction Class:** Store / Overflow Branch
- **Operands:** `K` — `10`-bit erasable address (`0000₈`–`1777₈`).
- **Addressing Behavior:** Unswitched or `EB`-switched erasable memory (`< 2000₈`).
- **Registers Affected:** Memory location `K` (receives overflow-corrected `A`), `Z` (`Z += 1` skip if `A` overflowed), and **`A`** (if `A` overflowed, `A` is replaced with `+1` [`00001₈`] or `-1` [`77776₈`]; otherwise `A` is unchanged!).
- **Execution Timing:** `2 MCT` (`23.4375 µs`).
- **Side Effects:** Overflow detection (`D16:D15 == 01` or `10`) causes a **conditional skip of 1 instruction** (`Z += 1`) and resets `A` to `±1`—allowing immediate carry propagation (`TS LSW; TCF +2; INCR MSW`)! Causes a `TCF0` transient (`agc_engine.c:2941`).
- **Architectural Restrictions:** Erasable memory only; `EXTEND = 0` required.

## Worked Octal Example

Suppose `A = 040010₈` (`D16:D15 = 01`, positive overflow after `AD`):
1. `TS SUM` writes `OverflowCorrected(040010₈) = 00010₈` into `SUM`.
2. Because `A` overflowed positively, `TS` sets `A <- 00001₈` (`+1`) and increments `Z` by `1`, skipping the next instruction.

## Modern Pseudocode

```python
if K == REG_A:  # OVSK
    if has_overflow(A): Z += 1
else:
    write_e(K, overflow_correct(A))
    if has_overflow(A):
        A = sign_extend(overflow_sign_unit(A))  # +1 or -1
        Z += 1
```

## Related Instructions

- [[AGC Instruction - XCH]] | [[AGC Instruction - ADS]] | [[AGC Instruction - AD]] | [[AGC Instruction - DAS]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 EXECUTIVE.agc:39](../../reference/source/agc/Luminary099/EXECUTIVE.agc#L39): `TS NEWPRIO # PRIORITY OF NEW JOB + NOVAC C(FIXLOC)` ([[REF-AGC-002]])
- [Comanche055 EXECUTIVE.agc:39](../../reference/source/agc/Comanche055/EXECUTIVE.agc#L39): `TS NEWPRIO # PRIORITY OF NEW JOB + NOVAC C(FIXLOC)` ([[REF-AGC-001]])
