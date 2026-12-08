---
title: Computers in Spaceflight Study Guide
aliases:
  - NASA SP-4214 Study Guide
  - Tomayko Computers in Spaceflight Guide
tags:
  - apollo
  - historical-document
  - nasa
  - sp-4214
  - history
type: historical-document
chapter: null
section: 44 - Historical Documents
systems:
  - AGC
  - AGS
  - Ground
status: verified
---

# *Computers in Spaceflight* Study Guide (`NASA SP-4214`)

**Navigation:** [[Historical Documents Index]] | Prev: [[Apollo 11 Mission Report Guide]] | Next: [[MIT GSOP Documents Guide]]
**Related Chapters & KG:** [[Chapter 01 - Historical Context]] | [[Chapter 02 - Spacecraft Systems]] | [[Chapter 18 - Software Engineering]]
**References:** [[REF-NASA-002]] | [[REF-AGC-001]] | [[REF-AGC-002]] | [[REF-AGC-004]]

## Document Metadata

- **Local Unmodified PDF:** [NASA-CR-182505_Computers_in_Spaceflight.pdf](../../reference/documents/NASA-CR-182505_Computers_in_Spaceflight.pdf) (`406` PDF pages, `35.48 MB`)
- **Identifier:** `NASA SP-4214` / `NASA CR-182505` / NTRS `19880069935` (`1988-03`, James E. Tomayko)
- **License:** Public Domain / U.S. Government Sponsored Work (`PUBLIC_USE_PERMITTED`)

## 1. Historical & Architectural Scope

James E. Tomayko's official NASA History Series monograph traces onboard and ground digital computing from Gemini and Saturn V through Apollo, Skylab, and the Space Shuttle. Its greatest value for *The Architecture of Apollo* lies in **Chapter 2** (Apollo Guidance Computer & Abort Guidance System) and **Chapter 6** (Real-Time Computer Complex / Mission Control ground computing):

1. **Block I to Block II Evolution & Reliability Engineering:** Explains why NASA transitioned from Gemini's magnetic drum/core system and Block I's dual-input/single-type NOR logic to Block II's dual 3-input NOR flatpacks, coincident-current erasable ferrite core, and hand-woven core rope fixed memory.
2. **PGNCS vs. AGS Redundancy Philosophy:** Contrasts MIT Instrumentation Laboratory's general-purpose interrupt-driven Block II AGC with TRW's minimalist, non-interrupt cyclic `MARCO 4418` AEA (`4,096` × `18`-bit core).
3. **Ground Computing (`RTCC` / `MSFN`):** Places the onboard AGC in context alongside the IBM System/360 Model 75 Real-Time Computer Complex (`RTCC`) in Houston that computed state vectors, ignition targets, and uplink updates (`P27`).

## 2. Verification Guidance

> [!NOTE]
> As noted in [[REF-NASA-002]], `NASA SP-4214` is a historical synthesis monograph. Whenever specific instruction encodings, memory capacities, or Executive alarm codes (`1201`/`1202`) are discussed, verify exact details directly against [[Luminary099 Source Index]], [[Comanche055 Source Index]], [[AGS Source Index]], and `MSC-00171` ([[Apollo 11 Mission Report Guide]]).
