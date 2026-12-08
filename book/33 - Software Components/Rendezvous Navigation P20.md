---
title: Rendezvous Navigation P20
aliases:
  - P20
  - P20-P25
  - Rendezvous Navigation
tags:
  - apollo
  - agc
  - rendezvous
  - p20
  - radar
  - kalman-filter
type: software-component
chapter: null
section: 33 - Software Components
systems:
  - AGC
  - PGNCS
  - Apollo-CM
  - Apollo-LM
status: verified
---

# Rendezvous Navigation (`P20`)

**Navigation:** [[Software Map of Content]] | [[Missions Map of Content]] | [[Bibliography Index]]

## Purpose & Multi-Program Architecture

Implemented in [Luminary099 P20-P25.agc](../../reference/source/agc/Luminary099/P20-P25.agc) and [Comanche055 P20-P25.agc](../../reference/source/agc/Comanche055/P20-P25.agc), **`P20` (Rendezvous Navigation)** runs continuously in the background alongside orbital maneuver programs (`P32`–`P35`, `P40`–`P41`, `P72`–`P75`) to refine the active and passive vehicles' relative orbital state vectors ([[REF-AGC-001]], [[REF-AGC-002]]).

## Subroutines & Sensor Integration

- **`R61` / `R63` (Preferred Tracking Attitude)**: Points the spacecraft (LM [[Rendezvous and Landing Radar|Rendezvous Radar]] or CM optical sextant/VHF) toward the target spacecraft line of sight.
- **`R21` / `R23` / `R24` (Radar Acquisition & Designate)**: Commands `CDUTCMD`/`CDUSCMD` to slew the RR antenna toward the predicted CSM line of sight, entering auto-track (`Channel 12` bit `14`) or hexagonal search (`R24`) if lock is lost ([[REF-AGC-002]]).
- **`R22` (Measurement Incorporation)**: Samples RR range, range-rate (`RNRAD`), shaft/trunnion angles (`CDUS`/`CDUT`), and IMU gimbal angles (`CDUX/Y/Z`) with `SAMPTIME`, computes measurement geometry `BVECTOR` and residual `DELTAQ`, and invokes `INCORP1` (the [[Battin Recursive Kalman Filter]]) to update the state vector and `6×6` / `9×9` `W`-matrix ([[REF-AGC-002]]).
- **Restart Group `2` Preservation**: Notice in `FRESH_START_AND_RESTART.agc` (`RENDV00`/`RENDN00`) that `V37` major-mode changes carefully preserve `PHASE2` while transitioning between `P20` and `P30`–`P40` rendezvous burns so ongoing radar navigation is not discarded ([[REF-AGC-002]]).

## Key Connections

- **Algorithms & Hardware:** [[Battin Recursive Kalman Filter]], [[Rendezvous Conic Targeting]], [[Lambert Orbital Targeting]], [[Rendezvous and Landing Radar]]
- **People & Missions:** [[Richard Battin]], [[Hugh Blair-Smith]], [[Apollo 10]], [[Apollo 11]]
