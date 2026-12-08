---
title: AEA MARCO 4418 Architecture and Memory
aliases:
  - MARCO 4418 Architecture
  - Abort Electronics Assembly
  - AEA Memory and ISA
tags:
  - apollo
  - ags
  - aea
  - marco-4418
  - architecture
  - twos-complement
type: technical-note
chapter: 17
section: 17 - The Abort Guidance System
systems:
  - AGS
  - Apollo-LM
status: verified
order: 3
prev: "[[Backup Guidance Rationale TRW and Judith Love Cohen]]"
next: "[[ASA Strapped-Down Sensors and DEDA Interface]]"
sources:
  - REF-AGC-004
  - REF-NASA-003
  - REF-AGS-001
  - REF-AGS-003
---

# AEA MARCO 4418 Architecture and Memory

---
**Navigation:** [[Table of Contents]] | [[Chapter 17 - The Abort Guidance System]] | Prev: [[Backup Guidance Rationale TRW and Judith Love Cohen]] | Next: [[ASA Strapped-Down Sensors and DEDA Interface]]
**Related:** [[MARCO 4418 AEA]] | [[AGS MARCO 4418 Instruction Set]] | [[Ones Complement Fixed-Point Arithmetic]]
**Sources & Docs:** [[REF-AGC-004]] | [[REF-NASA-003]] | [[REF-AGS-003]] | [aea_engine.h](../../reference/source/virtualagc/yaAGS/aea_engine.h) | [aea_engine.c](../../reference/source/virtualagc/yaAGS/aea_engine.c)

---

At the heart of the Abort Electronics Assembly (`AEA`) sat the **`MARCO 4418`** digital computer—a compact, diode-transistor-logic (`DTL`) / integrated-circuit machine engineered to be dramatically simpler to verify and more deterministic in timing than the MIT Block II AGC. Examining its registers, 18-bit two's complement word format, memory protection, and interrupt-free execution model directly in [aea_engine.h](../../reference/source/virtualagc/yaAGS/aea_engine.h) and [aea_engine.c](../../reference/source/virtualagc/yaAGS/aea_engine.c) shows how TRW traded software flexibility for ironclad predictability.

## Word Format, Registers, and Two's Complement Arithmetic

Every word in the `MARCO 4418`—instruction, data scalar, or memory cell—is **18 bits wide**, signed in **two's complement** (with no hardware parity bit per word, unlike the AGC's `15 + 1` parity format):
- **Numeric Range**: $-2^{17} = -131{,}072$ (`400000₈`) to $+2^{17} - 1 = +131{,}071$ (`377777₈`), with a single unique representation for zero (`000000₈`) and no `-0` / end-around-carry edge cases.
- **CPU Registers (`aea_engine.h` lines 86–92)**:
  - `Accumulator (A)` (18 bits): Primary arithmetic register.
  - `Quotient (Q)` (18 bits): Lower half of the 35-bit/36-bit extended accumulator for `MPY`/`MPR`/`DVP`/`LLS`/`LRS`, and also used by `TSQ` (`072₈`) to store return jump instructions (`TRA ret_addr`).
  - `Index (X)` (3 bits, `0`–`7`): Hardware index register loaded via `AXT` (`050₈`) and decremented conditionally by `TIX` (`042₈`). When an instruction's index bit (bit 12, `010000₈`) is `1`, the AEA forms the effective address by **bitwise OR** of the 3-bit index register into the low 3 bits of the 12-bit address field (`AddressField |= State->Index;` in `yaAGS/aea_engine.c` lines 216–221), rather than arithmetic addition or subtraction—requiring base tables to be aligned on 8-word (`000₈`) boundaries.
  - `ProgramCounter (PC)` (12 bits): Addresses `0000₈`–`7777₈` linearly with **no memory banking**.
  - `Overflow (OV)` (1 bit): Latched on signed overflow in `ADD`, `ADZ`, `SUB`, `SUZ`, `DVP`, `ALS`, `LLS`; tested and cleared by `TOV` (`044₈`).

## Memory Organization (`4,096 × 18-bit` Unified Core)

Instead of separate core-rope ROM and ferrite-core RAM, the `AEA` held **4,096 words** (`MEM_SIZE = 010000₈`) of coincident-current ferrite core memory divided cleanly in half [[REF-NASA-003]], [[REF-AGS-003]]:

| Octal Range | Size | Hardware Protection | Contents in `FP6.aea` / `FP8.aea` |
| :--- | :---: | :--- | :--- |
| **`0000`–`3777`** | `2,048` words | Read / Write Scratchpad | State vectors, direction-cosine matrices, telemetry buffer, scratchpad (`TS0`–`TS17`), and `~128` words of self-modifying / tape-load startup & `ORG 0000` routines |
| **`4000`–`7777`** | `2,048` words | Write-Protected Permanent Core | Flight Program guidance equations, orbital prediction, matrix multiply (`MXM`), `DEDA` driver, and self-test (`7503`–`7711` octal) |

Permanent memory (`4000`–`7777₈`) was still physically ferrite core—making pre-flight software patches via tape loader straightforward—but an onboard hardware write-inhibit switch locked the upper 2,048 words against accidental writes during flight (enforced in `aea_engine.c:1085`, `if (OriginalAddress < 04000)`).

## Instruction Encoding & Zero-Interrupt `DLY` Timing

An 18-bit `MARCO 4418` instruction packs three clean fields with **no `EXTEND` prefix** and **no quarter-codes**:

```text
  Bit:  17  16  15  14  13 |  12  | 11  10   9   8   7   6   5   4   3   2   1   0
       +-------------------+------+-----------------------------------------------+
       |  5-bit OpCode     | Idx  |          12-bit Direct Address (0000-7777)    |
       +-------------------+------+-----------------------------------------------+
```

Because `OpCode` occupies bits `17..13` (shifted by 12 and masked with `076₈`, giving even octal opcodes `00`, `02`, ..., `76`), the `MARCO 4418` executes a **1.024 MHz** (`0.9766 µs`) clock with predictable instruction durations (`InstructionTiming` in `aea_engine.c:106–111`): `10 µs` for `CLA`/`ADD`/`SUB`/`TRA`/`TMI`, `13 µs` for `STO`/`TIX`/`AXT`, `16 µs` for `COM`/`ABS`/`INP`, and `70–73 µs` for `MPY`/`MPR`/`DVP`.

Most remarkably, the AEA possessed **zero hardware interrupts** and **zero dynamic scheduler**. Instead, it used a single cyclic timing synchronization instruction: **`DLY Y` (`070₈`)** (`aea_engine.c` lines 522–536, 1056–1060). Every **20 milliseconds** (`50 Hz`, `AEA_PER_SECOND / 50 = 20,480` cycles), a hardware timer fired a wake-up pulse:
- When the AEA finished its 20 ms minor-cycle work early, it executed `DLY next_addr`, setting `State->Halt = 1` until the next 20 ms pulse arrived—then resumed immediately at `next_addr`.
- If software ever overran its 20 ms budget and failed to reach `DLY` before the next pulse (`!State->Halt`), the hardware latched the **`TEST MODE FAILURE` discrete (`OUT 6410`)**—giving an unmistakable deterministic real-time deadline check!

---
**Navigation:** [[Table of Contents]] | [[Chapter 17 - The Abort Guidance System]] | Prev: [[Backup Guidance Rationale TRW and Judith Love Cohen]] | Next: [[ASA Strapped-Down Sensors and DEDA Interface]]
**Related:** [[MARCO 4418 AEA]] | [[AGS MARCO 4418 Instruction Set]] | [[AGC-AGS Comparative Specification Table]]
**Sources & Docs:** [[REF-AGC-004]] | [[REF-NASA-003]] | [[REF-AGS-003]] | [aea_engine.h](../../reference/source/virtualagc/yaAGS/aea_engine.h) | [aea_engine.c](../../reference/source/virtualagc/yaAGS/aea_engine.c)
