---
title: Python AGC Models Guide
aliases:
  - Python AGC Models
  - Python Educational Suite
tags:
  - apollo
  - agc
  - python
  - code-example
  - navigation
  - scheduling
type: code-example
chapter: null
section: 42 - Modern Code Examples
systems:
  - AGC
  - IMU
  - PGNCS
  - Apollo-LM
status: explanatory-model
---

# Python AGC Models Guide

**Navigation:** [[Modern Code Examples Index]] | [[Laboratory Exercises Index]] | [[Table of Contents]]
**Sibling Guides:** [[TypeScript AGC Architecture Guide]] | [[C Block II CPU Model Guide]]
**References:** [[REF-MOD-001]] | [[REF-MOD-004]] | [[REF-AGC-002]]

> [!WARNING]
> **Educational Model (`explanatory-model`):** All five Python modules use Python 3.9+ standard library only (`math`, `dataclasses`, `typing`, `unittest`) and IEEE-754 floating-point or simulated discrete ticks to make Apollo's numerical and scheduling mathematics transparent. Differences from `Luminary099` and physical Block II hardware are explicitly documented per module below.

## Module Inventory & Fidelity Boundaries

### 1. [agc_math.py](python/agc_math.py) — 1's Complement & Fixed-Point Scaling
- **Implemented:** 15-bit 1's complement encoding/decoding (`+0 = 00000₈`, `-0 = 77777₈`), 16-bit accumulator (`S2` overflow bit + `S1` sign bit), end-around carry addition (`add_ones_complement_15`), subtraction via 1's complement (`subtract_ones_complement_15`), `TS` overflow detection and `+1`/`-1` reset (`transfer_to_storage`), 28-bit double-precision pairs (`encode_dp`/`decode_dp`), MIT `B^n` binary-point scaling (`float_to_fixed_sp`/`float_to_fixed_dp`), and odd parity bit generation/verification (`odd_parity_bit`).
- **Differences from Hardware:** Python operates on arbitrary-precision integers masked to 15/16 bits rather than `T1`–`T12` pulse-gated adder paths or hardware `L`-register unaligned double-precision carries.
- **Used in Labs:** [[Lab 01 - Ones Complement Arithmetic]], [[Lab 02 - Fixed-Point Scaling]].

### 2. [agc_navigation.py](python/agc_navigation.py) — Frames, Kalman Updates, & Descent Targeting
- **Implemented:** `REFSMMAT` 3×3 orthogonal frame rotation (`rotate_ref_to_stable_member` / `rotate_stable_member_to_ref`), two-body lunar gravity RK4 propagation (`integrate_state_rk4`), Battin sequential scalar Kalman measurement update (`battin_sequential_kalman_update`, comparing IEEE-754 Joseph form against simulated 28-bit DP fixed-point state quantization), and quadratic/quartic powered-descent targeting acceleration (`powered_descent_targeting_accel`).
- **Differences from Flight Software:** `Luminary099` (`MEASUREMENT_INCORPORATION.agc`, `LUNAR_LANDING_GUIDANCE_EQUATIONS.agc`) uses Battin's square-root `W` error-transition matrix in 28-bit Interpretive arithmetic to guarantee positive semi-definiteness without computing $P$ directly, and `P63`/`P64` includes target-polynomial throttle shaping, atmospheric/gravity corrections, and `P66` ROD override logic.
- **Used in Labs:** [[Lab 12 - Exploring Powered Descent Guidance]].

### 3. [agc_orbital.py](python/agc_orbital.py) — Keplerian Propagation & Lambert Targeting
- **Implemented:** Stumpff universal-variable Lagrange $f, g$ analytic two-body propagator (`propagate_kepler_fg`), mechanical energy and angular momentum invariants, RK4 comparison (`compare_fg_vs_rk4`), and universal-variable zero-revolution Lambert rendezvous solver (`solve_lambert_universal`).
- **Differences from Flight Software:** `CONIC_SUBROUTINES.agc` and `LAMBERT_AIMPOINT_GUIDANCE.agc` encode universal anomalies with fixed binary scaling and bounded iterations tailored to real-time 2-second guidance cycles.

### 4. [agc_control_loop.py](python/agc_control_loop.py) — Digital Autopilot & DPS TVC Loops
- **Implemented:** Single-axis Reaction Control System (`RCS`) phase-plane deadband switching controller (`simulate_rcs_phase_plane`) demonstrating fuel-saving limit cycles, plus a Descent Propulsion System (`DPS`) throttle and trim-gimbal feedback loop (`simulate_dps_tvc_loop`).
- **Differences from Flight Software:** Flight LM DAP (`P-AXIS_RCS_AUTOPILOT.agc`, `Q,R-AXES_RCS_AUTOPILOT.agc`, `TJET_LAW.agc`, `TRIM_GIMBAL_CONTROL_SYSTEM.agc`) couples $U, V, P$ axes, runs Kalman rate estimation, accounts for sloshing/bending filters, and schedules exact pulse widths on hardware timer `TIME6` (`T6RUPT`).

### 5. [agc_scheduler_model.py](python/agc_scheduler_model.py) — Executive, Waitlist, & `1201`/`1202` Alarms
- **Implemented:** `AgcSchedulerModel` modeling `Luminary099` capacities (`7` Core Sets from `NO.CORES DEC 7`, `5` VAC areas `VAC1USE..VAC5USE`, `9` Waitlist slots at `10 ms` tick resolution), priority-preemptive job execution, `800 Hz` Rendezvous Radar `CDU` cycle-stealing CPU reduction (~15%), `01201` (VAC exhaustion), `01202` (Core Set exhaustion), `01203` (Waitlist overflow), and `BAILOUT` software restart preserving restartable guidance/control jobs while shedding transient radar tasks.
- **Differences from Flight Software:** Uses discrete `10 ms` time steps and Python job objects rather than `T3RUPT` hardware overflow interrupts, `PHASE` tables, and 11-word Erasable Core Sets.
- **Used in Labs:** [[Lab 06 - Priority Job Scheduler]], [[Lab 08 - Exhausting Scheduler Core Sets]], [[Lab 13 - Reproducing the 1201 and 1202 Alarms]].

## Running the Python Test Suite

```sh
python3 -m unittest discover -s "book/42 - Modern Code Examples/python/tests" -v
```

See [test_agc_examples.py](python/tests/test_agc_examples.py) for assertions covering `+0 + -0`, `TS` overflow, Kalman convergence, Kepler energy conservation, Lambert convergence, DAP limit cycles, and `1201`/`1202` recovery.
