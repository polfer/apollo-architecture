---
title: AGS LEMAP Software FP6 and FP8 Archival Status
aliases:
  - AGS Software Archival Status
  - FP6 and FP8
  - yaLEMAP
tags:
  - apollo
  - ags
  - fp6
  - fp8
  - lemap
  - archival-status
type: technical-note
chapter: 17
section: 17 - The Abort Guidance System
systems:
  - AGS
  - Apollo-LM
status: verified
order: 5
prev: "[[ASA Strapped-Down Sensors and DEDA Interface]]"
next: "[[AGC vs AGS Comparison and Apollo 13 PC Plus 2 Burn]]"
sources:
  - REF-AGC-004
  - REF-NASA-005
  - REF-AGS-003
---

# AGS LEMAP Software: `FP6` and `FP8` Archival Status

---
**Navigation:** [[Table of Contents]] | [[Chapter 17 - The Abort Guidance System]] | Prev: [[ASA Strapped-Down Sensors and DEDA Interface]] | Next: [[AGC vs AGS Comparison and Apollo 13 PC Plus 2 Burn]]
**Related:** [[AGS Flight Program 6 and 8]] | [[Source Provenance Summary]] | [[OPEN-QUESTIONS]]
**Sources & Docs:** [[REF-AGC-004]] | [[REF-NASA-005]] | [FP6.aea](../../reference/source/ags/FP6/FP6.aea) | [FP8.aea](../../reference/source/ags/FP8/FP8.aea) | [yaLEMAP.c](../../reference/source/virtualagc/yaLEMAP/yaLEMAP.c)

---

Whereas MIT Instrumentation Laboratory's `Comanche055` and `Luminary099` survived as complete, independently proofed `YUL` assembly source trees across ~90 files each, TRW's Abort Guidance System flight software (`LEMAP`—Lunar Excursion Module Assembly Program) followed a far more fragile archival path. Inspecting the actual `FP6` and `FP8` files in `reference/source/ags/` reveals an essential historical distinction between what has been **completely verified line-by-line** and what rests on **checksum equivalence and adaptation**.

## The `LEMAP` Assembly Language and `yaLEMAP`

TRW programmed the `MARCO 4418` in **`LEMAP`** (represented today by Ron Burkey's cross-assembler [yaLEMAP.c](../../reference/source/virtualagc/yaLEMAP/yaLEMAP.c)). Two features make `LEMAP` listings immediately distinct from `YUL`:
- **Explicit Binary Point Scaling (`B`)**: Almost every constant and instruction operand carries an inline binary-point annotation (`DEC 3.402B13`, `ALS 1 B1`), documenting the exact power-of-two scaling of the 18-bit fixed-point word at every line of code (`FP8.aea` lines 85–119, 435).
- **Asterisk Operands and Checksum Regions**: Prefixed `*` operators (`*STO`, `*DEC`) mark special assembler/listing formatting, while `CHECKSUM RANGE start-stop` (`FP8.aea` line 226: `CHECKSUM RANGE 0207-1004`) instructs `yaLEMAP` to compute the flight-checksum word verified by the AEA's startup self-test.

## Exact Surviving Archival Status (`FP6.aea` vs `FP8.aea`)

Both **Flight Program 6 (`FP6`, flown on Apollo 11)** and **Flight Program 8 (`FP8`, flown on Apollo 13 and later missions)** survived because former TRW engineer Davis Peticolas preserved physical assembly-listing printouts, which John Pultorak scanned and Ron Burkey and Mike Stewart transcribed (`2005`–`2017`) [[REF-AGC-004]]. However, their provenance is **not** identical:

| Property | `FP8.aea` (Apollo 13+ Flight Program 8) | `FP6.aea` (Apollo 11 Flight Program 6) |
| :--- | :--- | :--- |
| **Local Archive File** | [FP8.aea](../../reference/source/ags/FP8/FP8.aea) (`4,767` lines, `4,096` words) | [FP6.aea](../../reference/source/ags/FP6/FP6.aea) (`4,761` lines, `4,096` words) |
| **Transcription & Proofing Status** | **Fully proofed (`verified`)** against John Pultorak's scanned binary listing (`2005`, `2017`); checksums match | **Partially adapted (`verified` lower / `evidence-supported` upper)**: lower memory `0000`–`3777₈` proofed against scan; **upper memory `4000`–`7777₈` adapted from `FP8.aea`** |
| **Missing Scan Pages** | None reported in `FP8` listing header | **Pages 90 and 96** (inside `4000`–`7777₈`) missing from Peticolas's physical `FP6` printout; supplied from `FP8` |
| **Checksum Verification** | `yaLEMAP` binary matches `FP8.binsource` (`diff -s` identical) | Upper `4000`–`7777₈` shares identical binary checksum with `FP8`; `yaLEMAP` matches `FP6.binsource` (`diff -s` identical) |
| **Comment Accuracy Caveat** | Comments proofed by Mike Stewart (`2017`) | Upper-half (`4000`–`7777₈`) comments adapted from `FP8` and proofed in `2017`, not independently re-keyed from scratch |

> [!NOTE]
> **Why `FP6` Upper Memory Adaptation Is Engineering-Sound (Yet Explicitly Marked):** As Ron Burkey documented in `FP6.aea` lines 36–60, the binary checksum for the entire permanent memory block `4000`–`7777₈` in the scanned `FP6` printout is **identical** to `FP8`, proving the permanent flight algorithms in `4000`–`7777₈` were unchanged between `FP6` and `FP8` (the `FP6` -> `FP8` updates lived in the `0000`–`3777₈` tables, constants, and `FP7`/`FP8` mode refinements documented in TRW `17618-H110-RO-00` [[REF-NASA-005]]). Even so, intellectual honesty requires noting the two missing `FP6` scan pages (pages 90 and 96) as a documented archival gap in `FP6` (`OPEN-QUESTIONS`).

Both `FP6.aea` and `FP8.aea` assemble cleanly today with `yaLEMAP --unpound-page`, generating `16 KB` binary images (`4,096 × 4` bytes) that match `FP6.binsource` and `FP8.binsource` byte-for-byte via `binLEMAP` (verified locally via Docker in `tools/docker/verify_virtualagc.sh`).

---
**Navigation:** [[Table of Contents]] | [[Chapter 17 - The Abort Guidance System]] | Prev: [[ASA Strapped-Down Sensors and DEDA Interface]] | Next: [[AGC vs AGS Comparison and Apollo 13 PC Plus 2 Burn]]
**Related:** [[AGS Flight Program 6 and 8]] | [[Assembling Comanche055 Luminary099 and AGS FP8]] | [[OPEN-QUESTIONS]]
**Sources & Docs:** [[REF-AGC-004]] | [[REF-NASA-005]] | [FP6.aea](../../reference/source/ags/FP6/FP6.aea) | [FP8.aea](../../reference/source/ags/FP8/FP8.aea) | [yaLEMAP.c](../../reference/source/virtualagc/yaLEMAP/yaLEMAP.c)
