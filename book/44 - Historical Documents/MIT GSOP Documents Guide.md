---
title: MIT GSOP Documents Guide
aliases:
  - MIT GSOP Guide
  - R-567 R-577 R-489 Guide
tags:
  - apollo
  - agc
  - historical-document
  - mit
  - gsop
type: historical-document
chapter: null
section: 44 - Historical Documents
systems:
  - AGC
  - PGNCS
  - Apollo-CM
  - Apollo-LM
status: verified
---

# MIT GSOP Documents Guide (`R-567`, `Colossus 3`, & `R-489`)

**Navigation:** [[Historical Documents Index]] | Prev: [[Computers in Spaceflight Study Guide]] | Next: [[AGS Engineering Documents Guide]]
**Related Chapters & KG:** [[Chapter 07 - Software Architecture]] | [[Chapter 13 - Flight Control]] | [[Chapter 18 - Software Engineering]] | [[Digital Autopilot]]
**References:** [[REF-AGC-005]] | [[REF-AGC-006]] | [[REF-AGC-007]] | [[REF-LUM-002]] | [[REF-LUM-004]]

## Document Metadata

| Document | Local / External Status | Size & Pages | Reference |
| :--- | :--- | :--- | :--- |
| **MIT `R-567` Luminary GSOP, Sec. 6: Control Data** | [MIT_R-567_Luminary_GSOP_Sec6_Control_Data.pdf](../../reference/documents/MIT_R-567_Luminary_GSOP_Sec6_Control_Data.pdf) | `1.30 MB`, `84` PDF pages | [[REF-AGC-005]] |
| **MIT `Colossus 3` GSOP, Sec. 3: Digital Autopilots (Rev. 14)** | [MIT_Colossus3_GSOP_Sec3_Digital_Autopilots_19720025985.pdf](../../reference/documents/MIT_Colossus3_GSOP_Sec3_Digital_Autopilots_19720025985.pdf) | `8.94 MB`, `239` PDF pages | [[REF-AGC-006]] |
| **MIT `R-489` Users Guide to Block II AGC/LGC Interpreter** | External reference only (`hrst/archive/1687.pdf`; omitted locally pending explicit PD/MIT redistribution clearance) | — | [[REF-AGC-007]] |

## 1. How the GSOP Bridges Requirements and Assembly Code

Every flight release of `Colossus` (`CM`) and `Luminary` (`LM`) was governed by a multi-volume **Guidance System Operations Plan (`GSOP`)** authored by MIT Instrumentation Laboratory under NASA Contract `NAS 9-4065`. As `Luminary099`'s own preamble (`ASSEMBLY_AND_OPERATION_INFORMATION.agc`, lines `39`–`43`) states: *"THE DETAILS OF IMPLEMENTATION ARE SPECIFIED IN REPORT R-567, AS AMENDED."*

1. **`R-567` Section 6 (Control Data, 84 pp.):** Specifies the erasable memory parameters, flagwords, scale factors, and pad-load/downlink control constants that link ground mission planning to `CONTROLLED_CONSTANTS.agc`, `ERASABLE_ASSIGNMENTS.agc`, and `FLAGWORD_ASSIGNMENTS.agc`.
2. **`Colossus 3` Section 3 (Digital Autopilots, 239 pp.):** Documents the Command/Service Module Digital Autopilot (`DAP`), phase-plane RCS attitude switching, thrust-vector gimbal (`TVC`) control loops, and structural bending filters. Although Revision 14 targets `Colossus 3` (Apollo 15–17), its control architecture corresponds directly to `Comanche 055` (`TVCDAPS` log section: `TVCDAPS.agc`, `RCS-CSM_DIGITAL_AUTOPILOT.agc`, `JET_SELECTION_LOGIC.agc`).
3. **`R-489` (Interpreter Users Guide, External Only):** Charles A. Muntz's April 1965 specification defines the Mathematical Interpreter VM (`MPAC`, pushdown stack, opcode packing, vector/matrix semantics) implemented in `INTERPRETER.agc` (see [[Interpreter - Overview]] and [[Interpreter - Dispatch and Stack]]).

## 2. Cross-Check Against Flight Code

- Pair `R-567` Section 6 parameter definitions with [[Landing Guidance - Target Polynomial and Throttle]] (`LOWCRIT`/`HIGHCRIT`, `TABLTTF`, `REFSMMAT`, `SCALEFAC`).
- Pair `Colossus 3` Section 3 with [[Comanche055 Source Index]] (`TVCDAPS` modules).
