---
title: Rendezvous and Landing Radar
aliases:
  - Rendezvous Radar
  - Landing Radar
  - RR and LR
tags:
  - apollo
  - radar
  - hardware
  - pgncs
  - apollo-lm
type: hardware
chapter: null
section: 32 - Hardware Components
systems:
  - AGC
  - PGNCS
  - Apollo-LM
status: verified
---

# Rendezvous and Landing Radar

**Navigation:** [[Hardware Map of Content]] | [[Missions Map of Content]] | [[Bibliography Index]]

## Lunar Module Radar Suite

The [[Apollo Lunar Module]] carried two specialized radar sensors integrated directly with the LGC (`Luminary 099`) via `Channel 12`, `Channel 13`, `Channel 33`, counter `RNRAD` (`0046₈`), and `RADARUPT` ([[REF-AGC-002]], [[REF-NASA-001]]):

### 1. Rendezvous Radar (`RR`) — RCA

- **Mission Role**: Tracked the [[Apollo Command and Service Module]] transponder across distances up to `~400 nmi`, supplying line-of-sight shaft/trunnion gimbal angles (`CDUS`, `CDUT`), range, and range-rate to [[Rendezvous Navigation P20]] and the [[Battin Recursive Kalman Filter]] (`P20` / `R22`) ([[REF-AGC-002]]).
- **LGC Interface**: Operated via `Channel 12` (bits `1`, `2`, `14`: zero RR CDU, enable RR error counter, auto-track lock-on) and `Channel 13` (bits `1`–`4`: `RADAR A/B/C` parameter selection and `RADAR ACTIVITY` trigger), shifting serial range/velocity pulses into `RNRAD` (`0046₈`) and firing `RADARUPT` ([[REF-AGC-002]], [[REF-AGC-003]]).
- **Apollo 11 `SLEW` Mode Cycle Stealing**: During Apollo 11 powered descent, the RR mode switch remained in `SLEW`, and an `800 Hz` power-supply phase mismatch between the RR and LGC/IMU caused `CDUT`/`CDUS` to inject continuous spurious `PCDU`/`MCDU` counter-increment cycles (`~15%` CPU overhead), directly triggering the [[Apollo 11 1201 and 1202 Alarms]] ([[REF-NASA-001]]).

### 2. Landing Radar (`LR`) — Ryan Aeronautical

- **Mission Role**: Four-beam continuous-wave Doppler/FM radar mounted beneath the LM descent stage, measuring slant-range altitude and 3-axis velocity (`Vx`, `Vy`, `Vz`) relative to the lunar surface during `P63`–`P66` ([[REF-NASA-001]], [[REF-DOC-008]]).
- **Two Antenna Positions**: Position `1` (tilted for braking attitude, `CH33` bit `6`) and Position `2` (commanded straight down via `CH12` bit `13` for approach/landing, `CH33` bit `7`), with `R12` in `SERVICER.agc` gating updates via `V57`/`V58` and `CH33` bits `5` (`LR RANGE DATA GOOD`) and `8` (`LR VEL DATA GOOD`) ([[REF-AGC-002]]).

## Key Connections

- **Events & Software:** [[Apollo 11 1201 and 1202 Alarms]], [[Apollo 11 Powered Descent]], [[Rendezvous Navigation P20]], [[Powered Descent Guidance P63-P66]]
- **Hardware & Channels:** [[IMU and CDU]], [[Coupling Data Unit]], [[AGC IO Channels Reference]]
