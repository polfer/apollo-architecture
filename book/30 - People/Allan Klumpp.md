---
title: Allan Klumpp
aliases:
  - Allan R. Klumpp
tags:
  - apollo
  - people
  - agc
  - luminary099
  - powered-descent
type: person
chapter: null
section: 30 - People
systems:
  - AGC
  - PGNCS
  - Apollo-LM
status: verified
---

# Allan Klumpp

**Navigation:** [[People Map of Content]] | [[Software Map of Content]] | [[Bibliography Index]]

## Biographical Overview

Allan R. Klumpp (1933–2016) was an aerospace guidance engineer at the MIT Instrumentation Laboratory who led the mathematical design and software specification of the Lunar Module **Powered Descent Guidance** system ([[REF-DOC-008]], [[REF-AGC-002]]).

## Documented Contributions to Apollo Computing

1. **Powered Descent Guidance Equations**: Klumpp formulated the closed-loop quartic/quadratic polynomial landing guidance law implemented in [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../reference/source/agc/Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc), including the **Time-to-Go (`TTF/8`)** root-finding solver (`ROOTPSRS`, line 1237: `DOUBLE PRECISION ROOT FINDER SUBROUTINE (BY ALLAN KLUMPP)`), landing-site redesignation (`P64`), and vertical/terminal descent (`P65`/`P66`) ([[REF-AGC-002]], [[REF-DOC-008]]).
2. **Guidance-to-Autopilot Interface (`FINDCDUW`)**: Klumpp authored key modifications to [FINDCDUW--GUIDAP_INTERFACE.agc](../../reference/source/agc/Luminary099/FINDCDUW--GUIDAP_INTERFACE.agc) (line 30: `MOD AUTHOR: KLUMPP`), converting desired thrust-acceleration vectors into IMU gimbal/body-axis steering commands for the [[Digital Autopilot]] ([[REF-AGC-002]]).
3. **Landing Point Designator (`LPD`) Collaboration**: Working with astronauts and NASA MSC engineers, Klumpp helped shape the `P64` [[Landing Point Designator]] workflow so the Lunar Module Commander could visually verify the computer's target on the lunar surface and nudge the aimpoint using hand-controller increments before switching to manual/semiautomatic control (`P66`) ([[REF-DOC-008]], [[REF-DOC-005]]).

## Key Connections

- **Algorithms & Software:** [[Powered Descent Guidance Algorithm]], [[Powered Descent Guidance P63-P66]], [[Digital Autopilot]], [[Luminary099 Overview]]
- **Colleagues:** [[Don Eyles]], [[Richard Battin]], [[Hugh Blair-Smith]]
- **Missions & Events:** [[Apollo 11]], [[Apollo 11 Powered Descent]]
