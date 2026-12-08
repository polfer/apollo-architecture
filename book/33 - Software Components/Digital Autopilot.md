---
title: Digital Autopilot
aliases:
  - DAP
  - LM DAP
  - CM DAP
  - TVC DAP
tags:
  - apollo
  - agc
  - flight-control
  - dap
  - rcs
  - tvc
type: software-component
chapter: null
section: 33 - Software Components
systems:
  - AGC
  - IMU
  - PGNCS
  - Apollo-CM
  - Apollo-LM
status: verified
---

# Digital Autopilot (DAP)

**Navigation:** [[Software Map of Content]] | [[People Map of Content]] | [[Bibliography Index]]

## Purpose & Native-Code Performance Discipline

The **Digital Autopilot (`DAP`)** closed the high-rate spacecraft attitude, rate-damping, and thrust-vector control loops (`100 ms` major cycle / `12.5 ms`–`14 ms` minimum RCS jet impulse). Because the [[AGC Mathematical Interpreter]] was far too slow for `10 Hz`–`80 Hz` control execution, the entire DAP was implemented in **hand-optimized native Block II AGC assembly** ([[REF-AGC-002]], [[REF-AGC-006]]).

## Lunar Module DAP (`Luminary099`)

Organized across `DAPIDLER_PROGRAM.agc`, `P-AXIS_RCS_AUTOPILOT.agc`, `Q_R-AXIS_RCS_AUTOPILOT.agc`, `TJET_LAW.agc`, `KALMAN_FILTER.agc` (DAP rate estimator), `TRIM_GIMBAL_CNTROL_SYSTEM.agc`, and `T6-RUPT_PROGRAMS.agc` ([[REF-AGC-002]]):
- **`T5RUPT` (`100 ms` Loop)**: `TIME5` (`0030₈`) triggers `T5RUPT` every `100 ms` (`10` times/sec). If the previous DAP cycle has not finished when the next `T5RUPT` fires, the DAP raises `BAILOUT` **`02000`** (`DAP STILL IN PROGRESS`) ([[REF-AGC-002]]).
- **`P`, `Q`, `R` Phase-Plane & `TJET` Law**: Controls the `16` Reaction Control System (`RCS`) thrusters (`Channel 5` & `Channel 6`) using a parabolic switching-curve **phase-plane** (`attitude error` vs. `angular rate`) with selectable narrow (`±0.3°`) or wide (`±5°`) deadbands to minimize propellant waste (`R03`/`V48` mass & configuration data) ([[REF-AGC-002]]).
- **`TIME6` (`T6RUPT`) Precision Jet Firing**: To fire thrusters for durations finer than `100 ms` (down to `14 ms` minimum impulse), the DAP loads `TIME6` (`0031₈`, `1/1600 s = 0.625 ms` resolution) and enables `Channel 13` bit `15`; `T6RUPT` shuts off the jets when `TIME6` reaches zero (`ZOUT`) ([[REF-AGC-002]], [[REF-AGC-003]]).
- **DPS Trim Gimbal Control**: During powered descent/burns, `TRIM_GIMBAL_CNTROL_SYSTEM.agc` commands `+`/`-` Pitch and Roll Descent Engine gimbal actuators via `Channel 12` bits `9`–`12` to track the center-of-gravity offset ([[REF-AGC-002]]).

## Command Module DAP (`Comanche055` / `Colossus 3`)

Documented in [MIT_Colossus3_GSOP_Sec3_Digital_Autopilots_19720025985.pdf](../../reference/documents/MIT_Colossus3_GSOP_Sec3_Digital_Autopilots_19720025985.pdf) and `Comanche055` (`RCS-CSM_DIGITAL_AUTOPILOT.agc`, `TVCDAPS.agc`, `CM_ENTRY_DIGITAL_AUTOPILOT.agc`):
- **`RCS-CSM` DAP**: `100 ms` phase-plane coasting attitude/maneuver autopilot.
- **`TVC` (`Service Propulsion System`) DAP**: Gimbal actuator digital filter compensating for structural propellant-slosh and Saturn/CSM-LM docked bending modes during SPS burns (`TVCDAPS.agc`) ([[REF-AGC-001]], [[REF-AGC-006]]).
- **Entry DAP**: Bank-angle roll modulation of CM aerodynamic lift vector during `P61`–`P67` Earth reentry ([[REF-AGC-001]]).

## Key Connections

- **Algorithms & Programs:** [[Powered Descent Guidance P63-P66]], [[Powered Descent Guidance Algorithm]], [[Allan Klumpp]]
- **Hardware & Channels:** [[IMU and CDU]], [[AGC Central Registers]], [[AGC IO Channels Reference]]
