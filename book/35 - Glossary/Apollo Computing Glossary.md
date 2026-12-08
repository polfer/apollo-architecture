---
title: Apollo Computing Glossary
aliases:
  - Glossary
  - Apollo Terminology
tags:
  - apollo
  - glossary
  - agc
  - ags
  - terminology
type: glossary
chapter: null
section: 35 - Glossary
systems:
  - AGC
  - AGS
  - DSKY
  - DEDA
  - IMU
  - PGNCS
  - Apollo-CM
  - Apollo-LM
  - Ground
status: verified
---

# Apollo Computing Glossary

**Navigation:** [[The Architecture of Apollo]] | [[Bibliography Index]] | [[AGC Instruction Set Reference]]

Canonical definitions of Apollo hardware, operating-system, arithmetic, navigation, and mission terminology (see [[Terminology and Style Guide]], [[REF-DOC-001]], [[REF-NASA-001]], and [[REF-NASA-003]]).

## Dedicated Standalone Concept Notes

- [[Core Set]] — `12`-word static Executive job control block (`7` queued + active slot `0` = `8` total); exhaustion triggers alarm `01202`.
- [[VAC Area]] — `44`-word static Vector Accumulator work area (`5` total) required by interpretive jobs; exhaustion triggers alarm `01201`.
- [[Superbank]] — `Channel 7` (`SUPERBNK`) extension selecting fixed-memory banks `40₈`–`43₈` when `FB >= 30₈`.
- [[End-Around Carry]] — 1's complement carry wrap from bit `16` back into bit `1` (`LSB`), unifying `+0` and `-0` addition.
- [[Coupling Data Unit]] — `CDU` electromechanical/electronic resolver interface converting analog gimbal/radar angles into digital counter pulses.
- [[REFSMMAT]] — *Reference to Stable Member Matrix*: `3×3` orthogonal transformation between inertial reference frame and IMU Stable Member.
- [[Landing Point Designator]] — `LPD` cockpit window angular grid enabling visual verification and redesignation of the `P64` lunar aimpoint.
- [[Cycle Stealing]] — Unprogrammed single-MCT (`11.7 µs`) hardware counter increments (`PINC`, `MINC`, `DINC`, `PCDU`, `MCDU`) pausing CPU instruction flow without an interrupt.

## Concise Reference Definitions (`A`–`Z`)

- **AEA (Abort Electronics Assembly):** TRW's `18-bit`, 2's complement `4K`-core backup guidance computer (`MARCO 4418`) in the Lunar Module [[MARCO 4418 AEA|AGS]].
- **AGC (Apollo Guidance Computer):** MIT Instrumentation Laboratory's Block II `15-bit + odd parity` 1's complement guidance computer (`CMC` in Command Module, `LGC` in Lunar Module) ([[Block II AGC Chassis]]).
- **AGS (Abort Guidance System):** TRW's independent LM backup guidance system comprising the [[MARCO 4418 AEA|AEA]], strapped-down [[Abort Sensor Assembly|ASA]], and [[DEDA Hardware|DEDA]] ([[REF-NASA-003]]).
- **AOT (Alignment Optical Telescope):** Lunar Module periscope optical sighting instrument used for star sightings during `P51`/`P52`/`P57` IMU alignment.
- **ASA (Abort Sensor Assembly):** Strapped-down 3-gyro/3-accelerometer inertial package feeding incremental body pulses directly to the AEA ([[Abort Sensor Assembly]]).
- **BAILOUT:** Software restart alarm handler (`ALARM_AND_ABORT.agc`) triggered on recoverable resource/timing overflows (`01201`, `01202`, `01203`, `02000`) ([[BAILOUT and Alarm Codes]]).
- **BB / BBANK:** `15-bit` composite bank register mirroring `FBANK` (bits `15–11`) and `EBANK` (bits `3–1`) for fast `DTCB` (`DXCH Z`) far returns ([[AGC Central Registers]]).
- **CADR / 2CADR / ECADR / FCADR:** YUL assembler address constants encoding a `12-bit` address (`CADR`), `15-bit` full bank+offset (`CADR`/`FCADR`/`ECADR`), or `2`-word (`offset + BBCON`) far pointer (`2CADR`) ([[AGC Memory Map and Superbank Table]]).
- **CMC / LGC:** Command Module Computer (`Comanche055`) and Lunar Module Guidance Computer (`Luminary099`), identical Block II AGC hardware running vehicle-specific core ropes.
- **Core Rope:** Hand-woven non-volatile read-only magnetic transformer memory (`36,864` words) encoding `1`/`0` by routing sense wires through or around ferrite cores ([[Core Rope Fixed Memory]]).
- **DEDA (Data Entry and Display Assembly):** AGS cockpit keypad and `3`-octal-address / `5`-digit readout panel ([[DEDA Hardware]]).
- **DSKY (Display and Keyboard):** PGNCS electroluminescent Verb/Noun/Program display and `19`-key operator console ([[DSKY Hardware]], [[PINBALL DSKY Monitor]]).
- **EB / EBANK:** `3-bit` erasable bank register selecting one of `8` `256`-word erasable banks (`E0`–`E7`) in window `1400₈`–`1777₈`.
- **EXTEND:** `TC 6` (`00006₈`) prefix instruction setting the hardware `ExtraCode` flip-flop for the next instruction (`AGC Instruction - EXTEND`).
- **FB / FBANK:** `5-bit` fixed bank register selecting banks `00₈`–`37₈` (`2000₈`–`3777₈`) before [[Superbank]] extension.
- **GOJAM:** Hardware restart sequence triggered by power-on, standby transition, parity failure, or watchdog alarms (`Night Watchman`, `TC Trap`, `Rupt Lock`), resetting I/O channels and jumping to `4000₈` (`GOPROG`) ([[Restart Protection and PHASE Tables]]).
- **GSOP:** *Guidance System Operations Plan* (`R-567` for Luminary, `R-577` for Colossus), MIT/IL's formal software specification ([[REF-DOC-003]]).
- **Interpreter:** Bytecode virtual machine executing `DP`/`TP` scalar and 3D vector/matrix math (`AGC Mathematical Interpreter`).
- **MCT (Memory Cycle Time):** Fundamental `11.71875 µs` (`12` pulses at `1.024 MHz`) read-restore cycle of AGC ferrite core memory.
- **MPAC:** `7`-word Multi-Purpose Accumulator in each [[Core Set]] holding double/triple-precision scalars or 3D vectors for the Interpreter.
- **PGNCS:** Primary Guidance, Navigation, and Control System (MIT-designed IMU + optics/radar + AGC).
- **PHASE Tables:** Non-volatile checkpoint state (`PHASE1`–`PHASE6` and `-PHASE1`–`-PHASE6`) enabling millisecond restart recovery ([[Restart Protection and PHASE Tables]]).
- **PIGA:** Pendulous Integrating Gyro Accelerometer inside the IMU measuring velocity changes (`ΔV`) for `PIPAX`/`Y`/`Z` counters ([[IMU and CDU]]).
- **PINBALL:** `PINBALL GAME BUTTONS AND LIGHTS`, the AGC Verb/Noun DSKY monitor program ([[PINBALL DSKY Monitor]]).
- **POODOO:** Severe software abort (`GOPOODOO`) terminating active `PHASE` groups and idling into `P00` ([[BAILOUT and Alarm Codes]]).
- **RTCC:** Real-Time Computer Complex (ground IBM System/360 mainframes at Houston MSC).
- **RUPT:** Hardware interrupt (`T6RUPT`, `T5RUPT`, `T3RUPT`, `T4RUPT`, `KEYRUPT1`, `UPRUPT`, `DOWNRUPT`, `RADARUPT`, `HANDRUPT`).
- **YUL / yaYUL:** MIT Instrumentation Laboratory's original cross-assembler (`YUL`) and Virtual AGC's modern open-source re-implementation (`yaYUL`) ([[REF-AGC-003]]).

---
**Book Chapters & Index:** [[Chapter 04 - Memory Architecture]] | [[Chapter 06 - Arithmetic and Mathematics]] | [[Chapter 19 - Emulation and Reconstruction]] | [[Chapter 20 - Lessons for Modern Engineers]] | [[Table of Contents]]
