---
title: Chapter 05 - Instruction Set
aliases:
  - Chapter 05
  - Instruction Set
tags:
  - apollo
  - instruction-set
  - agc
  - assembly
type: chapter-index
chapter: 5
section: 05 - Instruction Set
systems:
  - AGC
status: verified
order: 1
prev: "[[Memory Banking EB FB BB and Superbank]]"
next: "[[Opcode Encoding and Quarter-Code Instructions]]"
sources:
  - REF-ISA-001
  - REF-ISA-002
  - REF-HW-002
  - REF-MEM-001
---

# Chapter 05: Instruction Set

**Navigation:** [[Table of Contents]] | [[Chapter 05 - Instruction Set]] | Prev: [[Memory Banking EB FB BB and Superbank]] | Next: [[Opcode Encoding and Quarter-Code Instructions]]
**Related:** [[Chapter 04 - Memory Architecture]] | [[Chapter 06 - Arithmetic and Mathematics]] | [[AGC Instruction Set Reference]]
**Sources & Docs:** [[REF-ISA-001]] | [[REF-ISA-002]] | [[REF-HW-002]] | [[REF-MEM-001]] | [Pass.c](../../reference/source/virtualagc/yaYUL/Pass.c)

---

Every 15-bit instruction word in the Block II Apollo Guidance Computer (`AGC`) had to solve a brutal bit-budget puzzle: **how do you encode a rich general-purpose instruction set—including arithmetic, logic, double-precision memory moves, multiply/divide, I/O port masking, indirect indexing, and subroutines—when 12 of your 15 bits are already consumed by a memory address?**

With only `3` bits left over (`2³ = 8` top-level opcodes), a naive design would be trapped at 8 instructions. MIT Instrumentation Laboratory broke out of that box using three interlocking architectural tricks—**quarter-code address-space stealing**, the **`EXTEND` state prefix**, and **special-register aliasing**—turning 8 raw opcode slots into **34 native hardware instructions** plus over a dozen zero-operand pseudo-instructions ([[REF-ISA-001]], [[REF-ISA-002]]).

## Reading Sequence

1. [[Opcode Encoding and Quarter-Code Instructions]] — How `3`-bit primary opcodes (`0`–`7`), `2`-bit quarter-codes (`bits 12..11`), and `3`-bit peripheral codes pack `12`-bit fixed/erasable instructions alongside `10`-bit erasable-only instructions and `9`-bit I/O instructions.
2. [[The EXTEND Bit and Extended Instructions]] — Why `EXTEND` (`TC 6` = `00006₈`) was a single-cycle hardware flag rather than a prefix byte, how it unlocked `READ`/`WRITE`/bitwise I/O, `MP`, `DV`, `DCA`/`DCS`, `BZF`/`BZMF`, `AUG`/`DIM`, and `MSU`, and why interrupts are inhibited during an extended pair.
3. [[Indexing Addressing and Bank Switching]] — How `INDEX K` transforms any instruction via 1's-complement addition before decode (providing arrays, pointer dereferencing, and `12`-bit extended indexing), and how `BANKCALL`, `SWCALL`, `POSTJUMP`, and `SUPDACAL` switch `FB`, `EB`, and `SUPERBNK` cleanly.
4. [[Subroutine Calls Branching and Interrupt Control]] — The `TC`/`Q` single-level link register convention, the unique 4-way branch `CCS` ("Count, Compare, and Skip"), `BZF`/`BZMF`, `INHINT`/`RELINT`, and `RESUME` (`INDEX 017`) interrupt return mechanics.
5. [[YUL Assembly Conventions and Directives]] — How MIT's `YUL` assembler (and modern `yaYUL`) translated symbolic labels, `CADR`/`ECADR`/`2CADR`/`BBCON` address generators, `BLOCK`/`BANK`/`SETLOC` placement, `DEC`/`2DEC`/`OCT` constants, and `CAE`/`CAF`/`=MINUS` safety directives.

## Instruction Decoding Overview

```mermaid
flowchart TD
    Word["15-Bit Instruction Word (Bits 15..1) + ExtraCode Flag"] --> Ext{"ExtraCode == 0?"}
    Ext -->|"Yes (Basic)"| B3["Top 3 Bits (15..13) = 0..7"]
    B3 -->|"0, 3, 4, 6, 7"| B12["12-Bit Addr: TC, CA, CS, AD, MASK"]
    B3 -->|"1, 2, 5"| BQC["Inspect Bits 12..11 (Quarter-Code)"]
    BQC -->|"10-Bit Erasable"| B10["CCS, DAS, LXCH, INCR, ADS, INDEX, DXCH, TS, XCH"]
    BQC -->|"12-Bit Fixed (2000-7777)"| TCF["TCF"]
    Ext -->|"No (Extended)"| E3["Top 3 Bits (15..13) = 0..7"]
    E3 -->|"0"| EP["Bits 12..10 = Peripheral I/O (READ..EDRUPT)"]
    E3 -->|"3, 4, 5, 7"| E12["12-Bit Addr: DCA, DCS, INDEX, MP"]
    E3 -->|"1, 2, 6"| EQC["Inspect Bits 12..11: DV/MSU/QXCH/AUG/DIM/SU (10b) or BZF/BZMF (12b)"]
```

## Knowledge Graph Links

- **Complete Instruction Reference (`34`):** [[AGC Instruction Set Reference]] (with individual notes for every Block II instruction)
- **Next Chapter:** [[Chapter 06 - Arithmetic and Mathematics]]
