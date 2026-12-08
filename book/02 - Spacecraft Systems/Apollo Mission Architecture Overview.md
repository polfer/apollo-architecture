---
title: Apollo Mission Architecture Overview
aliases:
  - LOR Mission Architecture
  - Apollo Mission Phases
tags:
  - apollo
  - mission-architecture
  - lor
  - spacecraft-systems
type: technical-note
chapter: 2
section: 02 - Spacecraft Systems
systems:
  - AGC
  - AGS
  - PGNCS
  - Apollo-CM
  - Apollo-LM
  - Ground
status: verified
order: 2
prev: "[[Chapter 02 - Spacecraft Systems]]"
next: "[[Command Module vs Lunar Module Computing Environments]]"
sources:
  - REF-NASA-001
  - REF-NASA-002
  - REF-HIST-001
---

# Apollo Mission Architecture Overview

**Navigation:** [[Table of Contents]] | [[Chapter 02 - Spacecraft Systems]] | Prev: [[Chapter 02 - Spacecraft Systems]] | Next: [[Command Module vs Lunar Module Computing Environments]]
**Related:** [[Why Onboard Digital Computing Was Necessary]] | [[Command Module vs Lunar Module Computing Environments]] | [[Apollo 11]]
**Sources & Docs:** [[REF-NASA-001]] | [[REF-NASA-002]] | [[REF-HIST-001]] | [MSC-00171_Apollo_11_Mission_Report.pdf](../../reference/documents/MSC-00171_Apollo_11_Mission_Report.pdf)

---

NASA's 1962 selection of **Lunar Orbit Rendezvous (`LOR`)**—championed by John Houbolt at Langley Research Center—over Direct Ascent and Earth Orbit Rendezvous transformed Apollo's computing requirements ([[REF-NASA-002]]). Rather than landing a single gargantuan spacecraft with heavy heat-shield and Earth-return fuel onto the Moon, `LOR` split the mission into two specialized vehicles:

1. **Command and Service Module (`CSM`):** Carried three astronauts, the life-support and cryogenic fuel-cell bays, the Service Propulsion System (`SPS`), and the heat-shielded Command Module (`CM`) built for 11 km/s atmospheric reentry. The `CSM` remained in lunar orbit during the landing.
2. **Lunar Module (`LM`):** A pure vacuum spacecraft—never meant to enter Earth's atmosphere—split into a Descent Stage (with the throttleable Descent Propulsion System `DPS` and landing gear) and an Ascent Stage (housing the crew cabin, Ascent Propulsion System `APS`, and both the `LGC` and `AGS`).

`LOR` cut Saturn V payload mass dramatically, but it introduced the hardest real-time guidance problem of the decade: **autonomous orbital rendezvous and docking 384,000 kilometers from Earth**, plus precision descent and ascent by an independent two-stage lander ([[REF-HIST-001]], [[REF-NASA-001]]).

## Flight-Computer Handover Across Mission Phases

A lunar landing mission carried four distinct digital flight computers in hardware, each scoped to strict phases of authority:

| Mission Phase | Primary Guidance Computer | Backup / Parallel Computing | Core Computational Task |
| :--- | :--- | :--- | :--- |
| **Launch & Earth Parking Orbit** | Saturn V `LVDC` (in `S-IVB` Instrument Unit) | `CMC` (monitoring / takeover capability in Block II) | Iterative Guidance Mode (`IGM`) steering S-IC/S-II/S-IVB into parking orbit |
| **Translunar Injection (`TLI`)** | Saturn V `LVDC` | `CMC` (state monitoring; crew backup abort) | Restart `S-IVB` J-2 engine to escape Earth orbit (~3,100 m/s $\Delta v$) |
| **Transposition, Docking, & Translunar Coast** | `CMC` (`Comanche055`) | Ground `RTCC` (`IBM 360/75`) tracking & uplinks | Optical sextant/star navigation, `PTC` roll, midcourse `SPS` burns |
| **Lunar Orbit Insertion (`LOI`) & Circularization** | `CMC` (`Comanche055`) | Ground precomputed `PAD` burn targets | Autonomous farside `SPS` burn behind the Moon into ~60 nmi orbit |
| **Undocking, `DOI`, & Powered Descent (`PDI`)** | `LGC` (`Luminary099`) | `AGS` (`MARCO 4418` `FP6`) running in hot standby | `P63`/`P64`/`P66` landing guidance, radar Kalman updates, `DPS` throttling |
| **Lunar Surface Operations** | `LGC` (`Luminary099`) | `AGS` (powered down or aligned for contingency) | Gravity-vector & star (`AOT`) alignment, stay/no-stay abort readiness |
| **Lunar Ascent (`P12`) & Rendezvous (`P20`–`P35`)** | `LGC` (active) + `CMC` (cooperating target) | `AGS` (full ascent/rendezvous abort backup) | `APS` orbital insertion, `CSI`/`CDH`/`TPI` burns, radar/optical tracking |
| **Trans-Earth Injection (`TEI`) & Reentry** | `CMC` (`Comanche055`) | Ground `RTCC` entry `PAD` + manual `SCS` / `ELS` | Autonomous farside `TEI`, midcourse trims, lift-vector bank-angle reentry (`P61`–`P67`) |

> [!IMPORTANT]
> Notice the **asymmetric redundancy**: the Command Module carried only *one* `AGC` (`CMC`) backed by an analog/mechanical Stabilization and Control System (`SCS`) and ground-computed contingency procedures, whereas the Lunar Module carried **two heterogeneous digital guidance computers** (`LGC` + `AGS`) because a failure during descent or lunar liftoff left seconds—not hours—to recover before impact or irreversible orbit loss ([[REF-HIST-001]], [[REF-NASA-003]]).

## Hardware Symmetry, Software Divergence

From a hardware designer's perspective, building one common Block II `AGC` chassis for both the `CM` and `LM` saved years of qualification testing and double-tooling. Inside the sealed metal box, the `CMC` and `LGC` were **electrically and logically interchangeable**. Yet at the connector harnesses and inside the 36,864-word core rope ROM, the two machines diverged:
- **Separate Flight Software Loadouts:** On Apollo 11, the `CMC` ran `Comanche 055` (`Colossus 2A`, [[REF-AGC-001]]), optimized for optical sextant sightings, `SPS` thrust-vector control, and atmospheric lift-bank reentry. The `LGC` ran `Luminary 099` (`Luminary 1A`, [[REF-AGC-002]]), optimized for dual radar interfaces (`RR` and `LR`), throttleable `DPS` landing guidance, `16`-jet `RCS` Digital Autopilot (`DAP`), and `APS` ascent.
- **Interface Pin Reassignments:** Counter registers `042`–`044` (octal), spare on the `CMC`, were wired to the Rotational Hand Controller (`RHC`) counters (`Q-RHCCTR`, `P-RHCCTR`, `R-RHCCTR`) in the `LM` (`ERASABLE_ASSIGNMENTS.agc`, [[REF-MEM-001]]). Optics drive channels (`014`) controlled a sextant/scanning telescope in the `CM`, whereas in the `LM` they coordinated with the Alignment Optical Telescope (`AOT`) and Landing/Rendezvous Radars.

This clean separation between a **standardized hardware core** and **mission-specialized rope software + harness wiring** is explored in detail in the next note.

## Knowledge Graph Links

- **Related Notes:** [[Command Module vs Lunar Module Computing Environments]] | [[PGNCS Sensors and Engine Interfaces]] | [[Ground Computing RTCC and MSFN Integration]]
- **Missions:** [[Apollo 8]] | [[Apollo 10]] | [[Apollo 11]] | [[Apollo 13]]
