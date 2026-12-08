---
title: Dual 3-Input NOR Flatpack
aliases:
  - NOR Flatpack
  - RTL NOR Gate
  - Micrologic Flatpack
tags:
  - apollo
  - agc
  - hardware
  - integrated-circuits
  - nor-logic
type: hardware
chapter: null
section: 32 - Hardware Components
systems:
  - AGC
status: verified
---

# Dual 3-Input NOR Flatpack

**Navigation:** [[Hardware Map of Content]] | [[People Map of Content]] | [[Bibliography Index]]

![[AGC-Block-II-NOR-Flatpack-NASA.jpg|650]]

**Figure 32.3:** Block II AGC dual 3-input RTL NOR gate integrated circuit in a 10-pin ceramic flatpack package. *Provenance:* NASA/MIT Instrumentation Laboratory public-domain photograph, see [[REF-IMG-004]].

## Single-Building-Block Digital Design

In 1962–1964, MIT Instrumentation Laboratory hardware lead [[Eldon Hall]] made one of the boldest engineering decisions in Apollo: building the entire AGC out of a **single standardized integrated circuit type**—the **Resistor-Transistor Logic (`RTL`) 3-input NOR gate**—supplied primarily by Fairchild Semiconductor (`Micrologic`) and second-sourced by Philco ([[REF-DOC-008]], [[REF-NASA-002]]).

- **Block I vs. Block II Packaging**:
  - **Block I AGC**: Used `~4,100` TO-47 metal cans, each containing **one** 3-input NOR gate (`Micrologic Type G`).
  - **Block II AGC**: Transitioned to **`~2,800` 10-pin ceramic flatpacks**, each housing **two** independent 3-input NOR gates (`~5,600` total NOR gates per computer), mounted on high-density welded-matrix logic sticks ([[REF-DOC-008]]).

![[NASA-AGC-Block-II-NOR-Gate-Schematic.jpg|650]]

**Figure 32.4:** Electrical schematic of the Block II AGC dual 3-input RTL NOR gate (`3` inputs per gate, `1` common collector resistor, `3` NPN transistors). *Provenance:* NASA/MIT public-domain schematic, see [[REF-IMG-012]].

## Electrical & Architectural Significance

1. **Universal Logic Completeness**: Because `NOR` is functionally complete, every combinational decoder, half-adder, 15-bit parallel adder carry chain, SR flip-flop (`2` cross-coupled NOR gates), central register bit, and timing pulse matrix in the Block II AGC was constructed solely from 3-input NOR gates ([[REF-DOC-001]], [[REF-DOC-008]]).
2. **Reliability Through Homogeneity**: Limiting the entire computer to one IC part number concentrated 100% of MIT/NASA/Raytheon failure analysis, burn-in screening, lot traceability, and vibration testing onto a single silicon process—achieving zero in-flight logic IC failures across all crewed Apollo missions ([[REF-DOC-008]], [[REF-NASA-002]]).
3. **Industrial Impact**: At peak procurement, AGC purchases absorbed roughly `60%` of total U.S. integrated circuit output, accelerating planar silicon yields and price collapse across the semiconductor industry ([[REF-NASA-002]]).

## Key Connections

- **Parent Assembly & Registers:** [[Block II AGC Chassis]], [[AGC Central Registers]]
- **People:** [[Eldon Hall]], [[Edward Copps]], [[Ramon Alonso]]
