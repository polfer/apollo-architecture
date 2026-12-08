---
title: Block II AGC Chassis
aliases:
  - Block II AGC
  - AGC Hardware
  - AGC4
tags:
  - apollo
  - agc
  - hardware
  - block-ii
  - swap-c
type: hardware
chapter: null
section: 32 - Hardware Components
systems:
  - AGC
  - PGNCS
  - Apollo-CM
  - Apollo-LM
status: verified
---

# Block II AGC Chassis

**Navigation:** [[Hardware Map of Content]] | [[People Map of Content]] | [[Bibliography Index]]

![[AGC-Block-II-LM2-Assembly-Jurvetson.jpg|650]]

**Figure 32.1:** Block II Apollo Guidance Computer (`LGC` unit for `LM-2`) physical assembly showing sealed modular trays and avionics connectors. *Provenance:* Steve Jurvetson / MIT Museum historical photograph (`CC-BY-2.0` / verified archival attribution), see [[REF-IMG-001]].

## Physical & Electrical Envelope

Designed by MIT Instrumentation Laboratory under [[Eldon Hall]] and manufactured by Raytheon (Waltham, Massachusetts), the **Block II AGC** achieved unprecedented Size, Weight, Power, and Cost (`SWaP-C`) efficiency for 1965–1969 avionics ([[REF-DOC-008]], [[REF-NASA-002]]):

- **Dimensions & Mass**: `24 × 12.5 × 6.5 in` (`~0.97 ft³`), **`70.1 lb` (`~31.8 kg`)**.
- **Power Consumption**: **`~55 W`** nominal (`28 V DC` spacecraft primary bus, regulated internally to `+4 V` and `+14 V`), dropping below `15 W` in hardware `STANDBY` mode.
- **Thermal & Environmental Sealing**: Hermetically sealed pressurized magnesium-alloy chassis divided into **Tray A** (logic modules, [[Erasable Core Memory]], CPU drivers, alarm/timer/scaler modules) and **Tray B** (6 replaceable [[Core Rope Fixed Memory]] modules, power supplies, and I/O interface conditioners), mounted directly to spacecraft liquid-glycol coldplates ([[REF-DOC-008]], [[REF-WEB-001]]).

![[NASA-AGC-Hardware-Block-Diagram.png|650]]

**Figure 32.2:** Block II AGC internal functional block diagram showing central registers, sequence generator, memory banks, I/O channels, and unprogrammed counter interface. *Provenance:* NASA/MIT public-domain schematic, see [[REF-IMG-011]].

## Clocking & Machine Cycle Timing (`MCT`)

- **Master Oscillator**: `2.048 MHz` crystal oscillator divided by `2` to produce a `1.024 MHz` two-phase clock (`0.9765625 µs` per pulse).
- **12 Time Pulses (`T1`–`T12`)**: Twelve clock pulses define one **Memory Cycle Time (`MCT`)** of **`11.71875 µs`** (`~85.333 kHz`), matching the read-write cycle of the ferrite core memory ([[REF-DOC-001]], [[REF-AGC-003]]).
- **Execution Speed**: Basic instructions execute in `1` to `3` MCTs (`TC`/`TCF`/`EXTEND` = `1 MCT` = `11.7 µs`; `CA`/`AD`/`TS`/`XCH` = `2 MCT` = `23.4 µs`; `MP`/`DCA`/`DCS` = `3 MCT` = `35.2 µs`; `DV` = `6 MCT` = `70.3 µs`) (verified in [agc_engine.c](../../reference/source/virtualagc/yaAGC/agc_engine.c) lines 495–518).

## Interconnect & Reliability

- **Logic Modules**: `24` sealed Tray A modules, each carrying `120` [[Dual 3-Input NOR Flatpack]] ICs on multilayer nickel-ribbon welded interconnects, plugged into a **wire-wrap backplane** (`~12,000+` wire-wrap pins) potted/sealed against moisture and vacuum outgassing ([[REF-DOC-008]]).
- **Hardware Watchdogs**: Dedicated hardware monitors (`Night Watchman`, `TC Trap`, `Rupt Lock`, `Oscillator Fail`, `Voltage Fail`, `Parity Fail`) trip `GOJAM` restarts and latch status bits in I/O `Channel 77` (`CH77`) without requiring CPU intervention ([[REF-AGC-003]], [[REF-DOC-001]]).

## Key Connections

- **Subsystems:** [[Dual 3-Input NOR Flatpack]], [[Erasable Core Memory]], [[Core Rope Fixed Memory]], [[AGC Central Registers]], [[DSKY Hardware]]
- **People:** [[Eldon Hall]], [[Edward Copps]], [[Ramon Alonso]], [[David Hoag]]
- **Comparison:** [[AGC-AGS Comparative Specification Table]]
