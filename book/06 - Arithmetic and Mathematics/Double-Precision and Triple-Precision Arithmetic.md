---
title: Double-Precision and Triple-Precision Arithmetic
aliases:
  - Double-Precision Arithmetic
  - Triple-Precision Arithmetic
tags:
  - apollo
  - arithmetic
  - double-precision
  - triple-precision
type: technical-note
chapter: 6
section: 06 - Arithmetic and Mathematics
systems:
  - AGC
status: verified
order: 5
prev: "[[Fixed-Point Scaling and Binary Point Discipline]]"
next: "[[Vector Matrix Math and Numerical Error]]"
sources:
  - REF-ISA-001
  - REF-HW-002
  - REF-ARCH-001
---

# Double-Precision and Triple-Precision Arithmetic

**Navigation:** [[Table of Contents]] | [[Chapter 06 - Arithmetic and Mathematics]] | Prev: [[Fixed-Point Scaling and Binary Point Discipline]] | Next: [[Vector Matrix Math and Numerical Error]]
**Related:** [[Fixed-Point Scaling and Binary Point Discipline]] | [[Vector Matrix Math and Numerical Error]] | [[Double-Precision Vector Arithmetic]]
**Sources & Docs:** [[REF-ISA-001]] | [[REF-HW-002]] | [[REF-ARCH-001]] | [agc_engine.c](../../reference/source/virtualagc/yaAGC/agc_engine.c) | [INTERPRETER.agc](../../reference/source/agc/Luminary099/INTERPRETER.agc)

---

Single precision (`14` magnitude bits $\approx 4.2$ decimal digits) is plenty for timers, display digits, and thruster jet thresholds, but catastrophically inadequate for orbital integration: integrating 10,000 steps of a lunar trajectory at $1:16{,}384$ quantization would smear position error across hundreds of kilometers. Apollo's flight mathematics therefore lived in **Double Precision (`DP`, `28` magnitude bits $\approx 8.4$ decimal digits)** and, for intermediate products and state-vector accumulations, **Triple Precision (`TP`, `42` magnitude bits $\approx 12.6$ decimal digits)**!

## Multi-Word Sign-Magnitude-Per-Word Representation

Because every 15-bit `AGC` word carries its own sign bit (`bit 15`), MIT did *not* store a 28-bit magnitude with only one sign bit at the top; instead, **each word in a DP pair or TP triple has its own sign bit `bit 15` plus `14` data bits**:

- **Double Precision (`2` consecutive words: `MSW` at $K$, `LSW` at $K+1$):**
  $$\text{Value}_{\text{DP}} = \text{val}(\text{MSW}) \times 2^{-14} + \text{val}(\text{LSW}) \times 2^{-28}$$
  *(Normalized DP keeps `sign(MSW) == sign(LSW)`, giving `28` magnitude bits $\pm (1 - 2^{-28})$.)*
- **Triple Precision (`3` consecutive words: `MSW` at $K$, `MID` at $K+1$, `LSW` at $K+2$):**
  $$\text{Value}_{\text{TP}} = \text{val}(\text{MSW}) \times 2^{-14} + \text{val}(\text{MID}) \times 2^{-28} + \text{val}(\text{LSW}) \times 2^{-42}$$

### The Subtle Genius of "Mixed-Sign" Double Precision!
Look closely at **`DAS`** (`Double Add to Storage`, `agc_engine.c` lines 2690–2741, [[REF-HW-002]]):
- `DAS` adds the two lower words (`L + Mem[K+1]`) in `AddSP16`, stores the overflow-corrected `LSW` back into `Mem[K+1]`, propagates any `±1` overflow carry into the upper addition (`A + Mem[K] ± 1`), and stores `MSW` into `Mem[K]`.
- **Crucial consequence:** Suppose `Mem[K, K+1]` holds `+0.5` (`MSW = +8192, LSW = +0`), and you add `-0.0001` (`MSW = -0, LSW = -2`). `DAS` adds the upper parts (`+8192 + 0 = +8192`, **positive**) and the lower parts (`+0 + -2 = -2`, **negative**) independently—leaving `MSW = +8192` and `LSW = -2` with **opposite signs**!
- Is that an error? **No!** Mathematically, $+8192 \times 2^{-14} + (-2) \times 2^{-28}$ is *exact*! Allowing mixed-sign words inside `DAS` eliminated expensive cross-word sign normalization on every single addition (making `DAS` execute in just **`3 MCT` = `35.16 µs`**!). Only when converting to human-readable telemetry or preparing for division (`SpToDecent`, `agc_engine.c` lines 1068–1127) did software borrow `1` from `MSW` (`MSW -= 1`, `LSW += 2^{14}`) to force matching signs.

## Double-Precision Multiply (`DMPSUB`) in `INTERPRETER.agc`

Because native `MP` multiplies two `15`-bit (`14`-bit magnitude) numbers in `3 MCT` (`35.16 µs`), how did the `INTERPRETER` multiply two `28`-bit DP numbers $(A_{\text{hi}} + A_{\text{lo}} 2^{-14}) \times (B_{\text{hi}} + B_{\text{lo}} 2^{-14})$ to produce a **42-bit Triple-Precision** result in `MPAC, MPAC+1, MPAC+2`?

Look directly at `DMPSUB` in `Luminary099/INTERPRETER.agc` (lines 902–928, [[REF-ARCH-001]]):

$$(a_0 + a_1 2^{-14})(b_0 + b_1 2^{-14}) = \underbrace{a_0 b_0}_{\text{MSW, MID}} + \underbrace{(a_0 b_1 + a_1 b_0) 2^{-14}}_{\text{MID, LSW}} + \underbrace{a_1 b_1 2^{-28}}_{\text{LSW (high half only)}}$$

1. **`a1 * b1` (`minor × minor`):** `MP MPAC+2` computes `a1 * b1`, **discards the low 14 bits** (`XCH MPAC+2`), and keeps the upper 14 bits in `MPAC+2` (at weight $2^{-42}$!).
2. **`a0 * b1` (`major × minor`):** `MP MPAC` accumulates `(A, L)` into `MPAC+1, MPAC+2` using `DAS MPAC+1`.
3. **`b0 * a1` (`major × minor`):** `MP MPTEMP` accumulates `(A, L)` into `MPAC+1, MPAC+2` using `DAS MPAC+1` (leaving net overflow `0` or `±1` in `A`!).
4. **`a0 * b0` (`major × major`):** Adds `a0 * b0` plus the carry in `A` into `MPAC, MPAC+1` using `DAS MPAC`.

Look at the source comment on line 927 of `INTERPRETER.agc`:
> `# 49 MCT = .573 MS. INCLUDING RETURN.`

In **573 microseconds** (just 26 native instructions!), `DMPSUB` delivered a full `42`-bit signed Triple-Precision product—automatically handles mixed-sign DP inputs too, because `DAS` sums partial signed products algebraically!

## Rounding (`ROUNDSUB`) vs. Truncation

When converting a Triple-Precision accumulator (`MPAC, MPAC+1, MPAC+2`) back to Double Precision (`ROUND` opcode, `INTERPRETER.agc` lines 932–946, [[REF-ARCH-001]]):
1. `XCH MPAC+2; DOUBLE` multiplies the third word (`MPAC+2`) by `2`.
2. Remember `TS L` skips on overflow! If $|MPAC+2| \ge 0.5$ (`20000₈`), `DOUBLE` overflows `A16:A15`, setting `A = ±1` and skipping `TC Q`!
3. The skipped path adds `±1` to `MPAC+1` (`AD MPAC+1; TS MPAC+1`), and if *that* overflows, propagates `±1` into `MPAC`!
4. Thus, in ~10 instructions, `ROUNDSUB` performs unbiased **round-to-nearest** on signed 42-bit products, preventing systematic truncation bias during long orbital integrations.

## Knowledge Graph Links

- **Related Notes:** [[Fixed-Point Scaling and Binary Point Discipline]] | [[Vector Matrix Math and Numerical Error]] | [[The Mathematical Interpreter Virtual Machine]]
- **Instructions:** [[AGC Instruction - DAS]] | [[AGC Instruction - DCA]] | [[AGC Instruction - DCS]] | [[AGC Instruction - DXCH]] | [[AGC Instruction - MP]]
