---
title: Lab 04 - Short AGC Assembly Program
aliases:
  - Lab 04
tags:
  - apollo
  - agc
  - lab
  - assembly
  - c11
type: lab
chapter: null
section: 43 - Laboratory Exercises
systems:
  - AGC
status: explanatory-model
---

# Lab 04: Short AGC Assembly Program

**Navigation:** [[Table of Contents]] | [[Laboratory Exercises Index]] | Prev: [[Lab 03 - Instruction Decoding]] | Next: [[Lab 05 - Memory Banking and Superbank]]
**Related:** [[Subroutine Calls Branching and Interrupt Control]] | [[AGC Instruction - CCS]] | [[C Block II CPU Model Guide]]
**Sources & Code:** [[REF-MOD-003]] | [agc_cpu.h](../42%20-%20Modern%20Code%20Examples/c/agc_cpu.h) | [agc_cpu.c](../42%20-%20Modern%20Code%20Examples/c/agc_cpu.c) | [test_agc_cpu.c](../42%20-%20Modern%20Code%20Examples/c/test_agc_cpu.c)

## Prerequisites

- Completion of [[Lab 03 - Instruction Decoding]].
- Working C11 compiler (`cc`).

## Objectives

1. Assemble and execute a complete Block II AGC loop in C11 using `CA`, `AD`, `CCS`, `INDEX`, `TCF`, and `TS`.
2. Observe how `CCS` (Count, Compare, and Skip) performs both loop decrementing (`DABS`) and 4-way branching in a single instruction.
3. Observe how `INDEX` dynamically modifies the effective address of the immediately following instruction without modifying program memory (essential for read-only core rope).

## Instructions

1. Read `test_ccs_mask_xch_mp_dv_bzf_index()` in [test_agc_cpu.c](../42%20-%20Modern%20Code%20Examples/c/test_agc_cpu.c).
2. Compile and run a small standalone C11 driver in `/tmp` (leaving zero files in `book/`) that sums a 4-element erasable array at `0100₈`–`0103₈` using an `INDEX`-driven `CCS` loop:

```sh
TMPDIR_LAB="$(mktemp -d /tmp/agc_lab04.XXXXXX)"
cat <<'EOF' > "$TMPDIR_LAB/sum_loop.c"
#include "agc_cpu.h"
#include <stdio.h>

#define OP_CCS(k10)   ((uint16_t)(010000u | ((k10) & 01777u)))
#define OP_TCF(k12)   ((uint16_t)(010000u | ((k12) & 07777u)))
#define OP_CA(k12)    ((uint16_t)(030000u | ((k12) & 07777u)))
#define OP_INDEX(k10) ((uint16_t)(050000u | ((k10) & 01777u)))
#define OP_TS(k10)    ((uint16_t)(054000u | ((k10) & 01777u)))
#define OP_AD(k12)    ((uint16_t)(060000u | ((k12) & 07777u)))

int main(void) {
    agc_cpu_t cpu;
    agc_cpu_init(&cpu);

    /* Array at 0100..0103: [10, 20, 30, 40] */
    cpu.erasable[0][0100] = agc_encode_15(10);
    cpu.erasable[0][0101] = agc_encode_15(20);
    cpu.erasable[0][0102] = agc_encode_15(30);
    cpu.erasable[0][0103] = agc_encode_15(40);
    cpu.erasable[0][0110] = agc_encode_15(3); /* Loop index 3..0 */
    cpu.erasable[0][0111] = 0;                /* Running sum */

    /* Program at fixed-fixed 04000 */
    cpu.fixed[2][0000] = OP_INDEX(0110); /* 04000: INDEX idx */
    cpu.fixed[2][0001] = OP_CA(0100);    /* 04001: A = array[idx] */
    cpu.fixed[2][0002] = OP_AD(0111);    /* 04002: A += sum */
    cpu.fixed[2][0003] = OP_TS(0111);    /* 04003: sum = A */
    cpu.fixed[2][0004] = OP_CCS(0110);   /* 04004: A = |idx|-1; branch on idx */
    cpu.fixed[2][0005] = OP_TCF(04007);  /* 04005: idx > +0 -> store decremented idx */
    cpu.fixed[2][0006] = OP_TCF(04011);  /* 04006: idx == +0 -> done! */
    cpu.fixed[2][0007] = OP_TS(0110);    /* 04007: idx = A */
    cpu.fixed[2][0010] = OP_TCF(04000);  /* 04010: next iteration */

    cpu.reg_z = 04000u;
    while (cpu.reg_z != 04011u && cpu.cycle_count < 100) {
        agc_cpu_step(&cpu);
    }
    printf("Final sum = %d (cycles=%llu)\n",
           agc_decode_15(cpu.erasable[0][0111]),
           (unsigned long long)cpu.cycle_count);
    return 0;
}
EOF
cc -std=c11 -Wall -Wextra -Werror -I"book/42 - Modern Code Examples/c" \
  "book/42 - Modern Code Examples/c/agc_cpu.c" "$TMPDIR_LAB/sum_loop.c" \
  -o "$TMPDIR_LAB/sum_loop" && "$TMPDIR_LAB/sum_loop"
rm -rf "$TMPDIR_LAB"
```

## Expected Observations

- The loop iterates for `idx = 3, 2, 1, 0`, accumulating `40 + 30 + 20 + 10 = 100`.
- When `idx` reaches `+0`, `CCS 0110` skips `04005` and lands directly on `04006` (`TCF 04011`), exiting cleanly after `33` executed instruction steps (`cycle_count = 33`).

## Explanation

Because AGC fixed memory was physically woven into read-only core rope, instructions could **never** be self-modified in ROM. Instead, `INDEX` held a transient 15-bit offset in a hardware buffer register and added it to the next instruction word during fetch. Combined with `CCS`—which simultaneously computes the diminished absolute value $|x| - 1$ in `A` and selects among four consecutive branch targets (`> +0`, `+0`, `< -0`, `-0`)—tight loops required remarkably few instructions.

## Solution / Reference Verification

The output `Final sum = 100 (cycles=33)` verifies the `INDEX` + `CCS` loop pattern. See `CCS` loops in [EXECUTIVE.agc](../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) (`NOVAC3` / `NEXTCORE`) for authentic Apollo 11 usage.
