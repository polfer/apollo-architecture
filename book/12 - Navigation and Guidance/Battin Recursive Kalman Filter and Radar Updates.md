---
title: Battin Recursive Kalman Filter and Radar Updates
aliases:
  - Battin Kalman Filter
  - MEASUREMENT_INCORPORATION
  - W-Matrix Filter
tags:
  - apollo
  - agc
  - navigation
  - kalman-filter
  - battin
type: technical-note
chapter: 12
section: 12 - Navigation and Guidance
systems:
  - AGC
  - PGNCS
  - Apollo-CM
  - Apollo-LM
status: verified
order: 5
prev: "[[Coasting Integration and Gravity Models]]"
next: "[[Orbital Targeting and Lambert Conic Guidance]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-GNC-001
  - REF-GNC-003
---

# Battin's Recursive Kalman Filter and Radar Updates

**Navigation:** [[Table of Contents]] | [[Chapter 12 - Navigation and Guidance]] | Prev: [[Coasting Integration and Gravity Models]] | Next: [[Orbital Targeting and Lambert Conic Guidance]]
**Related:** [[Battin Recursive Kalman Filter]] | [[Richard Battin]] | [[Rendezvous Navigation P20]] | [[Coasting Integration and Gravity Models]]
**Sources & Docs:** [[REF-GNC-001]] | [[REF-GNC-003]] | [MEASUREMENT_INCORPORATION.agc](../../reference/source/agc/Luminary099/MEASUREMENT_INCORPORATION.agc) | [P20-P25.agc](../../reference/source/agc/Luminary099/P20-P25.agc)

---

> [!WARNING]
> **Source Filename Trap (`KALMAN_FILTER.agc` vs. `MEASUREMENT_INCORPORATION.agc`):**
> In `Luminary099`, the file named [`KALMAN_FILTER.agc`](../../reference/source/agc/Luminary099/KALMAN_FILTER.agc) actually implements the **Digital Autopilot's RCS jet-torque rate-estimator** (`RATELOOP` / `ROTORQUE`), *not* orbital navigation! The spacecraft navigation Kalman filter—used by `P20`/`P22` Rendezvous Radar, CM Sextant/AOT star-horizon sightings, and ground-assisted updates—lives in **`MEASUREMENT_INCORPORATION.agc`** (`INCORP1` and `INCORP2`).

## Why Classical Kalman Covariance (`P = (I - KH)P`) Fails on a 15-Bit Computer

In standard textbook notation (Kalman 1960), a linear discrete-time filter maintains a symmetric $n \times n$ state-error covariance matrix $P = \mathbb{E}[\mathbf{e}\mathbf{e}^T]$ ($n = 6$ for position+velocity, or $n = 9$ when estimating radar/landmark bias):
$$K = P H^T (H P H^T + R)^{-1}, \qquad \hat{\mathbf{x}}^+ = \hat{\mathbf{x}}^- + K (z - h(\hat{\mathbf{x}}^-)), \qquad P^+ = (I - K H) P^-$$

On a 1960s fixed-point machine, $P^+ = (I - K H) P^-$ has **two fatal numerical defects** ([[REF-GNC-001]], [[REF-GNC-003]]):
1. **Huge dynamic range:** Position variance ($\sim 10^8\text{ m}^2$) and velocity variance ($\sim 1\text{ m}^2/\text{s}^2$) span $8$ to $10$ orders of magnitude, exceeding single-precision (`14`-bit) dynamic range and challenging unnormalized fixed-point scaling.
2. **Loss of positive-definiteness:** Subtracting $K H P^-$ from $P^-$ in finite precision can make $P^+$ asymmetric or produce negative diagonal variances—causing the filter gain $K$ to blow up or diverge!

## Battin's Square-Root `W`-Matrix Formulation (`INCORP1` / `INCORP2`)

[[Richard Battin]] (with James Potter at MIT I-Lab) invented the **square-root covariance factorization** specifically for Apollo (`MEASUREMENT_INCORPORATION.agc`, pp. 1149–1158). Instead of storing $P$, the AGC stores its **square-root error transition matrix $W$** ($6 \times 6$ or $9 \times 9$, stored as column/row partitions in `EBANK= W`) such that:
$$P = W W^T$$
Because $W W^T$ is mathematically guaranteed to be symmetric and positive semi-definite for *any* matrix $W$, round-off error can **never** produce a negative variance!

Tracing **`INCORP1`** and **`INCORP2`** line-by-line in `MEASUREMENT_INCORPORATION.agc` reveals how every scalar radar/optics measurement $z$ is incorporated sequentially (one scalar observation at a time—eliminating matrix inversion entirely!):

1. **Measurement Geometry (`BVECTOR`):** The caller (`P20-P25.agc` or `P22`) computes the predicted measurement from the current state vector, the scalar residual $\Delta q = z_{\text{meas}} - z_{\text{pred}}$ (`DELTAQ`), the measurement noise variance $\sigma^2$ (`VARIANCE`), and the measurement sensitivity vector $\mathbf{b} = \nabla_{\mathbf{x}} h$ (`BVECTOR`, 6 or 9 components, normalized).
2. **Innovation Variance & Gain (`INCORP1`, lines 64–205):**
   - Computes $\mathbf{z} = W^T \mathbf{b}$ (`ZI`, `ZI+6`, `ZI+12D`) via `MXV*` / `VAD*` loops.
   - Computes scalar innovation variance $a = \mathbf{z}^T \mathbf{z} + \sigma^2 = |\mathbf{z}|^2 + \sigma^2$ (`TRIPA` in triple precision!). Notice `SQRT` + `NORM` (`lines 132–146`) computing:
     $$\gamma = \frac{1}{a + \sqrt{a \, \sigma^2}} \quad (\text{or } \gamma = \frac{1}{\sqrt{a}(\sqrt{a} + \sqrt{\sigma^2})} \text{ scaled by } \frac{1}{4})$$
     stored in **`GAMMA`**!
   - Computes the weighting vector $\boldsymbol{\omega} = W \mathbf{z}$ (`OMEGA`, `VXM*` lines 163–181). Notice $\mathbf{z}^T \mathbf{z} + \sigma^2 = H P H^T + R$, and $W \mathbf{z} = W W^T \mathbf{b} = P H^T$, so the Kalman gain is $\mathbf{k} = \frac{\boldsymbol{\omega}}{a}$, and the state correction **`DELTAX`** is simply:
     $$\Delta \mathbf{x} = \boldsymbol{\omega} \cdot \left(\frac{\Delta q}{a}\right)$$
3. **Checkpoint-Protected `W`-Matrix and State Update (`INCORP2`, lines 236–432):**
   - Acquires `INTSTALL` (`line 238`), precomputes $\gamma \boldsymbol{\omega}$ (`OMEGAM1..3`), and loops over partitions of $W$ (`FAZA`, `FAZB`, `FAZC` with **`TC PHASCHNG; OCT 04022`** and `GRP2PC` checkpoints so even a `1202` restart mid-matrix-update cannot corrupt $W$!):
     $$W^+ = W^- - \gamma \, \boldsymbol{\omega} \, \mathbf{z}^T = W^- (I - \gamma \, \mathbf{z} \mathbf{z}^T)$$
   - Check the algebra! $(W^+)(W^+)^T = W^-(I - \gamma \mathbf{z}\mathbf{z}^T)^2 (W^-)^T = P^- - \frac{W^-\mathbf{z}\mathbf{z}^T(W^-)^T}{|\mathbf{z}|^2 + \sigma^2} = (I - K H) P^-$—an exact algebraic identity to $(I - KH)P$ with **zero subtraction of covariances** and **zero matrix inversions**!
   - Finally, `FAZAB` shifts `DELTAX` into the Encke deviation registers `TDELTAV` / `TNUV` (calling `RECTIFY` if overflow occurs), copies the updated state back to `LEM`/`CSM` permanent storage (`MOVEALEM` / `MOVEACSM`), and releases `INTWAKE`.

```mermaid
flowchart LR
    Meas["Scalar Radar / Optics Meas (DELTAQ, VARIANCE, BVECTOR)"] --> I1["INCORP1: Compute ZI = W^T * B"]
    I1 --> Var["TRIPA = |ZI|^2 + VARIANCE -> GAMMA & OMEGA = W * ZI"]
    Var --> DX["DELTAX = OMEGA * (DELTAQ / TRIPA)"]
    DX --> I2["INCORP2 (INTSTALL + Group 2 PHASE Checkpoints)"]
    I2 --> Wup["Update W+ = W - GAMMA * OMEGA * ZI^T"]
    I2 --> Sup["Add DELTAX to TDELTAV / TNUV (RECTIFY on Overflow)"]
    Wup --> Wake["INTWAKE -> Updated Permanent State Vector"]
    Sup --> Wake
```

## Landing Radar vs. Rendezvous Kalman Updates

Note an important architectural distinction in `Luminary099`:
- **Rendezvous (`P20` / `P22`) and Orbital Optical Navigation** ran the full 6D/9D **`INCORP1`/`INCORP2`** Potter-Battin square-root Kalman filter on range, range-rate, shaft/trunnion angles, and optical marks.
- **Powered Lunar Descent (`P63`–`P66` in `SERVICER.agc` / `R12`)**, by contrast, used **fixed-gain / altitude-scheduled Kalman-style weighting** (`RADSKAL`, `SKALSKAL`, fixed weighting curves in `SERVICER` rather than propagating a 9×9 $W$ matrix every 2 seconds during high-acceleration braking), prioritizing deterministic cycle budgets during landing!

---
**Navigation:** [[Table of Contents]] | [[Chapter 12 - Navigation and Guidance]] | Prev: [[Coasting Integration and Gravity Models]] | Next: [[Orbital Targeting and Lambert Conic Guidance]]
