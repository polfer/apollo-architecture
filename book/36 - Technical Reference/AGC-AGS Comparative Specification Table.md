---
title: AGC-AGS Comparative Specification Table
aliases:
  - AGC vs AGS Comparison
  - AGC AGS Comparison Table
tags:
  - apollo
  - agc
  - ags
  - technical-reference
  - architecture
type: technical-reference
chapter: null
section: 36 - Technical Reference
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

# AGC vs. AGS Comparative Specification Table

**Navigation:** [[Hardware Map of Content]] | [[Software Map of Content]] | [[Bibliography Index]]

![[AGC-vs-AGS-Architecture-Comparison.svg|650]]

**Figure 36.2:** Side-by-side structural comparison of the MIT Block II AGC (`PGNCS`) and TRW `MARCO 4418` AEA (`AGS`). *Provenance:* Original technical diagram grounded in `E-2052`, `NASA 19690024052`, `yaAGC`, and `yaAGS`, see [[REF-IMG-021]] and [[REF-NASA-003]].

## Architectural Comparison (`verified`)

Verified against `E-2052` ([[REF-DOC-001]]), `NASA-ERC 19690024052` ([[REF-NASA-003]]), `yaAGC` ([[REF-AGC-003]]), and `FP6`/`FP8` ([[REF-AGC-004]]):

| Dimension | Block II AGC (`CMC` / `LGC`) | TRW `MARCO 4418` AEA (`AGS`) |
| :--- | :--- | :--- |
| **Designer / Manufacturer** | MIT Instrumentation Lab / Raytheon | TRW Systems Group (Redondo Beach) |
| **Mission Role** | Primary Guidance, Navigation & Control (`PGNCS`) | Independent Lunar Module Abort Backup (`AGS`) |
| **Logic Technology** | `~2,800` [[Dual 3-Input NOR Flatpack]]s | DTL / flatpack integrated circuits |
| **Word Format** | **`15` data bits + `1` odd parity bit** | **`18` data bits** (no hardware parity bit) |
| **Number Representation** | **Signed 1's complement** (`+0`/`-0`, [[End-Around Carry]]) | **Signed 2's complement** (single zero) |
| **Master Clock / Cycle** | `2.048 MHz` (`1.024 MHz` two-phase), `11.71875 µs` MCT | `1.024 MHz`, `10 µs` basic instruction cycle |
| **Instruction Set** | `3`-bit opcode + `EXTEND` + quarter-codes (`~33` hw + pseudo-ops) | `5`-bit even opcode (`27` assigned, `004`–`072₈`) |
| **Memory Architecture** | **Banked**: `36,864` words [[Core Rope Fixed Memory]] + `2,048` words [[Erasable Core Memory]] | **Flat `4,096` words** (`2,048` scratchpad + `2,048` permanent write-inhibited core) |
| **Registers** | Memory-mapped `A` (`16b`), `L`, `Q`, `Z`, `EB`, `FB`, `BB`, `CYR`/`SR`/`CYL`/`EDOP` | `A` (`18b`), `Q` (`18b`), `PC` (`12b`), `IX` (`3b` index), `OV` flag |
| **Concurrency Model** | `10` prioritized hardware interrupts (`RUPT`) + cycle stealing + [[Executive]] + [[Waitlist]] | **Zero interrupts**; strict `20 ms` (`50 Hz`) cyclic loop synchronized by `DLY` |
| **Math VM** | Stack-based [[AGC Mathematical Interpreter]] (`DP`/`TP` vectors/matrices) | Native `18`-bit / `35`-bit (`AQ`) assembly routines (`FP6`/`FP8`) |
| **Inertial Sensor** | 3-gimbal stabilized [[IMU and CDU]] (`IMU`) + `5` CDUs | Strapped-down [[Abort Sensor Assembly]] (`ASA`, `50 Hz` software DCM) |
| **Crew Interface** | [[DSKY Hardware]] (Verb/Noun/Program EL panel, `19` keys) | [[DEDA Hardware]] (`3`-octal address + `5`-digit data, `16` keys) |
| **Fault Recovery** | `GOJAM` / `BAILOUT` + [[Restart Protection and PHASE Tables]] | Fixed `20 ms` cyclic overwrite + `DLY` watchdog discrete |
| **Assembler / Flight SW** | `YUL` (`Comanche055` CM, `Luminary099` LM) | `LEMAP` (`FP6` Apollo 11, `FP8` Apollo 13+) |

## Why Heterogeneous Design Mattered

By ensuring the AGS shared neither CPU silicon family, word width, arithmetic sign convention, memory technology, sensor kinematics, nor operating-system scheduling with the AGC, NASA prevented any common-mode design or software defect from simultaneously incapacitating both guidance systems—a principle vindicated during [[Apollo 11]] (independent backup cross-check) and [[Apollo 13 Abort Guidance Burn|Apollo 13]] (low-power `PC+2` return burn) ([[REF-NASA-002]], [[REF-NASA-003]], [[REF-NASA-004]]).

## Related

- [[Block II AGC Chassis]] | [[MARCO 4418 AEA]] | [[AGS MARCO 4418 Instruction Set]] | [[AGC Instruction Set Reference]]
