---
title: Digital Hybrid and Hardware-in-the-Loop Verification
aliases:
  - Digital and Hybrid Verification
  - Hardware-in-the-Loop Simulation
  - Fault Injection Apollo
tags:
  - apollo
  - software-engineering
  - verification
  - simulation
  - hil
  - fault-injection
type: technical-note
chapter: 18
section: 18 - Software Engineering
systems:
  - AGC
  - PGNCS
  - IMU
  - DSKY
  - Ground
status: verified
order: 4
prev: "[[YUL Assembler Desk Checks and Configuration Control]]"
next: "[[Core Rope Weaving Factory Freeze and Flight Release]]"
sources:
  - REF-NASA-002
  - REF-SWENG-001
  - REF-SWENG-002
---

# Digital, Hybrid, and Hardware-in-the-Loop Verification

---
**Navigation:** [[Table of Contents]] | [[Chapter 18 - Software Engineering]] | Prev: [[YUL Assembler Desk Checks and Configuration Control]] | Next: [[Core Rope Weaving Factory Freeze and Flight Release]]
**Related:** [[Margaret Hamilton]] | [[Hardware Parity Watchdog and Fail-Detect Circuits]] | [[Overload Degradation and Checkpoint Recovery]]
**Sources & Docs:** [[REF-NASA-002]] | [[REF-SWENG-002]] | [NASA-CR-182505_Computers_in_Spaceflight.pdf](../../reference/documents/NASA-CR-182505_Computers_in_Spaceflight.pdf)

---

No amount of desk checking could prove that a 36,864-word real-time operating system, mathematical interpreter, autopilot, and guidance loop would stay numerically stable and deadlock-free under noisy sensors, hardware interrupts, and human crew inputs. MIT Instrumentation Laboratory and NASA Manned Spacecraft Center (`MSC`) therefore constructed a **multi-tier verification pyramid**—moving systematically from bit-exact digital emulation to full physical hardware-in-the-loop (`HIL`) and astronaut mission simulation [[REF-NASA-002]], [[REF-SWENG-002]].

## The Five Tiers of Apollo Flight Software Testing

```mermaid
flowchart TD
    T1["Tier 1: Module Unit Tests (All-Digital AGC Simulator on H-1800 / IBM 360)"] --> T2["Tier 2: Closed-Loop All-Digital Mission Sims (6-DOF Spacecraft + Gravity + Noise)"]
    T2 --> T3["Tier 3: Hybrid Simulator (Real Block II AGC + Analog/Digital Spacecraft Dynamics)"]
    T3 --> T4["Tier 4: Hardware-in-the-Loop (AGC + Flight IMU on Air-Bearing Table + DSKY + Radar)"]
    T4 --> T5["Tier 5: NASA MSC Crew Mission Simulators (CMS / LMS linked to MOCR & RTCC)"]
```

1. **Bit-Level All-Digital Simulation (`Level 1` & `Level 2`)**: Before hardware existed in sufficient quantity, MIT built a bit-exact software simulator of the Block II AGC (`SIB` / `AGC` instruction simulator) on the Honeywell 1800 and IBM 360. Every 11.7 µs memory cycle, `T1`–`T6` counter, and interrupt line was simulated alongside a 6-degree-of-freedom (`6-DOF`) spacecraft dynamics, propellant slosh, and lunar-gravity model. All-digital runs were slow (often 10×–50× slower than real time), yet completely deterministic and reproducible for regression diffing [[REF-NASA-002]], [[REF-SWENG-002]].
2. **Real-Time Hybrid Simulation (`Level 3`)**: At MIT I-Lab's hybrid testbed, an actual engineering-model Block II AGC (using erasable core-memory simulators instead of woven rope so edits could be tested rapidly) plugged into high-speed analog computers and digital environment simulators running in strict **1:1 wall-clock real time**. Hybrid runs exposed subtle timing bugs, `WAITLIST` overflows, and `DAP` bending-mode resonances that slower digital runs sometimes masked.
3. **Hardware-in-the-Loop (`HIL`, `Level 4`)**: Real flight-type `IMU`s mounted on three-axis hydraulic/air-bearing flight tables, real `CDU`s, real `DSKY` panels, and radar target simulators wired into the AGC's electrical harnesses—testing electrical signal conditioning, `PIPA` quantization, and `OPT`/`RR` synchro interfaces.
4. **Fault Injection and Restart Verification**: MIT's systems-software verification group deliberately triggered `GOJAM` hardware restarts, parity faults, `WAITLIST` overloads, and `1201`/`1202` Executive exhaustions mid-burn (`P63`/`P64`/`P12`) to confirm that `PHASE` checkpoints rebuilt the mission cleanly without dropping attitude control or corrupting state vectors [[REF-SWENG-002]].
5. **NASA MSC Integrated Crew & MOCR Simulations (`Level 5`)**: At Houston and Kennedy Space Center, the Command Module Simulator (`CMS`) and Lunar Module Simulator (`LMS`) ran flight software inside full cockpit mockups tied directly to Mission Control (`MOCR`) consoles and the `RTCC` mainframes—where, on July 5, 1969, an injected `1202` alarm trained Steve Bales and Jack Garman for the real descent two weeks later [[REF-NASA-002]], [[REF-A11-003]].

## What Verification Caught—and What It Missed

The verification pyramid caught hundreds of subtle defects before flight (including scaling overflows, `PHASE` checkpoint gaps, and interpreter stack collisions). Yet Apollo 11's `1201`/`1202` incident also revealed an inherent limit of simulation fidelity: the all-digital and hybrid simulators modeled the Rendezvous Radar logically, rather than reproducing the exact asynchronous **phase unlock between two physical 800 Hz AC power buses** inside LM-5's `SLEW` wiring harness. Only an integrated spacecraft electrical/RF bench test with flight-equivalent radar power supplies could have caught that hardware-software timing interaction beforehand [[REF-NASA-001]], [[REF-A11-003]].

---
**Navigation:** [[Table of Contents]] | [[Chapter 18 - Software Engineering]] | Prev: [[YUL Assembler Desk Checks and Configuration Control]] | Next: [[Core Rope Weaving Factory Freeze and Flight Release]]
**Related:** [[Ground Call Bales Garman and Modern Backpressure]] | [[Apollo 11 1201 and 1202 Alarms]] | [[Debugging Breakpoints Scheduler Traces and 1202 Reproduction]]
**Sources & Docs:** [[REF-NASA-002]] | [[REF-SWENG-002]] | [NASA-CR-182505_Computers_in_Spaceflight.pdf](../../reference/documents/NASA-CR-182505_Computers_in_Spaceflight.pdf)
