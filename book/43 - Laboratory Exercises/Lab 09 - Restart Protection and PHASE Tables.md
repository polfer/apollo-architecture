---
title: Lab 09 - Restart Protection and PHASE Tables
aliases:
  - Lab 09
tags:
  - apollo
  - agc
  - lab
  - restart
  - phase-tables
  - fault-tolerance
type: lab
chapter: null
section: 43 - Laboratory Exercises
systems:
  - AGC
status: explanatory-model
---

# Lab 09: Restart Protection and PHASE Tables

**Navigation:** [[Table of Contents]] | [[Laboratory Exercises Index]] | Prev: [[Lab 08 - Exhausting Scheduler Core Sets]] | Next: [[Lab 10 - Simulated DSKY Workflows]]
**Related:** [[Restart Groups and PHASE Tables]] | [[Restart Protection - Overview]] | [[Overload Degradation and Checkpoint Recovery]] | [[TypeScript AGC Architecture Guide]]
**Sources & Code:** [[REF-MOD-002]] | [[REF-AGC-002]] | [executive_waitlist.ts](../42%20-%20Modern%20Code%20Examples/typescript/src/executive_waitlist.ts) | [RESTART_TABLES.agc](../../reference/source/agc/virtualagc-Luminary099/RESTART_TABLES.agc)

## Prerequisites

- Completion of [[Lab 08 - Exhausting Scheduler Core Sets]].
- Node.js v24 and `tsc` 7.0.2.

## Objectives

1. Register critical mission phases in Restart Groups (`1`–`6`) via `PHASCHNG` checkpoints.
2. Observe how a `BAILOUT` software restart clears all transient (`restartGroup === null`) jobs while reconstructing checkpointed guidance jobs from `PHASE` tables.
3. Compare Apollo's static checkpoint-table restart architecture with modern supervisor trees and database transaction rollbacks.

## Instructions

1. Inspect `phasChng()` and `bailoutRestart()` in [executive_waitlist.ts](../42%20-%20Modern%20Code%20Examples/typescript/src/executive_waitlist.ts), and read the header of [RESTART_TABLES.agc](../../reference/source/agc/virtualagc-Luminary099/RESTART_TABLES.agc) explaining `PRDTTAB` and `CADRTAB` entries (`5.7SPOT`, `1.3SPOT`, `2.5SPOT`).
2. Run this Node v24 TypeScript one-liner from the repository root to observe selective job survival across a `01202` `BAILOUT`:

```sh
node --input-type=module -e '
import { AgcExecutiveWaitlist } from "./book/42 - Modern Code Examples/typescript/src/executive_waitlist.ts";

const exec = new AgcExecutiveWaitlist();
exec.phasChng({ group: 4, phaseSpot: "4.2SPOT", jobName: "SERVICER_P63", priority: 0o26000, needsVac: true, workMs: 30 });
exec.phasChng({ group: 2, phaseSpot: "2.5SPOT", jobName: "DAP_ATTITUDE", priority: 0o30000, needsVac: false, workMs: 10 });

exec.findvac("SERVICER_P63", 0o26000, 30, 4);
exec.novac("DAP_ATTITUDE", 0o30000, 10, 2);

// Flood remaining 5 Core Sets with uncheckpointed transient jobs -> 6th triggers 01202
for (let i = 0; i < 6; i++) {
  exec.novac(`TRANSIENT_RADAR_${i}`, 0o12000, 25, null);
}

console.log("Restart events:", JSON.stringify(exec.restartHistory, null, 2));
console.log("Active jobs after BAILOUT:", exec.getActiveJobs().map(j => `${j.name} (prio=${j.priority.toString(8)})`));
'
```

## Expected Observations

- On the 6th transient job (`8`th total > `7` Core Sets), `01202` triggers `bailoutRestart()`.
- `restartedJobs` contains `["DAP_ATTITUDE", "SERVICER_P63"]` (ordered by descending priority), while `droppedJobs` lists `TRANSIENT_RADAR_0` through `TRANSIENT_RADAR_4`.
- Active Core Sets drop from `7/7` (wedged) down to `2/7`, immediately restoring CPU headroom for flight control and powered-descent guidance.

## Explanation

In `Luminary099`, `PHASE` tables partition critical flight software into `6` independent restart groups (`-PHASE1`..`-PHASE6` in erasable memory, indexed against fixed-memory `RESTART_TABLES.agc`). Each `TC PHASCHNG` atomically updates a group's phase number and checkpoint state. When `BAILOUT` or a hardware `GOJAM` restart fires, `GOPROG` wipes transient Executive Core Sets and Waitlist entries, reads the surviving `PHASE` variables, and re-schedules only the active checkpointed phases—a 1960s precursor to Erlang/OTP supervisor trees and idempotent state-machine recovery.

## Solution / Reference Verification

Verify `apollo_architecture.test.ts` passes (`tsc -p` + `node --test`) and compare the `PHASE` table rules against [RESTART_TABLES.agc](../../reference/source/agc/virtualagc-Luminary099/RESTART_TABLES.agc) lines 35–87.
