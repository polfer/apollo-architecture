---
title: Apollo 8
aliases:
  - AS-503
  - Colossus 237 Mission
tags:
  - apollo
  - apollo-8
  - missions
  - agc
  - colossus
type: mission
chapter: null
section: 31 - Missions
systems:
  - AGC
  - DSKY
  - IMU
  - PGNCS
  - Apollo-CM
  - Ground
status: verified
---

# Apollo 8

**Navigation:** [[Missions Map of Content]] | [[People Map of Content]] | [[Bibliography Index]]

## Mission Summary

**Apollo 8** (December 21–27, 1968; crew: Frank Borman, James A. Lovell Jr., William A. Anders) was the first crewed flight of the Saturn V rocket and the first human voyage to leave low Earth orbit and enter lunar orbit, completing 10 lunar revolutions aboard Command and Service Module `CSM-103` without a Lunar Module ([[REF-DOC-006]], [[REF-NASA-002]]).

## Computing & Software Highlights

- **Flight Software (`Colossus 1A` / `Colossus 237`)**: Apollo 8 was the first mission to fly MIT Instrumentation Laboratory's **Colossus** software on a lunar trajectory, exercising cislunar optical navigation (`P23` sextant star-horizon sightings), midcourse SPS burns (`P40`), lunar orbit insertion (`LOI`), and Trans-Earth Injection (`TEI`) ([[REF-DOC-006]], [[REF-DOC-008]]).
- **The `P01` Erasure Incident**: On the return leg, Jim Lovell accidentally keyed `V37E 01E` (selecting prelaunch program `P01` instead of star-alignment `P52`/`01` noun input) into the DSKY. Entering `P01` erased the onboard IMU orientation (`REFSMMAT`) and state vector in erasable memory. Mission Control uplinked fresh state vectors and Lovell performed a manual star realignment (`P51`/`P52`) to recover full inertial navigation—leading MIT to add flight-phase lockouts (`01521 P01 ILLEGALLY SELECTED`, visible in [Comanche055 ASSEMBLY_AND_OPERATION_INFORMATION.agc](../../reference/source/agc/Comanche055/ASSEMBLY_AND_OPERATION_INFORMATION.agc) line 948) before Apollo 11 ([[REF-AGC-001]], [[REF-DOC-006]], [[REF-DOC-008]]).
- **Ground-Spacecraft Synchronization**: Apollo 8 validated real-time tracking handoffs between Houston's IBM System/360 Real-Time Computer Complex (`RTCC`) and the onboard Block II AGC (`P27` uplink updates and digital downlink) across cislunar distances ([[REF-NASA-002]]).

## Key Connections

- **Spacecraft & Software:** [[Apollo Command and Service Module]], [[Comanche055 Overview]], [[DSKY Verbs Nouns and Programs Reference]]
- **People:** [[Margaret Hamilton]], [[Bill Tindall]], [[Richard Battin]]
