---
title: Abort Sensor Assembly
aliases:
  - ASA
  - TRW ASA
tags:
  - apollo
  - ags
  - asa
  - hardware
  - sensors
  - strapped-down
type: hardware
chapter: null
section: 32 - Hardware Components
systems:
  - AGS
  - Apollo-LM
status: verified
---

# Abort Sensor Assembly (ASA)

**Navigation:** [[Hardware Map of Content]] | [[Missions Map of Content]] | [[Bibliography Index]]

## Strapped-Down (`Gimballess`) Inertial Design

Built by Hamilton Standard for TRW's Lunar Module **Abort Guidance System (`AGS`)**, the **Abort Sensor Assembly (`ASA`)** eliminated the mechanical complexity, mass, warm-up time, and gimbal-lock vulnerability of the PGNCS [[IMU and CDU|3-gimbal IMU]] by bolting its sensors **directly to the LM airframe** (`strapped-down` configuration) ([[REF-NASA-003]], [[REF-NASA-002]]):

- **Inertial Sensors**: Three pulse-rebalanced orthogonal rate-integrating gyroscopes (`φ`, `θ`, `ψ` body axes) and three pulse-rebalanced accelerometers (`X`, `Y`, `Z` body axes), thermally stabilized by a simpler proportional heater control system requiring roughly **4.5x less power** than the PGNCS IMU during standby/coast ([[REF-NASA-003]]).
- **Digital Pulse Output to `AEA`**: Instead of analog synchros and separate `CDU` cabinets, the ASA emitted quantized incremental angle (`Δθ`) and velocity (`ΔV`) pulses accumulated in hardware input counters read directly by the [[MARCO 4418 AEA]] via `INP 6001`–`6004` (`Ex`, `Ey`, `Ez`, etc.) every `20 ms` cycle (verified in [aea_engine.c](../../reference/source/virtualagc/yaAGS/aea_engine.c) lines 359–367 and 447–473) ([[REF-AGC-003]], [[REF-NASA-003]]).

## Software Compensation & Apollo 13 Value

Because the ASA rotated physically with the spacecraft, the [[AGS Flight Program 6 and 8|AEA software]] had to integrate a high-rate **`3×3` direction-cosine matrix** (`50 Hz`) in software to transform body-axis `ΔV` measurements into an inertial frame—exchanging mechanical gimbal complexity for deterministic software matrix propagation ([[REF-NASA-003]]). During [[Apollo 13]], this low-power strapped-down design allowed *Aquarius* to shut down the PGNCS IMU while keeping attitude and velocity sensing alive via the AGS ([[REF-NASA-004]]).

## Key Connections

- **AGS Suite:** [[MARCO 4418 AEA]], [[DEDA Hardware]], [[AGS Flight Program 6 and 8]]
- **Comparison & Events:** [[IMU and CDU]], [[AGC-AGS Comparative Specification Table]], [[Apollo 13 Abort Guidance Burn]]
