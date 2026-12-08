---
title: Lab 01 - Ones Complement Arithmetic
aliases:
  - Lab 01
tags:
  - apollo
  - agc
  - lab
  - arithmetic
  - ones-complement
type: lab
chapter: null
section: 43 - Laboratory Exercises
systems:
  - AGC
status: explanatory-model
---

# Lab 01: One's Complement Arithmetic

**Navigation:** [[Table of Contents]] | [[Laboratory Exercises Index]] | Prev: [[Laboratory Exercises Index]] | Next: [[Lab 02 - Fixed-Point Scaling]]
**Related:** [[Chapter 06 - Arithmetic and Mathematics]] | [[Ones Complement Fixed-Point Arithmetic]] | [[Python AGC Models Guide]]
**Sources & Code:** [[REF-MOD-001]] | [[REF-MOD-003]] | [agc_math.py](../42%20-%20Modern%20Code%20Examples/python/agc_math.py) | [agc_cpu.c](../42%20-%20Modern%20Code%20Examples/c/agc_cpu.c)

## Prerequisites

- Python 3.9+ installed on the local machine.
- Familiarity with octal notation (`00000₈`–`77777₈`) and binary bitwise inversion (`~x`).
- Background reading: [[Ones Complement Arithmetic and End-Around Carry]] and [[Positive Zero Negative Zero and Overflow]].

## Objectives

1. Observe the dual representation of zero (`+0 = 00000₈`, `-0 = 77777₈`) in 15-bit signed one's complement arithmetic.
2. Trace end-around carry (`EAC`) during addition (`AD`) and subtraction (`SU`).
3. Verify how Block II's 16-bit accumulator (`A`) captures single-bit overflow (`S2 != S1`) and how `TS` (Transfer to Storage) corrects the stored word and resets `A` to `+1` or `-1`.

## Instructions

1. Inspect [agc_math.py](../42%20-%20Modern%20Code%20Examples/python/agc_math.py), focusing on `encode_ones_complement_15`, `add_ones_complement_15`, `detect_overflow_16`, and `transfer_to_storage`.
2. Run the following inline Python experiment from the repository root (without creating temporary files inside `book/`):

```sh
python3 - <<'EOF'
import sys
sys.path.insert(0, "book/42 - Modern Code Examples/python")
from agc_math import (
    POS_ZERO_15, NEG_ZERO_15, MAX_POS_15,
    encode_ones_complement_15, decode_ones_complement_15,
    decode_ones_complement_16, add_ones_complement_15,
    subtract_ones_complement_15, transfer_to_storage, odd_parity_bit,
)

# 1. Adding +0 and -0
r_zero, ov_zero = add_ones_complement_15(POS_ZERO_15, NEG_ZERO_15)
print(f"+0 + -0 -> A16={r_zero:06o} (dec={decode_ones_complement_16(r_zero)}), ov={ov_zero}")

# 2. End-around carry: +5 + (-3)
r_eac, _ = add_ones_complement_15(encode_ones_complement_15(5), encode_ones_complement_15(-3))
print(f"+5 + (-3) -> A16={r_eac:06o} (dec={decode_ones_complement_16(r_eac)})")

# 3. Positive overflow: 16383 + 5 = 16388
r_ov, ov = add_ones_complement_15(encode_ones_complement_15(MAX_POS_15), encode_ones_complement_15(5))
ts = transfer_to_storage(r_ov)
print(f"16383 + 5 -> A16={r_ov:06o}, ov={ov}, TS stored={ts.stored_word15:05o} (dec={decode_ones_complement_15(ts.stored_word15)}), next_A16={ts.next_a16:06o}, skip={ts.skipped}")

# 4. Odd parity check
for w in (POS_ZERO_15, NEG_ZERO_15, 0o12345):
    print(f"word={w:05o}, parity_bit={odd_parity_bit(w)}")
EOF
```

3. Run the unit test suite to verify all arithmetic assertions pass:

```sh
python3 -m unittest discover -s "book/42 - Modern Code Examples/python/tests" -v
```

## Expected Observations

- `+0 + -0` yields `177777₈` (`-0` in 16-bit internal `A`), decoding numerically to `0` with `ov=0`.
- `+5 + (-3)` wraps the carry out of bit 16 back into bit 1, producing `000002₈` (`+2`).
- `16383 + 5` sets `A16 = 040004₈` (`S2 = 0, S1 = 1` -> positive overflow `ov = +1`). `TS` stores `00004₈` (`+4`, taking `S2` as sign bit and preserving bits `14..1`), resets `A` to `000001₈` (`+1`), and sets `skip = True` (advancing `Z` by `+1`).
- Odd parity gives `1` for `00000₈` (0 ones -> odd parity bit `1`), `0` for `77777₈` (15 ones -> odd parity bit `0`), and `1` for `12345₈` (6 ones -> odd parity bit `1`).

## Explanation

In modern two's complement CPUs, overflow silently wraps modulo $2^w$ unless checked via status flags, and zero has a single bit pattern. In the Block II AGC (`status: verified` in hardware specifications, modeled here via `explanatory-model` Python), one's complement makes negation (`CS`) a single bitwise inversion without adding 1, at the cost of two zeros (`+0 = 00000₈`, `-0 = 77777₈`) and an end-around carry path in the 16-bit adder. Keeping bit 16 (`S2`) inside `A` allows a chain of additions to temporarily exceed $\pm 16383$ or even return back in-range before `TS` inspects `S2 != S1` and skips the next instruction to handle overflow.

## Solution / Reference Verification

Verify that `TestAgcMath` in [test_agc_examples.py](../42%20-%20Modern%20Code%20Examples/python/tests/test_agc_examples.py) passes all 4 arithmetic test methods (`test_zeros_and_complement`, `test_plus_zero_plus_minus_zero_and_end_around_carry`, `test_overflow_and_ts`, `test_double_precision_scaling_and_parity`). Cross-check the `TS` overflow rule against [agc_engine.c](../../reference/source/virtualagc/yaAGC/agc_engine.c) (`case 054: // TS`).
