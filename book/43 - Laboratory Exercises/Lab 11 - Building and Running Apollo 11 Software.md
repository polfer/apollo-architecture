---
title: Lab 11 - Building and Running Apollo 11 Software
aliases:
  - Lab 11
tags:
  - apollo
  - agc
  - lab
  - virtualagc
  - yayul
  - yaagc
type: lab
chapter: null
section: 43 - Laboratory Exercises
systems:
  - AGC
  - AGS
  - Apollo-CM
  - Apollo-LM
status: evidence-supported
---

# Lab 11: Building and Running Apollo 11 Software

**Navigation:** [[Table of Contents]] | [[Laboratory Exercises Index]] | Prev: [[Lab 10 - Simulated DSKY Workflows]] | Next: [[Lab 12 - Exploring Powered Descent Guidance]]
**Related:** [[Building Virtual AGC on macOS and Linux]] | [[Assembling Comanche055 Luminary099 and AGS FP8]] | [[Running yaAGC yaAGS and Simulated DSKY]]
**Sources & Code:** [[REF-AGC-001]] | [[REF-AGC-002]] | [[REF-AGC-003]] | [verify_virtualagc.sh](../../tools/docker/verify_virtualagc.sh) | [virtualagc.Dockerfile](../../tools/docker/virtualagc.Dockerfile)

## Prerequisites

- Docker Desktop / `dockerd` running locally (for isolated container builds without modifying host packages), OR a local source build of Virtual AGC (`yaYUL`, `yaAGC`, `yaLEMAP`, `yaAGS`) inside a temporary directory.
- Background: [[REF-AGC-001]], [[REF-AGC-002]], [[REF-AGC-003]].

> [!WARNING]
> **Provenance & Verification Boundary:** The repository ships two snapshots of Apollo 11 AGC code: `chrislgarry/Apollo-11` mirrors ([Comanche055](../../reference/source/agc/Comanche055/MAIN.agc), [Luminary099](../../reference/source/agc/Luminary099/MAIN.agc)) and upstream Virtual AGC proofed sources ([virtualagc-Comanche055](../../reference/source/agc/virtualagc-Comanche055/MAIN.agc), [virtualagc-Luminary099](../../reference/source/agc/virtualagc-Luminary099/MAIN.agc)). As documented in [[REF-AGC-001]] and [[REF-AGC-002]], only the `virtualagc-*` trees assemble with zero errors in modern `yaYUL` and include `.binsource` rope verification files.

## Objectives

1. Build headless Virtual AGC CLI tools (`yaYUL`, `yaAGC`, `yaLEMAP`, `binLEMAP`, `yaAGS`) inside an isolated Docker container.
2. Assemble `virtualagc-Comanche055/MAIN.agc` and `virtualagc-Luminary099/MAIN.agc` using `yaYUL` and verify core-rope `.bin` and `.symtab` artifacts.
3. Launch `yaAGC` headlessly against the assembled `Luminary099` rope binary.

## Instructions

1. Inspect the automated Docker verification script [verify_virtualagc.sh](../../tools/docker/verify_virtualagc.sh) and Dockerfile [virtualagc.Dockerfile](../../tools/docker/virtualagc.Dockerfile).
2. Run the full reproducible verification script from the repository root (requires an active Docker daemon):

```sh
bash tools/docker/verify_virtualagc.sh
```

3. Inside that container workflow, observe the exact per-target commands executed:
   - Build CLI tools without GUI/wxWidgets dependencies: `make -C yaYUL`, `make -C yaAGC`, `make -C yaLEMAP`, `make -C yaAGS`.
   - Assemble Apollo 11 CM (`Comanche055`) and LM (`Luminary099`):
     ```sh
     yaYUL --unpound-page MAIN.agc > MAIN.agc.lst
     ```
   - Assemble AGS `FP6` and `FP8` and diff against historical `.binsource`:
     ```sh
     yaLEMAP --unpound-page FP8.aea
     binLEMAP < FP8.binsource
     diff -s yaLEMAP.bin binLEMAP.bin
     ```
   - Bounded headless emulator smoke test:
     ```sh
     timeout 3s yaAGC --core="Luminary099/MAIN.agc.bin" </dev/null
     timeout 2s yaAGS --core="FP8/FP8.bin" </dev/null
     ```

4. *(Optional interactive GUI step — documentation-verified only)*: On a host with wxWidgets/Virtual AGC GUI installed, launch `yaDSKY` alongside `yaAGC --core="Luminary099/MAIN.agc.bin" --port=19697` (or `yaAGC --debug-dsky` per [agc_cli.c](../../reference/source/virtualagc/yaAGC/agc_cli.c)) to observe `PROG 00` / `V37E` live over TCP sockets.

## Expected Observations

- `yaYUL` exits with status `0` for both `virtualagc-Comanche055` and `virtualagc-Luminary099`, producing non-empty `MAIN.agc.bin` (~72 KB, representing `36,864` 15-bit words packed as 16-bit records), `MAIN.agc.symtab`, and `MAIN.agc.lst`.
- `yaLEMAP.bin` matches `binLEMAP.bin` byte-for-byte (`diff -s` reports identical files) for both `FP6` and `FP8`.
- `yaAGC` and `yaAGS` load the assembled binaries and execute cycles continuously until the `timeout` expires (`exit 124`), confirming zero startup crashes or invalid-core faults.

## Explanation

Reconstructing 1960s flight software requires separating **source transcription fidelity** from **emulator fidelity**. Because original Apollo 11 core ropes were woven from binary `binsource` listings, Virtual AGC cross-checks `yaYUL` and `yaLEMAP` output bit-for-bit against surviving binary dumps. Isolating the C/Make build inside Docker keeps host toolchains untouched while guaranteeing deterministic reproduction across macOS and Linux.

## Solution / Reference Verification

Check [VALIDATION.md](../99%20-%20Project%20Administration/VALIDATION.md) and [SOURCE-MANIFEST.md](../99%20-%20Project%20Administration/SOURCE-MANIFEST.md) for the project's logged `verify_virtualagc.sh` execution status, and inspect [virtualagc-Luminary099/MAIN.agc](../../reference/source/agc/virtualagc-Luminary099/MAIN.agc) directly to trace the `$` module include list.
