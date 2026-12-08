---
title: Luminary099 Overview
aliases:
  - Luminary 099
  - Luminary 1A
tags:
  - apollo
  - apollo-11
  - luminary099
  - agc
  - software
type: software-component
chapter: null
section: 33 - Software Components
systems:
  - AGC
  - DSKY
  - IMU
  - PGNCS
  - Apollo-LM
status: verified
---

# Luminary 099 Overview (`Luminary 1A`)

**Navigation:** [[Software Map of Content]] | [[Missions Map of Content]] | [[Bibliography Index]]

## Identity & Provenance

- **Program Name**: `Luminary 099` (`Luminary 1A`, NASA Assembly `2021112-061`, `16:27 JULY 14, 1969` listing date / `R-567` GSOP).
- **Vehicle & Mission**: [[Apollo Lunar Module]] *Eagle* (`LM-5`) on [[Apollo 11]] ([[REF-AGC-002]], [[REF-AGC-005]]).
- **Source & Verification**: Preserved across `90` `.agc` files (`MAIN.agc` + `89` modules, `1,743` listing pages) in [Luminary099](../../reference/source/agc/Luminary099/MAIN.agc) and bit-exact rope-verified [virtualagc-Luminary099](../../reference/source/agc/virtualagc-Luminary099/MAIN.agc) ([[REF-AGC-002]]).

## Architectural Modules & LM-Specific Capabilities

Packed tightly into the Block II LGC's `36,864` words of [[Core Rope Fixed Memory]] and `2,048` words of [[Erasable Core Memory]], `Luminary099` integrated:
- **RTOS & Fault Tolerance**: [[Executive]], [[Waitlist]], [[AGC Mathematical Interpreter]], [[Restart Protection and PHASE Tables]], [[BAILOUT and Alarm Codes]], and [[PINBALL DSKY Monitor]].
- **Lunar Descent (`THE_LUNAR_LANDING.agc`, `LUNAR_LANDING_GUIDANCE_EQUATIONS.agc`, `SERVICER.agc`)**: `P63` braking, `P64` approach/LPD, `P65` auto terminal, `P66` semiautomatic ROD, Landing Radar `R12` updates, and `BURN_BABY_BURN` master ignition ([[REF-AGC-002]]).
- **Lunar Ascent & Abort (`P12.agc`, `ASCENT_GUIDANCE.agc`, `P70-P71.agc`)**: Ascent Propulsion System (`APS`) guidance from lunar surface (`P12`) and Descent/Ascent aborts (`P70`/`P71`).
- **Rendezvous & AGS Initialization (`P20-P25.agc`, `P32-P35_P72-P75.agc`, `AGS_INITIALIZATION.agc`)**: Rendezvous Radar `CDU` tracking, `W`-matrix Kalman updates, Lambert targeting, and `V47`/`R47` digital initialization of TRW's AGS ([[REF-AGC-002]]).
- **LM Digital Autopilot (`P-AXIS_RCS_AUTOPILOT.agc`, `Q_R-AXIS_RCS_AUTOPILOT.agc`, `TRIM_GIMBAL_CNTROL_SYSTEM.agc`, `T6-RUPT_PROGRAMS.agc`)**: Phase-plane RCS jet selection, `TIME6` pulse timing, and DPS trim-gimbal steering ([[REF-AGC-002]]).

## Key Connections

- **Sibling CM Software:** [[Comanche055 Overview]]
- **Missions & Events:** [[Apollo 11]], [[Apollo 11 Powered Descent]], [[Apollo 11 1201 and 1202 Alarms]]
- **People:** [[Don Eyles]], [[Allan Klumpp]], [[Hugh Blair-Smith]], [[Hal Laning]], [[Richard Battin]], [[Ramon Alonso]]
