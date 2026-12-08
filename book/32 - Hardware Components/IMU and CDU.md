---
title: IMU and CDU
aliases:
  - Inertial Measurement Unit
  - Coupling Data Unit
  - IMU
  - CDU
tags:
  - apollo
  - imu
  - cdu
  - pgncs
  - hardware
  - sensors
type: hardware
chapter: null
section: 32 - Hardware Components
systems:
  - IMU
  - PGNCS
  - AGC
  - Apollo-CM
  - Apollo-LM
status: verified
---

# IMU and CDU (Inertial Measurement Unit & Coupling Data Units)

**Navigation:** [[Hardware Map of Content]] | [[People Map of Content]] | [[Bibliography Index]]

![[NASA-LM-IMU-Gimbal-Assembly.jpg|650]]

**Figure 32.8:** Apollo Inertial Measurement Unit (IMU) three-gimbal stable platform assembly with IRIG gyroscopes and PIGA accelerometers. *Provenance:* NASA/MIT public-domain schematic, see [[REF-IMG-013]].

## Inertial Measurement Unit (`IMU`)

Developed by the MIT Instrumentation Laboratory (founded by [[Charles Stark Draper]]) and built by AC Electronics (Delco), the **Apollo IMU** maintained a physically stabilized inertial reference frame (`SM` — Stable Member) isolated from spacecraft rotation via three nested gimbals ([[REF-NASA-002]], [[REF-DOC-008]]):
- **Three Gimbal Axes**: Outer (`X`), Inner (`Y`), and Middle (`Z`) gimbals. Because a 3-gimbal platform loses a degree of freedom when the middle gimbal approaches `±90°` (`gimbal lock` at `±85°` warning limit), flight software continuously monitored gimbal angles (`R60`/`GIMBAL_LOCK_AVOIDANCE`) and crew displayed attitude on the FDAI "8-ball" ([[REF-AGC-002]]).
- **Sensors on the Stable Member**:
  - **Three `IRIG` Gyroscopes** (Inertial Reference Integrating Gyros): Detect angular drift and drive gimbal servo motors to keep the Stable Member fixed in inertial space. Fine alignment torques them via `GYROCMD` (`0047₈`) and `Channel 14` at `3,200 pps`.
  - **Three `PIGA` Accelerometers** (Pendulous Integrating Gyro Accelerometers): Measure non-gravitational acceleration (`ΔV`) along three orthogonal axes, emitting digital velocity pulses that increment/decrement AGC counters `PIPAX`, `PIPAY`, `PIPAZ` (`0037₈`–`0041₈`) via `PINC`/`MINC` ([[REF-DOC-001]], [[REF-AGC-002]]).

![[LM-Coordinate-Frames-and-IMU-Gimbals.svg|650]]

**Figure 32.9:** Relationship between Lunar Module body axes, IMU gimbal angles (`CDUX/Y/Z`), and inertial REFSMMAT reference frame. *Provenance:* Original technical diagram grounded in `Luminary099` and `E-2052`, see [[REF-IMG-021]] and [[REF-DOC-001]].

## Coupling Data Units (`CDU`)

Because the IMU gimbals, CM optics, and LM Rendezvous Radar produced analog synchro/resolver angle signals while the AGC operated purely digitally, five **Coupling Data Units (`CDU`)** acted as bidirectional analog-to-digital / digital-to-analog bridges ([[REF-NASA-002]], [[REF-DOC-001]]):
- **Read Path (Spacecraft -> AGC)**: Each `CDU` tracked gimbal/shaft angles and issued `PCDU` (`+1`) or `MCDU` (`-1`) pulses via [[Cycle Stealing|unprogrammed counter sequences]] into `CDUX/Y/Z` (`0032₈`–`0034₈`, `15`-bit 2's complement `360° / 2¹⁵ ≈ 0.011°` resolution) and `CDUT`/`CDUS` (`0035₈`–`0036₈`).
- **Write Path (AGC -> Hardware)**: For IMU coarse alignment or radar slewing, the AGC loaded `CDUXCMD`–`CDUSCMD` (`0050₈`–`0054₈`) and enabled `Channel 14` drive bits to command gimbal motion ([[REF-AGC-003]]).

## Key Connections

- **Math & Software:** [[Quaternion and REFSMMAT Rotations]], [[REFSMMAT]], [[Coupling Data Unit]], [[Digital Autopilot]]
- **Hardware & Events:** [[Rendezvous and Landing Radar]], [[Apollo 11 1201 and 1202 Alarms]]
