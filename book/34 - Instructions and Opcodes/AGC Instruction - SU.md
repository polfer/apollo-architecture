---
title: AGC Instruction - SU
aliases:
  - SU
  - Subtract
tags:
  - apollo
  - agc
  - instruction
  - arithmetic
  - ones-complement
  - extended
type: instruction
chapter: null
section: 34 - Instructions and Opcodes
systems:
  - AGC
status: verified
---

# `SU` — 1's Complement Subtract

**Navigation:** [[AGC Instruction Set Reference]] | [[Ones Complement Fixed-Point Arithmetic]] | [[End-Around Carry]] | [[Bibliography Index]]

- **Mnemonic:** `SU`
- **Opcode & Encoding:** `EXTEND` (`00006₈`) followed by `060000₈ + K` (binary `110 000 kkk kkk kkk`), `EXTEND = 1`, Quarter-Code **`QC = 00₂`**.
- **Instruction Class:** Extended Arithmetic
- **Operands:** `K` — `10`-bit erasable address (`0000₈`–`1777₈`).
- **Addressing Behavior:** Unswitched or `EB`-switched erasable memory (`< 2000₈`).
- **Registers Affected:** `A` (`A <- A + ~(K)` with 16-bit [[End-Around Carry]]).
- **Execution Timing:** `2 MCT` (`23.4375 µs`, `3 MCT` including `EXTEND`).
- **Side Effects:** Subtracts `(K)` from `A` in 1's complement (`AddSP16(A, ~K)`), leaving any overflow in `D16:D15` of `A` (which inhibits interrupts until cleared). Note `SU A` (`060000₈`) forms `-0` (`77777₈`, extended `177777₈`) in `A` (`agc_engine.c:3392-3403`).
- **Architectural Restrictions:** Requires `EXTEND = 1`; erasable memory only (`K < 2000₈`—because `QC != 0` under extended opcode `06` encodes `BZMF`!). To subtract a fixed-memory constant, software uses `CS CONST; AD VAR` instead.

## Worked Octal Example

If `A = 00012₈` (`+10`) and `DECOUNT = 00004₈` (`+4`):
1. `~00004₈ = 77773₈` (`-4` in 1's complement, `177773₈` in 16 bits).
2. `AddSP16(0000012₈, 0177773₈) = 0200005₈` -> end-around carry wraps `+1`: `000006₈` (`+6`).

## Modern Pseudocode

```python
if K == REG_A:
    A = sign_extend(NEG_ZERO)  # 0o177777
else:
    A = add_sp16(A, (~read_e16(K)) & 0o177777)
```

## Related Instructions

- [[AGC Instruction - AD]] | [[AGC Instruction - MSU]] | [[AGC Instruction - CS]] | [[AGC Instruction - EXTEND]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 PINBALL_GAME_BUTTONS_AND_LIGHTS.agc:1963](../../reference/source/agc/Luminary099/PINBALL_GAME_BUTTONS_AND_LIGHTS.agc#L1963): `SU DECOUNT # PLACE (ESUBK)-K INTO NOUNADD` ([[REF-AGC-002]])
- [Comanche055 PINBALL_GAME_BUTTONS_AND_LIGHTS.agc:1950](../../reference/source/agc/Comanche055/PINBALL_GAME_BUTTONS_AND_LIGHTS.agc#L1950): `SU DECOUNT # PLACE (ESUBK)-K INTO NOUNADD` ([[REF-AGC-001]])
