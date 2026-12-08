---
title: Primary Sources Bibliography
aliases:
  - Primary Sources
  - Original Engineering Documents
tags:
  - apollo
  - bibliography
  - primary-sources
  - agc
  - ags
type: bibliography
chapter: null
section: 93 - Bibliography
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

# Primary Sources Bibliography

**Navigation:** [[Bibliography Index]] | [[Secondary Literature Bibliography]] | [[Archival Collections Guide]]

This bibliography catalogs the original 1960s–1970s flight software, engineering reports, mission evaluation reports, memoranda, and flight transcripts used to verify technical and historical claims in *The Architecture of Apollo*.

## 1. Original Flight Software Listings

1. **MIT Instrumentation Laboratory**, *Comanche 055 (Colossus 2A, Assembly 2021113-051)*, April 1, 1969. Command Module Apollo 11 flight software (`85` `.agc` modules, `MAIN.agc` + assembly tables). Transcribed by Virtual AGC volunteers from MIT Museum hardcopy scans. Local archive: [Comanche055 MAIN.agc](../../reference/source/agc/Comanche055/MAIN.agc) and [virtualagc-Comanche055 MAIN.agc](../../reference/source/agc/virtualagc-Comanche055/MAIN.agc). See [[REF-AGC-001]] and [[Comanche055 Overview]].
2. **MIT Instrumentation Laboratory**, *Luminary 099 (Luminary 1A, Assembly 2021112-061)*, July 14, 1969. Lunar Module Apollo 11 flight software (`90` `.agc` modules, `MAIN.agc` + assembly tables). Local archive: [Luminary099 MAIN.agc](../../reference/source/agc/Luminary099/MAIN.agc) and [virtualagc-Luminary099 MAIN.agc](../../reference/source/agc/virtualagc-Luminary099/MAIN.agc). See [[REF-AGC-002]] and [[Luminary099 Overview]].
3. **TRW Systems Group**, *Apollo Lunar Module Abort Guidance System Flight Program 6 (`FP6`) and Flight Program 8 (`FP8`)*, 1969–1971. LEMAP assembly source preserved by Davis Peticolas, scanned by John Pultorak, transcribed and proofed by Ron Burkey and Mike Stewart. Note that `FP6` (`0000`–`3777` octal) is proofed against the Apollo 11 binary scan while `4000`–`7777` shares an identical checksum with `FP8` (with missing pages `90` and `96` filled from `FP8`). Local archive: [FP6.aea](../../reference/source/ags/FP6/FP6.aea) and [FP8.aea](../../reference/source/ags/FP8/FP8.aea). See [[REF-AGC-004]] and [[AGS Flight Program 6 and 8]].
4. **Virtual AGC Project (`virtualagc`)**, Ronald S. Burkey et al., 2003–2025. Cross-assemblers (`yaYUL`, `yaLEMAP`) and CPU/peripheral emulators (`yaAGC`, `yaAGS`, `yaDSKY`, `yaDEDA`), GPLv2+. Local archive: [COPYING](../../reference/source/virtualagc/COPYING). See [[REF-AGC-003]].

## 2. MIT Instrumentation Laboratory Reports

1. **Savage, Bernard I., and Arthur Drake**, *AGC4 Basic Training Manual, Volume I* (`MIT/IL E-2052`), January 1967. Foundational hardware, register, counter-sequence (`PINC`, `MINC`, `DINC`, `PCDU`, `MCDU`), and Block II instruction timing specification. External reference (`1689.pdf` / `1704.pdf`); see [[REF-DOC-001]].
2. **Green, Alan I., and Robert J. Filene**, *Keyboard and Display Program Operation* (`MIT/IL E-2129`), June 1967. Architecture and operator specification for `PINBALL GAME BUTTONS AND LIGHTS`. External reference (`1706.pdf`); see [[REF-DOC-002]].
3. **MIT Instrumentation Laboratory**, *User's Guide to the Block II AGC/LGC Interpreter* (`MIT/IL R-489`). Specification of interpretive vector/matrix opcodes, pushdown stack, and double/triple precision operations. External reference only; see [[REF-AGC-007]].
4. **MIT Instrumentation Laboratory**, *Guidance System Operations Plan (GSOP) for Manned LM Earth Orbital and Lunar Missions Using Program Luminary* (`MIT/IL R-567`), 1968–1969. Section 6 (*Control Data*) locally archived at [MIT_R-567_Luminary_GSOP_Sec6_Control_Data.pdf](../../reference/documents/MIT_R-567_Luminary_GSOP_Sec6_Control_Data.pdf). See [[REF-AGC-005]] and [[REF-DOC-003]].
5. **MIT Instrumentation Laboratory**, *Colossus 3 GSOP Section 3: Digital Autopilots* (`NTRS 19720025985`), locally archived at [MIT_Colossus3_GSOP_Sec3_Digital_Autopilots_19720025985.pdf](../../reference/documents/MIT_Colossus3_GSOP_Sec3_Digital_Autopilots_19720025985.pdf). See [[REF-AGC-006]].
6. **MIT Instrumentation Laboratory**, *Guidance System Operations Plan (GSOP) for Program Colossus* (`MIT/IL R-577`), 1968–1969. Cited in `Comanche055/CONTRACT_AND_APPROVALS.agc`; external reference; see [[REF-DOC-003]].

## 3. NASA & TRW Engineering and Mission Reports

1. **NASA Manned Spacecraft Center**, *Apollo 11 Mission Report* (`MSC-00171` / `NTRS 19700008096`), November 1969. Locally archived at [MSC-00171_Apollo_11_Mission_Report.pdf](../../reference/documents/MSC-00171_Apollo_11_Mission_Report.pdf). See [[REF-NASA-001]].
2. **NASA Electronics Research Center**, *Lunar Module Abort Guidance System (LM/AGS) Design Survey* (`NTRS 19690024052`), 1969. Locally archived at [NASA-ERC_LM_AGS_Design_Survey_19690024052.pdf](../../reference/documents/NASA-ERC_LM_AGS_Design_Survey_19690024052.pdf). See [[REF-NASA-003]].
3. **NASA Apollo 13 Review Board**, *Report of Apollo 13 Review Board Final Report* (`NASA TM X-65270` / `NTRS 19700076776`), June 1970. Locally archived at [Apollo_13_Review_Board_Report_19700076776.pdf](../../reference/documents/Apollo_13_Review_Board_Report_19700076776.pdf). See [[REF-NASA-004]].
4. **TRW Systems Group**, *LM/AGS Operating Manual, Flight Program 8* (`17618-H110-RO-00`), 1970; and **Fred J. Stiverson**, *AEA Programming Reference*. External references; see [[REF-NASA-005]] and [[REF-DOC-004]].
5. **NASA Manned Spacecraft Center**, *Apollo 8, 10, 13, 15, 16, and 17 Mission Reports* (`MSC-PA-R-69-1`, `MSC-00126`, `MSC-02680`, `MSC-05161`, `MSC-07230`, `JSC-07904`). See [[REF-DOC-006]].
6. **Tindall, Howard W. Jr.**, *Apollo Spacecraft Program Office Technical Memoranda ("Tindallgrams")*, NASA MSC, 1966–1969. See [[REF-DOC-007]].
7. **NASA History Division**, *Apollo Lunar Surface Journal (ALSJ)* and *Apollo Flight Journal (AFJ)* voice-loop transcripts and telemetry logs. See [[REF-DOC-005]].
8. **Tomayko, James E.**, *Computers in Spaceflight: The NASA Experience* (`NASA SP-4214` / `CR-182505`), March 1988. Official NASA History Series monograph locally archived at [NASA-CR-182505_Computers_in_Spaceflight.pdf](../../reference/documents/NASA-CR-182505_Computers_in_Spaceflight.pdf). See [[REF-NASA-002]].
