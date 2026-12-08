---
title: Lab 14 - Comparing AGC and AGS Architectures
aliases:
  - Lab 14
tags:
  - apollo
  - agc
  - ags
  - lab
  - marco-4418
  - comparison
type: lab
chapter: null
section: 43 - Laboratory Exercises
systems:
  - AGC
  - AGS
  - DSKY
  - DEDA
  - Apollo-LM
status: evidence-supported
---

# Lab 14: Comparing AGC and AGS Architectures

**Navigation:** [[Table of Contents]] | [[Laboratory Exercises Index]] | Prev: [[Lab 13 - Reproducing the 1201 and 1202 Alarms]] | Next: [[Modern Code Examples Index]]
**Related:** [[Chapter 17 - The Abort Guidance System]] | [[AGC-AGS Comparative Specification Table]] | [[AGC vs AGS Comparison and Apollo 13 PC Plus 2 Burn]] | [[AGS LEMAP Software FP6 and FP8 Archival Status]]
**Sources & Code:** [[REF-AGC-002]] | [[REF-AGC-003]] | [[REF-AGC-004]] | [[REF-NASA-003]] | [FP8.aea](../../reference/source/ags/FP8/FP8.aea) | [FP6.aea](../../reference/source/ags/FP6/FP6.aea) | [verify_virtualagc.sh](../../tools/docker/verify_virtualagc.sh)

## Prerequisites

- Completion of [[Lab 01 - Ones Complement Arithmetic]], [[Lab 03 - Instruction Decoding]], [[Lab 05 - Memory Banking and Superbank]], and [[Lab 11 - Building and Running Apollo 11 Software]].

## Objectives

1. Contrast the **Block II AGC** (`PGNCS` primary computer) and the **TRW MARCO 4418 AEA** (`AGS` backup abort computer) across word width, arithmetic, memory architecture, scheduling, sensors, and human interface (`DSKY` vs. `DEDA`).
2. Inspect genuine TRW `LEMAP` assembly source in [FP8.aea](../../reference/source/ags/FP8/FP8.aea) and [FP6.aea](../../reference/source/ags/FP6/FP6.aea) and verify its `yaLEMAP` / `yaAGS` build targets.
3. Explain why NASA engineered **heterogeneous redundancy** (two completely independent hardware/software/sensor stacks) rather than dual identical AGCs on the Lunar Module.

## Instructions

1. Inspect the first 120 lines of [FP8.aea](../../reference/source/ags/FP8/FP8.aea) and [FP6.aea](../../reference/source/ags/FP6/FP6.aea). Note the `LEMAP` syntax:
   - Explicit binary-point scaling annotations (`B1`, `B7`, `B13`) on instructions (`ALS 1 B1`, `*STO SUM B7`, `SUB 1B17`).
   - `4,096`-word (`4K × 18-bit`) unified magnetic core memory (`ORG 0000`..`7777₈`), unlike the AGC's split `2K` erasable + `36K` core rope ROM.
2. Run a quick Python structural audit over the local `Luminary099` and `AGS FP8` source files to compare module structure and instruction density directly on disk:

```sh
python3 - <<'EOF'
from pathlib import Path

lum_dir = Path("reference/source/agc/virtualagc-Luminary099")
lum_files = sorted(lum_dir.glob("*.agc"))
lum_lines = sum(len(p.read_text(encoding="utf-8", errors="replace").splitlines()) for p in lum_files)

fp8_path = Path("reference/source/ags/FP8/FP8.aea")
fp8_lines = len(fp8_path.read_text(encoding="utf-8", errors="replace").splitlines())

print(f"Luminary099: {len(lum_files)} .agc modules, {lum_lines} total lines")
print(f"AGS FP8:     1 monolithic .aea file ({fp8_path.name}), {fp8_lines} total lines")
EOF
```

3. Build and smoke-test `FP6` and `FP8` inside the Virtual AGC Docker container (`verify_virtualagc.sh` steps 4 and 5):

```sh
bash tools/docker/verify_virtualagc.sh
```

4. Complete the comparison matrix below from verified primary sources ([[REF-AGC-002]], [[REF-AGC-004]], [[REF-NASA-003]]):

| Dimension | Block II AGC (`Luminary099`) | TRW AEA / AGS (`MARCO 4418`, `FP6`/`FP8`) |
| :--- | :--- | :--- |
| **Word Format** | `15-bit` data + `1` odd-parity bit | `18-bit` (`17` data + sign, no hardware parity bit) |
| **Signed Arithmetic** | `1`'s complement (`+0 = 00000₈`, `-0 = 77777₈`) | `2`'s complement (`-1 = 777777₈`, single zero) |
| **Memory** | `2,048` words Erasable core + `36,864` words Fixed core rope (`EB`/`FB`/Superbank) | `4,096` words (`4K × 18`) writable/alterable magnetic core (`0000₈`–`7777₈`) |
| **Software VM** | Native + Mathematical Interpreter VM (`28-bit` DP vector stack) | Native `LEMAP` assembly only (hardware `MPY`/`DVD` ~`70 µs` multiply, `10 µs` add) |
| **Scheduling** | Dynamic priority `Executive` (`7` Core Sets, `5` VACs) + `Waitlist` + `PHASE` restarts | Fixed `20 ms` / `40 ms` / `2 s` cyclic executive loop (deterministic static schedule) |
| **Sensors** | Gimballed `IMU` (`CDU` + `PIPA`) + Rendezvous/Landing Radar | Strapped-down `ASA` (`3` rate gyros + `3` accelerometers) + RR option |
| **Crew Interface** | `DSKY` (Verb/Noun/Program, 3×5-digit EL display + lamps) | `DEDA` (3-octal-digit address + sign + 5-digit data, `ENTER`/`CLEAR`/`HOLD`/`READ OUT`) |

## Expected Observations

- `Luminary099` spans ~`90`+ modular `.agc` files totaling tens of thousands of source lines (requiring `36,864` words of core rope), whereas `FP8.aea` fits the entire Abort Guidance System software (orbital insertion, rendezvous, and `DEDA` telemetry) inside a single `4,096`-word (`4K × 18`) core memory image!
- Notice the archival distinction documented in [[REF-AGC-004]]: `FP8.aea` (Apollo 13+) is completely proofed against binary listings, whereas `FP6.aea` (Apollo 11) has independently proofed lower memory (`0000₈`–`3777₈`) and upper memory (`4000₈`–`7777₈`) adapted from `FP8` (which shares an identical binary checksum).

## Explanation

NASA did **not** trust a second identical AGC to survive a common-mode hardware, software, or gimballed-IMU failure. Instead, TRW built the **AGS** as a smaller, simpler, independently programmed backup using 18-bit two's complement arithmetic, strapped-down sensors (`ASA`), and a fixed cyclic loop with no dynamic `Executive` or `PHASE` tables—trading away multi-phase lunar landing capability (`P63`–`P66`) for extreme simplicity and failure independence. That heterogeneous design proved decisive during Apollo 13 (`REF-NASA-004`), when the AGS attitude-controlled the crippled CSM/LM stack and executed the PC+2 course-correction/attitude-alignment procedures while the AGC was powered down to conserve electrical energy.

## Solution / Reference Verification

Confirm the local file counts output by Step 2 and cross-reference `yaLEMAP` / `binLEMAP` / `yaAGS` behavior in [verify_virtualagc.sh](../../tools/docker/verify_virtualagc.sh) and [[AGS Flight Program 6 and 8]].
