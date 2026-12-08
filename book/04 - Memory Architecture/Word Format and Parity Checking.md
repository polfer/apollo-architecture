---
title: Word Format and Parity Checking
aliases:
  - AGC Word Format
  - Odd Parity Bit
tags:
  - apollo
  - memory
  - word-format
  - parity
  - octal
type: technical-note
chapter: 4
section: 04 - Memory Architecture
systems:
  - AGC
status: verified
order: 4
prev: "[[Core Rope Fixed Memory and Weaving]]"
next: "[[Memory Banking EB FB BB and Superbank]]"
sources:
  - REF-HW-002
  - REF-MEM-001
  - REF-ISA-001
  - REF-ISA-002
  - REF-IMG-021
---

# Word Format and Parity Checking

**Navigation:** [[Table of Contents]] | [[Chapter 04 - Memory Architecture]] | Prev: [[Core Rope Fixed Memory and Weaving]] | Next: [[Memory Banking EB FB BB and Superbank]]
**Related:** [[CPU Central Registers ALU and Parity]] | [[Memory Banking EB FB BB and Superbank]] | [[Ones Complement Arithmetic and End-Around Carry]]
**Sources & Docs:** [[REF-HW-002]] | [[REF-MEM-001]] | [[REF-ISA-001]] | [[REF-ISA-002]] | [[REF-IMG-021]] | [agc_engine.c](../../reference/source/virtualagc/yaAGC/agc_engine.c)

---

Every memory cell in the Block II Apollo Guidance Computer (`AGC`)—whether a magnetized ferrite ring in Erasable RAM or a woven strand in Core Rope ROM—held **16 physical bits**, yet programmers wrote instructions and constants in **5-digit octal (`15` bits)**. Why did MIT choose a **15-bit + 1-parity** architecture when IBM mainframes used 36 bits and later minicomputers standardized on 16 or 12 bits?

The answer lies in a tight four-way optimization across **instruction addressability**, **numeric precision**, **core-stack geometry**, and **fail-fast hardware error detection** ([[REF-HW-001]], [[REF-ISA-001]]).

## Bit Numbering and Field Layout

First, beware a classic historical convention trap: **MIT Instrumentation Laboratory numbered bits from `1` (LSB) up to `15` (MSB / sign bit), with `P` (or bit `0` in `yaAGC`'s internal layout notes) as the odd-parity bit**—and inside the 16-bit `A` accumulator, **`bit 16`** was the extra overflow sign bit! Modern C/Python programmers naturally zero-index bits `[14:0]`, so always check whether a manual writes **`Bit 15`** (meaning `040000₈`, the sign bit!) versus **`Bit 1`** (meaning `000001₈`, the LSB) (`Luminary099/ERASABLE_ASSIGNMENTS.agc`, `agc_engine.c` lines 1840–1848, [[REF-HW-002]]).

| Physical Role | MIT Bit # | Octal Mask (`15`-bit) | Meaning in Data Word | Meaning in Basic Instruction |
| :--- | :---: | :---: | :--- | :--- |
| **Parity** | `P` (`0`) | *(Hardware)* | Odd parity across `P` + bits `15..1` | Odd parity across `P` + bits `15..1` |
| **Sign / Opcode MSB** | `15` | `040000` | Sign (`0` = `+`, `1` = `-`) | Opcode bit `2` (`OC2`) |
| **Data / Opcode** | `14..13` | `030000` | Magnitude MSBs ($2^{-1}, 2^{-2}$) | Opcode bits `1..0` (`OC1..OC0`) |
| **Quarter-Code / Addr** | `12..11` | `006000` | Magnitude bits ($2^{-3}, 2^{-4}$) | Quarter-code (`QC1..QC0`) or Address MSBs (`12..11`) |
| **Peripheral / Addr** | `10` | `001000` | Magnitude bit ($2^{-5}$) | Peripheral code bit or Address bit `10` |
| **Low Address / Data** | `9..1` | `000777` | Magnitude LSBs ($2^{-6} \dots 2^{-14}$) | I/O channel (`9`-bit) or `10`/`12`-bit Memory Address |

### Why 15 Data Bits?
1. **Instruction Packing:** A `3`-bit primary opcode (`8` slots) plus a `12`-bit address (`4,096` words directly reachable via `S`) equals **exactly `3 + 12 = 15` bits**!
2. **Double-Precision Navigation Accuracy:** In single precision (`1` sign bit + `14` magnitude bits = $\pm 16{,}383$), accuracy is ~1 part in $16{,}384$ (`0.006%`, good enough for timers, flags, and counters). Pairing two 15-bit words into **double precision (`1` sign + `28` magnitude bits)** yields precision of **1 part in $2^{28} \approx 2.68 \times 10^8$**—better than **1.5 meters over the 384,400 km distance to the Moon**!
3. **Physical Core Stack Symmetry:** Adding 1 parity bit makes the physical memory plane `16` bits wide (`4 × 4` or `16` identical driver/sense channels), matching standard powers of two in tray connectors and sense amplifiers.

## Odd Parity Calculation and Worked Octal Examples

In both Erasable RAM and Core Rope ROM, hardware enforces the invariant:

$$\left( P \oplus D_{15} \oplus D_{14} \oplus \dots \oplus D_{1} \right) = 1$$

Equivalently, the total number of `1` bits in the 16-bit physical word `(D15..D1, P)` is **always odd**.

> [!EXAMPLE]
> **Worked Parity Examples (15-bit Octal → 16-bit Memory Word):**
>
> 1. **Positive Zero (`+0` = `00000₈`):**
>    - 15-bit binary: `000 000 000 000 000₂` (`0` ones — even!).
>    - Required parity bit: **`P = 1`** → total `1`s = `1` (odd).
>    - Note why odd parity is brilliant: an all-zero hardware failure (`00000` + `P=0`) has `0` ones and **fails parity immediately**!
> 2. **Negative Zero (`-0` = `77777₈`):**
>    - 15-bit binary: `111 111 111 111 111₂` (`15` ones — already odd!).
>    - Required parity bit: **`P = 0`** → total `1`s = `15` (odd).
> 3. **`CAF ZERO` (`CA 0007₈` = `30007₈`):**
>    - 15-bit binary: `011 000 000 000 111₂` (`2 + 3 = 5` ones — odd!).
>    - Required parity bit: **`P = 0`** → total `1`s = `5` (odd).
> 4. **`EXTEND` (`TC 0006₈` = `00006₈`):**
>    - 15-bit binary: `000 000 000 000 110₂` (`2` ones — even!).
>    - Required parity bit: **`P = 1`** → total `1`s = `3` (odd).

## What Happened When Parity Failed?

Notice that the programmer *never* saw the parity bit `P` in `A`, `L`, `Q`, or YUL assembly listings (aside from checksum/rope verification tools and `yaYUL --hardware` parity calculation). Hardware computed `P` automatically on every write into `G` → Erasable Core (`T8`–`T10`), and checked `P` on every read from Erasable Core or Core Rope ROM into `G` (`T4`–`T6`) (`agc_engine.c` lines 733–751, [[REF-HW-002]]).

If a read word exhibited **even** parity:
1. The hardware parity-error flip-flop set **`PARITY FAIL` (Channel `077` bit 1)**.
2. A **`GOJAM` hardware restart** fired immediately (`Z → 04000₈`, `Q ← old Z`, output channels reset, `RESTART` lamp illuminated).
3. If a cosmic ray or uninitialized RAM word caused a parity error inside Erasable memory (or during `SELFCHK` diagnostics, `AGC_BLOCK_TWO_SELF_CHECK.agc`), `GOJAM` jumped directly to `FRESH_START_AND_RESTART`, where software inspected `CHAN 077` and `PHASE` tables to recover critical jobs within milliseconds rather than halting the CPU like a modern kernel panic.

Note one important quirk: **in Fixed Memory, unpopulated or non-existent superbanks (`44`–`47₈`) physically contained all-zero sense couplings (`00000₈`, `P=0`), so accidentally branching into an empty bank immediately triggered `PARITY FAIL` and restarted the computer** rather than executing endless `00000₈` (`TC 0000` / `XXALQ`) instructions!

## Knowledge Graph Links

- **Related Notes:** [[Memory Banking EB FB BB and Superbank]] | [[CPU Central Registers ALU and Parity]] | [[Hardware Parity Watchdog and Fail-Detect Circuits]]
- **Arithmetic:** [[Ones Complement Arithmetic and End-Around Carry]]
