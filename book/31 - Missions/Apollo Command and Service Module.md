---
title: Apollo Command and Service Module
aliases:
  - CSM
  - Command and Service Module
  - Command Module
tags:
  - apollo
  - spacecraft
  - apollo-cm
  - agc
  - pgncs
type: spacecraft
chapter: null
section: 31 - Missions
systems:
  - AGC
  - DSKY
  - IMU
  - PGNCS
  - Apollo-CM
status: verified
---

# Apollo Command and Service Module (CSM)

**Navigation:** [[Missions Map of Content]] | [[Hardware Map of Content]] | [[Bibliography Index]]

![[NASA-CM-Block-II-PGNCS-Diagram.png|650]]

**Figure 31.3:** Block II Command Module Primary Guidance, Navigation, and Control System (PGNCS) interface block diagram. *Provenance:* NASA/MIT public-domain engineering drawing, see [[REF-IMG-009]].

## Spacecraft & Computing Role

Built by North American Aviation (later North American Rockwell), the **Apollo Command and Service Module (CSM)** served as the crew's deep-space transport, lunar-orbit mothership, and Earth atmospheric reentry vehicle ([[REF-NASA-001]], [[REF-NASA-002]]).

## Block II Computing Architecture

- **Command Module Computer (`CMC`)**: A Block II [[Block II AGC Chassis|AGC]] mounted in the Lower Equipment Bay (`LEB`), running `Colossus` flight software ([[Comanche055 Overview|Comanche 055]] on Apollo 11) ([[REF-AGC-001]]).
- **Dual DSKY Interfaces**: Unlike the LM's single cockpit DSKY, the CSM carried **two** [[DSKY Hardware|DSKY]] units wired in parallel—one on the Main Display Console (`MDC`) for the Commander/Crew and one in the Lower Equipment Bay (`LEB`) beside the optical navigation station ([[REF-DOC-002]], [[REF-DOC-008]]).
- **Optical Sextant (`SXT`) & Scanning Telescope (`SCT`)**: Unique to the CM, precision optical instruments fed star and Earth/lunar-horizon mark angles directly into the CMC via `SXTMARK` interrupts and `OPTX`/`OPTY` CDU counters (`P22`, `P23`, `P52`) for autonomous cislunar navigation ([[REF-AGC-001]]).
- **Propulsion & Control (`SPS` & `RCS`)**: The CMC commanded the `20,500 lbf` Service Propulsion System (`SPS`) engine gimbal actuators via its Thrust Vector Control (`TVC`) [[Digital Autopilot]] (`TVCDAPS`) and fired Service Module / Command Module RCS thrusters (`P40`, `P61`–`P67` reentry lift-vector roll control) ([[REF-AGC-001]], [[REF-AGC-006]]).
- **No AGS Backup**: The CSM lacked a second digital computer; backup guidance relied on the Stabilization and Control System (`SCS`) analog attitude display/control electronics and ground-computed abort tables ([[REF-NASA-002]]).

## Key Connections

- **Missions:** [[Apollo 8]], [[Apollo 10]], [[Apollo 11]], [[Apollo 13]], [[Apollo 15-17 J-Missions]]
- **Software & Hardware:** [[Comanche055 Overview]], [[Block II AGC Chassis]], [[DSKY Hardware]], [[IMU and CDU]]
