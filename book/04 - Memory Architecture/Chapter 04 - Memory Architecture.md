---
title: Chapter 04 - Memory Architecture
aliases:
  - Chapter 04
  - Memory Architecture
tags:
  - apollo
  - memory
  - agc
  - core-memory
  - core-rope
type: chapter-index
chapter: 4
section: 04 - Memory Architecture
systems:
  - AGC
status: verified
order: 1
prev: "[[IO Channels Interrupts Power and Reliability]]"
next: "[[Erasable Ferrite Core Memory]]"
sources:
  - REF-MEM-001
  - REF-HW-002
  - REF-HIST-002
  - REF-NASA-002
---

# Chapter 04: Memory Architecture

**Navigation:** [[Table of Contents]] | [[Chapter 04 - Memory Architecture]] | Prev: [[IO Channels Interrupts Power and Reliability]] | Next: [[Erasable Ferrite Core Memory]]
**Related:** [[Chapter 03 - Computer Hardware]] | [[Chapter 05 - Instruction Set]] | [[AGC Memory Map and Superbank Table]]
**Sources & Docs:** [[REF-MEM-001]] | [[REF-HW-002]] | [[REF-HIST-002]] | [[REF-NASA-002]] | [ERASABLE_ASSIGNMENTS.agc](../../reference/source/agc/Luminary099/ERASABLE_ASSIGNMENTS.agc)

---

No subsystem of the Apollo Guidance Computer (`AGC`) illustrates the gulf between 1960s aerospace engineering and modern computing more vividly than its memory hierarchy. Today's programmers treat volatile semiconductor DRAM (`gigabytes` of uniform byte-addressable RAM) as an abundant commodity, backed by non-volatile NAND flash or SSDs. In 1963, **read-write random-access memory (`RAM`) was physically large, power-hungry, and expensive per bit**, whereas flight software could not risk losing its program instructions during power transients, radiation events, or spacecraft standby cycles.

MIT Instrumentation Laboratory solved this by splitting the Block II `AGC`'s memory into two radically different magnetic core technologies inside Tray B ([[REF-HIST-002]], [[REF-NASA-002]]):

- **Erasable Memory (`RAM`): `2,048` words** (`8` banks × `256` words) of conventional **coincident-current ferrite core memory**, storing mutable state vectors, filter matrices, scheduler core sets, and counters.
- **Fixed Memory (`ROM`): `36,864` words** (`36` banks × `1,024` words) of **hand-woven magnetic core rope memory**, achieving roughly **18× higher bit density per cubic centimeter** than erasable core by storing up to `16`–`64` words per single ferrite transformer core!

Furthermore, because the `AGC`'s native instruction word allocated only **12 bits** to memory addresses (`4,096` reachable locations, `0000`–`7777₈`), accessing all `38,912` words (`2,048 + 36,864`) required an elegant **bank-switching architecture** split between always-resident unswitched common windows and banked overlays (`EBANK`, `FBANK`, `BBANK`, and `SUPERBNK`) ([[REF-MEM-001]], [[REF-HW-002]]).

## Reading Sequence

1. [[Erasable Ferrite Core Memory]] — Physics of coincident-current square-loop ferrite cores, X/Y half-select pulses, destructive read-then-restore cycles, inhibit lines, and why `2,048` words of RAM forced ruthless memory overlaying in `Luminary099`.
2. [[Core Rope Fixed Memory and Weaving]] — How core rope turns ferrite rings into multi-bit pulse transformers (`1` = wire threads *through* the core, `0` = wire *bypasses* the core), Raytheon's factory weaving process, and why software could not be patched in flight.
3. [[Word Format and Parity Checking]] — Anatomy of the 16-bit physical memory word (`15` data bits + `1` odd-parity bit), bit numbering (`15..1` vs. modern `0`-indexed bit masks), and why odd parity traps unpopulated banks and dead sense lines.
4. [[Memory Banking EB FB BB and Superbank]] — Exact mapping of the 12-bit `S`-address (`0000`–`7777₈`) across unswitched erasable (`0000`–`1377₈`), switched erasable (`1400`–`1777₈`), switched fixed (`2000`–`3777₈`), fixed-fixed (`4000`–`7777₈`), and Channel `07` (`SUPERBNK`) for banks `30`–`43₈`.

## Memory Architecture Overview

```mermaid
flowchart TD
    S["12-Bit Effective Address S (0000 - 7777 octal)"] --> Split{"Address Range"}
    Split -->|"0000 - 1377 (768 w)"| UnswE["Unswitched Erasable (Banks E0, E1, E2)"]
    Split -->|"1400 - 1777 (256 w)"| SwE["Switched Erasable Window (via EB: E0 - E7)"]
    Split -->|"2000 - 3777 (1024 w)"| SwF["Switched Fixed Window (via FB: 00-37 + SUPERBNK -> 40-43)"]
    Split -->|"4000 - 7777 (2048 w)"| FixFix["Fixed-Fixed Unswitched ROM (Banks 02 & 03)"]
```

## Knowledge Graph Links

- **Hardware & Glossary:** [[Erasable Core Memory]] | [[Core Rope Fixed Memory]] | [[Superbank]]
- **Technical Reference:** [[AGC Memory Map and Superbank Table]]
- **Next Chapter:** [[Chapter 05 - Instruction Set]]
