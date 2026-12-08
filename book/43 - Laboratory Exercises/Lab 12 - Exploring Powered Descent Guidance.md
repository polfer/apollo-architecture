---
title: Lab 12 - Exploring Powered Descent Guidance
aliases:
  - Lab 12
tags:
  - apollo
  - agc
  - lab
  - powered-descent
  - p63
  - kalman
type: lab
chapter: null
section: 43 - Laboratory Exercises
systems:
  - AGC
  - IMU
  - PGNCS
  - Apollo-LM
status: explanatory-model
---

# Lab 12: Exploring Powered Descent Guidance

**Navigation:** [[Table of Contents]] | [[Laboratory Exercises Index]] | Prev: [[Lab 11 - Building and Running Apollo 11 Software]] | Next: [[Lab 13 - Reproducing the 1201 and 1202 Alarms]]
**Related:** [[Powered Descent Guidance P63-P66]] | [[Battin Recursive Kalman Filter]] | [[Digital Autopilot]] | [[Python AGC Models Guide]]
**Sources & Code:** [[REF-MOD-001]] | [[REF-MOD-004]] | [[REF-AGC-002]] | [agc_navigation.py](../42%20-%20Modern%20Code%20Examples/python/agc_navigation.py) | [agc_control_loop.py](../42%20-%20Modern%20Code%20Examples/python/agc_control_loop.py) | [THE_LUNAR_LANDING.agc](../../reference/source/agc/virtualagc-Luminary099/THE_LUNAR_LANDING.agc)

## Prerequisites

- Completion of [[Lab 02 - Fixed-Point Scaling]] and [[Lab 06 - Priority Job Scheduler]].
- Python 3.9+.

## Objectives

1. Connect the `P63LM` initialization in `THE_LUNAR_LANDING.agc` (`REFSMMAT`, `RP-TO-R`, `LEMPREC`) to coordinate transformations and guidance targeting laws.
2. Observe how Battin's sequential scalar Kalman update fuses noisy radar/state updates into position/velocity estimates under both floating-point and 28-bit DP fixed-point quantization.
3. Simulate closed-loop DPS throttle and gimbal TVC stabilization plus RCS phase-plane limit cycling.

## Instructions

1. Read lines 47–120 of [THE_LUNAR_LANDING.agc](../../reference/source/agc/virtualagc-Luminary099/THE_LUNAR_LANDING.agc) (`P63LM`, `FLAGORGY`, `IGNALG`), noting how Interpretive vectors (`RLS`, `REFSMMAT`, `CG`, `UNFC/2`) are prepared before ignition.
2. Run this Python exploration script combining `agc_navigation.py` and `agc_control_loop.py`:

```sh
python3 - <<'EOF'
import math, sys
sys.path.insert(0, "book/42 - Modern Code Examples/python")
from agc_navigation import (
    KalmanState, battin_sequential_kalman_update,
    powered_descent_targeting_accel, refsmmat_from_euler_zyx,
    rotate_ref_to_stable_member, rotate_stable_member_to_ref,
)
from agc_control_loop import simulate_dps_tvc_loop, simulate_rcs_phase_plane

# 1. REFSMMAT transform round-trip
R_sm = refsmmat_from_euler_zyx(0.4, -0.25, 0.15)
v_ref = (1500.0, -300.0, 200.0)
v_sm = rotate_ref_to_stable_member(R_sm, v_ref)
print("REFSMMAT roundtrip error:", tuple(round(a - b, 12) for a, b in zip(v_ref, rotate_stable_member_to_ref(R_sm, v_sm))))

# 2. Powered-descent terminal guidance acceleration at t_go = 45 s
a_cmd = powered_descent_targeting_accel(
    r=(-1200.0, 0.0, 900.0), v=(45.0, 0.0, -25.0),
    r_target=(0.0, 0.0, 0.0), v_target=(0.0, 0.0, -1.0),
    a_target=(0.0, 0.0, 1.62), t_go=45.0,
)
print("Commanded descent accel (m/s^2):", tuple(round(c, 3) for c in a_cmd))

# 3. DPS TVC & RCS limit cycle
dps_hist = simulate_dps_tvc_loop(-1.0, -20.0, 0.05, 15.0)
print(f"DPS final: t={dps_hist[-1].time_s:.1f}s vel={dps_hist[-1].vertical_vel_m_s:.2f} m/s att={dps_hist[-1].attitude_rad:.4f} rad")

rcs_hist = simulate_rcs_phase_plane(0.06, 0.01, 20.0)
coasting = sum(1 for s in rcs_hist[-40:] if s.jet_cmd == 0)
print(f"RCS tail coast steps (fuel-saving deadband): {coasting}/40")
EOF
```

3. Run `python3 -m unittest discover -s "book/42 - Modern Code Examples/python/tests" -v` to confirm `TestAgcNavigation` and `TestAgcControlLoop` pass.

## Expected Observations

- `REFSMMAT` preserves vector norm to floating-point machine precision (`< 1e-12`).
- At `t_go = 45 s` with `-1200 m` uprange and `-25 m/s` sink rate, `powered_descent_targeting_accel()` commands horizontal braking (`a_x < 0`) and upward vertical thrust (`a_z > 1.62 m/s^2`) simultaneously.
- The DPS TVC loop damps the initial `0.05 rad` attitude offset to `< 0.01 rad` while tracking `-1.0 m/s` vertical descent rate, and the RCS phase-plane enters a coasting deadband limit cycle.

## Explanation

Apollo powered descent coupled three distinct timescales:
1. **Outer-loop guidance (`P63`/`P64`, ~2 s period)** computing the quadratic/quartic targeting polynomial (`LUNAR_LANDING_GUIDANCE_EQUATIONS.agc`) in Interpretive 28-bit arithmetic.
2. **Middle-loop navigation (`SERVICER`, 2 s)** fusing IMU `PIPA` velocity increments and Landing Radar range/velocity via Battin's sequential square-root filter (`MEASUREMENT_INCORPORATION.agc`).
3. **Inner-loop Digital Autopilot (`DAP`, 50–100 ms + `T6RUPT`)** steering the DPS gimbal and pulsing RCS thrusters inside an attitude deadband to conserve propellant.

## Solution / Reference Verification

All tests in `TestAgcNavigation` and `TestAgcControlLoop` pass in `0.002s` total runtime. Compare the targeting polynomial coefficients `(6/t_go, 12/t_go^2)` against [[Powered Descent Guidance Algorithm]] and [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc).
