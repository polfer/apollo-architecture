---
title: Apollo 11 Mission Report Guide
aliases:
  - MSC-00171 Guide
  - Apollo 11 Mission Report Study Guide
tags:
  - apollo
  - apollo-11
  - historical-document
  - nasa
  - msc-00171
type: historical-document
chapter: null
section: 44 - Historical Documents
systems:
  - AGC
  - AGS
  - PGNCS
  - Apollo-CM
  - Apollo-LM
  - Ground
status: verified
---

# Apollo 11 Mission Report Guide (`MSC-00171`)

**Navigation:** [[Historical Documents Index]] | Next: [[Computers in Spaceflight Study Guide]]
**Related Chapters & KG:** [[Chapter 14 - Landing on the Moon]] | [[Chapter 15 - The Apollo 11 Computer Alarms]] | [[Apollo 11]] | [[Apollo 11 Powered Descent]] | [[Apollo 11 1201 and 1202 Alarms]]
**References:** [[REF-NASA-001]] | [[REF-AGC-002]] | [[REF-LUM-001]] | [[REF-LUM-004]]

## Document Metadata

- **Local Unmodified PDF:** [MSC-00171_Apollo_11_Mission_Report.pdf](../../reference/documents/MSC-00171_Apollo_11_Mission_Report.pdf) (`359` PDF pages, `15.23 MB`)
- **Identifier:** NASA `MSC-00171` / NTRS `19700008096` (`1969-11`)
- **License:** Public Domain / U.S. Government Work (`GOV_PUBLIC_USE_PERMITTED`)

## 1. Engineering Scope & Correlation with Flight Software

Published in November 1969 by the NASA Manned Spacecraft Center Mission Evaluation Team, `MSC-00171` is the primary postflight engineering evaluation of Apollo 11 (`AS-506`). Rather than relying on secondary memoirs, readers should cross-check every Apollo 11 guidance, radar, and alarm claim against `MSC-00171`:

1. **Powered Descent & Landing Radar Performance:** Documents the lunar descent timeline from `P63` ignition through `P64` pitch-over, Landing Radar (`LR`) altitude and velocity lock-on, `P66` Rate-of-Descent (`ROD`) manual hover/redesignation over the cratered landing area, and contact probe engine shutdown. Correlate directly with [[Powered Descent - Overview]], [[Powered Descent - P63 to P66 Transitions]], and [[Landing Guidance - Overview]].
2. **Guidance, Navigation, and Control (PGNCS & AGS) Postflight Assessment:** Evaluates `Comanche 055` (`CMC`), `Luminary 099` (`LGC`), and `FP6` (`AGS`) performance across translunar injection, lunar orbit insertion, descent, lunar surface alignment, ascent, rendezvous, and Pacific splashdown.
3. **The `1201` and `1202` Program Alarms Anomaly Analysis:** Provides the official postflight root-cause accounting of the spurious `800 Hz` Rendezvous Radar `CDU` pulse-train interaction (`LGC` cycle stealing), Executive overflow (`1202` Core Set and `1201` VAC exhaustion in [[Executive - Resource Exhaustion]]), software restart behavior (`BAILOUT1` -> `WHIMPER` -> `ENEMA` in [[Alarm Handling - BAILOUT and POODOO]]), and the Mission Control `GO` calls.

## 2. Recommended Reading Pairs in This Vault

- Read `MSC-00171` anomaly/GN&C sections alongside [[Executive - Resource Exhaustion]] (`EXECUTIVE.agc` lines `138`–`152`, `206`–`213`) and [[Restart Protection - PHASE Tables and GOPROG]] (`5.4SPOT`, `RESTARTS_ROUTINE.agc`).
- Compare `MSC-00171` powered-descent mode logs against [[Listing - Luminary099 THE_LUNAR_LANDING]] and `LUNAR_LANDING_GUIDANCE_EQUATIONS.agc` (`GUILDEN`/`STERN`).
