---
title: MARCO 4418 AEA
aliases:
  - Abort Electronics Assembly
  - AEA
  - MARCO 4418
tags:
  - apollo
  - ags
  - aea
  - marco-4418
  - hardware
  - trw
type: hardware
chapter: null
section: 32 - Hardware Components
systems:
  - AGS
  - DEDA
  - Apollo-LM
status: verified
---

# MARCO 4418 AEA (Abort Electronics Assembly)

**Navigation:** [[Hardware Map of Content]] | [[Software Map of Content]] | [[Bibliography Index]]

![[AGC-vs-AGS-Architecture-Comparison.svg|650]]

**Figure 32.12:** Architectural comparison between the Block II AGC (`15-bit + parity`, `1's complement`, banked `36K/2K` memory, priority Executive) and TRW MARCO 4418 AEA (`18-bit`, `2's complement`, flat `4K` core, fixed `20 ms` cyclic loop). *Provenance:* Original technical diagram grounded in `E-2052`, `NASA 19690024052`, and `yaAGS`, see [[REF-IMG-021]] and [[REF-NASA-003]].

## Architectural Philosophy & Role

Built by TRW Systems Group (under subcontract to Grumman, with systems engineering contributions including [[Judith Love Cohen]]), the **Abort Electronics Assembly (`AEA`)**—designated the **MARCO 4418**—was the digital computer at the heart of the Lunar Module's independent **Abort Guidance System (`AGS`)** ([[REF-NASA-003]], [[REF-BIO-003]]).

Unlike the MIT AGC, the AEA was deliberately designed with **dissimilar hardware, word size, arithmetic, and software execution** so no common-mode hardware/software defect could disable both PGNCS and AGS simultaneously ([[REF-NASA-002]], [[REF-NASA-003]]).

## Hardware & Memory Specifications (`verified`)

- **Word Format & Arithmetic**: **`18-bit` signed 2's complement** (`1` sign bit + `17` magnitude/fractional bits, no hardware parity bit) ([[REF-NASA-003]], [[REF-DOC-004]]).
- **Clocking & Timing**: `1.024 MHz` clock (`0.9765625 µs` cycle); basic `CLA`/`ADD`/`SUB`/`STO`/`TRA` instructions execute in `10` clock cycles (`9.766 µs`, nominally `10 µs`), `MPY`/`MPR` in `13` cycles, shifts in `13 + 3n` cycles, and `DVP` in `70` cycles (per `InstructionTiming[]` in [aea_engine.c](../../reference/source/virtualagc/yaAGS/aea_engine.c) lines 106–111 and 494–497) ([[REF-AGC-003]], [[REF-DOC-004]]).
- **Flat `4,096`-Word Core Memory (`0000₈`–`7777₈`)**:
  - **Temporary / Scratchpad Core (`0000₈`–`3777₈`, `2,048` words)**: Read-write ferrite core holding variables, state vectors, and telemetry buffers.
  - **Permanent / Hardwired Core (`4000₈`–`7777₈`, `2,048` words)**: Write-inhibited (read-only protected) core housing flight program instructions and constants ([[REF-AGC-004]], [[REF-NASA-003]]).
  - **Zero Memory Banking**: A `12-bit` address field inside every `18-bit` instruction addresses all `4,096` words directly—eliminating `EBANK`/`FBANK` complexity.
- **Registers**: `18-bit` **Accumulator (`A`)**, `18-bit` **Quotient (`Q`)**, `12-bit` **Program Counter (`PC`)**, **`3`-bit Index Register (`X` / `IX`, loaded by `AXT`, decremented by `TIX`)**, and **Overflow Flag** (`TOV` branch-and-clear) ([[REF-DOC-004]], [[REF-AGC-003]]).
- **Fixed `20 ms` (`50 Hz`) Cycle**: No hardware interrupts or dynamic priority scheduler—the AEA synchronized to a **`20 ms` hardware timing pulse** via the `DLY` halt-until-next-tick instruction (`TEST MODE FAILURE` discrete if missed) (verified in [aea_engine.c](../../reference/source/virtualagc/yaAGS/aea_engine.c) lines 522–536).

## Key Connections

- **AGS Suite:** [[Abort Sensor Assembly]], [[DEDA Hardware]], [[AGS MARCO 4418 Instruction Set]], [[AGS Flight Program 6 and 8]]
- **Comparison & Events:** [[AGC-AGS Comparative Specification Table]], [[Apollo 13]], [[Apollo 13 Abort Guidance Burn]]
