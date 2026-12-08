---
title: AGS MARCO 4418 Instruction Set
aliases:
  - AGS Instruction Set
  - MARCO 4418 ISA
  - LEMAP Instructions
tags:
  - apollo
  - ags
  - marco-4418
  - instruction-set
  - lemap
type: technical-reference
chapter: null
section: 34 - Instructions and Opcodes
systems:
  - AGS
  - DEDA
  - Apollo-LM
status: verified
---

# AGS MARCO 4418 Instruction Set

**Navigation:** [[AGC Instruction Set Reference]] | [[MARCO 4418 AEA]] | [[AGS Flight Program 6 and 8]] | [[Bibliography Index]]

## Instruction Word Format (`18`-Bit, Flat `12`-Bit Addressing)

Unlike the banked, `15`-bit 1's complement Block II AGC, TRW's **[[MARCO 4418 AEA]]** used an **`18`-bit** word with **2's complement** arithmetic and a flat `4,096`-word (`0000₈`–`7777₈`) address space ([[REF-NASA-003]], [[REF-DOC-004]], [[REF-AGC-003]]):
- **Bits `17–13` (`5` bits)**: Opcode (written in `LEMAP` documentation as **even octal values `00`–`76₈`** with `LSB` of the 6-bit octal pair occupied by the index tag bit).
- **Bit `12` (`010000₈`)**: Index Flag (`1` = OR operand address with `3`-bit Index register `IX`, e.g., `*CLA TVARBR` or `SUZ A31S,1`).
- **Bits `11–0` (`0000`–`7777₈`)**: `12`-bit flat address or immediate shift/I/O count (`Y`).

## Complete Verified Instruction Table (`yaLEMAP.c` & `aea_engine.c`)

Verified directly against [yaLEMAP.c](../../reference/source/virtualagc/yaLEMAP/yaLEMAP.c) (lines 1151–1205), [aea_engine.c](../../reference/source/virtualagc/yaAGS/aea_engine.c) (lines 106–111 and 560–1073), and [FP8.aea](../../reference/source/ags/FP8/FP8.aea) ([[REF-AGC-003]], [[REF-AGC-004]]):

| Mnemonic | Octal Opcode | Time (`µs`) | Operation & Side Effects | `FP8.aea` Example |
| :--- | :--- | :--- | :--- | :--- |
| **`DVP`** | `004` | `70` | Divide `35`-bit `(A,Q)` by `(Y)` -> rounded quotient in `A`, unrounded in `Q`; sets `OV` if `|A| >= |Y|` or `Y==0` | `FP8.aea:648` (`DVP 1B3`) |
| **`MPY`** | `006` | `13` | Multiply `A * (Y)` -> unrounded `35`-bit product in `(A,Q)` | `FP8.aea:647` (`MPY TS0`) |
| **`STO`** | `010` | `10` | Store `A` to `Y` (`(Y) <- A`) | `FP8.aea:97` (`STO TVARBR`) |
| **`STQ`** | `012` | `10` | Store `Q` to `Y` (`(Y) <- Q`) | `FP8.aea:623` (`STQ SREX2`) |
| **`LDQ`** | `014` | `10` | Load `Q` from `Y` (`Q <- (Y)`) | `FP8.aea:793` (`LDQ TS4`) |
| **`CLA`** | `020` | `10` | Clear and Add (`A <- (Y)`) | `FP8.aea:96` (`CLA V2Z`) |
| **`ADD`** | `022` | `10` | 2's complement Add (`A <- A + (Y)`, sets `OV` on overflow) | `FP8.aea:116` (`ADD 1B17`) |
| **`SUB`** | `024` | `10` | 2's complement Subtract (`A <- A - (Y)`, sets `OV`) | `FP8.aea:104` (`SUB CLAFR`) |
| **`MPR`** | `026` | `13` | Multiply and Round (`(A,Q) <- A * (Y)`, rounds `A` on `Q` bit `17`) | `FP8.aea:867` (`MPR 1K14`) |
| **`CLZ`** | `030` | `10` | Clear, Add, and Zero Memory (`A <- (Y); (Y) <- 0` if `Y < 4000₈`) | `FP8.aea:95` (`CLZ SUM`) |
| **`ADZ`** | `032` | `10` | Add and Zero Memory (`A <- A + (Y); (Y) <- 0`) | `FP8.aea:101` (`ADZ SUM`) |
| **`SUZ`** | `034` | `10` | Subtract and Zero Memory (`A <- A - (Y); (Y) <- 0`) | `FP8.aea:1210` (`SUZ A31S,1`) |
| **`MPZ`** | `036` | `13` | Multiply, Round, and Zero Memory (`(Y) <- 0`) | `FP8.aea:1478` (`MPZ D11`) |
| **`TRA`** | `040` | `10` | Unconditional Transfer (`PC <- Y`) | `FP8.aea:75` (`TRA RETURN`) |
| **`TIX`** | `042` | `10` | If `IX != 0`, decrement `IX` and branch (`PC <- Y`) | `FP8.aea:664` (`TIX *-5,1`) |
| **`TOV`** | `044` | `10` | If `OV == 1`, clear `OV` and branch (`PC <- Y`) | `FP8.aea:1177` (`TOV *+1`) |
| **`TMI`** | `046` | `10` | Branch on Minus (`if A < 0: PC <- Y`) | `FP8.aea:86` (`TMI *+2`) |
| **`AXT`** | `050` | `13` | Load `3`-bit Index register (`IX <- Y & 07₈`) | `FP8.aea:658` (`AXT 2,1`) |
| **`LLS`** | `052` | `13 + 3n` | Long Left Shift `(A,Q)` by `n = Y & 037₈` bits (sets `OV` if sign changes) | `FP8.aea:958` (`*LLS 18`) |
| **`LRS`** | `054` | `13 + 3n` | Long Arithmetic Right Shift `(A,Q)` by `n` bits | `FP8.aea:624` (`LRS 0`) |
| **`ALS`** | `056` | `13 + 3n` | Accumulator Left Shift `A` by `n` bits (sets `OV` if sign changes) | `FP8.aea:85` (`ALS 1`) |
| **`COM`** | `060` | `16` | 2's Complement Negate (`A <- -A`) | `FP8.aea:1022` (`COM`) |
| **`ABS`** | `062` | `16` | Absolute Value (`A <- |A|` if `A > -2¹⁷`) | `FP8.aea:765` (`*ABS`) |
| **`INP`** | `064` | `16` (`67` PGNS) | Read input register(s) `Y` (`2000`/`6000` groups) into `A` | `FP8.aea:80` (`INP 2040`) |
| **`OUT`** | `066` | `16` | Output `A` / pulse discretes to address `Y` (`2000`/`6000` groups) | `FP8.aea:79` (`OUT 6402`) |
| **`DLY`** | `070` | Wait to `20 ms` | Halt CPU until next `20 ms` cycle tick, then jump to `PC <- Y` | `FP8.aea:92` (`DLY *+1`) |
| **`TSQ`** | `072` | `16` | Subroutine Call: stores `TRA (PC+1)` (`0410000 | (PC+1)`) in `Q`, jumps to `Y` | `FP8.aea:100` (`TSQ TVARBR`) |

*(Opcodes `000`, `002`, `016`, `074`, `076` are unassigned.)*

> [!WARNING]
> **Archival Note (`open-question`):** Because original TRW MARCO 4418 gate-level schematics are not preserved in public archives, minor hardware edge cases in `DVP` overflow detection and negative `MPR` rounding are documented in `aea_engine.c` from `FP6`/`FP8` self-test behavior rather than schematics ([[REF-DOC-004]]).

## Related

- [[MARCO 4418 AEA]] | [[AGS Flight Program 6 and 8]] | [[AGC-AGS Comparative Specification Table]]
