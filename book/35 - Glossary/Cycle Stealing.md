---
title: Cycle Stealing
aliases:
  - Unprogrammed Sequences
  - Counter Increment Sequences
  - PINC MINC DINC PCDU MCDU
tags:
  - apollo
  - agc
  - glossary
  - hardware
  - timing
  - 1202-alarm
type: glossary
chapter: null
section: 35 - Glossary
systems:
  - AGC
status: verified
---

# Cycle Stealing (Unprogrammed Sequences)

**Navigation:** [[Apollo Computing Glossary]] | [[Hardware Map of Content]] | [[Bibliography Index]]

In the Block II AGC, **Cycle Stealing** (*unprogrammed sequences*) refers to single-MCT (`11.71875 µs`) hardware memory-update operations inserted automatically between normal CPU instructions—without triggering a software interrupt (`RUPT`)—whenever an external sensor, timer, or telemetry link requests a counter increment or shift ([[REF-DOC-001]], [[REF-AGC-003]]).

- **Unprogrammed Sequence Types (`MIT/IL E-2052` §1.4.8)**:
  - **`PINC` / `MINC`**: 1's complement increment (`+1`) / decrement (`-1`) used by timers (`TIME1`–`TIME5`) and accelerometers (`PIPAX/Y/Z`).
  - **`DINC`**: Diminished-magnitude count toward zero (`TIME6`, emitting `ZOUT` to trigger `T6RUPT` at zero).
  - **`PCDU` / `MCDU`**: 2's complement increment/decrement for `CDUX/Y/Z/T/S` (`0032₈`–`0036₈`).
  - **`SHINC` / `SHANC`**: Serial bit-shifting for uplink (`INLINK`) and downlink (`OUTLINK`) telemetry ([[REF-DOC-001]], [[REF-AGC-003]]).
- **Performance Impact on Apollo 11**: Because each stolen cycle consumes `1 MCT` (`11.7 µs`) silently at the hardware level, `12,800` spurious `PCDU`/`MCDU` increments per second from the Rendezvous Radar during Apollo 11 powered descent stole `~15%` of total CPU capacity, precipitating the [[Apollo 11 1201 and 1202 Alarms]] ([[REF-NASA-001]]).

## Related

- [[Apollo 11 1201 and 1202 Alarms]] | [[AGC Central Registers]] | [[Coupling Data Unit]] | [[Rendezvous and Landing Radar]]
