---
title: Apollo 13 Abort Guidance Burn
aliases:
  - Apollo 13 PC+2 Burn
  - PC+2 Burn
tags:
  - apollo
  - apollo-13
  - ags
  - abort-guidance
  - historical-event
type: historical-event
chapter: null
section: 31 - Missions
systems:
  - AGS
  - DEDA
  - AGC
  - Apollo-LM
  - Ground
status: verified
---

# Apollo 13 Abort Guidance Burn (`PC+2`)

**Navigation:** [[Missions Map of Content]] | [[Hardware Map of Content]] | [[Software Map of Content]] | [[Bibliography Index]]

![[AGS-Components-AEA-ASA-DEDA-NASA.png|650]]

**Figure 31.8:** TRW Lunar Module Abort Guidance System (AGS) hardware suite: Abort Electronics Assembly (AEA / MARCO 4418), Abort Sensor Assembly (ASA), and Data Entry and Display Assembly (DEDA). *Provenance:* NASA public-domain engineering illustration, see [[REF-IMG-007]].

## Event Context (April 14, 1970)

After the Service Module oxygen tank explosion crippled *Odyssey* on [[Apollo 13]], the crew powered down the CM and moved into Lunar Module *Aquarius*. To return home as fast as possible with remaining water, oxygen, and battery amp-hours, Mission Control planned a major Descent Propulsion System (`DPS`) burn two hours after pericynthion (**`PC+2`**, `79:27:39` GET), cutting `~9` hours off the return and shifting splashdown to the Pacific Ocean ([[REF-NASA-004]]).

## Role of the Abort Guidance System (`AGS`)

- **Electrical Power Conservation**: Operating the LM PGNCS (LGC + heated gimbaled IMU) drew substantial electrical power. To keep LM current draw low during the long trans-Earth coast, NASA powered down the LGC and IMU after transferring alignment and relied on TRW's low-power strapped-down **Abort Guidance System** (`AGS`)—consisting of the [[MARCO 4418 AEA]], [[Abort Sensor Assembly]], and [[DEDA Hardware]] ([[REF-NASA-004]], [[REF-NASA-002]]).
- **AGS Execution of `PC+2`**: With PGNCS off, Jim Lovell, Fred Haise, and Jack Swigert entered target parameters into the AGS via the `DEDA` keypad (`Address + Sign + 5 octal/decimal digits`), aligned the strapped-down ASA using Sun/Earth/terminator sightings, and used the AGS to steer the `~4 minute 24 second` (`~861 ft/s`) DPS `PC+2` burn—demonstrating that an independent backup computer designed for lunar-orbit abort could guide a cislunar return maneuver ([[REF-NASA-004]], [[REF-DOC-006]]).
- **Subsequent Midcourse Corrections**: Later manual midcourse corrections (`MCC-5` and `MCC-7`) further refined the Earth-entry corridor before powering *Odyssey*'s CM PGNCS back up for reentry ([[REF-NASA-004]]).

## Key Connections

- **Missions & People:** [[Apollo 13]], [[Judith Love Cohen]]
- **Hardware & Software:** [[MARCO 4418 AEA]], [[Abort Sensor Assembly]], [[DEDA Hardware]], [[AGS Flight Program 6 and 8]], [[AGS MARCO 4418 Instruction Set]]
- **Comparison:** [[AGC-AGS Comparative Specification Table]]
