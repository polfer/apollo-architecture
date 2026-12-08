---
title: OPEN-QUESTIONS
aliases:
  - Open Questions
tags:
  - apollo
  - admin
  - open-questions
type: admin
chapter: null
section: 99 - Project Administration
systems:
  - AGC
  - AGS
status: open-question
---

# OPEN-QUESTIONS

Unresolved archival gaps, transcription discrepancies, and verification questions tracked across milestones:

1. **OQ-001 (`FP6.aea` Upper-Memory Comment Proofing):** While `FP6.aea` (`reference/source/ags/FP6/FP6.aea`) matches the binary checksum of the Apollo 11 Flight Program 6 scan (`0000`–`7777` octal), Ron Burkey's header notes that `4000`–`7777` octal was adapted from `FP8.aea` because the upper-half binary checksums are identical, and only `0000`–`3777` was independently code-proofed from the `FP6` scan (comments were proofed by Mike Stewart in 2017). Any subtle comment/label differences in `4000`–`7777` between original Apollo 11 `FP6` hardcopy and `FP8` remain to be cross-checked against the `FP6_AGS_AssemblyListing.pdf` scan.
2. **OQ-002 (`chrislgarry/Apollo-11` vs. `virtualagc` `Comanche055`/`Luminary099`):** What exact line-level changes separate the 2016 `chrislgarry/Apollo-11` snapshot from current `virtualagc` HEAD (`52654f19...`), and what causes the 1 fatal `yaYUL` error on `chrislgarry/Apollo-11/Comanche055/MAIN.agc`? Queued for M7's `Transcription Notes and Discrepancies.md`.
3. **OQ-003 (AGS Flight Program 7 Documentation Gap):** `17618-H110-RO-00` notes differences between FP7 and FP8 in its foreword, yet complete FP7 source listings do not appear in `virtualagc/virtualagc`. Document this archival gap in Chapter 17.
4. **OQ-004 (MIT `R-577` / `E-2052` / `R-700` Public Redistribution Verification):** Confirm during M3–M5 whether NTRS hosts public-use copies of `E-2052` or `R-700`, or whether they remain external-only references alongside [[REF-AGC-007|R-489]].

See [[RESEARCH-QUEUE]] and [[DECISIONS]].
