---
title: Modern Code Examples Index
aliases:
  - Code Examples Index
  - Modern Apollo Code
tags:
  - apollo
  - agc
  - code-example
  - index
type: code-example
chapter: null
section: 42 - Modern Code Examples
systems:
  - AGC
  - DSKY
  - IMU
  - PGNCS
status: explanatory-model
---

# Modern Code Examples Index

**Navigation:** [[Table of Contents]] | [[Laboratory Exercises Index]] | [[The Architecture of Apollo]]

> [!WARNING]
> **Epistemic Notice (`explanatory-model`):** Every program in `42 - Modern Code Examples/` is an original **educational model** designed to clarify the mathematical, architectural, and algorithmic principles of the Block II Apollo Guidance Computer. None of these implementations claim electrical, cycle-accurate, or bit-for-bit equivalence to physical AGC hardware or flown ropes (`Comanche055` and `Luminary099`). For faithful hardware and rope emulation, use Virtual AGC (`yaAGC` / `yaYUL` / `yaAGS`) as documented in [[REF-AGC-003]] and [[Laboratory Exercises Index]].

## Why Three Languages?

Following the architectural split in `prompt.md` Section 9, each language is chosen for the layer of the Apollo stack it illuminates best:

| Suite | Guide | Target Domain | Execution Environment | Reference |
| :--- | :--- | :--- | :--- | :--- |
| **Python 3.9+** | [[Python AGC Models Guide]] | 1's complement math, fixed-point scaling, `REFSMMAT`, Battin Kalman filter, Kepler/Lambert orbital mechanics, DAP feedback, `1201`/`1202` scheduler simulation | Python 3.9+ stdlib only (`unittest`) | [[REF-MOD-001]] |
| **TypeScript** | [[TypeScript AGC Architecture Guide]] | Executive/Waitlist/`PHASE` restart groups, Mathematical Interpreter stack VM, DSKY Verb/Noun/Program controller | Node v24 native `.ts` + `tsc` 7.0.2 (`erasableSyntaxOnly`) | [[REF-MOD-002]] |
| **C11** | [[C Block II CPU Model Guide]] | Block II central registers (`A, L, Q, EB, FB, Z, BB, S`), banking + Superbank, `EXTEND`, `INDEX`, core opcodes, interrupt save/resume | C11 (`cc -std=c11 -Wall -Wextra -Werror`), zero external libs | [[REF-MOD-003]] |

## Quick Verification Commands

Run all three test suites from the repository root:

```sh
# 1. Python educational models (stdlib unittest)
python3 -m unittest discover -s "book/42 - Modern Code Examples/python/tests" -v

# 2. TypeScript architectural models (strict typecheck + Node native test runner)
tsc -p "book/42 - Modern Code Examples/typescript/tsconfig.json"
node --test "book/42 - Modern Code Examples/typescript/tests/apollo_architecture.test.ts"

# 3. C11 Block II CPU model (compile to /tmp so no binary pollutes book/)
BIN="$(mktemp /tmp/test_agc_cpu.XXXXXX)" && cc -std=c11 -Wall -Wextra -Werror "book/42 - Modern Code Examples/c/agc_cpu.c" "book/42 - Modern Code Examples/c/test_agc_cpu.c" -o "$BIN" && "$BIN" && rm -f "$BIN"
```

## Direct File Directory

- **Python (`python/`)**:
  - [agc_math.py](python/agc_math.py) — 15-bit 1's complement, end-around carry, overflow, DP encoding, binary-point scaling, odd parity
  - [agc_navigation.py](python/agc_navigation.py) — `REFSMMAT` rotation, RK4 coasting, Battin sequential Kalman update, powered-descent targeting
  - [agc_orbital.py](python/agc_orbital.py) — Universal $f/g$ Kepler solver vs. RK4 and universal Lambert rendezvous solver
  - [agc_control_loop.py](python/agc_control_loop.py) — RCS phase-plane deadband controller and DPS thrust-vector feedback loop
  - [agc_scheduler_model.py](python/agc_scheduler_model.py) — Executive (`7` Core Sets, `5` VACs), `10 ms` Waitlist, 800 Hz radar cycle-stealing, `1201`/`1202` `BAILOUT`
  - [test_agc_examples.py](python/tests/test_agc_examples.py) — Comprehensive `unittest` suite
- **TypeScript (`typescript/`)**:
  - [package.json](typescript/package.json) & [tsconfig.json](typescript/tsconfig.json)
  - [executive_waitlist.ts](typescript/src/executive_waitlist.ts) — Typed Executive, Waitlist, and `PHASE` restart table model
  - [interpreter_vm.ts](typescript/src/interpreter_vm.ts) — Mathematical Interpreter stack VM and `TC INTPRET` / `EXIT` mode switch
  - [dsky_controller.ts](typescript/src/dsky_controller.ts) — DSKY state machine (`V37E`, `V16N68`, `V05N09`, `PRO`, `KEY REL`, `OPR ERR`, `RSET`)
  - [apollo_architecture.test.ts](typescript/tests/apollo_architecture.test.ts) — `node:test` suite
- **C11 (`c/`)**:
  - [agc_cpu.h](c/agc_cpu.h) & [agc_cpu.c](c/agc_cpu.c) — Block II CPU registers, memory banking + Superbank, core/extended opcodes, interrupts
  - [test_agc_cpu.c](c/test_agc_cpu.c) — Self-contained C11 assertion test suite

## Cross-Links & Companion Sections

- Hands-on progression using these files: [[Laboratory Exercises Index]] (`Lab 01` through `Lab 14`)
- Primary historical sources: [[REF-AGC-001]], [[REF-AGC-002]], [[REF-AGC-003]], [[REF-MOD-004]]
- Conceptual foundations: [[Chapter 06 - Arithmetic and Mathematics]], [[Chapter 08 - Operating System]], [[Chapter 12 - Navigation and Guidance]], [[Chapter 15 - The Apollo 11 Computer Alarms]]
