---
title: AGC vs AGS Comparison and Apollo 13 PC Plus 2 Burn
aliases:
  - AGC vs AGS Comparison
  - Apollo 13 PC+2 Burn
  - Apollo 13 AGS
tags:
  - apollo
  - apollo-13
  - agc
  - ags
  - pc-plus-2
  - comparison
type: technical-note
chapter: 17
section: 17 - The Abort Guidance System
systems:
  - AGC
  - AGS
  - PGNCS
  - DEDA
  - Apollo-LM
status: verified
order: 6
prev: "[[AGS LEMAP Software FP6 and FP8 Archival Status]]"
next: "[[Chapter 18 - Software Engineering]]"
sources:
  - REF-AGC-002
  - REF-AGC-004
  - REF-NASA-003
  - REF-NASA-004
  - REF-AGS-001
---

# AGC vs. AGS Comparison and the Apollo 13 `PC+2` Burn

---
**Navigation:** [[Table of Contents]] | [[Chapter 17 - The Abort Guidance System]] | Prev: [[AGS LEMAP Software FP6 and FP8 Archival Status]] | Next: [[Chapter 18 - Software Engineering]]
**Related:** [[AGC-AGS Comparative Specification Table]] | [[Apollo 13]] | [[Apollo 13 Abort Guidance Burn]] | [[Fault Containment Graceful Degradation and Redundancy]]
**Sources & Docs:** [[REF-AGC-004]] | [[REF-NASA-003]] | [[REF-NASA-004]] | [Apollo_13_Review_Board_Report_19700076776.pdf](../../reference/documents/Apollo_13_Review_Board_Report_19700076776.pdf) | [NASA-ERC_LM_AGS_Design_Survey_19690024052.pdf](../../reference/documents/NASA-ERC_LM_AGS_Design_Survey_19690024052.pdf)

---

Comparing the Block II Apollo Guidance Computer (`AGC`) side-by-side with the TRW Abort Electronics Assembly (`AEA`) reveals one of the cleanest architectural contrasts in aerospace history: **a general-purpose, interrupt-driven virtual-machine computer versus a hard-real-time, fixed-schedule strapped-down controller**.

![[AGC-vs-AGS-Architecture-Comparison.svg|650]]

**Figure 17.3:** Side-by-side architectural comparison of the MIT/Raytheon Block II AGC (`15-bit + parity`, 1's complement, `36K` core rope + `2K` erasable core, `10` hardware interrupts, Executive/Waitlist) and TRW's AGS AEA (`MARCO 4418`, `18-bit` 2's complement, `4K × 18` unified core, zero interrupts, `20 ms` `DLY` cyclic loop). *Provenance:* Original comparison diagram verified against `Luminary099`, `FP8.aea`, `yaAGC`, and `yaAGS`, see [[REF-IMG-021]].

## Comprehensive Architectural Comparison (`AGC` vs. `AGS`)

| Dimension | MIT / Raytheon Block II AGC (`LGC`) | TRW / United Aircraft AGS (`AEA` / `MARCO 4418`) |
| :--- | :--- | :--- |
| **Primary Contractor** | MIT Instrumentation Laboratory & Raytheon | TRW Systems Group (software/systems) & United Aircraft (`AEA`/`ASA`) |
| **Word Width & Arithmetic** | `15-bit` data + `1` odd parity bit; **1's complement** (`+0`/`-0`) | `18-bit` data (no parity bit); **2's complement** (single `0`) |
| **Clock & Cycle Time** | `2.048 MHz` (divided to `1.024 MHz` / `11.7 µs` `MCT`) | `1.024 MHz` (`10 µs` add/load/branch, `70–73 µs` multiply/divide) |
| **Memory Architecture** | `36,864` words fixed Core Rope ROM + `2,048` words erasable RAM (banked via `EB`/`FB`/`BB`/Superbank) | `4,096` words unified ferrite core (`2,048` R/W `0000`–`3777₈` + `2,048` write-protected `4000`–`7777₈`), linear 12-bit addressing |
| **Instruction Set** | `3-bit` opcode + `EXTEND` + quarter-codes + Interpretive VM (`~40` native + `~128` interpretive ops) | `5-bit` opcode + `1` index bit + `12-bit` address (`27` assigned ops, `3` single-bit index ops) |
| **Inertial Sensor** | Gimbaled 3-axis `IMU` + `CDU`s (hardware-stabilized frame; gimbal-lock risk) | Strapped-down `ASA` (body-mounted gyros/accels; software `A11`–`A33` matrix; zero gimbal lock) |
| **Concurrency & Scheduling** | `10` hardware `RUPT`s + priority `Executive` (`7` Core Sets, `5` VACs) + `Waitlist` | **Zero interrupts**; fixed `20 ms` (`50 Hz`) minor cycle synced via `DLY`, `2.0 s` (`100`-cycle) major cycle |
| **Crew Interface** | `DSKY` (`Verb`/`Noun`/`Program`, electroluminescent 7-seg + status lamps) | `DEDA` (3-digit octal address + 5-digit signed decimal data) |
| **Mission Scope** | All phases: launch, coast, `PDI`, `P63`–`P66` landing, `P12` ascent, rendezvous, reentry | Emergency backup only: abort ascent, orbit insertion, `CSI`/`CDH`/`TPI` rendezvous, external $\Delta v$ |
| **Failure Independence** | Primary `PGNCS` (can cross-check `AGS` via `V47E`) | Independent power, cooling, sensors, CPU, `SCS` control path |

## The AGS in Crisis: Apollo 13's `PC+2` Abort Burn

Apollo 13 (`NASA TM X-65270`) demonstrated why building a completely separate, low-power backup guidance computer was worth every pound of LM payload [[REF-NASA-004]]. After Service Module cryogenic oxygen tank #2 ruptured at `55:54:53` GET on April 13, 1970, Command Module *Odyssey*'s fuel cells died and Lunar Module *Aquarius* became a powered-down lifeboat. Because the primary `PGNCS` (`LGC` + `IMU`) consumed substantial electrical power (~`150+ W` combined with `IMU` heaters and `CDU`s), Mission Control needed to power down `PGNCS` completely after executing the initial free-return trajectory adjustments—yet still retain attitude control and execute a major **Pericynthion Plus 2 Hours (`PC+2`)** abort burn to speed the crew home by ~10 hours!

```mermaid
flowchart TD
    EXPL["55:54 GET: SM O2 Tank #2 Rupture -> CM Power Loss"] --> LIFE["Crew transfers to LM Aquarius; PGNCS powered for initial free-return"]
    LIFE -->|"Transfer alignment (V47E) + Sun/Earth check"| AGSOP["Power down PGNCS (save ~100+ W) -> Can AGS guide PC+2 prep & burn"]
    AGSOP -->|"Actual Apollo 13 Record (TM X-65270)"| PC2["PC+2 Burn (79:27:39 GET): PGNCS guided 4m 24s DPS burn (~860.5 fps); AGS monitored & held attitude afterward"]
    PC2 -->|"Post-PC+2 Powerdown"| COAST["PGNCS OFF (~12 A load); AGS kept ON/warmed for attitude & midcourse checks"]
    COAST -->|"Final MCC-5 & Entry"| SEP["PGNCS re-aligned via Sun/Moon & CM PGNCS powered for Entry"]
```

Let us be scrupulously accurate against `Apollo_13_Review_Board_Report_19700076776.pdf` (`NASA TM X-65270`) [[REF-NASA-004]]:
- **What Executed the `PC+2` Burn (`79:27:39` GET)?** During the `PC+2` burn itself (`4 minutes 24 seconds`, `860.5 ft/s` $\Delta v$ using the LM Descent Engine), **PGNCS was powered up and steered the burn** (`P40` DPS), while the **AGS (`FP8`) ran in parallel as the active real-time attitude and velocity-to-gain monitor**—crucial after `PGNCS` had earlier needed a hasty alignment from *Odyssey*'s dying `IMU`!
- **Why AGS Was Indispensable (`79:40`–`137:40` GET)**: Immediately before and *especially after* `PC+2`, when electrical current in *Aquarius* had to be rationed down to **12 amperes** to survive until splashdown, **`PGNCS` was powered completely off** while **AGS (`AEA`/`ASA`/`DEDA`) stayed available at much lower power** (or was cycled cleanly without needing a fragile 3-gimbal platform alignment) to hold attitude, execute manual midcourse trim calculations, and verify orientation against the Sun and Earth terminator until `PGNCS` was powered back up for the final midcourse correction (`MCC-5`) and CM transfer [[REF-NASA-004]], [[REF-AGS-001]].

Apollo 13 proved TRW's core thesis: a lightweight, low-power, dissimilar backup computer running deterministic 20 ms cycles gave flight controllers operational flexibility that no single primary computer could have provided alone.

---
**Navigation:** [[Table of Contents]] | [[Chapter 17 - The Abort Guidance System]] | Prev: [[AGS LEMAP Software FP6 and FP8 Archival Status]] | Next: [[Chapter 18 - Software Engineering]]
**Related:** [[Chapter 18 - Software Engineering]] | [[Apollo 13]] | [[Apollo 13 Abort Guidance Burn]] | [[AGC-AGS Comparative Specification Table]]
**Sources & Docs:** [[REF-AGC-004]] | [[REF-NASA-003]] | [[REF-NASA-004]] | [Apollo_13_Review_Board_Report_19700076776.pdf](../../reference/documents/Apollo_13_Review_Board_Report_19700076776.pdf)
