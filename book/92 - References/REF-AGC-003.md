---
title: REF-AGC-003 - Virtual AGC Project Emulator and Cross-Assemblers
aliases:
  - REF-AGC-003
  - Virtual AGC
tags:
  - apollo
  - agc
  - ags
  - reference
  - virtualagc
  - emulation
type: reference
chapter: null
section: 92 - References
systems:
  - AGC
  - AGS
  - DSKY
  - DEDA
status: verified
---

# REF-AGC-003: Virtual AGC Emulator, Cross-Assemblers & Engineering Archive

- **Title:** Virtual AGC (Yet Another Apollo Guidance Computer Simulator — `yaAGC`, `yaYUL`, `yaAGS`, `yaLEMAP`, `yaDSKY`, `yaDEDA`)
- **Author / Organization:** Ronald S. Burkey and Virtual AGC contributors
- **Publication Date:** 2003–2026 (active upstream repository)
- **Document Identifier:** Git commit `52654f19a5f13bf12a98fd840fd82508b5630d76`
- **Original URL:** https://github.com/virtualagc/virtualagc
- **Archival URL:** https://www.ibiblio.org/apollo/
- **Retrieval Date:** 2026-12-08
- **Relevant Pages:** Source directories `yaAGC/`, `yaYUL/`, `yaAGS/`, `yaLEMAP/`, `yaDEDA/`, `yaDSKY/`, `Tools/`, `COPYING`, `LICENSE.txt`
- **Local Location:** [Virtual AGC COPYING](../../reference/source/virtualagc/COPYING) and [yaAGC Engine](../../reference/source/virtualagc/yaAGC/agc_engine.c)
- **Copyright / License Status:** GNU General Public License v2 or later (GPLv2+; see [[Virtual AGC GPLv2 License Notice]]). Original Apollo flight software assemblies remain Public Domain.
- **Reliability / Provenance Notes:** Primary modern open-source reference implementation of Block II AGC, Block II `YUL` assembler (`yaYUL`), TRW MARCO 4418 AEA emulator (`yaAGS`), and `LEMAP` assembler (`yaLEMAP`). Verified locally in isolated build tests during Milestone M1.
