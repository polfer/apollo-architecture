---
title: REF-LUM-003 - Luminary099 Alarm and Restart Protection Modules
aliases:
  - REF-LUM-003
  - Luminary099 Alarms and Restarts
tags:
  - apollo
  - agc
  - luminary099
  - alarms
  - restarts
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

# REF-LUM-003: Luminary099 Alarm Handling & Restart Protection Modules

- **Title:** Luminary 1A (Build 099) Fault Tolerance & Restart Modules: `ALARM_AND_ABORT.agc`, `FRESH_START_AND_RESTART.agc`, `RESTART_TABLES.agc`, `PHASE_TABLE_MAINTENANCE.agc`, and `RESTARTS_ROUTINE.agc`
- **Author / Organization:** MIT Instrumentation Laboratory (original flight software); Sergio Navarro, Hartmuth Gutsche, Onno Hommes, Ronald S. Burkey, and Virtual AGC contributors
- **Publication Date:** 1969-07-14 (listing hardcopy timestamp) / 2009–2021 (transcription)
- **Document Identifier:** Assembly `2021112-061` (Luminary 1A rev. 099), listing pp. `211`–`243`, `1294`–`1309`, `1381`–`1385`
- **Original URL:** https://github.com/virtualagc/virtualagc/blob/master/Luminary099/ALARM_AND_ABORT.agc
- **Archival URL:** https://github.com/virtualagc/virtualagc/blob/master/Luminary099/FRESH_START_AND_RESTART.agc
- **Retrieval Date:** 2026-12-08
- **Relevant Pages:** `ALARM_AND_ABORT.agc` (pp. 1381–1385, 256 lines); `FRESH_START_AND_RESTART.agc` (pp. 211–237, 1,251 lines); `RESTART_TABLES.agc` (pp. 238–243, 303 lines); `PHASE_TABLE_MAINTENANCE.agc` (pp. 1294–1302, 415 lines); `RESTARTS_ROUTINE.agc` (pp. 1303–1309, 331 lines)
- **Local Location:** [ALARM_AND_ABORT.agc](../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc) and [FRESH_START_AND_RESTART.agc](../../reference/source/agc/virtualagc-Luminary099/FRESH_START_AND_RESTART.agc)
- **Copyright / License Status:** Public Domain (MIT Instrumentation Laboratory / NASA Contract NAS 9-4065).
- **Reliability / Provenance Notes:** Primary source for non-abortive `ALARM` / `FAILREG` logging, `BAILOUT` / `BAILOUT1` / `WHIMPER` / `ENEMA` software restart, `POODOO` / `GOPOODOO` abort cleanup, hardware `GOPROG` entry (`4000` `GOJAM`), `PHASCHNG` Type A/B/C encoding, and `RESTARTS` group recovery dispatcher.

See [[Alarm Handling - Overview]] and [[Restart Protection - Overview]].
