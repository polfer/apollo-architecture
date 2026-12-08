---
title: Lab 13 - Reproducing the 1201 and 1202 Alarms
aliases:
  - Lab 13
tags:
  - apollo
  - agc
  - lab
  - alarm-1201
  - alarm-1202
  - apollo-11
type: lab
chapter: null
section: 43 - Laboratory Exercises
systems:
  - AGC
  - DSKY
  - PGNCS
  - Apollo-LM
status: explanatory-model
---

# Lab 13: Reproducing the 1201 and 1202 Alarms

**Navigation:** [[Table of Contents]] | [[Laboratory Exercises Index]] | Prev: [[Lab 12 - Exploring Powered Descent Guidance]] | Next: [[Lab 14 - Comparing AGC and AGS Architectures]]
**Related:** [[Chapter 15 - The Apollo 11 Computer Alarms]] | [[Rendezvous Radar CDU 800 Hz Cycle Stealing]] | [[BAILOUT Restart Preserved and Dropped Work]] | [[Python AGC Models Guide]]
**Sources & Code:** [[REF-MOD-001]] | [[REF-MOD-004]] | [[REF-AGC-002]] | [[REF-NASA-001]] | [agc_scheduler_model.py](../42%20-%20Modern%20Code%20Examples/python/agc_scheduler_model.py) | [ALARM_AND_ABORT.agc](../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc)

## Prerequisites

- Completion of [[Lab 08 - Exhausting Scheduler Core Sets]], [[Lab 09 - Restart Protection and PHASE Tables]], and [[Lab 11 - Building and Running Apollo 11 Software]].

## Objectives

1. Reproduce the mechanism behind the Apollo 11 `1202` (and `1201`) program alarms: `800 Hz` Rendezvous Radar `CDU` counter-increment cycle stealing (~15% CPU theft) combined with cyclic `Executive` job arrivals exceeding `7` Core Sets or `5` VAC areas.
2. Observe `BAILOUT` shedding transient radar/background work while restarting `SERVICER` and `DAP` guidance jobs.
3. *(Optional Docker/Virtual AGC path)*: Understand how `yaAGC` + `Luminary099` reproduces the authentic alarm when Rendezvous Radar mode switches induce `CDU` slewing during `P63`/`P64`.

## Instructions

1. **Part A — Locally Executed Python Educational Simulation (`explanatory-model`):**
   Run the following Python script comparing nominal (`0%` radar cycle stealing) vs. Apollo 11 `SLEW` (`15%` cycle stealing at `800 Hz` `PINC`/`MINC` pulses) execution using [agc_scheduler_model.py](../42%20-%20Modern%20Code%20Examples/python/agc_scheduler_model.py):

```sh
python3 - <<'EOF'
import sys
sys.path.insert(0, "book/42 - Modern Code Examples/python")
from agc_scheduler_model import AgcSchedulerModel

def run_descent_profile(steal_frac: float) -> AgcSchedulerModel:
    sim = AgcSchedulerModel()
    sim.register_restartable_job("DAP_MONITOR", priority=0o30000, needs_vac=False, work_ms=4.0)
    sim.register_restartable_job("SERVICER_P63", priority=0o26000, needs_vac=True, work_ms=14.0)
    sim.submit_job("DAP_MONITOR", priority=0o30000, needs_vac=False, work_ms=4.0, restartable=True)
    sim.submit_job("SERVICER_P63", priority=0o26000, needs_vac=True, work_ms=14.0, restartable=True)

    for tick in range(30):
        if tick % 2 == 0:
            sim.schedule_waitlist(
                f"RR_READ_{tick}", delay_ms=10,
                spawns_job=lambda t=tick: (f"RR_JOB_{t}", 0o12000, False, 17.5, False),
            )
        sim.step_10ms(radar_cycle_steal_fraction=steal_frac)
    return sim

nom = run_descent_profile(0.0)
ovl = run_descent_profile(0.15)
print(f"Nominal (0% steal): alarms={len(nom.alarms)}, completed={len(nom.completed_jobs)}")
print(f"Apollo 11 (15% steal): alarms={[a.alarm_code_octal for a in ovl.alarms]}, restarts={ovl.restart_count}")
for a in ovl.alarms[:2]:
    print("  Alarm event:", a)
EOF
```

2. **Part B — Authentic `Luminary099` Source & Virtual AGC Verification (`verified` / Docker):**
   - Inspect `ALARM`, `BAILOUT`, `WHIMPER`, and `GOPOODOO` in [ALARM_AND_ABORT.agc](../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc), plus `NO.CORES DEC 7` / `OCT 1201` / `OCT 1202` in [EXECUTIVE.agc](../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc).
   - To run `Luminary099` inside the isolated Virtual AGC Docker container (`verify_virtualagc.sh`):
     ```sh
     bash tools/docker/verify_virtualagc.sh
     ```
     *(Interactive `yaDSKY` + `lm_simulator` radar-slew `1202` fault injection is documented in [[Debugging Breakpoints Scheduler Traces and 1202 Reproduction]] and requires GUI/peripheral socket simulation outside headless CLI smoke runs.)*

## Expected Observations

- At `0%` radar cycle stealing, the `Executive` finishes radar jobs faster than they arrive (`alarms=0`).
- At `15%` CPU theft (`~1.5 ms` lost every `10 ms` tick to `800 Hz` `PINC`/`MINC` `MCT` counter increments), the lower-priority `RR_JOB_*` backlog crosses `7` Core Sets, triggering `01202` `BAILOUT` restarts (`restarts >= 1`) that flush `RR_JOB_*` while immediately restoring `DAP_MONITOR` and `SERVICER_P63`.

## Explanation

During Apollo 11's lunar descent, the Rendezvous Radar (`RR`) was left in `SLEW` rather than `LGC`, and an uncompensated 400 Hz phase mismatch between the radar's 800 Hz `CDU` reference and the spacecraft bus caused spurious `CDU` error pulses to steal ~`13%`–`15%` of AGC Memory Cycle Time (`MCT`) via hardware counter increments (`PINC`/`MINC`). Because `Luminary099` was already running near ~`85%` peak CPU utilization during `P63`/`P64`, losing `15%` pushed utilization to ~`100%`, preventing lower-priority radar-servicing tasks from draining before new ones arrived. `BAILOUT` acted as a built-in load-shedding circuit breaker, explaining why Jack Garman and Steve Bales could safely call **"GO"** so long as the alarms remained intermittent rather than continuous.

## Solution / Reference Verification

Confirm `test_1201_and_1202_bailout_recovery` passes in [test_agc_examples.py](../42%20-%20Modern%20Code%20Examples/python/tests/test_agc_examples.py) and cross-check the Apollo 11 Mission Report (`MSC-00171`, [[REF-NASA-001]]) alongside [EXECUTIVE.agc](../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc).
