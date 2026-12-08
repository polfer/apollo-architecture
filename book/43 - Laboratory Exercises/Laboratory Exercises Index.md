---
title: Laboratory Exercises Index
aliases:
  - Labs Index
  - Apollo Labs
tags:
  - apollo
  - agc
  - ags
  - lab
  - index
type: index
chapter: null
section: 43 - Laboratory Exercises
systems:
  - AGC
  - AGS
  - DSKY
  - DEDA
  - PGNCS
status: explanatory-model
---

# Laboratory Exercises Index

**Navigation:** [[Table of Contents]] | [[Modern Code Examples Index]] | [[The Architecture of Apollo]]

These 14 progressive hands-on exercises move from 15-bit one's complement arithmetic and instruction decoding up to scheduler overload, `1201`/`1202` `BAILOUT` recovery, Virtual AGC builds of `Comanche055` and `Luminary099`, and a direct architectural comparison with the TRW Abort Guidance System (`AGS`).

> [!IMPORTANT]
> **Separating Educational Models from Historical Flight Software:** Labs `01`–`10` and `12`–`13` use the local Python, TypeScript, and C11 educational models in [[Modern Code Examples Index]] (`status: explanatory-model`), which can be executed directly with standard language toolchains. Labs `11`, `13`, and `14` also bridge into the unmodified historical flight sources (`Comanche055`, `Luminary099`, `FP6`, `FP8`) and headless Docker Virtual AGC commands (`yaYUL`, `yaAGC`, `yaLEMAP`, `yaAGS`) defined in [[REF-AGC-003]] and [verify_virtualagc.sh](../../tools/docker/verify_virtualagc.sh).

## Progressive Lab Sequence

| Lab | Title | Primary Environment | Core Concepts |
| :--- | :--- | :--- | :--- |
| **01** | [[Lab 01 - Ones Complement Arithmetic]] | Python (`agc_math.py`) & C11 | `+0` (`00000₈`) vs. `-0` (`77777₈`), end-around carry, 16-bit `A` overflow, `TS` skip |
| **02** | [[Lab 02 - Fixed-Point Scaling]] | Python (`agc_math.py`) | MIT `B^n` binary-point scaling, SP vs. DP dynamic range, quantization error |
| **03** | [[Lab 03 - Instruction Decoding]] | C11 (`agc_cpu.c`) | 3-bit opcodes, quarter-codes, `EXTEND` bit, `TC 3/4/6`, `TCF`/`BZF` fixed addresses |
| **04** | [[Lab 04 - Short AGC Assembly Program]] | C11 (`agc_cpu.c`) | Hand-assembling a Block II loop (`CA`, `AD`, `CCS`, `INDEX`, `TS`, `MP`, `DV`) |
| **05** | [[Lab 05 - Memory Banking and Superbank]] | C11 (`agc_cpu.c`) | `EB`, `FB`, `BB`, fixed-fixed vs. switched banks, Channel `07` Superbank `40₈`–`43₈` |
| **06** | [[Lab 06 - Priority Job Scheduler]] | Python & TypeScript | `Executive` (`7` Core Sets, `5` VACs), `NOVAC`/`FINDVAC`, `Waitlist` `10 ms` delta queue |
| **07** | [[Lab 07 - Interrupt Handling and T6]] | C11 & `Luminary099` | `ARUPT`–`BBRUPT` save/resume, `INHINT`/`RELINT`, `TIME6` (`T6RUPT`) jet timing |
| **08** | [[Lab 08 - Exhausting Scheduler Core Sets]] | Python & TypeScript | Core Set exhaustion (`01202`), VAC exhaustion (`01201`), Waitlist overflow (`01203`) |
| **09** | [[Lab 09 - Restart Protection and PHASE Tables]] | TypeScript (`executive_waitlist.ts`) | `PHASCHNG` checkpoints, `RESTART_TABLES.agc`, preserved vs. dropped tasks |
| **10** | [[Lab 10 - Simulated DSKY Workflows]] | TypeScript (`dsky_controller.ts`) | `V37E` major mode changes, `V16N68` monitoring, `V05N09` alarms, `KEY REL`/`PRO`/`RSET` |
| **11** | [[Lab 11 - Building and Running Apollo 11 Software]] | Docker + Virtual AGC | Assembling `Comanche055` & `Luminary099` with `yaYUL` and running headless `yaAGC` |
| **12** | [[Lab 12 - Exploring Powered Descent Guidance]] | Python (`agc_navigation.py`, `agc_control_loop.py`) | `P63`/`P64` polynomial targeting, `REFSMMAT`, Battin Kalman update, DPS TVC |
| **13** | [[Lab 13 - Reproducing the 1201 and 1202 Alarms]] | Python & Virtual AGC | `800 Hz` Rendezvous Radar `CDU` cycle stealing (~15% CPU) triggering `01201`/`01202` |
| **14** | [[Lab 14 - Comparing AGC and AGS Architectures]] | Source Inspection & `yaLEMAP` | Block II `15-bit` 1's complement `AGC` vs. TRW `18-bit` 2's complement `MARCO 4418` `AGS` |

## Cross-References

- Code Guides: [[Python AGC Models Guide]], [[TypeScript AGC Architecture Guide]], [[C Block II CPU Model Guide]]
- Primary Reference Notes: [[REF-AGC-001]], [[REF-AGC-002]], [[REF-AGC-003]], [[REF-AGC-004]], [[REF-MOD-001]], [[REF-MOD-002]], [[REF-MOD-003]], [[REF-MOD-004]]
