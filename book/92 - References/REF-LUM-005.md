---
title: REF-LUM-005 - Luminary099 Pinball DSKY Interface Module
aliases:
  - REF-LUM-005
  - Luminary099 PINBALL
tags:
  - apollo
  - agc
  - luminary099
  - dsky
  - pinball
  - reference
type: reference
chapter: null
section: 92 - References
systems:
  - AGC
  - DSKY
  - Apollo-LM
status: verified
---

# REF-LUM-005: Luminary099 Pinball DSKY Interface Module (`PINBALL_GAME__BUTTONS_AND_LIGHTS.agc`)

- **Title:** Luminary 1A (Build 099) Display and Keyboard Monitor: `PINBALL_GAME__BUTTONS_AND_LIGHTS.agc`
- **Author / Organization:** MIT Instrumentation Laboratory (original flight software); Virtual AGC Project / Ronald S. Burkey and contributors
- **Publication Date:** 1969-07-14 (listing hardcopy timestamp) / 2009–2017 (transcription)
- **Document Identifier:** Assembly `2021112-061` (Luminary 1A rev. 099), listing pp. `390`–`471`
- **Original URL:** https://github.com/virtualagc/virtualagc/blob/master/Luminary099/PINBALL_GAME__BUTTONS_AND_LIGHTS.agc
- **Archival URL:** https://github.com/chrislgarry/Apollo-11/blob/master/Luminary099/PINBALL_GAME_BUTTONS_AND_LIGHTS.agc
- **Retrieval Date:** 2026-12-08
- **Relevant Pages:** `PINBALL_GAME__BUTTONS_AND_LIGHTS.agc` (pp. 390–471; 3,812 lines in `virtualagc-Luminary099`, 3,798 lines in `chrislgarry/Luminary099`)
- **Local Location:** [PINBALL_GAME__BUTTONS_AND_LIGHTS.agc](../../reference/source/agc/virtualagc-Luminary099/PINBALL_GAME__BUTTONS_AND_LIGHTS.agc)
- **Copyright / License Status:** Public Domain (MIT Instrumentation Laboratory / NASA Contract NAS 9-4065).
- **Reliability / Provenance Notes:** Implements the complete Block II DSKY keyboard decoder, electroluminescent 7-segment relay table (`DSPTAB`), Verb/Noun parsing, `KEY REL` / `OPR ERR` / `COMP ACTY` / `PRO` handling, and `NVSUB`/`DSP` display subroutines. Note the double-underscore vs. single-underscore filename difference between `virtualagc` and `chrislgarry/Apollo-11`.

See [[Listing - Luminary099 PINBALL_GAME_BUTTONS_AND_LIGHTS]] and [[Transcription Notes and Discrepancies]].
