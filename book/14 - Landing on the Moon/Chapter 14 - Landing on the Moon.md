---
title: Chapter 14 - Landing on the Moon
aliases:
  - Chapter 14
  - Apollo 11 Powered Descent
tags:
  - apollo
  - apollo-11
  - powered-descent
  - luminary099
  - p63
  - p64
  - p66
type: chapter-index
chapter: 14
section: 14 - Landing on the Moon
systems:
  - AGC
  - PGNCS
  - IMU
  - DSKY
  - Apollo-LM
  - Ground
status: verified
order: 1
prev: "[[Control Loop Stability Sample Rates and Bending Modes]]"
next: "[[Powered Descent Initiation and Landing Radar]]"
sources:
  - REF-AGC-002
  - REF-NASA-001
  - REF-A11-001
  - REF-A11-002
---

# Chapter 14 — Landing on the Moon

---
**Navigation:** [[Table of Contents]] | [[Chapter 14 - Landing on the Moon]] | Prev: [[Control Loop Stability Sample Rates and Bending Modes]] | Next: [[Powered Descent Initiation and Landing Radar]]
**Related:** [[Apollo 11]] | [[Apollo 11 Powered Descent]] | [[Powered Descent Guidance P63-P66]] | [[Allan Klumpp]]
**Sources & Docs:** [[REF-AGC-002]] | [[REF-NASA-001]] | [[REF-A11-001]] | [[REF-A11-002]] | [THE_LUNAR_LANDING.agc](../../reference/source/agc/virtualagc-Luminary099/THE_LUNAR_LANDING.agc)

---

Every preceding subsystem in the Lunar Module's Primary Guidance, Navigation, and Control System (PGNCS)—the inertial measurement unit, the 2.048 MHz Block II computer, the fixed core-rope memory, the priority-preemptive Executive, the `WAITLIST` delta-queue, and the Digital Autopilot—converged on a twelve-minute trajectory on July 20, 1969: the powered descent of LM-5 *Eagle* from a 50,000-foot perilune to Tranquility Base. Unlike orbital coast or midcourse corrections, powered lunar landing left no margin for ground-computed retargeting once descent propellant began flowing. The Lunar Module Guidance Computer (LGC), running `Luminary 1A` build `099` (`Luminary099`), had to close a real-time guidance, navigation, throttle, and attitude-control loop every two seconds—and every one second during terminal descent—while integrating accelerometer pulses, filtering Doppler velocity and slant-range measurements from the Landing Radar, driving cockpit displays, and fielding astronaut inputs without ever dropping flight control.

![[Apollo-11-Eagle-Lunar-Orbit-AS11-44-6581.jpg|650]]

**Figure 14.1:** Lunar Module LM-5 *Eagle* photographed from Command Module *Columbia* by Michael Collins in lunar orbit on July 20, 1969, prior to Powered Descent Initiation, with landing gear deployed and RCS thruster quads visible. *Provenance:* NASA photograph `AS11-44-6581` / `GPN-2000-001210`, see [[REF-IMG-016]].

## Architectural Overview of the Descent State Machine

In `Luminary099`, lunar landing is not a single monolithic loop. Instead, [[Allan Klumpp]] and the MIT Instrumentation Laboratory descent team partitioned powered descent into numbered mission programs (`P63`, `P64`, `P65`, `P66`, `P67`, and post-touchdown `P68`) backed by a compact phase-indexed dispatch table in [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc). An integer register `WCHPHASE` selects the active guidance regime (`-1` for `IGNALG` pre-ignition targeting, `0` for `BRAKQUAD` in `P63`, `1` for `APPRQUAD` in `P64`, and `2` for `VERTICAL` in `P65`/`P66`/`P67`), while `WCHVERT` distinguishes automatic vertical descent (`P65`), semiautomatic Rate-of-Descent (`P66`), and full manual throttle (`P67`).

```mermaid
flowchart TD
    P63["P63 Braking Phase (WCHPHASE = 0)"] -->|"TTF <= TCGFAPPR (~2 min before site)"| P64["P64 Approach & LPD (WCHPHASE = 1)"]
    P64 -->|"TTF <= TCGFVERT (auto)"| P65["P65 Auto Terminal Descent (WCHVERT = -2)"]
    P64 -->|"Attitude Hold + ROD switch click"| P66["P66 Semiautomatic ROD (WCHVERT = 0)"]
    P65 -->|"Attitude Hold + ROD switch click"| P66
    P66 -->|"Manual Throttle discrete (Chan 30 bit 5)"| P67["P67 Manual Control (WCHVERT = +10)"]
    P66 -->|"Lunar Contact light -> Engine Stop -> V37E 68E"| P68["P68 Landing Confirmation"]
```

> [!IMPORTANT]
> **What Apollo 11 Actually Flew (`P63`, `P64`, `P66`, `P68` — Not `P65`):** Although `Luminary099` implemented `P65` as an automatic terminal vertical landing program (`P65VERT`) and `P67` as a fully manual throttle fallback, Apollo 11 never executed `P65` to touchdown. As documented in the *Apollo 11 Mission Report* (`MSC-00171`) and air-to-ground transcripts [[REF-NASA-001]], [[REF-A11-001]], Neil Armstrong switched from `P64` automatic approach directly into `P66` semiautomatic Rate-of-Descent (`ROD`) mode using the Attitude Hold discrete and translational hand-controller inputs to fly past a boulder-strewn crater ("West" Crater) and land manually with `P66` managing vertical rate.

![[Apollo-11-Powered-Descent-Profile-P63-P66.svg|650]]

**Figure 14.2:** Apollo 11 powered descent profile showing Powered Descent Initiation (`PDI`), `P63` braking phase, `P64` approach phase with Landing Point Designator (`LPD`) visibility, and Armstrong's transition to `P66` semiautomatic Rate-of-Descent (`ROD`) for touchdown rather than `P65` automatic terminal descent. *Provenance:* Original architectural diagram derived from `Luminary099` (`THE_LUNAR_LANDING.agc`, `LUNAR_LANDING_GUIDANCE_EQUATIONS.agc`) and `MSC-00171`, see [[REF-IMG-021]].

## Chapter Roadmap

1. **[[Powered Descent Initiation and Landing Radar]]**: Traces `P63LM` pre-ignition targeting (`IGNALG`), `BURN,_BABY,_BURN` ullage and throttle-up, `SERVICER` (`AVERAGE G`), and Landing Radar altitude/velocity incorporation via `RADAR_LEADIN_ROUTINES.agc` and `SERVICER.agc`.
2. **[[P63 Braking Phase Guidance]]**: Derives the quartic polynomial / quadratic acceleration guidance law (`QUADGUID`), the cubic `TTF/8` time-to-go Newton solver (`ROOTPSRS`), and the 10%–94% engine throttle servo (`THROTTLE_CONTROL_ROUTINES.agc`).
3. **[[P64 Approach Phase and Landing Point Designator]]**: Explains `STARTP64`, window-pointing vector calculation (`EXNORM`), Landing Point Designator (`LPD`) elevation/azimuth angle generation (`LOOKANGL`), and `RUPT10`/`PITFALL` hand-controller redesignations (`REDESIG`).
4. **[[P65 Auto Terminal vs P66 Semiautomatic ROD on Apollo 11]]**: Compares `P65VERT`, `P66VERTA`/`RODCOMP`, and `P67VERT` inside `GUILDENSTERN` (`R13`), verifying from primary flight records why `P66` was selected over `P65` on Apollo 11.
5. **[[Touchdown Engine Shutdown and Transcript Correlation]]**: Correlates the final 90 seconds of descent—`CONTACT LIGHT`, engine shutdown, `LANDJUNK` (`P68`), and DSKY `V06N68`/`V06N60` readouts—against `MSC-00171` and the Apollo 11 voice loop.

---
**Navigation:** [[Table of Contents]] | [[Chapter 14 - Landing on the Moon]] | Prev: [[Control Loop Stability Sample Rates and Bending Modes]] | Next: [[Powered Descent Initiation and Landing Radar]]
**Related:** [[Chapter 15 - The Apollo 11 Computer Alarms]] | [[Landing Point Designator]] | [[REFSMMAT]]
**Sources & Docs:** [[REF-AGC-002]] | [[REF-NASA-001]] | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc)
