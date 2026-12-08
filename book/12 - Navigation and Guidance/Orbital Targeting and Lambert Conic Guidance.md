---
title: Orbital Targeting and Lambert Conic Guidance
aliases:
  - Lambert Targeting
  - Conic Guidance
  - Universal Variable Kepler
tags:
  - apollo
  - agc
  - guidance
  - lambert
  - orbital-mechanics
type: technical-note
chapter: 12
section: 12 - Navigation and Guidance
systems:
  - AGC
  - PGNCS
  - Apollo-CM
  - Apollo-LM
status: verified
order: 6
prev: "[[Battin Recursive Kalman Filter and Radar Updates]]"
next: "[[Chapter 13 - Flight Control]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-GNC-001
  - REF-GNC-003
---

# Orbital Targeting and Lambert Conic Guidance

**Navigation:** [[Table of Contents]] | [[Chapter 12 - Navigation and Guidance]] | Prev: [[Battin Recursive Kalman Filter and Radar Updates]] | Next: [[Chapter 13 - Flight Control]]
**Related:** [[Lambert Orbital Targeting]] | [[Rendezvous Conic Targeting]] | [[Coasting Integration and Gravity Models]] | [[P20-P35 CSI CDH and TPI Rendezvous Sequence]]
**Sources & Docs:** [[REF-GNC-001]] | [[REF-GNC-003]] | [CONIC_SUBROUTINES.agc](../../reference/source/agc/Luminary099/CONIC_SUBROUTINES.agc) | [GENERAL_LAMBERT_AIMPOINT_GUIDANCE.agc](../../reference/source/agc/Luminary099/GENERAL_LAMBERT_AIMPOINT_GUIDANCE.agc)

---

## Universal Variables: One Solver for Ellipses, Parabolas, and Hyperbolas

To aim an orbital burn—whether a rendezvous intercept (`P34`/`P35`), a general target point (`P31` in `GENERAL_LAMBERT_AIMPOINT_GUIDANCE.agc`), or Trans-Earth Injection (`Comanche055`)—the AGC had to solve two fundamental two-body astrodynamics problems:

1. **Kepler's Initial-Value Problem (`KEPLER` / `CSMCONIC` / `LEMCONIC`):** Given $(\mathbf{r}_0, \mathbf{v}_0)$ and transfer time $\Delta t$, find $(\mathbf{r}(\Delta t), \mathbf{v}(\Delta t))$.
2. **Lambert's Boundary-Value Problem (`INITVEL` / `LAMBERT`):** Given initial position $\mathbf{r}_1$, target position $\mathbf{r}_2$, and desired time-of-flight $\Delta t$, find the required departure velocity $\mathbf{v}_1^+$ so the conic trajectory reaches $\mathbf{r}_2$ in $\Delta t$!

Classical textbook formulas split Kepler and Lambert into separate equations for elliptical ($e < 1$), parabolic ($e = 1$), and hyperbolic ($e > 1$) orbits—each blowing up at the $e = 1$ boundary where $a \to \infty$. On a computer with 36K of ROM, maintaining three separate solvers with singular transitions was unacceptable.

Following [[Richard Battin]]'s universal-variable formulation (`R-479` / `SGA Memo 67-4`, cited in `CONIC_SUBROUTINES.agc`, line 90), Apollo parameterized **all** conic sections with a single **universal anomaly** $x$ (`XKEP`, scaled in $\sqrt{\text{meters}}$ at `B+17` Earth / `B+16` Moon) ([[REF-GNC-001]], [[REF-GNC-003]]):

$$\sqrt{\mu}\,\Delta t = \frac{\mathbf{r}_0 \cdot \mathbf{v}_0}{\sqrt{\mu}} x^2 C(\alpha x^2) + (1 - \alpha r_0) x^3 S(\alpha x^2) + r_0 x$$

where $\alpha = \frac{1}{a} = \frac{2}{r_0} - \frac{v_0^2}{\mu}$ is the reciprocal semi-major axis (positive for ellipses, zero for parabolas, negative for hyperbolas!), and $C(z), S(z)$ are the smooth **Stumpff series functions**:
$$C(z) = \frac{1}{2!} - \frac{z}{4!} + \frac{z^2}{6!} - \dots, \qquad S(z) = \frac{1}{3!} - \frac{z}{5!} + \frac{z^2}{7!} - \dots$$
Because $C(z)$ and $S(z)$ remain analytic across $z = \alpha x^2 = 0$, the *exact same* AGC routine (`KEPLER` in `CONIC_SUBROUTINES.agc`) seamlessly propagates circular lunar orbits, rectilinear free-fall drops, parabolic trajectories, and hyperbolic Earth escape/reentry orbits in `0.061 s + 0.083 s/iter` (`~0.3 s` total)!

## Solving Lambert's Problem (`INITVEL` and `P31`)

In `GENERAL_LAMBERT_AIMPOINT_GUIDANCE.agc` (lines 104–168) and `CONIC_SUBROUTINES.agc`, **`INITVEL`** solves Lambert's problem using Battin's geometric parameterization:
1. Given $\mathbf{r}_1$ (`RTIG`), $\mathbf{r}_2$ (`RTARG`), and $\Delta t$ (`DELLT4`), `P31` first calls `LEMPREC` (`ORBITAL_INTEGRATION`) to propagate the current state to ignition time `TIG`.
2. `INITVEL` iterates using a rapid Regula-Falsi / Newton-style root finder over a dimensionless cotangent/eccentricity variable (`XKEP` / Battin's $\lambda$ parameter) comparing the conic transfer time $t_{\text{calc}}$ from `DELTIME` against $\Delta t$.
3. Once converged, `INITVEL` outputs the required inertial velocity $\mathbf{v}_{\text{req}}$ (`VIPRIME`) and the impulse vector **`DELVEET3`** $= \mathbf{v}_{\text{req}} - \mathbf{v}_{\text{init}}$ (`DELVSIN`), along with apogee/perigee (`HAPO`, `HPER` displayed via `V06N42`) and Middle Gimbal Angle (`MIDGIM` via `V06N45`) so the astronaut can verify the spacecraft won't hit `GIMBAL LOCK` during the burn!

## Closing the Loop During Powered Burns: Cross-Product Steering

Once the burn (`P40` DPS, `P41` RCS, or `P42` APS) ignites, finite thrust is *not* an instantaneous impulse—and engine thrust varies slightly from nominal. Rather than simply holding a frozen inertial attitude, `SERVICER` + `P40-P47.agc` recompute the **velocity-to-be-gained** $\mathbf{v}_g = \mathbf{v}_{\text{req}}(\mathbf{r}, t) - \mathbf{v}$ every 2 seconds and execute **cross-product steering**:
$$\boldsymbol{\omega}_c \propto \mathbf{v}_g \times \dot{\mathbf{v}}_g \quad \text{or} \quad \mathbf{u}_{\text{thrust}} \times \mathbf{u}_{\mathbf{v}_g}$$
tilting the thrust axis smoothly toward $\mathbf{v}_g$ so $\mathbf{v}_g \to \mathbf{0}$ simultaneously across all three axes at engine cutoff (`ENGOFTSK`), handing attitude rate commands directly to the [[Chapter 13 - Flight Control|Digital Autopilot]].

---
**Navigation:** [[Table of Contents]] | [[Chapter 12 - Navigation and Guidance]] | Prev: [[Battin Recursive Kalman Filter and Radar Updates]] | Next: [[Chapter 13 - Flight Control]]
