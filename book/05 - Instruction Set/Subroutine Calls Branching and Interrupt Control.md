---
title: Subroutine Calls Branching and Interrupt Control
aliases:
  - AGC Subroutines Branching and Interrupts
  - CCS BZF BZMF and RESUME
tags:
  - apollo
  - instruction-set
  - subroutines
  - branching
  - interrupts
type: technical-note
chapter: 5
section: 05 - Instruction Set
systems:
  - AGC
status: verified
order: 5
prev: "[[Indexing Addressing and Bank Switching]]"
next: "[[YUL Assembly Conventions and Directives]]"
sources:
  - REF-ISA-001
  - REF-ISA-002
  - REF-HW-002
  - REF-ARCH-001
---

# Subroutine Calls, Branching, and Interrupt Control

**Navigation:** [[Table of Contents]] | [[Chapter 05 - Instruction Set]] | Prev: [[Indexing Addressing and Bank Switching]] | Next: [[YUL Assembly Conventions and Directives]]
**Related:** [[Indexing Addressing and Bank Switching]] | [[YUL Assembly Conventions and Directives]] | [[Critical Sections INHINT RELINT and RESUME]]
**Sources & Docs:** [[REF-ISA-001]] | [[REF-ISA-002]] | [[REF-HW-002]] | [[REF-ARCH-001]] | [agc_engine.c](../../reference/source/virtualagc/yaAGC/agc_engine.c)

---

Modern ISAs provide a hardware stack pointer (`SP`), a `CALL`/`RET` instruction pair that pushes return addresses onto RAM, and a processor status register (`PSR`) with `Z/N/C/V` condition flags. The Block II `AGC` had **none of those**: there was no hardware call stack, no status-flag register, and no `PUSH`/`POP` native instruction! Instead, subroutines, loops, conditional tests, and interrupts revolved around three minimalist primitives: **`TC`/`Q` link-register chaining**, **`CCS` four-way signed dispatch**, and **`INHINT`/`RELINT`/`RESUME`**.

## Single-Level Subroutine Calls (`TC` and `RETURN`)

Executing **`TC K`** ("Transfer Control", `0xxxx₈`, `1 MCT`) performs two atomic actions (`agc_engine.c` lines 2626–2632, [[REF-HW-002]]):
1. Saves the return address (`Z`, already incremented to `caller + 1`) into register **`Q`** (`0002₈`), *unless* `K == Q` (`0002₈`).
2. Loads `Z ← K`.

Consequently, **`RETURN` (`00002₈`) is literally `TC Q`**: because `K == Q`, hardware suppresses overwriting `Q` and simply jumps back to the address held in `Q`!

What if a subroutine `SUB_A` needs to call another subroutine `SUB_B`? Because `TC SUB_B` will overwrite `Q`, `SUB_A` must save `Q` manually into an erasable temporary variable using `QXCH SAVEQ` (`EXTEND; QXCH SAVEQ`) or `CA Q; TS SAVEQ`—just like `LR`/`X30` link registers in modern ARM or RISC-V! Notice also that in Fixed memory, **`TCF K`** ("Transfer Control Fixed", `12000`–`17777₈`, `1 MCT`) jumps without modifying `Q`, allowing tail calls and local `if/else` jumps inside a subroutine without clobbering the caller's return address in `Q`.

## The `CCS` Four-Way Branch and Loop Counter

Without a `CMP` instruction or status flags, how did the `AGC` compare numbers, write `for` loops, and inspect both `+0` and `-0`? Through **`CCS K`** ("Count, Compare, and Skip", `10xxx₈`, `2 MCT`)—one of the most distinctive instructions ever put into hardware (`agc_engine.c` lines 2635–2674, [[REF-HW-002]]):

Given a 15-bit signed 1's-complement value $x = \text{Mem}[K]$ (or 16-bit accumulator if $K = A$), `CCS` computes its **diminished absolute value (`DABS`)** into `A` and branches to **one of four consecutive instructions** immediately following `CCS K`:

| Value of Operand $x$ | Result Written to `A` | Jump Target (`Z` offset from `CCS`) | Typical Idiom |
| :--- | :---: | :---: | :--- |
| **$x > +0$** (`+1` to `+16383` or `+ovf`) | $\|x\| - 1$ (`+0` if $x=+1$) | **`CCS + 1`** (fall through) | Loop body / positive branch (`TCF LOOP`) |
| **$x == +0$** (`00000₈`, no overflow) | `+0` (`00000₈`) | **`CCS + 2`** | Loop finished! |
| **$x < -0$** (`-1` to `-16383` or `-ovf`) | $\|x\| - 1$ (`+0` if $x=-1$) | **`CCS + 3`** | Negative branch |
| **$x == -0$** (`77777₈`, no overflow) | `+0` (`00000₈`) | **`CCS + 4`** | Negative-zero branch (or unused `TC CCSHOLE`) |

Look at how clean a **countdown loop** becomes with `CCS`:
```text
        CAF     FOUR            # Count = 4 (executes 5 times: 4, 3, 2, 1, 0)
LOOP    TS      COUNT           # Store remaining count
        ...                     # Loop body
        CCS     COUNT           # Diminish |COUNT| by 1 in A:
        TCF     LOOP            #   if COUNT > +0: A = COUNT - 1, repeat!
                                #   if COUNT == +0: falls through to CCS + 2 (exit!)
```
Because `CCS` both **decrements** positive integers and **branches out at `+0`** in a single `2`-`MCT` instruction, the loop overhead is only `4` memory cycles (`CCS` + `TCF` + `TS`)! When programmers only tested a flag guaranteed to be `>= +0` (or `<= -0`), you will see **`TC CCSHOLE`** or **`TCF`** fillers in the unused skip slots—or clever packing where another routine shares the skipped slots (a classic space-saving trick throughout `Luminary099`!).

## Zero & Sign Branches: `BZF` and `BZMF`

For simple zero/sign tests without clobbering `A`, Block II added two extended `12`-bit fixed-memory branches (`agc_engine.c` lines 3206–3220, 3405–3419, [[REF-HW-002]]):
- **`EXTEND; BZF K`** ("Branch Zero to Fixed"): branches to `K` (`1` MCT if not taken, `2` MCT if taken) if `A == +0` (`000000₈`) or `A == -0` (`177777₈` in 16-bit `A`) **with no overflow**. Because `BZF` inspects the full **16-bit accumulator** (`agc_engine.c` line 3214), if `A` holds positive or negative overflow (`040000₈`–`137777₈`), `BZF` does *not* branch even if the lower 14 bits are zero.
- **`EXTEND; BZMF K`** ("Branch Zero or Minus to Fixed"): branches to `K` if `A == +0` (`000000₈`) OR `A16 == 1` (`Accumulator & 0100000`, covering negative numbers, `-0`, and negative overflow!).

## Interrupt Control: `INHINT`, `RELINT`, and `RESUME`

To protect multi-word reads/writes or linked-list pointer updates (`Executive` / `Waitlist`) against preemption by hardware `RUPT`s:
- **`INHINT`** (`TC 0004₈` = `00004₈`, `1 MCT`): Inhibits all hardware interrupts (`AllowInterrupt = 0`).
- **`RELINT`** (`TC 0003₈` = `00003₈`, `1 MCT`): Re-enables hardware interrupts (`AllowInterrupt = 1`).
- **`RESUME`** (`INDEX 0017₈` = `50017₈`, `2 MCT`): Returns from an Interrupt Service Routine (`ISR`)! Because hardware saved the interrupted instruction word in `BRUPT` (`0017₈`) and `return_addr + 1` in `ZRUPT` (`0015₈`), `RESUME` clears `InIsr`, sets `Z = ZRUPT - 1`, and executes the saved instruction from `BRUPT` directly (`SubstituteInstruction = 1`) (`agc_engine.c` lines 2872–2882, [[REF-HW-002]]).

> [!WARNING]
> Notice why **`EDRUPT`** or **`RELINT` inside an ISR** had strict rules: an ISR enters with `InIsr = 1` (inhibiting nested interrupts regardless of `AllowInterrupt`). If an ISR failed to restore `A`, `L`, `Q`, and `BBANK` before `RESUME`, the interrupted background job woke up with corrupted registers! Thus standard `Luminary099` ISRs open with `DXCH ARUPT; XCH Q; TS QRUPT; ...` and close with inverse `DXCH ARUPT; RESUME`.

## Knowledge Graph Links

- **Related Notes:** [[YUL Assembly Conventions and Directives]] | [[Critical Sections INHINT RELINT and RESUME]] | [[Hardware Interrupt Sources and RUPT Priority]]
- **Instructions:** [[AGC Instruction - TC]] | [[AGC Instruction - TCF]] | [[AGC Instruction - CCS]] | [[AGC Instruction - BZF]] | [[AGC Instruction - BZMF]] | [[AGC Instruction - INHINT]] | [[AGC Instruction - RELINT]] | [[AGC Instruction - RESUME]]
