---
title: REF-SRC-001 - Virtual AGC Transcription Proofing and Binsource Verification
aliases:
  - REF-SRC-001
  - ProoferComments History
tags:
  - apollo
  - reference
  - provenance
  - virtualagc
  - transcription
type: reference
chapter: null
section: 92 - References
systems:
  - AGC
  - AGS
status: verified
---

# REF-SRC-001: Virtual AGC Transcription, Proofing, & Binsource Verification

- **Title:** Virtual AGC Flight Software Transcription, OCR Comment Proofing (`ProoferComments`), and Core-Rope Binary Verification (`ropediff.py`, `.binsource`)
- **Author / Organization:** Ronald S. Burkey, Mike Stewart, John Pultorak, Hartmuth Gutsche, Onno Hommes, Sergio Navarro, and Virtual AGC contributors
- **Publication Date:** 2003–2021 (repository snapshot 2026-12-08)
- **Document Identifier:** Git commit `52654f19a5f13bf12a98fd840fd82508b5630d76` (`virtualagc/virtualagc`) vs. `e7576d50f7c279a707cfaa71be2020592dbf43a8` (`chrislgarry/Apollo-11`)
- **Original URL:** https://github.com/virtualagc/virtualagc
- **Archival URL:** https://www.ibiblio.org/apollo/
- **Retrieval Date:** 2026-12-08
- **Relevant Pages:** Repository provenance records, `Tools/oct2bin.c`, `Tools/ropediff.py`, `PROVENANCE.json`, `CHECKSUMS.sha256`
- **Local Location:** [PROVENANCE.json](../../reference/PROVENANCE.json), [CHECKSUMS.sha256](../../reference/CHECKSUMS.sha256), and [ropediff.py](../../reference/source/virtualagc/Tools/ropediff.py)
- **Copyright / License Status:** Virtual AGC tooling under GPLv2+ ([[Virtual AGC GPLv2 License Notice]]); transcribed Apollo flight software listings and `.binsource` octal dumps in the Public Domain.
- **Reliability / Provenance Notes:** Primary provenance record for how digitized MIT Museum hardcopy listings were OCR-transcribed, assembled with `yaYUL`, verified word-for-word against octal core-rope `.binsource` dumps, and post-2016 comment-proofed via `octopus/ProoferComments` and multi-version Luminary diffs.

See [[Source Provenance Summary]] and [[Transcription Notes and Discrepancies]].
