---
title: Lab 10 - Simulated DSKY Workflows
aliases:
  - Lab 10
tags:
  - apollo
  - agc
  - dsky
  - lab
  - hci
type: lab
chapter: null
section: 43 - Laboratory Exercises
systems:
  - AGC
  - DSKY
status: explanatory-model
---

# Lab 10: Simulated DSKY Workflows

**Navigation:** [[Table of Contents]] | [[Laboratory Exercises Index]] | Prev: [[Lab 09 - Restart Protection and PHASE Tables]] | Next: [[Lab 11 - Building and Running Apollo 11 Software]]
**Related:** [[Verbs Nouns Programs and Status Lamps]] | [[PINBALL GAME BUTTONS AND LIGHTS Internals]] | [[Astronaut DSKY Workflows and Human Factors]] | [[TypeScript AGC Architecture Guide]]
**Sources & Code:** [[REF-MOD-002]] | [[REF-AGC-002]] | [dsky_controller.ts](../42%20-%20Modern%20Code%20Examples/typescript/src/dsky_controller.ts) | [PINBALL_GAME__BUTTONS_AND_LIGHTS.agc](../../reference/source/agc/virtualagc-Luminary099/PINBALL_GAME__BUTTONS_AND_LIGHTS.agc)

## Prerequisites

- Completion of [[Lab 09 - Restart Protection and PHASE Tables]].
- Node.js v24 and `tsc` 7.0.2.

## Objectives

1. Execute authentic Apollo DSKY keystroke sequences (`V37E 63E`, `V16N68E`, `RSET`, `PRO`) against `DskyController`.
2. Observe how `OPR ERR` protects against malformed input and how `KEY REL` / `V/N FLASH` arbitrate shared display ownership between astronaut commands and flight software requests (such as `V05N09` alarm readouts).

## Instructions

1. Inspect [dsky_controller.ts](../42%20-%20Modern%20Code%20Examples/typescript/src/dsky_controller.ts) and compare the Verb/Noun flow with [PINBALL_GAME__BUTTONS_AND_LIGHTS.agc](../../reference/source/agc/virtualagc-Luminary099/PINBALL_GAME__BUTTONS_AND_LIGHTS.agc).
2. Run this Node v24 simulation of Buzz Aldrin's Apollo 11 PDI DSKY sequence (`V37E 63E` -> `V16N68E` -> `1202` `V05N09` -> `RSET` -> `PRO`):

```sh
node --input-type=module -e '
import { DskyController } from "./book/42 - Modern Code Examples/typescript/src/dsky_controller.ts";

const dsky = new DskyController();
const seq = (keys) => keys.forEach(k => dsky.pressKey(k));

seq(["VERB", "3", "7", "ENTR", "6", "3", "ENTR"]);
console.log("After V37E 63E:", dsky.getDisplay());

seq(["VERB", "1", "6", "NOUN", "6", "8", "ENTR"]);
console.log("After V16N68E:", dsky.getDisplay());

dsky.raiseProgramAlarm("01202", true);
dsky.requestOperatorDisplayControl("05", "09", () => console.log("Crew confirmed PRO -> returning to P63 display"));
console.log("During 1202 V05N09:", dsky.getDisplay());

seq(["RSET", "PRO"]);
console.log("After RSET + PRO:", dsky.getDisplay());
'
```

## Expected Observations

- `V37E` sets `vnFlash: true`, prompting for a 2-digit Program; `63E` switches `program: "63"` and illuminates `compActy: true`.
- `V16N68E` populates `R1..R3` with slant range, altitude rate, and velocity telemetry.
- When `01202` occurs, `progAlarm` and `restart` lamps illuminate and `V05N09` flashes `R1 = "01202"` with `keyRel: true` until the crew clears alarms (`RSET`) and acknowledges (`PRO`).

## Explanation

The DSKY acted as a multiplexed, time-shared command-line terminal over a 3-register numeric display. Because both background navigation displays (`V16N68`) and asynchronous guidance/alarm prompts (`V05N09`, `V50N25`) competed for those same registers, `PINBALL` introduced explicit display locking (`KEY REL`), flashing attention signals (`V/N FLASH`), and safe acknowledgment (`PRO`)—preventing silent modal overrides during high-workload flight phases.

## Solution / Reference Verification

Run `tsc -p "book/42 - Modern Code Examples/typescript/tsconfig.json" && node --test "book/42 - Modern Code Examples/typescript/tests/apollo_architecture.test.ts"` and confirm `DSKY Controller Workflows` passes.
