---
title: Lab 07 - Interrupt Handling and T6
aliases:
  - Lab 07
tags:
  - apollo
  - agc
  - lab
  - interrupts
  - time6
  - dap
type: lab
chapter: null
section: 43 - Laboratory Exercises
systems:
  - AGC
  - PGNCS
status: explanatory-model
---

# Lab 07: Interrupt Handling and T6

**Navigation:** [[Table of Contents]] | [[Laboratory Exercises Index]] | Prev: [[Lab 06 - Priority Job Scheduler]] | Next: [[Lab 08 - Exhausting Scheduler Core Sets]]
**Related:** [[Hardware Interrupt Sources and RUPT Priority]] | [[T1 through T6 Timers and Counter Increments]] | [[Critical Sections INHINT RELINT and RESUME]] | [[C Block II CPU Model Guide]]
**Sources & Code:** [[REF-MOD-003]] | [[REF-AGC-002]] | [agc_cpu.c](../42%20-%20Modern%20Code%20Examples/c/agc_cpu.c) | [T6-RUPT_PROGRAMS.agc](../../reference/source/agc/virtualagc-Luminary099/T6-RUPT_PROGRAMS.agc)

## Prerequisites

- Completion of [[Lab 05 - Memory Banking and Superbank]] and [[Lab 06 - Priority Job Scheduler]].

## Objectives

1. Trace how the Block II AGC saves machine context into `ARUPT`, `LRUPT`, `QRUPT`, `ZRUPT`, and `BBRUPT` on hardware interrupt entry and restores execution via `RESUME` (`INDEX 017₈`).
2. Observe why interrupts are blocked during `INHINT`, `EXTEND`, `INDEX`, and active ISRs (`in_isr == true`).
3. Connect hardware `TIME6` (`T6RUPT`, `625 µs` resolution) to LM Reaction Control System (`RCS`) thruster turn-off timing in `T6-RUPT_PROGRAMS.agc`.

## Instructions

1. Inspect `agc_trigger_interrupt()` and `OP_RESUME` handling in [agc_cpu.c](../42%20-%20Modern%20Code%20Examples/c/agc_cpu.c), plus `test_banking_superbank_and_interrupts()` in [test_agc_cpu.c](../42%20-%20Modern%20Code%20Examples/c/test_agc_cpu.c).
2. Read the header comments (lines 35–95) of [T6-RUPT_PROGRAMS.agc](../../reference/source/agc/virtualagc-Luminary099/T6-RUPT_PROGRAMS.agc) and note why `T6JOBCHK` polls `TIME6` every `5 ms` during `INHINT` or interrupt mode.
3. Run the C11 test harness to verify `ARUPT`/`ZRUPT` save and `RESUME` restoration:

```sh
BIN="$(mktemp /tmp/test_agc_cpu.XXXXXX)" && cc -std=c11 -Wall -Wextra -Werror "book/42 - Modern Code Examples/c/agc_cpu.c" "book/42 - Modern Code Examples/c/test_agc_cpu.c" -o "$BIN" && "$BIN" && rm -f "$BIN"
```

4. Also check what happens in `agc_cpu.c` if `agc_trigger_interrupt()` is called immediately after `OP_INHINT` (`TC 4`) or `OP_EXTEND` (`TC 6`): `agc_trigger_interrupt()` returns `false` because hardware defers interrupts across `EXTEND`, `INDEX`, and `INHINT` critical sections.

## Expected Observations

- Upon `agc_trigger_interrupt(&cpu, 04100u)`, `cpu.reg_z` (`04006₈`) is saved to `erasable[0][AGC_REG_ZRUPT]`, `reg_a` (`777`) is saved to `ARUPT`, `allow_interrupt` becomes `false`, and `in_isr` becomes `true`.
- Inside the ISR at `04100₈`, memory `0121₈` is updated to `42` without disturbing the interrupted main job's accumulator (`CA ARUPT` restores `777`).
- Executing `RESUME` (`050017₈`) restores `reg_z = 04006₈`, clears `in_isr`, sets `allow_interrupt = true`, and resumes `AD 02020₈` seamlessly to produce `777 + 1234 = 2011`.

## Explanation

Unlike modern CPUs with hardware stack pointers (`SP`), the Block II AGC had **no call stack or interrupt stack**. Instead, hardware dedicated fixed Erasable Bank `0` addresses (`010₈`–`017₈`) as a 1-deep shadow register file (`ARUPT..BRUPT`), which is why nested interrupts were prohibited (`allow_interrupt = false` while `in_isr == true`) and why `TIME6` (`T6RUPT`) jet-off deadlines could not wait blindly for long `INHINT` sections—prompting `T6JOBCHK` polling inside long interrupt handlers.

## Solution / Reference Verification

Verify `All C11 Block II AGC CPU model tests passed.` and confirm `T6RUPT` conventions (`1 <= TIME6 <= 240D`, `T6JOBCHK` every `5 ms`) in [T6-RUPT_PROGRAMS.agc](../../reference/source/agc/virtualagc-Luminary099/T6-RUPT_PROGRAMS.agc).
