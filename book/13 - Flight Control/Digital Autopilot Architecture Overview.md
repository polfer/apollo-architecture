---
title: Digital Autopilot Architecture Overview
aliases:
  - AGC Digital Autopilot
  - DAP Architecture
  - DAPIDLER
tags:
  - apollo
  - agc
  - flight-control
  - dap
  - architecture
type: technical-note
chapter: 13
section: 13 - Flight Control
systems:
  - AGC
  - PGNCS
  - Apollo-CM
  - Apollo-LM
status: verified
order: 2
prev: "[[Chapter 13 - Flight Control]]"
next: "[[RCS Phase-Plane Attitude and Jet Selection]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-AGC-006
  - REF-GNC-002
---

# Digital Autopilot (`DAP`) Architecture Overview

**Navigation:** [[Table of Contents]] | [[Chapter 13 - Flight Control]] | Prev: [[Chapter 13 - Flight Control]] | Next: [[RCS Phase-Plane Attitude and Jet Selection]]
**Related:** [[Digital Autopilot]] | [[Hardware Interrupt Sources and RUPT Priority]] | [[T1 through T6 Timers and Counter Increments]]
**Sources & Docs:** [[REF-GNC-002]] | [[REF-AGC-006]] | [DAPIDLER_PROGRAM.agc](../../reference/source/agc/Luminary099/DAPIDLER_PROGRAM.agc) | [P-AXIS_RCS_AUTOPILOT.agc](../../reference/source/agc/Luminary099/P-AXIS_RCS_AUTOPILOT.agc) | [KALMAN_FILTER.agc](../../reference/source/agc/Luminary099/KALMAN_FILTER.agc)

---

## Why the `DAP` Runs in `T5RUPT` Rather Than Executive Jobs

Guidance programs (`P31`, `P40`, `P63`) can afford `0.5` to `2.0` seconds of latency because orbital and trajectory states evolve over minutes. Attitude control cannot: an unbalanced Descent Engine torque or stuck thruster rotates a Lunar Module within fractions of a second. Consequently, neither the CM nor the LM Digital Autopilot runs as a `NOVAC`/`FINDVAC` Executive job! Instead, the entire high-rate control loop executes inside **`T5RUPT`** (`4010₈`, second only to `T6RUPT` in hardware priority) with fixed `100 ms` (`10 Hz`) or `20–40 ms` (`25–50 Hz`) cadence ([[REF-GNC-002]], [[REF-AGC-006]]).

Notice the **split between fast `T5RUPT` control and slow `NOVAC` parameter updates** in `Luminary099`:
- **Fast Path (`T5RUPT` + `T6RUPT`):** Reads `CDUX/Y/Z` and hand-controller `CHAN31`, estimates body angular rates (`OMEGAP`, `OMEGAQ`, `OMEGAR`), computes attitude errors (`PERROR`, `QERROR`, `RERROR`), runs `TJETLAW` or `GTS`, and schedules `TIME6` thruster firings (`T6RUPT`).
- **Slow Background Path (`1/ACCS` / `1/ACCJOB` at `PRIO27`):** Recomputes inverse angular accelerations (`1/J`), switching-curve constants (`1/ANET1`, `1/ANET2`, `FIREDB`, `COASTDB`, `ACCFCTZ5`), and docked mass properties whenever `LEMMASS`/`CSMMASS` change or `RCS_FAILURE_MONITOR` detects an isolation-valve switch change! That way, `T5RUPT` never wastes precious interrupt milliseconds dividing by moments of inertia.

## `DAPIDLER` Startup, Mode Checks, and Restart Resilience

Every Fresh Start or Restart (`STARTSB1` in `FRESH_START_AND_RESTART.agc`, lines 424–426) points `T5ADR` to **`DAPIDLER`** (`DAPIDLER_PROGRAM.agc`, pp. 1410–1420). Every `100 ms`, `DAPIDLER`:
1. Spawns **`1/ACCSET`** (`PRIO27` `NOVAC` job) once to compute initial jet-acceleration tables (`ACCSOKAY` bit in `DAPBOOLS`).
2. Checks `CHEKBITS` (`CHAN31` bits `13–14` SCS Mode Switch and `CHAN30` bit `10` `PGNCS` control, plus `IMODES33` bit `6` IMU usable). If the astronaut has switched the spacecraft to `AGS` or `SCS OFF`, `DAPIDLER` falls into `MOREIDLE` -> `SHUTDOWN` (zeroing `CHAN5`/`CHAN6`, disabling trim gimbals, yet still computing `QERRCALC`/`CALCPERR` so the **FDAI 8-ball attitude error needles** stay live via `ALTDSPLY`/`NEEDLER`!).
3. Once `PGNCS` control, `IMU`, and `ACCSOKAY` are all valid, `STARTDAP` snapshots `CDUX/Y/Z` (`OLDXFORP`, `OLDZFORQ`), clears `TIME6` (`POSMAX`), arms `T5ADR = PAXIS`, and begins active closed-loop flight control!

And look at the guard at the top of `PAXIS` (`P-AXIS_RCS_AUTOPILOT.agc`, lines 53–55):
```agc
        CCS     DAPZRUPT    # If DAPZRUPT > 0, previous DAP pass still active!
        TC      BAILOUT
        OCT     02000
```
Because the LM DAP breaks its `100 ms` cycle into **`PAXIS`** (`T5RUPT`), **`Q,RAXIS`** (`T5RUPT` offset within the `100 ms` frame), and **`JASK`** (subsequent jet selection), `DAPZRUPT` acts as a hardware-timed deadline watchdog: if a `T5RUPT` arrives while `JASK` has not finished, `PAXIS` immediately triggers `BAILOUT` (`02000`) to reset to `DAPIDLER` rather than overlapping two inconsistent control frames!

## Rate Estimation Without Rate Gyros (`KALMAN_FILTER.agc`)

Here is a surprising hardware fact about the Lunar Module PGNCS: **the PGNCS had no body-mounted rate gyroscopes feeding the AGC**! (The CM had Analog Rate Gyros for backup SCS, and the LM's `AGS` had its own strapped-down `ASA` gyros, while `PGNCS` measured only *gimbal angles* `CDUX/Y/Z` from the IMU!).

How did the LM DAP obtain crisp angular velocity (`OMEGAP`, `OMEGAQ`, `OMEGAR`) at `10 Hz` without amplifying `CDU` quantization noise (`1 bit ≈ 0.011°` -> `0.11°/s` jitter if differentiated naively)?
By running a **2nd-order fixed-gain state estimator (a constant-gain Kalman-style rate filter)** split across `PAXIS` and `KALMAN_FILTER.agc` (`RATELOOP` / `ROTORQUE`, pp. 1470–1471):
1. **Prediction from Known Actuator Torque (`RATELOOP`):** Given the actual thruster on-times (`TJP`, `TJU`, `TJV`) fired during the previous `100 ms` control sample period (`CSP`), `RATELOOP` multiplies jet count (`NO.PJETS`, `NO.UJETS`, `NO.VJETS`) by `1/J` (`1JACC`, `1JACCQ`, `1JACCR`) to compute the **predicted rate change** `JETRATE`, `JETRATEQ`, `JETRATER`, plus the estimated Descent Engine thrust-offset torque (`AOSQTERM`, `AOSRTERM`).
2. **Correction from `CDU` Angle Error (`TRAPEDP/Q/R`):** Differentiating the predicted angle against the newly sampled `CDUX/Y/Z` yields the angle residual `TRAPED`, which nudges the rate estimate (`OMEGAP/Q/R`) and offset-acceleration estimate (`AOSQ/R`) using precomputed filter gains (`LMOMEGAN`, `LMKAOSN`, `LMTRAP` in `FRESH_START_AND_RESTART.agc`).

This model-predictive observer gave the LM smooth sub-`0.1°/s` rate estimates during coasting, docking, and powered descent without dedicated PGNCS rate gyros.

---
**Navigation:** [[Table of Contents]] | [[Chapter 13 - Flight Control]] | Prev: [[Chapter 13 - Flight Control]] | Next: [[RCS Phase-Plane Attitude and Jet Selection]]
