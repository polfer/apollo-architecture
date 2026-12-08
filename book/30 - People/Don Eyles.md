---
title: Don Eyles
aliases:
  - Donald E. Eyles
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

# Don Eyles

**Navigation:** [[People Map of Content]] | [[Software Map of Content]] | [[Bibliography Index]]

## Biographical Overview

Donald E. "Don" Eyles (born 1943) is a computer engineer and programmer who joined the MIT Instrumentation Laboratory in 1966 straight out of Boston University and authored core Lunar Module powered-flight and lunar landing software in `Luminary 099` and subsequent Luminary releases ([[REF-DOC-008]], [[REF-AGC-002]]).

## Documented Contributions to Apollo Computing

1. **Master Ignition Routine (`BURN_BABY_BURN`)**: With Peter Adler, Eyles conceived and implemented [BURN_BABY_BURN--MASTER_IGNITION_ROUTINE.agc](../../reference/source/agc/Luminary099/BURN_BABY_BURN--MASTER_IGNITION_ROUTINE.agc) (line 64: `THE MASTER IGNITION ROUTINE WAS CONCEIVED AND EXECUTED, AND (NOTA BENE) IS MAINTAINED BY ADLER AND EYLES`), orchestrating engine ullage, ignition timing, and trim-gimbal startup across `P40` and `P63` ([[REF-AGC-002]]).
2. **Lunar Landing Programs (`P63`–`P66`)**: Eyles wrote [THE_LUNAR_LANDING.agc](../../reference/source/agc/Luminary099/THE_LUNAR_LANDING.agc) and portions of [SERVICE_ROUTINES.agc](../../reference/source/agc/Luminary099/SERVICE_ROUTINES.agc) (line 171: `WRITTEN BY D. EYLES`), translating [[Allan Klumpp]]'s descent guidance equations into real-time fixed-point AGC code governing braking (`P63`), approach (`P64`), and terminal/manual descent (`P65`/`P66`) ([[REF-AGC-002]], [[REF-DOC-008]]).
3. **Apollo 14 Abort-Switch Bypass Patch**: On February 5, 1971, when a loose solder ball inside LM-8 *Antares*'s abort pushbutton intermittently threatened to trigger an unwanted abort (`P70`) during descent, Eyles rapidly devised a live DSKY erasable-memory patch (modifying `FLAGWRD7`/inhibiting the abort-switch branch in `P63`–`P66` without disabling `P70`/`P71` via DSKY) that NASA Flight Control uplinked to Alan Shepard and Edgar Mitchell before PDI ([[REF-DOC-008]]).
4. **Memoir**: Eyles documented these engineering experiences in *Sunburst and Luminary: An Apollo Memoir* (2018).

## Key Connections

- **Software & Algorithms:** [[Powered Descent Guidance P63-P66]], [[Powered Descent Guidance Algorithm]], [[Luminary099 Overview]]
- **Colleagues:** [[Allan Klumpp]], [[Margaret Hamilton]], [[Hugh Blair-Smith]]
- **Missions & Events:** [[Apollo 11]], [[Apollo 11 Powered Descent]]
