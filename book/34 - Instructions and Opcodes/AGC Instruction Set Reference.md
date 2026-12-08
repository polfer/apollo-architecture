---
title: AGC Instruction Set Reference
aliases:
  - AGC ISA Reference
  - Block II Instruction Set
tags:
  - apollo
  - agc
  - instruction-set
  - isa
  - moc
type: moc
chapter: null
section: 34 - Instructions and Opcodes
systems:
  - AGC
status: verified
---

# AGC Instruction Set Reference (Block II)

**Navigation:** [[The Architecture of Apollo]] | [[Hardware Map of Content]] | [[Software Map of Content]] | [[Bibliography Index]]

![[AGC-Instruction-Encoding-and-Quarter-Codes.svg|650]]

**Figure 34.1:** Block II AGC `15`-bit instruction encoding showing `3`-bit primary opcode (`bits 15–13`), `EXTEND` prefix bit, `2`-bit quarter-code (`bits 12–11`) / `3`-bit peripheral-code (`bits 12–10`), and `9`/`10`/`12`-bit operand fields. *Provenance:* Original technical diagram grounded in `E-2052`, `yaYUL`, and `yaAGC`, see [[REF-IMG-021]] and [[REF-DOC-001]].

## Instruction Encoding Overview (`E-2052` & `yaAGC`)

Every Block II AGC native instruction is a `15`-bit word (`bits 15–1`, plus `1` odd parity bit). With only `3` bits (`0`–`7`) for the primary opcode, MIT architects (including [[Hugh Blair-Smith]] and [[Edward Copps]]) expanded the instruction set to **33 hardware instructions** plus assembler **pseudo-op aliases** via two mechanisms verified in [Pass.c](../../reference/source/virtualagc/yaYUL/Pass.c) and [agc_engine.c](../../reference/source/virtualagc/yaAGC/agc_engine.c) ([[REF-DOC-001]], [[REF-AGC-003]]):
1. **Quarter-Code (`QC`, bits `12–11`) & Peripheral-Code (`PC`, bits `12–10`) Sub-Opcodes**: Instructions addressing only `10`-bit erasable memory (`0000₈`–`1777₈`) or `9`-bit I/O channels (`000₈`–`777₈`) repurpose bits `12–11` (or `12–10`) to distinguish `4` (or `8`) distinct instructions under one `3`-bit opcode.
2. **The `EXTEND` Prefix (`TC 6` = `00006₈`)**: Sets the `ExtraCode` hardware flip-flop for the immediately following instruction (`1 MCT`), selecting the extended opcode table (`READ`..`MP`).

## Standard Instructions (`EXTEND = 0`, 15 Notes)

| Mnemonic | Octal Base | `QC` / Operand | `MCT` | Summary | Note |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`TC`** | `00000` | `12`-bit `K` | `1` | Transfer Control (`Q <- Z+1; Z <- K`) | [[AGC Instruction - TC]] |
| **`CCS`** | `01000` | `QC0`, `10`-bit `K` | `2` | Count, Compare, and Skip (`A <- DABS(K)`) | [[AGC Instruction - CCS]] |
| **`TCF`** | `012000`–`016000` | `QC!=0`, `12`-bit `K` | `1` | Transfer Control to Fixed (`Z <- K`, no `Q` save) | [[AGC Instruction - TCF]] |
| **`DAS`** | `020000` | `QC0`, `10`-bit `K` | `3` | Double Precision Add to Storage (`(K-1,K) += (A,L)`) | [[AGC Instruction - DAS]] |
| **`LXCH`** | `022000` | `QC1`, `10`-bit `K` | `2` | Exchange `L` with Erasable `K` | [[AGC Instruction - LXCH]] |
| **`INCR`** | `024000` | `QC2`, `10`-bit `K` | `2` | Increment Erasable `K` by `+1` | [[AGC Instruction - INCR]] |
| **`ADS`** | `026000` | `QC3`, `10`-bit `K` | `2` | Add `A` to Storage `K` (`A <- K <- A + K`) | [[AGC Instruction - ADS]] |
| **`CA`** | `030000` | `12`-bit `K` | `2` | Clear and Add (`A <- (K)`) | [[AGC Instruction - CA]] |
| **`CS`** | `040000` | `12`-bit `K` | `2` | Clear and Subtract (`A <- ~(K)`) | [[AGC Instruction - CS]] |
| **`INDEX`** | `050000` | `10`-bit `K` | `2` | Add `(K)` to next instruction word (`Z+1`) | [[AGC Instruction - INDEX]] |
| **`DXCH`** | `052000` | `QC1`, `10`-bit `K` | `3` | Double Exchange `(A,L) <-> (K-1,K)` | [[AGC Instruction - DXCH]] |
| **`TS`** | `054000` | `QC2`, `10`-bit `K` | `2` | Transfer to Storage (`K <- ovf(A)`, skip on ovf) | [[AGC Instruction - TS]] |
| **`XCH`** | `056000` | `QC3`, `10`-bit `K` | `2` | Exchange `A` with Erasable `K` | [[AGC Instruction - XCH]] |
| **`AD`** | `060000` | `12`-bit `K` | `2` | Add `(K)` to `A` (1's complement EAC) | [[AGC Instruction - AD]] |
| **`MASK`** | `070000` | `12`-bit `K` | `2` | Bitwise AND `A <- A & (K)` | [[AGC Instruction - MASK]] |

## Extended Instructions (`EXTEND = 1`, 18 Notes)

| Mnemonic | Octal Base | `QC`/`PC` / Operand | `MCT` | Summary | Note |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`READ`** | `000000` | `PC0`, `9`-bit `KC` | `2` | Read I/O Channel `KC` into `A` | [[AGC Instruction - READ]] |
| **`WRITE`** | `001000` | `PC1`, `9`-bit `KC` | `2` | Write `A` to I/O Channel `KC` | [[AGC Instruction - WRITE]] |
| **`RAND`** | `002000` | `PC2`, `9`-bit `KC` | `2` | Read & AND `A <- A & Ch[KC]` | [[AGC Instruction - RAND]] |
| **`WAND`** | `003000` | `PC3`, `9`-bit `KC` | `2` | Write & AND `Ch[KC] <- A <- A & Ch[KC]` | [[AGC Instruction - WAND]] |
| **`ROR`** | `004000` | `PC4`, `9`-bit `KC` | `2` | Read & OR `A <- A | Ch[KC]` (`WOR` = `PC5`) | [[AGC Instruction - ROR]] |
| **`RXOR`** | `006000` | `PC6`, `9`-bit `KC` | `2` | Read & XOR `A <- A ^ Ch[KC]` | [[AGC Instruction - RXOR]] |
| **`EDRUPT`** | `007000` | `PC7`, `9`-bit `KC` | `2` (+`1`) | Software-triggered interrupt request | [[AGC Instruction - EDRUPT]] |
| **`DV`** | `010000` | `QC0`, `10`-bit `K` | `6` | Divide `(A,L)` by `(K)` (`A <- Q, L <- Rem`) | [[AGC Instruction - DV]] |
| **`BZF`** | `012000`–`016000` | `QC!=0`, `12`-bit `K` | `1`/`2` | Branch if `A == +0` or `-0` | [[AGC Instruction - BZF]] |
| **`MSU`** | `020000` | `QC0`, `10`-bit `K` | `2` | Modular Subtract (`A <- A - K` 2's comp) | [[AGC Instruction - MSU]] |
| **`QXCH`** | `022000` | `QC1`, `10`-bit `K` | `2` | Exchange `Q` with Erasable `K` | [[AGC Instruction - QXCH]] |
| **`AUG`** | `024000` | `QC2`, `10`-bit `K` | `2` | Augment `(K)` away from zero (`±1`) | [[AGC Instruction - AUG]] |
| **`DIM`** | `026000` | `QC3`, `10`-bit `K` | `2` | Diminish `(K)` toward zero (`∓1` if `!= ±0`) | [[AGC Instruction - DIM]] |
| **`DCA`** | `030000` | `12`-bit `K` (`K-1,K`) | `3` | Double Clear and Add `(A,L) <- (K-1,K)` | [[AGC Instruction - DCA]] |
| **`DCS`** | `040000` | `12`-bit `K` (`K-1,K`) | `3` | Double Clear and Subtract `(A,L) <- ~(K-1,K)` | [[AGC Instruction - DCS]] |
| **`SU`** | `060000` | `QC0`, `10`-bit `K` | `2` | Subtract `A <- A - (K)` (1's complement) | [[AGC Instruction - SU]] |
| **`BZMF`** | `062000`–`066000` | `QC!=0`, `12`-bit `K` | `1`/`2` | Branch if `A <= 0` (`+0`, `-0`, or negative) | [[AGC Instruction - BZMF]] |
| **`MP`** | `070000` | `12`-bit `K` | `3` | Multiply `(A,L) <- A * (K)` (fractional DP) | [[AGC Instruction - MP]] |

*(Note: `INDEX` with `EXTEND = 1` uses `050000`–`057777` `12`-bit `K` and preserves `EXTEND` for the indexed target.)*

## Special & Assembler Pseudo-Op Instructions (7 Notes)

| Mnemonic | Underlying Machine Word | `MCT` | Summary | Note |
| :--- | :--- | :--- | :--- | :--- |
| **`EXTEND`** | `TC $6` (`00006₈`) | `1` | Sets `ExtraCode` flip-flop for next instruction | [[AGC Instruction - EXTEND]] |
| **`RELINT`** | `TC $3` (`00003₈`) | `1` | Enables hardware interrupts (`AllowInterrupt = 1`) | [[AGC Instruction - RELINT]] |
| **`INHINT`** | `TC $4` (`00004₈`) | `1` | Inhibits hardware interrupts (`AllowInterrupt = 0`) | [[AGC Instruction - INHINT]] |
| **`RESUME`** | `INDEX $17` (`50017₈`) | `2` | Returns from interrupt via `ZRUPT`/`BRUPT` | [[AGC Instruction - RESUME]] |
| **`XLQ`** | `TC L` (`00001₈`) | `1` | Transfers control to instruction in register `L` | [[AGC Instruction - XLQ]] |
| **`RETURN`** | `TC Q` (`00002₈`) | `1` | Returns from subroutine via register `Q` | [[AGC Instruction - RETURN]] |
| **`NOOP`** | `CA A` (`30000₈`) or `TCF +1` | `2`/`1` | Context-dependent no-operation (erasable vs. fixed) | [[AGC Instruction - NOOP]] |

## Companion Abort Guidance System ISA

- [[AGS MARCO 4418 Instruction Set]] — Complete `18`-bit 2's complement instruction set of the Lunar Module backup AEA.

---
**Book Chapters & Code:** [[Chapter 05 - Instruction Set]] | [[Chapter 06 - Arithmetic and Mathematics]] | [[Original Source Code Index]] | [[Annotated Source Code Index]] | [[Laboratory Exercises Index]]
**Related:** [[AGC Central Registers]] | [[AGC Memory Map and Superbank Table]] | [[AGC IO Channels Reference]]
