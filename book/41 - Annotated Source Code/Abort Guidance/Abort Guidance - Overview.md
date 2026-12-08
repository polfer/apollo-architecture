---
title: Abort Guidance - Overview
aliases:
  - AGS FP8 Overview
  - MARCO 4418 Software Overview
tags:
  - apollo
  - ags
  - fp8
  - fp6
  - marco-4418
  - annotated-source
type: annotated-source
chapter: null
section: 41 - Annotated Source Code
systems:
  - AGS
  - DEDA
  - Apollo-LM
status: verified
---

# Abort Guidance - Overview

**Navigation:** [[Annotated Source Code Index]] | [[Listing - AGS FP8]] | [[Listing - AGS FP6]] | Prev: [[Landing Guidance - Target Polynomial and Throttle]] | Next: [[Abort Guidance - FP8 Executive and Ascent]]
**Related Chapters & KG:** [[Chapter 17 - The Abort Guidance System]] | [[AGS LEMAP Software FP6 and FP8 Archival Status]] | [[AGS Flight Program 6 and 8]] | [[MARCO 4418 AEA]]
**References:** [[REF-AGC-004]] | [[REF-SRC-002]] | [[REF-NASA-003]] | [[REF-NASA-005]]

## Routine Metadata

| Field | Value |
| :--- | :--- |
| **Original Filename** | `FP8.aea` (and `FP6.aea` for Apollo 11) |
| **Software Version** | AGS `Flight Program 8` (`FP8`, Apollo 13+); `Flight Program 6` (`FP6`, Apollo 11) |
| **Routine / Symbol** | `ORG 0000` Scratchpad & Tape-Load Checksum, `CHECKSUM RANGE 0207-1004`, `DEDA`, `NAVIGATION`, `ORBIT INSERTION`, `EXECUTIVE` (`EXEC`, `EXEC2`), `MEMORY CHECKSUM ROUTINE` |
| **Source Line Range** | `FP8.aea` lines `50`–`4767` (pp. `1`–`121`); `FP6.aea` lines `72`–`4761` (pp. `1`–`121`) |
| **Original Listing Page** | Pages `1`–`121` (`## Page 1`–`## Page 121` in `FP8.aea` / `FP6.aea`) |
| **Upstream Permalink** | https://github.com/virtualagc/virtualagc/blob/master/FP8/FP8.aea |
| **Local Original File** | [FP8.aea](../../../reference/source/ags/FP8/FP8.aea) and [FP6.aea](../../../reference/source/ags/FP6/FP6.aea) |
| **Purpose** | Implements the complete, self-contained 4,096-word (`18`-bit 2's complement) flight program for TRW's **Abort Electronics Assembly (`AEA` / `MARCO 4418`)**: strapped-down attitude integration, lunar orbit navigation, rendezvous (`CSI`/`CDH`/`TPI`), lunar ascent orbit insertion, `DEDA` crew I/O, and PGNCS downlink initialization. |
| **Inputs** | Strapped-down `ASA` gyro/accelerometer pulses, `DEDA` keypad words (`DD`, `ADST`, `DDF`), `PGNS` downlink initialization (`1J1`–`2J7`), discrete mode word `DISC1`, and rendezvous radar range/angles (`RM`, `RMDOT`, `THETAR`, `BETAR`). |
| **Outputs** | `A11BD`–`A13BD` commanded body pointing vectors, `EX`/`EY`/`EZ` attitude errors, `POUT`/`PDOUT` altitude/altitude-rate display, `VY0` out-of-plane velocity display, `DEDA` readouts, and AGS telemetry list (`0340`–`0395`). |
| **Registers Affected** | `A` (18-bit accumulator), `Q` (18-bit quotient/link), `X1`–`X3` (index registers), overflow latch (`TOV`). |
| **Memory Effects** | Single flat 4K × 18-bit coincident-current core memory (`0000`–`7777` octal): `ORG 0000`–`0777` (`2,048`-word scratchpad/telemetry/constants), `ORG 1000`–`3777` & `ORG 4000`–`7777` (flight routines and fixed tables). |
| **Calling Conventions** | Monolithic `yaLEMAP` assembly (`TSQ` subroutine jump-and-link storing return address in `Q` or `STQ`, `TRA` unconditional branch, `TMI` branch-on-minus, `TIX` index-decrement loop). |
| **Execution Constraints** | Zero hardware interrupts and zero dynamic scheduler: deterministic cyclic minor/major cycle executive (`20 ms` / `40 ms` minor cycle, `50` minor cycles = `2.0 s` major cycle via `MU10` and `BRANCH` state-machine!). Fixed binary-point scaling specified per variable (`DEC xBn`). |
| **Callers / Callees** | Self-contained 4K image booted from tape checksum (`ORG 0000` -> `RETURN`); `FP6` vs. `FP8` archival differences documented in [[Transcription Notes and Discrepancies]]. |

---

## Architecture & Source Excerpt (`FP8.aea` Memory Layout & `ORG 0000` Scratchpad)

Unlike the Block II AGC (`36,864` words of 15-bit core rope + `2,048` words of erasable core + hardware interrupts + Interpreter VM + 7-slot Executive), TRW's **MARCO 4418 AEA** had **4,096 words (`0000`–`7777` octal) of 18-bit 2's complement core memory**, **no interrupts**, **no memory banking**, and **no virtual machine**. Everything—constants, scratchpad, telemetry buffer, strapdown IMU integration, Kalman radar filter, lunar ascent, rendezvous, and DEDA UI—had to fit inside `4,096` words!

```asm
0050: ## Page 1
0051: #
0052: #		SCRATCH PAD STORAGE
0053: 	ORG	0000
0054: TS0	DEC	0
0055: TS1	DEC	0
...
0070: SREX3	DEC	0
0071: SREX2	DEC	0
0072: SREX1	DEC	0
0073: SREX	DEC	0
0074: TVARBR	DEC	0		# TEMP STORE FOR CK SUM,
0075: 	TRA	RETURN		# SERV ROUT, STARTUP
...
0226: 	CHECKSUM RANGE 0207-1004
0227: R0Z	DEFINE	0206
```

Notice the extraordinary memory economy in `FP8.aea`:
- **Overlaying Memory (`EQU` Reuse, lines `90`–`122`, `229`–`244`):** Because `4,096` words left zero room to spare, the AGS overlays unrelated phase arrays on top of the same scratchpad words! For example, `U2X`..`W1Z` (`0024`–`0043` area) is shared with the Rendezvous Radar filter's `4×4` temporary matrix (`D11`..`C44`) and braking velocity vector (`VFX`, `VGX`)!
- **Explicit Binary-Point Scaling (`Bn`):** Every `DEC` constant carries its power-of-two scale factor directly in `LEMAP` syntax (e.g., `AT DEC 0B7`, `H DEC 0B23`, `VX DEC 0B13`), making 18-bit fixed-point shifts (`ALS`, `LLS`, `LRS`) auditable line by line.
- **No Interrupts, Hardware `DLY` Synchronization:** Notice `TRA DELAY` at `EXEC1` (`line 3863` / `3867`): the AGS executes one pass of its `20 ms`/`40 ms` minor cycle and then executes a hardware `DLY` instruction that halts the CPU until the next `20 ms` timing pulse!

Proceed to [[Abort Guidance - FP8 Executive and Ascent]].
