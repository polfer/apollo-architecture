---
title: AGS Engineering Documents Guide
aliases:
  - AGS Documents Guide
  - LM AGS Design Survey Guide
tags:
  - apollo
  - ags
  - historical-document
  - trw
  - nasa
type: historical-document
chapter: null
section: 44 - Historical Documents
systems:
  - AGS
  - DEDA
  - Apollo-LM
status: verified
---

# AGS Engineering Documents Guide (`19690024052` & `17618-H110-RO-00`)

**Navigation:** [[Historical Documents Index]] | Prev: [[MIT GSOP Documents Guide]] | Next: [[Apollo 13 Review Board Study Guide]]
**Related Chapters & KG:** [[Chapter 17 - The Abort Guidance System]] | [[Abort Guidance - Overview]] | [[Abort Guidance - FP8 Executive and Ascent]] | [[AGS Source Index]]
**References:** [[REF-NASA-003]] | [[REF-NASA-005]] | [[REF-AGC-004]] | [[REF-SRC-002]]

## Document Metadata

| Document | Local / External Status | Size & Pages | Reference |
| :--- | :--- | :--- | :--- |
| **NASA/ERC *LM/AGS Design Survey*** | [NASA-ERC_LM_AGS_Design_Survey_19690024052.pdf](../../reference/documents/NASA-ERC_LM_AGS_Design_Survey_19690024052.pdf) | `15.89 MB`, `97` PDF pages | [[REF-NASA-003]] |
| **TRW `17618-H110-RO-00` *LM/AGS Operating Manual, Flight Program 8*** | External reference only (TRW manual on ibiblio; lacks explicit NTRS public-use determination) | — | [[REF-NASA-005]] |

## 1. Engineering Content of the NASA/ERC Design Survey (`1969-01`)

Produced by the NASA Electronics Research Center (`ERC`) Guidance and Control Design Criteria Program, `19690024052` (`NASA CR-103784`) provides the clearest primary engineering synthesis of TRW's **Abort Guidance System (`AGS`)**:

1. **Three-Subsystem Hardware Architecture:**
   - **Abort Electronics Assembly (`AEA`):** TRW's `MARCO 4418` 18-bit 2's complement general-purpose digital computer (`4,096` words of coincident-current ferrite core memory, `2,048` fixed + `2,048` scratchpad/variable or `4K` unified word space per flight program `ORG` layout, index registers `X1`–`X3`, hardware multiply/divide, and `DLY` cyclic timing).
   - **Abort Sensor Assembly (`ASA`):** Strapped-down rate-integrating gyroscopes and pendulous accelerometers mounted rigidly to the LM structure—eliminating the PGNCS's heavy 3-gimbal inertial platform for true hardware failure independence.
   - **Data Entry and Display Assembly (`DEDA`):** Minimalist 16-key (`0`–`9`, `+`, `-`, `CLR`, `READ OUT`, `ENTR`, `HOLD`) octal/decimal crew interface using 3-digit address + 5-digit signed readout.
2. **Software Cycle & Failure Independence:** Documents the `20 ms`/`40 ms` minor cycle and `2.0`-second major cycle executive structure verified directly in [[Listing - AGS FP8]] (`TIMEA`/`EXEC`/`EXEC1`) and [[Abort Guidance - FP8 Executive and Ascent]].
3. **TRW Flight Program Evolution (`FP6`, `FP7`, `FP8`):** While `17618-H110-RO-00` (`[[REF-NASA-005]]`) documents the foreword differences between `FP7` and `FP8`, and `FP6.aea`/`FP8.aea` survive in `reference/source/ags/`, complete `FP7` source listings remain an archival gap noted in [[OPEN-QUESTIONS]] (`OQ-003`) and [[Transcription Notes and Discrepancies]].
