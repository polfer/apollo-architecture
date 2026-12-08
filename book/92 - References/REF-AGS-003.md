---
title: "REF-AGS-003 - TRW AEA MARCO 4418 Programming Reference Manual"
aliases:
  - REF-AGS-003
  - AEA Programming Reference
tags:
  - apollo
  - ags
  - reference
  - aea
  - marco-4418
  - lemap
type: reference
chapter: null
section: 92 - References
systems:
  - AGS
  - DEDA
  - Apollo-LM
status: verified
---

# REF-AGS-003: TRW AEA / MARCO 4418 Programming Reference Manual

- **Title:** Abort Electronics Assembly (AEA) / MARCO 4418 Programming Reference and LEMAP Assembler Documentation
- **Author / Organization:** TRW Systems Group (Stiverson, original AEA Programming Reference); Virtual AGC Project (archival scans and `yaAGS`/`yaLEMAP`)
- **Publication Date:** c. 1967–1969 (original TRW manual); 2005–2022 (Virtual AGC archive)
- **Document Identifier:** Virtual AGC AGS Archive (`ibiblio.org/apollo/yaAGS.html`)
- **Original URL:** https://www.ibiblio.org/apollo/yaAGS.html
- **Archival URL:** https://www.ibiblio.org/apollo/links2.html#AGS
- **Retrieval Date:** 2026-12-08
- **Relevant Pages:** AEA 18-bit 2's complement instruction set, 4,096-word memory map (`0000`–`7777` octal), I/O registers (`2001`–`6200` octal), and LEMAP directives
- **Local Location:** External manual reference; instruction decoding and register semantics verified directly against local [aea_engine.c](../../reference/source/virtualagc/yaAGS/aea_engine.c), [aea_engine.h](../../reference/source/virtualagc/yaAGS/aea_engine.h), and [yaLEMAP.c](../../reference/source/virtualagc/yaLEMAP/yaLEMAP.c)
- **Copyright / License Status:** External TRW contractor document reference (not copied locally); local verification grounded in GPLv2+ `yaAGS`/`yaLEMAP` and Public Domain `FP6.aea`/`FP8.aea`.
- **Reliability / Provenance Notes:** Primary reference for the 18-bit `MARCO 4418` instruction set (`ADD`, `SUB`, `MPY`, `MPR`, `DVP`, `CLA`, `STO`, `TRA`, `TIX`, `TMI`, `TOV`, `INP`, `OUT`, `ALS`, `ARS`, `LLS`, `LRS`, `CLZ`, `ADZ`, `DLY`, etc.) and binary scaling notation (`B`).
