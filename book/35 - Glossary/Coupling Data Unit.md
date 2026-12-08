---
title: Coupling Data Unit
aliases:
  - CDU
  - CDUs
tags:
  - apollo
  - agc
  - glossary
  - cdu
  - imu
  - radar
type: glossary
chapter: null
section: 35 - Glossary
systems:
  - AGC
  - IMU
  - PGNCS
  - Apollo-CM
  - Apollo-LM
status: verified
---

# Coupling Data Unit (`CDU`)

**Navigation:** [[Apollo Computing Glossary]] | [[Hardware Map of Content]] | [[Bibliography Index]]

A **Coupling Data Unit (`CDU`)** is the solid-state analog-to-digital and digital-to-analog angle converter connecting the AGC's digital counters (`0032₈`–`0036₈`, `0050₈`–`0054₈`) to mechanical gimbal/antenna synchro resolvers on the [[IMU and CDU|IMU]], Command Module optics, and Lunar Module [[Rendezvous and Landing Radar|Rendezvous Radar]] ([[REF-DOC-001]], [[REF-NASA-002]]).

- **Five Channels per Spacecraft**: Three IMU gimbal CDUs (`CDUX`, `CDUY`, `CDUZ`) plus two spacecraft-specific CDUs—optics shaft/trunnion (`OPTX`, `OPTY`) in the CM, or Rendezvous Radar shaft/trunnion (`CDUS`, `CDUT`) in the LM ([[REF-AGC-001]], [[REF-AGC-002]]).
- **15-Bit Angle Encoding & Cycle Stealing**: Angles are maintained in `15-bit` 2's complement (`1 LSB = 360° / 2¹⁵ ≈ 0.01099°`). As an axis rotates, the CDU emits `PCDU` (`+1`) or `MCDU` (`-1`) pulses via [[Cycle Stealing|unprogrammed counter sequences]] into the AGC (`800 Hz` max rate per axis in standard tracking). In Apollo 11, an `800 Hz` phase mismatch on `CDUT`/`CDUS` in `SLEW` mode flooded the LGC with spurious CDU increments, triggering the [[Apollo 11 1201 and 1202 Alarms]] ([[REF-NASA-001]]).

## Related

- [[IMU and CDU]] | [[Rendezvous and Landing Radar]] | [[Cycle Stealing]] | [[Apollo 11 1201 and 1202 Alarms]]
