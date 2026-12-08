---
title: Powered Descent Guidance P63-P66
aliases:
  - P63-P66
  - Lunar Landing Programs
  - P63
  - P64
  - P65
  - P66
tags:
  - apollo
  - agc
  - luminary099
  - powered-descent
  - p63
  - p64
  - p66
type: software-component
chapter: null
section: 33 - Software Components
systems:
  - AGC
  - DSKY
  - PGNCS
  - Apollo-LM
status: verified
---

# Powered Descent Guidance (`P63`–`P66`)

**Navigation:** [[Software Map of Content]] | [[Missions Map of Content]] | [[Bibliography Index]]

## Program Sequence in `Luminary099`

Implemented by [[Don Eyles]] and [[Allan Klumpp]] across [THE_LUNAR_LANDING.agc](../../reference/source/agc/Luminary099/THE_LUNAR_LANDING.agc), [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../reference/source/agc/Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc), and [THROTTLE_CONTROL_ROUTINES.agc](../../reference/source/agc/Luminary099/THROTTLE_CONTROL_ROUTINES.agc), the LM lunar landing software progressed through four distinct Major Modes (`P63`–`P66`) coordinated by table index `WCHPHASE` (`-1` `IGNALG`, `0` `BRAKQUAD`, `1` `APPRQUAD`, `2` `VERTICAL`) ([[REF-AGC-002]], [[REF-NASA-001]]):

| Program | Phase | Guidance & Control Law | Crew Role & Actual Apollo 11 Use |
| :--- | :--- | :--- | :--- |
| **`P63`** | **Braking Phase** | Automatic quartic/quadratic targeting (`TTF/8`) from orbital insertion down to high gate (`~7,500 ft`); `SERVICER` + `R12` Landing Radar updates (`V57`). | Crew monitors `V16N68` (slant range, `TTF`, `ΔH`); **flown on Apollo 11** (`102:33:05`–`102:43:09` GET). |
| **`P64`** | **Approach Phase** | Automatic pitch-over and target tracking; displays [[Landing Point Designator]] (`LPD`) look angle on `V16N64` (`FUNNYDSP`). | Commander sights landing zone through LPD window grid and can redesignate target via hand controller; **flown on Apollo 11** until `~400 ft`. |
| **`P65`** | **Auto Terminal Descent** | Fully automatic vertical descent (`VERTGUID`) nulling horizontal velocities to zero down to surface contact. | **Not flown on Apollo 11** (present in `Luminary099` as `P65START`/`VERTDISP`, bypassed when Armstrong took `P66`). |
| **`P66`** | **Semiautomatic `ROD`** | LGC holds automatic DPS throttle loop (`Rate of Descent`) while crew commands horizontal attitude manually (`RHC`) and clicks vertical rate `±1 ft/s` via `NAVKEYIN` (`CH16`). | **Flown on Apollo 11** by [[Apollo 11 Crew - Armstrong Aldrin Collins|Neil Armstrong]] from `~400 ft` (`102:44:28` GET) to Tranquility Base touchdown (`102:45:40` GET). |

*(Touchdown shutdown transitions to **`P68`** Lunar Surface Confirmation after engine stop.)*

## Key Connections

- **Math & Event:** [[Powered Descent Guidance Algorithm]], [[Apollo 11 Powered Descent]], [[Landing Point Designator]]
- **People:** [[Don Eyles]], [[Allan Klumpp]], [[Apollo 11 Crew - Armstrong Aldrin Collins]]
- **Subsystems:** [[Digital Autopilot]], [[Rendezvous and Landing Radar]]
