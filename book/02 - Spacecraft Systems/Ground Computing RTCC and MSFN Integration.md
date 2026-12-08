---
title: Ground Computing RTCC and MSFN Integration
aliases:
  - RTCC and MSFN
  - Ground Computing Integration
tags:
  - apollo
  - ground
  - rtcc
  - msfn
  - telemetry
type: technical-note
chapter: 2
section: 02 - Spacecraft Systems
systems:
  - AGC
  - Ground
  - Apollo-CM
  - Apollo-LM
status: verified
order: 5
prev: "[[PGNCS Sensors and Engine Interfaces]]"
next: "[[Chapter 03 - Computer Hardware]]"
sources:
  - REF-NASA-001
  - REF-NASA-002
  - REF-HIST-001
  - REF-HW-002
---

# Ground Computing: RTCC and MSFN Integration

**Navigation:** [[Table of Contents]] | [[Chapter 02 - Spacecraft Systems]] | Prev: [[PGNCS Sensors and Engine Interfaces]] | Next: [[Chapter 03 - Computer Hardware]]
**Related:** [[Why Onboard Digital Computing Was Necessary]] | [[PGNCS Sensors and Engine Interfaces]] | [[Chapter 03 - Computer Hardware]]
**Sources & Docs:** [[REF-NASA-001]] | [[REF-NASA-002]] | [[REF-HIST-001]] | [[REF-HW-002]] | [NASA-CR-182505_Computers_in_Spaceflight.pdf](../../reference/documents/NASA-CR-182505_Computers_in_Spaceflight.pdf)

---

Even though the `AGC` was engineered for full autonomous survival, nominal Apollo missions functioned as a **tightly synchronized ground-and-space distributed system**. Earth-based tracking dishes had vastly larger baselines, zero spacecraft mass constraints, and multi-megabyte mainframes capable of fitting multi-body Earth-Moon-Sun gravitational perturbations over days of flight. By contrast, the `AGC` possessed 2,048 words of erasable RAM and could not observe its own position via two-way Doppler radar from across the solar system.

## The Manned Space Flight Network (`MSFN`) and Houston `RTCC`

Global radio coverage was provided by the **Manned Space Flight Network (`MSFN`)**—a ring of 26-meter and 9-meter S-band dish antennas (at Goldstone, Madrid, Honeysuckle Creek/Canberra, and secondary stations/ships/aircraft) linked via submarine cables, microwave relays, and Intelsat communications satellites back to the Manned Spacecraft Center in Houston ([[REF-NASA-002]]).

Inside Building 30 at Houston sat the **Real-Time Computer Complex (`RTCC`)**, operated under NASA contract by IBM:
- **Hardware Baseline:** Five **IBM System/360 Model 75 (`360/75J`)** mainframes, each configured with **1 megabyte of fast magnetic core memory** supplemented by `8 MB` of Large Capacity Storage (`LCS`) bulk core, dual disk/drum channels, and custom high-speed telemetry interface adapters ([[REF-NASA-002]]).
- **Redundancy Model:** During critical mission phases, two `360/75` machines ran in parallel—one **Mission Operations Computer (`MOC`)** driving Mission Operations Control Room (`MOCR`) consoles and projection displays, and one **Dynamic Standby Computer (`DSC`)** processing identical telemetry in real time so a hardware fault could switch over within seconds—while additional machines handled simulation, offline trajectory analysis, or development.
- **Software Scale:** The `RTCC` Apollo mission operating system and trajectory software exceeded **1.5 million lines of code**, dwarfing the 36,864 words inside each `AGC` while fulfilling a complementary mathematical role ([[REF-NASA-002]]).

## Telemetry Contract: `DOWNRUPT` and `UPRUPT`

Communication between the `RTCC` and each `AGC` was not an ad-hoc text stream; it was a hardware-timed, bi-directional binary protocol built straight into the `AGC`'s counter and interrupt architecture ([[REF-HW-002]], [[REF-AGC-002]]):

### 1. Downlink Telemetry (`DOWNRUPT`, `50` words/sec)
Every **20 milliseconds** (`50 Hz`), the `AGC` transmitted a 40-bit telemetry frame (two 15-bit data words from `OUTLINK` / channels `034` (`DNTM1`) and `035` (`DNTM2`) plus synchronization/ID bits) over the S-band Unified S-Band (`USB`) carrier ([[REF-HW-002]]):
- Each write to `DNTM1`/`DNTM2` armed a hardware 20 ms timer; when transmission finished, hardware raised **`DOWNRUPT` (Interrupt #8, vector `04040` octal)**, prompting the `AGC` downlink routine to load the next two words from a phase-specific **Downlink List** (`DOWNLINK_LISTS.agc` in `Luminary099`, `100` double-words cycled every `2.0` seconds).
- On the ground, the `RTCC` unpacked those `100` words every 2 seconds—including `AGC` state vectors, `IMU` gimbal angles, `TIME1`/`TIME2`, `FLAGWORD` states, `EXEC` queues, and alarm codes (`FAILREG`s)—displaying them live on `MOCR` CRT screens for flight controllers like GUIDO ([[Steve Bales]]) and FIDO.

### 2. Ground Uplink (`UPRUPT`, `1 kbit/s` effective / `INLINK`)
When the `RTCC` refined the spacecraft's trajectory from `MSFN` two-way Doppler range-rate and range measurements, flight controllers could either read voice `PAD` (Pre-Advisory Data) numbers to the crew for manual `DSKY` entry **or** transmit digital commands directly into the `AGC` via **`UPRUPT` (Interrupt #7, vector `04034` octal)**:
- Ground commands shifted bits serially into the `AGC` `INLINK` counter register (`0045` octal) via `SHINC`/`SHANC` unprogrammed increments, raising `UPRUPT` whenever a complete 15-bit word arrived ([[REF-HW-002]], [[REF-AGC-002]]).
- Crucially, the ground could **simulate DSKY keystrokes remotely** (via `KEYRUPT`/`UPRUPT` pathways) or load state vectors (`SV`), target parameters, and clock corrections (`V71`/`V72`/`V73` universal updates) directly into `AGC` erasable memory—subject to crew cockpit switch authorization (`BLOCK UPLINK` switch / `CHAN13` bit 6)!

```mermaid
sequenceDiagram
    participant MSFN as "MSFN Tracking Antennas"
    participant RTCC as "Houston RTCC (IBM 360/75)"
    participant AGC as "Onboard Block II AGC"
    participant Crew as "Astronaut Crew (DSKY)"

    AGC->>MSFN: "50 Hz Binary Downlink (CH 034/035 via DOWNRUPT)"
    MSFN->>RTCC: "Range, Doppler + AGC Telemetry Frames"
    RTCC->>RTCC: "Fit Multi-Body Orbit & Compute Burn/State Update"
    RTCC->>MSFN: "Digital Uplink Packet (via Uplink Switch)"
    MSFN->>AGC: "Serial Bits -> INLINK (045) + UPRUPT"
    AGC->>Crew: "Display Updated State / Ready for Burn Approval (PRO)"
```

## Architectural Division of Responsibility

The Apollo spacecraft-to-ground boundary illustrates a timeless distributed-systems principle: **offload heavy global estimation where bandwidth and compute are cheap, but keep safety-critical actuation local where latency and partition tolerance matter**. Houston's `IBM 360/75` mainframes could fit lunar mascon gravity harmonics and multi-day translunar trajectories far more accurately than a 70-pound computer could. Yet once a burn or landing began, the `AGC` trusted only its local inertial sensors, local radars, and onboard `Luminary`/`Comanche` software—a boundary that proved decisive when Apollo 11 descended toward Tranquility Base.

With the mission and spacecraft context established, we are ready to open the sealed aluminum chassis of the Block II `AGC` itself in [[Chapter 03 - Computer Hardware]].

## Knowledge Graph Links

- **Related Notes:** [[Chapter 03 - Computer Hardware]] | [[IO Channels Interrupts Power and Reliability]] | [[Ground Call Bales Garman and Modern Backpressure]]
- **People:** [[Steve Bales]] | [[Jack Garman]] | [[Bill Tindall]]
