---
title: Apollo 13
aliases:
  - AS-508
  - Odyssey and Aquarius
tags:
  - apollo
  - apollo-13
  - missions
  - ags
  - agc
type: mission
chapter: null
section: 31 - Missions
systems:
  - AGC
  - AGS
  - DSKY
  - DEDA
  - PGNCS
  - Apollo-CM
  - Apollo-LM
  - Ground
status: verified
---

# Apollo 13

**Navigation:** [[Missions Map of Content]] | [[Hardware Map of Content]] | [[Bibliography Index]]

## Mission Summary

**Apollo 13** (April 11–17, 1970; crew: James A. Lovell Jr., John L. Swigert Jr., Fred W. Haise Jr.) suffered a catastrophic cryogenic oxygen tank rupture inside Service Module `SM-109` at `55:54:53` GET en route to the Moon. With *Odyssey* losing fuel-cell electrical power, the crew powered down the Command Module and used Lunar Module *Aquarius* (`LM-7`) as a lifeboat to swing around the Moon and return safely to Earth ([[REF-NASA-004]]).

## Computing & Power-Management Architecture

1. **Emergency Transfer of Alignment**: Before powering down *Odyssey*'s AGC (`Comanche`), Swigert transferred the CM's inertial attitude reference to *Aquarius*'s LGC (`Luminary`)—performing critical arithmetic checks under intense time pressure—before shutting down the CM PGNCS to preserve reentry battery reserves ([[REF-NASA-004]], [[REF-DOC-006]]).
2. **Powering Down the LGC & Relying on AGS**: To conserve LM electrical power (dropping total LM load toward `~12 A`), NASA powered down the LM PGNCS (LGC + IMU) for long coast intervals and relied heavily on TRW's **[[MARCO 4418 AEA|Abort Guidance System (AGS)]]**—running `FP6`/`FP8`-lineage software with its low-power strapped-down [[Abort Sensor Assembly]]—to hold coarse attitude and execute the critical **[[Apollo 13 Abort Guidance Burn|PC+2 burn]]** after pericynthion ([[REF-NASA-004]], [[REF-NASA-002]]).
3. **PGNCS Reactivation for Reentry**: Prior to Earth atmospheric entry, *Aquarius* and *Odyssey* executed a cold-soak power-up of *Odyssey*'s AGC, verifying IMU alignment via Sun/Moon optical checks before *Odyssey* separated and executed `P61`–`P67` reentry guidance ([[REF-NASA-004]]).

## Key Connections

- **Events & Systems:** [[Apollo 13 Abort Guidance Burn]], [[MARCO 4418 AEA]], [[Abort Sensor Assembly]], [[DEDA Hardware]], [[AGS Flight Program 6 and 8]]
- **People:** [[Judith Love Cohen]]
- **References:** [[REF-NASA-004]], [[REF-NASA-002]], [[REF-DOC-006]]
