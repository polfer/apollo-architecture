---
title: GSOP Requirements and Software Organization
aliases:
  - GSOP Requirements
  - R-567 and R-577
  - Software Organization MIT I-Lab
tags:
  - apollo
  - software-engineering
  - gsop
  - requirements
  - mit-ilab
type: technical-note
chapter: 18
section: 18 - Software Engineering
systems:
  - AGC
  - PGNCS
  - Ground
  - Apollo-CM
  - Apollo-LM
status: verified
order: 2
prev: "[[Chapter 18 - Software Engineering]]"
next: "[[YUL Assembler Desk Checks and Configuration Control]]"
sources:
  - REF-AGC-005
  - REF-AGC-006
  - REF-NASA-002
  - REF-SWENG-001
---

# `GSOP` Requirements and Software Organization

---
**Navigation:** [[Table of Contents]] | [[Chapter 18 - Software Engineering]] | Prev: [[Chapter 18 - Software Engineering]] | Next: [[YUL Assembler Desk Checks and Configuration Control]]
**Related:** [[Margaret Hamilton]] | [[Bill Tindall]] | [[Richard Battin]] | [[David Hoag]]
**Sources & Docs:** [[REF-AGC-005]] | [[REF-AGC-006]] | [[REF-SWENG-001]] | [MIT_R-567_Luminary_GSOP_Sec6_Control_Data.pdf](../../reference/documents/MIT_R-567_Luminary_GSOP_Sec6_Control_Data.pdf) | [MIT_Colossus3_GSOP_Sec3_Digital_Autopilots_19720025985.pdf](../../reference/documents/MIT_Colossus3_GSOP_Sec3_Digital_Autopilots_19720025985.pdf)

---

Before a single `YUL` assembly card was punched for `Comanche055` or `Luminary099`, every mission equation, DSKY display format, telemetry word, and restart boundary had to be frozen in an exhaustive mathematical and operational contract: the **Guidance System Operations Plan (`GSOP`)**—report **`R-567`** for the Lunar Module (`Luminary`) and **`R-577`** for the Command Module (`Colossus`).

## The Six-Section Structure of the `GSOP`

As preserved in [ASSEMBLY_AND_OPERATION_INFORMATION.agc](../../reference/source/agc/virtualagc-Luminary099/ASSEMBLY_AND_OPERATION_INFORMATION.agc) and our local NARA/NTRS PDFs ([MIT_R-567_Luminary_GSOP_Sec6_Control_Data.pdf](../../reference/documents/MIT_R-567_Luminary_GSOP_Sec6_Control_Data.pdf) and [MIT_Colossus3_GSOP_Sec3_Digital_Autopilots_19720025985.pdf](../../reference/documents/MIT_Colossus3_GSOP_Sec3_Digital_Autopilots_19720025985.pdf)), each `GSOP` was partitioned into six authoritative volumes maintained jointly by MIT I-Lab and NASA MSC [[REF-AGC-005]], [[REF-AGC-006]], [[REF-SWENG-001]]:

| `GSOP` Section | Technical Contents | Engineering Owner |
| :--- | :--- | :--- |
| **Section 1** | Mission Phases & Functional Flow (Pre-launch, Coast, Descent, Ascent, Rendezvous, Entry) | Mission Analysis & Systems |
| **Section 2** | Digital Links & Telemetry (`UPLINK`, `DOWNLINK` 100-word lists, `AGS` `V47E` format) | Telemetry & Ground Interface |
| **Section 3** | Digital Autopilots (`DAP`, RCS phase-plane, DPS/SPS `TVC`, bending filters) | Control Systems (`MIT I-Lab`) |
| **Section 4** | Navigation, Guidance Equations, & Targeting (`SERVICER`, `QUADGUID`, `ASCENT`, `Lambert`) | Analytical Mechanics (`Battin`, `Klumpp`) |
| **Section 5** | Basic Subroutines, Executive, Waitlist, Interpreter, & Restart (`PHASE` tables) | Flight Software Architecture (`Hamilton`, `Laning`) |
| **Section 6** | Control Data, Constants, Erasable Pad Loads, & Scaling Tables | Verification & Configuration Control |

Notice the traceability between specification and code: nearly every file in `Luminary099` explicitly cross-references the `GSOP` revision it implements (for example, `LUNAR_LANDING_GUIDANCE_EQUATIONS.agc` line 1212: *"THESE EQUIVALENCIES ARE BASED ON GSOP CHAPTER 4, REVISION 16 OF P64LM"*).

## MIT I-Lab Division of Labor and NASA Coordination

Popular history sometimes collapses MIT Instrumentation Laboratory's software organization onto one person. In reality, under Laboratory Director [[Charles Stark Draper]] and Apollo Program Manager [[David Hoag]], software engineering operated through distinct, specialized teams coordinated closely with NASA MSC [[REF-NASA-002]], [[REF-SWENG-001]]:
- **Analytical & Control Equations**: [[Richard Battin]]'s mathematics group and [[Allan Klumpp]]'s powered-flight group derived recursive Kalman filters, Lambert targeting, and landing polynomials directly in `GSOP` Sections 3 and 4.
- **Operating System & Flight Software Engineering**: [[Margaret Hamilton]] led the Software Engineering division (and earlier the LM Flight Software / Systems Software effort under [[Edward Copps]]), overseeing Executive/Waitlist/Restart discipline, `DISPLAY` interfaces, system integration, and rigorous error-detection standards across `Colossus` and `Luminary`.
- **NASA Data Priority & Change Control**: At Houston, [[Bill Tindall]] chaired the Data Priority Coordination meetings—publishing blunt, practical "Tindallgrams" that cut through interagency friction, forced MIT and MSC to freeze feature creep before rope manufacture, and prioritized restart protection (`PHASE` tables) and crew usability over clever mathematical refinements [[REF-NASA-002]].

Every requested modification to a `GSOP` section or flight program had to pass through a formal **Program Change Request (`PCR`)** and **Program Change Notice (`PCN`)**, reviewed by the **Software Configuration Control Board (`CCB`)** for memory-word impact (every fixed bank held only 1,024 words!), erasable-overlay conflicts, and CPU duty-cycle budget before a single card was punched [[REF-SWENG-001]], [[REF-SWENG-002]].

---
**Navigation:** [[Table of Contents]] | [[Chapter 18 - Software Engineering]] | Prev: [[Chapter 18 - Software Engineering]] | Next: [[YUL Assembler Desk Checks and Configuration Control]]
**Related:** [[Margaret Hamilton]] | [[Bill Tindall]] | [[Richard Battin]] | [[Edward Copps]]
**Sources & Docs:** [[REF-AGC-005]] | [[REF-AGC-006]] | [[REF-SWENG-001]] | [MIT_R-567_Luminary_GSOP_Sec6_Control_Data.pdf](../../reference/documents/MIT_R-567_Luminary_GSOP_Sec6_Control_Data.pdf)
