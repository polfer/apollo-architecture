---
title: Fixed-Point Scaling and Binary Point Discipline
aliases:
  - Fixed-Point Scaling
  - Binary Point Scaling
tags:
  - apollo
  - arithmetic
  - fixed-point
  - scaling
type: technical-note
chapter: 6
section: 06 - Arithmetic and Mathematics
systems:
  - AGC
status: verified
order: 4
prev: "[[Positive Zero Negative Zero and Overflow]]"
next: "[[Double-Precision and Triple-Precision Arithmetic]]"
sources:
  - REF-ISA-001
  - REF-ISA-002
  - REF-AGC-002
  - REF-AGC-005
---

# Fixed-Point Scaling and Binary Point Discipline

**Navigation:** [[Table of Contents]] | [[Chapter 06 - Arithmetic and Mathematics]] | Prev: [[Positive Zero Negative Zero and Overflow]] | Next: [[Double-Precision and Triple-Precision Arithmetic]]
**Related:** [[Positive Zero Negative Zero and Overflow]] | [[Double-Precision and Triple-Precision Arithmetic]] | [[Ones Complement Fixed-Point Arithmetic]] | [[Lab 02 - Fixed-Point Scaling]]
**Sources & Docs:** [[REF-ISA-001]] | [[REF-ISA-002]] | [[REF-AGC-002]] | [[REF-AGC-005]] | [MIT_R-567_Luminary_GSOP_Sec6_Control_Data.pdf](../../reference/documents/MIT_R-567_Luminary_GSOP_Sec6_Control_Data.pdf)

---

How do you represent Earth-to-Moon distances (`400,000,000 meters`), lunar descent velocities (`2,000 m/s`), orbital angles (`0` to `2π radians`), and gravitational constants (`3.986 × 10^{14} m³/s²`) inside an integer machine that has **no floating-point unit**?

The `AGC` treated every arithmetic register fundamentally as a **signed binary fraction in the open interval $(-1,\ +1)$** (where `37777₈` = $+1 - 2^{-14} \approx +0.99993896$ in single precision, and $+1 - 2^{-28}$ in double precision), multiplied mentally and at compile time by a **power-of-two scale factor $2^k$** (`B` scaling) tracked by the programmer!

## The Fractional Convention & `B-n` Scale Factors

Notice why treating hardware words as **fractions $(-1, +1)$** instead of integers $[-16383, +16383]$ matches `MP` (multiply) and `DV` (divide):
- When you multiply two normalized fractions $a, b \in (-1, +1)$ via `MP`, the product $a \cdot b$ is **still in $(-1, +1)$**—and its most significant `14` magnitude bits sit neatly in **`A`**, while its least significant `14` bits sit in **`L`**! (Whereas multiplying two integers in `[-16383, +16383]` puts small products in `L` and leaves `A = 0`.)
- Specifically, in `AGC` binary-point notation, the binary point sits **immediately to the right of the sign bit (`bit 15`)**:

$$x_{\text{frac}} = (-1)^s \sum_{i=1}^{14} b_{15-i}\, 2^{-i} \in \left[-1 + 2^{-14},\ +1 - 2^{-14}\right]$$

To represent a physical variable $X$ whose maximum expected magnitude is $|X_{\max}|$, the programmer chooses an integer exponent $B_k$ (written `B+k` or `Bk` in MIT GSOP `R-567`, [[REF-AGC-005]]) such that $|X_{\max}| < 2^k$:

$$X_{\text{physical}} = x_{\text{frac}} \times 2^k \iff x_{\text{frac}} = X_{\text{physical}} \times 2^{-k}$$

Notice the **`YUL` `DEC`/`2DEC` scaling suffix syntax** (`yaYUL/Parse2DEC.c`, [[REF-ISA-002]]):
- Writing `2DEC 3.14159 B-2` instructs `YUL` to multiply `3.14159` by $2^{-2} = 0.25$ (`= 0.7853975 < 1.0`), encoding $\pi/4$ at scale `B2` (`2^2 = 4.0` full-scale)!
- Pay careful attention to the sign convention of `B` in MIT listings and `YUL` `2DEC` cards:
  - A variable **scaled at `B2`** (`2²` meters/rad/etc.) holds $X / 2^2$, so `YUL` writes `2DEC <val> B-2` (multiply the literal by $2^{-2}$ to fit it into `(-1, +1)`!).
  - A constant like $\cos(\theta) \in [-1, +1]$ is scaled at `B0` (or `B1` via `B-1` so `1.0` encodes cleanly as `0.5` without overflowing `+1 - 2^{-28}`).

## Worked Physical Scaling Examples from `Luminary099`

Let us check real physical quantities in `Luminary099` (`CONTROLLED_CONSTANTS.agc`, `LUNAR_LANDING_GUIDANCE_EQUATIONS.agc`, [[REF-AGC-002]], [[REF-AGC-005]]):

1. **Angles (`1` revolution = `2π` radians, scaled at `B0` revolutions or `B-1` half-revolutions):**
   - Representing angles in **revolutions (cycles)** rather than radians means $360^\circ = 1.0$ wraps modulo `1.0` naturally with zero $\pi$ approximation error!
   - In `AGC` `SIN`/`COS` Interpreter opcodes (`INTERPRETER.agc`), an angle $\theta$ is scaled in **full revolutions (`2π rad`)** at `B0` (`+0.25` = $+90^\circ$, `+0.5` = $+180^\circ$, `-0.25` = $-90^\circ$), whereas `CDU` 2's-complement counters map `100000₈` (`32,768` counts) to `360°`, giving angular resolution $360^\circ / 32768 \approx 0.010986^\circ \approx 39.55\text{ arcseconds}$.
2. **Lunar Landing Position & Velocity (`P63`–`P66`):**
   - Suppose lunar surface range $R$ reaches up to $500\text{ km} = 5 \times 10^5\text{ m}$. Selecting **$2^{20} = 1{,}048{,}576\text{ m}$ (`B20` meters)** or **$2^{24}\text{ m}$ (`B24` meters)** for Moon-centered position vectors $\mathbf{r}$ ensures $|\mathbf{r}| / 2^{24} < 1$ (`1.738 × 10^6 m / 1.6777 × 10^7 m ≈ 0.1036`).
   - In **Double Precision (`28` magnitude bits)** at `B24` meters, the Least Significant Bit (`LSB`) resolution is:
     $$\Delta r = 2^{24} \times 2^{-28}\text{ m} = 2^{-4}\text{ m} = 0.0625\text{ meters (6.25 cm!)}$$
   - Even at `B29` meters for Earth-Moon cislunar position ($2^{29}\text{ m} = 536{,}870{,}912\text{ m} > 384{,}400\text{ km}$), DP resolution is $2^{29} \times 2^{-28} = 2.0\text{ meters}$ across the entire Earth-Moon system!

## Arithmetic Rules for Binary Points

Every fixed-point programmer had to balance scale exponents manually across every `+`, `-`, `*`, and `/`—a discipline verified in every MIT `GSOP` (`R-567`, [[REF-AGC-005]]):

- **Addition / Subtraction ($A + B$):** Operands **must share the exact same scale $B_k$**. If $A$ is at `B5` and $B$ is at `B3`, you must first right-shift $B$ by `2` bits (`SR2` in Interpreter or `MP BIT13` in native code!) so both sit at `B5`, guarding against overflow.
- **Multiplication ($A \times B$):** Scale exponents **add**:
  $$(a \cdot 2^{k_1}) \times (b \cdot 2^{k_2}) = (a \cdot b) \cdot 2^{k_1 + k_2}$$
  For example, multiplying velocity (`B10` m/s) by time (`B6` s) produces distance scaled at **`B16` meters**!
- **Division ($A / B$):** Scale exponents **subtract**, AND the numerator magnitude $|a|$ **must be strictly less than $|b|$** (`|a| < |b|`) so the quotient fraction stays in $(-1, +1)$! If $|a| \ge |b|$ (e.g., dividing a big number by a small one), the programmer must right-shift the dividend first (increasing its $B$-scale) before calling `DV`/`DDV`, or `AGC` hardware division produces "total nonsense" (`SimulateDV` in `agc_engine.c` line 1754, [[REF-HW-002]])!

> [!TIP]
> **Why Fixed Point Beat Software Floating Point on Apollo:**
> Software floating point (emulated on Block II) would have consumed precious erasable RAM for exponents, cost ~`5–10×` more CPU time per addition for mantissa alignment/normalization, and introduced non-uniform rounding across scales. Fixed-point binary scaling turned every `AD`, `MP`, and `DV` into **exact, deterministic integer operations**—at the human cost that programmers had to prove mathematically on paper (and in `GSOP` tables!) that no intermediate term could ever overflow its $B_k$ envelope!

## Knowledge Graph Links

- **Related Notes:** [[Double-Precision and Triple-Precision Arithmetic]] | [[Vector Matrix Math and Numerical Error]] | [[Lab 02 - Fixed-Point Scaling]]
- **Next Note:** [[Double-Precision and Triple-Precision Arithmetic]]
