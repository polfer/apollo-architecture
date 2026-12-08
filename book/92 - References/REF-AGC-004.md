---
title: REF-AGC-004 - Abort Guidance System Flight Programs FP6 and FP8
aliases:
  - REF-AGC-004
  - AGS FP6 and FP8
tags:
  - apollo
  - ags
  - reference
  - fp6
  - fp8
  - source-code
type: reference
chapter: null
section: 92 - References
systems:
  - AGS
  - DEDA
  - Apollo-LM
status: verified
---

# REF-AGC-004: Abort Guidance System Flight Programs FP6 and FP8

- **Title:** Apollo Lunar Module Abort Guidance System (AGS) Flight Program 6 (`FP6.aea`) and Flight Program 8 (`FP8.aea`)
- **Author / Organization:** TRW Systems Group (original flight software); Davis Peticolas (hardcopy preservation); John Pultorak (scanning); Ron Burkey and Mike Stewart (transcription and proofing)
- **Publication Date:** 1969–1971 (original flight programs); transcribed 2005–2017; retrieved 2026-12-08
- **Document Identifier:** `FP6` (Apollo 11) and `FP8` (Apollo 13+); Git SHA `52654f19a5f13bf12a98fd840fd82508b5630d76` (`virtualagc/virtualagc`)
- **Original URL:** https://github.com/virtualagc/virtualagc/tree/master/FP8
- **Archival URL:** https://www.ibiblio.org/apollo/yaAGS.html
- **Retrieval Date:** 2026-12-08
- **Relevant Pages:** `FP6.aea`, `FP6.binsource`, `FP8.aea`, `FP8.binsource`
- **Local Location:** [FP6.aea](../../reference/source/ags/FP6/FP6.aea) and [FP8.aea](../../reference/source/ags/FP8/FP8.aea)
- **Copyright / License Status:** Public Domain (TRW/NASA Apollo contract software transcribed into the public domain via Virtual AGC).
- **Reliability / Provenance Notes:** `FP8.aea` is completely proofed against the scanned binary listing and assembles cleanly with `yaLEMAP`. `FP6.aea` (used on Apollo 11) was adapted from `FP8.aea` using John Pultorak's scan of Davis Peticolas's listing: lower memory (`0000`–`3777` octal) is proofed and matches the binary checksum, while upper memory (`4000`–`7777` octal) shares an identical checksum with `FP8` and has had comment proofing by Mike Stewart (2017) rather than independent from-scratch code entry. Both assemble cleanly with `yaLEMAP`.
