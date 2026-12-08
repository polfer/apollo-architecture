---
title: Chapter 03 - Computer Hardware
aliases:
  - Chapter 03
  - Computer Hardware
tags:
  - apollo
  - hardware
  - agc
  - cpu
type: chapter-index
chapter: 3
section: 03 - Computer Hardware
systems:
  - AGC
  - PGNCS
status: verified
order: 1
prev: "[[Ground Computing RTCC and MSFN Integration]]"
next: "[[Physical Construction Trays and Wire-Wrap]]"
sources:
  - REF-HIST-002
  - REF-HW-001
  - REF-HW-002
  - REF-NASA-002
---

# Chapter 03: Computer Hardware

**Navigation:** [[Table of Contents]] | [[Chapter 03 - Computer Hardware]] | Prev: [[Ground Computing RTCC and MSFN Integration]] | Next: [[Physical Construction Trays and Wire-Wrap]]
**Related:** [[Chapter 04 - Memory Architecture]] | [[Chapter 05 - Instruction Set]] | [[Block II AGC Chassis]] | [[AGC Central Registers]]
**Sources & Docs:** [[REF-HIST-002]] | [[REF-HW-001]] | [[REF-HW-002]] | [[REF-NASA-002]] | [agc_engine.c](../../reference/source/virtualagc/yaAGC/agc_engine.c)

---

If an engineer accustomed to modern gigahertz CMOS processors opens a Block II Apollo Guidance Computer (`AGC`), almost every structural assumption feels alien—and yet deeply coherent once understood from first principles. There is no silicon microprocessor, no dynamic DRAM, no multi-level cache hierarchy, and no hardware floating-point unit. Instead, the Block II `AGC` is a **16-bit parallel word-organized stored-program computer** (15 data bits plus 1 odd-parity bit) built out of **~2,800 dual 3-input Resistor-Transistor Logic (`RTL`) NOR flatpacks** (~5,600 NOR gates total), clocked by a **2.048 MHz crystal oscillator** divided down into a **1.024 MHz** two-phase timing train, executing one **Memory Cycle Time (`MCT`)** every **11.72 microseconds** (`12` timing pulses `T1`–`T12` per cycle, corresponding to ~85,333 memory cycles per second) ([[REF-HIST-002]], [[REF-HW-002]]).

![[NASA-AGC-Hardware-Block-Diagram.png|650]]
**Figure 3.1:** Official NASA internal hardware block diagram of the Block II `AGC`, showing the central registers (`A`, `L`, `Q`, `Z`, `S`, `B`, `G`), 16-bit write bus (`W`), adder, memory addressing (`EB`, `FB`, `BB`), sequence/pulse generator, and I/O channel logic. *Provenance:* NASA NTRS `19760016247`, see [[REF-IMG-011]].

## Reading Sequence

This chapter dissects the Block II hardware from physical metalwork and transistor physics up to micro-sequenced instruction execution and fault watchdogs:

1. [[Physical Construction Trays and Wire-Wrap]] — The sealed magnesium/aluminum chassis (`Tray A` and `Tray B`), cordwood logic modules, welded nickel-ribbon interconnects, and computer-controlled Gardner-Denver wire-wrap backplanes.
2. [[RTL Dual 3-Input NOR Flatpacks]] — Electrical operation of the Fairchild RTL 3-input NOR gate, fan-out limits, noise margins, how flip-flops and the 16-bit parallel adder were synthesized solely from NOR gates, and what silicon-level details remain an archival gap.
3. [[Clock Generation Timing and T1-T12 Phases]] — How the `2.048 MHz` crystal oscillator produced `T1`–`T12` timing pulses, why a memory cycle required `11.71875 µs`, and how the multi-stage `SCALER` generated real-time `TIME1`–`TIME6` ticks and standby timing.
4. [[CPU Central Registers ALU and Parity]] — Every central register (`A`, `L`, `Q`, `EB`, `FB`, `Z`, `BB`, `ZERO` at octal `0000`–`0007`), unaddressable internal registers (`S`, `G`, `B`, `Y`, `X`, `U`), the 16-bit `A` accumulator overflow mechanism, editing registers (`CYR`, `SR`, `CYL`, `EDOP`), and odd-parity verification.
5. [[Control Pulses and Micro-Sequences]] — How instructions decoded into `SQ` (sequence register) states and `BR` (branch) flip-flops, driving control pulses (`RA`, `WA`, `RG`, `WG`, `WY`, `WX`, `CI`, `RZ`, `WZ`) across `T1`–`T12`—with a complete cycle-by-cycle trace of `AD` and `TS`.
6. [[IO Channels Interrupts Power and Reliability]] — The `9`-bit I/O channel bus, `10` hardware `RUPT` vectors, unprogrammed counter cycle-stealing, `55 W` / `Standby` power architecture, and hardware fail-detect watchdogs (`Night Watchman`, `Rupt Lock`, `TC Trap`, `Parity Fail`, `CHAN77`).

## Hardware Layer Stack

```mermaid
flowchart TD
    Osc["2.048 MHz Crystal Oscillator & Scaler"] -->|"12 Pulses / 11.72 us MCT"| Timing["T1-T12 Timing Pulse Ring"]
    Timing --> Control["Sequence Generator (SQ, Stage Counter, Control Pulses)"]
    Control -->|"Read / Write Gates"| Bus["16-Bit Parallel Write Bus (W)"]
    Bus <--> Regs["Central Registers (A, L, Q, Z, B, G, S)"]
    Bus <--> ALU["16-Bit 1s-Complement Adder (X, Y, U, CI)"]
    Bus <--> Mem["Erasable Core (2K) & Core Rope ROM (36K)"]
    Bus <--> IO["I/O Channels, Interrupt Priority & Counter Stealing"]
```

## Knowledge Graph Links

- **Hardware Components:** [[Block II AGC Chassis]] | [[Dual 3-Input NOR Flatpack]] | [[AGC Central Registers]]
- **Technical Reference:** [[AGC IO Channels Reference]] | [[AGC Memory Map and Superbank Table]]
- **Next Chapter:** [[Chapter 04 - Memory Architecture]]
