---
title: Chapter 02 - Spacecraft Systems
aliases:
  - Chapter 02
  - Spacecraft Systems
tags:
  - apollo
  - spacecraft-systems
  - pgncs
  - agc
  - ags
type: chapter-index
chapter: 2
section: 02 - Spacecraft Systems
systems:
  - AGC
  - AGS
  - PGNCS
  - IMU
  - Apollo-CM
  - Apollo-LM
  - Ground
status: verified
order: 1
prev: "[[SWaP-C Constraints and Block I to Block II Evolution]]"
next: "[[Apollo Mission Architecture Overview]]"
sources:
  - REF-NASA-001
  - REF-NASA-002
  - REF-HIST-001
---

# Chapter 02: Spacecraft Systems

**Navigation:** [[Table of Contents]] | [[Chapter 02 - Spacecraft Systems]] | Prev: [[SWaP-C Constraints and Block I to Block II Evolution]] | Next: [[Apollo Mission Architecture Overview]]
**Related:** [[Chapter 01 - Historical Context]] | [[Chapter 03 - Computer Hardware]] | [[Architecture at a Glance]]
**Sources & Docs:** [[REF-NASA-001]] | [[REF-NASA-002]] | [[REF-HIST-001]] | [MSC-00171_Apollo_11_Mission_Report.pdf](../../reference/documents/MSC-00171_Apollo_11_Mission_Report.pdf)

---

An onboard flight computer is never an isolated processor sitting on a desk; it is the central nervous system of a distributed electromechanical vehicle. Before descending into the gate-level electronics of the Block II `AGC` in [[Chapter 03 - Computer Hardware]], we must map the two spacecraft it controlled—the **Command and Service Module (`CSM`)** and the **Lunar Module (`LM`)**—and the global ground tracking network that fed them state vectors.

Although the Command Module Computer (`CMC`) and Lunar Module Guidance Computer (`LGC`) shared identical Block II `AGC` hardware, they lived inside radically different electrical, thermal, sensor, and propulsion environments ([[REF-HIST-001]], [[REF-NASA-001]]). Even more remarkably, the Apollo computing architecture implemented **heterogeneous defense-in-depth**: three independent digital guidance architectures operated simultaneously across a lunar mission—the Saturn V Instrument Unit's `LVDC` during boost, the twin `AGC` computers (`CMC` and `LGC`) for primary spacecraft navigation and control, and TRW's `MARCO 4418` Abort Guidance System (`AGS`) inside the Lunar Module—backed by Houston's `IBM System/360 Model 75` Real-Time Computer Complex (`RTCC`) ([[REF-NASA-002]], [[REF-NASA-003]]).

![[Apollo-11-Saturn-V-Launch-S69-39526.jpg|650]]
**Figure 2.1:** Liftoff of Apollo 11 (`AS-506`) on July 16, 1969, carrying four distinct flight computers aloft: the Saturn V `LVDC` in the S-IVB Instrument Unit, the Command Module Block II `AGC`, the Lunar Module Block II `AGC`, and the Lunar Module `AGS`. *Provenance:* NASA photograph `S69-39526`, public domain, see [[REF-IMG-014]].

## Reading Sequence

1. [[Apollo Mission Architecture Overview]] — The Lunar Orbit Rendezvous (`LOR`) profile, mission phases from launch to splashdown, and how four independent computing systems partitioned flight authority across those phases.
2. [[Command Module vs Lunar Module Computing Environments]] — Hardware/software symmetry (`Comanche055` vs. `Luminary099`) versus stark differences in thermal cooling, power (`fuel cells` vs. `batteries`), DSKY count, optical/radar sensors, and `SCS`/`AGS` backups.
3. [[PGNCS Sensors and Engine Interfaces]] — How the `AGC` talked to the Inertial Measurement Unit (`IMU`), Coupling Data Units (`CDUs`), Pulsed Integrating Pendulous Accelerometers (`PIPAs`), optical sextant/`AOT`, radars, and Reaction/Descent/Service engines.
4. [[Ground Computing RTCC and MSFN Integration]] — How the Manned Space Flight Network (`MSFN`) and Houston's five `IBM 360/75` mainframes in the `RTCC` tracked cislunar trajectories, uplinked state vectors (`UPRUPT`), and decoded `DOWNRUPT` telemetry.

## System Topology Across the Mission

```mermaid
flowchart TD
    Launch["Saturn V Boost (LVDC in Instrument Unit)"] --> TLI["Translunar Injection & Coast (CMC)"]
    TLI --> LOI["Lunar Orbit Insertion (CMC)"]
    LOI --> Undock["Undocking & Descent (LGC Primary + AGS Backup)"]
    Undock --> Surface["Lunar Surface Stay (LGC + Surface Alignment)"]
    Surface --> Ascent["Lunar Ascent & Rendezvous (LGC + CMC + AGS)"]
    Ascent --> TEI["Trans-Earth Injection & Reentry (CMC)"]
    RTCC["Ground RTCC (5x IBM 360/75) via MSFN"] -.->|"Uplink / Downlink Telemetry"| TLI
    RTCC -.->|"State Vectors & Monitoring"| Undock
    RTCC -.->|"Entry Corridor & Abort Solutions"| TEI
```

## Knowledge Graph Links

- **Spacecraft & Missions:** [[Apollo Command and Service Module]] | [[Apollo Lunar Module]] | [[Apollo 11]]
- **Software & Hardware:** [[Comanche055 Overview]] | [[Luminary099 Overview]] | [[IMU and CDU]] | [[Rendezvous and Landing Radar]]
- **Next Chapter:** [[Chapter 03 - Computer Hardware]]
