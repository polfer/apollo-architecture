---
title: Powered Descent Guidance Algorithm
aliases:
  - Lunar Landing Guidance Equations
  - Quartic Descent Guidance
  - Klumpp Guidance Law
tags:
  - apollo
  - agc
  - algorithm
  - powered-descent
  - guidance
type: algorithm
chapter: null
section: 33 - Software Components
systems:
  - AGC
  - PGNCS
  - Apollo-LM
status: verified
---

# Powered Descent Guidance Algorithm

**Navigation:** [[Software Map of Content]] | [[People Map of Content]] | [[Bibliography Index]]

## Mathematical Formulation (`LUNAR_LANDING_GUIDANCE_EQUATIONS.agc`)

Designed by [[Allan Klumpp]] and coded with [[Don Eyles]] in [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../reference/source/agc/Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc), the LM powered-descent guidance law solves a terminal boundary-value problem matching desired target position $\mathbf{r}_T$, velocity $\mathbf{v}_T$, acceleration $\mathbf{a}_T$, and jerk $\mathbf{j}_T$ at **Time-to-Go** $t_{go} = T = -\text{TTF}$ ([[REF-AGC-002]], [[REF-DOC-008]]):

1. **Quadratic / Quartic Acceleration Profile**:
   In the landing-site coordinate frame, commanded acceleration is expressed as a polynomial in time-to-go $T$:
   $$\mathbf{a}_c(t) = \frac{12}{T^2}(\mathbf{r}_T - \mathbf{r} - \mathbf{v} T) + \frac{6}{T}(\mathbf{v}_T - \mathbf{v}) + \mathbf{a}_T \quad (\text{quadratic } \mathbf{r}\text{-targeting})$$
   extended with a jerk term (`J` / `CG` coefficients) in `P63`/`P64` so that thrust vector and pitch-over angle satisfy window visibility constraints for the [[Landing Point Designator]] (`LPD`) at high gate ([[REF-AGC-002]]).
2. **Time-to-Go (`TTF/8`) Root Finder (`ROOTPSRS`)**:
   Every `2 s` guidance cycle, `TTF/8CL` solves the quartic equation enforcing the desired downrange jerk component via Klumpp's double-precision Newton-Raphson / secant root finder (`ROOTPSRS`, line 1237, capped at `8` passes—raising alarm `01406` if non-convergent) ([[REF-AGC-002]]).
3. **Throttle & Attitude Command (`CGCALC` -> `FINDCDUW`)**:
   Subtracting lunar gravity $\mathbf{g}_M$ from $\mathbf{a}_c$ gives the required thrust-acceleration vector $\mathbf{a}_{Fc} = \mathbf{a}_c - \mathbf{g}_M$. Its magnitude $|\mathbf{a}_{Fc}|$ drives DPS throttle (`THROTTLE_CONTROL_ROUTINES.agc`), while its unit direction commands spacecraft attitude via `FINDCDUW` and the [[Digital Autopilot]] ([[REF-AGC-002]]).
4. **`P66` Rate-of-Descent (`ROD`) Loop**:
   In `P66`, horizontal position/velocity targeting is surrendered to the pilot (`RHC`), while vertical guidance (`VERTGUID` / `ROD`) closes a velocity-feedback throttle loop regulating $\dot{h}$ to the crew's commanded vertical descent rate ([[REF-AGC-002]], [[REF-NASA-001]]).

## Key Connections

- **Programs & Events:** [[Powered Descent Guidance P63-P66]], [[Apollo 11 Powered Descent]], [[Digital Autopilot]]
- **People:** [[Allan Klumpp]], [[Don Eyles]]
