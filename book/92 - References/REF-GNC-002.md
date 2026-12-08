---
title: REF-GNC-002 - Apollo 11 Digital Autopilot Source Modules
aliases:
  - REF-GNC-002
tags:
  - apollo
  - agc
  - dap
  - flight-control
  - reference
type: reference
chapter: null
section: 92 - References
systems:
  - AGC
  - PGNCS
  - Apollo-LM
  - Apollo-CM
status: verified
---

# REF-GNC-002: Apollo 11 Digital Autopilot Source Modules (`Luminary099` and `Comanche055`)

- **Title:** Apollo 11 LM and CM Digital Autopilot Source Modules (`DAPIDLER_PROGRAM.agc`, `P-AXIS_RCS_AUTOPILOT.agc`, `Q_R-AXIS_RCS_AUTOPILOT.agc`, `TJET_LAW.agc`, `KALMAN_FILTER.agc`, `RCS_FAILURE_MONITOR.agc`, `TRIM_GIMBAL_CONTROL_SYSTEM.agc`, `TVCDAPS.agc`, `RCS-CSM_DIGITAL_AUTOPILOT.agc`)
- **Author / Organization:** MIT Instrumentation Laboratory (flight code; `TJET_LAW.agc` by R. D. Goss and P. S. Weissman; `RCS_FAILURE_MONITOR.agc` by J. S. Miller; `TVCDAPS.agc` mod by Schlundt); Virtual AGC Project (transcription)
- **Publication Date:** 1969-04-01 (`Comanche055`) / 1969-07-14 (`Luminary099`)
- **Document Identifier:** Luminary 1A Build 099 (`2021112-061`) & Colossus 2A Build 055 (`2021113-051`)
- **Original URL:** https://github.com/chrislgarry/Apollo-11
- **Archival URL:** https://github.com/virtualagc/virtualagc
- **Retrieval Date:** 2026-12-08
- **Relevant Pages:** `Luminary099` pp. 190–192, 1403–1484; `Comanche055` pp. 961–978, 1002–1024
- **Local Location:** [DAPIDLER_PROGRAM.agc](../../reference/source/agc/Luminary099/DAPIDLER_PROGRAM.agc), [P-AXIS_RCS_AUTOPILOT.agc](../../reference/source/agc/Luminary099/P-AXIS_RCS_AUTOPILOT.agc), [Q_R-AXIS_RCS_AUTOPILOT.agc](../../reference/source/agc/Luminary099/Q_R-AXIS_RCS_AUTOPILOT.agc), [TJET_LAW.agc](../../reference/source/agc/Luminary099/TJET_LAW.agc), [KALMAN_FILTER.agc](../../reference/source/agc/Luminary099/KALMAN_FILTER.agc), [RCS_FAILURE_MONITOR.agc](../../reference/source/agc/Luminary099/RCS_FAILURE_MONITOR.agc), [TRIM_GIMBAL_CONTROL_SYSTEM.agc](../../reference/source/agc/Luminary099/TRIM_GIMBAL_CONTROL_SYSTEM.agc), [Comanche055 TVCDAPS.agc](../../reference/source/agc/Comanche055/TVCDAPS.agc)
- **Copyright / License Status:** Public Domain (Public Domain Mark 1.0; NASA/MIT work transcribed into the public domain).
- **Reliability / Provenance Notes:** Verified directly against local `reference/source/agc/Luminary099/` and `Comanche055/`. Note that in `Luminary099`, `KALMAN_FILTER.agc` implements the DAP RCS jet-torque rate-estimator (`RATELOOP`/`ROTORQUE`), whereas the navigation Kalman measurement incorporation resides in `MEASUREMENT_INCORPORATION.agc`. See also [[REF-AGC-001]], [[REF-AGC-002]], [[REF-AGC-006]].
