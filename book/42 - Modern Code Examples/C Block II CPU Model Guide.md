---
title: C Block II CPU Model Guide
aliases:
  - C CPU Model
  - C11 AGC CPU Guide
tags:
  - apollo
  - agc
  - c11
  - cpu
  - code-example
type: code-example
chapter: null
section: 42 - Modern Code Examples
systems:
  - AGC
status: explanatory-model
---

# C Block II CPU Model Guide

**Navigation:** [[Modern Code Examples Index]] | [[Laboratory Exercises Index]] | [[Table of Contents]]
**Sibling Guides:** [[Python AGC Models Guide]] | [[TypeScript AGC Architecture Guide]]
**References:** [[REF-MOD-003]] | [[REF-AGC-003]]

> [!WARNING]
> **Educational Model (`explanatory-model`):** [agc_cpu.h](c/agc_cpu.h) and [agc_cpu.c](c/agc_cpu.c) implement a clean, zero-dependency C11 model of the Block II AGC CPU and memory banking system. While register layout, 1's complement overflow rules, opcode encoding, and Superbank translation follow Block II specifications, sub-cycle `T1`–`T12` micro-sequences, hardware watchdog traps (`TC Trap`, `Night Watchman`, `Rupt Lock`), and peripheral socket I/O are intentionally omitted. Use `yaAGC` ([[REF-AGC-003]]) for full hardware emulation.

## Architectural Coverage

### 1. Central Registers & 16-Bit Accumulator
- `A` (`00₈`), `L` (`01₈`), `Q` (`02₈`) are stored as 16-bit internal registers (`0177777₈` mask) so `A` captures `S2` (bit 16) and `S1` (bit 15) overflow during `AD`, `SU`, and `ADS`.
- `EB` (`03₈`), `FB` (`04₈`), `Z` (`05₈`), `BB` (`06₈`), and `S` (last effective 12-bit address) are synchronized so writes to `BB` update both `EB` (bits `2..0`) and `FB` (bits `14..10`), and vice versa.
- Interrupt save locations `ARUPT` (`010₈`), `LRUPT` (`011₈`), `QRUPT` (`012₈`), `ZRUPT` (`015₈`), and `BBRUPT` (`016₈`) live in Erasable Bank `0` (`0000₈`–`0377₈`).

### 2. Memory Map, Banking, & Superbank
- **Erasable (`0000₈`–`1777₈`):** `8` banks × `256` words (`0000₈`–`1377₈` unswitched banks `0`–`2`; `1400₈`–`1777₈` switched via `EB`).
- **Fixed (`2000₈`–`7777₈`):** `36` banks × `1024` words (`4000₈`–`7777₈` fixed-fixed banks `2`–`3`; `2000₈`–`3777₈` switched via `FB`). When `FB` selects banks `30₈`–`37₈` and Channel `07` bit `0100₈` (`AGC_SUPERBANK_BIT`) is set, `agc_effective_fixed_bank()` adds `010₈`, addressing Superbank `40₈`–`43₈`.

### 3. Instruction Set & Interrupts
- **Basic instructions:** `TC` (`0`, including `RELINT`=`TC 3`, `INHINT`=`TC 4`, `EXTEND`=`TC 6`), `CCS` (`1/0`, preserving 16-bit `odabs` overflow bit 15 when inspecting `A`/`L`/`Q`), `TCF` (`1/1..3`), `LXCH`/`INCR`/`ADS` (`2`), `CA` (`3`), `CS` (`4`), `INDEX` (`5/0`, plus `RESUME` at `017₈`), `DXCH` (`5/1`), `TS` (`5/2`), `XCH` (`5/3`), `AD` (`6`), `MASK` (`7`).
- **Extended instructions (`EXTEND` prefix):** `READ`/`WRITE`/`RAND`/`WAND`/`ROR`/`RXOR` (`0`), `DV` (`1/0`), `BZF` (`1/1..3`), `INDEX` (`5`), `SU` (`6/0`), `BZMF` (`6/1..3`), `MP` (`7`).
- **Interrupt save/resume:** `agc_trigger_interrupt()` inhibits interrupts during `INHINT`, `EXTEND`, `INDEX`, active ISRs, and whenever `A` holds un-corrected 16-bit overflow (`S2 != S1`), since `ARUPT` is only 15 bits wide; when accepted, it snapshots central state to `ARUPT..BBRUPT`, sets `in_isr = true` and `allow_interrupt = false`, and vectors `Z`; `RESUME` restores `Z` from `ZRUPT` and re-enables interrupts.

## Compiling & Running Tests (Clean `/tmp` Build)

Compile into a temporary binary in `/tmp` so no compiled artifact pollutes `book/`:

```sh
BIN="$(mktemp /tmp/test_agc_cpu.XXXXXX)" && cc -std=c11 -Wall -Wextra -Werror "book/42 - Modern Code Examples/c/agc_cpu.c" "book/42 - Modern Code Examples/c/test_agc_cpu.c" -o "$BIN" && "$BIN" && rm -f "$BIN"
```

Used in [[Lab 03 - Instruction Decoding]], [[Lab 04 - Short AGC Assembly Program]], [[Lab 05 - Memory Banking and Superbank]], and [[Lab 07 - Interrupt Handling and T6]].
