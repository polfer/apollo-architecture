---
title: YUL Assembly Conventions and Directives
aliases:
  - YUL Assembler Directives
  - yaYUL Conventions
tags:
  - apollo
  - instruction-set
  - yul
  - yayul
  - assembly
type: technical-note
chapter: 5
section: 05 - Instruction Set
systems:
  - AGC
status: verified
order: 6
prev: "[[Subroutine Calls Branching and Interrupt Control]]"
next: "[[Chapter 06 - Arithmetic and Mathematics]]"
sources:
  - REF-ISA-002
  - REF-MEM-001
  - REF-AGC-001
  - REF-AGC-002
---

# `YUL` Assembly Conventions and Directives

**Navigation:** [[Table of Contents]] | [[Chapter 05 - Instruction Set]] | Prev: [[Subroutine Calls Branching and Interrupt Control]] | Next: [[Chapter 06 - Arithmetic and Mathematics]]
**Related:** [[Indexing Addressing and Bank Switching]] | [[Memory Banking EB FB BB and Superbank]] | [[YUL Assembler Desk Checks and Configuration Control]]
**Sources & Docs:** [[REF-ISA-002]] | [[REF-MEM-001]] | [[REF-AGC-001]] | [[REF-AGC-002]] | [Pass.c](../../reference/source/virtualagc/yaYUL/Pass.c) | [ERASABLE_ASSIGNMENTS.agc](../../reference/source/agc/Luminary099/ERASABLE_ASSIGNMENTS.agc)

---

Reading `Comanche055` or `Luminary099` without knowing MIT's **`YUL`** assembler conventions (faithfully re-implemented in modern **`yaYUL`**, [[REF-ISA-002]]) can baffle even veteran assembly programmers. Numbers default to octal unless suffixed with `D`; instructions carry bank-safety pseudo-aliases like `CAE` and `CAF`; and a dozen specialized address directives (`CADR`, `2CADR`, `BBCON`, `ECADR`, `GENADR`) bridge the `12`-bit instruction field to the `38,912`-word banked physical memory.

## Source Line Syntax & Number Radix

In `YUL` (originally punched onto 80-column cards and later modernized in Virtual AGC `.agc` transcriptions, `yaYUL.c` lines 137–156, [[REF-ISA-002]]):
- **Column 1 (Labels):** Symbolic labels start in column 1 (up to 8 characters, e.g., `FINDVAC`, `DANZIG`, `P63SPOT`), or anonymous relative offsets `+2`, `-1` can anchor branches like `TCF +2` or `TCF -1` relative to the previous labeled line!
- **Operator & Operand:** Whitespace separates label, opcode/directive, operand, and `#`-prefixed comments (`#` marks comments in `.agc` transcriptions).
- **Octal by Default!** Any bare integer (`100`, `4000`, `017`) is parsed as **octal** (`GetOctOrDec.c`, [[REF-ISA-002]]), unless suffixed with **`D`** for decimal (`100D` = `100` decimal = `144₈`, `45D` = `55₈`)—though modern `yaYUL` also parses integers containing digits `8` or `9` as decimal.

## Memory Placement & Banking Directives

Verified directly in `yaYUL/Pass.c` (`ParsersBlock2`, lines 235–358, [[REF-ISA-002]]):

| Directive | Purpose & Assembly Effect |
| :--- | :--- |
| **`BANK N`** | Switches ROM assembly location counter to Fixed Bank `N` (`00`–`43₈`). Bare `BANK` advances to the next unused bank or resets location to next word boundary. |
| **`BLOCK N`** | Selects unbanked/fixed-fixed or unswitched erasable block (`BLOCK 02` → `4000`–`5777₈`; `BLOCK 03` → `6000`–`7777₈`). |
| **`SETLOC addr`** (or `LOC`) | Sets the assembly location counter explicitly (e.g., `SETLOC 61` in `ERASABLE_ASSIGNMENTS.agc`). |
| **`ERASE [+N]`** | Reserves `1` (or `N+1`, e.g., `STATE ERASE +15D` reserves `16` words!) in Erasable RAM without emitting ROM bytes. |
| **`EQUALS`** vs **`=`** | Both bind a symbol to an address or constant; by MIT convention (`ERASABLE_ASSIGNMENTS.agc` lines 33–54, [[REF-MEM-001]]), `EQUALS` denotes **chaining or shared overlay storage**, while `=` denotes **logical equivalence** for the same datum. |
| **`=MINUS sym`** | Defines a symbol equal to the 1's-complement negation of `sym`. |
| **`EBANK= sym`** | Tells `YUL` which Erasable Bank (`EB`) is assumed active at compile time so references to switched RAM (`1400`–`1777₈`) are validated against the expected bank! |
| **`SBANK= sym`** | Declares the active `SUPERBNK` (`CH07` bits) for assembling `CADR`/`2CADR`/`BBCON` constants in banks `30`–`43₈`. |
| **`CHECK= sym`** | Asserts at assembly time that the current location counter equals `sym` (a compile-time static layout assertion!). |
| **`COUNT` / `COUNT*` / `SUBRO`** | Bookkeeping metadata tracking module line/section counts and subroutine ownership in hardcopy listings. |

## Address Constants & Data Generators

Because a 12-bit instruction cannot name a remote fixed bank or erasable bank directly, `YUL` emitted structured 15-bit and 30-bit address constants for `BANKCALL`, `FINDVAC`, and `INTERPRETER` tables:

- **`GENADR sym` / `ADRES sym`:** Emits only the **12-bit `S`-register address** (`0000`–`7777₈`) of `sym` in bits `12..1` (`-GENADR` emits the 1's complement).
- **`ECADR sym`:** Emits a **15-bit Erasable Bank+Offset address** (`(EB << 8) | offset`) so a single load into `EBANK` + indirect `1400`–`1777₈` index reaches any word in `E0`–`E7`!
- **`CADR sym` / `FCADR sym`:** Emits a **15-bit Fixed Address** (`(FB << 10) | offset`, with `FB` in bits `15..11` and `10`-bit bank offset in bits `10..1`). Used directly after `TC BANKCALL` or `TC POSTJUMP`.
- **`BBCON sym` (`BBCON*`):** Emits the **15-bit `BBANK` + `SUPERBNK` word** (`(FB << 10) | (SUPER << 4) | EB`) matching `sym`—note how `SUPER` (`bits 7..5` of `CH07`) rides inside the unused middle bits `7..5` of `BBCON` (`INTER-BANK_COMMUNICATION.agc` lines 81–83, [[REF-MEM-001]])!
- **`2CADR sym` (`2FCADR`):** Emits **two consecutive words** (`CADR` in word 1, `BBCON` in word 2) specifying a complete 38K-word target `(FB, S, EB, SUPERBNK)`—used by `FINDVAC`, `NOVAC`, and `WAITLIST`!
- **`OCT` / `2OCT` / `DEC` / `2DEC` / `2DEC*` / `VN`:** Emits single-word (`15`-bit) or double-word (`29`-bit signed) octal/decimal/scaled-fractional constants (`2DEC 3.14159 B-2` scales by $2^{-2}$!), while `VN MMNN` packs `DSKY` Verb/Noun pairs into a single word (`128 * Verb + Noun` or octal-packed format).

## Safety Mnemonics: `CAE`, `CAF`, and `TCF`

Notice in `Pass.c` (lines 275–277, [[REF-ISA-002]]) that `YUL` had **three assembler aliases for the exact same hardware opcode `3xxxx₈` (`CA`)**:
- **`CA K`:** Clear and Add (any address).
- **`CAF K`:** Clear and Add **Fixed** (`YUL` throws a fatal error if `K` is in Erasable RAM—preventing programmers from accidentally loading a variable instead of a constant!).
- **`CAE K`:** Clear and Add **Erasable** (`YUL` throws a fatal error if `K` is in Fixed ROM!).

Similarly, **`TCR K`** is an alias for `TC K` signaling "this `TC` expects a subroutine return" rather than an unconditional jump, and **`MASK`** (`MSK`) / **`INDEX`** (`NDX`) accept classic shorthand mnemonics.

> [!TIP]
> Look at how `YUL` acted as a **primitive static type-checker** in 1968: `EBANK=` tracking, `CAF`/`CAE` bank-kind enforcement, `CHECK=` layout assertions, and `EXTEND` pairing checks caught entire classes of memory-corruption bugs *at assembly time* before a single copper sense wire was woven into a core rope!

With the instruction set and `YUL` conventions mastered, we now examine the arithmetic heart of the `AGC` in [[Chapter 06 - Arithmetic and Mathematics]]: why it used 1's complement, how `+0` and `-0` behaved, and how astronauts guided a spacecraft to the Moon using fixed-point integer scaling.

## Knowledge Graph Links

- **Related Notes:** [[Chapter 06 - Arithmetic and Mathematics]] | [[YUL Assembler Desk Checks and Configuration Control]] | [[AGC Instruction Set Reference]]
- **Next Chapter:** [[Chapter 06 - Arithmetic and Mathematics]]
