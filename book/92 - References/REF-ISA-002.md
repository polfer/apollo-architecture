---
title: "REF-ISA-002 - Virtual AGC yaYUL Assembler and Block II Disassembler"
aliases:
  - REF-ISA-002
  - "yaYUL and Disassembler"
tags:
  - apollo
  - reference
  - agc
  - instruction-set
  - yayul
type: reference
chapter: null
section: 92 - References
systems:
  - AGC
status: verified
---

# REF-ISA-002: Virtual AGC `yaYUL` Assembler and Block II Disassembler Implementation

- **Title:** `yaYUL` Cross-Assembler (`Pass.c`, `yaYUL.h`) and `yaAGC` Instruction Disassembler (`agc_disassembler.c`)
- **Author / Organization:** Ronald S. Burkey, Onno Hommes, Mike Stewart, and Virtual AGC contributors (implementing MIT I-Lab YUL assembly rules)
- **Publication Date:** 2003–2026
- **Document Identifier:** `virtualagc/yaYUL` and `virtualagc/yaAGC` (Git commit `52654f19a5f13bf12a98fd840fd82508b5630d76`)
- **Original URL:** https://github.com/virtualagc/virtualagc/tree/master/yaYUL
- **Archival URL:** https://www.ibiblio.org/apollo/
- **Retrieval Date:** 2026-12-08
- **Relevant Pages:** `yaYUL/Pass.c` (Block II basic/pseudo-op and interpreter tables), `yaAGC/agc_disassembler.c`, and `yaAGC/agc_engine.c`
- **Local Location:** [Pass.c](../../reference/source/virtualagc/yaYUL/Pass.c) and [agc_disassembler.c](../../reference/source/virtualagc/yaAGC/agc_disassembler.c)
- **Copyright / License Status:** GPLv2+ (see [COPYING](../../reference/source/virtualagc/COPYING))
- **Reliability / Provenance Notes:** Bit-exact cross-assembler and disassembler verified against MIT hardcopy octal listings (`.binsource`) for `Comanche055` and `Luminary099`. Provides authoritative verification of all Block II basic/extended opcodes, quarter-codes, YUL pseudo-ops, and 7-bit Interpreter opcodes.
