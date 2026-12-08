---
title: AGS Source Index
aliases:
  - AGS Software Index
  - FP6 and FP8 Source Index
tags:
  - apollo
  - ags
  - source-index
  - fp6
  - fp8
type: source-index
chapter: null
section: 40 - Original Source Code
systems:
  - AGS
  - DEDA
  - Apollo-LM
status: verified
---

# AGS Source Index (`FP6` & `FP8`)

**Navigation:** [[Original Source Code Index]] | [[Listing - AGS FP8]] | [[Listing - AGS FP6]] | [[Abort Guidance - Overview]] | [[Source Provenance Summary]]
**References:** [[REF-AGC-004]] | [[REF-SRC-002]] | [[REF-NASA-003]] | [[REF-NASA-005]]

This index catalogs the surviving **Abort Guidance System (AGS)** TRW `MARCO 4418` (`LEMAP`) assembly listings archived in `reference/source/ags/`:
- **Flight Program 6 (`FP6` — Apollo 11):** [FP6.aea](../../../reference/source/ags/FP6/FP6.aea) (4,761 lines, 85,378 bytes) + [FP6.binsource](../../../reference/source/ags/FP6/FP6.binsource).
- **Flight Program 8 (`FP8` — Apollo 13+):** [FP8.aea](../../../reference/source/ags/FP8/FP8.aea) (4,767 lines, 87,735 bytes) + [FP8.binsource](../../../reference/source/ags/FP8/FP8.binsource).

> [!NOTE]
> Unlike the modular `$INCLUDE` layout used for AGC `.agc` transcriptions, each AGS flight program resides in a single monolithic 4K-word (`0000`–`7777` octal) `.aea` source file assembled by `yaLEMAP`. See [[Transcription Notes and Discrepancies]] for the verified `0000`–`3777` vs. `4000`–`7777` octal proofing split in `FP6.aea`.

## 1. Complete AGS Archive Files (10 Files)

| Flight Program | File | Lines | Size (Bytes) |
| :--- | :--- | ---: | ---: |
| `FP6 (Apollo 11)` | [Apollo32.png](../../../reference/source/ags/FP6/Apollo32.png) | 56 | 2,613 |
| `FP6 (Apollo 11)` | [Default.style](../../../reference/source/ags/FP6/Default.style) | 10 | 432 |
| `FP6 (Apollo 11)` | [FP6.aea](../../../reference/source/ags/FP6/FP6.aea) | 4,761 | 85,378 |
| `FP6 (Apollo 11)` | [FP6.binsource](../../../reference/source/ags/FP6/FP6.binsource) | 4,515 | 43,025 |
| `FP6 (Apollo 11)` | [Main.annotation](../../../reference/source/ags/FP6/Main.annotation) | 23 | 941 |
| `FP8 (Apollo 13+)` | [Apollo32.png](../../../reference/source/ags/FP8/Apollo32.png) | 56 | 2,613 |
| `FP8 (Apollo 13+)` | [Default.style](../../../reference/source/ags/FP8/Default.style) | 10 | 432 |
| `FP8 (Apollo 13+)` | [FP8.aea](../../../reference/source/ags/FP8/FP8.aea) | 4,767 | 87,735 |
| `FP8 (Apollo 13+)` | [FP8.binsource](../../../reference/source/ags/FP8/FP8.binsource) | 4,507 | 42,268 |
| `FP8 (Apollo 13+)` | [Main.annotation](../../../reference/source/ags/FP8/Main.annotation) | 20 | 821 |

## 2. `FP8.aea` Memory Map & Searchable Section Index

| Section / `ORG` Directive | Line in `FP8.aea` | Listing Page |
| :--- | ---: | :--- |
| SECTION: Abort Guidance System (AGS).  This is Flight Program 8. | 5 | Page — |
| SECTION: correct.  However, the checksums are | 17 | Page — |
| SECTION: listing, and the checksums are correct. | 23 | Page — |
| SECTION: SCRATCH PAD STORAGE | 52 | Page 1 |
| DIRECTIVE: ORG	0000 | 53 | Page 1 |
| SECTION: TAPE LOAD STARTUP CHECKSUM | 77 | Page 1 |
| SECTION: END OF TAPE LOAD CHECKSUM PROGRAM | 124 | Page 2 |
| SECTION: Note that the CHECKSUM pseudo-op is not defined in the AGS | 220 | Page 5 |
| SECTION: checksum of the address range 0207-1004 (octal), and will | 224 | Page 5 |
| SECTION: INITIALIZE DATA FROM DOWNLINK ADDRESSES | 275 | Page 6 |
| SECTION: START OF TELEMETRY LIST | 340 | Page 8 |
| SECTION: END OF TELEMETRY LIST | 395 | Page 9 |
| DIRECTIVE: ORG	1000 | 682 | Page 17 |
| SECTION: DEDA SCALE FACTOR LOCATOR TABLE | 820 | Page 20 |
| SECTION: BITS 1-9 LAST ADDRESS OF DEDA SCALE FACTOR REGION, | 823 | Page 20 |
| SECTION: DEDA MODE SELECTION | 906 | Page 22 |
| SECTION: DEDA SCALE FACTOR SELECTION | 942 | Page 23 |
| SECTION: DOWNLINK DATA FORMATTING | 986 | Page 24 |
| SECTION: START OF NAVIGATION | 1230 | Page 31 |
| SECTION: GUIDANCE MODE CHECK | 1680 | Page 42 |
| SECTION: ORBIT INSERTION SECTION | 1812 | Page 45 |
| SECTION: DISPLAY ROUTINE SOFT PORTION. | 2100 | Page 53 |
| SECTION: EXECUTIVE PART 2. (BRANCH 50) | 2129 | Page 54 |
| DIRECTIVE: ORG	4000 | 2407 | Page 61 |
| SECTION: ATTITUDE HOLD.(40 MS) | 2740 | Page 69 |
| SECTION: RENDEZVOUS STEERING | 2801 | Page 71 |
| SECTION: DEDA DISCRETE SAMPLING | 2932 | Page 74 |
| SECTION: CSM DL OR DEDA INPUTS TO EPOCH CELLS. | 3115 | Page 79 |
| SECTION: HARDWIRED NAVIGATION | 3137 | Page 79 |
| SECTION: GUIDANCE LAW COMPUTATIONS. | 3682 | Page 93 |
| SECTION: TIME UPDATE AND EXECUTIVE PART 1. | 3777 | Page 96 |
| SECTION: DISPLAY SUBROUTINE. | 3796 | Page 96 |
| SECTION: CROSS PRODUCT SUBROUTINE. AXB=C. | 3869 | Page 98 |
| SECTION: NORMALIZE VECTOR SUBROUTINE. | 3897 | Page 99 |
| SECTION: NORMALIZE SUBROUTINE. | 4110 | Page 104 |
| SECTION: DEDA PROCESSING ENTRY | 4324 | Page 110 |
| SECTION: AGS TELEMETRY OUTPUT | 4456 | Page 113 |
| SECTION: TELEMETRY INITIALIZE | 4476 | Page 114 |
| SECTION: PGNS DOWNLINK INPUT | 4487 | Page 114 |
| SECTION: MEMORY CHECKSUM ROUTINE | 4696 | Page 119 |

## 3. `FP6.aea` Memory Map & Searchable Section Index

| Section / `ORG` Directive | Line in `FP6.aea` | Listing Page |
| :--- | ---: | :--- |
| SECTION: Abort Guidance System (AGS).  This is Flight Program 6. | 5 | Page — |
| SECTION: errors or warnings, but only the checksum | 12 | Page — |
| SECTION: 2005-01-24 RSB	Proofed 0000-3777.  The checksums all match | 15 | Page — |
| SECTION: its checksum is correct. | 17 | Page — |
| SECTION: 1.	FP8 and FP6 are extremely similar.  In fact, the checksum | 40 | Page — |
| SECTION: SCRATCH PAD STORAGE | 74 | Page 1 |
| DIRECTIVE: ORG	0000 | 75 | Page 1 |
| SECTION: TAPE LOAD STARTUP CHECKSUM | 107 | Page 1 |
| SECTION: END OF TAPE LOAD CHECKSUM PROGRAM | 152 | Page 3 |
| SECTION: Note that the CHECKSUM pseudo-op is not defined in the AGS | 246 | Page 5 |
| SECTION: checksum of the address range 0207-1004 (octal), and will | 250 | Page 5 |
| SECTION: INITIALIZE DATA FROM DOWNLINK ADDRESSES | 289 | Page 6 |
| SECTION: START OF TELEMETRY LIST | 347 | Page 7 |
| SECTION: END OF TELEMETRY LIST | 407 | Page 9 |
| SECTION: DEDA CONVERSION SCALE FACTORS | 612 | Page 14 |
| DIRECTIVE: ORG	1000 | 688 | Page 16 |
| SECTION: DEDA MODE SELECTION | 848 | Page 20 |
| SECTION: DEDA SCALE FACTOR SELECTION | 884 | Page 21 |
| SECTION: DOWNLINK DATA FORMATTING | 980 | Page 24 |
| SECTION: START OF NAVIGATION | 1185 | Page 29 |
| SECTION: GUIDANCE MODE CHECK | 1668 | Page 41 |
| SECTION: ORBIT INSERTION SECTION | 1782 | Page 44 |
| SECTION: DISPLAY ROUTINE SOFT PORTION. | 2077 | Page 52 |
| SECTION: EXECUTIVE PART 2. (BRANCH 50) | 2104 | Page 52 |
| DIRECTIVE: ORG	4000 | 2392 | Page 60 |
| SECTION: ATTITUDE HOLD.(40 MS) | 2725 | Page 68 |
| SECTION: RENDEZVOUS STEERING | 2786 | Page 70 |
| SECTION: DEDA DISCRETE SAMPLING | 2917 | Page 73 |
| SECTION: CSM DL OR DEDA INPUTS TO EPOCH CELLS. | 3100 | Page 78 |
| SECTION: HARDWIRED NAVIGATION | 3124 | Page 79 |
| SECTION: GUIDANCE LAW COMPUTATIONS. | 3676 | Page 93 |
| SECTION: TIME UPDATE AND EXECUTIVE PART 1. | 3768 | Page 95 |
| SECTION: DISPLAY SUBROUTINE. | 3787 | Page 95 |
| SECTION: CROSS PRODUCT SUBROUTINE. AXB=C. | 3864 | Page 97 |
| SECTION: NORMALIZE VECTOR SUBROUTINE. | 3892 | Page 98 |
| SECTION: NORMALIZE SUBROUTINE. | 4105 | Page 103 |
| SECTION: DEDA PROCESSING ENTRY | 4319 | Page 109 |
| SECTION: AGS TELEMETRY OUTPUT | 4450 | Page 112 |
| SECTION: TELEMETRY INITIALIZE | 4470 | Page 113 |
| SECTION: PGNS DOWNLINK INPUT | 4481 | Page 113 |
| SECTION: MEMORY CHECKSUM ROUTINE | 4690 | Page 118 |
