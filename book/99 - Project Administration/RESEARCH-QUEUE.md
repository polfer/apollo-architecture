---
title: RESEARCH-QUEUE
aliases:
  - Research Queue
tags:
  - apollo
  - admin
  - research
type: admin
chapter: null
section: 99 - Project Administration
systems:
  - AGC
  - AGS
  - PGNCS
status: verified
---

# RESEARCH-QUEUE

Pending primary-source verification items queued for Milestones M2–M8:

1. **[M2 — Imagery & Rights]** Verify individual NASA Image and Video Library IDs (`AS11-*`, MIT Museum / NARA public-domain scans of Block II AGC trays, rope memory weaving, DSKY, and TRW AEA/DEDA hardware) before storing locally in `book/90 - Images/`.
2. **[M3 — Hardware Timing & Control Pulses]** Verify exact T1–T12 pulse sequences and Block II gate counts (`~2,800` dual 3-input NOR flatpacks) against primary MIT reports and Virtual AGC `yaAGC/agc_engine.c`.
3. **[M4 — Executive & Waitlist Constants]** Confirm exact `CORE SET` count (7 vs. 12 across Luminary revisions) and `VAC` area count in `reference/source/agc/Luminary099/EXECUTIVE.agc` and `ERASABLE_ASSIGNMENTS.agc`.
4. **[M4/M5 — Apollo 11 P63–P66 Execution]** Cross-check `THE_LUNAR_LANDING.agc` and `LUNAR_LANDING_GUIDANCE_EQUATIONS.agc` against [[REF-NASA-001|MSC-00171]] and Apollo 11 air-to-ground transcripts to establish exactly which programs (`P63`, `P64`, `P66` — and *not* `P65` auto-terminal) executed on Apollo 11.
5. **[M5/M7 — AGS FP6 vs. FP8 Diff & Timing]** Inspect `reference/source/ags/FP6/FP6.aea` vs. `FP8.aea` and `reference/documents/NASA-ERC_LM_AGS_Design_Survey_19690024052.pdf` to verify exact `MARCO 4418` instruction cycle times (`20 µs` add, etc.) and memory partition details.
6. **[M6 — Biographical Verification]** Verify exact dates, organizational roles, and documented primary contributions for all 16 biographical entries in `30 - People/`, including Judith Love Cohen's documented TRW AGS work and Margaret Hamilton's Software Engineering Division leadership.
7. **[M7 — `chrislgarry/Apollo-11` vs. `virtualagc` Diff]** Document file-by-file transcription differences between `reference/source/agc/Luminary099` (`chrislgarry`) and `virtualagc-Luminary099` (`virtualagc`) in `Transcription Notes and Discrepancies.md`.

See [[OPEN-QUESTIONS]] and [[SOURCE-MANIFEST]].
