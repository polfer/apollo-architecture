---
title: P20-P35 CSI CDH and TPI Rendezvous Sequence
aliases:
  - P20-P35 Rendezvous
  - CSI CDH TPI
  - Concentric Flight Plan
tags:
  - apollo
  - apollo-11
  - rendezvous
  - p20
  - p32
  - p33
  - p34
  - p35
  - luminary099
type: technical-note
chapter: 16
section: 16 - Ascent and Rendezvous
systems:
  - AGC
  - PGNCS
  - DSKY
  - Apollo-LM
  - Apollo-CM
status: verified
order: 3
prev: "[[P12 Lunar Ascent and Orbit Insertion]]"
next: "[[Docking and Comanche055 CM Coordination]]"
sources:
  - REF-AGC-002
  - REF-NASA-001
  - REF-A11-001
---

# P20-P35 CSI CDH and TPI Rendezvous Sequence

---
**Navigation:** [[Table of Contents]] | [[Chapter 16 - Ascent and Rendezvous]] | Prev: [[P12 Lunar Ascent and Orbit Insertion]] | Next: [[Docking and Comanche055 CM Coordination]]
**Related:** [[Rendezvous Navigation P20]] | [[Rendezvous Conic Targeting]] | [[Lambert Orbital Targeting]] | [[Battin Recursive Kalman Filter and Radar Updates]]
**Sources & Docs:** [[REF-AGC-002]] | [[REF-NASA-001]] | [P20-P25.agc](../../reference/source/agc/virtualagc-Luminary099/P20-P25.agc) | [P32-P35,_P72-P75.agc](../../reference/source/agc/virtualagc-Luminary099/P32-P35,_P72-P75.agc) | [P34-P35,_P74-P75.agc](../../reference/source/agc/virtualagc-Luminary099/P34-P35,_P74-P75.agc)

---

Orbit insertion placed *Eagle* into an elliptical `9.4 × 47.2` nm orbit well below and behind *Columbia*'s near-circular `60` nm orbit. To close the gap safely with predictable visual geometry, Apollo used the **Concentric Flight Plan**—a standardized four-maneuver architecture executed by `Luminary099` programs `P20`, `P32`, `P33`, `P34`, and `P35` (with `P40`/`P41` executing each burn).

## `P20` Continuous Rendezvous Tracking and Kalman Updates

Selected immediately after insertion via `V37E 20E`, `PROG20` in [P20-P25.agc](../../reference/source/agc/virtualagc-Luminary099/P20-P25.agc) orchestrated the Rendezvous Radar (`RR`) as an autonomous background sensor loop:
1. **Pointing & Lock-On**: `LS201` computed the line-of-sight (`LOS`) vector from *Eagle* to *Columbia* (`R_CSM - R_LM`), `R61LEM` rotated the LM into its preferred radar-tracking attitude (keeping the +Z or +X radar envelope unobstructed), and `R21LEM` drove the RR shaft and trunnion gimbals to acquire and lock onto *Columbia*'s transponder.
2. **Automatic 1-Minute Marks (`R22LEM`)**: Once `TRACKFLG` and `UPDATFLG` were set, `P20` automatically sampled range, range-rate, shaft angle, and trunnion angle roughly **once per minute**, incrementing `TRKMKCNT` and feeding [[Battin Recursive Kalman Filter and Radar Updates|Battin's sequential square-root Kalman filter]] (`KALMAN_FILTER.agc` / `MEASUREMENT_INCORPORATION.agc`) to refine either the LM or CSM state vector (`VEHUPFLG`). Notice from `P32-P35,_P72-P75.agc` assumption (8) that ground state-vector uplinks (`P27`) were locked out while `P20` automatic radar updating was active, preventing stale ground vectors from clobbering high-precision relative radar measurements.

## The Four Concentric Maneuvers (`P32`–`P35`)

```mermaid
flowchart LR
    INS["Ascent Insertion (9.4 x 47.2 nm)"] -->|"Half-orbit coast to apolune"| CSI["P32: CSI (Coelliptic Sequence Initiation, horizontal DV)"]
    CSI -->|"Coast to next apsis"| CDH["P33: CDH (Constant Delta Height, ~15 nm below CM)"]
    CDH -->|"Catch-up in coelliptic orbit (LOS angle E = 26.6 deg)"| TPI["P34: TPI (Transfer Phase Initiation, Lambert aimpoint)"]
    TPI -->|"~45 min intercept arc (130-140 deg)"| TPM["P35: TPM (Midcourse Correction)"]
    TPM --> BRK["Visual Braking & Stationkeeping"]
```

| Program | Name | Primary Source File | Orbital Geometry & Goal |
| :--- | :--- | :--- | :--- |
| **`P32`** | **Coelliptic Sequence Initiation (`CSI`)** | [P32-P35,_P72-P75.agc](../../reference/source/agc/virtualagc-Luminary099/P32-P35,_P72-P75.agc) | Fired horizontally (`LV` frame) at first apolune (~47 nm) to raise perilune and establish a specific phase/altitude relationship such that `CDH` can circularize into a coelliptic orbit at a preset `TPI` elevation angle `E` |
| **`P33`** | **Constant Delta Height (`CDH`)** | [P32-P35,_P72-P75.agc](../../reference/source/agc/virtualagc-Luminary099/P32-P35,_P72-P75.agc) | Fired at the apsis after `CSI` (minimum 10 min after `CSI` and 10 min before `TPI`) to match orbital eccentricity and hold a **constant altitude difference** (~15 nm below *Columbia*) |
| **`P34`** | **Transfer Phase Initiation (`TPI`)** | [P34-P35,_P74-P75.agc](../../reference/source/agc/virtualagc-Luminary099/P34-P35,_P74-P75.agc) | Fired when the CSM rose to a prescribed **line-of-sight elevation angle `E` (~26.6°)** above the LM's local horizontal, solving a conic/Lambert two-point boundary problem (`INITVEL`) over a `CENTANG` (~130°–140°) transfer arc to intercept *Columbia* |
| **`P35`** | **Transfer Phase Midcourse (`TPM`)** | [P34-P35,_P74-P75.agc](../../reference/source/agc/virtualagc-Luminary099/P34-P35,_P74-P75.agc) | Solved `INITVEL` mid-transfer using fresh `P20` RR tracking marks to null out dispersion errors before terminal braking |

Inspecting `P32-P35,_P72-P75.agc` and `P34-P35,_P74-P75.agc` highlights how tightly MIT guarded orbital safety:
- Both `P32` and `P33` enforced minimum `10-minute` separation constraints between `CSI`, `CDH`, and `TPI`, and rejected any maneuver solution whose resulting lunar pericenter fell below **`35,000 ft`** (`85 nm` in Earth orbit).
- On Apollo 11 (`MSC-00171` Table 3-I), *Eagle* executed `CSI` at `125:19:36` GET (`51.5 ft/s` RCS burn), `CDH` at `126:17:49.6` GET (`19.9 ft/s` RCS burn), and `TPI` at `127:03:51.8` GET (`24.9 ft/s` RCS burn), followed by small `TPM` and visual braking maneuvers—bringing *Eagle* cleanly to stationkeeping alongside *Columbia* [[REF-NASA-001]], [[REF-A11-001]].

---
**Navigation:** [[Table of Contents]] | [[Chapter 16 - Ascent and Rendezvous]] | Prev: [[P12 Lunar Ascent and Orbit Insertion]] | Next: [[Docking and Comanche055 CM Coordination]]
**Related:** [[Rendezvous Navigation P20]] | [[Lambert Orbital Targeting]] | [[Rendezvous Conic Targeting]]
**Sources & Docs:** [[REF-AGC-002]] | [[REF-NASA-001]] | [P20-P25.agc](../../reference/source/agc/virtualagc-Luminary099/P20-P25.agc) | [P32-P35,_P72-P75.agc](../../reference/source/agc/virtualagc-Luminary099/P32-P35,_P72-P75.agc) | [P34-P35,_P74-P75.agc](../../reference/source/agc/virtualagc-Luminary099/P34-P35,_P74-P75.agc)
