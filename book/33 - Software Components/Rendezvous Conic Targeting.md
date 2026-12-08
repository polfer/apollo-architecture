---
title: Rendezvous Conic Targeting
aliases:
  - Conic Subroutines
  - CSI CDH TPI Targeting
tags:
  - apollo
  - agc
  - algorithm
  - rendezvous
  - orbital-mechanics
type: algorithm
chapter: null
section: 33 - Software Components
systems:
  - AGC
  - AGS
  - PGNCS
  - Apollo-CM
  - Apollo-LM
status: verified
---

# Rendezvous Conic Targeting

**Navigation:** [[Software Map of Content]] | [[Missions Map of Content]] | [[Bibliography Index]]

## Apollo Coelliptic Rendezvous Sequence

After lunar ascent (`P12`), the Lunar Module entered a lower, faster orbit behind and below the Command Module. Apollo executed a standardized **coelliptic rendezvous sequence** implemented in [CONIC_SUBROUTINES.agc](../../reference/source/agc/Luminary099/CONIC_SUBROUTINES.agc), [P32-P35_P72-P75.agc](../../reference/source/agc/Luminary099/P32-P35_P72-P75.agc), and [P34-35_P74-75.agc](../../reference/source/agc/Luminary099/P34-35_P74-75.agc) (active LM `P32`–`P35` / passive rescue CM `P72`–`P75`) ([[REF-AGC-001]], [[REF-AGC-002]]):

1. **`P32`/`P72` — Concentric Sequence Initiation (`CSI`)**: Computes an impulsive burn at a specified ignition time (`N11`) placing the chaser into an orbit whose apoapsis/periapsis establishes a target altitude differential $\Delta h$ ahead of the Constant Delta Height (`CDH`) maneuver.
2. **`P33`/`P73` — Constant Delta Height (`CDH`)**: Computes a coplanar burn circularizing/matching apsidal rates so the chaser maintains constant altitude difference $\Delta h$ (typically `15 nmi`) below the target, ensuring a steady relative catch-up rate and predictable elevation angle.
3. **`P34`/`P74` — Terminal Phase Initiation (`TPI`)**: Triggers when the target reaches the desired optical/radar line-of-sight elevation angle (nominally `~26.6°`), invoking [[Lambert Orbital Targeting]] (`LAMBERT`) to place the chaser onto a direct intercept trajectory (`~1` orbit / `~45 min` transfer).
4. **`P35`/`P75` — Midcourse Corrections (`MCC`)**: Refines the `TPI` intercept using [[Rendezvous Navigation P20|P20]] radar/optical updates via [[Battin Recursive Kalman Filter]] before braking (`TPF`) and docking ([[REF-AGC-002]]).

## Conic Subroutines (`CONIC_SUBROUTINES.agc`)

The Interpreter library provides fast analytic two-body propagation (`KEPLER`, `TIME-THETA`, `TIME-RADIUS`, `APSES`, `RVBOTH`) using universal-variable $f$ and $g$ series—avoiding expensive numerical `ENKE`/`COWELL` N-body integration during rapid iterative targeting loops, while reserving full precision numerical integration (`ORBITAL_INTEGRATION.agc`) for final burn execution ([[REF-AGC-002]], [[REF-DOC-008]]).

## Key Connections

- **Algorithms & Programs:** [[Lambert Orbital Targeting]], [[Rendezvous Navigation P20]], [[Battin Recursive Kalman Filter]]
- **People & Missions:** [[Richard Battin]], [[Apollo 11 Crew - Armstrong Aldrin Collins]], [[Apollo 10]], [[Apollo 11]]
