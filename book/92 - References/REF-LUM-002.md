---
title: REF-LUM-002 - Luminary099 Mathematical Interpreter Module
aliases:
  - REF-LUM-002
  - Luminary099 INTERPRETER
tags:
  - apollo
  - agc
  - luminary099
  - interpreter
  - reference
type: reference
chapter: null
section: 92 - References
systems:
  - AGC
  - PGNCS
  - Apollo-LM
status: verified
---

# REF-LUM-002: Luminary099 Mathematical Interpreter Module (`INTERPRETER.agc`)

- **Title:** Luminary 1A (Build 099) Mathematical Interpreter: `INTERPRETER.agc`
- **Author / Organization:** MIT Instrumentation Laboratory (original flight software); Virtual AGC Project / Ronald S. Burkey and contributors (transcription and proofing)
- **Publication Date:** 1969-07-14 (listing hardcopy timestamp) / 2009–2021 (transcription)
- **Document Identifier:** Assembly `2021112-061` (Luminary 1A rev. 099), listing pages `1002`–`1094`
- **Original URL:** https://github.com/virtualagc/virtualagc/blob/master/Luminary099/INTERPRETER.agc
- **Archival URL:** https://www.ibiblio.org/apollo/
- **Retrieval Date:** 2026-12-08
- **Relevant Pages:** `INTERPRETER.agc` (pp. 1002–1094, 3,088 lines in `virtualagc-Luminary099`)
- **Local Location:** [INTERPRETER.agc](../../reference/source/agc/virtualagc-Luminary099/INTERPRETER.agc)
- **Copyright / License Status:** Public Domain (MIT Instrumentation Laboratory / NASA Contract NAS 9-4065).
- **Reliability / Provenance Notes:** Implements the Block II AGC double-precision, triple-precision, and 3D vector/matrix virtual machine (`INTPRET`, `INTRSM`, `DANZIG`, `NEWOPS`, `OPJUMP`, `ADDRESS`, `PUSHUP`, `INDJUMP`, `MISCJUMP`, `UNAJUMP`, `PDDL`, `PDVL`, `STADR`, `EXIT`), operating out of VAC work areas (`MPAC`, `PUSHLOC`, `FIXLOC`, `MODE`, `EDOP`, `OVFIND`).

See [[Interpreter - Overview]] and [[Interpreter - Dispatch and Stack]].
