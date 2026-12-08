---
title: Overload Degradation and Checkpoint Recovery
aliases:
  - Graceful Degradation
  - Checkpoint Recovery
  - Overload Management
tags:
  - apollo
  - agc
  - fault-tolerance
  - overload
  - degradation
type: technical-note
chapter: 10
section: 10 - Fault Tolerance
systems:
  - AGC
  - PGNCS
  - Apollo-CM
  - Apollo-LM
status: verified
order: 5
prev: "[[Restart Groups and PHASE Tables]]"
next: "[[Chapter 11 - Human Computer Interface]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-NASA-001
  - REF-OS-002
---

# Overload Degradation and Checkpoint Recovery

**Navigation:** [[Table of Contents]] | [[Chapter 10 - Fault Tolerance]] | Prev: [[Restart Groups and PHASE Tables]] | Next: [[Chapter 11 - Human Computer Interface]]
**Related:** [[Chapter 15 - The Apollo 11 Computer Alarms]] | [[Core Sets and Vector Accumulator Areas]] | [[Restart Groups and PHASE Tables]] | [[Fault Containment Graceful Degradation and Redundancy]]
**Sources & Docs:** [[REF-OS-002]] | [[REF-NASA-001]] | [FRESH_START_AND_RESTART.agc](../../reference/source/agc/Luminary099/FRESH_START_AND_RESTART.agc) | [SERVICER.agc](../../reference/source/agc/Luminary099/SERVICER.agc)

---

## Automatic Load-Shedding Without a Load-Shedder

Modern distributed systems shed overload explicitly—dropping low-priority RPCs at an ingress proxy, rejecting requests with HTTP `503`, or applying token-bucket rate limits. The Block II AGC had **no dedicated load-shedding daemon**, yet during Apollo 11's Powered Descent it automatically shed non-essential background work five times while flying the Lunar Module smoothly toward Tranquility Base ([[REF-NASA-001]], [[REF-OS-002]]).

How did an inadvertent pool overflow turn into **graceful degradation**? Because `BAILOUT` + `GOPROG2` + `PHASE` tables formed an **implicit garbage-collector and priority filter**:

1. **What Is Shed (`STARTSB2`):** Every uncheckpointed Executive job (such as stale `PINBALL` display monitors, old `R10`/`R11` display refresh tasks queued during an overload spike, or diagnostic checks) vanishes instantaneously when `STARTSB2` resets `PRIORITY..PRIORITY+84D` to `-0`, `VAC1USE..VAC5USE` to free, and `LST1`/`LST2` to `ENDTASK`. Any `4` or `5` accumulated duplicate `NOVAC`/`FINDVAC` requests in the queue are erased in `< 5 ms`.
2. **What Is Preserved (`PHASE1`–`PHASE6` + Hardware/Flag State):** Only mission-critical state committed to permanent erasables (`RN`, `VN`, `PIPTIME`, `MASS`, `DAPBOOLS`, `RCSFLAGS`, `MODREG`, `CHAN12`, `DSALMOUT` engine on/off) and active `PHASE` groups (`SERVICER`, `READACCS`, active burn guidance, `DAPIDLER` -> `PAXIS` re-sync) survive.
3. **Immediate Re-Entry (`T5RUPT` and `READACCS`):** Even during the ~`15–20 ms` software restart window, `STARTSB1` (`FRESH_START_AND_RESTART.agc`, lines 424–426) resets `T5ADR` to `DAPIDLER`, which immediately re-initializes the Digital Autopilot on the next `100 ms` `T5RUPT` tick without losing attitude control!

## What Actually Gets Lost—and Why Repeated Restarts Stay Bounded

Checkpoint recovery was not magic; engineers carefully engineered around its subtle edge cases (`FRESH_START_AND_RESTART.agc`, lines 311–321):

- **Re-initialization Flags (`DIDFLAG`, `RODFLAG`, `P21FLAG`):** Immediately after `GOPROG3` verifies the `PHASE` tables, it explicitly clears `DIDFLAG` (forcing `R10` Landing Radar / analog display tasks to re-initialize cleanly), `RODFLAG` (forcing `P66` Rate-of-Descent semiautomatic throttle logic to re-latch cleanly), and `P21FLAG`.
- **Single-Pass vs. Multi-Pass Loss:** Any partial calculation inside a job's `MPAC` or `VAC` pushdown stack *since its last `PHASCHNG`* is discarded and recomputed from the last committed `EBANK` state vectors (`RN`, `VN`). For `SERVICER`, which updates `RN`/`VN` atomically at the end of each 2-second cycle, losing one mid-cycle pass simply means `REDO5.5` re-runs `SERVICER` using the latest `PIPA` velocity increment (`DELV`)—and as long as the overload rate doesn't exceed `100%` of CPU, `SERVICER` completes cleanly before the next `2.00 s` `READACCS` tick!
- **Display Glitching (`NVSAVE` / `INITDSP`):** `G.1` restarts re-invoke `INITDSP` to restore the crew's active display noun/verb, though brief `DSKY` blanking (`~1–2 s`) or `PROG` lamp illumination (`FAILREG` preserved across `ENEMA`) alerts the astronauts and Mission Control that a restart occurred.

> [!WARNING]
> **Where Checkpoint Recovery Fails (And Why Ground Flight Rules Still Mattered):**
> `BAILOUT` + `PHASE` recovery only buys survival when **the sustained workload fits inside available CPU + memory once transient backlog is cleared**. If a permanent hardware short or an unhandled infinite loop triggers `BAILOUT` every 100 ms, the AGC enters a restart storm (`REDOCTR` climbing continuously, `CHAN33` bit 14 lighting `RESTART` for repeated alarms), starving `SERVICER` and `DAP` of steady convergence time. That is precisely why on Apollo 11, [[Steve Bales]] and [[Jack Garman]] in Mission Control tracked `REDOCTR` and the alarm codes (`1202`/`1201`) in real time: a sporadic restart under transient load was safe (`GO`), whereas a continuous restart loop would have required an abort (`P70`/`P71` or handover to [[Chapter 17 - The Abort Guidance System|AGS]]) ([[REF-NASA-001]]).

---
**Navigation:** [[Table of Contents]] | [[Chapter 10 - Fault Tolerance]] | Prev: [[Restart Groups and PHASE Tables]] | Next: [[Chapter 11 - Human Computer Interface]]
