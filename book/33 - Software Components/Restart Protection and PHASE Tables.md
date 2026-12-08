---
title: Restart Protection and PHASE Tables
aliases:
  - Restart Protection
  - PHASE Tables
  - PHASCHNG
tags:
  - apollo
  - agc
  - fault-tolerance
  - restarts
  - phase-tables
type: software-component
chapter: null
section: 33 - Software Components
systems:
  - AGC
  - PGNCS
status: verified
---

# Restart Protection and PHASE Tables

**Navigation:** [[Software Map of Content]] | [[People Map of Content]] | [[Bibliography Index]]

## Architectural Philosophy

In deep space or lunar descent, a computer crash cannot be recovered by rebooting from scratch and losing trajectory state. Because [[Erasable Core Memory]] retained its contents across power transients and hardware resets (`GOJAM` -> `Z = 4000₈`), MIT Instrumentation Laboratory engineered a **table-driven checkpoint and restart recovery system** in [PHASE_TABLE_MAINTENANCE.agc](../../reference/source/agc/Luminary099/PHASE_TABLE_MAINTENANCE.agc), [RESTART_TABLES.agc](../../reference/source/agc/Luminary099/RESTART_TABLES.agc), and [RESTARTS_ROUTINE.agc](../../reference/source/agc/Luminary099/RESTARTS_ROUTINE.agc) ([[REF-AGC-002]], [[REF-NASA-001]]).

## How `PHASE` Groups & `PHASCHNG` Work

- **Six Independent Restart Groups (`PHASE1`–`PHASE6`)**: Concurrent mission functions (e.g., Group `1`: Display/Optics; Group `2`: Rendezvous/Orbit Integration; Group `3`: `T4RUPT`/Rendezvous Radar; Group `4`: Powered Flight/Landing `P63`–`P66`; Group `5`: `SERVICER`/Navigation; Group `6`: Autopilot/Throttle) maintain independent phase variables (`PHASE1`..`PHASE6`) and complementary integrity checks (`-PHASE1`..`-PHASE6`) in non-volatile erasable memory ([[REF-AGC-002]]).
- **`PHASCHNG` Checkpointing**: Before entering a critical computational step, software calls `TC PHASCHNG` with an octal code (`X.Y`, e.g., `OCT 04024` in `P63LM` at `THE_LUNAR_LANDING.agc:41`) atomically updating both `PHASEn` and `-PHASEn` (`A + (-A) == -0`) and recording `TBASEn` time bases when Waitlist deltas are involved ([[REF-AGC-002]]).
- **Restart Recovery (`GOPROG` / `RESTARTS`)**:
  1. On a hardware alarm (`GOJAM` -> `4000₈`) or software `BAILOUT` (`WHIMPER` -> `ENEMA`), `GOPROG` reinitializes hardware I/O channels and clears all uncheckpointed Executive Core Sets, VAC Areas, and Waitlist entries.
  2. `RESTARTS` validates `PHASEn + (-PHASEn) == -0` (reporting alarm **`01107`** `PHASE TABLE FAILURE` if erasable memory was corrupted) and looks up each active group's `X.Y` checkpoint in `RESTART_TABLES.agc` ([[REF-AGC-002]]).
  3. Within milliseconds, `RESTARTS` re-schedules every active flight-critical [[Waitlist]] task and [[Executive]] job at its exact `X.Y` recovery point—preserving `SERVICER`, `DAP`, and `P63`/`P64` while dropping ephemeral non-checkpointed work such as low-priority DSKY refreshes ([[REF-NASA-001]]).

## Key Connections

- **Fault Tolerance & Events:** [[BAILOUT and Alarm Codes]], [[Executive]], [[Waitlist]], [[Apollo 11 1201 and 1202 Alarms]]
- **People:** [[Hal Laning]], [[Margaret Hamilton]], [[Bill Tindall]]
