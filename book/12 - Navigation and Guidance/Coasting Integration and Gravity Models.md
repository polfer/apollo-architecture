---
title: Coasting Integration and Gravity Models
aliases:
  - Encke Integration
  - Orbital Integration
  - Coasting Integration
tags:
  - apollo
  - agc
  - navigation
  - orbital-mechanics
  - encke
type: technical-note
chapter: 12
section: 12 - Navigation and Guidance
systems:
  - AGC
  - PGNCS
  - Apollo-CM
  - Apollo-LM
status: verified
order: 4
prev: "[[Reference Coordinate Frames and State Vectors]]"
next: "[[Battin Recursive Kalman Filter and Radar Updates]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-GNC-001
  - REF-GNC-003
---

# Coasting Integration and Gravity Models (`ORBITAL_INTEGRATION.agc`)

**Navigation:** [[Table of Contents]] | [[Chapter 12 - Navigation and Guidance]] | Prev: [[Reference Coordinate Frames and State Vectors]] | Next: [[Battin Recursive Kalman Filter and Radar Updates]]
**Related:** [[Reference Coordinate Frames and State Vectors]] | [[Orbital Targeting and Lambert Conic Guidance]] | [[Double-Precision Vector Arithmetic]]
**Sources & Docs:** [[REF-GNC-001]] | [[REF-GNC-003]] | [ORBITAL_INTEGRATION.agc](../../reference/source/agc/Luminary099/ORBITAL_INTEGRATION.agc) | [CONIC_SUBROUTINES.agc](../../reference/source/agc/Luminary099/CONIC_SUBROUTINES.agc)

---

## Why Naive Numerical Integration Fails in Fixed-Point

Suppose a spacecraft is coasting from Earth to the Moon (`3 days`) or circling the Moon (`2 hours per orbit`). If you integrate Newton's equations directly using Cowell's method:
$$\ddot{\mathbf{r}} = -\frac{\mu}{r^3}\mathbf{r} + \mathbf{a}_{\text{pert}}(\mathbf{r}, t)$$
two disasters strike a 28-bit fixed-point computer:
1. **Tiny step sizes:** Near perilune or perigee, $-\frac{\mu}{r^3}\mathbf{r}$ changes rapidly, forcing tiny time steps (`~10–30 s`) that burn CPU for hours of propagation.
2. **Catastrophic cancellation & quantization drift:** At `B+29` (`~2 m` LSB) or `B+27` (`~0.5 m` LSB), integrating the huge central inverse-square acceleration step after step accumulates truncation and round-off errors that swamp the much smaller gravitational perturbations (Earth/Moon oblateness, Sun/Earth-Moon third-body gravity).

MIT's solution—coded in `Luminary099/ORBITAL_INTEGRATION.agc` (pp. 1227–1248) and `Comanche055/ORBITAL_INTEGRATION.agc`—was **Encke's perturbation method** coupled with **Nyström / Runge-Kutta-style 4th-order integration (`DIFEQCNT`)** and **Battin's $q$-series singularity avoidance** ([[REF-GNC-001]], [[REF-GNC-003]]).

## Encke's Method: Integrating Only the Deviation

Instead of integrating the total position $\mathbf{r}(t)$, Encke's method splits the true trajectory into:
$$\mathbf{r}(t) = \mathbf{r}_{\text{conic}}(t) + \boldsymbol{\delta}(t), \qquad \mathbf{v}(t) = \mathbf{v}_{\text{conic}}(t) + \boldsymbol{\nu}(t)$$
where $(\mathbf{r}_{\text{conic}}, \mathbf{v}_{\text{conic}})$ is the exact, analytic **two-body Keplerian orbit** propagated from the last rectification epoch $(\mathbf{r}_{\text{rect}}, \mathbf{v}_{\text{rect}})$ (`RRECT`, `VRECT`) via `KEPPREP`/`KEPLERN` (`CONIC_SUBROUTINES.agc`)!

Subtracting the two-body term leaves only the differential equation for the **perturbation deviation** $(\boldsymbol{\delta}, \boldsymbol{\nu})$ (`TDELTAV`, `TNUV` in `ERASABLE_ASSIGNMENTS.agc`):
$$\ddot{\boldsymbol{\delta}} = \mu \left( \frac{\mathbf{r}_{\text{conic}}}{r_{\text{conic}}^3} - \frac{\mathbf{r}}{r^3} \right) + \mathbf{a}_{\text{oblate}} + \mathbf{a}_{\text{3rd-body}}$$

Look at the fixed-point brilliance of this formulation (`MEASUREMENT_INCORPORATION.agc` lines 377–387): because $\boldsymbol{\delta}$ and $\boldsymbol{\nu}$ stay small (kilometers rather than `400,000 km`), `TDELTAV` and `TNUV` can be shifted left by `7` and `4` bits (`VSR* 0 -7,2` / `0 -4,2`) relative to `RCV`/`VCV`—giving **128× finer position precision and 16× finer velocity precision** on the perturbation! Whenever $\boldsymbol{\delta}$ grows large enough to approach overflow (`BOV`), `GOBAQUE` calls **`RECTIFY`**, adding $(\boldsymbol{\delta}, \boldsymbol{\nu})$ back into $(\mathbf{r}_{\text{rect}}, \mathbf{v}_{\text{rect}})$ and resetting $\boldsymbol{\delta} = \boldsymbol{\nu} = \mathbf{0}$!

## Battin's Singularity-Free $q$-Function (`GAMCOMP`)

Look directly at `GAMCOMP` in `ORBITAL_INTEGRATION.agc` (lines 220–305). Computing $\frac{\mathbf{r}_{\text{conic}}}{r_{\text{conic}}^3} - \frac{\mathbf{r}}{r^3}$ naively when $\boldsymbol{\delta} \ll \mathbf{r}$ subtracts two nearly equal vectors, destroying almost all significant bits!

[[Richard Battin]] eliminated this subtraction completely (used identically in both Encke's central-body term and third-body perturbations in `ACCOMP`, lines 135–139, 255–289). Setting $\boldsymbol{\alpha} = \boldsymbol{\delta}$ (`ALPHAV`) and $\boldsymbol{\beta} = \mathbf{r} = \mathbf{r}_{\text{conic}} + \boldsymbol{\delta}$ (`BETAV = RCV + ALPHAV`, so $\mathbf{r}_{\text{conic}} = \boldsymbol{\beta} - \boldsymbol{\alpha}$), `GAMCOMP` defines the dimensionless scalar:
$$q = \frac{(\boldsymbol{\alpha} - 2\boldsymbol{\beta}) \cdot \boldsymbol{\alpha}}{\beta^2} = \frac{\alpha^2 - 2\boldsymbol{\alpha}\cdot\boldsymbol{\beta}}{\beta^2}$$
so that $|\mathbf{r}_{\text{conic}}|^2 = |\boldsymbol{\beta} - \boldsymbol{\alpha}|^2 = \beta^2 (1 + q)$. Algebraic substitution yields the exact identity:
$$\frac{\mathbf{r}_{\text{conic}}}{r_{\text{conic}}^3} - \frac{\mathbf{r}}{r^3} = \frac{\boldsymbol{\beta} - \boldsymbol{\alpha}}{\beta^3(1 + q)^{3/2}} - \frac{\boldsymbol{\beta}}{\beta^3} = -\frac{1}{\beta^3(1 + q)^{3/2}}\Big(f(q)\boldsymbol{\beta} + \boldsymbol{\alpha}\Big)$$
where Battin's $f(q)$ function implemented in `GAMCOMP` (lines 258–276) is:
$$f(q) = q \frac{3 + 3q + q^2}{1 + (1 + q)^{3/2}}$$
Because $f(q)$ involves **zero subtraction of large nearly-equal vectors**, `GAMCOMP` evaluates $-\mu \frac{f(q)\boldsymbol{\beta} + \boldsymbol{\alpha}}{\beta^3(1 + q)^{3/2}}$ smoothly down to arbitrarily small perturbations $\boldsymbol{\alpha} \to 0$ without losing fixed-point accuracy.

## Gravity Harmonics (`OBLATE`) and Solar/Lunar Ephemerides

`ACCOMP` (`ORBITAL_INTEGRATION.agc`, lines 129–350) sums three physical accelerations into `FV`:
1. **Differential central-body gravity** (`GAMCOMP` on $\boldsymbol{\delta}$ vs. $\mathbf{r}_{\text{conic}}$).
2. **Third-body perturbations** (`LSPOS` from `LUNAR_AND_SOLAR_EPHEMERIDES_SUBROUTINES.agc`, adding Earth/Moon and Solar gravity via two additional `GAMCOMP` calls, with `RPQFLAG` selecting cislunar precision).
3. **Planetary oblateness (`OBLATE`):** Uses `R-TO-RP` to obtain the body-fixed unit vector and adds zonal/tesseral harmonics ($J_2$, $J_3$, $J_4$ for Earth; lunar mass-concentration/triaxial $J_2$ and $C_{22}$ terms `E3J22R2M` and `E32C31RM` for the Moon!) before stepping the 4th-order Nyström integrator (`DIFEQCNT`) forward.

---
**Navigation:** [[Table of Contents]] | [[Chapter 12 - Navigation and Guidance]] | Prev: [[Reference Coordinate Frames and State Vectors]] | Next: [[Battin Recursive Kalman Filter and Radar Updates]]
