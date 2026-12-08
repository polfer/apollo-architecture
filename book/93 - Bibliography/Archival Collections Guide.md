---
title: Archival Collections Guide
aliases:
  - Archival Collections
  - Research Repositories
tags:
  - apollo
  - bibliography
  - archives
  - ntrs
  - mit-museum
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
  - Ground
status: verified
---

# Archival Collections Guide

**Navigation:** [[Bibliography Index]] | [[Primary Sources Bibliography]] | [[Secondary Literature Bibliography]]

Researchers wishing to inspect original Apollo computing documents, schematics, hardware artifacts, or flight software scans beyond the subset archived in `reference/` should consult the following verified repositories.

## 1. Virtual AGC Digital Archive (`ibiblio.org/apollo`)

- **Reference:** [[REF-WEB-001]], [[REF-AGC-003]]
- **Holdings:** Complete transcribed `.agc` listings (`Comanche055`, `Luminary099`, `Colossus249`, `Luminary131`, `Artemis072`, `Skylark048`, `Aurora12`, `Sunburst120`), AGS `FP6`/`FP8` `.aea` transcriptions, cross-assemblers (`yaYUL`, `yaLEMAP`), emulators (`yaAGC`, `yaAGS`), and digitized MIT/IL & Raytheon manuals (`links2.html`, `ElectroMechanical.html`).
- **Notes on Transcription Quality:** Early transcriptions contained OCR errors in comments and occasional assembly-line typos. Upstream `virtualagc/virtualagc` maintains `ProoferComments` updates and `.binsource` octal dumps verified against surviving core-rope checksums (see [[REF-AGC-001]] and [[REF-AGC-002]]).

## 2. NASA Technical Reports Server (`ntrs.nasa.gov`) & NARA RG 255

- **Reference:** [[REF-WEB-002]], [[REF-NASA-001]]–[[REF-NASA-004]]
- **Holdings:** Public-domain NASA Manned Spacecraft Center mission evaluation reports, Apollo 13 Review Board report, NASA Electronics Research Center AGS design survey, and selected MIT/IL contract reports released to NASA.
- **NARA Fort Worth / College Park (Record Group 255):** Houses physical Apollo spacecraft engineering records, GSOP copies, and contractor deliverables from MSC/JSC.

## 3. MIT Museum & Charles Stark Draper Laboratory Archives

- **Reference:** [[REF-WEB-003]], [[REF-BIO-002]]
- **Holdings:** Original MIT Instrumentation Laboratory Apollo Guidance & Navigation program printouts (including the `Comanche055` and `Luminary099` hardcopies digitized by Paul Fjeld), physical Block I and Block II AGC hardware assemblies, core rope manufacturing artifacts, and MIT/IL E- and R-series technical reports.
- **Archival Gaps:** Certain internal MIT/IL working memos, early Block I test-rope listings, and hardware-test bench logs remain un-digitized or incomplete in public online indexes.

## 4. Smithsonian National Air and Space Museum (NASM)

- **Reference:** [[REF-WEB-003]]
- **Holdings:** Flight and test hardware from Command and Lunar Modules, DSKY units, IMU assemblies, and TRW Abort Guidance System hardware (`AEA`, `ASA`, `DEDA`).

## 5. NASA History Division (ALSJ, AFJ, & JSC Oral History Project)

- **Reference:** [[REF-DOC-005]], [[REF-BIO-001]], [[REF-BIO-004]]
- **Holdings:** Air-to-ground voice transcripts, onboard data-readout correlations, Tindallgrams, and structured oral history interviews with NASA flight controllers, astronauts, and contractor engineers.

## 6. Known Surviving Gaps in AGS Records

While Apollo 11 AGC software (`Comanche055` and `Luminary099`) survives in full and assembles bit-identically against core-rope checksums, surviving TRW Abort Guidance System documentation has notable gaps:
- Complete original TRW MARCO 4418 gate-level electrical schematics have not survived in public digital archives, leaving subtle edge-case behaviors (e.g., `DVP` division overflow and `MPR` rounding in `yaAGS`) reconstructed from instruction test routines rather than schematics ([[REF-DOC-004]]).
- In `FP6.aea` (Apollo 11 AGS), lower memory (`0000`–`3777` octal) is proofed against John Pultorak's scan of Davis Peticolas's listing, whereas pages `90` and `96` were missing from the physical copy and upper memory (`4000`–`7777` octal) was adapted from `FP8.aea` based on an identical binary checksum ([[REF-AGC-004]]).
