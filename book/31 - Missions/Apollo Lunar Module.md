---
title: Apollo Lunar Module
aliases:
  - LM
  - LEM
  - Lunar Module
tags:
  - apollo
  - spacecraft
  - apollo-lm
  - agc
  - ags
  - pgncs
type: spacecraft
chapter: null
section: 31 - Missions
systems:
  - AGC
  - AGS
  - DSKY
  - DEDA
  - IMU
  - PGNCS
  - Apollo-LM
status: verified
---

# Apollo Lunar Module (LM)

**Navigation:** [[Missions Map of Content]] | [[Hardware Map of Content]] | [[Bibliography Index]]

![[NASA-LM-Block-II-PGNCS-Diagram.png|650]]

**Figure 31.4:** Lunar Module Block II PGNCS block diagram showing the LGC, IMU, Coupling Data Units (CDUs), Rendezvous/Landing Radars, DSKY, and engine/RCS interfaces. *Provenance:* NASA/MIT public-domain engineering drawing, see [[REF-IMG-010]].

## Spacecraft & Heterogeneous Dual-Computer Architecture

Built by Grumman Aircraft Engineering Corporation, the **Apollo Lunar Module (LM)** was the first true crewed spacecraft designed to operate exclusively in vacuum and lunar gravity. Because lunar descent, ascent, and rendezvous allowed zero time for ground-computed recovery from a catastrophic computer failure, the LM carried **two completely independent digital guidance systems** ([[REF-NASA-002]], [[REF-NASA-003]]):

1. **Primary Guidance, Navigation, and Control System (`PGNCS`)**:
   - **Lunar Module Guidance Computer (`LGC`)**: Block II [[Block II AGC Chassis|AGC]] running `Luminary` software ([[Luminary099 Overview|Luminary 099]] on Apollo 11), interfaced to a single cabin [[DSKY Hardware|DSKY]] ([[REF-AGC-002]]).
   - **Sensors**: 3-gimbal [[IMU and CDU]], Alignment Optical Telescope (`AOT`), [[Rendezvous and Landing Radar|Rendezvous Radar (`RR`)]] (`CDUT`/`CDUS` + `RNRAD`), and [[Rendezvous and Landing Radar|Landing Radar (`LR`)]] (4-beam Doppler/range velocity & altitude) ([[REF-AGC-002]], [[REF-NASA-001]]).
   - **Actuation**: Deep-throttling Descent Propulsion System (`DPS`, `10%`–`60%` and full throttle), Ascent Propulsion System (`APS`), and 16 RCS thrusters (`CH5`/`CH6`) via the LM [[Digital Autopilot]] (`P-AXIS` and `Q,R-AXIS`) ([[REF-AGC-002]]).
2. **Abort Guidance System (`AGS`)**:
   - Built by TRW Systems Group as a physically and algorithmically independent backup: [[MARCO 4418 AEA]] (`18-bit` 2's complement, `4K` core), strapped-down [[Abort Sensor Assembly|ASA]], and [[DEDA Hardware|DEDA]] keypad, running [[AGS Flight Program 6 and 8|FP6/FP8]] ([[REF-NASA-003]], [[REF-AGC-004]]).

![[Apollo-11-LM5-Main-Panel-DEDA-AS11-36-5389.jpg|650]]

**Figure 31.5:** Lunar Module *Eagle* (`LM-5`) main cockpit panel showing the PGNCS DSKY (bottom center) and AGS DEDA (lower right). *Provenance:* NASA public-domain photograph (`AS11-36-5389`), see [[REF-IMG-015]].

## Key Connections

- **Missions & Events:** [[Apollo 10]], [[Apollo 11]], [[Apollo 13]], [[Apollo 11 Powered Descent]], [[Apollo 13 Abort Guidance Burn]]
- **Hardware & Software:** [[Luminary099 Overview]], [[AGS Flight Program 6 and 8]], [[Rendezvous and Landing Radar]], [[AGC-AGS Comparative Specification Table]]
