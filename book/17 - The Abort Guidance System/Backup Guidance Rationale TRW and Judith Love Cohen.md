---
title: Backup Guidance Rationale TRW and Judith Love Cohen
aliases:
  - AGS Rationale and Judith Love Cohen
  - TRW Abort Guidance
  - Judith Love Cohen AGS
tags:
  - apollo
  - ags
  - trw
  - judith-love-cohen
  - redundancy
type: technical-note
chapter: 17
section: 17 - The Abort Guidance System
systems:
  - AGS
  - Apollo-LM
  - PGNCS
status: evidence-supported
order: 2
prev: "[[Chapter 17 - The Abort Guidance System]]"
next: "[[AEA MARCO 4418 Architecture and Memory]]"
sources:
  - REF-NASA-003
  - REF-AGS-001
  - REF-AGS-002
---

# Backup Guidance Rationale, TRW, and Judith Love Cohen

---
**Navigation:** [[Table of Contents]] | [[Chapter 17 - The Abort Guidance System]] | Prev: [[Chapter 17 - The Abort Guidance System]] | Next: [[AEA MARCO 4418 Architecture and Memory]]
**Related:** [[Judith Love Cohen]] | [[Apollo Lunar Module]] | [[Fault Containment Graceful Degradation and Redundancy]]
**Sources & Docs:** [[REF-NASA-003]] | [[REF-AGS-001]] | [[REF-AGS-002]] | [NASA-ERC_LM_AGS_Design_Survey_19690024052.pdf](../../reference/documents/NASA-ERC_LM_AGS_Design_Survey_19690024052.pdf)

---

In the Lunar Module, mass and power budgets ruled out carrying a second complete gimbaled Inertial Measurement Unit (`IMU`) and second Block II Apollo Guidance Computer. Even if Grumman had found the mass for two identical PGNCS strings, identical hardware and software would share **common-mode failure vulnerabilities**: a single bug in `Luminary`'s Executive or a single gimbal-lock condition in the IMU could disable both computers simultaneously. NASA's solution, documented in the 1969 NASA Electronics Research Center *LM/AGS Design Survey* (`NASA CR-103784`) and *Apollo Experience Report* (`NASA TN D-8249`), was **functional and architectural independence** [[REF-NASA-003]], [[REF-AGS-001]].

## Why Apollo Scoped the AGS to Abort and Rendezvous

To fit a complete backup inertial navigation computer, sensor package, and crew display into roughly **60 lbm and ~130 watts**—less than a quarter of PGNCS's resource footprint—TRW and NASA deliberately pared back mission responsibilities:
- **What AGS Did NOT Do**: AGS never guided translunar coast, never controlled lunar powered descent to touchdown (no Landing Radar interface, no quartic `P63`/`P64` polynomial, no `LPD` or `ROD` throttle servo), and never supported optical sextant star sightings.
- **What AGS DID Do**: AGS continuously tracked LM attitude and state vectors in the background (initialized from PGNCS via `V47E` or manual `DEDA` entry), and in an emergency could **abort powered descent** (commanding stage separation and `APS` ascent), execute **lunar orbit insertion**, compute and steer **CSI/CDH/TPI rendezvous** using Rendezvous Radar (`RR`) range/range-rate updates, and perform external $\Delta v$ burns—controlling LM attitude through the independent Stabilization and Control System (`SCS`) [[REF-NASA-003]], [[REF-AGS-001]].

## TRW's Systems Engineering Organization and Judith Love Cohen

NASA awarded the Lunar Module Abort Guidance System subcontract (under prime contractor Grumman) to **TRW Systems Group** (originally Space Technology Laboratories / Ramo-Wooldridge), drawing on TRW's experience with ballistic-missile guidance and strapped-down inertial mathematics. Inside TRW's guidance and electronics teams, systems integration, software verification, and hardware-software interface testing were deeply collaborative efforts spanning dozens of engineers, mathematicians, and programmers (including Flight Program authors and test leads documented in `TN D-8249` and TRW manuals).

Among TRW's key engineers on the Abort Guidance System was **Judith Love Cohen** (1933–2016), an electrical engineer educated at Brooklyn College and USC (M.S. Engineering) who joined Space Technology Laboratories / TRW in the late 1950s and worked on Minuteman missile guidance, the Lunar Excursion Module Abort Guidance System, and later the Pioneer, Tracking and Data Relay Satellite (`TDRS`), and Hubble programs [[REF-AGS-002]].

> [!WARNING]
> **Separating Documented Record (`evidence-supported`) from Viral Retellings (`unverified-account`):**
> - **Verified / Evidence-Supported Career Record:** Primary institutional records (USC Viterbi memorial archives and TRW engineering histories) document that Judith Love Cohen worked at TRW as an electrical/systems engineer on the Apollo LM Abort Guidance System (`AGS`), contributing to system engineering and problem resolution during AGS development and qualification [[REF-AGS-002]].
> - **Unverified Popular Claims:** Widely circulated social-media biographies frequently claim that Cohen *"wrote the software that saved Apollo 13"* or *"personally solved an AGS bug on the day she gave birth to Jack Black (August 28, 1969), directly saving the Apollo 13 astronauts."* No surviving TRW assembly listing (`FP6.aea`/`FP8.aea`), NASA `TN D-8249` experience report, or `Apollo 13 Review Board` report corroborates single-author software authorship or ties a specific August 1969 software patch to Apollo 13's April 1970 flight. As Chapter 17's archival audit shows, `FP6` was already flown on Apollo 11 in July 1969, and Apollo 13's `AGS` `PC+2` burn used standard AGS attitude-hold and external $\Delta v$ capabilities designed years earlier by the broader TRW team [[REF-AGS-001]], [[REF-AGS-002]], [[REF-NASA-004]].

Honoring Cohen's genuine role as a pioneering woman aerospace electrical engineer at TRW requires respecting the actual engineering record: Apollo's backup guidance system succeeded precisely because disciplined multi-person teams at TRW and NASA verified every interface, discrete, and numerical scaling factor before flight.

---
**Navigation:** [[Table of Contents]] | [[Chapter 17 - The Abort Guidance System]] | Prev: [[Chapter 17 - The Abort Guidance System]] | Next: [[AEA MARCO 4418 Architecture and Memory]]
**Related:** [[Judith Love Cohen]] | [[Fault Containment Graceful Degradation and Redundancy]] | [[AGC vs AGS Comparison and Apollo 13 PC Plus 2 Burn]]
**Sources & Docs:** [[REF-NASA-003]] | [[REF-AGS-001]] | [[REF-AGS-002]] | [NASA-ERC_LM_AGS_Design_Survey_19690024052.pdf](../../reference/documents/NASA-ERC_LM_AGS_Design_Survey_19690024052.pdf)
