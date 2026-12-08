---
title: Command Module vs Lunar Module Computing Environments
aliases:
  - CM vs LM Computing
  - CMC vs LGC
tags:
  - apollo
  - spacecraft-systems
  - apollo-cm
  - apollo-lm
  - agc
type: technical-note
chapter: 2
section: 02 - Spacecraft Systems
systems:
  - AGC
  - AGS
  - DSKY
  - DEDA
  - PGNCS
  - Apollo-CM
  - Apollo-LM
status: verified
order: 3
prev: "[[Apollo Mission Architecture Overview]]"
next: "[[PGNCS Sensors and Engine Interfaces]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-HIST-001
  - REF-NASA-001
---

# Command Module vs Lunar Module Computing Environments

**Navigation:** [[Table of Contents]] | [[Chapter 02 - Spacecraft Systems]] | Prev: [[Apollo Mission Architecture Overview]] | Next: [[PGNCS Sensors and Engine Interfaces]]
**Related:** [[Apollo Mission Architecture Overview]] | [[PGNCS Sensors and Engine Interfaces]] | [[Apollo Command and Service Module]] | [[Apollo Lunar Module]]
**Sources & Docs:** [[REF-AGC-001]] | [[REF-AGC-002]] | [[REF-HIST-001]] | [[REF-NASA-001]] | [Comanche055 MAIN.agc](../../reference/source/agc/Comanche055/MAIN.agc) | [Luminary099 MAIN.agc](../../reference/source/agc/Luminary099/MAIN.agc)

---

Although the Command Module Computer (`CMC`) and Lunar Module Guidance Computer (`LGC`) shared the exact same Block II `AGC` processor, memory capacity, and instruction set, their surrounding spacecraft ecosystems imposed markedly different operational constraints. Comparing the two environments reveals why Apollo's engineers carefully partitioned physical interfaces and software architectures between `Comanche 055` and `Luminary 099` ([[REF-AGC-001]], [[REF-AGC-002]], [[REF-HIST-001]]).

![[NASA-CM-Block-II-PGNCS-Diagram.png|650]]
**Figure 2.2:** Block II Command Module (`CM`) `PGNCS` architecture showing the `CMC`, two `DSKY` units (Main Display Console and Lower Equipment Bay), inertial subsystem (`IMU` + `CDUs`), and optical subsystem (Scanning Telescope and Sextant). *Provenance:* NASA `TN D-8249` / NTRS `19760019156`, see [[REF-IMG-009]].

![[NASA-LM-Block-II-PGNCS-Diagram.png|650]]
**Figure 2.3:** Block II Lunar Module (`LM`) `PGNCS` architecture showing the `LGC`, single `DSKY`, `IMU` + `CDUs`, Alignment Optical Telescope (`AOT`), Rendezvous Radar, Landing Radar, and engine interfaces (`DPS`, `APS`, `RCS`). *Provenance:* NASA `TN D-8249` / NTRS `19760019156`, see [[REF-IMG-010]].

## Side-by-Side Environment Comparison

| Parameter | Command Module (`CMC` / `Comanche055`) | Lunar Module (`LGC` / `Luminary099`) |
| :--- | :--- | :--- |
| **Crew & DSKY Configuration** | Crew of 3; **two `DSKY` units** (Main Display Console + Lower Equipment Bay at optical station) | Crew of 2 standing; **one `DSKY`** centered between Commander and Lunar Module Pilot |
| **Primary Electrical Power** | Three hydrogen-oxygen **fuel cells** in Service Module (~1.4 kW avg each) + entry batteries | Non-rechargeable **silver-zinc batteries** (4 Descent + 2 Ascent); strict amp-hour budget |
| **Thermal Rejection** | Water-glycol cold-plate coolant loop radiating to space | Water-glycol cold-plate loop cooled by **porous-plate water sublimators** (consumable water) |
| **Optical Navigation Sensor** | Dual-axis motorized **Sextant (`SXT`) & Scanning Telescope (`SCT`)** with `CDU` shaft/trunnion readout | Manual 6-position **Alignment Optical Telescope (`AOT`)** (detent positions + cursor/spiral reticle) |
| **Radar Sensors** | None | **Rendezvous Radar (`RR`)** (transponder tracking of `CSM`) + **Landing Radar (`LR`)** (4-beam Doppler/altimeter) |
| **Main Propulsion Interface** | Single fixed-thrust **Service Propulsion System (`SPS`)**, gimballed for TVC | **Descent Propulsion System (`DPS`)** (throttleable 10%–60%/100%, slow gimbal trim) + **Ascent Propulsion System (`APS`)** (fixed thrust, ungimballed) |
| **RCS Configuration** | 16 `CM`/`SM` thrusters (pitch/yaw/roll/translation) | 16 `LM` thrusters in 4 quads (cantilevered geometry + shifting center-of-mass between docked, descent, and ascent) |
| **Backup Guidance System** | Analog **Stabilization and Control System (`SCS`)** + Earth-computed Entry Monitor System (`EMS`) | Independent digital **Abort Guidance System (`AGS`)** (`TRW MARCO 4418` + `ASA` + `DEDA`) + `PGNCS` analog rate backup (`ATCA`) |
| **Cabin Environment** | Pressurized 5 psi pure $O_2$ throughout mission | Depressurized to vacuum during lunar EVAs; `LGC` sealed chassis and cold plate operate independently of cabin air |

## Architectural Consequences of Environmental Differences

### 1. Power, Cooling, and Standby Mode
In the Command Module, fuel cells generated abundant electricity and water for ~14 days, so the `CMC` could stay continuously powered during cislunar coast ([[REF-HIST-001]]). In the Lunar Module, however, every watt-hour drawn from silver-zinc batteries consumed irreplaceable mission lifetime and sublimator cooling water. Consequently, the `LGC` stayed powered down during translunar coast, was powered up briefly for checkout and `PDI` prep, and during long lunar surface stays (especially on later J-missions) could enter the AGC's low-power **Standby** state (`CH13` bit 11 + `PRO` key), which powered down core sense amplifiers and logic while preserving `ERASABLE` core memory and running only the `SCALER` clock divider so mission elapsed time (`TIME1`/`TIME2`) was not lost ([[REF-HW-002]], [[REF-AGC-002]]).

### 2. Two DSKYs vs. One DSKY + DEDA
In the Command Module, the navigator stood in the Lower Equipment Bay (`LEB`) operating the sextant while the Commander and Command Module Pilot watched the Main Display Console (`MDC`). Having **two parallel `DSKY` panels** wired to the same `CMC` channel 10/11/15 lines let either crew station monitor and command the computer simultaneously ([[REF-HIST-001]]). In the cramped Lunar Module, weight and panel real estate allowed only **one `DSKY`**, positioned alongside the `AGS`'s compact Data Entry and Display Assembly (`DEDA`) right below the forward triangular windows.

### 3. Shifting Mass Properties and Control Complexity
The Command Module's mass and inertia changed smoothly as `SPS` propellant burned, with two main states: `CSM` alone and `CSM+LM` docked. The Lunar Module operated across **four dramatically different mass-inertia regimes** inside `Luminary099`:
1. `LM` docked to `CSM`.
2. `LM` Descent Stage full → burning down ~18,000 lb of propellant during `P63`–`P66`.
3. `LM` Ascent Stage only (after staging off the Descent Stage on the Moon).
4. Engine-out / asymmetric thruster-fail modes.

Because the `APS` was ungimballed and offset from the Ascent Stage's moving center of gravity, the `LGC` Digital Autopilot (`DAP`) had to maintain an asymmetric thrust-axis trim estimator and fire `RCS` jets to hold attitude during ascent—one of the most complex software subsystems in `Luminary099` ([[REF-AGC-002]]).

> [!NOTE]
> The `CMC` and `LGC` prove the power of **hardware commonality paired with software specialization**: identical silicon, identical core rope trays, and identical instruction sets supported two utterly distinct flight profiles solely through differing external harnesses and 36,864 words of hand-woven rope software.

## Knowledge Graph Links

- **Related Notes:** [[PGNCS Sensors and Engine Interfaces]] | [[Ground Computing RTCC and MSFN Integration]] | [[Chapter 17 - The Abort Guidance System]]
- **Software:** [[Comanche055 Overview]] | [[Luminary099 Overview]] | [[Digital Autopilot]]
