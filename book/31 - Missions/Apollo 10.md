---
title: Apollo 10
aliases:
  - AS-505
  - Snoopy and Charlie Brown
tags:
  - apollo
  - apollo-10
  - missions
  - agc
  - ags
type: mission
chapter: null
section: 31 - Missions
systems:
  - AGC
  - AGS
  - PGNCS
  - Apollo-CM
  - Apollo-LM
  - Ground
status: verified
---

# Apollo 10

**Navigation:** [[Missions Map of Content]] | [[Hardware Map of Content]] | [[Bibliography Index]]

## Mission Summary

**Apollo 10** (May 18–26, 1969; crew: Thomas P. Stafford, John W. Young, Eugene A. Cernan) was the full lunar-orbit dress rehearsal for Apollo 11, testing the combined [[Apollo Command and Service Module]] (*Charlie Brown*) and [[Apollo Lunar Module]] (*Snoopy*) down to `~47,400 ft` (`~14.4 km`) above the Moon before executing staging and lunar-orbit rendezvous ([[REF-DOC-006]]).

## Computing & Software Highlights

- **First Crewed Flight of Both Lunar-Mission Computers**: Apollo 10 flew `Colossus 2` (`Colossus 249`) in the CM and an early `Luminary` baseline (`Luminary 069` / `069R2` lineage) alongside TRW's [[MARCO 4418 AEA|Abort Guidance System]] in the LM, validating the full LM rendezvous radar, landing radar, and PGNCS-to-AGS initialization (`V47` / `R47`) in lunar orbit ([[REF-DOC-006]], [[REF-NASA-003]]).
- **Staging Gyration & AGS Switch Anomaly**: Immediately after descent-stage separation (`staging`) in `Snoopy`, the LM rolled wildly for several seconds. Postflight analysis established that the crew had inadvertently left the AGS mode switch in `ATTITUDE HOLD` rather than `AUTO` while both computers were transitioning through staging; once Stafford switched control cleanly and fired the ascent engine under PGNCS, *Snoopy* stabilized and completed rendezvous ([[REF-DOC-006]], [[REF-DOC-005]]).
- **Descent & Rendezvous Validation**: Apollo 10 verified Landing Radar altitude/velocity behavior over lunar terrain and demonstrated `P20`–`P35` rendezvous targeting, setting the stage for Apollo 11's final software freeze (`Comanche 055` and `Luminary 099`).

## Key Connections

- **Spacecraft:** [[Apollo Command and Service Module]], [[Apollo Lunar Module]]
- **Systems & Software:** [[Comanche055 Overview]], [[Luminary099 Overview]], [[AGS Flight Program 6 and 8]], [[Rendezvous Navigation P20]]
- **Follow-on Mission:** [[Apollo 11]]
