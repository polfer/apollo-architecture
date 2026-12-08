---
title: Core Set
aliases:
  - Executive Core Set
  - Job Core Set
tags:
  - apollo
  - agc
  - glossary
  - executive
  - operating-system
type: glossary
chapter: null
section: 35 - Glossary
systems:
  - AGC
status: verified
---

# Core Set

**Navigation:** [[Apollo Computing Glossary]] | [[Software Map of Content]] | [[Bibliography Index]]

A **Core Set** is a static `12`-word job-control block spanning unswitched erasable memory (`Banks E0`–`E1`, `96` words total across `8` slots in [ERASABLE_ASSIGNMENTS.agc](../../reference/source/agc/Luminary099/ERASABLE_ASSIGNMENTS.agc) lines 376–383) used by the [[Executive]] scheduler ([EXECUTIVE.agc](../../reference/source/agc/Luminary099/EXECUTIVE.agc)) to store the execution context of an active or ready job ([[REF-AGC-002]], [[REF-DOC-008]]).

- **Capacity**: `Luminary099` and `Comanche055` allocate `7` queued Core Sets (`NO.CORES DEC 7`, `EXECUTIVE.agc:162`) plus the active execution slot `0` (`MPAC`–`MPAC+6`, `MODE`, `LOC`, `BANKSET`, `PUSHLOC`, `PRIORITY`) = `8` concurrent Executive job slots total ([[REF-AGC-002]]).
- **Fields (`12` words = `7 + 1 + 1 + 1 + 1 + 1`)**: `MPAC` (`+0..+6`, `7` words for double/triple-precision or vector accumulator), `MODE` (`1` word: `+1` TP, `+0` DP, `-1` vector), `LOC` (`1` word: resumption address), `BANKSET` (`1` word: `BBANK`/`SUPERBNK` context), `PUSHLOC` (`1` word: Interpreter stack pointer, negated on `OVFIND`), and `PRIORITY` (`1` word: bits `15–10` priority, bits `9–1` attached [[VAC Area]] base address, negative if asleep via `JOBSLEEP`, `-0` if free) ([[REF-AGC-002]]).
- **Exhaustion (`01202`)**: When `NOVAC` or `FINDVAC` finds no free Core Set (`PRIORITY == -0`), the Executive invokes `BAILOUT1` with octal alarm **`01202`** (`EXECUTIVE OVERFLOW - NO CORE SETS`)—the alarm reported four times during [[Apollo 11 1201 and 1202 Alarms|Apollo 11 powered descent]] ([[REF-AGC-002]], [[REF-NASA-001]]).

## Related

- [[Executive]] | [[VAC Area]] | [[Apollo 11 1201 and 1202 Alarms]] | [[BAILOUT and Alarm Codes]]
