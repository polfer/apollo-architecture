---
title: IMU Gimbals Gyroscopes Accelerometers and REFSMMAT
aliases:
  - Apollo IMU
  - REFSMMAT
  - PIPA and IRIG
  - Gimbal Angles
tags:
  - apollo
  - imu
  - navigation
  - refsmmat
  - hardware
type: technical-note
chapter: 12
section: 12 - Navigation and Guidance
systems:
  - AGC
  - IMU
  - PGNCS
  - Apollo-CM
  - Apollo-LM
status: verified
order: 2
prev: "[[Chapter 12 - Navigation and Guidance]]"
next: "[[Reference Coordinate Frames and State Vectors]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-GNC-001
  - REF-IMG-013
  - REF-IMG-021
  - REF-NASA-002
---

# IMU Gimbals, Gyroscopes, Accelerometers, and `REFSMMAT`

**Navigation:** [[Table of Contents]] | [[Chapter 12 - Navigation and Guidance]] | Prev: [[Chapter 12 - Navigation and Guidance]] | Next: [[Reference Coordinate Frames and State Vectors]]
**Related:** [[IMU and CDU]] | [[REFSMMAT]] | [[Coupling Data Unit]] | [[Quaternion and REFSMMAT Rotations]]
**Sources & Docs:** [[REF-GNC-001]] | [[REF-IMG-013]] | [[REF-IMG-021]] | [IMU_COMPENSATION_PACKAGE.agc](../../reference/source/agc/Luminary099/IMU_COMPENSATION_PACKAGE.agc) | [INFLIGHT_ALIGNMENT_ROUTINES.agc](../../reference/source/agc/Luminary099/INFLIGHT_ALIGNMENT_ROUTINES.agc)

---

## Stabilized Platform vs. Strapped-Down Sensors

Apollo's two LM guidance systems solved inertial sensing in fundamentally opposite ways ([[REF-NASA-002]]):
- The backup [[Chapter 17 - The Abort Guidance System|Abort Guidance System]] (`ASA`) bolted its gyroscopes and accelerometers rigidly to the spacecraft hull (**strapped-down**), forcing software to integrate high-rate body rotations continuously.
- The primary **PGNCS Inertial Measurement Unit (`IMU`)** mounted its inertial sensors on an inner **Stable Member** suspended inside **three concentric motorized gimbals** (Inner, Middle, and Outer), physically isolating the sensors from spacecraft pitching, yawing, and rolling!

![[NASA-LM-IMU-Gimbal-Assembly.jpg|650]]
**Figure 12.1:** Historical NASA engineering illustration of the Lunar Module `IMU` three-gimbal assembly (`Outer`, `Middle`, and `Inner` gimbals) isolating the inertial stable member (`IRIG` gyroscopes and `PIPA` accelerometers) from spacecraft body rotations. *Provenance:* NASA/MIT Instrumentation Laboratory public domain archive (`NASA SP-4214` / Apollo documentation), see [[REF-IMG-013]].

Why pay the mass and mechanical complexity of three motorized gimbals in 1966? Because with the inner platform held inertially fixed in space, the three accelerometers always pointed along fixed inertial axes (`X_SM, Y_SM, Z_SM`) even while the Lunar Module rolled violently during RCS thruster firings, drastically reducing numerical drift and eliminating high-rate attitude integration in the 11.7 µs AGC!

## `IRIG` Gyroscopes, `PIPA` Accelerometers, and `CDU` Counters

Inside the inner beryllium cube of the Stable Member sat six precision electro-mechanical instruments ([[REF-GNC-001]], [[REF-NASA-002]]):

1. **Three `IRIG`s (Integrating Rate Gyroscopes):**
   Mounted orthogonally along `X`, `Y`, `Z` of the Stable Member, each `25`-size `IRIG` sensed tiny angular disturbances (`< arcseconds`) whenever friction or acceleration nudged the platform. Analog servo loops drove the Outer, Middle, and Inner gimbal torque motors to null those gyro errors in real time, keeping the Stable Member frozen in inertial orientation—while the AGC could also deliberately precess the Stable Member to a new attitude by sending calibrated **`GYROCMD`** pulse trains (`CHAN14` bits `6–10`, computed in `CALCGTA` in `INFLIGHT_ALIGNMENT_ROUTINES.agc`).
2. **Three `PIPA`s (Pulsed Integrating Pendulous Accelerometers):**
   Each `PIPA` contained a pendulous proof mass suspended in a magnetic pulse-rebalance loop. Whenever spacecraft thrust or aerodynamic drag (never gravity, which acts equally on hull and proof mass!) accelerated the vehicle, each calibrated pulse required to re-center the pendulum incremented or decremented hardware counters **`PIPAX`, `PIPAY`, `PIPAZ`** (`0037₈–0041₈`) via `PINC`/`MINC` cycle steals! Each `PIPA` pulse represented a quantized velocity increment $\Delta v \approx 5.85\text{ cm/s}$ (LM) or $1\text{ cm/s}$ class (CM), compensated in software by **`1/PIPA`** (`IMU_COMPENSATION_PACKAGE.agc`) for bias (`PBIASX/Y/Z`) and scale-factor error (`PIPASCFX/Y/Z`).
3. **Three `CDU`s (Coupling Data Units):**
   Optical/electromechanical resolvers on each gimbal axis fed `CDU` electronics, which kept hardware registers **`CDUX`, `CDUY`, `CDUZ`** (`0032₈–0034₈`) synchronized with the **Outer (`OGA`), Inner (`IGA`), and Middle (`MGA`) gimbal angles** (`15`-bit 2's complement binary fractions of $2\pi$ radians, converted to 1's complement via `1STOTWOS` in `P-AXIS_RCS_AUTOPILOT.agc`!). Notice why `MGA` (`CDUZ`) had to be guarded carefully: because an Euler 3-gimbal platform only has three axes, when the Middle Gimbal Angle approaches `±90°` (`±70°` warning lights **`GIMBAL LOCK`**!), the Outer and Inner gimbal axes become collinear and lose one degree of freedom (`GIMBAL_LOCK_AVOIDANCE.agc`).

## `REFSMMAT`: Defining What "Inertial Platform Orientation" Means

Holding the Stable Member fixed in inertial space is only useful if the AGC knows *which* inertial orientation the platform currently holds relative to the Sun, stars, and Earth/Moon coordinate system (`REF`!). That relationship is stored in an 18-word double-precision $3 \times 3$ direction-cosine rotation matrix in `EBANK 3`: **`REFSMMAT`** (*Reference to Stable Member Matrix*, `ERASABLE_ASSIGNMENTS.agc` line 958) ([[REF-GNC-001]]).

- **Rows/Columns:** `REFSMMAT` maps unit vectors from the Basic Reference System (`REF`) into the IMU Stable Member coordinate frame (`SM`): $\mathbf{v}_{\text{SM}} = [\text{REFSMMAT}] \, \mathbf{v}_{\text{REF}}$, and its transpose maps accelerometer velocity vectors back into inertial space ($\mathbf{v}_{\text{REF}} = [\text{REFSMMAT}]^T \, \mathbf{v}_{\text{SM}}$).
- **In-Flight Alignment (`P52` / `P57`):** Using the CM Sextant (`SXT`) or LM Alignment Optical Telescope (`AOT`), astronauts sighted two known stars (`STAR_TABLES`), allowing `INFLIGHT_ALIGNMENT_ROUTINES.agc` (`CALCGTA`) to measure actual platform drift (`NBDX/Y/Z`, `ADIA`, `ADSRA` bias/acceleration drift compensation) and torque the `IRIG`s to match the mission's target `REFSMMAT` (for example, Landing Site local vertical at `PDI`!).

![[LM-Coordinate-Frames-and-IMU-Gimbals.svg|650]]
**Figure 12.2:** Coordinate frame chain connecting Lunar Module body/pilot axes (`P, Q, R` / `X_B, Y_B, Z_B`), Navigation Base (`NB`), IMU gimbal angles (`CDUX/Y/Z` = `OGA, IGA, MGA`), Stable Member (`SM`), and Basic Reference (`REF`) via `REFSMMAT`. *Provenance:* Freshly authored vector diagram grounded in `Luminary099/POWERED_FLIGHT_SUBROUTINES.agc` and `INFLIGHT_ALIGNMENT_ROUTINES.agc`, see [[REF-IMG-021]].

---
**Navigation:** [[Table of Contents]] | [[Chapter 12 - Navigation and Guidance]] | Prev: [[Chapter 12 - Navigation and Guidance]] | Next: [[Reference Coordinate Frames and State Vectors]]
