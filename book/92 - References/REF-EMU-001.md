---
title: "REF-EMU-001 - Virtual AGC Project Architecture and Toolset"
aliases:
  - REF-EMU-001
  - Virtual AGC Toolset
tags:
  - apollo
  - reference
  - emulation
  - virtual-agc
  - docker
type: reference
chapter: null
section: 92 - References
systems:
  - AGC
  - AGS
  - DSKY
  - DEDA
status: verified
---

# REF-EMU-001: The Virtual AGC Project Architecture and Toolset

- **Title:** Virtual AGC — Cross-Assemblers (`yaYUL`, `yaLEMAP`), CPU Emulators (`yaAGC`, `yaAGS`), and Peripheral Simulators (`yaDSKY`, `yaDEDA`)
- **Author / Organization:** Ronald S. Burkey and Virtual AGC Contributors
- **Publication Date:** 2003–2026 (retrieved 2026-12-08)
- **Document Identifier:** GitHub `virtualagc/virtualagc` commit `52654f19a5f13bf12a98fd840fd82508b5630d76`
- **Original URL:** https://www.ibiblio.org/apollo/
- **Archival URL:** https://github.com/virtualagc/virtualagc
- **Retrieval Date:** 2026-12-08
- **Relevant Pages:** `yaYUL`, `yaAGC`, `yaLEMAP`, `yaAGS`, `yaDSKY`, `yaDEDA`, plus local verification harness `tools/docker/verify_virtualagc.sh`
- **Local Location:** [COPYING](../../reference/source/virtualagc/COPYING), [virtualagc.Dockerfile](../../tools/docker/virtualagc.Dockerfile), and [verify_virtualagc.sh](../../tools/docker/verify_virtualagc.sh)
- **Copyright / License Status:** GNU General Public License v2 or later (GPLv2+) for Virtual AGC emulator/assembler C sources; Public Domain for assembled flight software images.
- **Reliability / Provenance Notes:** Headless CLI builds (`yaYUL`, `yaAGC`, `yaLEMAP`, `binLEMAP`, `yaAGS`) and assembly/smoke-run verification against `virtualagc-Comanche055`, `virtualagc-Luminary099`, `FP6`, and `FP8` are reproducible locally via Docker (`tools/docker/verify_virtualagc.sh`). GUI `yaDSKY`/`yaDEDA` socket interactions are documented from source (`yaDSKY/src/main.c`, `yaDEDA/src/main.c`) and upstream manuals.
