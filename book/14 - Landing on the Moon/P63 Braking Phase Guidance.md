---
title: P63 Braking Phase Guidance
aliases:
  - P63 Braking Phase
  - QUADGUID
  - TTF/8
  - THROTTLE
tags:
  - apollo
  - apollo-11
  - powered-descent
  - p63
  - guidance
  - throttle
type: technical-note
chapter: 14
section: 14 - Landing on the Moon
systems:
  - AGC
  - PGNCS
  - Apollo-LM
status: verified
order: 3
prev: "[[Powered Descent Initiation and Landing Radar]]"
next: "[[P64 Approach Phase and Landing Point Designator]]"
sources:
  - REF-AGC-002
  - REF-A11-002
  - REF-NASA-001
---

# P63 Braking Phase Guidance

---
**Navigation:** [[Table of Contents]] | [[Chapter 14 - Landing on the Moon]] | Prev: [[Powered Descent Initiation and Landing Radar]] | Next: [[P64 Approach Phase and Landing Point Designator]]
**Related:** [[Powered Descent Guidance P63-P66]] | [[Powered Descent Guidance Algorithm]] | [[Allan Klumpp]]
**Sources & Docs:** [[REF-AGC-002]] | [[REF-A11-002]] | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc) | [THROTTLE_CONTROL_ROUTINES.agc](../../reference/source/agc/virtualagc-Luminary099/THROTTLE_CONTROL_ROUTINES.agc)

---

Once `BURNBABY` finished the 26-second low-thrust trim phase and throttled the Descent Propulsion System (`DPS`) to full thrust (`FLATOUT`), *Eagle* entered the `P63` braking phase (`WCHPHASE = 0`, `BRAKQUAD`). Its task over roughly 8.5 minutes was to shed ~5,500 ft/s of orbital velocity efficiently while arriving at a precise high-gate position, velocity, acceleration, and jerk state (`RBRFG`, `VBRFG`, `ABRFG`, `JBRFG`) suitable for pitching upright into the `P64` visual approach phase.

## The Quartic Trajectory and Quadratic Guidance Law

In [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc) and [[REF-A11-002]], [[Allan Klumpp]] formulated powered descent guidance around a **quartic position polynomial** (quadratic acceleration profile) in time-to-go $T_{\text{go}} \le 0$ (where $T_{\text{go}} = t - t_{\text{target}}$ is negative prior to reaching the phase target, matching the negative sign convention `TTF/8` in `Luminary099`). Expressing the desired guidance-frame trajectory $\mathbf{r}(t)$ as a fourth-degree polynomial subject to boundary conditions on target position $\mathbf{r}_D$, velocity $\mathbf{v}_D$, acceleration $\mathbf{a}_D$, and jerk $\mathbf{j}_D$ yields an explicit closed-form **quadratic guidance law** (`QUADGUID`) for the commanded guidance acceleration vector $\mathbf{a}_{\text{CG}}$:

$$\mathbf{a}_{\text{CG}} = \mathbf{a}_D + \frac{6(\mathbf{v}_D + \mathbf{v}_G)}{T_{\text{TF}}} + \frac{12(\mathbf{r}_D - \mathbf{r}_G)}{T_{\text{TF}}^2}$$

where $\mathbf{r}_G = \mathbf{C}_G (\mathbf{r} - \mathbf{r}_{\text{LAND}})$ and $\mathbf{v}_G = \mathbf{C}_G (\mathbf{v} - \boldsymbol{\omega}_M \times \mathbf{r})$ are the Lunar Module's position and surface-relative velocity transformed by the guidance matrix `CG` (`RGVGCALC`), and `TTF` is the time-to-go (`TTF/8` scaled by $1/8$ in fixed point).

Look at lines 548–555 of `LUNAR_LANDING_GUIDANCE_EQUATIONS.agc` to see how MIT engineers algebraically rearranged the textbook equation for 15-bit fixed-point arithmetic without overflowing `MPAC`:

```agc
#	AS HERE PROGRAMMED:-
#		             -     -
#		      3 (1/4(RDG - RG)   -     - )
#		      - (------------- + VDG + VG)
#		-     4 (    TTF/8               )   -
#		ACG = ---------------------------- + ADG
#		                  TTF/8
```

`QUADGUID` also computes coefficients in `26D`, `28D`, and `30D` using `BUF` (lines 556–609) to apply **engine-lag / lead-time compensation** (`LEADTIME`, negative): it evaluates the quadratic polynomial slightly ahead of the present time by replacing $T_{\text{TF}}$ with a ratio involving `LEADTIME / TTF/8` so the finite response lag of the DPS throttle and spacecraft attitude slewing do not induce terminal oscillation. After computing $\mathbf{a}_{\text{CG}}$ in the guidance frame, `AFCCALC1` transforms it back into stable-member IMU coordinates (`VXM CG`), subtracts lunar gravity `GDT/2 / GSCALE`, and stores the required thrust-acceleration vector in `UNFC/2`. If the horizontal components exceed the available thrust envelope `HIGHESTF / MASS`, `AFCCALC2`–`AFCCALC3` clip the out-of-plane/vertical margins to preserve vertical safety (`AMAXHORIZ = SQRT(ATOTAL^2 - A_0^2 - A_1^2)`).

## Solving the Cubic `TTF/8` Equation (`ROOTPSRS`)

To evaluate `QUADGUID`, guidance first needs $T_{\text{TF}}$. Rather than prescribing time explicitly, Klumpp solved for the unique real time-to-go along the **vertical (`Z`, subscript `2`)** axis that satisfies the quartic boundary condition given current vertical position $R_{\text{GU},2}$ and vertical velocity $V_{\text{GU},2}$:

$$\frac{8\,J_{\text{DG},2}}{T_{\text{TF}}^0} \cdot \left(\frac{T_{\text{TF}}}{8}\right)^3 + 6\,A_{\text{DG},2}\left(\frac{T_{\text{TF}}}{8}\right)^2 + \frac{6\,V_{\text{GU},2} + 18\,V_{\text{DG},2}}{8}\left(\frac{T_{\text{TF}}}{8}\right) - \frac{24\,(R_{\text{GU},2} - R_{\text{DG},2})}{64} = 0$$

`TTF/8CL` (lines 499–535) packs these exact four coefficients `A(3)`, `A(2)`, `A(1)`, `A(0)` into `TABLTTF` and calls Allan Klumpp's general double-precision Newton-Raphson solver `ROOTPSRS` (lines 1282–1382), starting from the previous cycle's `TTF/8` incremented by `TPIP - TPIPOLD` (`TTFINCR`). `ROOTPSRS` computes the derivative polynomial coefficients $i \cdot A(i)$, iterates at most 8 passes (`BIT4` check on `MODE`), and stops as soon as $\lvert \Delta x \rvert$ falls below `BIT8` fractional precision. If `ROOTPSRS` fails to converge in 8 passes, `WHATALM` raises `1406POO` (`POODOO` abort `01406`) during pre-ignition `IGNALG`, or `1406ALM` (non-abortive `ALARM 01406`, skipping steering via `RATESTOP`) during `BRAKQUAD` or `APPRQUAD`.

## Throttle Control (`THROTTLE_CONTROL_ROUTINES.agc`)

The Lunar Module Descent Engine could throttle smoothly across **10% to 55–65%** of rated thrust, had a dead zone / avoided region above that up to the mechanical **full-throttle (`FLATOUT`, ~94–100%)** stop, and responded with finite mechanical lag. [THROTTLE_CONTROL_ROUTINES.agc](../../reference/source/agc/virtualagc-Luminary099/THROTTLE_CONTROL_ROUTINES.agc) translated the commanded acceleration magnitude `/AFC/` into digital throttle pulses (`PSEUDO55` / `THRUST`, enabled via `CHAN14` `BIT4`):

1. **Present vs. Commanded Thrust**: `THROTTLE` scaled `ABDELV` (the previous cycle's sensed acceleration magnitude) by `MASS * SCALEFAC` (`MASSMULT`) to obtain `FP` (present thrust) and scaled `/AFC/` to obtain `FC` (desired thrust).
2. **Lag Compensation (`FWEIGHT`)**: Because `ABDELV` measured average acceleration over the prior `PIPA` interval rather than instantaneous thrust at the end of the cycle, if less than 3 seconds had elapsed since `TTHROT`, `THROTTLE` added `FWEIGHT`—computed at the end of the previous cycle (`FWCOMP`) from `PIF * (PPROCESS + TL) / PGUID + PIF * |PIF| / (2 * PGUID * FRATE)`—to `FP`.
3. **Hysteresis Around the Throttleable Ceiling (`WHERETO`)**: Comparing `FCOLD` and `FCODD` against pad-loaded `LOWCRIT` and `HIGHCRIT` (representing the upper limit of the linear throttleable region) prevented rapid chatter between full throttle and the ~55% ceiling. When transitioning down into the throttleable band, `FCOMPSET` loaded `PIFPSET = -(FMAXODD - FP)` so the pulse delta commanded `FC - FMAXODD` cleanly.

During `P63`, `FC` initially exceeded `HIGHCRIT`, keeping the engine at `FLATOUT` (`102:33:30` to ~`102:39:00` GET) before throttling back to ~57% (`throttle down`) as *Eagle* approached the braking-phase target and prepared to pitch over into `P64` [[REF-NASA-001]], [[REF-A11-002]].

---
**Navigation:** [[Table of Contents]] | [[Chapter 14 - Landing on the Moon]] | Prev: [[Powered Descent Initiation and Landing Radar]] | Next: [[P64 Approach Phase and Landing Point Designator]]
**Related:** [[Powered Descent Guidance Algorithm]] | [[DPS and SPS Thrust Vector Control Loops]]
**Sources & Docs:** [[REF-AGC-002]] | [[REF-A11-002]] | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc) | [THROTTLE_CONTROL_ROUTINES.agc](../../reference/source/agc/virtualagc-Luminary099/THROTTLE_CONTROL_ROUTINES.agc)
