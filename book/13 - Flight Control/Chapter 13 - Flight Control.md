---
title: Chapter 13 - Flight Control
aliases:
  - Apollo Flight Control
  - Digital Autopilot Overview
tags:
  - apollo
  - agc
  - flight-control
  - dap
  - autopilot
type: chapter-index
chapter: 13
section: 13 - Flight Control
systems:
  - AGC
  - PGNCS
  - Apollo-CM
  - Apollo-LM
status: verified
order: 1
prev: "[[Orbital Targeting and Lambert Conic Guidance]]"
next: "[[Digital Autopilot Architecture Overview]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-AGC-006
  - REF-GNC-002
  - REF-NASA-002
---

# Chapter 13: Flight Control and the Digital Autopilot

**Navigation:** [[Table of Contents]] | Prev: [[Orbital Targeting and Lambert Conic Guidance]] | Next: [[Digital Autopilot Architecture Overview]]
**Related:** [[Digital Autopilot]] | [[Chapter 12 - Navigation and Guidance]] | [[T1 through T6 Timers and Counter Increments]] | [[Chapter 14 - Landing on the Moon]]
**Sources & Docs:** [[REF-GNC-002]] | [[REF-AGC-006]] | [[REF-AGC-002]] | [DAPIDLER_PROGRAM.agc](../../reference/source/agc/Luminary099/DAPIDLER_PROGRAM.agc) | [TJET_LAW.agc](../../reference/source/agc/Luminary099/TJET_LAW.agc) | [Comanche055 TVCDAPS.agc](../../reference/source/agc/Comanche055/TVCDAPS.agc)

---

## Closing the Loop Around a Live Spacecraft

Navigation (`Chapter 12`) tells the AGC where the spacecraft is and what attitude or velocity change it needs. **Flight Control**—implemented by the **Digital Autopilot (`DAP`)**—closes the physical feedback loop around thrusters, engine gimbals, and flexible spacecraft structures ([[REF-GNC-002]], [[REF-AGC-006]]).

Why was Apollo's `DAP` a milestone in aerospace control theory? Before Apollo, spacecraft autopilots were almost universally **analog feedback circuits**—hardwired networks of op-amps, rate gyros, and comparators soldered to fixed gain resistors. Apollo replaced analog autopilot electronics with **real-time sampled-data software** executing directly inside the AGC on `T5RUPT` and `T6RUPT`, capable of adapting dynamically to changing vehicle mass (as propellant burned or when LM + CSM docked!), failed RCS thruster pairs (`RCS_FAILURE_MONITOR.agc`), crew deadband preferences, and flexible structural bending modes!

```mermaid
flowchart TD
    Guid["Guidance Commands (CDUXD/Y/Z, DELCDUX/Y/Z, RHC/THC CH31)"] -->|"Target Attitude & Rate"| T5["T5RUPT Cyclic DAP (100 ms LM / 20-40 ms CM)"]
    IMU["IMU CDU Angles + Prior Jet Impulse (RATELOOP)"] -->|"State Estimator"| T5
    T5 -->|"Attitude Error E, Rate EDOT"| Mode{"Control Mode"}
    Mode -->|"Coast / RCS Hold"| RCS["TJETLAW Phase-Plane + Jet Select -> TIME6 / CHAN5,6"]
    Mode -->|"LM Descent Burn"| GTS["TRIM_GIMBAL_CONTROL (Q/R Bell) + P-Axis RCS"]
    Mode -->|"CM SPS Burn"| TVC["Comanche055 TVCDAPS (6th-Order Bending Filter -> TVCPITCH/YAW)"]
    RCS -->|"T6RUPT Cutoff (0.625 ms)"| Plant["Spacecraft Rigid + Flexible Body Dynamics"]
    GTS -->|"CHAN12 Bits 9-12"| Plant
    TVC -->|"Optics DAC Error Counters"| Plant
    Plant -->|"Measured CDU Rotation"| IMU
```

## Reading Order in This Chapter

1. **[[Digital Autopilot Architecture Overview]]** — Why the LM and CM Digital Autopilots run inside `T5RUPT` (`100 ms` `PAXIS`/`Q,R` in `Luminary099`; `20–40 ms` `TVCDAPS` and `100 ms` `RCSATT` in `Comanche055`), `DAPIDLER` startup/restart handoff, `1/ACCS` mass/torque precomputation, and `KALMAN_FILTER.agc` rate estimation.
2. **[[RCS Phase-Plane Attitude and Jet Selection]]** — Deriving the parabolic switching curves in the $(e, \dot{e})$ phase plane (`TJET_LAW.agc` Zones 1–5, `DRIFT` vs. `POWERED`, `50 ms`/`150 ms`/`250 ms` firing laws), `U`/`V` rotated pilot axes, `TIME6` sub-millisecond firing via `T6RUPT`, and live reconfiguration under jet failure (`RCS_FAILURE_MONITOR.agc`).
3. **[[DPS and SPS Thrust Vector Control Loops]]** — Comparing the LM's bang-bang slow electric Descent Engine trim gimbal (`TRIM_GIMBAL_CONTROL_SYSTEM.agc`, `CHAN12` bits `9–12`) plus `THROTTLE_CONTROL_ROUTINES.agc` against the CM's continuous hydraulic Service Propulsion System gimbal (`Comanche055/TVCDAPS.agc`) and CG-offset tracking.
4. **[[Control Loop Stability Sample Rates and Bending Modes]]** — Sample-rate selection (`10 Hz` vs. `25 Hz` vs. `50 Hz`), computational delay, `CDU` quantization noise (`RLIMTEST`), propellant slosh and CSM/LM docked structural bending modes (`6th`-order digital filter in `TVCDAPS.agc`), and how the AGC avoided destabilizing a flexible rocket stack.

---
**Navigation:** [[Table of Contents]] | [[Chapter 12 - Navigation and Guidance]] | Prev: [[Orbital Targeting and Lambert Conic Guidance]] | Next: [[Digital Autopilot Architecture Overview]]
