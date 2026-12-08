---
title: REF-LUM-001 - Luminary099 Executive and Waitlist Modules
aliases:
  - REF-LUM-001
  - Luminary099 EXECUTIVE and WAITLIST
tags:
  - apollo
  - agc
  - luminary099
  - executive
  - waitlist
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

# REF-LUM-001: Luminary099 Executive and Waitlist Modules

- **Title:** Luminary 1A (Build 099) Operating System Core: `EXECUTIVE.agc` and `WAITLIST.agc`
- **Author / Organization:** MIT Instrumentation Laboratory (original flight software); Virtual AGC Project / Ronald S. Burkey and contributors (transcription and proofing)
- **Publication Date:** 1969-07-14 (listing hardcopy timestamp) / 2009–2017 (transcription)
- **Document Identifier:** Assembly `2021112-061` (Luminary 1A rev. 099), listing pages `1103`–`1132`
- **Original URL:** https://github.com/virtualagc/virtualagc/blob/master/Luminary099/EXECUTIVE.agc
- **Archival URL:** https://github.com/virtualagc/virtualagc/blob/master/Luminary099/WAITLIST.agc
- **Retrieval Date:** 2026-12-08
- **Relevant Pages:** `EXECUTIVE.agc` (pp. 1103–1116, 508 lines in `virtualagc-Luminary099`); `WAITLIST.agc` (pp. 1117–1132, 577 lines in `virtualagc-Luminary099`)
- **Local Location:** [EXECUTIVE.agc](../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) and [WAITLIST.agc](../../reference/source/agc/virtualagc-Luminary099/WAITLIST.agc)
- **Copyright / License Status:** Public Domain (MIT Instrumentation Laboratory / NASA Contract NAS 9-4065).
- **Reliability / Provenance Notes:** Proofed against `AP11ROPE` and 5-way Luminary diff (`69/99/116/131/210`). Defines `NOVAC`, `FINDVAC`, `SPVAC`, `CHANG1`, `CHANG2`, `JOBSLEEP`, `JOBWAKE`, `PRIOCHNG`, `ENDOFJOB`, `CHANJOB`, `EJSCAN`, `DUMMYJOB` (`1201` VAC exhaustion, `1202` Core Set exhaustion), and `WAITLIST`, `TWIDDLE`, `T3RUPT`, `TASKOVER`, `LONGCALL` (`1203` Waitlist overflow, `1204` negative/zero delta-t).

See [[Executive - Overview]] and [[Waitlist - Overview]].
