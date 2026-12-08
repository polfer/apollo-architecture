---
title: DECISIONS
aliases:
  - Architectural Decisions
tags:
  - apollo
  - admin
  - decisions
type: admin
chapter: null
section: 99 - Project Administration
systems:
  - AGC
  - AGS
status: verified
---

# DECISIONS

Architectural and editorial decisions recorded during project execution:

1. **DEC-001 (Split `book/` vs. `reference/` Workspace):** Store unmodified flight software (`Comanche055`, `Luminary099`, `FP6`, `FP8`), Virtual AGC C sources, and large NASA PDFs outside the Obsidian vault root in `reference/` and link via standard Markdown relative paths (`../../reference/...`). This keeps Obsidian indexing fast and prevents GPL/raw source clutter inside the vault.
2. **DEC-002 (Dual Preservation of `chrislgarry/Apollo-11` and `virtualagc` AGC Editions):** Testing in M1 revealed that `chrislgarry/Apollo-11`'s `Luminary099/MAIN.agc` fails `yaYUL` due to filename mismatches (`GENERAL_LAMBERT_AIMPOINT_GUIDANCE.agc` vs. `$LAMBERT_AIMPOINT_GUIDANCE.agc` and `TRIM_GIMBAL_CONTROL_SYSTEM.agc` vs. `$TRIM_GIMBAL_CNTROL_SYSTEM.agc`), and `chrislgarry/Apollo-11/Comanche055` produces 1 fatal error in current `yaYUL`. Rather than silently altering `chrislgarry`'s files, M1 preserves them untouched at `reference/source/agc/{Comanche055,Luminary099}/` and additionally archives the maintained `virtualagc` editions (with `.binsource` and `ProoferComments` fixes, which assemble cleanly with exit code 0) at `reference/source/agc/virtualagc-{Comanche055,Luminary099}/`.
3. **DEC-003 (Strict Public-Domain Gate for `reference/documents/`):** Only NTRS PDFs with explicit `GOV_PUBLIC_USE_PERMITTED` / `PUBLIC_USE_PERMITTED` determinations (`containsThirdPartyMaterial: false`) and NARA RG 255 public records are stored locally in `reference/documents/`. MIT Museum scans and TRW contractor manuals without explicit NTRS release (`R-489`, `17618-H110-RO-00`) are recorded as external-only citations in `92 - References/`.
4. **DEC-004 (Inclusion of Both `FP6` and `FP8` AGS Sources):** Repository inspection of `virtualagc/virtualagc` confirmed that both `FP6` (Apollo 11) and `FP8` (Apollo 13+) `.aea` listings survive and assemble cleanly with `yaLEMAP`. Both are archived in `reference/source/ags/`, with `FP6`'s upper-half (`4000`–`7777` octal) adaptation provenance explicitly documented in [[REF-AGC-004]] and [[OPEN-QUESTIONS]].
5. **DEC-005 (Minimal `virtualagc` CLI + GUI Reference Subset):** `reference/source/virtualagc/` retains `yaAGC/`, `yaYUL/`, `yaAGS/`, `yaLEMAP/`, `yaDEDA/`, `yaDSKY/`, `COPYING`, `LICENSE.txt`, top-level `Makefile*`, and `Tools/{checkdec.c,oct2bin.c,ropediff.py}` because `yaAGC/Makefile` compiles `../Tools/checkdec.c` and runs `touch ../yaDSKY/src/main.c` and `touch ../yaDEDA/src/main.c`. Verified in M1 via clean isolated builds of `yaYUL`, `yaAGC`, `yaLEMAP`, and `yaAGS`.

See [[SOURCE-MANIFEST]] and [[OPEN-QUESTIONS]].
