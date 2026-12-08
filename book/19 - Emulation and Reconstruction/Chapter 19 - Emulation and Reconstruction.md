---
title: Chapter 19 - Emulation and Reconstruction
aliases:
  - Chapter 19
  - Emulation and Reconstruction
  - Virtual AGC Guide
tags:
  - apollo
  - emulation
  - virtual-agc
  - yayul
  - yaagc
  - yaags
  - yadsky
type: chapter-index
chapter: 19
section: 19 - Emulation and Reconstruction
systems:
  - AGC
  - AGS
  - DSKY
  - DEDA
status: verified
order: 1
prev: "[[Core Rope Weaving Factory Freeze and Flight Release]]"
next: "[[Building Virtual AGC on macOS and Linux]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-AGC-003
  - REF-AGC-004
  - REF-EMU-001
---

# Chapter 19 — Emulation and Reconstruction

---
**Navigation:** [[Table of Contents]] | [[Chapter 19 - Emulation and Reconstruction]] | Prev: [[Core Rope Weaving Factory Freeze and Flight Release]] | Next: [[Building Virtual AGC on macOS and Linux]]
**Related:** [[Virtual AGC Source Index]] | [[Lab 11 - Building and Running Apollo 11 Software]] | [[Lab 13 - Reproducing the 1201 and 1202 Alarms]]
**Sources & Docs:** [[REF-AGC-003]] | [[REF-EMU-001]] | [virtualagc.Dockerfile](../../tools/docker/virtualagc.Dockerfile) | [verify_virtualagc.sh](../../tools/docker/verify_virtualagc.sh) | [COPYING](../../reference/source/virtualagc/COPYING)

---

Every instruction, memory bank, restart checkpoint, and program alarm analyzed in Chapters 3 through 18 can be assembled, executed, and inspected on modern laptops using Ronald S. Burkey's open-source **Virtual AGC** project (`GPLv2+`) [[REF-AGC-003]], [[REF-EMU-001]]. Rather than treating Apollo code as static archival prose, this chapter gives completely reproducible instructions—for **macOS**, **Linux**, and an **isolated Debian Docker container**—to build the cross-assemblers (`yaYUL`, `yaLEMAP`), run the cycle-accurate CPU emulators (`yaAGC`, `yaAGS`), connect simulated DSKY/DEDA cockpits (`yaDSKY`, `yaDEDA`), and inspect scheduler and alarm behavior.

```mermaid
flowchart TD
    SRC["Original Flight Sources (Comanche055, Luminary099, FP6, FP8)"] -->|"yaYUL / yaLEMAP (--unpound-page)"| BIN["Binary Core Ropes (.bin) + Symbol Tables (.symtab)"]
    BIN -->|"yaAGC --exec=... --symbols=..."| AGC["yaAGC Headless CPU (TCP port 19697)"]
    BIN -->|"yaAGS --core=... --symtab=..."| AGS["yaAGS Headless CPU (TCP port 19897)"]
    AGC <-->|"Virtual AGC Packet Protocol (Docs-Verified GUI)"| DSKY["yaDSKY (--cfg=LM.ini / CM.ini)"]
    AGS <-->|"Virtual AGC Packet Protocol (Docs-Verified GUI)"| DEDA["yaDEDA (--port=19897)"]
```

## Epistemic Verification Boundary

> [!IMPORTANT]
> **Locally Verified vs. Documentation-Verified Procedures:**
> In strict accordance with our engineering integrity standards ([[VALIDATION]]), every command in this chapter explicitly labels its verification basis:
> - **Verified Locally via Docker & Isolated Sandbox (`verified`)**: Building headless CLI tools (`yaYUL`, `yaAGC`, `yaLEMAP`, `binLEMAP`, `yaAGS`), assembling `virtualagc-Comanche055`, `virtualagc-Luminary099`, `FP6`, and `FP8`, verifying binary equality against `.binsource` via `binLEMAP`, observing the `chrislgarry/Apollo-11` upstream `MAIN.agc` discrepancy, and executing bounded headless `yaAGC`/`yaAGS` smoke runs via [virtualagc.Dockerfile](../../tools/docker/virtualagc.Dockerfile) and [verify_virtualagc.sh](../../tools/docker/verify_virtualagc.sh).
> - **Documentation-Verified (`evidence-supported` / source-verified)**: Interactive GTK+/wxWidgets GUI steps (`yaDSKY`, `yaDEDA`), interactive `GDB/MI` debugger sessions, and full multi-minute DSKY burn walkthroughs are verified directly against Virtual AGC C source (`yaDSKY/src/main.c`, `yaDEDA/src/main.c`, `yaAGC/agc_cli.c`, `yaAGC/agc_help.c`) and official Virtual AGC documentation, rather than executed in a host GUI session.

## Chapter Roadmap

1. **[[Building Virtual AGC on macOS and Linux]]**: Reproducible instructions for building the Virtual AGC CLI suite natively on macOS (`Apple clang`), natively on Linux (`gcc`/`make`), and hermetically inside Docker (`tools/docker/virtualagc.Dockerfile`).
2. **[[Assembling Comanche055 Luminary099 and AGS FP8]]**: Walks through `yaYUL` and `yaLEMAP` assembly outputs (`.bin`, `.symtab`, `.lst`), compares `virtualagc` proofed editions against the `chrislgarry/Apollo-11` snapshot discrepancy, and verifies `FP6`/`FP8` against `.binsource`.
3. **[[Running yaAGC yaAGS and Simulated DSKY]]**: Covers headless emulator execution (`yaAGC`, `yaAGS`), the TCP socket peripheral architecture (`19697` / `19897`), and documentation-verified `yaDSKY` / `yaDEDA` cockpit operations.
4. **[[Debugging Breakpoints Scheduler Traces and 1202 Reproduction]]**: Demonstrates symbolic debugging in `yaAGC` / `yaAGS`, inspecting `Executive` Core Sets and `VAC` areas, and comparing live emulator behavior with our Python `1201`/`1202` scheduler simulation (`agc_scheduler_model.py`).

---
**Navigation:** [[Table of Contents]] | [[Chapter 19 - Emulation and Reconstruction]] | Prev: [[Core Rope Weaving Factory Freeze and Flight Release]] | Next: [[Building Virtual AGC on macOS and Linux]]
**Related:** [[Virtual AGC Source Index]] | [[Lab 11 - Building and Running Apollo 11 Software]] | [[VALIDATION]]
**Sources & Docs:** [[REF-AGC-003]] | [[REF-EMU-001]] | [virtualagc.Dockerfile](../../tools/docker/virtualagc.Dockerfile) | [verify_virtualagc.sh](../../tools/docker/verify_virtualagc.sh)
