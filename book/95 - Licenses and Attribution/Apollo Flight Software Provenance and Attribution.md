---
title: Apollo Flight Software Provenance and Attribution
aliases:
  - Flight Software Provenance
  - Software Attribution
tags:
  - apollo
  - provenance
  - attribution
  - agc
  - ags
type: license
chapter: null
section: 95 - Licenses and Attribution
systems:
  - AGC
  - AGS
  - PGNCS
  - Apollo-CM
  - Apollo-LM
status: verified
---

# Apollo Flight Software Provenance and Attribution

The surviving Apollo 11 and AGS flight software listings in `reference/source/` represent decades of preservation work by museums, engineers, and volunteer transcribers.

## 1. AGC Flight Software (`Comanche055` & `Luminary099`)

- **Original Authors**: MIT Instrumentation Laboratory (under NASA Contract NAS 9-4065).
- **Hardcopy Digitization**: MIT Museum hardcopy listings digitized by **Paul Fjeld**, arranged by **Deborah Douglas** (MIT Museum).
- **Transcription & Proofing**: Transcribed and maintained by **Ronald S. Burkey**, **Mike Stewart**, **John Pultorak**, and Virtual AGC contributors ([[REF-AGC-003]]).
- **Archive Mirrors Stored Locally**:
  - `chrislgarry/Apollo-11` snapshot (commit `e7576d50f7c279a707cfaa71be2020592dbf43a8`, Public Domain Mark 1.0): stored unmodified in [Comanche055](../../reference/source/agc/Comanche055/MAIN.agc) and [Luminary099](../../reference/source/agc/Luminary099/MAIN.agc) ([[REF-AGC-001]], [[REF-AGC-002]]).
  - `virtualagc/virtualagc` maintained upstream (commit `52654f19a5f13bf12a98fd840fd82508b5630d76`): stored unmodified in [virtualagc-Comanche055](../../reference/source/agc/virtualagc-Comanche055/MAIN.agc) and [virtualagc-Luminary099](../../reference/source/agc/virtualagc-Luminary099/MAIN.agc), preserving `.binsource` core-rope binary references and post-2016 `ProoferComments` fixes.

> [!NOTE]
> Preserving both snapshots transparently documents why the popular `chrislgarry/Apollo-11` mirror fails modern `yaYUL` assembly out of the box (due to 2016 filename and include mismatches in `Luminary099/MAIN.agc` and 1 fatal error in `Comanche055`), while `virtualagc`'s maintained editions assemble cleanly to bit-exact rope images.

## 2. AGS Flight Programs (`FP6` & `FP8`)

- **Original Authors**: TRW Systems Group (under NASA/Grumman Lunar Module subcontract).
- **Hardcopy Preservation & Scanning**: Preserved by **Davis Peticolas** and scanned by **John Pultorak**.
- **Transcription & Proofing**: Transcribed by **Ronald S. Burkey** (2005) and proofed by **Mike Stewart** (2017) — see [[REF-AGC-004]].
- **Archival Status**: Both [FP6.aea](../../reference/source/ags/FP6/FP6.aea) (Apollo 11) and [FP8.aea](../../reference/source/ags/FP8/FP8.aea) (Apollo 13+) are present in `reference/source/ags/` and assemble cleanly with `yaLEMAP`. However, `FP6.aea`'s upper half (`4000`–`7777` octal) was adapted from `FP8` because its binary checksum matches identically; only the lower half (`0000`–`3777` octal) was independently proofed from the `FP6` scan.

Return to [[Licenses and Attribution Index]] and [[SOURCE-MANIFEST]].
