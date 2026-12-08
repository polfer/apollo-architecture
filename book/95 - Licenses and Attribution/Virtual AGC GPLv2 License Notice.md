---
title: Virtual AGC GPLv2 License Notice
aliases:
  - Virtual AGC License
  - GPLv2 Notice
tags:
  - apollo
  - license
  - gpl
  - virtualagc
type: license
chapter: null
section: 95 - Licenses and Attribution
systems:
  - AGC
  - AGS
  - DSKY
  - DEDA
status: verified
---

# Virtual AGC GPLv2+ License Notice

The Apollo Guidance Computer and Abort Guidance System emulator and cross-assembler source files stored under `reference/source/virtualagc/` are original modern software by **Ronald S. Burkey** and Virtual AGC contributors, distributed under the **GNU General Public License, version 2 or (at your option) any later version (GPLv2+)** — see [[REF-AGC-003]].

## Preserved License Texts

- [COPYING](../../reference/source/virtualagc/COPYING) — Full GNU General Public License text preserved unmodified from `virtualagc/virtualagc` (commit `52654f19a5f13bf12a98fd840fd82508b5630d76`).
- [LICENSE.txt](../../reference/source/virtualagc/LICENSE.txt) — Upstream project licensing summary.

## Scope & Boundary Separation

1. **Emulator & Tooling (`reference/source/virtualagc/`)**: Covered by GPLv2+. Includes `yaAGC/`, `yaYUL/`, `yaAGS/`, `yaLEMAP/`, `yaDEDA/`, `yaDSKY/`, and `Tools/` helpers (`checkdec.c`, `oct2bin.c`, `ropediff.py`).
2. **Historical Flight Software (`reference/source/agc/`, `reference/source/ags/`)**: Original Apollo flight software (`Comanche055`, `Luminary099`, `FP6`, `FP8`) is in the **Public Domain** and is *not* encumbered by the GPL applied to the emulator codebase.
3. **Modern Educational Examples (`42 - Modern Code Examples/`)**: Newly written Python, TypeScript, and C pedagogical models inside the vault are standalone original code and do not link against or incorporate GPL source code from `reference/source/virtualagc/`.

Return to [[Licenses and Attribution Index]].
