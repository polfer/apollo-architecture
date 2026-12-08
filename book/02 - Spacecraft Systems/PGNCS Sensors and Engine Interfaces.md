---
title: PGNCS Sensors and Engine Interfaces
aliases:
  - PGNCS Hardware Interfaces
  - IMU Radar Engine Interfaces
tags:
  - apollo
  - pgncs
  - imu
  - cdu
  - radar
  - interfaces
type: technical-note
chapter: 2
section: 02 - Spacecraft Systems
systems:
  - AGC
  - IMU
  - PGNCS
  - Apollo-CM
  - Apollo-LM
status: verified
order: 4
prev: "[[Command Module vs Lunar Module Computing Environments]]"
next: "[[Ground Computing RTCC and MSFN Integration]]"
sources:
  - REF-HIST-001
  - REF-HW-002
  - REF-MEM-001
  - REF-NASA-001
---

# PGNCS Sensors and Engine Interfaces

**Navigation:** [[Table of Contents]] | [[Chapter 02 - Spacecraft Systems]] | Prev: [[Command Module vs Lunar Module Computing Environments]] | Next: [[Ground Computing RTCC and MSFN Integration]]
**Related:** [[IO Channels Interrupts Power and Reliability]] | [[IMU and CDU]] | [[Rendezvous and Landing Radar]] | [[Digital Autopilot]]
**Sources & Docs:** [[REF-HIST-001]] | [[REF-HW-002]] | [[REF-MEM-001]] | [[REF-NASA-001]] | [INPUT_OUTPUT_CHANNEL_BIT_DESCRIPTIONS.agc](../../reference/source/agc/Luminary099/INPUT_OUTPUT_CHANNEL_BIT_DESCRIPTIONS.agc)

---

The Block II `AGC` did not contain an analog-to-digital converter (`ADC`) board in the modern sense, nor did it communicate over a serial byte bus like SPI or CAN. Instead, MIT's engineers built a **pulse-incremental and discrete-bit interface** that matched the physics of 1960s inertial sensors and allowed hardware counters inside erasable memory to track vehicle motion asynchronously without stalling the CPU ([[REF-HIST-001]], [[REF-HW-002]]).

## How Sensors Entered the AGC: Counters vs. Channels

The `AGC` interfaced with spacecraft sensors and actuators through three distinct electrical mechanisms (`ERASABLE_ASSIGNMENTS.agc`, `INPUT_OUTPUT_CHANNEL_BIT_DESCRIPTIONS.agc`, [[REF-MEM-001]], [[REF-HW-002]]):

1. **Unprogrammed Counter Increment Registers (Addresses `0024`–`0060` octal):** Dedicated hardware registers in bank `0` of erasable core memory that external hardware incremented or decremented automatically via **cycle stealing** (1 Memory Cycle Time = `11.7 µs` per pulse, inserting between instructions without software polling or interrupt overhead).
2. **Discrete Input/Output Channels (`READ`, `WRITE`, `RAND`, `WAND`, `ROR`, `WOR`, `RXOR`):** 15-bit parallel I/O ports addressed via `9`-bit channel numbers (`001`–`077` octal in standard hardware), carrying relay commands, discrete switch states, warning flags, and telemetry words.
3. **Hardware Interrupts (`RUPT` 1–10):** Asynchronous signals vectoring the CPU to fixed memory addresses `04004`–`04050` (octal) when a counter overflows, a radar measurement completes, a telemetry word is ready, or a `DSKY` key is pressed.

```mermaid
flowchart LR
    IMU["IMU Gyros & PIPAs"] -->|"1600/3200 pps Increments"| PIPA["PIPAX/Y/Z Counters (037-041)"]
    IMU -->|"Resolver Angles via CDU"| CDU["CDUX/Y/Z Counters (032-034)"]
    Radar["Rendezvous & Landing Radars"] -->|"Serial Pulse Train -> RNRAD (046)"| RUPT["RADARUPT"]
    Optics["Sextant / AOT & Hand Controllers"] -->|"Mark / Detent / RHC Pulses"| INBITS["Channels 016, 031, 032 & Counters 035-036, 042-044"]
    AGC["Block II AGC Core"] -->|"CH5 & CH6 + T6 Cutoff"| RCS["16 RCS Thrusters"]
    AGC -->|"CH11 Engine On/Off + CH12/14 Trim & Throttle"| MainEng["SPS / DPS / APS Engines"]
    AGC -->|"CH14 Gyro & CDU Drive"| IMU
```

## Primary Sensor Subsystems

### 1. Inertial Measurement Unit (`IMU`) and Coupling Data Units (`CDUs`)
At the heart of `PGNCS` sat a **3-degree-of-freedom gimballed Inertial Measurement Unit (`IMU`)** containing a beryllium "stable member" isolated from spacecraft rotation by three nested gimbals (outer, middle, inner) driven by torque motors (`REF-IMG-013`, [[REF-HIST-001]]). Mounted on the stable member were:
- **Three Inertial Reference Integrating Gyroscopes (`IRIGs`):** Sensed angular disturbance of the stable member; servo loops kept the platform fixed in inertial orientation (`REFSMMAT`). To re-align the platform to a new reference frame (e.g., after optical star sightings), the `AGC` wrote pulse counts to `GYROCMD` (`0047` octal) and selected axis/polarity bits in `CHAN14` (`014` octal, bits 6–10) to emit precision `3,200 pps` torquing pulses ([[REF-HW-002]]).
- **Three Pulsed Integrating Pendulous Accelerometers (`PIPAs`):** Measured non-gravitational acceleration ($\Delta \mathbf{v}$) along the stable member's orthogonal X, Y, and Z axes. Every velocity quantum ($\approx 5.85\text{ cm/s}$ in LM PIPA scaling, subject to accelerometer scale factor) generated a `PINC` (positive) or `MINC` (negative) unprogrammed increment directly into erasable counters `PIPAX` (`0037`), `PIPAY` (`0040`), and `PIPAZ` (`0041`).
- **Coupling Data Units (`CDUs`):** Converted analog synchro/resolver sine-cosine voltages from the IMU gimbal angles (and in the LM, Rendezvous Radar shaft/trunnion angles) into digital `15`-bit 2's-complement shaft-angle counts inside `CDUX` (`0032`), `CDUY` (`0033`), `CDUZ` (`0034`), `CDUT` (`0035`), and `CDUS` (`0036`) via `PCDU`/`MCDU` counter pulses ([[REF-HW-002]], [[REF-MEM-001]]).

> [!WARNING]
> Note a subtle detail verified in `yaAGC` (`agc_engine.c` lines 1246–1274): while `PIPAX/Y/Z` counters used **1's complement** `PINC`/`MINC` increments, the **`CDU` angle counters used 2's complement (`PCDU`/`MCDU`)** wrapping cleanly across `360°` ($077777_8 \to 000000_8$ without a dual-zero discontinuity)! That hardware mismatch later proved crucial—and hazardous when a 2's-complement phase misalignment inside the LM Rendezvous Radar `CDU` pumped spurious 800 Hz pulses into `CDUT`/`CDUS` during Apollo 11 powered descent ([[REF-NASA-001]]).

### 2. Optical Subsystems (`SXT`/`SCT` in CM, `AOT` in LM)
Because gyroscopes drift slowly over hours (~0.015°/hr typical), astronauts periodically sighted known stars against lunar/Earth landmarks or horizon features:
- In the `CM`, a 28× Sextant (`SXT`) and 1× Scanning Telescope (`SCT`) sent shaft/trunnion angles through optical `CDUs` (`0035`–`0036`) and `MARK` button pulses on Channel `016` (`NAVKEYIN`).
- In the `LM`, the Alignment Optical Telescope (`AOT`) avoided heavy motorized gimbals by using a 6-detent periscope and rotating reticle, with crew marks arriving on Channel `016` bits 3–5 (`MARK X`, `MARK Y`, `MARK REJECT`).

### 3. Rendezvous Radar (`RR`) and Landing Radar (`LR`, LM Only)
Both radars shared the **`RNRAD` counter (`0046` octal)**, multiplexed via `CHAN13` bits 1–3 (`RADAR A/B/C`) and triggered by `CHAN13` bit 4 (`RADAR ACTIVITY`) ([[REF-HW-002]]):
- **Rendezvous Radar (`RR`):** Measured range, range rate ($\dot{R}$), and shaft/trunnion line-of-sight angles to the `CSM` transponder during `P20`–`P25` rendezvous.
- **Landing Radar (`LR`):** A 4-beam continuous-wave Doppler velocity sensor and FM/CW altimeter that penetrated lunar descent dust below ~35,000–40,000 ft, feeding slant range and 3-axis velocity components into the `LGC` Kalman update during `P63`/`P64` ([[REF-NASA-001]]).

## Propulsion & Actuator Interfaces

To steer and throttle the spacecraft, the `AGC` drove discrete output channels directly:
- **Reaction Control System (`RCS`) Jets:** Channels `005` (`PYJETS`) and `006` (`ROLLJETS`), bits 1–8, fired individual `100 lb`-thrust hypergolic thrusters directly via solid-state/relay drivers. Precision minimum-impulse pulses used hardware timer `TIME6` (`0031` octal), which decremented via `DINC` at `1,600 Hz` ($0.625\text{ ms}$ ticks) and fired `T6RUPT` to turn off the commanded jet bits on exact sub-millisecond boundaries ([[REF-HW-002]]).
- **Main Engine Ignition & Cutoff:** `CHAN11` (`DSALMOUT`) bit 13 (`ENGINE ON`) and bit 14 (`ENGINE OFF`) commanded `SPS` (in `CM`) or `DPS`/`APS` (in `LM`) ignition and shutdown.
- **Gimbal Trim & Throttle:** `CHAN12` bits 9–12 commanded `±Pitch` and `±Roll` gimbal actuators on the `DPS` (or `SPS` in `CM` via DAC/CDU drives), while `CHAN14` bit 4 (`THRUST DRIVE ACTIVITY`) and counter `THRUST` (`0055` octal) pulsed the `DPS` throttle motor up or down between ~10% and 100% thrust ([[REF-HW-002]], [[REF-MEM-001]]).

## Knowledge Graph Links

- **Related Notes:** [[Ground Computing RTCC and MSFN Integration]] | [[IO Channels Interrupts Power and Reliability]] | [[IMU Gimbals Gyroscopes Accelerometers and REFSMMAT]]
- **Technical Reference:** [[AGC IO Channels Reference]] | [[IMU and CDU]] | [[Rendezvous and Landing Radar]]
