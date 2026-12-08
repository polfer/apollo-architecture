---
title: Chapter 16 - Ascent and Rendezvous
aliases:
  - Chapter 16
  - Ascent and Rendezvous
tags:
  - apollo
  - apollo-11
  - ascent
  - rendezvous
  - reentry
  - luminary099
  - comanche055
type: chapter-index
chapter: 16
section: 16 - Ascent and Rendezvous
systems:
  - AGC
  - PGNCS
  - IMU
  - DSKY
  - Apollo-LM
  - Apollo-CM
  - Ground
status: verified
order: 1
prev: "[[Ground Call Bales Garman and Modern Backpressure]]"
next: "[[P12 Lunar Ascent and Orbit Insertion]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-NASA-001
  - REF-A11-001
---

# Chapter 16 — Ascent and Rendezvous

---
**Navigation:** [[Table of Contents]] | [[Chapter 16 - Ascent and Rendezvous]] | Prev: [[Ground Call Bales Garman and Modern Backpressure]] | Next: [[P12 Lunar Ascent and Orbit Insertion]]
**Related:** [[Apollo 11]] | [[Rendezvous Navigation P20]] | [[Lambert Orbital Targeting]] | [[Rendezvous Conic Targeting]]
**Sources & Docs:** [[REF-AGC-001]] | [[REF-AGC-002]] | [[REF-NASA-001]] | [P12.agc](../../reference/source/agc/virtualagc-Luminary099/P12.agc) | [P61-P67.agc](../../reference/source/agc/virtualagc-Comanche055/P61-P67.agc)

---

Landing on the Moon was only half of the engineering problem defined by Lunar Orbit Rendezvous (`LOR`). *Eagle*'s ascent stage—carrying two astronauts, 21.55 kg of lunar samples, a fixed-thrust 3,500-lbf Ascent Propulsion System (`APS`) engine, and no throttle—still had to lift off from a stationary, tilted surface pad, insert into a precise coplanar lunar orbit, execute a multi-burn concentric rendezvous sequence with *Columbia* (`Comanche055`), dock, and transfer the crew before *Columbia* fired its Service Propulsion System (`SPS`) for Trans-Earth Injection (`TEI`) and guided atmospheric entry at 36,000 ft/s.

![[Apollo-11-Ascent-Rendezvous-AS11-44-6642.jpg|650]]

**Figure 16.1:** *Eagle*'s ascent stage rising above Mare Smythii toward Command Module *Columbia* after Apollo 11's `P12` ascent and `P20`/`P32`–`P35` rendezvous sequence, photographed by Michael Collins on July 21, 1969. *Provenance:* NASA photograph `AS11-44-6642`, see [[REF-IMG-018]].

## Mission Architecture Across Two Independent Spacecraft Computers

Unlike powered descent—where `Luminary099` controlled one vehicle against a known lunar surface target—ascent, rendezvous, and return-to-Earth split guidance and navigation across **two distinct Block II AGCs**:

```mermaid
flowchart TD
    LMP12["LM Luminary099: P12 Lunar Ascent (APS)"] -->|"Orbit Insertion (9 x 45 nm)"| LMP20["LM P20 + RR Marks (Updates State)"]
    LMP20 -->|"Concentric Flight Plan"| LMP32["P32 CSI -> P33 CDH -> P34 TPI -> P35 TPM"]
    CMP20["CM Comanche055: P20 + Sextant (SXT) Marks"] -->|"Mirror-image P72/P73/P74/P75 & P76 Target Delta-V"| CMP37["P30/P40 TEI Burn (SPS)"]
    LMP32 -->|"Visual Braking & Docking"| DOCK["Docking & Crew Transfer"]
    DOCK --> CMP37
    CMP37 -->|"Translunar Coast & Entry Corridor"| CMP61["CM P61-P67 Guided Atmospheric Reentry"]
```

On Apollo 11, *Eagle* acted as the **active rendezvous vehicle** (`P32`–`P35` computing burns executed via `P40`/`P41`), while *Columbia* ran passive tracking (`P20`) and backup mirror programs (`P72`–`P75`) ready to rescue *Eagle* if the LM lost propulsion after insertion. Once the crew transferred and jettisoned *Eagle*'s ascent stage, `Comanche055` took sole onboard responsibility for Trans-Earth Injection (`P30`/`P40`) and the bank-angle-modulated lifting reentry (`P61`–`P67`).

## Chapter Roadmap

1. **[[P12 Lunar Ascent and Orbit Insertion]]**: Traces `P12LM` and `ASCENT_GUIDANCE.agc` in `Luminary099`—vertical rise (`V(TIPOVER)`), pitch-over, closed-loop linear-tangent steering (`ATMAG` / `ASCENT`), effective gravity `GEFF`, and `APS` tail-off compensation.
2. **[[P20-P35 CSI CDH and TPI Rendezvous Sequence]]**: Walks through `P20` automatic Rendezvous Radar tracking marks, the Concentric Flight Plan (`P32` Coelliptic Sequence Initiation, `P33` Constant Delta Height, `P34` Transfer Phase Initiation, `P35` Midcourse), and conic/Lambert targeting.
3. **[[Docking and Comanche055 CM Coordination]]**: Examines final braking, docking (`R03` / `P20` termination), `Comanche055` optical sextant marks (`SXTMARK`), passive-vehicle target updates (`P76`), and dual-AGC state synchronization.
4. **[[Trans-Earth Injection and Atmospheric Reentry Guidance]]**: Covers `Comanche055`'s `P30`/`P37`/`P40` Trans-Earth Injection and the `P61`–`P67` reentry state machine (`CM_ENTRY_DIGITAL_AUTOPILOT.agc`, `REENTRY_CONTROL.agc`) modulating lift-vector roll to steer inside a narrow atmospheric corridor.

---
**Navigation:** [[Table of Contents]] | [[Chapter 16 - Ascent and Rendezvous]] | Prev: [[Ground Call Bales Garman and Modern Backpressure]] | Next: [[P12 Lunar Ascent and Orbit Insertion]]
**Related:** [[Chapter 17 - The Abort Guidance System]] | [[Rendezvous Navigation P20]] | [[Comanche055 Overview]]
**Sources & Docs:** [[REF-AGC-001]] | [[REF-AGC-002]] | [[REF-NASA-001]] | [ASCENT_GUIDANCE.agc](../../reference/source/agc/virtualagc-Luminary099/ASCENT_GUIDANCE.agc)
