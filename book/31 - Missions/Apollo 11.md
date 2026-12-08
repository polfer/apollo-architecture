---
title: Apollo 11
aliases:
  - AS-506
  - Columbia and Eagle
tags:
  - apollo
  - apollo-11
  - missions
  - agc
  - ags
  - comanche055
  - luminary099
type: mission
chapter: null
section: 31 - Missions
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

# Apollo 11

**Navigation:** [[Missions Map of Content]] | [[People Map of Content]] | [[Bibliography Index]]

![[Apollo-11-Saturn-V-Launch-S69-39526.jpg|650]]

**Figure 31.1:** Launch of Apollo 11 (`AS-506`) from Kennedy Space Center Launch Complex 39A on July 16, 1969. *Provenance:* NASA public-domain photograph (`S69-39526`), see [[REF-IMG-014]].

## Mission Summary

**Apollo 11** (July 16–24, 1969; crew: [[Apollo 11 Crew - Armstrong Aldrin Collins|Neil A. Armstrong, Edwin E. "Buzz" Aldrin Jr., and Michael Collins]]) achieved the first crewed lunar landing on July 20, 1969, at Tranquility Base (`Mare Tranquillitatis`) and returned the crew safely to Earth ([[REF-NASA-001]]).

## Flight Computing Configuration

1. **Command Module *Columbia* (`CSM-107`)**: Flew two identical Block II AGC units (primary flight computer + navigation bay spare, only one powered for flight) loaded with **[[Comanche055 Overview|Comanche 055]]** (`Colossus 2A`, Assembly `2021113-051`, April 1, 1969) ([[REF-AGC-001]], [[REF-NASA-001]]).
2. **Lunar Module *Eagle* (`LM-5`)**: Flew one Block II LGC loaded with **[[Luminary099 Overview|Luminary 099]]** (`Luminary 1A`, Assembly `2021112-061`, July 14, 1969) as the heart of PGNCS, paired with TRW's independent **Abort Guidance System (`AGS`)** running **[[AGS Flight Program 6 and 8|Flight Program 6 (`FP6`)]]** on the [[MARCO 4418 AEA]] ([[REF-AGC-002]], [[REF-AGC-004]], [[REF-NASA-001]]).

## Computing Milestones During Flight

- **Translunar & Lunar Orbit Navigation**: Cislunar sextant alignments (`P23`/`P52`), LOI burns (`P40`), and undocking checks.
- **Powered Descent & `1202`/`1201` Alarms**: During the 12-minute descent to Tranquility Base ([[Apollo 11 Powered Descent]]), Rendezvous Radar `CDU` counter cycle stealing overloaded the LGC Executive, triggering four `1202` alarms and one `1201` alarm ([[Apollo 11 1201 and 1202 Alarms]]). Priority-preserving `BAILOUT` restarts enabled [[Steve Bales]] and [[Jack Garman]] to call GO, and Armstrong switched from `P64` to `P66` semiautomatic control to land safely with ~25 seconds of hover propellant margin remaining before low-level callouts ([[REF-NASA-001]], [[REF-DOC-005]]).
- **Lunar Ascent (`P12`) & Rendezvous (`P20`–`P35`)**: After 21.5 hours on the surface, *Eagle* executed `P12` lunar ascent and rendezvoused with *Columbia* in lunar orbit, followed by TEI and `P61`–`P67` CM atmospheric reentry guidance ([[REF-AGC-001]], [[REF-AGC-002]], [[REF-NASA-001]]).

![[Apollo-11-Aldrin-Lunar-Surface-AS11-40-5903.jpg|650]]

**Figure 31.2:** Buzz Aldrin on the lunar surface at Tranquility Base, July 20, 1969 (`AS11-40-5903`). *Provenance:* NASA public-domain photograph, see [[REF-IMG-017]].

## Key Connections

- **Events:** [[Apollo 11 Powered Descent]], [[Apollo 11 1201 and 1202 Alarms]]
- **Spacecraft:** [[Apollo Command and Service Module]], [[Apollo Lunar Module]]
- **People:** [[Apollo 11 Crew - Armstrong Aldrin Collins]], [[Margaret Hamilton]], [[Don Eyles]], [[Allan Klumpp]], [[Steve Bales]], [[Jack Garman]], [[Bill Tindall]]
