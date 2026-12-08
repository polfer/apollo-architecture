---
title: Lab 06 - Priority Job Scheduler
aliases:
  - Lab 06
tags:
  - apollo
  - agc
  - lab
  - executive
  - waitlist
  - scheduling
type: lab
chapter: null
section: 43 - Laboratory Exercises
systems:
  - AGC
status: explanatory-model
---

# Lab 06: Priority Job Scheduler

**Navigation:** [[Table of Contents]] | [[Laboratory Exercises Index]] | Prev: [[Lab 05 - Memory Banking and Superbank]] | Next: [[Lab 07 - Interrupt Handling and T6]]
**Related:** [[Executive Priority Job Scheduler]] | [[Waitlist Timer-Driven Tasks]] | [[Core Sets and Vector Accumulator Areas]] | [[Python AGC Models Guide]] | [[TypeScript AGC Architecture Guide]]
**Sources & Code:** [[REF-MOD-001]] | [[REF-MOD-002]] | [[REF-AGC-002]] | [agc_scheduler_model.py](../42%20-%20Modern%20Code%20Examples/python/agc_scheduler_model.py) | [executive_waitlist.ts](../42%20-%20Modern%20Code%20Examples/typescript/src/executive_waitlist.ts)

## Prerequisites

- Completion of [[Lab 05 - Memory Banking and Superbank]].
- Python 3.9+ and Node.js v24.

## Objectives

1. Distinguish short interrupt-context **Tasks** (`Waitlist`, `10 ms` delta-queue) from longer **Jobs** (`Executive`, priority-scheduled via `NOVAC`/`FINDVAC`).
2. Observe why `FINDVAC` allocates both a `Core Set` (`7` total) and a `VAC` area (`5` total), whereas `NOVAC` allocates only a `Core Set`.
3. Trace how a lower-priority job yields to a higher-priority job spawned by a `Waitlist` timer expiration.

## Instructions

1. Review [EXECUTIVE.agc](../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) (`NOVAC`, `FINDVAC`, `NO.CORES DEC 7`, `VAC1USE..VAC5USE`) and [WAITLIST.agc](../../reference/source/agc/virtualagc-Luminary099/WAITLIST.agc).
2. Run this Python demonstration using `AgcSchedulerModel` from [agc_scheduler_model.py](../42%20-%20Modern%20Code%20Examples/python/agc_scheduler_model.py):

```sh
python3 - <<'EOF'
import sys
sys.path.insert(0, "book/42 - Modern Code Examples/python")
from agc_scheduler_model import AgcSchedulerModel

sim = AgcSchedulerModel()
# Low-priority telemetry formatting job (needs VAC)
sim.submit_job("TELEM_FORMAT", priority=0o10000, needs_vac=True, work_ms=25.0)
# Schedule a Waitlist task 20 ms later that spawns a high-priority guidance job
sim.schedule_waitlist(
    "P63_TRIGGER",
    delay_ms=20,
    spawns_job=lambda: ("GUIDANCE_PASS", 0o26000, True, 12.0, True),
)

for step in range(6):
    sim.step_10ms()
    active = [(j.name, oct(j.priority), round(j.remaining_work_ms, 1)) for j in sim.core_sets if j]
    print(f"t={sim.time_ms:2d} ms | cores={sim.active_core_set_count()}/7 | vacs={sim.active_vac_count()}/5 | active={active}")
print("Completed order:", sim.completed_jobs)
EOF
```

3. Also run the TypeScript test suite to verify `AgcExecutiveWaitlist` delta-queue behavior:

```sh
tsc -p "book/42 - Modern Code Examples/typescript/tsconfig.json" && node --test "book/42 - Modern Code Examples/typescript/tests/apollo_architecture.test.ts"
```

## Expected Observations

- At `t = 10 ms`, `TELEM_FORMAT` runs for `10 ms` (leaving `15 ms` remaining) while `P63_TRIGGER` counts down in `Waitlist`.
- At `t = 20 ms`, `P63_TRIGGER` fires and submits `GUIDANCE_PASS` (`priority = 026000₈ > 010000₈`). `GUIDANCE_PASS` immediately preempts `TELEM_FORMAT` and finishes first (`Completed order: ['GUIDANCE_PASS', 'TELEM_FORMAT']`).
- Waitlist tasks store **relative delta ticks** (`-(T2 - T1) + 1` in `LST1` in real `WAITLIST.agc`), so only the head of the queue decrements on each `10 ms` `TIME3` tick.

## Explanation

In `Luminary099`, `Waitlist` executes under `T3RUPT` (hardware interrupt context) for brief, strictly time-bounded operations—typically spawning an `Executive` job via `NOVAC`/`FINDVAC` and exiting via `TC TASKOVER`. The `Executive` then arbitrates CPU time among up to `7` concurrent jobs, reserving the `5` scarce `VAC` work areas solely for Interpretive vector/double-precision jobs. Unlike modern dynamic RTOSes (`malloc`/`free` thread stacks), all AGC scheduler memory was statically pre-allocated at assembly time.

## Solution / Reference Verification

Confirm `Completed order: ['GUIDANCE_PASS', 'TELEM_FORMAT']` in Python and all `4` tests passing in `apollo_architecture.test.ts`. Cross-check `NO.CORES DEC 7` (line 167) and `VAC1USE..VAC5USE` (lines 139–147) in [EXECUTIVE.agc](../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc).
