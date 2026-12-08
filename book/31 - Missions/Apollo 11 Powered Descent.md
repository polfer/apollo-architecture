---
title: Apollo 11 Powered Descent
aliases:
  - Eagle Powered Descent
  - Apollo 11 PDI
tags:
  - apollo
  - apollo-11
  - powered-descent
  - p63
  - p64
  - p66
  - historical-event
type: historical-event
chapter: null
section: 31 - Missions
systems:
  - AGC
  - DSKY
  - IMU
  - PGNCS
  - Apollo-LM
  - Ground
status: verified
---

# Apollo 11 Powered Descent

**Navigation:** [[Missions Map of Content]] | [[People Map of Content]] | [[Software Map of Content]] | [[Bibliography Index]]

![[Apollo-11-Powered-Descent-Profile-P63-P66.svg|650]]

**Figure 31.6:** Apollo 11 Lunar Module *Eagle* powered descent profile across `P63` braking, `P64` approach and LPD, and `P66` semiautomatic terminal landing. *Provenance:* Original technical diagram grounded in `MSC-00171` and `Luminary099`, see [[REF-IMG-021]] and [[REF-NASA-001]].

## Chronological Operational Walkthrough (July 20, 1969)

Apollo 11's 12-minute descent from `~50,000 ft` perilune to Tranquility Base tested every layer of [[Luminary099 Overview|Luminary 099]] under real-time stress ([[REF-NASA-001]], [[REF-DOC-005]]):

1. **`P63` Braking Phase (Ignition at `102:33:05` GET)**:
   - Implemented in [THE_LUNAR_LANDING.agc](../../reference/source/agc/Luminary099/THE_LUNAR_LANDING.agc) (`P63LM`), the Master Ignition Routine (`BURN_BABY_BURN`) fired the Descent Propulsion System (`DPS`), throttling up to 100% after `26 s` at 10% trim.
   - At `~39,000 ft` altitude (`102:38:45` GET), the [[Rendezvous and Landing Radar|Landing Radar]] locked onto the lunar surface; Buzz Aldrin executed `V57E` to permit `R12` altitude/velocity updates into the LGC state vector ([[REF-NASA-001]], [[REF-DOC-005]]).
   - During `P63` (`102:42:18` GET) and `P64`, four `1202` and one `1201` program alarms fired (see [[Apollo 11 1201 and 1202 Alarms]]).
2. **`P64` Approach Phase & Landing Point Designator (`102:43:09` GET)**:
   - Automatic pitch-over brought the lunar surface into the LM forward windows. `P64` displayed `V16N64` (`R1`: time-to-go / LPD angle, e.g., `413` = `41°`, `R2`: altitude rate, `R3`: computed altitude), allowing Neil Armstrong to sight the aimpoint through the [[Landing Point Designator]] (`LPD`) scale.
   - Observing boulders around West Crater, Armstrong evaluated redesignation and elected to take manual horizontal velocity control while maintaining vertical-rate assistance ([[REF-NASA-001]], [[REF-DOC-005]]).
3. **`P66` Semiautomatic Rate-of-Descent (`102:44:28` GET, `~400 ft`)**:
   - Crucially, Apollo 11 did **not** fly `P65` (automatic vertical terminal descent) to the surface. Armstrong switched to **`P66`** (`ROD` — Rate of Descent semiautomatic mode), holding attitude manually with the hand controller to skim past West Crater while the LGC controlled DPS throttle to track discrete `±1 ft/s` descent-rate commands via channel `16` (`NAVKEYIN` bits `6`–`7`).
4. **Touchdown & Engine Shutdown (`102:45:40` GET)**:
   - Contact light illuminated (`PROBE`), followed moments later by engine stop (`102:45:40` GET) and `V37E 68E` / `P68` lunar surface confirmation with roughly 25 seconds of usable hover propellant remaining before low-level warning limits ([[REF-NASA-001]], [[REF-DOC-005]]).

## Key Connections

- **Software & Algorithms:** [[Powered Descent Guidance P63-P66]], [[Powered Descent Guidance Algorithm]], [[Digital Autopilot]]
- **People:** [[Apollo 11 Crew - Armstrong Aldrin Collins]], [[Don Eyles]], [[Allan Klumpp]], [[Steve Bales]], [[Jack Garman]]
- **Related Event:** [[Apollo 11 1201 and 1202 Alarms]]
