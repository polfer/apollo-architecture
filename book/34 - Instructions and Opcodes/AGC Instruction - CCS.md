---
title: AGC Instruction - CCS
aliases:
  - CCS
  - Count Compare and Skip
tags:
  - apollo
  - agc
  - instruction
  - branching
type: instruction
chapter: null
section: 34 - Instructions and Opcodes
systems:
  - AGC
status: verified
---

# `CCS` — Count, Compare, and Skip

**Navigation:** [[AGC Instruction Set Reference]] | [[Ones Complement Fixed-Point Arithmetic]] | [[Bibliography Index]]

- **Mnemonic:** `CCS` (and `-CCS` pseudo-op for 1's-complemented address encoding)
- **Opcode & Encoding:** `010000₈ + K` (binary `001 00 kkk kkk kkk`), `EXTEND = 0`, Quarter-Code **`QC = 00₂`**.
- **Instruction Class:** Conditional 4-Way Branch / Loop Counter
- **Operands:** `K` — `10`-bit erasable address (`0000₈`–`1777₈`).
- **Addressing Behavior:** Directly addresses unswitched erasable (`0000`–`1377₈`) or switched erasable via `EB` (`1400`–`1777₈`).
- **Registers Affected:** `A` (receives Diminished Absolute Value `DABS(K)`), `Z` (incremented by `0`, `1`, `2`, or `3` past `PC+1`).
- **Execution Timing:** `2 MCT` (`23.4375 µs`).
- **Side Effects:** Performs a 4-way branch based on the sign/magnitude of `(K)` and writes `max(|(K)| - 1, +0)` into `A`, making loop countdowns (`CCS CTR; TCF LOOP`) trivial. If `(K)` is an editing register (`0020`–`0023₈`), the read-restore pass edits `(K)` (`agc_engine.c:2652`).
- **Architectural Restrictions:** Erasable memory only (`K < 2000₈`); `EXTEND = 0` required. When `K == A` (`0000₈`), `CCS A` tests `16`-bit overflow first (`+ovf` -> `+0` skip, `-ovf` -> `+2` skip) before `ODABS(A)` (`agc_engine.c:2662-2673`). Executing an unreachable branch in software often places `TC CCSHOLE` (`01103` `POODOO` abort).

## 4-Way Branch Table

| Value of `(K)` | `A` Result (`DABS`) | Next Address Executed |
| :--- | :--- | :--- |
| `> +0` (or `A` `+ovf`) | `(K) - 1` | `PC + 1` (no skip) |
| `== +0` (`00000₈`) | `+0` (`00000₈`) | `PC + 2` (skip `1`) |
| `< -0` (or `A` `-ovf`) | `~(K) - 1 = \|K\| - 1` | `PC + 3` (skip `2`) |
| `== -0` (`77777₈`) | `+0` (`00000₈`) | `PC + 4` (skip `3`) |

## Worked Octal Example

If `VAC1USE = 00003₈` and `CCS VAC1USE` (`010200₈`, assuming `VAC1USE` at `0200₈`) executes at `PC = 2100₈`:
1. `00003₈ > +0`, so `A <- 00003₈ - 1 = 00002₈`.
2. Next instruction executed is `2101₈` (`PC + 1`). If `VAC1USE` had been `-0` (`77777₈`), `A <- 00000₈` and execution would jump to `2104₈` (`PC + 4`).

## Modern Pseudocode

```python
val = read_word_15(K)  # 16-bit if K == A
A = diminished_abs(val)  # max(|val| - 1, +0)
if is_pos_nonzero(val): Z = PC + 1
elif val == POS_ZERO:   Z = PC + 2
elif is_neg_nonzero(val): Z = PC + 3
else:                   Z = PC + 4  # val == NEG_ZERO (0o77777)
```

## Related Instructions

- [[AGC Instruction - BZF]] | [[AGC Instruction - BZMF]] | [[AGC Instruction - DIM]] | [[AGC Instruction - TC]]

## Verified Call Sites (`Luminary099` & `Comanche055`)

- [Luminary099 EXECUTIVE.agc:134](../../reference/source/agc/Luminary099/EXECUTIVE.agc#L134): `CCS VAC1USE` (checking availability of VAC area 1) ([[REF-AGC-002]])
- [Comanche055 EXECUTIVE.agc:135](../../reference/source/agc/Comanche055/EXECUTIVE.agc#L135): `CCS VAC1USE` ([[REF-AGC-001]])
