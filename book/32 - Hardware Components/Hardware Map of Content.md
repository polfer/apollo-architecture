---
title: Hardware Map of Content
aliases:
  - Hardware MOC
  - AGC and AGS Hardware MOC
tags:
  - apollo
  - hardware
  - agc
  - ags
  - moc
  - knowledge-graph
type: moc
chapter: null
section: 32 - Hardware Components
systems:
  - AGC
  - AGS
  - DSKY
  - DEDA
  - IMU
  - PGNCS
status: verified
---

# Hardware Map of Content

This domain catalogs the physical, electronic, memory, sensor, and human-interface hardware subsystems of the Block II **Apollo Guidance Computer (`AGC`)** and TRW **Abort Guidance System (`AGS`)** (see [[REF-DOC-001]], [[REF-NASA-002]], [[REF-NASA-003]], and [[Bibliography Index]]).

## Block II AGC Core Electronics & Memory

- [[Block II AGC Chassis]] — Sealed `70 lb`, `~55 W` magnesium-alloy Tray A (logic/CPU/erasable) and Tray B (core rope/power/interfaces) packaging, `2.048 MHz` master clock (`1.024 MHz` / 12-phase `T1`–`T12`, `11.7 µs` MCT).
- [[Dual 3-Input NOR Flatpack]] — Fairchild Micrologic RTL integrated circuits (`~2,800` flatpacks / `5,600` 3-input NOR gates per Block II AGC) implementing every CPU gate, flip-flop, and register.
- [[Erasable Core Memory]] — `2,048 × 16-bit` (`8` banks of `256` words, `15` data + `1` odd parity) destructive-readout coincident-current ferrite core RAM.
- [[Core Rope Fixed Memory]] — `36,864 × 16-bit` (`36` banks of `1,024` words across `6` rope modules) hand-woven non-volatile read-only memory encoding bits via wire routing inside vs. outside transformer cores.
- [[AGC Central Registers]] — Architectural specification of memory-mapped central registers (`A`, `L`, `Q`, `EB`, `FB`, `Z`, `BB`, `ZERO`), interrupt-save registers (`ARUPT`–`BRUPT`), editing registers (`CYR`, `SR`, `CYL`, `EDOP`), and hardware counters (`TIME1`–`TIME6`, `CDU`, `PIPA`, `RNRAD`).

## PGNCS Sensors & Crew Interface

- [[IMU and CDU]] — Three-gimbal Inertial Measurement Unit (`IRIG` gyros + `PIGA` accelerometers) and electronic Coupling Data Units (`CDU`) bridging analog resolvers to AGC digital counters.
- [[Rendezvous and Landing Radar]] — Lunar Module `RR` (tracking CSM via `CDUT`/`CDUS`/`RNRAD`) and 4-beam Doppler/range `LR`, including the `800 Hz` `SLEW` mode interference behind Apollo 11's `1202` alarms.
- [[DSKY Hardware]] — Electroluminescent Display and Keyboard unit (`Channel 10` latching relays, `Channel 11`/`13`/`15`/`32` status and key matrix).

## TRW Abort Guidance System (`AGS`) Hardware

- [[MARCO 4418 AEA]] — TRW's `18-bit` 2's complement Abort Electronics Assembly (`4,096 × 18-bit` core memory, `2,048` permanent + `2,048` temporary).
- [[Abort Sensor Assembly]] — Hamilton Standard / TRW strapped-down (`gimballess`) inertial sensor package (`3` gyros + `3` accelerometers) feeding digital pulse increments directly to the AEA.
- [[DEDA Hardware]] — Data Entry and Display Assembly (`9`-character shift-register serial protocol, `Address + Sign + 5 digits`, `ENTR`/`CLR`/`READ OUT`/`HOLD`).

---
**Book Chapters & Labs:** [[Chapter 03 - Computer Hardware]] | [[Chapter 04 - Memory Architecture]] | [[Chapter 11 - Human Computer Interface]] | [[Chapter 12 - Navigation and Guidance]] | [[Chapter 17 - The Abort Guidance System]] | [[Laboratory Exercises Index]]
**Related:** [[AGC-AGS Comparative Specification Table]] | [[AGC Memory Map and Superbank Table]] | [[AGC IO Channels Reference]] | [[Software Map of Content]]
