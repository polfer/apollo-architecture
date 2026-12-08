---
title: Apollo 13 Review Board Study Guide
aliases:
  - Apollo 13 Review Board Guide
  - NASA TM X-65270 Guide
tags:
  - apollo
  - apollo-13
  - ags
  - historical-document
  - nasa
type: historical-document
chapter: null
section: 44 - Historical Documents
systems:
  - AGC
  - AGS
  - Apollo-CM
  - Apollo-LM
status: verified
---

# Apollo 13 Review Board Study Guide (`NASA TM X-65270`)

**Navigation:** [[Historical Documents Index]] | Prev: [[AGS Engineering Documents Guide]] | Next: [[Transcription Notes and Discrepancies]]
**Related Chapters & KG:** [[Chapter 17 - The Abort Guidance System]] | [[Apollo 13]] | [[Apollo 13 Abort Guidance Burn]] | [[AGC vs AGS Comparison and Apollo 13 PC Plus 2 Burn]]
**References:** [[REF-NASA-004]] | [[REF-AGC-004]] | [[REF-NASA-003]]

## Document Metadata

- **Local Unmodified PDF:** [Apollo_13_Review_Board_Report_19700076776.pdf](../../reference/documents/Apollo_13_Review_Board_Report_19700076776.pdf) (`215` PDF pages, `8.60 MB`)
- **Identifier:** `NASA TM X-65270` / NTRS `19700076776` (`1970-06`, Edgar M. Cortright, Chairman)
- **License:** Public Domain / U.S. Government Work (`GOV_PUBLIC_USE_PERMITTED`)

## 1. Relevance to Apollo Computing & Backup Guidance

While `TM X-65270` is primarily the failure investigation of the Service Module Cryogenic Oxygen Tank No. 2 rupture (`GET 55:54:53`), it is also an essential primary record for **LM power-down computing operations and AGS/PGNCS cross-strapping** during the Apollo 13 lifeboat return:

1. **Power Conservation & Computer Shutdown:** To survive with limited LM battery and cooling capacity, NASA powered down the PGNCS/LGC for long trans-lunar coast phases and used the **Abort Guidance System (`AGS`)** (and coarse optical/Sun/Earth alignment techniques) to preserve attitude reference and execute midcourse corrections after the `PC+2` (`pericynthion + 2 hours`) abort maneuver.
2. **Operational Validation of Heterogeneous Redundancy:** Unlike Apollo 11 where the AGS remained an armed hot backup, Apollo 13 proved the operational value of a completely independent, low-power, strapped-down backup guidance computer (`MARCO 4418` AEA + `ASA` + `DEDA`) capable of taking over attitude control and burn execution when PGNCS power/water cooling had to be rationed.
3. **Correlating with Surviving AGS Code:** Compare the `TM X-65270` postflight operational summary against `FP8.aea` ([[AGS Source Index]], [[Abort Guidance - Overview]])—noting that Apollo 13 (`1970-04`) flew in the era between `FP6` (Apollo 11) and `FP8` (Apollo 13+ / J-missions; see [[REF-NASA-005]] and [[OPEN-QUESTIONS]] `OQ-003` regarding `FP7`).
