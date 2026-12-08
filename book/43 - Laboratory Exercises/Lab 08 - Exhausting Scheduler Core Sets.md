---
title: Lab 08 - Exhausting Scheduler Core Sets
aliases:
  - Lab 08
tags:
  - apollo
  - agc
  - lab
  - bailout
  - alarms
  - executive
type: lab
chapter: null
section: 43 - Laboratory Exercises
systems:
  - AGC
status: explanatory-model
---

# Lab 08: Exhausting Scheduler Core Sets

**Navigation:** [[Table of Contents]] | [[Laboratory Exercises Index]] | Prev: [[Lab 07 - Interrupt Handling and T6]] | Next: [[Lab 09 - Restart Protection and PHASE Tables]]
**Related:** [[Alarm 1201 VAC vs Alarm 1202 Core Set Exhaustion]] | [[Software BAILOUT and Alarm Codes]] | [[Python AGC Models Guide]] | [[TypeScript AGC Architecture Guide]]
**Sources & Code:** [[REF-MOD-001]] | [[REF-MOD-002]] | [[REF-AGC-002]] | [agc_scheduler_model.py](../42%20-%20Modern%20Code%20Examples/python/agc_scheduler_model.py) | [executive_waitlist.ts](../42%20-%20Modern%20Code%20Examples/typescript/src/executive_waitlist.ts)

## Prerequisites

- Completion of [[Lab 06 - Priority Job Scheduler]].

## Objectives

1. Reproduce the exact structural distinction in `Luminary099` `EXECUTIVE.agc` between alarm `01201` (*No VAC Areas*) and alarm `01202` (*No Core Sets*).
2. Reproduce Waitlist overflow alarm `01203` (*Waitlist Overflow — Too Many Tasks*).
3. Observe how mixing `NOVAC` (no VAC required) and `FINDVAC` (VAC required) jobs determines which finite pool exhausts first.

## Instructions

1. Note carefully the exact octal codes in `Luminary099` ([EXECUTIVE.agc](../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) lines 151–152 and 212–213, and [WAITLIST.agc](../../reference/source/agc/virtualagc-Luminary099/WAITLIST.agc) line 99):
   - `OCT 1201` -> `NO VAC AREAS` (`FINDVAC2`, pool size = `5`)
   - `OCT 1202` -> `NO CORE SETS AVAILABLE` (`NEXTCORE`, pool size = `7`)
   - `OCT 1203` -> `WAITLIST OVERFLOW` (`9` tasks maximum)
2. Execute the following Python script to trigger all three alarms cleanly and inspect the resulting `AlarmEvent` logs:

```sh
python3 - <<'EOF'
import sys
sys.path.insert(0, "book/42 - Modern Code Examples/python")
from agc_scheduler_model import AgcSchedulerModel

# Case 1: Exhaust 5 VAC areas with FINDVAC jobs -> 01201
s1 = AgcSchedulerModel()
for i in range(6):
    s1.submit_job(f"INTERP_{i}", priority=0o15000, needs_vac=True, work_ms=20.0)
print("Case 1 alarm:", s1.alarms[0].alarm_code_octal, "|", s1.alarms[0].reason)

# Case 2: Exhaust 7 Core Sets using NOVAC jobs (no VACs consumed) -> 01202
s2 = AgcSchedulerModel()
for i in range(8):
    s2.submit_job(f"BASIC_{i}", priority=0o15000, needs_vac=False, work_ms=20.0)
print("Case 2 alarm:", s2.alarms[0].alarm_code_octal, "|", s2.alarms[0].reason)

# Case 3: Exhaust 9 Waitlist slots -> 01203
s3 = AgcSchedulerModel()
for i in range(10):
    s3.schedule_waitlist(f"TASK_{i}", delay_ms=20 + 10 * i)
print("Case 3 alarm:", s3.alarms[0].alarm_code_octal, "|", s3.alarms[0].reason)
EOF
```

## Expected Observations

- Case 1 triggers `01201` on the 6th `FINDVAC` job even though `2` Core Sets remain unused (`5 < 7`).
- Case 2 triggers `01202` on the 8th `NOVAC` job while `0` VAC areas are used.
- Case 3 triggers `01203` on the 10th `Waitlist` registration.

## Explanation

Because `Luminary099` `EXECUTIVE.agc` searches `VAC1USE..VAC5USE` *before* searching the `7` Core Sets when entered via `FINDVAC`, a workload dominated by Interpretive (`FINDVAC`) jobs fails first with `1201` (`NO VAC AREAS`). Conversely, when `NOVAC` jobs (such as radar/telemetry/control tasks that need no VAC) or mixed `FINDVAC` + `NOVAC` jobs occupy all `7` Core Sets before all `5` VACs are claimed, the next `NOVAC` or `FINDVAC` fails with `1202` (`NO CORE SETS`). Waitlist overflow (`1203`) occurs independently in `WAITLIST.agc` if more than `9` timed tasks are queued simultaneously.

> [!NOTE]
> **Historical Clarification:** Some popular summaries reverse `1201` and `1202` or claim `12` Core Sets. Always verify directly against `Luminary099` [EXECUTIVE.agc](../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) (`NO.CORES DEC 7`, `OCT 1201` at `FINDVAC2`, `OCT 1202` at `NEXTCORE`).

## Solution / Reference Verification

Both [test_agc_examples.py](../42%20-%20Modern%20Code%20Examples/python/tests/test_agc_examples.py) (`test_1201_and_1202_bailout_recovery`) and [apollo_architecture.test.ts](../42%20-%20Modern%20Code%20Examples/typescript/tests/apollo_architecture.test.ts) verify `01201`, `01202`, and `01203` exhaustion conditions.
