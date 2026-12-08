---
title: TypeScript AGC Architecture Guide
aliases:
  - TypeScript AGC Models
  - TypeScript Architecture Guide
tags:
  - apollo
  - agc
  - typescript
  - code-example
  - interpreter
  - dsky
type: code-example
chapter: null
section: 42 - Modern Code Examples
systems:
  - AGC
  - DSKY
  - PGNCS
status: explanatory-model
---

# TypeScript AGC Architecture Guide

**Navigation:** [[Modern Code Examples Index]] | [[Laboratory Exercises Index]] | [[Table of Contents]]
**Sibling Guides:** [[Python AGC Models Guide]] | [[C Block II CPU Model Guide]]
**References:** [[REF-MOD-002]] | [[REF-AGC-002]] | [[REF-AGC-007]]

> [!WARNING]
> **Educational Model (`explanatory-model`):** These TypeScript modules model the high-level software architecture of `Luminary099` (`EXECUTIVE.agc`, `WAITLIST.agc`, `RESTARTS_ROUTINE.agc`, `INTERPRETER.agc`, and `PINBALL_GAME__BUTTONS_AND_LIGHTS.agc`) using strict erasable TypeScript compatible with Node v24 native `.ts` execution (`erasableSyntaxOnly: true`).

## Constraints for Zero-Build Node v24 Execution

Both [package.json](typescript/package.json) (`{"type": "module"}`) and [tsconfig.json](typescript/tsconfig.json) (`strict: true`, `noEmit: true`, `erasableSyntaxOnly: true`, `module: "NodeNext"`) enforce clean type-stripping compatibility:
- No `enum`, `namespace`, or constructor parameter properties are used anywhere in the codebase.
- All relative imports use explicit `.ts` extensions (`allowImportingTsExtensions: true`), allowing `node --test` to run directly without a separate `dist/` transpile step.

## Module Inventory & Fidelity Boundaries

### 1. [executive_waitlist.ts](typescript/src/executive_waitlist.ts) — Executive, Waitlist, & `PHASE` Restart Groups
- **Implemented:** `AgcExecutiveWaitlist` models `7` Core Sets, `5` VAC areas, `9` Waitlist slots (`10 ms` tick delta-time queue), `novac` / `findvac` / `endOfJob` allocation, `phasChng` restart-group registration (`1`..`6`), and `bailoutRestart` recovery on `01201`, `01202`, or `01203`.
- **Differences from Flight Software:** Uses JavaScript arrays and `Map<number, PhaseCheckpoint>` rather than `Luminary099` fixed erasable tables (`LOC`, `BANKSET`, `MPAC`, `PUSHLOC`, `LST1`, `LST2`, `-PHASE1`..`-PHASE6`).
- **Used in Labs:** [[Lab 06 - Priority Job Scheduler]], [[Lab 08 - Exhausting Scheduler Core Sets]], [[Lab 09 - Restart Protection and PHASE Tables]].

### 2. [interpreter_vm.ts](typescript/src/interpreter_vm.ts) — Mathematical Interpreter VM
- **Implemented:** `AgcInterpreterVM` models native-to-interpretive (`TC INTPRET` -> `EXIT`) mode transitions, a central `MPAC` accumulator holding scalars or 3D vectors, an explicit pushdown stack (`PUSH`, `PDDL`), and matrix/vector operations (`VLOAD`, `VAD`, `VSUB`, `DOT`, `CROSS`, `MXV`, `UNIT`, `STORE`, `STOVL`).
- **Differences from Flight Software:** Stores IEEE-754 numbers and tuples rather than packed pairs of 7-bit interpretive opcodes in 15-bit core rope words or 28-bit double-precision VAC stacks (`FIXLOC` / `PUSHLOC`).

### 3. [dsky_controller.ts](typescript/src/dsky_controller.ts) — DSKY HCI State Machine
- **Implemented:** `DskyController` models keystroke entry (`VERB`, `NOUN`, digits `0`–`9`, `ENTR`, `CLR`, `PRO`, `KEY REL`, `RSET`), program transitions (`V37E`), live display monitoring (`V16N68`), alarm readout (`V05N09`), and status lamps (`compActy`, `oprErr`, `keyRel`, `progAlarm`, `restart`, `vnFlash`).
- **Differences from Flight Software:** `PINBALL_GAME__BUTTONS_AND_LIGHTS.agc` drives 7-segment electroluminescent relay matrices via Channel `10` (`DSPTAB`), polls keyboard interrupts (`KEYRUPT`), and arbitrates display ownership through `NVSUB`/`PRIODSPR`.
- **Used in Labs:** [[Lab 10 - Simulated DSKY Workflows]].

## Running Typecheck & Tests

```sh
tsc -p "book/42 - Modern Code Examples/typescript/tsconfig.json"
node --test "book/42 - Modern Code Examples/typescript/tests/apollo_architecture.test.ts"
```

See [apollo_architecture.test.ts](typescript/tests/apollo_architecture.test.ts) for test coverage.
