---
title: Margaret Hamilton
aliases:
  - Margaret H. Hamilton
  - Hamilton
tags:
  - apollo
  - people
  - agc
  - software-engineering
  - comanche055
type: person
chapter: null
section: 30 - People
systems:
  - AGC
  - PGNCS
  - Apollo-CM
  - Apollo-LM
status: verified
---

# Margaret Hamilton

**Navigation:** [[People Map of Content]] | [[Software Map of Content]] | [[Bibliography Index]]

![[Margaret-Hamilton-AGC-Listings-NASA.jpg|650]]

**Figure 30.1:** Margaret Hamilton standing beside stacked AGC flight software listings at the MIT Instrumentation Laboratory (1969). *Provenance:* NASA public-domain photograph, see [[REF-IMG-006]].

## Biographical Overview

Margaret Heafield Hamilton (born August 17, 1936) is an American computer scientist and systems engineer who led onboard flight software development for the Apollo Command Module (`Colossus` / `Comanche055`) and later directed the Software Engineering Division at the MIT Instrumentation Laboratory.

## Documented Contributions to Apollo Computing

Primary source records establish Hamilton's specific leadership and coding roles across the Apollo Guidance and Navigation program:

1. **Colossus Programming Leader (`Comanche055`)**: In [CONTRACT_AND_APPROVALS.agc](../../reference/source/agc/Comanche055/CONTRACT_AND_APPROVALS.agc) (lines 47–49), Hamilton formally submitted Apollo 11 Command Module flight software `Comanche 055` (`Colossus 2A`) on March 28, 1969, under the title `M.H. HAMILTON, COLOSSUS PROGRAMMING LEADER, APOLLO GUIDANCE AND NAVIGATION`, alongside approvals by [[Richard Battin]] and [[David Hoag]] ([[REF-AGC-001]]).
2. **Flight Software Engineering & `SERVICER`**: In [SERVICER207.agc](../../reference/source/agc/Comanche055/SERVICER207.agc) (line 37), Hamilton is recorded as the original author (`MOD NO. 00 BY M.HAMILTON DEC.12, 1966`) of the `PREREAD`, `READACCS`, `SERVICER`, and `AVERAGE G` powered-flight navigation loop package.
3. **Asynchronous Error Handling & Priority Display Philosophy**: Hamilton championed strict interface discipline, restart protection, and priority-display alerts (`PRIOLARM` / `BAILOUT` coordination) so asynchronous human or sensor errors could be contained without corrupting flight-critical guidance loops ([[REF-DOC-008]], [[REF-BIO-002]]).
4. **Software Engineering Discipline**: She helped formalize Apollo's pre-flight verification, error categorization, and change-control practices, and later founded Higher Order Software (HOS) to formalize fault-free systems specification. She received the NASA Exceptional Space Act Award (2003) and the Presidential Medal of Freedom (2016).

> [!WARNING]
> **Avoiding Single-Person Mythmaking (`verified` vs. `unverified-account`):**
> - **Verified (`verified`):** Hamilton led the Apollo Command Module flight software team and later the MIT/IL Software Engineering Division, personally authored early `SERVICER` code, and advocated rigorous fault-detection and restart discipline across a large engineering organization including [[Hal Laning]], [[Richard Battin]], [[Hugh Blair-Smith]], [[Allan Klumpp]], [[Don Eyles]], and dozens of MIT programmers. She did *not* write all of the Apollo 11 code alone, nor did she single-handedly invent the Executive or Waitlist (which were architected by [[Hal Laning]]).
> - **Oral-History Anecdote (`unverified-account` / `evidence-supported`):** Hamilton has recounted that during Apollo 8 preparation, her young daughter Lauren accidentally triggered prelaunch program `P01` during an in-flight simulator run, prompting a formal program change request (`PCR`) to block `P01` selection in flight (resulting in `01521 P01 ILLEGALLY SELECTED` in [Comanche055 ASSEMBLY_AND_OPERATION_INFORMATION.agc](../../reference/source/agc/Comanche055/ASSEMBLY_AND_OPERATION_INFORMATION.agc) line 948). While the `P01` lockout in `Comanche055` is verified in source code, the simulator anecdote rests on participant recollection rather than a contemporaneous 1968 log ([[REF-BIO-002]], [[REF-DOC-008]]).

## Key Connections

- **Software & Routines:** [[Comanche055 Overview]], [[Luminary099 Overview]], [[Executive]], [[BAILOUT and Alarm Codes]], [[Restart Protection and PHASE Tables]]
- **Colleagues:** [[Hal Laning]], [[Richard Battin]], [[David Hoag]], [[Don Eyles]], [[Hugh Blair-Smith]]
- **Missions & Events:** [[Apollo 8]], [[Apollo 11]], [[Apollo 11 1201 and 1202 Alarms]]
