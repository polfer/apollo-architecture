---
title: REF-LUM-004 - Luminary099 Powered Descent and Throttle Modules
aliases:
  - REF-LUM-004
  - Luminary099 Powered Descent
tags:
  - apollo
  - agc
  - luminary099
  - powered-descent
  - guidance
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

# REF-LUM-004: Luminary099 Powered Descent, Landing Guidance, & Throttle Modules

- **Title:** Luminary 1A (Build 099) Lunar Landing Modules: `THE_LUNAR_LANDING.agc`, `THROTTLE_CONTROL_ROUTINES.agc`, `LUNAR_LANDING_GUIDANCE_EQUATIONS.agc`, `BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc`, and `SERVICER.agc`
- **Author / Organization:** MIT Instrumentation Laboratory (original flight software, incl. Allan Klumpp and Don Eyles); Hartmuth Gutsche, Ronald S. Burkey, and Virtual AGC contributors
- **Publication Date:** 1969-07-14 (listing hardcopy timestamp) / 2009–2017 (transcription)
- **Document Identifier:** Assembly `2021112-061` (Luminary 1A rev. 099), listing pp. `731`–`828`, `857`–`897`
- **Original URL:** https://github.com/virtualagc/virtualagc/blob/master/Luminary099/THE_LUNAR_LANDING.agc
- **Archival URL:** https://github.com/virtualagc/virtualagc/blob/master/Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc
- **Retrieval Date:** 2026-12-08
- **Relevant Pages:** `THE_LUNAR_LANDING.agc` (pp. 785–792, 341 lines); `THROTTLE_CONTROL_ROUTINES.agc` (pp. 793–797, 230 lines); `LUNAR_LANDING_GUIDANCE_EQUATIONS.agc` (pp. 798–828, 1,484 lines)
- **Local Location:** [THE_LUNAR_LANDING.agc](../../reference/source/agc/virtualagc-Luminary099/THE_LUNAR_LANDING.agc) and [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc)
- **Copyright / License Status:** Public Domain (MIT Instrumentation Laboratory / NASA Contract NAS 9-4065).
- **Reliability / Provenance Notes:** Primary flight code for `P63LM` braking ignition targeting (`IGNALG`/`DDUMCALC`), `P64`/`P65`/`P66`/`P67` flight sequence dispatch (`LUNLAND`, `GUILDEN`/`STERN`, `RODCOMP`), `REDESIG`/`PITFALL` Landing Point Designator, `TTF/8CL`/`ROOTPSRS`, `QUADGUID`, `THROTTLE`, and `P68` (`LANDJUNK`).

See [[Powered Descent - Overview]] and [[Landing Guidance - Overview]].
