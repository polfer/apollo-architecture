---
title: Positive Zero Negative Zero and Overflow
aliases:
  - Positive Zero and Negative Zero
  - AGC Overflow Mechanics
tags:
  - apollo
  - arithmetic
  - ones-complement
  - negative-zero
  - overflow
type: technical-note
chapter: 6
section: 06 - Arithmetic and Mathematics
systems:
  - AGC
status: verified
order: 3
prev: "[[Ones Complement Arithmetic and End-Around Carry]]"
next: "[[Fixed-Point Scaling and Binary Point Discipline]]"
sources:
  - REF-ISA-001
  - REF-HW-002
  - REF-ARCH-001
---

# Positive Zero, Negative Zero, and Overflow

**Navigation:** [[Table of Contents]] | [[Chapter 06 - Arithmetic and Mathematics]] | Prev: [[Ones Complement Arithmetic and End-Around Carry]] | Next: [[Fixed-Point Scaling and Binary Point Discipline]]
**Related:** [[Ones Complement Arithmetic and End-Around Carry]] | [[Fixed-Point Scaling and Binary Point Discipline]] | [[AGC Instruction - TS]] | [[AGC Instruction - CCS]]
**Sources & Docs:** [[REF-ISA-001]] | [[REF-HW-002]] | [[REF-ARCH-001]] | [agc_engine.c](../../reference/source/virtualagc/yaAGC/agc_engine.c)

---

Every 1's-complement programmer quickly learns that zero is no longer a single value, and overflow is not merely an annoying exception flag. On the Block II `AGC`, **dual zeros (`+0` and `-0`)** and **16-bit accumulator overflow** were deeply woven into both hardware micro-sequences (`AD`, `TS`, `CCS`, `BZF`, `DV`) and software idioms across `Luminary099`.

## The Physics of `+0` (`00000₈`) and `-0` (`77777₈`)

Because negation in 1's complement flips every bit, negating `+0` (`00000₈`) produces **`77777₈` (`-0`)**! How do `+0` and `-0` interact under `AD`, `SU`, `CA`, and `CS` (`agc_engine.c`, [[REF-HW-002]])?

1. **Adding nonzero + opposite nonzero (`+5 + -5`):**
   - `000005₈ + 177772₈ = 177777₈` (**`-0`**, no carry-out!).
   - Thus, subtracting a number from itself via `CA X; EXTEND; SU X` (`X + ~X`) produces **`-0` (`77777₈` in memory / `177777₈` in `A`)**—*not* `+0`!
2. **Adding `-0 + -0`:**
   - `177777₈ + 177777₈ = 377776₈` → EAC (`+1`) → **`177777₈` (`-0`)**.
3. **Adding `+0 + -0` (or `-0 + +0`):**
   - `000000₈ + 177777₈ = 177777₈` (**`-0`**!). Notice that `-0` is "sticky" against `+0`, whereas adding **`-0 + +1`** gives `177777₈ + 000001₈ = 200000₈` → EAC (`+1`) → **`000001₈` (`+1`)**—jumping smoothly over `+0`!
4. **Multiplication (`MP`) and Division (`DV`) Sign Rules:**
   - `MP` (`agc_engine.c` lines 3442–3451): If either operand is `±0`, hardware emits **`+0`**—*except* if one operand is `+0` and the other is strictly negative (`< -0`), or one is `-0` and the other is strictly positive (`> +0`), in which case `MP` emits **`-0`** (`77777₈`)!
   - `CounterPINC` (`agc_engine.c` lines 1208–1209): When incrementing a counter (`PIPAX`, `TIME1`) containing `-0` (`77777₈`), `PINC` wraps `(077777 + 1) & 077777 = 000000` (`+0`) and skips `+0` directly to **`+1`** so a continuous pulse train never double-counts zero!

> [!WARNING]
> **Why `-0` Was Both Useful and Hazardous:**
> - **Useful:** `EXECUTIVE.agc` (`line 160`) stored **`-0` (`77777₈`) in a Core Set's `PRIORITY` register to mark an unused/dormant slot**, while **`+0` (`00000₈`)** was a valid priority-0 job (or `SELFCHK` idle)—distinguished cleanly by `CCS PRIORITY` (`+0` branches to `CCS+2`, `-0` branches to `CCS+4`)!
> - **Hazardous:** Using `CCS` blindly without handling slot `CCS+4` (`-0`) could fall into an unintended instruction if an arithmetic difference yielded `-0` (`+5 - +5 = -0`) instead of `+0`! That is why **`EXTEND; BZF`** explicitly tests **both** `+0` (`000000₈`) and `-0` (`177777₈`).

## 16-Bit Accumulator Overflow (`A16:A15`)

In a 15-bit memory word (`bits 15..1`), the largest representable positive integer is `+16,383` (`37777₈`), and the most negative is `-16,383` (`40000₈`). What happens if you compute `10,000 + 10,000 = 20,000`?

On a naive 15-bit machine, `023420₈ + 023420₈ = 047040₈` would flip bit `15` to `1` and silently look like a negative number (`-12,735`)! The Block II `AGC` prevented silent sign-wrap by making **Register `A` (`0000₈`), `L`, and `Q` 16 bits wide (`A16..A1`)** (`agc_engine.c` lines 1025–1055, [[REF-HW-002]]):

- When a 15-bit word is loaded from memory (`CA`, `AD`, `CS`), bit `15` (its sign) is **sign-extended into bit `16`** (`A16 = A15`):
  - Normal positive: **`A16:A15 = 00`** (`000000₈` to `037777₈`).
  - Normal negative: **`A16:A15 = 11`** (`140000₈` to `177777₈`).
- When two same-sign numbers sum past $\pm 16{,}383$:
  - **Positive Overflow (`A16:A15 = 01`):** `A` holds `040000₈` to `077777₈` (values $+16{,}384$ to $+32{,}766$). **`A16 = 0` still remembers the true positive sign!**
  - **Negative Overflow (`A16:A15 = 10`):** `A` holds `100000₈` to `137777₈` (values $-32{,}766$ to $-16{,}384$). **`A16 = 1` still remembers the true negative sign!**

### Automatic Correction & Overflow Skip (`TS`)

Look at what happens when an arithmetic sum in `A` undergoes subsequent instructions (`agc_engine.c` lines 1042–1046, 2939–2967):

1. **Interim Cancellation Is Exact!** If `A` holds positive overflow (`10,000 + 10,000 = +20,000`, `A16:A15 = 01`) and the very next instruction subtracts `5,000` (`EXTEND; SU FIVEK`), the sum returns to `+15,000` (`A16:A15 = 00`) with **zero loss of precision and no false error**! Meanwhile, hardware temporarily suppresses interrupts while `A16 != A15` (`!Overflow` in `agc_engine.c` line 2490) so an ISR saving `A` into 15-bit `ARUPT` cannot truncate `A16`.
2. **Storing via `TS K` (`Transfer to Storage`):**
   - `TS K` writes **`OverflowCorrected(A)`**—which replaces bit `15` with `A16` while keeping bits `14..1`—into 15-bit memory `K` (`(A & 037777) | ((A >> 1) & 040000)`).
   - **If `A` had no overflow (`A16 == A15`):** `A` is untouched, execution continues at `Z + 1`.
   - **If `A` had positive overflow (`A16:A15 = 01`):** `K` receives the wrapped lower 14 bits with `+` sign (`0` in bit 15); **`A` is set to `+1` (`000001₈`)**; and **`Z` skips to `Z + 2`**!
   - **If `A` had negative overflow (`A16:A15 = 10`):** `K` receives the wrapped lower 14 bits with `-` sign (`1` in bit 15); **`A` is set to `-1` (`177776₈`)**; and **`Z` skips to `Z + 2`**!

> [!EXAMPLE]
> **Worked Overflow-Carry Idiom (`TS` Multi-Word Carry Propagation):**
> Why did `TS` load `A` with `+1` or `-1` and skip `Z + 1`? Because adding two multi-word numbers needed carry propagation!
> ```text
>         CA      X_LO            # Load low word of X
>         AD      Y_LO            # Add low word of Y (may overflow A16:A15!)
>         TS      SUM_LO          # Store wrapped low word; if overflow, A = ±1 and SKIP!
>         CAF     ZERO            # (Not skipped if no overflow: A = 0 carry!)
>         AD      X_HI            # Add high word of X + carry (±1 or 0 in A!)
>         AD      Y_HI            # Add high word of Y
>         TS      SUM_HI          # Store high sum!
> ```
> In just **7 words**, `TS`'s skip-and-carry-in-`A` mechanism handled both positive carries and negative borrows across arbitrary word boundaries!

## Knowledge Graph Links

- **Related Notes:** [[Ones Complement Arithmetic and End-Around Carry]] | [[Fixed-Point Scaling and Binary Point Discipline]] | [[Double-Precision and Triple-Precision Arithmetic]]
- **Instructions:** [[AGC Instruction - TS]] | [[AGC Instruction - CCS]] | [[AGC Instruction - BZF]] | [[AGC Instruction - AD]]
