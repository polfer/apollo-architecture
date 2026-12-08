---
title: SWaP-C Constraints and Block I to Block II Evolution
aliases:
  - Block I to Block II Evolution
  - AGC SWaP-C Constraints
tags:
  - apollo
  - historical-context
  - block-i
  - block-ii
  - swap-c
type: technical-note
chapter: 1
section: 01 - Historical Context
systems:
  - AGC
  - PGNCS
  - Apollo-CM
  - Apollo-LM
status: verified
order: 5
prev: "[[MIT Instrumentation Laboratory and Integrated Circuits]]"
next: "[[Chapter 02 - Spacecraft Systems]]"
sources:
  - REF-NASA-002
  - REF-HIST-001
  - REF-HIST-002
  - REF-HW-001
---

# SWaP-C Constraints and Block I to Block II Evolution

**Navigation:** [[Table of Contents]] | [[Chapter 01 - Historical Context]] | Prev: [[MIT Instrumentation Laboratory and Integrated Circuits]] | Next: [[Chapter 02 - Spacecraft Systems]]
**Related:** [[Chapter 02 - Spacecraft Systems]] | [[Physical Construction Trays and Wire-Wrap]] | [[Memory Banking EB FB BB and Superbank]] | [[The EXTEND Bit and Extended Instructions]]
**Sources & Docs:** [[REF-NASA-002]] | [[REF-HIST-001]] | [[REF-HIST-002]] | [[REF-HW-001]] | [NASA-CR-182505_Computers_in_Spaceflight.pdf](../../reference/documents/NASA-CR-182505_Computers_in_Spaceflight.pdf)

---

Every embedded computer exists inside a **SWaP-C** envelope: **Size, Weight, Power, and Cost/Reliability**. In Apollo, every kilogram added to the Command Module or Lunar Module had to be accelerated to lunar escape velocity by the Saturn V, slowed into lunar orbit, landed on the Moon, and (for ascent hardware) boosted back to lunar orbit—creating a mass penalty where every onboard pound demanded tens of pounds of propellant and launch structure. Power was equally precious: electrical energy came from cryogenic hydrogen-oxygen fuel cells in the Command/Service Module and non-rechargeable silver-zinc batteries in the Lunar Module, both generating waste heat that had to be rejected into vacuum through cold plates and sublimator/radiator loops ([[REF-HIST-001]], [[REF-NASA-002]]).

Under these constraints, MIT Instrumentation Laboratory built two distinct hardware generations of the Apollo Guidance Computer: **Block I** (flown on uncrewed Saturn IB/V tests such as `AS-202`, `Apollo 4`, and `Apollo 6`, and originally planned for early Earth-orbital crewed Block I CSMs) and **Block II** (flown on all crewed Apollo missions from `Apollo 7` through `Apollo 17` and Skylab/ASTP).

![[NASA-Block-I-PGNCS-System-Diagram.png|650]]
**Figure 1.3:** Official NASA system block diagram of the early **Block I** Command Module Primary Guidance, Navigation, and Control System (`PGNCS`), showing the `AGC`, `IMU`, optics, `CDUs`, and two `DSKY` units prior to Block II hardware consolidation. *Provenance:* NASA `TN D-8249` / NTRS `19760019156`, see [[REF-IMG-008]].

## From Block I to Block II: Why a Major Redesign Was Required

In 1963–1964, as Lunar Orbit Rendezvous (`LOR`) requirements matured and software teams wrote the first operational flight programs (`Sunrise`/`Solarium`/`Corona`), Block I's limitations became unmistakable ([[REF-HIST-001]], [[REF-HIST-002]]):

1. **In-Flight Maintenance Failed Humidity and Reliability Reality:** Early NASA philosophy assumed astronauts would troubleshoot failed electronics in flight and swap modular logic cards ("in-flight maintenance"), just as an Air Force navigator might replace a rack box. Accordingly, Block I used unsealed, pluggable trays and removable core-rope modules. However, cabin moisture, condensation on cold plates, and connector-pin fretting made unsealed pluggable interfaces a liability rather than an asset—particularly when combined with the difficulty of carrying spare modules inside the cramped Lunar Module. In Block II, NASA and MIT abandoned in-flight module replacement entirely in favor of **hermetically sealed, potted/conformal-coated trays** and higher intrinsic reliability ([[REF-HIST-001]], [[REF-HIST-002]]).
2. **Memory Capacity Was Saturated:** Block I originally shipped with **1,024 words** of erasable RAM and **12,288 words** (later expanded to **24,576 words** in late Block I) of core rope fixed ROM. Once rendezvous radar tracking, Lunar Module digital autopilot loops, landing guidance, and extensive error recovery were budgeted, 24K words of ROM and 1K words of RAM were far too small. Block II doubled erasable RAM to **2,048 words** (`8` banks × `256` words) and expanded fixed ROM to **36,864 words** (`36` banks × `1,024` words) ([[REF-MEM-001]], [[REF-HIST-002]]).
3. **Instruction Set and I/O Bottlenecks:** Block I had only **11 native instructions** (encoded in a 3-bit opcode plus special address overloading on `INDEX`/`TC` to reach 11 operations) and lacked dedicated I/O instructions—forcing I/O channels to share memory-mapped addresses and complicating banking. Block II introduced the **`EXTEND`** instruction prefix bit (effectively doubling the opcode space to over 34 distinct native instructions, including dedicated I/O bit-manipulation instructions `READ`, `WRITE`, `RAND`, `WAND`, `ROR`, `WOR`, `RXOR`, hardware multiply `MP`, divide `DV`, and double-precision loads `DCA`/`DCS`/`DAS`) and separated memory space from a dedicated 9-bit I/O channel space ([[REF-ISA-001]], [[REF-ISA-002]]).
4. **IC Packaging Density (Single vs. Dual Flatpacks):** Block I used approximately **4,100 IC packages**, each containing a *single* 3-input NOR gate (initially in TO-47 cans on early prototypes, then single-gate flatpacks). By 1964, Fairchild could reliably integrate **two** independent 3-input NOR gates onto one die inside a single 10-pin flatpack. Block II packed **~5,600 NOR gates into ~2,800 dual-gate flatpacks**, simultaneously **increasing logical capability by ~36%** while **cutting IC package count by ~32%** and shrinking computer volume from roughly 1.2 cubic feet (~87 lb) down to **~0.97–1.0 cubic feet (~70 lb, ~55 W nominal)** ([[REF-HIST-002]], [[REF-NASA-002]]).

## Block I vs. Block II Comparison

| Attribute | Block I AGC | Block II AGC (Flight Standard) |
| :--- | :--- | :--- |
| **Packaging & Sealing** | Unsealed modular trays designed for in-flight maintenance | Hermetically sealed chassis & potted modules; no in-flight repair |
| **Logic IC Technology** | ~4,100 single 3-input RTL NOR packages (~4,100 gates) | ~2,800 dual 3-input RTL NOR flatpacks (~5,600 gates) |
| **Dimensions & Mass** | ~24 × 12.5 × 8 in (~87 lb / 39.5 kg) | ~24 × 12.5 × 6.5 in (~70 lb / 31.8 kg; ~1 cu ft) |
| **Power Consumption** | ~70–85 W typical | ~55 W nominal (plus ~10–15 W standby mode) |
| **Word Format** | 15 data bits + 1 odd parity bit (1's complement) | 15 data bits + 1 odd parity bit (1's complement) |
| **Erasable Core Memory (RAM)** | 1,024 words (4 banks × 256 words) | 2,048 words (8 banks × 256 words) |
| **Core Rope Fixed Memory (ROM)** | 12,288 → 24,576 words (later Block I) | 36,864 words (36 banks × 1,024 words via `FB` + `SUPERBNK`) |
| **Instruction Set** | 11 basic instructions (no `EXTEND` prefix) | 34+ instructions via 3-bit opcode + quarter-codes + `EXTEND` |
| **I/O Architecture** | Memory-mapped special addresses (`0`–`077` range) | Dedicated 9-bit I/O channel bus (`READ`/`WRITE` etc.) + counters |
| **Spacecraft Deployed** | Early uncrewed Block I CSMs (`AS-202`, `Apollo 4`, `6`) | All crewed Block II CSMs & LMs (`Apollo 7`–`17`) |

## The Co-Design Lesson

Block II's 15-bit data width (plus 1 parity bit), its `0000`–`7777` (octal) 12-bit instruction address field, and its split between unswitched common memory and banked memory were not arbitrary quirks. They emerged from fitting a complete navigation, autopilot, and real-time operating system into 70 pounds and 55 watts without exceeding the reliability budget of 2,800 flatpacks. Next, in [[Chapter 02 - Spacecraft Systems]], we zoom out to examine the full spacecraft and ground computing ecosystem in which both Block II AGCs—and the Lunar Module's independent Abort Guidance System—operated.

## Knowledge Graph Links

- **Hardware:** [[Block II AGC Chassis]] | [[Dual 3-Input NOR Flatpack]] | [[Erasable Core Memory]] | [[Core Rope Fixed Memory]]
- **Next Chapter:** [[Chapter 02 - Spacecraft Systems]]
