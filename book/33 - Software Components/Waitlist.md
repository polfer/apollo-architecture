---
title: Waitlist
aliases:
  - AGC Waitlist
  - Timed Task Scheduler
tags:
  - apollo
  - agc
  - operating-system
  - waitlist
  - interrupts
type: software-component
chapter: null
section: 33 - Software Components
systems:
  - AGC
  - PGNCS
status: verified
---

# Waitlist

**Navigation:** [[Software Map of Content]] | [[People Map of Content]] | [[Bibliography Index]]

## Purpose & Timing Mechanism

Designed by [[Hal Laning]] and implemented in [WAITLIST.agc](../../reference/source/agc/Luminary099/WAITLIST.agc), **Waitlist** provides deterministic `10 ms` (`1 centisecond`) timed task scheduling driven by the hardware **`TIME3` (`0026₈`)** counter and its overflow interrupt **`T3RUPT`** ([[REF-AGC-002]], [[REF-DOC-001]]).

- **Delta-Queue Design**: Waitlist maintains a fixed-size sorted delta-time list (`LST1` delta ticks in centiseconds, `LST2` `2CADR` task addresses, capacity `~9` entries in `Luminary099`). Only the head entry's delay is loaded into `TIME3` (as two's/one's complement negative centiseconds `POSMAX - delta`), so `T3RUPT` fires exactly when the next task matures ([[REF-AGC-002]]).
- **Interrupt Execution Constraint**: Waitlist tasks execute inside `T3RUPT` (interrupts inhibited unless explicitly released). Tasks must therefore be very short (`<= ~4 ms`)—typically sampling sensors, pulsing discretes, or scheduling a longer [[Executive]] job via `NOVAC`/`FINDVAC` before exiting via **`TASKOVER`** ([[REF-AGC-002]], [[REF-DOC-008]]).

## API & Alarm Conditions

- **`WAITLIST`**: Called with delay `Δt` (`1`–`12000` cs, i.e., up to `2 minutes`) in `A` and `2CADR` following the call. Inserting a task adjusts downstream deltas in `LST1`.
- **`LONGCALL` / `VARDELAY` / `FIXDELAY`**: Higher-level Waitlist wrappers supporting delays longer than `2` minutes (`LONGCYCL`) or fixed periodic tasks (such as `PREREAD`/`SERVICER` every `2.00 s`) ([[REF-AGC-002]]).
- **Failure Modes**:
  - **`01203` (`WAITLIST OVERFLOW - TOO MANY TASKS`)**: Triggered via `BAILOUT` when `LST1`/`LST2` is full.
  - **`01204` (`ZERO OR NEGATIVE DELTA-TIME`)**: Triggered via `POODOO` if a caller passes `Δt <= 0` ([[REF-AGC-002]]).

## Key Connections

- **OS & Fault Tolerance:** [[Executive]], [[Restart Protection and PHASE Tables]], [[BAILOUT and Alarm Codes]]
- **People & Hardware:** [[Hal Laning]], [[AGC Central Registers]]
