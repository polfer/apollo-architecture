---
title: Canonical Registry
aliases:
  - Note Registry
  - Filename Registry
tags:
  - apollo
  - research-note
  - registry
type: research-note
chapter: null
section: 94 - Research Notes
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

# Canonical Filename & Reference Registry

This registry pre-allocates **globally unique `.md` note filenames** and **`REF-*` prefix ownership** across all milestones (`M1`–`M9`) so parallel authors can cross-link deterministically with zero broken wikilinks and zero duplicate filename stems.

> [!IMPORTANT]
> All pre-registered notes across `00`–`44` and `90`–`99` are authored and verified (`M1`–`M9` complete), with **86** `REF-*` citation notes across all 22 assigned prefixes (`REF-A11`, `REF-AGC`, `REF-AGS`, `REF-ARCH`, `REF-BIO`, `REF-COM`, `REF-DOC`, `REF-EMU`, `REF-GNC`, `REF-HCI`, `REF-HIST`, `REF-HW`, `REF-IMG`, `REF-ISA`, `REF-LUM`, `REF-MEM`, `REF-MOD`, `REF-NASA`, `REF-OS`, `REF-SRC`, `REF-SWENG`, `REF-WEB`).

## 1. Disjoint `REF-*` Prefix Ownership

| Milestone | Scope | Assigned `REF-*` Prefixes |
| :--- | :--- | :--- |
| **M1** | Foundation, Primary Sources, NASA/MIT Reports | `REF-AGC-*`, `REF-NASA-*` |
| **M2** | Visual Assets & Historical Imagery | `REF-IMG-*` |
| **M3** | Chapters 01–07 | `REF-HIST-*`, `REF-HW-*`, `REF-MEM-*`, `REF-ISA-*`, `REF-ARCH-*` |
| **M4** | Chapters 08–13 | `REF-OS-*`, `REF-HCI-*`, `REF-GNC-*` |
| **M5** | Chapters 14–20 | `REF-A11-*`, `REF-AGS-*`, `REF-SWENG-*`, `REF-EMU-*` |
| **M6** | Knowledge Graph (`30`–`36`) & Bibliography (`93`) | `REF-BIO-*`, `REF-DOC-*`, `REF-WEB-*` |
| **M7** | Source Indexes (`40`), Annotated Code (`41`), Docs (`44`) | `REF-SRC-*`, `REF-LUM-*`, `REF-COM-*` |
| **M8** | Modern Code Examples (`42`) & Labs (`43`) | `REF-MOD-*` |

### M1 Registered References (`92 - References/`)

- [[REF-AGC-001]] — Apollo 11 Command Module Software (`Comanche055`)
- [[REF-AGC-002]] — Apollo 11 Lunar Module Software (`Luminary099`)
- [[REF-AGC-003]] — Virtual AGC Emulator & Cross-Assemblers (`virtualagc`)
- [[REF-AGC-004]] — Abort Guidance System Flight Programs `FP6` & `FP8`
- [[REF-AGC-005]] — MIT `R-567` Luminary GSOP Section 6 (Control Data, local PDF)
- [[REF-AGC-006]] — MIT Colossus 3 GSOP Section 3 (Digital Autopilots, local PDF)
- [[REF-AGC-007]] — MIT `R-489` Users Guide to Block II AGC/LGC Interpreter (external-only)
- [[REF-NASA-001]] — *Apollo 11 Mission Report* `MSC-00171` (local PDF)
- [[REF-NASA-002]] — *Computers in Spaceflight: The NASA Experience* `NASA SP-4214` (local PDF)
- [[REF-NASA-003]] — *LM/AGS Design Survey* NTRS `19690024052` (local PDF)
- [[REF-NASA-004]] — *Report of Apollo 13 Review Board Final Report* `NASA TM X-65270` (local PDF)
- [[REF-NASA-005]] — *TRW LM/AGS Operating Manual, Flight Program 8* `17618-H110-RO-00` (external-only)

---

## 2. Frontmatter, Admin, Licenses & Research Notes (`M1` / `M9`)

- `00 - Start Here/`: [[The Architecture of Apollo]], [[Table of Contents]], [[Reading Guide]], [[Architecture at a Glance]], [[About This Book]]
- `94 - Research Notes/`: [[Canonical Registry]], [[Terminology and Style Guide]], [[Transcription Notes and Discrepancies]], [[Verification Log]]
- `95 - Licenses and Attribution/`: [[Licenses and Attribution Index]], [[Public Domain and NASA Media Policy]], [[Virtual AGC GPLv2 License Notice]], [[Apollo Flight Software Provenance and Attribution]]
- `99 - Project Administration/`: [[PROJECT]], [[PLAN]], [[PROGRESS]], [[RESEARCH-QUEUE]], [[SOURCE-MANIFEST]], [[ASSET-MANIFEST]], [[DECISIONS]], [[OPEN-QUESTIONS]], [[VALIDATION]], [[CHANGELOG]]

---

## 3. Book Chapters `01`–`20` (`M3`, `M4`, `M5`)

### Part I: Historical & Engineering Context (`M3`)
- `01 - Historical Context/`: `Chapter 01 - Historical Context.md`, `Computing in the Early 1960s.md`, `Why Onboard Digital Computing Was Necessary.md`, `MIT Instrumentation Laboratory and Integrated Circuits.md`, `SWaP-C Constraints and Block I to Block II Evolution.md`
- `02 - Spacecraft Systems/`: `Chapter 02 - Spacecraft Systems.md`, `Apollo Mission Architecture Overview.md`, `Command Module vs Lunar Module Computing Environments.md`, `PGNCS Sensors and Engine Interfaces.md`, `Ground Computing RTCC and MSFN Integration.md`

### Part II: Computer Hardware (`M3`)
- `03 - Computer Hardware/`: `Chapter 03 - Computer Hardware.md`, `Physical Construction Trays and Wire-Wrap.md`, `RTL Dual 3-Input NOR Flatpacks.md`, `Clock Generation Timing and T1-T12 Phases.md`, `CPU Central Registers ALU and Parity.md`, `Control Pulses and Micro-Sequences.md`, `IO Channels Interrupts Power and Reliability.md`

### Part III & IV: Memory, Arithmetic, & Instruction Set (`M3`)
- `04 - Memory Architecture/`: `Chapter 04 - Memory Architecture.md`, `Erasable Ferrite Core Memory.md`, `Core Rope Fixed Memory and Weaving.md`, `Word Format and Parity Checking.md`, `Memory Banking EB FB BB and Superbank.md`
- `05 - Instruction Set/`: `Chapter 05 - Instruction Set.md`, `Opcode Encoding and Quarter-Code Instructions.md`, `The EXTEND Bit and Extended Instructions.md`, `Indexing Addressing and Bank Switching.md`, `Subroutine Calls Branching and Interrupt Control.md`, `YUL Assembly Conventions and Directives.md`
- `06 - Arithmetic and Mathematics/`: `Chapter 06 - Arithmetic and Mathematics.md`, `Ones Complement Arithmetic and End-Around Carry.md`, `Positive Zero Negative Zero and Overflow.md`, `Fixed-Point Scaling and Binary Point Discipline.md`, `Double-Precision and Triple-Precision Arithmetic.md`, `Vector Matrix Math and Numerical Error.md`

### Part V: Software Architecture, OS, Concurrency, & Fault Tolerance (`M3` + `M4`)
- `07 - Software Architecture/` (`M3`): `Chapter 07 - Software Architecture.md`, `Programs Routines Jobs and Tasks Taxonomy.md`, `The Mathematical Interpreter Virtual Machine.md`, `Interpreter Pushdown Stack and Vector Opcodes.md`, `Native vs Interpretive Execution Tradeoffs.md`
- `08 - Operating System/` (`M4`): `Chapter 08 - Operating System.md`, `Executive Priority Job Scheduler.md`, `Core Sets and Vector Accumulator Areas.md`, `Waitlist Timer-Driven Tasks.md`, `Program Dispatch and Mode Transitions.md`, `AGC OS vs Modern RTOS Comparison.md`
- `09 - Concurrency and Interrupts/` (`M4`): `Chapter 09 - Concurrency and Interrupts.md`, `Hardware Interrupt Sources and RUPT Priority.md`, `T1 through T6 Timers and Counter Increments.md`, `Critical Sections INHINT RELINT and RESUME.md`, `Cooperative vs Preemptive Concurrency in AGC.md`
- `10 - Fault Tolerance/` (`M4`): `Chapter 10 - Fault Tolerance.md`, `Hardware Parity Watchdog and Fail-Detect Circuits.md`, `Software BAILOUT and Alarm Codes.md`, `Restart Groups and PHASE Tables.md`, `Overload Degradation and Checkpoint Recovery.md`

### Part VI & VII: HCI, Navigation, Guidance, & Control (`M4`)
- `11 - Human Computer Interface/` (`M4`): `Chapter 11 - Human Computer Interface.md`, `DSKY Physical Construction and Electroluminescent Displays.md`, `Verbs Nouns Programs and Status Lamps.md`, `PINBALL GAME BUTTONS AND LIGHTS Internals.md`, `Astronaut DSKY Workflows and Human Factors.md`
- `12 - Navigation and Guidance/` (`M4`): `Chapter 12 - Navigation and Guidance.md`, `IMU Gimbals Gyroscopes Accelerometers and REFSMMAT.md`, `Reference Coordinate Frames and State Vectors.md`, `Coasting Integration and Gravity Models.md`, `Battin Recursive Kalman Filter and Radar Updates.md`, `Orbital Targeting and Lambert Conic Guidance.md`
- `13 - Flight Control/` (`M4`): `Chapter 13 - Flight Control.md`, `Digital Autopilot Architecture Overview.md`, `RCS Phase-Plane Attitude and Jet Selection.md`, `DPS and SPS Thrust Vector Control Loops.md`, `Control Loop Stability Sample Rates and Bending Modes.md`

### Part VIII–XI & XIII–XV: Missions, AGS, Practices, Emulation, & Lessons (`M5`)
- `14 - Landing on the Moon/`: `Chapter 14 - Landing on the Moon.md`, `Powered Descent Initiation and Landing Radar.md`, `P63 Braking Phase Guidance.md`, `P64 Approach Phase and Landing Point Designator.md`, `P65 Auto Terminal vs P66 Semiautomatic ROD on Apollo 11.md`, `Touchdown Engine Shutdown and Transcript Correlation.md`
- `15 - The Apollo 11 Computer Alarms/`: `Chapter 15 - The Apollo 11 Computer Alarms.md`, `Rendezvous Radar CDU 800 Hz Cycle Stealing.md`, `Alarm 1201 VAC vs Alarm 1202 Core Set Exhaustion.md`, `BAILOUT Restart Preserved and Dropped Work.md`, `Ground Call Bales Garman and Modern Backpressure.md`
- `16 - Ascent and Rendezvous/`: `Chapter 16 - Ascent and Rendezvous.md`, `P12 Lunar Ascent and Orbit Insertion.md`, `P20-P35 CSI CDH and TPI Rendezvous Sequence.md`, `Docking and Comanche055 CM Coordination.md`, `Trans-Earth Injection and Atmospheric Reentry Guidance.md`
- `17 - The Abort Guidance System/`: `Chapter 17 - The Abort Guidance System.md`, `Backup Guidance Rationale TRW and Judith Love Cohen.md`, `AEA MARCO 4418 Architecture and Memory.md`, `ASA Strapped-Down Sensors and DEDA Interface.md`, `AGS LEMAP Software FP6 and FP8 Archival Status.md`, `AGC vs AGS Comparison and Apollo 13 PC Plus 2 Burn.md`
- `18 - Software Engineering/`: `Chapter 18 - Software Engineering.md`, `GSOP Requirements and Software Organization.md`, `YUL Assembler Desk Checks and Configuration Control.md`, `Digital Hybrid and Hardware-in-the-Loop Verification.md`, `Core Rope Weaving Factory Freeze and Flight Release.md`
- `19 - Emulation and Reconstruction/`: `Chapter 19 - Emulation and Reconstruction.md`, `Building Virtual AGC on macOS and Linux.md`, `Assembling Comanche055 Luminary099 and AGS FP8.md`, `Running yaAGC yaAGS and Simulated DSKY.md`, `Debugging Breakpoints Scheduler Traces and 1202 Reproduction.md`
- `20 - Lessons for Modern Engineers/`: `Chapter 20 - Lessons for Modern Engineers.md`, `Reliability Determinism and Static Allocation.md`, `Hardware-Software Co-Design and Abstraction Overhead.md`, `Fault Containment Graceful Degradation and Redundancy.md`, `Human-in-the-Loop Observability and Verification Tradeoffs.md`

---

## 4. Knowledge Graph `30`–`36` & Bibliography `93` (`M6`)

- `30 - People/`: `People Map of Content.md`, `Margaret Hamilton.md`, `Judith Love Cohen.md`, `Charles Stark Draper.md`, `Eldon Hall.md`, `Hal Laning.md`, `Richard Battin.md`, `David Hoag.md`, `Don Eyles.md`, `Allan Klumpp.md`, `Hugh Blair-Smith.md`, `Jack Garman.md`, `Steve Bales.md`, `Edward Copps.md`, `Ramon Alonso.md`, `Bill Tindall.md`, `Apollo 11 Crew - Armstrong Aldrin Collins.md`
- `31 - Missions/`: `Missions Map of Content.md`, `Apollo 8.md`, `Apollo 10.md`, `Apollo 11.md`, `Apollo 13.md`, `Apollo 15-17 J-Missions.md`, `Apollo Command and Service Module.md`, `Apollo Lunar Module.md`, `Apollo 11 Powered Descent.md`, `Apollo 11 1201 and 1202 Alarms.md`, `Apollo 13 Abort Guidance Burn.md`
- `32 - Hardware Components/`: `Hardware Map of Content.md`, `Block II AGC Chassis.md`, `Dual 3-Input NOR Flatpack.md`, `Erasable Core Memory.md`, `Core Rope Fixed Memory.md`, `AGC Central Registers.md`, `IMU and CDU.md`, `Rendezvous and Landing Radar.md`, `DSKY Hardware.md`, `MARCO 4418 AEA.md`, `Abort Sensor Assembly.md`, `DEDA Hardware.md`
- `33 - Software Components/`: `Software Map of Content.md`, `Executive.md`, `Waitlist.md`, `AGC Mathematical Interpreter.md`, `Restart Protection and PHASE Tables.md`, `BAILOUT and Alarm Codes.md`, `PINBALL DSKY Monitor.md`, `Digital Autopilot.md`, `Powered Descent Guidance P63-P66.md`, `Rendezvous Navigation P20.md`, `Comanche055 Overview.md`, `Luminary099 Overview.md`, `AGS Flight Program 6 and 8.md`, `Battin Recursive Kalman Filter.md`, `Powered Descent Guidance Algorithm.md`, `Lambert Orbital Targeting.md`, `Rendezvous Conic Targeting.md`
- `34 - Instructions and Opcodes/`:
  - Index & AGS Reference: `AGC Instruction Set Reference.md`, `AGS MARCO 4418 Instruction Set.md`
  - Block II Standard Instructions (15): `AGC Instruction - TC.md`, `AGC Instruction - CCS.md`, `AGC Instruction - TCF.md`, `AGC Instruction - DAS.md`, `AGC Instruction - LXCH.md`, `AGC Instruction - INCR.md`, `AGC Instruction - ADS.md`, `AGC Instruction - CA.md`, `AGC Instruction - CS.md`, `AGC Instruction - INDEX.md`, `AGC Instruction - DXCH.md`, `AGC Instruction - TS.md`, `AGC Instruction - XCH.md`, `AGC Instruction - AD.md`, `AGC Instruction - MASK.md`
  - Block II Extended Instructions (18): `AGC Instruction - READ.md`, `AGC Instruction - WRITE.md`, `AGC Instruction - RAND.md`, `AGC Instruction - WAND.md`, `AGC Instruction - ROR.md`, `AGC Instruction - RXOR.md`, `AGC Instruction - EDRUPT.md`, `AGC Instruction - DV.md`, `AGC Instruction - BZF.md`, `AGC Instruction - MSU.md`, `AGC Instruction - QXCH.md`, `AGC Instruction - AUG.md`, `AGC Instruction - DIM.md`, `AGC Instruction - DCA.md`, `AGC Instruction - DCS.md`, `AGC Instruction - SU.md`, `AGC Instruction - BZMF.md`, `AGC Instruction - MP.md`
  - Block II Special / Pseudo-Op Instructions (7): `AGC Instruction - EXTEND.md`, `AGC Instruction - RELINT.md`, `AGC Instruction - INHINT.md`, `AGC Instruction - RESUME.md`, `AGC Instruction - XLQ.md`, `AGC Instruction - RETURN.md`, `AGC Instruction - NOOP.md`
- `35 - Glossary/`: `Apollo Computing Glossary.md`, `Core Set.md`, `VAC Area.md`, `Superbank.md`, `End-Around Carry.md`, `Coupling Data Unit.md`, `REFSMMAT.md`, `Landing Point Designator.md`, `Cycle Stealing.md`
- `36 - Technical Reference/`: `AGC Memory Map and Superbank Table.md`, `AGC IO Channels Reference.md`, `AGC Alarm Codes Reference.md`, `DSKY Verbs Nouns and Programs Reference.md`, `AGC-AGS Comparative Specification Table.md`, `Ones Complement Fixed-Point Arithmetic.md`, `Quaternion and REFSMMAT Rotations.md`, `Double-Precision Vector Arithmetic.md`
- `93 - Bibliography/`: `Bibliography Index.md`, `Primary Sources Bibliography.md`, `Secondary Literature Bibliography.md`, `Archival Collections Guide.md`

---

## 5. Source Code, Modern Examples, Labs & Historical Docs `40`–`44` (`M7`, `M8`)

- `40 - Original Source Code/` (`M7`): `Original Source Code Index.md`, `AGC/Comanche055/Comanche055 Source Index.md`, `AGC/Luminary099/Luminary099 Source Index.md`, `AGS/AGS Source Index.md`, `Emulator/Virtual AGC Source Index.md`, `Source Provenance/Source Provenance Summary.md`
- `41 - Annotated Source Code/` (`M7`):
  - Index: `Annotated Source Code Index.md`
  - `Executive/`: `Executive - Overview.md`, `Executive - Job Allocation.md`, `Executive - NOVAC.md`, `Executive - Priority Handling.md`, `Executive - Resource Exhaustion.md`
  - `Waitlist/`: `Waitlist - Overview.md`, `Waitlist - Task Registration and Timing.md`
  - `Interpreter/`: `Interpreter - Overview.md`, `Interpreter - Dispatch and Stack.md`
  - `Alarm Handling/`: `Alarm Handling - Overview.md`, `Alarm Handling - BAILOUT and POODOO.md`
  - `Restart Protection/`: `Restart Protection - Overview.md`, `Restart Protection - PHASE Tables and GOPROG.md`
  - `Powered Descent/`: `Powered Descent - Overview.md`, `Powered Descent - P63 to P66 Transitions.md`
  - `Landing Guidance/`: `Landing Guidance - Overview.md`, `Landing Guidance - Target Polynomial and Throttle.md`
  - `Abort Guidance/`: `Abort Guidance - Overview.md`, `Abort Guidance - FP8 Executive and Ascent.md`
  - `Full Listings/`: `Listing - Luminary099 MAIN.md`, `Listing - Luminary099 EXECUTIVE.md`, `Listing - Luminary099 WAITLIST.md`, `Listing - Luminary099 ALARM_AND_ABORT.md`, `Listing - Luminary099 THE_LUNAR_LANDING.md`, `Listing - Luminary099 PINBALL_GAME_BUTTONS_AND_LIGHTS.md`, `Listing - Comanche055 MAIN.md`, `Listing - AGS FP8.md`, `Listing - AGS FP6.md`
- `42 - Modern Code Examples/` (`M8`):
  - `Modern Code Examples Index.md`, `Python AGC Models Guide.md`, `TypeScript AGC Architecture Guide.md`, `C Block II CPU Model Guide.md`
  - Code files: `python/agc_math.py`, `python/agc_navigation.py`, `python/agc_orbital.py`, `python/agc_control_loop.py`, `python/agc_scheduler_model.py`, `python/tests/test_agc_examples.py`, `typescript/package.json`, `typescript/tsconfig.json`, `typescript/src/executive_waitlist.ts`, `typescript/src/interpreter_vm.ts`, `typescript/src/dsky_controller.ts`, `typescript/tests/apollo_architecture.test.ts`, `c/agc_cpu.h`, `c/agc_cpu.c`, `c/test_agc_cpu.c`
- `43 - Laboratory Exercises/` (`M8`):
  - `Laboratory Exercises Index.md`, `Lab 01 - Ones Complement Arithmetic.md`, `Lab 02 - Fixed-Point Scaling.md`, `Lab 03 - Instruction Decoding.md`, `Lab 04 - Short AGC Assembly Program.md`, `Lab 05 - Memory Banking and Superbank.md`, `Lab 06 - Priority Job Scheduler.md`, `Lab 07 - Interrupt Handling and T6.md`, `Lab 08 - Exhausting Scheduler Core Sets.md`, `Lab 09 - Restart Protection and PHASE Tables.md`, `Lab 10 - Simulated DSKY Workflows.md`, `Lab 11 - Building and Running Apollo 11 Software.md`, `Lab 12 - Exploring Powered Descent Guidance.md`, `Lab 13 - Reproducing the 1201 and 1202 Alarms.md`, `Lab 14 - Comparing AGC and AGS Architectures.md`
- `44 - Historical Documents/` (`M7`): `Historical Documents Index.md`, `Apollo 11 Mission Report Guide.md`, `Computers in Spaceflight Study Guide.md`, `MIT GSOP Documents Guide.md`, `AGS Engineering Documents Guide.md`, `Apollo 13 Review Board Study Guide.md`

---

## 6. Visual Assets & Diagrams `90`–`91` (Populated by `M2`)

Authors in `M3`–`M8` must embed local assets using exact filenames below (`![[Filename.ext|650]]`) and cite their corresponding `[[REF-IMG-*]]` note immediately beneath the figure.

### Verified Historical Photographs, Engineering Drawings, & Mission Imagery (`book/90 - Images/`)

- `90 - Images/Historical Photographs/AGC-Block-II-LM2-Assembly-Jurvetson.jpg` — `![[AGC-Block-II-LM2-Assembly-Jurvetson.jpg|650]]` (see [[REF-IMG-001]])
- `90 - Images/Historical Photographs/AGC-DSKY-F8-DFBW-EC96-43408-1.jpg` — `![[AGC-DSKY-F8-DFBW-EC96-43408-1.jpg|650]]` (see [[REF-IMG-002]])
- `90 - Images/Historical Photographs/AGC-Block-II-Logic-Module-NASA.jpg` — `![[AGC-Block-II-Logic-Module-NASA.jpg|650]]` (see [[REF-IMG-003]])
- `90 - Images/Historical Photographs/AGC-Block-II-NOR-Flatpack-NASA.jpg` — `![[AGC-Block-II-NOR-Flatpack-NASA.jpg|650]]` (see [[REF-IMG-004]])
- `90 - Images/Historical Photographs/AGC-Core-Rope-Memory-NASA.jpg` — `![[AGC-Core-Rope-Memory-NASA.jpg|650]]` (see [[REF-IMG-005]])
- `90 - Images/Historical Photographs/Margaret-Hamilton-AGC-Listings-NASA.jpg` — `![[Margaret-Hamilton-AGC-Listings-NASA.jpg|650]]` (see [[REF-IMG-006]])
- `90 - Images/Historical Photographs/AGS-Components-AEA-ASA-DEDA-NASA.png` — `![[AGS-Components-AEA-ASA-DEDA-NASA.png|650]]` (see [[REF-IMG-007]])
- `90 - Images/Engineering Drawings/NASA-Block-I-PGNCS-System-Diagram.png` — `![[NASA-Block-I-PGNCS-System-Diagram.png|650]]` (see [[REF-IMG-008]])
- `90 - Images/Engineering Drawings/NASA-CM-Block-II-PGNCS-Diagram.png` — `![[NASA-CM-Block-II-PGNCS-Diagram.png|650]]` (see [[REF-IMG-009]])
- `90 - Images/Engineering Drawings/NASA-LM-Block-II-PGNCS-Diagram.png` — `![[NASA-LM-Block-II-PGNCS-Diagram.png|650]]` (see [[REF-IMG-010]])
- `90 - Images/Schematics/NASA-AGC-Hardware-Block-Diagram.png` — `![[NASA-AGC-Hardware-Block-Diagram.png|650]]` (see [[REF-IMG-011]])
- `90 - Images/Schematics/NASA-AGC-Block-II-NOR-Gate-Schematic.jpg` — `![[NASA-AGC-Block-II-NOR-Gate-Schematic.jpg|650]]` (see [[REF-IMG-012]])
- `90 - Images/Schematics/NASA-LM-IMU-Gimbal-Assembly.jpg` — `![[NASA-LM-IMU-Gimbal-Assembly.jpg|650]]` (see [[REF-IMG-013]])
- `90 - Images/Mission Imagery/Apollo-11-Saturn-V-Launch-S69-39526.jpg` — `![[Apollo-11-Saturn-V-Launch-S69-39526.jpg|650]]` (see [[REF-IMG-014]])
- `90 - Images/Mission Imagery/Apollo-11-LM5-Main-Panel-DEDA-AS11-36-5389.jpg` — `![[Apollo-11-LM5-Main-Panel-DEDA-AS11-36-5389.jpg|650]]` (see [[REF-IMG-015]])
- `90 - Images/Mission Imagery/Apollo-11-Eagle-Lunar-Orbit-AS11-44-6581.jpg` — `![[Apollo-11-Eagle-Lunar-Orbit-AS11-44-6581.jpg|650]]` (see [[REF-IMG-016]])
- `90 - Images/Mission Imagery/Apollo-11-Aldrin-Lunar-Surface-AS11-40-5903.jpg` — `![[Apollo-11-Aldrin-Lunar-Surface-AS11-40-5903.jpg|650]]` (see [[REF-IMG-017]])
- `90 - Images/Mission Imagery/Apollo-11-Ascent-Rendezvous-AS11-44-6642.jpg` — `![[Apollo-11-Ascent-Rendezvous-AS11-44-6642.jpg|650]]` (see [[REF-IMG-018]])
- `90 - Images/Mission Imagery/Apollo-11-MOCR-EVA-S69-39593.jpg` — `![[Apollo-11-MOCR-EVA-S69-39593.jpg|650]]` (see [[REF-IMG-019]])
- `90 - Images/Mission Imagery/Bill-Tindall-Gene-Kranz-MOCR-Apollo11-NASA.png` — `![[Bill-Tindall-Gene-Kranz-MOCR-Apollo11-NASA.png|650]]` (see [[REF-IMG-020]])

### Original High-Contrast Diagrams & Editable Sources (`book/91 - Diagrams/`)

- `91 - Diagrams/AGC-Instruction-Encoding-and-Quarter-Codes.svg` — `![[AGC-Instruction-Encoding-and-Quarter-Codes.svg|650]]` (see [[REF-IMG-021]])
- `91 - Diagrams/AGC-vs-AGS-Architecture-Comparison.svg` — `![[AGC-vs-AGS-Architecture-Comparison.svg|650]]` (see [[REF-IMG-021]])
- `91 - Diagrams/Apollo-11-1202-Alarm-Cycle-Stealing-Timeline.svg` — `![[Apollo-11-1202-Alarm-Cycle-Stealing-Timeline.svg|650]]` (see [[REF-IMG-021]])
- `91 - Diagrams/Apollo-11-Powered-Descent-Profile-P63-P66.svg` — `![[Apollo-11-Powered-Descent-Profile-P63-P66.svg|650]]` (see [[REF-IMG-021]])
- `91 - Diagrams/Block-II-AGC-15bit-Word-and-Memory-Banking.svg` — `![[Block-II-AGC-15bit-Word-and-Memory-Banking.svg|650]]` (see [[REF-IMG-021]])
- `91 - Diagrams/Block-II-AGC-Central-Registers-and-Bus.svg` — `![[Block-II-AGC-Central-Registers-and-Bus.svg|650]]` (see [[REF-IMG-021]])
- `91 - Diagrams/Core-Rope-Sense-Line-Principle.svg` — `![[Core-Rope-Sense-Line-Principle.svg|650]]` (see [[REF-IMG-021]])
- `91 - Diagrams/DSKY-Front-Panel-Annotated.svg` — `![[DSKY-Front-Panel-Annotated.svg|650]]` (see [[REF-IMG-021]])
- `91 - Diagrams/Executive-Waitlist-Interrupt-Flow.mmd` — editable `.mmd` source (see [[REF-IMG-021]])
- `91 - Diagrams/LM-Coordinate-Frames-and-IMU-Gimbals.svg` — `![[LM-Coordinate-Frames-and-IMU-Gimbals.svg|650]]` (see [[REF-IMG-021]])
- `91 - Diagrams/PGNCS-and-AGS-Redundancy-Architecture.mmd` — editable `.mmd` source (see [[REF-IMG-021]])
- `91 - Diagrams/RCS-Phase-Plane-Deadband-Control.svg` — `![[RCS-Phase-Plane-Deadband-Control.svg|650]]` (see [[REF-IMG-021]])
- `91 - Diagrams/Restart-Group-PHASE-Recovery.mmd` — editable `.mmd` source (see [[REF-IMG-021]])

### M2 Registered Visual References (`92 - References/`)

- [[REF-IMG-001]] — Block II AGC LM-2 Assembly
- [[REF-IMG-002]] — Apollo DSKY Unit EC96-43408-1
- [[REF-IMG-003]] — Block II AGC Logic Module
- [[REF-IMG-004]] — Block II AGC NOR Flatpack
- [[REF-IMG-005]] — AGC Core Rope Memory Module
- [[REF-IMG-006]] — Margaret Hamilton with AGC Listings
- [[REF-IMG-007]] — LM Abort Guidance System Hardware
- [[REF-IMG-008]] — Block I PGNCS Block Diagram
- [[REF-IMG-009]] — CM Block II PGNCS Block Diagram
- [[REF-IMG-010]] — LM Block II PGNCS Block Diagram
- [[REF-IMG-011]] — AGC Internal Block Diagram
- [[REF-IMG-012]] — Block II AGC NOR Gate Schematic
- [[REF-IMG-013]] — LM IMU Gimbal Assembly Diagram
- [[REF-IMG-014]] — Apollo 11 Launch S69-39526
- [[REF-IMG-015]] — LM-5 Main Panel & DEDA AS11-36-5389
- [[REF-IMG-016]] — Eagle in Lunar Orbit AS11-44-6581
- [[REF-IMG-017]] — Aldrin on Lunar Surface AS11-40-5903
- [[REF-IMG-018]] — Eagle Ascent Rendezvous AS11-44-6642
- [[REF-IMG-019]] — Mission Control MOCR S69-39593
- [[REF-IMG-020]] — Bill Tindall and Gene Kranz in MOCR
- [[REF-IMG-021]] — Original High-Contrast Architectural Diagrams Suite
- [[REF-IMG-022]] — External-Only Historical Imagery (Unverified or Restricted Copyright)
