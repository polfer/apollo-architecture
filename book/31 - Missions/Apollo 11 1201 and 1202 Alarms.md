---
title: Apollo 11 1201 and 1202 Alarms
aliases:
  - 1201 and 1202 Alarms
  - Apollo 11 Program Alarms
  - 1202 Alarm
tags:
  - apollo
  - apollo-11
  - 1202-alarm
  - 1201-alarm
  - executive
  - bailout
  - historical-event
type: historical-event
chapter: null
section: 31 - Missions
systems:
  - AGC
  - DSKY
  - PGNCS
  - Apollo-LM
  - Ground
status: verified
---

# Apollo 11 1201 and 1202 Alarms

**Navigation:** [[Missions Map of Content]] | [[Software Map of Content]] | [[People Map of Content]] | [[Bibliography Index]]

![[Apollo-11-1202-Alarm-Cycle-Stealing-Timeline.svg|650]]

**Figure 31.7:** Rendezvous Radar CDU 800 Hz cycle-stealing timeline showing how spurious `CDUT`/`CDUS` counter increments consumed ~15% of LGC CPU bandwidth and triggered `1202` and `1201` Executive overflows during Apollo 11 powered descent. *Provenance:* Original technical diagram grounded in `MSC-00171` and `Luminary099`, see [[REF-IMG-021]] and [[REF-NASA-001]].

## Verified Root Cause (`MSC-00171` & `Luminary099`)

During Apollo 11's [[Apollo 11 Powered Descent|powered descent]], *Eagle*'s Rendezvous Radar (`RR`) mode switch had been left in **`SLEW`** (checklist-intended to keep the RR ready in case of an abort, though `AUTO` or `LGC` was later preferred in postflight revisions). An unanticipated `800 Hz` phase mismatch between the RR's reference supply and the LGC/IMU's `800 Hz` voltage supply caused the RR trunnion and shaft Coupling Data Units (`CDUT`, `CDUS`) to continuously send spurious angle-increment pulses into the LGC ([[REF-NASA-001]], [[REF-DOC-005]]).

Each pulse triggered an unprogrammed [[Cycle Stealing|counter-increment sequence]] (`PCDU`/`MCDU`, 1 MCT = `11.7 µs` per increment) at ~12,800 cycles per second (`~15%` of total CPU capacity). Because `P63` braking guidance (`SERVICER`, `DAP`, `R12` Landing Radar, and `V16N68` display updates) already consumed `~85%` of CPU capacity, total demand exceeded `100%` during peak `2 s` `SERVICER` bursts ([[REF-NASA-001]]).

## Exact Distinction Between `1202` and `1201` in `Luminary099`

Verified directly in [EXECUTIVE.agc](../../reference/source/agc/Luminary099/EXECUTIVE.agc) and [ASSEMBLY_AND_OPERATION_INFORMATION.agc](../../reference/source/agc/Luminary099/ASSEMBLY_AND_OPERATION_INFORMATION.agc) (lines 966–967):

- **Alarm `01202` (`EXECUTIVE OVERFLOW - NO CORE SETS`)**: Triggered at `EXECUTIVE.agc` lines 207–208 (`NEXTCORE` -> `TC BAILOUT1`, `OCT 1202`) when all 7 queued [[Core Set|Core Sets]] (`NO.CORES DEC 7`, plus active slot 0 = 8 total job slots) were occupied and a new `NOVAC` or `FINDVAC` job request arrived. Occurred **four times** during Apollo 11 descent (`102:42:18`, `102:42:43`, `102:44:10`, `102:44:24` GET) ([[REF-AGC-002]], [[REF-NASA-001]]).
- **Alarm `01201` (`EXECUTIVE OVERFLOW - NO VAC AREAS`)**: Triggered at `EXECUTIVE.agc` lines 146–147 (`FINDVAC2` -> `TC BAILOUT1`, `OCT 1201`) when all 5 [[VAC Area|VAC Areas]] (`VAC1USE`–`VAC5USE`) were occupied by interpretive jobs and `FINDVAC` was called. Occurred **once** during `P64` (`102:44:19` GET) ([[REF-AGC-002]], [[REF-NASA-001]]).

> [!WARNING]
> **Distinguishing Primary Source from Popular Myths:**
> - **Myth:** "The computer nearly ran out of memory / RAM / storage." **Fact:** The `36,864`-word core rope and `2,048`-word erasable core were fine; the overflow was exhaustion of fixed-size **scheduler slots** (`Core Sets` and `VAC Areas`) caused by CPU starvation preventing lower-priority jobs from finishing before new periodic jobs arrived.
> - **Secondary-Literature Inversion:** Some secondary summaries accidentally swap `1201` and `1202`. In `Luminary099/EXECUTIVE.agc`, **`1201` is `NO VAC AREAS`** (line 147) and **`1202` is `NO CORE SETS`** (line 208).

## Software Restart (`BAILOUT`) & Ground Decision

Each `1201`/`1202` called `BAILOUT1` -> `WHIMPER` -> `ENEMA` ([ALARM_AND_ABORT.agc](../../reference/source/agc/Luminary099/ALARM_AND_ABORT.agc)), triggering a **software restart** that cleared lower-priority jobs (such as `V16N68` display refreshes) while restoring `P63`/`P64` guidance, `SERVICER`, and the [[Digital Autopilot]] via [[Restart Protection and PHASE Tables|PHASE tables]] in milliseconds. Because [[Jack Garman]] and [[Steve Bales]] had simulated Executive overflows prior to flight and verified the restart preserved critical guidance, Houston called **GO** and *Eagle* landed safely ([[REF-BIO-001]], [[REF-NASA-001]]).

## Key Connections

- **Software & Glossary:** [[Executive]], [[BAILOUT and Alarm Codes]], [[Restart Protection and PHASE Tables]], [[Core Set]], [[VAC Area]], [[Cycle Stealing]]
- **People:** [[Jack Garman]], [[Steve Bales]], [[Hal Laning]], [[Margaret Hamilton]], [[Apollo 11 Crew - Armstrong Aldrin Collins]]
- **Hardware:** [[Rendezvous and Landing Radar]], [[IMU and CDU]]
