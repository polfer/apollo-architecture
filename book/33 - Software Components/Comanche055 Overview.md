---
title: Comanche055 Overview
aliases:
  - Comanche 055
  - Colossus 2A
tags:
  - apollo
  - apollo-11
  - comanche055
  - colossus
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
  - Apollo-CM
status: verified
---

# Comanche 055 Overview (`Colossus 2A`)

**Navigation:** [[Software Map of Content]] | [[Missions Map of Content]] | [[Bibliography Index]]

## Identity & Provenance

- **Program Name**: `Comanche 055` (`Colossus 2A`, NASA Assembly `2021113-051`, assembled `10:28 APR. 1, 1969`).
- **Vehicle & Mission**: [[Apollo Command and Service Module]] *Columbia* (`CSM-107`) on [[Apollo 11]] ([[REF-AGC-001]]).
- **MIT Leadership Sign-Off**: Submitted March 28, 1969 by [[Margaret Hamilton|M. H. Hamilton]] (`Colossus Programming Leader`), approved by D. J. Lickly, F. H. Martin, N. E. Sears, [[Richard Battin|R. H. Battin]], [[David Hoag|D. G. Hoag]], and R. R. Ragan ([CONTRACT_AND_APPROVALS.agc](../../reference/source/agc/Comanche055/CONTRACT_AND_APPROVALS.agc)) ([[REF-AGC-001]]).
- **Source & Verification**: Preserved across `85` `.agc` files (`MAIN.agc` + `84` modules) in [Comanche055](../../reference/source/agc/Comanche055/MAIN.agc) and bit-exact rope-verified [virtualagc-Comanche055](../../reference/source/agc/virtualagc-Comanche055/MAIN.agc) ([[REF-AGC-001]]).

## Architectural Modules & CM-Specific Capabilities

While sharing the core RTOS (`EXECUTIVE.agc`, `WAITLIST.agc`, `INTERPRETER.agc`, `PINBALL_GAME_BUTTONS_AND_LIGHTS.agc`, `ALARM_AND_ABORT.agc`, `PHASE_TABLE_MAINTENANCE.agc`) with `Luminary099`, `Comanche055` implements Command Module–specific guidance and control:
- **Optical Cislunar Navigation (`SXTMARK.agc`, `P23`, `P51`–`P54`)**: Star-horizon sextant sightings and lunar landmark tracking (`P22`).
- **CM Rescue & Rendezvous (`P20`, `P30`–`P39`, `P72`–`P76`)**: Mirror-image rendezvous targeting allowing *Columbia* to rescue *Eagle* if needed.
- **SPS & Entry Autopilots (`TVCDAPS.agc`, `RCS-CSM_DIGITAL_AUTOPILOT.agc`, `CM_ENTRY_DIGITAL_AUTOPILOT.agc`)**: Gimbaled `20,500 lbf` SPS thrust-vector control, bending-mode filtering, and `P61`–`P67` aerodynamic reentry roll-lift guidance (`REENTRY_CONTROL.agc`) ([[REF-AGC-001]]).

## Key Connections

- **Sibling LM Software:** [[Luminary099 Overview]]
- **Subsystems:** [[Executive]], [[Waitlist]], [[AGC Mathematical Interpreter]], [[Digital Autopilot]], [[PINBALL DSKY Monitor]]
- **Crew & Mission:** [[Apollo 11 Crew - Armstrong Aldrin Collins]], [[Apollo 11]], [[Margaret Hamilton]]
