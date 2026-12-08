---
title: Docking and Comanche055 CM Coordination
aliases:
  - Docking and CM Coordination
  - Comanche055 Rendezvous
  - P72-P76 Passive Coordination
tags:
  - apollo
  - apollo-11
  - docking
  - rendezvous
  - comanche055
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
order: 4
prev: "[[P20-P35 CSI CDH and TPI Rendezvous Sequence]]"
next: "[[Trans-Earth Injection and Atmospheric Reentry Guidance]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-NASA-001
  - REF-A11-001
---

# Docking and Comanche055 CM Coordination

---
**Navigation:** [[Table of Contents]] | [[Chapter 16 - Ascent and Rendezvous]] | Prev: [[P20-P35 CSI CDH and TPI Rendezvous Sequence]] | Next: [[Trans-Earth Injection and Atmospheric Reentry Guidance]]
**Related:** [[Comanche055 Overview]] | [[Command Module vs Lunar Module Computing Environments]] | [[Rendezvous Navigation P20]]
**Sources & Docs:** [[REF-AGC-001]] | [[REF-AGC-002]] | [[REF-NASA-001]] | [P20-P25.agc](../../reference/source/agc/virtualagc-Comanche055/P20-P25.agc) | [P76.agc](../../reference/source/agc/virtualagc-Comanche055/P76.agc)

---

Rendezvous was never a solo Lunar Module performance. Throughout *Eagle*'s ascent and coelliptic closure, Michael Collins in *Columbia* ran `Comanche055` (`Colossus 2A`) in parallel—independently tracking the LM through optical sextant sightings, computing mirror-image rendezvous solutions, and coordinating attitude for final docking.

## Dual-Vehicle Tracking and State Synchronization (`P20`, `SXTMARK`, and `P76`)

Because the Command and Service Module (`CSM`) carried **no Rendezvous Radar**, `Comanche055` relied on its optical **Scanning Telescope (`SCT`) and Sextant (`SXT`)** coupled to `SXTMARK.agc` and [P20-P25.agc](../../reference/source/agc/virtualagc-Comanche055/P20-P25.agc):
- Collins selected `P20` on the CM DSKY, sighted *Eagle*'s flashing tracking beacon through the sextant trunnion and shaft optics against the inertial star background, and pressed the `MARK` button (`MARKRUPT`), latching `CDUT`/`CDUS` and `PIPTIME` into the CM's Kalman filter (`MEASUREMENT_INCORPORATION.agc`).
- Whenever *Eagle* performed an active burn (`CSI`, `CDH`, `TPI`, `TPM`), the LM computed the burn in `P32`–`P35` and executed it in `P40`/`P41`. So *Columbia*'s state vector of the LM would not lag behind by the imparted $\Delta \mathbf{v}$, the ground or Collins entered that $\Delta \mathbf{v}$ into `Comanche055`'s **`P76` (Target Delta-V Program)** ([P76.agc](../../reference/source/agc/virtualagc-Comanche055/P76.agc)), which integrated the LM's state vector forward to `TIG` and added the $\Delta \mathbf{v}$ vector to *Columbia*'s internal model of *Eagle*'s orbit!
- Conversely, had *Eagle*'s propulsion failed after insertion, `Comanche055` contained **`P72` (`CSI`), `P73` (`CDH`), `P74` (`TPI`), and `P75` (`TPM`)** ([P32-P33,_P72-P73.agc](../../reference/source/agc/virtualagc-Comanche055/P32-P33,_P72-P73.agc), [P34-P35,_P74-P75.agc](../../reference/source/agc/virtualagc-Comanche055/P34-P35,_P74-P75.agc))—identical concentric targeting programs configured with `ACTIVE VEHICLE FLAG` set to the CSM so *Columbia* could fly down to rescue *Eagle*.

## Terminal Braking, Docking, and Handover (`127:36`–`128:03` GET)

As *Eagle* closed inside ~1 mile during the `TPI`–`TPF` terminal phase, radar range-rate noise became secondary to visual cues through the Crewman Optical Alignment Sight (`COAS`). Both vehicles transitioned into terminal braking (`R31` range/range-rate display on the DSKY, manual RCS translation), terminated `P20` (`V56E` or `V37E 00E`) to release radar pointing, and established stationkeeping roughly 100 feet apart.

With *Columbia*'s Digital Autopilot holding a crisp inertial docking attitude (using `R60` / `P00` attitude hold while *Eagle* transitioned to `ATT HOLD` and free drift at contact), Armstrong and Collins aligned the probe-and-drogue docking mechanism and achieved hard dock at `128:03:00` GET (`19:35:00` UTC, July 21, 1969, per `MSC-00171` Table 3-I) [[REF-NASA-001]], [[REF-A11-001]]. After crew and lunar-sample transfer, *Eagle*'s ascent stage was undocked and jettisoned at `130:09:31.2` GET, leaving `Comanche055` as the sole flight computer responsible for returning the crew to Earth.

---
**Navigation:** [[Table of Contents]] | [[Chapter 16 - Ascent and Rendezvous]] | Prev: [[P20-P35 CSI CDH and TPI Rendezvous Sequence]] | Next: [[Trans-Earth Injection and Atmospheric Reentry Guidance]]
**Related:** [[Comanche055 Overview]] | [[Command Module vs Lunar Module Computing Environments]] | [[DSKY Verbs Nouns and Programs Reference]]
**Sources & Docs:** [[REF-AGC-001]] | [[REF-AGC-002]] | [[REF-NASA-001]] | [P20-P25.agc](../../reference/source/agc/virtualagc-Comanche055/P20-P25.agc) | [P76.agc](../../reference/source/agc/virtualagc-Comanche055/P76.agc)
