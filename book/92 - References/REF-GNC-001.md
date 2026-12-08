---
title: REF-GNC-001 - Luminary099 Navigation and Orbital Guidance Modules
aliases:
  - REF-GNC-001
tags:
  - apollo
  - agc
  - navigation
  - guidance
  - kalman-filter
  - reference
type: reference
chapter: null
section: 92 - References
systems:
  - AGC
  - IMU
  - PGNCS
  - Apollo-LM
status: verified
---

# REF-GNC-001: Luminary 099 Navigation and Orbital Guidance Modules

- **Title:** Luminary 1A Build 099 Navigation, IMU Alignment, Orbital Integration, Kalman Filter, and Targeting Modules
- **Author / Organization:** MIT Instrumentation Laboratory (flight code); Virtual AGC Project (transcription)
- **Publication Date:** 1969-07-14 (original assembly); transcribed 2009–2011
- **Document Identifier:** Luminary 1A Build 099, NASA `2021112-061`
- **Original URL:** https://github.com/chrislgarry/Apollo-11/tree/master/Luminary099
- **Archival URL:** https://github.com/virtualagc/virtualagc/tree/master/Luminary099
- **Retrieval Date:** 2026-12-08
- **Relevant Pages:** `SERVICER.agc` (pp. 857–897), `PLANETARY_INERTIAL_ORIENTATION.agc` (pp. 1140–1148), `MEASUREMENT_INCORPORATION.agc` (pp. 1149–1158), `CONIC_SUBROUTINES.agc` (pp. 1159–1204), `ORBITAL_INTEGRATION.agc` (pp. 1227–1248), `INFLIGHT_ALIGNMENT_ROUTINES.agc` (pp. 1249–1258), `GENERAL_LAMBERT_AIMPOINT_GUIDANCE.agc` (pp. 651–653), `P20-P25.agc` (pp. 492–613), `P30_P37.agc` (pp. 614–617)
- **Local Location:** [MEASUREMENT_INCORPORATION.agc](../../reference/source/agc/Luminary099/MEASUREMENT_INCORPORATION.agc), [ORBITAL_INTEGRATION.agc](../../reference/source/agc/Luminary099/ORBITAL_INTEGRATION.agc), [CONIC_SUBROUTINES.agc](../../reference/source/agc/Luminary099/CONIC_SUBROUTINES.agc), [GENERAL_LAMBERT_AIMPOINT_GUIDANCE.agc](../../reference/source/agc/Luminary099/GENERAL_LAMBERT_AIMPOINT_GUIDANCE.agc), [PLANETARY_INERTIAL_ORIENTATION.agc](../../reference/source/agc/Luminary099/PLANETARY_INERTIAL_ORIENTATION.agc), [INFLIGHT_ALIGNMENT_ROUTINES.agc](../../reference/source/agc/Luminary099/INFLIGHT_ALIGNMENT_ROUTINES.agc), [SERVICER.agc](../../reference/source/agc/Luminary099/SERVICER.agc)
- **Copyright / License Status:** Public Domain (Public Domain Mark 1.0; NASA/MIT work transcribed into the public domain).
- **Reliability / Provenance Notes:** Primary flight software source listings verifying Encke orbital integration (`ORBITAL_INTEGRATION.agc`), Battin's `W`-matrix square-root measurement incorporation (`MEASUREMENT_INCORPORATION.agc`), universal conic routines (`CONIC_SUBROUTINES.agc`), and `REFSMMAT`/IMU gimbal transforms (`INFLIGHT_ALIGNMENT_ROUTINES.agc`). See also [[REF-AGC-002]].
