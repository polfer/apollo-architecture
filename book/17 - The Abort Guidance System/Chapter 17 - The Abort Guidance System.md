---
title: Chapter 17 - The Abort Guidance System
aliases:
  - Chapter 17
  - Abort Guidance System
  - AGS Overview
tags:
  - apollo
  - ags
  - aea
  - asa
  - deda
  - trw
type: chapter-index
chapter: 17
section: 17 - The Abort Guidance System
systems:
  - AGS
  - DEDA
  - Apollo-LM
  - AGC
  - PGNCS
status: verified
order: 1
prev: "[[Trans-Earth Injection and Atmospheric Reentry Guidance]]"
next: "[[Backup Guidance Rationale TRW and Judith Love Cohen]]"
sources:
  - REF-AGC-004
  - REF-NASA-003
  - REF-NASA-004
  - REF-AGS-001
  - REF-AGS-002
  - REF-AGS-003
---

# Chapter 17 — The Abort Guidance System

---
**Navigation:** [[Table of Contents]] | [[Chapter 17 - The Abort Guidance System]] | Prev: [[Trans-Earth Injection and Atmospheric Reentry Guidance]] | Next: [[Backup Guidance Rationale TRW and Judith Love Cohen]]
**Related:** [[MARCO 4418 AEA]] | [[Abort Sensor Assembly]] | [[DEDA Hardware]] | [[AGS Flight Program 6 and 8]] | [[Judith Love Cohen]]
**Sources & Docs:** [[REF-AGC-004]] | [[REF-NASA-003]] | [[REF-AGS-001]] | [NASA-ERC_LM_AGS_Design_Survey_19690024052.pdf](../../reference/documents/NASA-ERC_LM_AGS_Design_Survey_19690024052.pdf) | [FP8.aea](../../reference/source/ags/FP8/FP8.aea)

---

If the Lunar Module's Primary Guidance, Navigation, and Control System (PGNCS)—built by MIT Instrumentation Laboratory and Raytheon—suffered a catastrophic computer, IMU, or power failure during descent or lunar orbit rendezvous, the astronauts inside the LM could not simply wait for Houston to compute a rescue trajectory. They needed an **entirely independent, dissimilar backup system** capable of aborting from powered descent, guiding a lunar orbit insertion burn, and steering a rendezvous back to the Command Module. That system was TRW's **Abort Guidance System (AGS)**—an engineering achievement substantial enough to stand on its own, built from three dedicated subsystems: the **Abort Electronics Assembly (`AEA`)**, the **Abort Sensor Assembly (`ASA`)**, and the **Data Entry and Display Assembly (`DEDA`)** [[REF-NASA-003]], [[REF-AGS-001]].

![[AGS-Components-AEA-ASA-DEDA-NASA.png|650]]

**Figure 17.1:** The three subsystems of TRW's Abort Guidance System (AGS): the Abort Electronics Assembly (`AEA`, housing the `MARCO 4418` computer), the strapped-down Abort Sensor Assembly (`ASA`), and the cockpit Data Entry and Display Assembly (`DEDA`). *Provenance:* NASA Technical Note `TN D-8249` (`NTRS 19760019156`), see [[REF-IMG-007]].

## True Heterogeneous Redundancy

Rather than installing a second Block II AGC running `Luminary099`—which would have shared identical hardware silicon bugs, identical gimbal-lock mechanics, and identical software logic defects—NASA and Grumman mandated **dissimilar hardware, dissimilar sensors, and dissimilar software** (`NASA CR-103784` / `TN D-8249`) [[REF-NASA-003]], [[REF-AGS-001]]:

```mermaid
flowchart TD
    ASA["Abort Sensor Assembly (ASA: Strapped-Down 3 Gyros + 3 Accelerometers)"] -->|"Incremental attitude & velocity pulses"| AEA["Abort Electronics Assembly (AEA: MARCO 4418, 18-bit 2s Comp, 4K Core)"]
    DEDA["DEDA Cockpit Keypad & Nixie/EL Display"] <-->|"3-digit octal address + 5-digit signed data"| AEA
    RR["Rendezvous Radar & Downlink Init from LGC (V47E)"] -->|"Initial state vector & radar marks"| AEA
    AEA -->|"RCS / APS / DPS Attitude Error & Engine On/Off Commands"| LMCTL["LM Stabilization & Control System (SCS)"]
```

- **Different Vendor & Team**: TRW Systems Group (Redondo Beach, California) designed the system architecture, strapped-down navigation math, and flight software, with United Aircraft / Hamilton Standard (and TRW) supplying the `MARCO 4418` computer and `ASA` sensor package.
- **Different Arithmetic & Memory**: Whereas the AGC used `15-bit + parity` 1's complement words across `36K` core rope + `2K` erasable core, the AEA used **`18-bit` 2's complement words** in a unified **`4,096 × 18-bit` coincident-current ferrite core** (half read-only protected program, half read/write scratchpad) clocked at `1.024 MHz` [[REF-NASA-003]], [[REF-AGS-003]].
- **Different Execution Model**: Whereas the AGC had 10 hardware interrupts (`RUPT`) and a preemptive priority scheduler (`Executive`), the AEA had **zero interrupts** and ran a strictly cyclic **20-millisecond minor-cycle / 2.0-second major-cycle** loop synchronized by the `DLY` halt instruction [[REF-AGC-004]], [[REF-AGS-003]].

## Chapter Roadmap

1. **[[Backup Guidance Rationale TRW and Judith Love Cohen]]**: Examines why Apollo rejected identical dual-AGC redundancy, TRW's systems engineering organization, and [[Judith Love Cohen]]'s documented contributions while separating primary historical record from viral folklore.
2. **[[AEA MARCO 4418 Architecture and Memory]]**: Details the `MARCO 4418` CPU, 18-bit 2's complement arithmetic, 4,096-word memory split (`0000`–`3777` vs `4000`–`7777` octal), instruction encoding, and interrupt-free `DLY` cyclic timing.
3. **[[ASA Strapped-Down Sensors and DEDA Interface]]**: Contrasts the strapped-down `ASA` quaternion/direction-cosine integration against PGNCS's gimbaled IMU, and traces the `DEDA` keypad/display protocol (`AGS_INITIALIZATION.agc`, `FP8.aea`).
4. **[[AGS LEMAP Software FP6 and FP8 Archival Status]]**: Audits the exact surviving `FP6.aea` (Apollo 11) and `FP8.aea` (Apollo 13+) assemblies, their `yaLEMAP` verification, and the documented provenance gap in `FP6` upper memory (`4000`–`7777` octal).
5. **[[AGC vs AGS Comparison and Apollo 13 PC Plus 2 Burn]]**: Presents a comprehensive side-by-side architectural comparison and traces how AGS saved propellant and electrical power during Apollo 13's `PC+2` trans-Earth return burn (`NASA TM X-65270`).

---
**Navigation:** [[Table of Contents]] | [[Chapter 17 - The Abort Guidance System]] | Prev: [[Trans-Earth Injection and Atmospheric Reentry Guidance]] | Next: [[Backup Guidance Rationale TRW and Judith Love Cohen]]
**Related:** [[Chapter 16 - Ascent and Rendezvous]] | [[AGC-AGS Comparative Specification Table]] | [[Apollo 13 Abort Guidance Burn]]
**Sources & Docs:** [[REF-AGC-004]] | [[REF-NASA-003]] | [[REF-AGS-001]] | [FP8.aea](../../reference/source/ags/FP8/FP8.aea)
