---
title: Software Map of Content
aliases:
  - Software MOC
  - Flight Software MOC
tags:
  - apollo
  - software
  - agc
  - ags
  - moc
  - knowledge-graph
type: moc
chapter: null
section: 33 - Software Components
systems:
  - AGC
  - AGS
  - DSKY
  - PGNCS
  - Apollo-CM
  - Apollo-LM
status: verified
---

# Software Map of Content

This domain documents the operating system primitives, virtual machine, fault-tolerance mechanisms, mission programs, and mathematical guidance/navigation algorithms of Apollo's onboard computers (see [[REF-AGC-001]], [[REF-AGC-002]], [[REF-AGC-004]], and [[Bibliography Index]]).

## Real-Time Operating System & Virtual Machine (`AGC`)

- [[Executive]] — Priority-driven cooperative job scheduler (`NOVAC`, `FINDVAC`, `CHANG1`, `CHANG2`, `ENDOFJOB`), managing `7` queued [[Core Set|Core Sets]] and `5` [[VAC Area|VAC Areas]].
- [[Waitlist]] — Interrupt-driven (`T3RUPT`, `10 ms` tick) delta-queue timer scheduler (`WAITLIST`, `TASKOVER`, `LONGCALL`).
- [[AGC Mathematical Interpreter]] — Stack-based bytecode VM executing double/triple-precision scalar, 3D vector, and matrix instructions (`DP`, `TP`, `VLOAD`, `MXV`, `VAD`).
- [[Restart Protection and PHASE Tables]] — `PHASE1`–`PHASE6` checkpoint tables, `PHASCHNG`, `GOPROG`, and non-volatile erasable recovery after hardware or software restarts.
- [[BAILOUT and Alarm Codes]] — `ALARM`, `VARALARM`, `PRIOLARM`, `BAILOUT`, `POODOO`, `WHIMPER`, and `FAILREG` diagnostic queuing.
- [[PINBALL DSKY Monitor]] — `PINBALL_GAME_BUTTONS_AND_LIGHTS` interactive operator shell processing `KEYRUPT1` keycodes, Verbs, Nouns, and `DSPTAB` display relays.

## Mission Flight Software & Subsystems

- [[Digital Autopilot]] — Closed-loop RCS phase-plane attitude/rate control (`DAPIDLER`, `P-AXIS`, `Q,R-AXIS`, `TJET_LAW`, `TIME6`) and DPS/SPS Thrust Vector Control (`TVCDAPS`).
- [[Powered Descent Guidance P63-P66]] — Lunar Module descent programs `P63` (braking), `P64` (approach/LPD), `P65` (auto terminal), and `P66` (semiautomatic ROD).
- [[Rendezvous Navigation P20]] — `P20`–`P25` rendezvous radar tracking (`R21`–`R25`) and state-vector maintenance.
- [[Comanche055 Overview]] — Apollo 11 Command Module flight software (`Colossus 2A`, Assembly `2021113-051`).
- [[Luminary099 Overview]] — Apollo 11 Lunar Module flight software (`Luminary 1A`, Assembly `2021112-061`).
- [[AGS Flight Program 6 and 8]] — TRW `MARCO 4418` `50 Hz` cyclic software (`FP6` on Apollo 11, `FP8` on Apollo 13+), including archival provenance details.

## Navigation & Guidance Algorithms (`type: algorithm`)

- [[Battin Recursive Kalman Filter]] — Sequential square-root factor ($W$-matrix) measurement incorporation (`INCORP1`, `MEASUREMENT_INCORPORATION.agc`).
- [[Powered Descent Guidance Algorithm]] — Quartic/quadratic polynomial thrust-acceleration law and `ROOTPSRS` time-to-go solver (`LUNAR_LANDING_GUIDANCE_EQUATIONS.agc`).
- [[Lambert Orbital Targeting]] — Universal-variable boundary-value orbital transfer solver (`GENERAL_LAMBERT_AIMPOINT_GUIDANCE.agc`).
- [[Rendezvous Conic Targeting]] — Keplerian `CONIC_SUBROUTINES` and `CSI`/`CDH`/`TPI` coelliptic rendezvous maneuvers (`P32`–`P35`, `P72`–`P75`).

---
**Book Chapters & Code:** [[Chapter 07 - Software Architecture]] | [[Chapter 08 - Operating System]] | [[Chapter 09 - Concurrency and Interrupts]] | [[Chapter 10 - Fault Tolerance]] | [[Chapter 13 - Flight Control]] | [[Annotated Source Code Index]] | [[Modern Code Examples Index]]
**Related:** [[People Map of Content]] | [[Hardware Map of Content]] | [[AGC Instruction Set Reference]] | [[Apollo Computing Glossary]]
