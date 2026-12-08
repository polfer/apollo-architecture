---
title: Executive
aliases:
  - AGC Executive
  - EXEC
  - Executive Scheduler
tags:
  - apollo
  - agc
  - operating-system
  - executive
  - scheduling
type: software-component
chapter: null
section: 33 - Software Components
systems:
  - AGC
  - PGNCS
status: verified
---

# Executive

**Navigation:** [[Software Map of Content]] | [[People Map of Content]] | [[Bibliography Index]]

## Purpose & Architecture

Designed by [[Hal Laning]], the **Executive** ([EXECUTIVE.agc](../../reference/source/agc/Luminary099/EXECUTIVE.agc)) is the AGC's priority-ordered, cooperative multitasking job scheduler. Unlike [[Waitlist]] interrupt tasks (which execute briefly in interrupt context and must terminate quickly), **Executive Jobs** perform multi-millisecond or multi-second calculations—guidance updates, Kalman filtering, Lambert targeting, and DSKY displays—with interrupts enabled ([[REF-AGC-002]], [[REF-DOC-008]], [[REF-NASA-002]]).

## Static Resource Pools (`Luminary099` & `Comanche055`)

Every resource is statically allocated in erasable core memory (zero dynamic heap allocation):
- **[[Core Set|Core Sets]] (`NO.CORES DEC 7` queued + active slot `0` = `8` total slots)**: Each `12`-word Core Set holds `MPAC` (`+0..+6`, `7` words), `MODE` (`1` word), `LOC` (`1` word), `BANKSET` (`1` word), `PUSHLOC` (`1` word), and `PRIORITY` (`1` word) (`Luminary099/ERASABLE_ASSIGNMENTS.agc:376-383`). Exhausting Core Sets calls `BAILOUT1` with alarm **`01202`** (`EXECUTIVE.agc` line 208) ([[REF-AGC-002]]).
- **[[VAC Area|VAC Areas]] (`5` areas: `VAC1USE`–`VAC5USE`)**: `44`-word work areas required by jobs that invoke the [[AGC Mathematical Interpreter]] (`FINDVAC`). Basic (non-interpretive) jobs use **`NOVAC`** and consume only a Core Set. Exhausting VAC Areas calls `BAILOUT1` with alarm **`01201`** (`EXECUTIVE.agc` line 147) ([[REF-AGC-002]]).

## Key Primitives

- **`NOVAC` / `FINDVAC` / `SPVAC`**: Enqueue a new basic or interpretive job at a given priority (`bits 15–10`). If its priority exceeds the currently running job, `NEWJOB` (`0067₈`) is updated to signal a context switch.
- **`CHANG1` / `CHANG2`**: Cooperative preemption checkpoints. Jobs periodically check `CCS NEWJOB` (`0067₈`—also monitored every `0.64 s` by the hardware `Night Watchman`!). If `NEWJOB != 0`, `CHANG1` (basic) or `CHANG2` (interpretive) swaps Core Set `0` with the higher-priority job (`CHANJOB`) ([[REF-AGC-002]], [[REF-AGC-003]]).
- **`JOBSLEEP` / `JOBWAKE`**: Voluntarily suspend a job (`PRIORITY` negated) awaiting an I/O or display event, and awaken it later (`[[REF-AGC-002]]`).
- **`ENDOFJOB`**: Deallocates the current Core Set (and VAC Area if attached) and scans `PRIORITY` slots (`EJSCAN`) for the highest-priority ready job; if none remain, enters the `DUMMYJOB` idle loop (`COMP ACTY` light off).

```mermaid
flowchart TD
    R["NOVAC or FINDVAC Request"] --> V{"Interpretive VAC Needed?"}
    V -- Yes --> VA{"VAC1-5 Free?"}
    VA -- No --> B1["BAILOUT 01201"]
    VA -- Yes --> CS
    V -- No --> CS{"Core Set 1-7 Free?"}
    CS -- No --> B2["BAILOUT 01202"]
    CS -- Yes --> PR{"Priority > Active?"}
    PR -- Yes --> NJ["Set NEWJOB"]
    PR -- No --> Q["Wait in Core Set Pool"]
    NJ --> SW["CCS NEWJOB -> CHANJOB Swap"]
```

## Key Connections

- **OS & Fault Tolerance:** [[Waitlist]], [[AGC Mathematical Interpreter]], [[BAILOUT and Alarm Codes]], [[Restart Protection and PHASE Tables]]
- **Glossary & Events:** [[Core Set]], [[VAC Area]], [[Apollo 11 1201 and 1202 Alarms]]
- **People:** [[Hal Laning]], [[Margaret Hamilton]], [[Jack Garman]], [[Steve Bales]]
