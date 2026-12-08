---
title: Eldon Hall
aliases:
  - Eldon C. Hall
tags:
  - apollo
  - people
  - agc
  - hardware
  - mit-il
type: person
chapter: null
section: 30 - People
systems:
  - AGC
  - DSKY
  - PGNCS
status: verified
---

# Eldon Hall

**Navigation:** [[People Map of Content]] | [[Hardware Map of Content]] | [[Bibliography Index]]

## Biographical Overview

Eldon C. Hall (1923 – May 2021) was an electrical engineer and Computer Division leader at the MIT Instrumentation Laboratory who served as the chief hardware architect of both the Block I and Block II Apollo Guidance Computers ([[REF-DOC-008]], [[REF-BIO-002]]).

## Documented Contributions to Apollo Computing

1. **Integrated-Circuit Bet (RTL Micrologic)**: Against widespread skepticism over silicon integrated-circuit reliability in the early 1960s, Hall committed the AGC to **Fairchild Micrologic RTL 3-input NOR gates**. Block I used single-gate TO-47 cans, and Block II transitioned to [[Dual 3-Input NOR Flatpack|dual 3-input NOR flatpacks]] (2,800 ICs per Block II AGC), consuming roughly 60% of total U.S. integrated-circuit production during ramp-up and driving semiconductor quality screening ([[REF-DOC-008]], [[REF-NASA-002]]).
2. **Block I to Block II Redesign**: Hall led the architectural transition from Block I (4,100+ single-NOR TO-47 cans, `15`-bit + `1` parity word with `12K`/`24K` fixed memory and `1K` erasable) to the flight-standard Block II AGC (`36,864` words of [[Core Rope Fixed Memory]], `2,048` words of [[Erasable Core Memory]], `15`-bit + `1` odd-parity word, sealed modular trays, wire-wrap backplanes, expanded instruction set, and zero-fault-propagation electrical isolation) ([[REF-DOC-008]]).
3. **SWaP-C & Packaging Discipline**: Working closely with Raytheon manufacturing engineers, Hall kept the Block II AGC under `70 lb` (`~32 kg`), `0.97 ft³`, and `~55 W`—an order-of-magnitude reduction in volume and power relative to ground mainframes of 1963. His first-hand engineering account is documented in *Journey to the Moon* (1996) ([[REF-DOC-008]]).

## Key Connections

- **Hardware:** [[Block II AGC Chassis]], [[Dual 3-Input NOR Flatpack]], [[Core Rope Fixed Memory]], [[Erasable Core Memory]], [[AGC Central Registers]]
- **Colleagues:** [[Charles Stark Draper]], [[Edward Copps]], [[Ramon Alonso]], [[Hugh Blair-Smith]]
- **References:** [[REF-DOC-008]], [[REF-NASA-002]]
