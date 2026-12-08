---
title: Chapter 12 - Navigation and Guidance
aliases:
  - Apollo Navigation and Guidance
  - PGNCS Navigation
tags:
  - apollo
  - agc
  - navigation
  - guidance
  - pgncs
type: chapter-index
chapter: 12
section: 12 - Navigation and Guidance
systems:
  - AGC
  - IMU
  - PGNCS
  - Apollo-CM
  - Apollo-LM
status: verified
order: 1
prev: "[[Astronaut DSKY Workflows and Human Factors]]"
next: "[[IMU Gimbals Gyroscopes Accelerometers and REFSMMAT]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-GNC-001
  - REF-GNC-003
  - REF-NASA-002
---

# Chapter 12: Inertial Navigation, Filtering, and Orbital Guidance

**Navigation:** [[Table of Contents]] | Prev: [[Astronaut DSKY Workflows and Human Factors]] | Next: [[IMU Gimbals Gyroscopes Accelerometers and REFSMMAT]]
**Related:** [[PGNCS Sensors and Engine Interfaces]] | [[Battin Recursive Kalman Filter]] | [[Lambert Orbital Targeting]] | [[Chapter 13 - Flight Control]]
**Sources & Docs:** [[REF-GNC-001]] | [[REF-GNC-003]] | [[REF-AGC-002]] | [SERVICER.agc](../../reference/source/agc/Luminary099/SERVICER.agc) | [ORBITAL_INTEGRATION.agc](../../reference/source/agc/Luminary099/ORBITAL_INTEGRATION.agc)

---

## From Raw Sensor Pulses to Lunar Orbit Targeting

Once the operating system (`Chapter 08`), interrupt machinery (`Chapter 09`), fault-recovery kernel (`Chapter 10`), and crew interface (`Chapter 11`) are in place, what mathematics actually ran inside the 36-kiloword core rope to guide Apollo to the Moon and back?

In `PGNCS` (Primary Guidance, Navigation, and Control System), **Navigation** answers *"Where am I and how fast am I moving?"* ($\mathbf{r}, \mathbf{v}$), while **Guidance** answers *"Which direction and how long should I fire the engine to reach my target?"* ($\mathbf{v}_g = \mathbf{v}_{\text{req}} - \mathbf{v}$). Both problems had to be solved on a 15-bit 1's complement fixed-point processor with no hardware floating-point unit—requiring algorithmic inventions by [[Richard Battin]], [[Charles Stark Draper]], [[David Hoag]], and MIT Instrumentation Laboratory teams that reshaped numerical astrodynamics ([[REF-GNC-001]], [[REF-GNC-003]], [[REF-NASA-002]]).

```mermaid
flowchart TD
    IMU["IMU (3 IRIG Gyros + 3 PIPAs + 3 CDUs)"] -->|"CDUX/Y/Z & PIPAX/Y/Z Counters"| SERV["SERVICER / 1/PIPA (Powered Flight) & AX*SR*T"]
    RAD["Rendezvous / Landing Radar & Optics Marks"] -->|"Range, Range-Rate, Shaft/Trunnion"| MEAS["MEASUREMENT_INCORPORATION (Battin W-Matrix Filter)"]
    SERV -->|"Delta-V in SM Frame + Gravity"| STATE["State Vector (RN, VN, RRECT, VRECT)"]
    MEAS -->|"DELTAX State Deviation"| STATE
    STATE -->|"Coasting Propagation"| ORB["ORBITAL_INTEGRATION (Encke Method + Oblateness)"]
    ORB -->|"Propagated R, V at TIG"| GUID["Targeting & Steering (CONIC / INITVEL Lambert / P63-P66)"]
    GUID -->|"Desired Attitude & Velocity-to-Be-Gained"| DAP["Chapter 13: Digital Autopilot (T5RUPT)"]
```

## Reading Order in This Chapter

1. **[[IMU Gimbals Gyroscopes Accelerometers and REFSMMAT]]** — How the three-gimballed Inertial Measurement Unit (`IMU`) isolates the stable member via three Integrating Rate Gyros (`IRIG`), measures non-gravitational velocity increments via Pulsed Integrating Pendulous Accelerometers (`PIPA`), reads gimbal angles via 15-bit `CDU`s, and aligns to `REFSMMAT`.
2. **[[Reference Coordinate Frames and State Vectors]]** — Basic Reference System (Earth-centered/Moon-centered inertial), Planetary Inertial (`RP-TO-R` / `R-TO-RP` with lunar libration `504LM`), Navigation Base (`NB`), Stable Member (`SM`), `CDUTRIG`/`AX*SR*T`, and fixed-point binary scaling (`B+29`/`B+27` m, `B+7`/`B+5` m/cs).
3. **[[Coasting Integration and Gravity Models]]** — Why naive Cowell numerical integration fails in 28-bit fixed-point over hours, how Encke's perturbation method (`ORBITAL_INTEGRATION.agc`) integrates only the *deviation* (`TDELTAV`, `TNUV`) from an analytic Keplerian reference (`RRECT`, `VRECT`), and how Earth/Moon harmonics (`OBLATE`) and solar/third-body gravity (`GAMCOMP`) are included.
4. **[[Battin Recursive Kalman Filter and Radar Updates]]** — Why classical covariance matrix $P = (I - K H) P$ loses positive-definiteness in 15/28-bit fixed-point, and how Battin's square-root `W`-matrix formulation (`INCORP1` / `INCORP2` in `MEASUREMENT_INCORPORATION.agc`) fuses Rendezvous Radar, optics marks, and Landing Radar data cleanly.
5. **[[Orbital Targeting and Lambert Conic Guidance]]** — Universal-variable conic propagation (`KEPLER` in `CONIC_SUBROUTINES.agc`), solving the boundary-value orbital transfer problem (`INITVEL` / `GENERAL_LAMBERT_AIMPOINT_GUIDANCE.agc`), and how targeting produces velocity-to-be-gained $\mathbf{v}_g$ for powered maneuvers.

---
**Navigation:** [[Table of Contents]] | [[Chapter 11 - Human Computer Interface]] | Prev: [[Astronaut DSKY Workflows and Human Factors]] | Next: [[IMU Gimbals Gyroscopes Accelerometers and REFSMMAT]]
