---
title: Lab 05 - Memory Banking and Superbank
aliases:
  - Lab 05
tags:
  - apollo
  - agc
  - lab
  - memory
  - superbank
type: lab
chapter: null
section: 43 - Laboratory Exercises
systems:
  - AGC
status: explanatory-model
---

# Lab 05: Memory Banking and Superbank

**Navigation:** [[Table of Contents]] | [[Laboratory Exercises Index]] | Prev: [[Lab 04 - Short AGC Assembly Program]] | Next: [[Lab 06 - Priority Job Scheduler]]
**Related:** [[Memory Banking EB FB BB and Superbank]] | [[AGC Memory Map and Superbank Table]] | [[C Block II CPU Model Guide]]
**Sources & Code:** [[REF-MOD-003]] | [[REF-AGC-003]] | [agc_cpu.c](../42%20-%20Modern%20Code%20Examples/c/agc_cpu.c) | [test_agc_cpu.c](../42%20-%20Modern%20Code%20Examples/c/test_agc_cpu.c)

## Prerequisites

- Completion of [[Lab 04 - Short AGC Assembly Program]].
- Familiarity with octal address windows (`0000₈`–`1777₈` Erasable, `2000₈`–`7777₈` Fixed).

## Objectives

1. Map 12-bit effective addresses (`S`) through `EB` (Erasable Bank), `FB` (Fixed Bank), and `BB` (Both Banks).
2. Observe why 5 bits of `FB` (`00₈`–`37₈`) only address `32` fixed banks while the Block II AGC carried `36` banks (`00₈`–`43₈`), requiring Channel `07` bit `0100₈` (`SUPERBNK`) to reach banks `40₈`–`43₈`.
3. Verify that writing `BB` automatically synchronizes `EB` and `FB`.

## Instructions

1. Inspect `sync_bb_from_eb_fb()`, `sync_eb_fb_from_bb()`, `agc_effective_fixed_bank()`, and `read_raw16()` in [agc_cpu.c](../42%20-%20Modern%20Code%20Examples/c/agc_cpu.c).
2. Inspect `test_banking_superbank_and_interrupts()` in [test_agc_cpu.c](../42%20-%20Modern%20Code%20Examples/c/test_agc_cpu.c), where:
   - `BB` is loaded with `(031 << 10) | 5` (`FB = 31₈`, `EB = 5`).
   - Channel `07` (`AGC_CHAN_SUPERBNK`) is written with `0100₈` (`AGC_SUPERBANK_BIT`).
   - `CA 01410` reads switched erasable Bank `5`, word `010₈`.
   - `AD 02020` reads switched fixed Superbank `41₈` (`31₈ + 10₈`), word `020₈`.
3. Run the C11 test suite to `/tmp` and clean up:

```sh
BIN="$(mktemp /tmp/test_agc_cpu.XXXXXX)" && cc -std=c11 -Wall -Wextra -Werror "book/42 - Modern Code Examples/c/agc_cpu.c" "book/42 - Modern Code Examples/c/test_agc_cpu.c" -o "$BIN" && "$BIN" && rm -f "$BIN"
```

## Expected Observations

- Without Channel `07` bit `0100₈` set, `FB = 31₈` addresses physical Fixed Bank `31₈`.
- Setting Channel `07` bit `0100₈` while `FB` is in `30₈`–`37₈` shifts the effective physical bank by `+10₈` (`+8` decimal), landing in Bank `41₈` (`33` decimal).
- Writes to fixed addresses (`>= 02000₈`) are ignored because core rope is physically read-only.

## Explanation

Block II AGC instruction words had 12 address bits (`4,096` words of direct address space): `1,024` words of erasable (`0000₈`–`1777₈`, of which `0000₈`–`1377₈` are unswitched banks `0`–`2` and `1400₈`–`1777₈` is a 256-word switched window) plus `3,072` words of fixed (`2000₈`–`3777₈` switched, `4000₈`–`7777₈` fixed-fixed banks `2`–`3`). When NASA expanded Block II core rope from `32K` to `36K` words (`36` banks of `1,024` words), `FB`'s 5 bits (`0`–`31`) ran out, so hardware designers added the Superbank latch in I/O Channel `07` (`SUPERBNK`) to extend banks `30₈`–`37₈` up to `40₈`–`43₈`.

## Solution / Reference Verification

Verify `test_banking_superbank_and_interrupts()` passes with `agc_effective_fixed_bank(&cpu) == 041u` and final sum `777 + 1234 = 2011`. Compare directly with [INTER-BANK_COMMUNICATION.agc](../../reference/source/agc/virtualagc-Luminary099/INTER-BANK_COMMUNICATION.agc) and `FindMemoryWord()` in [agc_engine.c](../../reference/source/virtualagc/yaAGC/agc_engine.c).
