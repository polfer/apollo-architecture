---
title: Opcode Encoding and Quarter-Code Instructions
aliases:
  - AGC Opcode Encoding
  - Quarter-Code Instructions
tags:
  - apollo
  - instruction-set
  - opcodes
  - encoding
type: technical-note
chapter: 5
section: 05 - Instruction Set
systems:
  - AGC
status: verified
order: 2
prev: "[[Chapter 05 - Instruction Set]]"
next: "[[The EXTEND Bit and Extended Instructions]]"
sources:
  - REF-ISA-001
  - REF-ISA-002
  - REF-HW-002
  - REF-IMG-021
---

# Opcode Encoding and Quarter-Code Instructions

**Navigation:** [[Table of Contents]] | [[Chapter 05 - Instruction Set]] | Prev: [[Chapter 05 - Instruction Set]] | Next: [[The EXTEND Bit and Extended Instructions]]
**Related:** [[The EXTEND Bit and Extended Instructions]] | [[Word Format and Parity Checking]] | [[AGC Instruction Set Reference]]
**Sources & Docs:** [[REF-ISA-001]] | [[REF-ISA-002]] | [[REF-HW-002]] | [[REF-IMG-021]] | [agc_disassembler.c](../../reference/source/virtualagc/yaAGC/agc_disassembler.c)

---

At first glance, assigning 12 bits of a 15-bit instruction to a memory address leaves only 3 opcode bits—enough for just 8 operations. Yet the Block II `AGC` needed separate instructions to read, store, exchange, increment, add, subtract, branch, call subroutines, and index. MIT solved this bit squeeze by exploiting a fundamental asymmetry of the `AGC` memory map: **you never write to Fixed ROM, and you almost never branch into Erasable RAM!**

![[AGC-Instruction-Encoding-and-Quarter-Codes.svg|650]]
**Figure 5.1:** Complete Block II `AGC` instruction encoding layout across basic (`EXTEND = 0`) and extended (`EXTEND = 1`) modes, showing 3-bit primary opcodes, 2-bit quarter-codes (`bits 12..11`), 3-bit peripheral codes (`bits 12..10`), and 12-bit / 10-bit / 9-bit operand fields. *Provenance:* Original high-contrast diagram verified against `yaAGC/agc_disassembler.c` and `yaYUL/Pass.c`, see [[REF-IMG-021]].

## How Quarter-Codes Reclaim Opcode Bits

Recall from [[Memory Banking EB FB BB and Superbank]] that:
- **All Erasable RAM** (both unswitched `0000`–`1377₈` and switched `1400`–`1777₈`) lies in addresses **`0000`–`1777₈`** (`10` bits: bits `12..11` are always `00₂`).
- **All Fixed ROM** (both switched `2000`–`3777₈` and fixed-fixed `4000`–`7777₈`) lies in addresses **`2000`–`7777₈`** (`12` bits where bits `12..11` are **`01₂`, `10₂`, or `11₂`**—never `00₂`!).

That geometric split gave MIT's hardware designers an ingenious trick: whenever an instruction **must target writable Erasable RAM** (such as `TS` store, `XCH` exchange, `INCR` increment, `ADS` add-to-storage, `DAS` double-add-to-storage, `LXCH`, `DXCH`, `CCS`), its effective address never needs bits `12..11` to be anything other than `00₂`—or hardware simply ignores bits `12..11` as address bits and repurposes **`bits 12..11` as a 2-bit "Quarter-Code" (`QC`)**!

Even better: for opcode `1` (`01₂` in `OC`, `1xxxx₈`), **quarter-code `00₂` (`10000`–`11777₈`)** encodes **`CCS` (10-bit erasable branch)**, while the remaining three quarter-codes **`01₂`, `10₂`, `11₂` (`12000`–`17777₈`)** encode **`TCF` (12-bit fixed-only unconditional jump)**—because `TCF` is only permitted to jump to Fixed ROM (`2000`–`7777₈`), where bits `12..11` are guaranteed nonzero!

## Complete Basic Instruction Table (`EXTEND = 0`)

Verified directly against `yaAGC/agc_disassembler.c` (lines 95–170, [[REF-ISA-002]]) and `yaAGC/agc_engine.c` (lines 2590–3021, [[REF-HW-002]]):

| Octal Prefix | `OC` (`15..13`) | `QC` (`12..11`) | Mnemonic | Operand Width & Space | `MCT` | Core Operation |
| :--- | :---: | :---: | :--- | :--- | :---: | :--- |
| `00000`–`07777` | `0` | *addr* | [[AGC Instruction - TC]] | `12`-bit (Any memory) | `1` | `Q ← Z; Z ← K` (special `K=3,4,6`) |
| `10000`–`11777` | `1` | `00` | [[AGC Instruction - CCS]] | `10`-bit (Erasable `0000`–`1777`) | `2` | `A ← DABS(K)`; 4-way skip on sign/zero |
| `12000`–`17777` | `1` | `01..11` | [[AGC Instruction - TCF]] | `12`-bit (Fixed `2000`–`7777`) | `1` | `Z ← K` (does *not* overwrite `Q`) |
| `20000`–`21777` | `2` | `00` | [[AGC Instruction - DAS]] | `10`-bit (`K` encoded as `K+1`) | `3` | Double-precision `Mem[K,K+1] += A,L` |
| `22000`–`23777` | `2` | `01` | [[AGC Instruction - LXCH]] | `10`-bit (Erasable) | `2` | Exchange `L ↔ Mem[K]` (`K=7` → `ZL`) |
| `24000`–`25777` | `2` | `10` | [[AGC Instruction - INCR]] | `10`-bit (Erasable) | `2` | `Mem[K] ← Mem[K] + 1` (1's comp) |
| `26000`–`27777` | `2` | `11` | [[AGC Instruction - ADS]] | `10`-bit (Erasable) | `2` | `A ← A + Mem[K]; Mem[K] ← A` |
| `30000`–`37777` | `3` | *addr* | [[AGC Instruction - CA]] | `12`-bit (Any memory) | `2` | `A ← Mem[K]` (`CAE`/`CAF` assembler checks) |
| `40000`–`47777` | `4` | *addr* | [[AGC Instruction - CS]] | `12`-bit (Any memory) | `2` | `A ← ~Mem[K]` (1's comp negate; `K=0` → `COM`) |
| `50000`–`51777` | `5` | `00` | [[AGC Instruction - INDEX]] | `10`-bit (Erasable) | `2` | Next instruction word `+= Mem[K]` (`K=17` → `RESUME`) |
| `52000`–`53777` | `5` | `01` | [[AGC Instruction - DXCH]] | `10`-bit (`K` encoded as `K+1`) | `3` | Double exchange `A,L ↔ Mem[K,K+1]` |
| `54000`–`55777` | `5` | `10` | [[AGC Instruction - TS]] | `10`-bit (Erasable) | `2` | `Mem[K] ← ovf_corr(A)`; skip `+1` & set `A=±1` on overflow |
| `56000`–`57777` | `5` | `11` | [[AGC Instruction - XCH]] | `10`-bit (Erasable) | `2` | Exchange `A ↔ Mem[K]` |
| `60000`–`67777` | `6` | *addr* | [[AGC Instruction - AD]] | `12`-bit (Any memory) | `2` | `A ← A + Mem[K]` (1's comp + `EAC`; `K=0` → `DOUBLE`) |
| `70000`–`77777` | `7` | *addr* | [[AGC Instruction - MASK]] | `12`-bit (Any memory) | `2` | `A ← A & Mem[K]` (bitwise AND) |

## Special Address Aliases & `K+1` Encoding Quirks

Look closely at two subtle encoding details in `agc_disassembler.c` (lines 97–162, [[REF-ISA-002]]) that trip up anyone reading raw octal dumps for the first time:

1. **Double-Word Instructions Encode `K + 1` in the Binary Word!**
   When you write `DAS MYPAIR` (`MYPAIR` at `0500₈`), `DXCH Z` (`Z` at `0005₈`), `DCA DPVAL`, or `DCS DPVAL`, **`yaYUL` assembles the operand field as `K + 1`** (`0501₈`, `0006₈`, etc.)! Why? Because the hardware micro-sequence fetches/writes the **low-order word first** (`K + 1`, paired with `L`), then decrements the internal address buffer (`-1`) to fetch/write the **high-order word** (`K`, paired with `A`)—saving a `+1` adder step on `S` during the first memory cycle! Thus `DTCB` (`DXCH Z`) assembles to **`52006₈`** (`52000 + 5 + 1`), and `DTCF` (`DXCH FBANK`) assembles to **`52005₈`** (`52000 + 4 + 1`).
2. **Zero-Operand Mnemonics Are Hardware-Aliased Special Addresses:**
   - `EXTEND` = `TC 0006₈` (`00006₈`)
   - `INHINT` = `TC 0004₈` (`00004₈`)
   - `RELINT` = `TC 0003₈` (`00003₈`)
   - `RETURN` = `TC Q` (`00002₈`)
   - `XLQ` = `TC L` (`00001₈`)
   - `XXALQ` = `TC A` (`00000₈`)
   - `RESUME` = `INDEX 0017₈` (`50017₈`, `BRUPT`)
   - `COM` = `CS A` (`40000₈`)
   - `DOUBLE` = `AD A` (`60000₈`)
   - `DDOUBL` = `DAS A` (`20001₈` because `A+1 = L = 1`!)
   - `OVSK` = `TS A` (`54000₈`)
   - `TCAA` = `TS Z` (`54005₈`)
   - `ZL` = `LXCH 0007₈` (`22007₈`, exchanges `L` with hardwired `ZERO`!)
   - `NOOP` = `CA A` (`30000₈`) inside erasable memory, or `TCF .+1` inside fixed memory (because `CA A` alters nothing, or jumping to the next word takes `1 MCT` instead of `2 MCT`!).

> [!EXAMPLE]
> **Decoding Raw Octal Instruction Words by Hand:**
> - **`31405₈`:** Top octal digit = `3` (`CA`), 12-bit address = `1405₈` → **`CA 1405`** (loads contents of switched erasable `1405₈` into `A`, `2 MCT`).
> - **`54412₈`:** Top digit = `5` (`101₂`). Second octal digit = `4` (`100₂`), so `QC` (`bits 12..11`) = `10₂` (**`TS`**), 10-bit address = `0412₈` (`54412 & 01777 = 0412₈`) → **`TS 0412`** (`2 MCT`).
> - **`52006₈`:** Top digit = `5`, second digit = `2` (`010₂`), so `QC` = `01₂` (**`DXCH`**), raw address field = `0006₈`. Subtract `1` for double-word `K+1` encoding → `0005₈` (`Z`!) → **`DXCH Z`** (`DTCB`, `3 MCT`).

In the next note, we see how executing **`00006₈` (`EXTEND`)** flips a single hardware flip-flop to double the instruction set cleanly.

## Knowledge Graph Links

- **Related Notes:** [[The EXTEND Bit and Extended Instructions]] | [[Indexing Addressing and Bank Switching]] | [[AGC Instruction Set Reference]]
- **Instructions:** [[AGC Instruction - TC]] | [[AGC Instruction - CCS]] | [[AGC Instruction - TCF]] | [[AGC Instruction - TS]] | [[AGC Instruction - DXCH]] | [[AGC Instruction - DAS]]
