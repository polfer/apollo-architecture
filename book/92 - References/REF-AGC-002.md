---
title: REF-AGC-002 - Apollo 11 Lunar Module Software Luminary099
aliases:
  - REF-AGC-002
  - Luminary099 Source
tags:
  - apollo
  - agc
  - reference
  - luminary099
  - source-code
type: reference
chapter: null
section: 92 - References
systems:
  - AGC
  - PGNCS
  - Apollo-LM
status: verified
---

# REF-AGC-002: Apollo 11 Lunar Module Software (Luminary 099)

- **Title:** Apollo 11 Lunar Module Flight Software — Luminary 099 (Luminary 1A)
- **Author / Organization:** MIT Instrumentation Laboratory (original flight software); Virtual AGC Project / Ron Burkey, Mike Stewart, and volunteers (OCR & manual transcription); Chris Garry (`chrislgarry/Apollo-11` mirror)
- **Publication Date:** 1969 (original YUL assembly); retrieved 2026-12-08
- **Document Identifier:** Luminary 1A Build 099; Git SHA `e7576d50f7c279a707cfaa71be2020592dbf43a8` (`chrislgarry/Apollo-11`), `52654f19a5f13bf12a98fd840fd82508b5630d76` (`virtualagc/virtualagc`)
- **Original URL:** https://github.com/chrislgarry/Apollo-11/tree/master/Luminary099
- **Archival URL:** https://github.com/virtualagc/virtualagc/tree/master/Luminary099 and https://www.ibiblio.org/apollo/
- **Retrieval Date:** 2026-12-08
- **Relevant Pages:** Complete assembly listing (`MAIN.agc` + `.agc` modules, including `EXECUTIVE.agc` pp. 1103–1114, `ALARM_AND_ABORT.agc`, `THE_LUNAR_LANDING.agc`, `LUNAR_LANDING_GUIDANCE_EQUATIONS.agc`)
- **Local Location:** [Luminary099 (chrislgarry mirror)](../../reference/source/agc/Luminary099/MAIN.agc) and [Luminary099 (virtualagc verified)](../../reference/source/agc/virtualagc-Luminary099/MAIN.agc)
- **Copyright / License Status:** Public Domain (Public Domain Mark 1.0; NASA/MIT work transcribed into the public domain).
- **Reliability / Provenance Notes:** `chrislgarry/Apollo-11/Luminary099/MAIN.agc` references `$LAMBERT_AIMPOINT_GUIDANCE.agc` and `$TRIM_GIMBAL_CNTROL_SYSTEM.agc`, whereas that snapshot names the files `GENERAL_LAMBERT_AIMPOINT_GUIDANCE.agc` and `TRIM_GIMBAL_CONTROL_SYSTEM.agc`. The upstream `virtualagc-Luminary099` copy resolves those filenames, applies `ProoferComments` and 5-way Luminary diff fixes, and includes `AP11ROPE.binsource`, assembling cleanly with `yaYUL`.

See also [[Apollo Flight Software Provenance and Attribution]] and [[REF-AGC-003]].
