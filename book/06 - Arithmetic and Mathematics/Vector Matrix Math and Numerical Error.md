---
title: Vector Matrix Math and Numerical Error
aliases:
  - Vector and Matrix Math
  - AGC Numerical Error
tags:
  - apollo
  - arithmetic
  - vectors
  - matrices
  - numerical-analysis
type: technical-note
chapter: 6
section: 06 - Arithmetic and Mathematics
systems:
  - AGC
status: verified
order: 6
prev: "[[Double-Precision and Triple-Precision Arithmetic]]"
next: "[[Chapter 07 - Software Architecture]]"
sources:
  - REF-ARCH-001
  - REF-AGC-005
  - REF-NASA-002
---

# Vector/Matrix Math and Numerical Error

**Navigation:** [[Table of Contents]] | [[Chapter 06 - Arithmetic and Mathematics]] | Prev: [[Double-Precision and Triple-Precision Arithmetic]] | Next: [[Chapter 07 - Software Architecture]]
**Related:** [[Double-Precision and Triple-Precision Arithmetic]] | [[Interpreter Pushdown Stack and Vector Opcodes]] | [[Double-Precision Vector Arithmetic]] | [[Python AGC Models Guide]]
**Sources & Docs:** [[REF-ARCH-001]] | [[REF-AGC-005]] | [[REF-NASA-002]] | [INTERPRETER.agc](../../reference/source/agc/Luminary099/INTERPRETER.agc)

---

Spacecraft navigation lives in three dimensions: position vectors $\mathbf{r}$, velocity vectors $\mathbf{v}$, gravity accelerations $\mathbf{g}$, IMU direction-cosine rotation matrices (`REFSMMAT`), and antenna line-of-sight unit vectors $\hat{\mathbf{u}}$. Coding 3D vector algebra in raw 15-bit assembly (`CA`, `MP`, `DAS`) for every single coordinate transform would have exhausted the `36,864`-word Core Rope ROM long before Apollo 11 launched.

MIT therefore promoted **3D Double-Precision vectors (`6` words = `3 × 2` words)** to first-class primitives inside the `INTERPRETER` (`INTERPRETER.agc`, [[REF-ARCH-001]]).

## Vector & Matrix Layout in `MPAC` and Memory

A 3D vector $\mathbf{v} = (v_x, v_y, v_z)$ occupied **6 consecutive words** in memory (or `7` slots in the `MPAC` accumulator: `MPAC,+1` = $v_x$, `MPAC+3,4` = $v_y$, `MPAC+5,6` = $v_z$, leaving `MPAC+2` free during scalar TP mode!), while a $3 \times 3$ transformation matrix $M$ occupied **18 consecutive words** (three 6-word row vectors $\mathbf{m}_1, \mathbf{m}_2, \mathbf{m}_3$).

With a single 7-bit Interpreter instruction, guidance engineers could execute:
- **Vector Arithmetic:** `VAD` ($\mathbf{a} + \mathbf{b}$), `VSU` ($\mathbf{a} - \mathbf{b}$), `BVSU` ($\mathbf{b} - \mathbf{a}$), `VXSC` ($s \mathbf{v}$, scale vector by DP scalar), `V/SC` ($\mathbf{v} / s$), `VCOMP` ($-\mathbf{v}$).
- **Inner & Cross Products:** `DOT` ($\mathbf{a} \cdot \mathbf{b} = a_x b_x + a_y b_y + a_z b_z$ in **Triple Precision**!), `VXV` ($\mathbf{a} \times \mathbf{b}$), `VPROJ` (projection of $\mathbf{a}$ onto $\mathbf{b}$).
- **Norms & Unit Vectors:** `VSQ` ($\|\mathbf{v}\|^2$ in TP), `ABVAL` ($\|\mathbf{v}\| = \sqrt{v_x^2 + v_y^2 + v_z^2}$), `UNIT` ($\hat{\mathbf{v}} = \mathbf{v} / \|\mathbf{v}\|$).
- **Matrix-Vector Transforms:** `MXV` ($M \mathbf{v}$, post-multiply by vector) and `VXM` ($\mathbf{v}^T M$, pre-multiply / transpose transform, avoiding storing a second transposed copy of `REFSMMAT`!).

## Avoiding Overflow and Underflow in `UNIT` and `DOT`

Consider computing $\hat{\mathbf{v}} = \mathbf{v} / \|\mathbf{v}\|$ (`UNIT`, `INTERPRETER.agc`, [[REF-ARCH-001]]) in fixed-point fractions $(-1, +1)$:
1. **What if $\mathbf{v} = (0.8, 0.8, 0.8)$?** Then $\|\mathbf{v}\|^2 = 0.64 + 0.64 + 0.64 = 1.92 > 1.0$, which **overflows** `(-1, +1)`! Conversely, what if $\mathbf{v} = (0.001, 0.001, 0.001)$? Then $\|\mathbf{v}\|^2 = 3 \times 10^{-6}$, losing half of the significant bits before taking $\sqrt{\cdot}$!
2. **MIT's Normalization Solution (`NORM` / `UNIT`):** Before squaring, `UNIT` inspects the vector components, **shifts all three components left (or right if `VSQ` overflows!) by $k$ bits** (`SL`/`SR` preserving vector direction!) until the largest component sits near full scale ($[0.25, 0.5)$ or scaled by $2^{-2}$ so $\sum v_i^2 < 1$), computes $\|\mathbf{v}\| = \sqrt{v_x^2 + v_y^2 + v_z^2}$ via `SQRT` (Newton-Raphson / bit-shift iteration), and divides each component by $\|\mathbf{v}\|$, leaving the final unit vector scaled consistently at **`B1` (i.e., `0.5` = `1.0`, half-unit scale)** so $\pm 1.0$ never overflows `+0.9999389`!

> [!IMPORTANT]
> Look at that **`B1` unit-vector convention (`0.5` = `1.0`)**: throughout `Luminary099` and `Comanche055`, direction-cosine matrices (`REFSMMAT`) and unit vectors (`UNIT`) are stored at **half-scale (`B1`, magnitude $\le 0.5$)** rather than `B0`, because $+1.0$ cannot be represented exactly in `[-1 + 2^{-28}, +1 - 2^{-28}]`! By scaling unit vectors to $0.5$, every entry sits cleanly inside `[-0.5, +0.5]` with zero overflow risk when a component aligns purely along an axis!

## Sources of Numerical Error: AGC Fixed Point vs. Modern IEEE-754 `float64`

| Error Mechanism | Block II AGC (`DP` 28-bit Fixed Point) | Modern `float64` (53-bit Significand IEEE-754) |
| :--- | :--- | :--- |
| **Dynamic Range** | Fixed per variable via manual `B-n` scale factor; overflows if variable exceeds $2^k$ | $10^{\pm 308}$ via 11-bit exponent; rarely overflows/underflows in orbital math |
| **Relative Precision** | Constant **absolute** quantization $2^{k-28}$; small values lose relative precision | Constant **relative** precision ($\epsilon_{\text{mach}} \approx 2.22 \times 10^{-16}$) across magnitudes |
| **Accumulated Integration Drift** | Encke's method (`INTEGRATION_INITIALIZATION.agc`, `ORBITAL_INTEGRATION.agc`) integrates **perturbation $\delta \mathbf{r}$ from an exact conic** rather than raw $\mathbf{r}$, keeping $\delta \mathbf{r}$ small! | Direct Cowell integration works trivially in `float64` without Encke splitting |
| **Polynomial Approximations** | Minimax / Chebyshev polynomials (`POLY`) for `SIN`, `COS`, `ARCSIN`, `ARCCOS` (scaled to $\sim 2^{-28}$) | Hardware/libm `sin`/`cos` accurate to `< 0.5 ULP` (`~1e-16`) |
| **Catastrophic Cancellation** | Mitigated via `TAD` (`42`-bit TP) accumulation inside `DOT` & `MXV` (`ROUND` at the end) | Mitigated by extra significand bits (`53` bits) or FMA |

> [!TIP]
> Notice **Encke's Method** in Apollo's orbital integrator (`ORBITAL_INTEGRATION.agc`): because integrating total position $\mathbf{r}$ directly in `28`-bit fixed point would waste 20+ bits on the huge central-body Keplerian ellipse while tiny lunar/oblateness perturbations starved in the LSBs, MIT integrated only the **small perturbation $\delta \mathbf{r}$ relative to a closed-form analytic Kepler conic**—a textbook example of numerical analysis rescuing hardware bit-width limits!

With arithmetic and numerical foundations complete, we move from hardware and numbers into software architecture in [[Chapter 07 - Software Architecture]].

## Knowledge Graph Links

- **Related Notes:** [[Double-Precision and Triple-Precision Arithmetic]] | [[The Mathematical Interpreter Virtual Machine]] | [[Coasting Integration and Gravity Models]]
- **Next Chapter:** [[Chapter 07 - Software Architecture]]
