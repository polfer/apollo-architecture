---
title: Architecture at a Glance
aliases:
  - System Overview
  - Apollo Computing Overview
tags:
  - apollo
  - architecture
  - overview
  - agc
  - ags
type: technical-note
chapter: 0
section: 00 - Start Here
systems:
  - AGC
  - AGS
  - DSKY
  - DEDA
  - IMU
  - PGNCS
  - Apollo-CM
  - Apollo-LM
  - Ground
status: verified
---

# Architecture at a Glance

**Navigation:** [[The Architecture of Apollo]] | [[Table of Contents]] | [[Reading Guide]] | [[About This Book]]
**Sources & Docs:** [[REF-AGC-001]] | [[REF-AGC-002]] | [[REF-AGC-004]] | [[REF-NASA-001]] | [[REF-NASA-002]] | [[REF-NASA-003]]

Apollo did not fly with a single computer. Each crewed lunar mission carried **two Block II Apollo Guidance Computers (AGCs)**—one in the Command Module (`CMC`, running `Comanche055` on Apollo 11) and one in the Lunar Module (`LGC`, running `Luminary099` on Apollo 11)—backed up inside the Lunar Module by a completely independent **Abort Guidance System (AGS)** built by TRW (`MARCO 4418` Abort Electronics Assembly, running `FP6` on Apollo 11 and `FP8` on Apollo 13+), all coordinated with NASA's ground-based **Real-Time Computer Complex (RTCC)** in Houston ([[REF-NASA-001]], [[REF-NASA-002]], [[REF-NASA-003]]).

```mermaid
flowchart TD
    Crew["Astronaut Crew"] -->|"Verbs / Nouns / PRO"| DSKY["DSKY Display & Keyboard"]
    Crew -->|"3-Digit Address / Data"| DEDA["DEDA Display & Entry"]

    DSKY <-->|"Discrete & Relay I/O"| AGC["Block II AGC / LGC (PGNCS)"]
    IMU["Inertial Measurement Unit & CDUs"] <-->|"Pulse Torquing / Shaft Counts"| AGC
    Radars["Rendezvous & Landing Radars"] -->|"Range / Velocity / Angles"| AGC
    AGC -->|"RCS Jets / DPS & SPS Gimbal / Throttle"| Actuators["Spacecraft Thrusters & Engines"]

    DEDA <-->|"Serial Data"| AGS["TRW MARCO 4418 AEA (AGS)"]
    ASA["Abort Sensor Assembly (Strapped-Down)"] -->|"Delta-V / Delta-Theta"| AGS
    AGC -.->|"State Vector Init (Downlink / Crew)"| AGS
    AGS -->|"Backup Abort Attitude / Engine Cmds"| Actuators

    RTCC["Ground RTCC / MSFN Telemetry"] <-->|"S-Band Uplink & Downlink"| AGC
```

## Primary vs. Backup Computing Architectures

| Characteristic | Block II AGC (`PGNCS`) | TRW `MARCO 4418` AEA (`AGS`) |
| :--- | :--- | :--- |
| **Designer / Builder** | MIT Instrumentation Lab / Raytheon | TRW Systems Group |
| **Role on Lunar Module** | Primary guidance, navigation, & digital autopilot ([[REF-AGC-002]]) | Independent abort & orbital rendezvous backup ([[REF-NASA-003]]) |
| **Word Length & Arithmetic** | 15 data bits + 1 odd parity; 1's complement (`+0`/`-0`) | 18 bits (17 data + sign); 2's complement |
| **Memory Capacity** | 2,048 words erasable core + 36,864 words core rope ROM | 4,096 words ferrite core (2,048 fixed + 2,048 scratchpad/changeable) |
| **Logic Technology** | Custom Fairchild RTL dual 3-input NOR flatpacks (~2,800 ICs) | DTL integrated circuits |
| **Basic Cycle / Add Time** | 11.7 µs memory cycle time (24 pulses at 2.048 MHz) | 1.024 MHz clock; `10 µs` add/transfer (`70–73 µs` multiply/divide) |
| **Human Interface** | `DSKY` (2-digit Verb / Noun / Program, 3 × 5-digit registers) | `DEDA` (3-digit octal address, 5-digit signed decimal/octal readout) |
| **Inertial Sensors** | Gimballed 3-axis `IMU` (`CDU` angle counters) | Strapped-down `ASA` (3 gyroscopes, 3 accelerometers) |
| **Apollo 11 Flight Software** | `Comanche055` (CM) / `Luminary099` (LM) | `FP6` (Flight Program 6; [[REF-AGC-004]]) |

## Layered Software Stack (Block II AGC)

Unlike bare-metal cyclic executives of the era, the Block II AGC software combined four tightly coupled layers ([[REF-AGC-001]], [[REF-AGC-002]]):

1. **Hardware Interrupts (`RUPT` & `T1`–`T6` Timers):** Preemptive interrupt handlers servicing `10 ms` `Waitlist` ticks, `DSKY` keypresses (`KEYRUPT`), telemetry downlinks, radar readouts, and `T6` RCS thruster cutoffs.
2. **Waitlist (`WAITLIST`):** A compact delta-time queue executing short, non-interruptible (<4 ms) timer tasks.
3. **Executive (`EXECUTIVE`):** A cooperative, priority-ordered job scheduler managing **Core Sets** (job control slots) and **Vector Accumulator (`VAC`)** areas. When overloaded by unplanned Rendezvous Radar `CDU` pulse trains during Apollo 11 powered descent, Core Set (`1202`) and VAC (`1201`) exhaustion triggered `BAILOUT` software restarts that shed low-priority displays while preserving `PHASE`-protected landing guidance ([[REF-NASA-001]]).
4. **Mathematical Interpreter:** A stack-based virtual machine stored in core rope that compressed 3D double/triple-precision vector and matrix guidance equations into compact 15-bit pseudo-instructions, trading CPU speed (~10× slower than native instructions) for dramatic ROM savings.

## Next Steps

Continue to [[About This Book]] for editorial standards and source provenance, or consult [[Table of Contents]] for the complete chapter roadmap.
