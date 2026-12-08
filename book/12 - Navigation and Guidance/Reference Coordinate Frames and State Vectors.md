---
title: Reference Coordinate Frames and State Vectors
aliases:
  - Coordinate Frames
  - AGC State Vectors
  - AXSRT
tags:
  - apollo
  - agc
  - navigation
  - coordinate-frames
  - state-vectors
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
order: 3
prev: "[[IMU Gimbals Gyroscopes Accelerometers and REFSMMAT]]"
next: "[[Coasting Integration and Gravity Models]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-GNC-001
  - REF-GNC-003
---

# Reference Coordinate Frames and State Vectors

**Navigation:** [[Table of Contents]] | [[Chapter 12 - Navigation and Guidance]] | Prev: [[IMU Gimbals Gyroscopes Accelerometers and REFSMMAT]] | Next: [[Coasting Integration and Gravity Models]]
**Related:** [[IMU Gimbals Gyroscopes Accelerometers and REFSMMAT]] | [[Double-Precision Vector Arithmetic]] | [[Fixed-Point Scaling and Binary Point Discipline]]
**Sources & Docs:** [[REF-GNC-001]] | [[REF-GNC-003]] | [PLANETARY_INERTIAL_ORIENTATION.agc](../../reference/source/agc/Luminary099/PLANETARY_INERTIAL_ORIENTATION.agc) | [POWERED_FLIGHT_SUBROUTINES.agc](../../reference/source/agc/Luminary099/POWERED_FLIGHT_SUBROUTINES.agc)

---

## Five Coordinate Frames in Apollo Flight Software

Apollo flight software transforms vectors seamlessly across five distinct right-handed coordinate frames depending on whether a calculation concerns hardware sensors, orbital mechanics, or lunar landing ([[REF-GNC-001]], [[REF-GNC-003]]):

1. **Basic Reference System (`REF`):** An inertial Cartesian frame centered at either the Earth or the Moon (`PBODY = 0` for Earth, `PBODY = 2` / non-zero for Moon), aligned to the Earth Mean Equator and Vernal Equinox of Besselian epoch `1950.0` (`B1950`). All orbital state vectors (`RN`, `VN`, `RRECT`, `VRECT`) are maintained in `REF`.
2. **Planetary Fixed Frame (`RP` — Earth-Fixed or Moon-Fixed):** Rotates with the Earth or Moon so fixed landmarks (launch pads, tracking stations, and the lunar landing site vector `RLS`!) remain constant coordinates. `PLANETARY_INERTIAL_ORIENTATION.agc` converts between `RP` and `REF` via **`RP-TO-R`** and **`R-TO-RP`**, accounting for planetary rotation matrix `MMATRIX` plus Earth precession/nutation (`EARTHL`) or lunar physical libration (`504LM`).
3. **Stable Member Frame (`SM`):** The physical axes of the IMU's inertially stabilized inner gimbal, linked to `REF` by `REFSMMAT`.
4. **Navigation Base Frame (`NB`):** Fixed to the spacecraft's optical/IMU mounting base (`X_NB, Y_NB, Z_NB`), linked to `SM` by the three IMU gimbal angles (`OGA = CDUX`, `IGA = CDUY`, `MGA = CDUZ`). In `POWERED_FLIGHT_SUBROUTINES.agc`, **`CDUTRIG`** and **`AX*SR*T`** perform the exact 3-angle Euler rotation (`SMNB` and `NBSM`) using `SINCDU` and `COSCDU`!
5. **LM Pilot / Body Frame (`P, U, V` or `P, Q, R`):** Centered on the spacecraft axes aligned with the Reaction Control System thrusters (`U` and `V` are rotated $45^\circ$ from `Q` and `R` in the LM!).

## State Vectors and Fixed-Point Binary Scaling

Because the Block II AGC had no hardware floating point, every component of position $\mathbf{r}$ and velocity $\mathbf{v}$ was stored as a **double-precision (`28`-bit + sign) fixed-point fraction** scaled by explicit powers of two (`B+k` notation, meaning the binary word equals $\text{physical\_value} \times 2^{-k}$) ([[REF-GNC-001]]):

| Frame / Body | Position Vector (`RN`, `RRECT`, `RCV`) | Velocity Vector (`VN`, `VRECT`, `VCV`) | Time (`PIPTIME`, `TET`, `TAU.`) |
| :--- | :--- | :--- | :--- |
| **Earth Orbit (`PBODY = 0`)** | Meters $\times 2^{-29}$ ($\pm 536,870,912\text{ m} \approx 536,871\text{ km}$, LSB $\approx 2.0\text{ m}$) | Meters/centisecond $\times 2^{-7}$ ($\pm 128\text{ m/cs} = 12.8\text{ km/s}$) | Centiseconds $\times 2^{-28}$ (`TIME2, TIME1`) |
| **Moon Orbit (`PBODY != 0`)** | Meters $\times 2^{-27}$ ($\pm 134,217,728\text{ m} \approx 134,218\text{ km}$, LSB $\approx 0.5\text{ m}$) | Meters/centisecond $\times 2^{-5}$ ($\pm 32\text{ m/cs} = 3.2\text{ km/s}$) | Centiseconds $\times 2^{-28}$ |

Look closely at why MIT chose **two** different scale factors for Earth vs. Moon (`CONIC_SUBROUTINES.agc`, lines 94–108):
- In lunar orbit, maximum distance from the Moon's center during rendezvous or landing (`~1,850 km` radius) is far smaller than Earth-to-cislunar distances (`~400,000 km`), and orbital speed (`~1.68 km/s`) is well under `3.2 km/s`. Dropping the scale factor by $2^2 = 4\times$ (`B+29 -> B+27`, `B+7 -> B+5`) automatically gave the Moon calculations **four times finer spatial and velocity resolution (`0.5 m` position LSB!)** using the *exact same* Interpreter instructions (`VSL* 0 -7,2` / `MUEARTH,2` indexed by `PBODY`/`X1`)!

## Permanent vs. Active State Vectors in `EBANK 3`

`ERASABLE_ASSIGNMENTS.agc` (lines 648–650 and 896–942) reveals how the AGC protected state vectors against concurrent updates and restarts:
- **`RN`, `VN`, `PIPTIME`:** The "live" powered-flight/boost state vectors updated atomically every `2.00 s` by `SERVICER`.
- **`RRECTCSM`..`XKEPCSM` and `RRECTLEM`..`XKEPLEM`:** Separate permanent state records for *both* vehicles (so either spacecraft's AGC tracked both itself and its rendezvous partner!). When `ORBITAL_INTEGRATION` or `MEASUREMENT_INCORPORATION` runs, it copies the target vehicle's state into working registers (`RRECT`, `VRECT`, `TET`, `TDELTAV`, `TNUV`, `RCV`, `VCV`, `TC`, `XKEP`) under `INTSTALL` protection and writes back atomically on completion (`ATOPCSM`/`PTOACSM`, `MOVEALEM`/`MOVEPLEM`) ([[REF-GNC-001]]).

---
**Navigation:** [[Table of Contents]] | [[Chapter 12 - Navigation and Guidance]] | Prev: [[IMU Gimbals Gyroscopes Accelerometers and REFSMMAT]] | Next: [[Coasting Integration and Gravity Models]]
