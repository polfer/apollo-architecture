---
title: REF-DOC-004 - TRW AEA Programming Reference and AGS Hardware Specifications
aliases:
  - REF-DOC-004
  - Stiverson AEA Reference
  - MARCO 4418 Reference
tags:
  - apollo
  - ags
  - aea
  - marco-4418
  - trw
  - reference
type: reference
chapter: null
section: 92 - References
systems:
  - AGS
  - DEDA
  - Apollo-LM
status: verified
---

# REF-DOC-004: TRW AEA Programming Reference & AGS Hardware Specifications

- **Title:** Abort Electronics Assembly (AEA) Programming Reference and TRW LM Abort Guidance System Hardware Documentation
- **Author / Organization:** Fred J. Stiverson / TRW Systems Group (Redondo Beach, California)
- **Publication Date:** 1967–1969
- **Document Identifier:** TRW AEA Programming Reference (Virtual AGC AGS Documentation Collection)
- **Original URL:** https://www.ibiblio.org/apollo/yaAGS.html
- **Archival URL:** https://www.ibiblio.org/apollo/links2.html
- **Retrieval Date:** 2026-12-08
- **Relevant Pages:** MARCO 4418 18-bit 2's complement architecture, 27-instruction opcode encoding (`004`–`072` octal), index register, overflow semantics, and I/O discrete ports (`2000`/`6000` octal)
- **Local Location:** External reference only — not redistributed locally (verified alongside [aea_engine.c](../../reference/source/virtualagc/yaAGS/aea_engine.c), [yaLEMAP.c](../../reference/source/virtualagc/yaLEMAP/yaLEMAP.c), and [NASA-ERC_LM_AGS_Design_Survey_19690024052.pdf](../../reference/documents/NASA-ERC_LM_AGS_Design_Survey_19690024052.pdf))
- **Copyright / License Status:** TRW Systems Group / Grumman / NASA Apollo Lunar Module subcontract documentation; hosted externally on Virtual AGC without local PDF redistribution.
- **Reliability / Provenance Notes:** Primary programmer reference for the MARCO 4418 AEA computer, explicitly cited in `yaAGS/aea_engine.c` line 71. Note that Virtual AGC maintainers documented open edge-case questions in `DVP` division overflow and `MPR` rounding due to incomplete surviving electrical schematics.
