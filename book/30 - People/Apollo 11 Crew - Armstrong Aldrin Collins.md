---
title: Apollo 11 Crew - Armstrong Aldrin Collins
aliases:
  - Neil Armstrong
  - Buzz Aldrin
  - Michael Collins
  - Apollo 11 Crew
tags:
  - apollo
  - apollo-11
  - people
  - astronauts
  - dsky
type: person
chapter: null
section: 30 - People
systems:
  - AGC
  - AGS
  - DSKY
  - DEDA
  - PGNCS
  - Apollo-CM
  - Apollo-LM
status: verified
---

# Apollo 11 Crew: Armstrong, Aldrin, and Collins

**Navigation:** [[People Map of Content]] | [[Missions Map of Content]] | [[Bibliography Index]]

## Crew Roles & Computing Responsibilities

The Apollo 11 flight crew—**Neil A. Armstrong** (Commander, 1930–2012), **Edwin E. "Buzz" Aldrin Jr.** (Lunar Module Pilot, born 1930), and **Michael Collins** (Command Module Pilot, 1930–2021)—served as real-time operators of three distinct Block II AGC/AGS computing environments ([[REF-BIO-004]], [[REF-NASA-001]]).

### Neil A. Armstrong (Commander — LM *Eagle*)

- **P64 Approach & Landing Point Designator (`LPD`)**: During `P64`, Armstrong visually sighted the computer's target through the LPD window grid using the angle computed by `Luminary 099` (`V16N68` / `N64`). Seeing the automatic trajectory aimed toward a boulder-strewn crater (West Crater), he briefly evaluated redesignation before taking semiautomatic control ([[REF-DOC-005]], [[REF-NASA-001]]).
- **Transition from `P64` to `P66` (Not `P65`)**: Armstrong switched the LM attitude/rate mode to **[[Powered Descent Guidance P63-P66|P66]]** (Rate-of-Descent semiautomatic mode) at approximately `102:44:28` GET (`~400 ft` altitude), commanding horizontal pitch/roll velocities manually while the LGC regulated vertical descent rate via `1 ft/s` thumb-clicks (`DESCENT+`/`DESCENT-` on channel `16` bits `6`–`7`), flying manually past the crater to Tranquility Base touchdown at `102:45:40` GET ([[REF-NASA-001]], [[REF-DOC-005]]).

### Edwin E. "Buzz" Aldrin Jr. (Lunar Module Pilot — LM *Eagle*)

- **Real-Time DSKY & AGS Operator**: Positioned at the right-hand LM station overlooking both the PGNCS [[DSKY Hardware|DSKY]] and the AGS [[DEDA Hardware|DEDA]], Aldrin executed checklists, entered DSKY commands (`V16N68`, `V57` to permit Landing Radar updates), and cross-checked AGS against PGNCS ([[REF-DOC-005]], [[REF-BIO-004]]).
- **1202 & 1201 Alarm Handling**: When the `1202` and `1201` program alarms illuminated the `PROG` lamp during `P63` and `P64`, Aldrin read the codes (`V05N09`) and called them down to Mission Control, relaying `R1`/`R2` descent data to Armstrong while Armstrong kept his eyes out the window ([[REF-DOC-005]], [[REF-NASA-001]]).
- **Rendezvous Theory**: Holding an MIT Sc.D. in orbital rendezvous (*Line-of-Sight Guidance Techniques for Manned Orbital Rendezvous*, 1963), Aldrin brought deep domain mastery to LM `P20`–`P35` ascent and rendezvous software ([[REF-BIO-004]]).

### Michael Collins (Command Module Pilot — CSM *Columbia*)

- **Solo `Comanche 055` Operations**: While Armstrong and Aldrin descended and walked on the Moon, Collins operated Command Module *Columbia*'s AGC (`Comanche 055`) alone in lunar orbit—managing IMU alignments (`P52`), optical sextant landmark tracking (`P22`), orbital state monitoring (`P21`), and standby rendezvous targeting (`P20`, `P32`–`P35`, `P72`–`P76`) ready to execute a rescue maneuver if *Eagle* entered a non-nominal orbit ([[REF-AGC-001]], [[REF-NASA-001]], [[REF-BIO-004]]).

## Key Connections

- **Missions & Events:** [[Apollo 11]], [[Apollo 11 Powered Descent]], [[Apollo 11 1201 and 1202 Alarms]]
- **Spacecraft & Software:** [[Apollo Lunar Module]], [[Apollo Command and Service Module]], [[Luminary099 Overview]], [[Comanche055 Overview]], [[Powered Descent Guidance P63-P66]]
- **Ground Team:** [[Steve Bales]], [[Jack Garman]]
