---
title: The EXTEND Bit and Extended Instructions
aliases:
  - EXTEND Bit
  - Extended Instructions
tags:
  - apollo
  - instruction-set
  - extend
  - extracode
type: technical-note
chapter: 5
section: 05 - Instruction Set
systems:
  - AGC
status: verified
order: 3
prev: "[[Opcode Encoding and Quarter-Code Instructions]]"
next: "[[Indexing Addressing and Bank Switching]]"
sources:
  - REF-ISA-001
  - REF-ISA-002
  - REF-HW-002
---

# The `EXTEND` Bit and Extended Instructions

**Navigation:** [[Table of Contents]] | [[Chapter 05 - Instruction Set]] | Prev: [[Opcode Encoding and Quarter-Code Instructions]] | Next: [[Indexing Addressing and Bank Switching]]
**Related:** [[Opcode Encoding and Quarter-Code Instructions]] | [[Indexing Addressing and Bank Switching]] | [[AGC Instruction - EXTEND]]
**Sources & Docs:** [[REF-ISA-001]] | [[REF-ISA-002]] | [[REF-HW-002]] | [agc_disassembler.c](../../reference/source/virtualagc/yaAGC/agc_disassembler.c) | [agc_engine.c](../../reference/source/virtualagc/yaAGC/agc_engine.c)

---

In Block I, the `AGC` had only 11 native instructions: there was no hardware multiply, no hardware divide, no double-precision load, and no dedicated I/O port instruction (multiplication and division had to be coded as software shift-and-add loops!). For Block II, MIT needed hardware `MP`, `DV`, `DCA`/`DCS`, `SU`, conditional branches `BZF`/`BZMF`, and bitwise I/O instructions—without expanding the 15-bit instruction word ([[REF-HIST-002]], [[REF-ISA-001]]).

Their solution was **extracode prefixing via the `EXTEND` instruction** (`TC 00006₈` = `00006₈`). Executing `EXTEND` took **`1 MCT` (`11.72 µs`)** and set a single 1-bit hardware flip-flop—**`ExtraCode`** (often called the `EXTEND` bit or `SQ` extension bit)—for **the very next instruction only** (`agc_engine.c` lines 2618–2624, 3488–3489, [[REF-HW-002]]).

## How `EXTEND` Works in Hardware

1. **Setting `ExtraCode`:** Why did `EXTEND` reuse `TC 0006₈`? In normal execution, nobody ever wanted to jump to erasable register `0006` (`BB` register) as code! So hardware intercepted `TC` with `K = 0006₈`: instead of writing `Q` and branching to `0006`, it left `Q` untouched, incremented `Z` normally to `Z + 1`, and set **`ExtraCode = 1`**.
2. **Interrupt Suppression:** While `ExtraCode == 1`, hardware **inhibits all external interrupts** (`!State->ExtraCode` in `agc_engine.c` line 2490). Why? Because `BRUPT` only saves one 15-bit instruction word, not the `ExtraCode` flip-flop! If an interrupt fired *between* `EXTEND` and `MP X`, resuming would lose `ExtraCode` and execute `MASK X` instead of `MP X`! (The lone exception is `EXTEND; INDEX K`, where `KeepExtraCode = 1` preserves `ExtraCode` across `INDEX` so the *indexed* target instruction runs in extended mode!)
3. **Automatic Reset:** After the extended instruction finishes (except `INDEX` or `EXTEND` itself), `ExtraCode` automatically clears back to `0`.

## Complete Extended Instruction Table (`EXTEND = 1`)

Verified directly against `yaAGC/agc_disassembler.c` (lines 172–249, [[REF-ISA-002]]) and `yaAGC/agc_engine.c` (lines 3022–3470, [[REF-HW-002]]):

### Group 1: Peripheral I/O & Diagnostic Interrupt (`OC = 0`, 3-bit Peripheral Code in Bits `12..10`, 9-Bit Channel `KC`)

| Octal Range | `PC` (`12..10`) | Mnemonic | `MCT` | Semantics (`KC` = `000`–`777₈`) |
| :--- | :---: | :--- | :---: | :--- |
| `00000`–`00777` | `0` | [[AGC Instruction - READ]] | `2` | `A ← Ch[KC]` |
| `01000`–`01777` | `1` | [[AGC Instruction - WRITE]] | `2` | `Ch[KC] ← ovf_corr(A)` |
| `02000`–`02777` | `2` | [[AGC Instruction - RAND]] | `2` | `A ← ovf_corr(A) & Ch[KC]` |
| `03000`–`03777` | `3` | [[AGC Instruction - WAND]] | `2` | `A ← Ch[KC] ← ovf_corr(A) & Ch[KC]` |
| `04000`–`04777` | `4` | [[AGC Instruction - ROR]] | `2` | `A ← ovf_corr(A) | Ch[KC]` |
| `05000`–`05777` | `5` | **WOR** | `2` | `A ← Ch[KC] ← ovf_corr(A) | Ch[KC]` |
| `06000`–`06777` | `6` | [[AGC Instruction - RXOR]] | `2` | `A ← ovf_corr(A) ^ Ch[KC]` |
| `07000`–`07777` | `7` | [[AGC Instruction - EDRUPT]] | `2`/`3` | Trigger hardware interrupt sequence (`ZRUPT`/`BRUPT`, checkout use) |

*(Note: `WOR` (`PC=5`) is assembled by `yaYUL` and executed by `yaAGC`; see [[AGC Instruction Set Reference]] for the complete extended peripheral opcode summary.)*

### Group 2: Extended Arithmetic, Memory Moves, and Conditional Branches (`OC = 1..7`)

| Octal Range | `OC` | `QC` (`12..11`) | Mnemonic | Operand Space | `MCT` | Core Operation |
| :--- | :---: | :---: | :--- | :--- | :---: | :--- |
| `10000`–`11777` | `1` | `00` | [[AGC Instruction - DV]] | `10`-bit Erasable | `6` | Signed 29-bit `(A,L) / Mem[K]` → quotient in `A`, remainder in `L` |
| `12000`–`17777` | `1` | `01..11` | [[AGC Instruction - BZF]] | `12`-bit Fixed | `1` / `2` | Branch to `K` if `A == +0` or `A == -0` (no overflow!) |
| `20000`–`21777` | `2` | `00` | [[AGC Instruction - MSU]] | `10`-bit Erasable | `2` | Modulo (2's comp / unsigned) subtract `A - Mem[K]` (for timer diffs!) |
| `22000`–`23777` | `2` | `01` | [[AGC Instruction - QXCH]] | `10`-bit Erasable | `2` | Exchange `Q ↔ Mem[K]` (`K=7` → `ZQ` `22007₈`) |
| `24000`–`25777` | `2` | `10` | [[AGC Instruction - AUG]] | `10`-bit Erasable | `2` | Augment magnitude away from zero (`+` adds `+1`; `-` adds `-1`) |
| `26000`–`27777` | `2` | `11` | [[AGC Instruction - DIM]] | `10`-bit Erasable | `2` | Diminish magnitude toward zero (`±0` unchanged) |
| `30000`–`37777` | `3` | *addr* | [[AGC Instruction - DCA]] | `12`-bit (`K+1` encoded) | `3` | Double Clear & Add: `A,L ← Mem[K,K+1]` |
| `40000`–`47777` | `4` | *addr* | [[AGC Instruction - DCS]] | `12`-bit (`K+1` encoded) | `3` | Double Clear & Subtract: `A,L ← ~Mem[K,K+1]` (`K=1` → `DCOM` `40001₈`) |
| `50000`–`57777` | `5` | *addr* | [[AGC Instruction - INDEX]] | `12`-bit (Any memory!) | `2` | Next word `+= Mem[K]`, **keeping `ExtraCode = 1`**! |
| `60000`–`61777` | `6` | `00` | [[AGC Instruction - SU]] | `10`-bit Erasable | `2` | Subtract `A ← A - Mem[K]` (1's comp) |
| `62000`–`67777` | `6` | `01..11` | [[AGC Instruction - BZMF]] | `12`-bit Fixed | `1` / `2` | Branch to `K` if `A <= 0` (`A == +0`, `A == -0`, or `A < 0` incl. `-ovf`) |
| `70000`–`77777` | `7` | *addr* | [[AGC Instruction - MP]] | `12`-bit (Any memory) | `3` | Signed multiply `A,L ← A * Mem[K]` (`K=0` → `SQUARE` `70000₈`) |

> [!TIP]
> Look closely at **`BZF`/`BZMF`** timing (`agc_engine.c` lines 508, 3206–3220, 3405–3419) and why **`SU` is extended while `AD` is basic**:
> - In `1`'s complement, negation is `CS`, so programmers subtracted via `CA X; CS Y; AD X` or `EXTEND; SU Y`, trading 1 extra cycle (`EXTEND` = `1 MCT`) on subtractions to keep `AD` (`1` word, `2 MCT`) ultra-fast.
> - Notice **`MSU`** (Modular Subtract): because hardware timers (`TIME1`..`TIME5`) and `CDU` counters wrapped cleanly in binary, subtracting two unsigned 15-bit timestamps with `MSU` avoided `-0`/`+0` ambiguity in `1`'s-complement `SU`!
> - Notice **`INDEX`** in extended mode: basic `INDEX` only has a `10`-bit operand (erasable RAM only), whereas `EXTEND; INDEX K` has a **`12`-bit operand**—essential for indexing lookup tables stored in Fixed ROM!

## Cost-Effectiveness of Prefixing vs. Variable-Length ISAs

Modern engineers recognize `EXTEND` as an ultra-compact **prefix opcode** (conceptually akin to `0x0F` two-byte prefixes in x86 or Thumb-2 `32`-bit prefixes, except fixed at `1` word and `1` bit of CPU state). Because `~70%` of typical `AGC` code consists of basic `CA`, `TS`, `AD`, `TC`, `TCF`, `CCS`, and `INDEX`, paying a `1`-word / `1`-`MCT` prefix only on `MP`, `DV`, `DCA`, `SU`, `BZF`, and I/O instructions kept overall code size dramatically smaller than widening every instruction word to 16 or 18 bits!

## Knowledge Graph Links

- **Related Notes:** [[Opcode Encoding and Quarter-Code Instructions]] | [[Indexing Addressing and Bank Switching]] | [[AGC Instruction Set Reference]]
- **Instructions:** [[AGC Instruction - EXTEND]] | [[AGC Instruction - MP]] | [[AGC Instruction - DV]] | [[AGC Instruction - BZF]] | [[AGC Instruction - BZMF]] | [[AGC Instruction - DCA]] | [[AGC Instruction - SU]]
