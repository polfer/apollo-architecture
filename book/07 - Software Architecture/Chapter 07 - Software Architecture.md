---
title: Chapter 07 - Software Architecture
aliases:
  - Chapter 07
  - Software Architecture
tags:
  - apollo
  - software-architecture
  - agc
  - interpreter
type: chapter-index
chapter: 7
section: 07 - Software Architecture
systems:
  - AGC
  - PGNCS
status: verified
order: 1
prev: "[[Vector Matrix Math and Numerical Error]]"
next: "[[Programs Routines Jobs and Tasks Taxonomy]]"
sources:
  - REF-ARCH-001
  - REF-AGC-001
  - REF-AGC-002
  - REF-AGC-007
---

# Chapter 07: Software Architecture

**Navigation:** [[Table of Contents]] | [[Chapter 07 - Software Architecture]] | Prev: [[Vector Matrix Math and Numerical Error]] | Next: [[Programs Routines Jobs and Tasks Taxonomy]]
**Related:** [[Chapter 06 - Arithmetic and Mathematics]] | [[Chapter 08 - Operating System]] | [[AGC Mathematical Interpreter]] | [[Executive]] | [[Waitlist]]
**Sources & Docs:** [[REF-ARCH-001]] | [[REF-AGC-001]] | [[REF-AGC-002]] | [[REF-AGC-007]] | [INTERPRETER.agc](../../reference/source/agc/Luminary099/INTERPRETER.agc) | [EXECUTIVE.agc](../../reference/source/agc/Luminary099/EXECUTIVE.agc)

---

With only `36,864` words of Core Rope ROM and `2,048` words of Erasable RAM, the Apollo Guidance Computer (`AGC`) could not afford a monolithic single-loop bare-metal program, nor could it afford a bloated POSIX-style kernel. Instead, Hal Laning, Richard Battin, Charles Muntz, Margaret Hamilton, and the MIT Instrumentation Laboratory software teams engineered a **four-tier layered real-time architecture** that bridged hardware interrupts all the way up to 3D orbital vector calculus ([[REF-ARCH-001]], [[REF-AGC-002]], [[REF-NASA-002]]).

This chapter examines the **architectural structure** of that flight software—how MIT divided work across **Programs, Routines, Jobs, and Tasks**, and how the **Mathematical Interpreter Virtual Machine** compressed complex matrix-vector guidance equations into compact bytecode pairs inside Core Rope ROM. (We then dissect the `Executive`, `Waitlist`, `RUPT` concurrency, and `PHASE` fault tolerance mechanisms in Chapters 08–10.)

## Reading Sequence

1. [[Programs Routines Jobs and Tasks Taxonomy]] — The four fundamental units of Apollo software (`Pxx` Major Modes, `Rxx` Routines, `Executive` Jobs with Core Sets/`VAC` areas, and `Waitlist` sub-4 ms Tasks), plus how interrupts bridge into them.
2. [[The Mathematical Interpreter Virtual Machine]] — Architecture of MIT's stack-based virtual machine (`INTERPRETER.agc`): `INTPRET` entry, negative packed 7-bit opcode pairs vs. positive Store Codes, `EDOP` decoding, `MPAC` (`MODE`), `DANZIG` dispatch loop, and `EXIT`/`RTB`.
3. [[Interpreter Pushdown Stack and Vector Opcodes]] — How `44`-word `VAC` areas hosted the pushdown stack (`PUSHLOC`), implicit `PUSHUP` operands, `X1`/`X2` index registers, `QPRET` subroutine chaining, and vector/matrix/polynomial opcodes (`MXV`, `VXM`, `DOT`, `VXV`, `UNIT`, `POLY`).
4. [[Native vs Interpretive Execution Tradeoffs]] — Quantitative ROM density vs. CPU cycle overhead (`~10×` slower than native instructions), cooperative preemption (`CCS NEWJOB` at `DANZIG`), and comparison with modern bytecode VMs (`JVM`, `WebAssembly`, `Lua`, eBPF).

## Layered Software Architecture

```mermaid
flowchart TD
    Crew["Astronaut Crew (DSKY V37E / Extended Verbs)"] -->|"Selects Major Mode"| Prog["Programs (P00 - P77) & Routines (R00 - R77)"]
    Prog -->|"Spawns Priority Work"| Exec["Executive Job Scheduler (Core Sets & VAC Areas)"]
    Prog -->|"Registers Timed Callbacks"| Wait["Waitlist (10 ms T3RUPT Delta-Queue Tasks < 4 ms)"]
    Exec -->|"Heavy 3D DP/TP Math"| Interp["Mathematical Interpreter VM (INTERPRETER.agc)"]
    Exec -->|"Fast Logic / I/O"| Basic["Native AGC Instructions (Basic & Extended)"]
    Wait -->|"Hardware Timers & Events"| RUPT["Hardware Interrupts (T6RUPT, T5RUPT, T3RUPT, KEYRUPT, RADARUPT)"]
    Interp --> Basic
    Basic --> HW["Block II AGC Hardware"]
    RUPT --> HW
```

## Knowledge Graph Links

- **Software Components:** [[Executive]] | [[Waitlist]] | [[AGC Mathematical Interpreter]] | [[Luminary099 Overview]] | [[Comanche055 Overview]]
- **Annotated Code & Modern Models:** [[Interpreter - Overview]] | [[TypeScript AGC Architecture Guide]]
- **Next Chapter:** [[Chapter 08 - Operating System]]
