---
title: Lab 02 - Fixed-Point Scaling
aliases:
  - Lab 02
tags:
  - apollo
  - agc
  - lab
  - fixed-point
  - scaling
type: lab
chapter: null
section: 43 - Laboratory Exercises
systems:
  - AGC
  - PGNCS
status: explanatory-model
---

# Lab 02: Fixed-Point Scaling

**Navigation:** [[Table of Contents]] | [[Laboratory Exercises Index]] | Prev: [[Lab 01 - Ones Complement Arithmetic]] | Next: [[Lab 03 - Instruction Decoding]]
**Related:** [[Fixed-Point Scaling and Binary Point Discipline]] | [[Double-Precision and Triple-Precision Arithmetic]] | [[Python AGC Models Guide]]
**Sources & Code:** [[REF-MOD-001]] | [[REF-MOD-004]] | [agc_math.py](../42%20-%20Modern%20Code%20Examples/python/agc_math.py)

## Prerequisites

- Completion of [[Lab 01 - Ones Complement Arithmetic]].
- Understanding of binary fractions ($x_{\text{phys}} = x_{\text{int}} \cdot 2^{n - 14}$ for 15-bit SP and $x_{\text{dp}} \cdot 2^{n - 28}$ for 28-bit DP).

## Objectives

1. Convert physical Apollo engineering quantities (altitude, velocity, angle) into MIT `B^n` binary-scaled single-precision (`SP`) and double-precision (`DP`) AGC words.
2. Quantify the truncation/rounding error of 14-bit magnitude (`SP`) versus 28-bit magnitude (`DP`).
3. Observe overflow failure when an engineer selects too tight a binary scale factor `B^n`.

## Instructions

1. Review `float_to_fixed_sp`, `fixed_sp_to_float`, `float_to_fixed_dp`, and `fixed_dp_to_float` in [agc_math.py](../42%20-%20Modern%20Code%20Examples/python/agc_math.py).
2. Execute the following Python scaling experiment from the repository root:

```sh
python3 - <<'EOF'
import math, sys
sys.path.insert(0, "book/42 - Modern Code Examples/python")
from agc_math import float_to_fixed_sp, fixed_sp_to_float, float_to_fixed_dp, fixed_dp_to_float

# Example A: Lunar radius (~1,737,400 m) at B21 (full scale = 2^21 = 2,097,152 m)
r_moon = 1_737_400.0
sp_word = float_to_fixed_sp(r_moon, scale_exp=21)
sp_rec = fixed_sp_to_float(sp_word, scale_exp=21)
dp_hi, dp_lo = float_to_fixed_dp(r_moon, scale_exp=21)
dp_rec = fixed_dp_to_float(dp_hi, dp_lo, scale_exp=21)

print(f"SP B21: word={sp_word:05o}, recovered={sp_rec:.3f} m, error={abs(r_moon - sp_rec):.3f} m")
print(f"DP B21: pair=({dp_hi:05o}, {dp_lo:05o}), recovered={dp_rec:.6f} m, error={abs(r_moon - dp_rec):.6f} m")

# Example B: Overflow when scale B20 (full scale = 1,048,576 m) is too small
try:
    float_to_fixed_sp(r_moon, scale_exp=20)
except OverflowError as exc:
    print(f"Expected overflow at B20: {exc}")
EOF
```

3. Experiment with representing $\pi / 2$ radians at `B1` (full scale = $2^1 = 2.0$ rad) vs. `B0` (full scale = $1.0$ rad, which overflows $\pi/2 \approx 1.5708$).

## Expected Observations

- At `B21` (2,097,152 m full scale), a 15-bit `SP` word has resolution $2^{21 - 14} = 2^7 = 128\text{ m}$ per LSB, yielding tens of meters of quantization error on lunar radius.
- A 28-bit `DP` pair at `B21` has resolution $2^{21 - 28} = 2^{-7} \approx 0.0078\text{ m}$ (under 8 millimeters!), demonstrating why AGC navigation and state integration stored orbital radii in double precision (`DP`) or triple precision (`TP`).
- Attempting to store $1{,}737{,}400\text{ m}$ at `B20` ($1{,}048{,}576\text{ m}$ full scale) raises `OverflowError`.

## Explanation

The Block II AGC had **no floating-point hardware**. Every variable in `ERASABLE_ASSIGNMENTS.agc` carried an implicit power-of-two scale factor (`B1`, `B14`, `B21`, etc.) tracked by programmers in the MIT GSOP (`R-567`, [[REF-AGC-005]]) and checked during code review. Scaling too tightly caused arithmetic overflow in flight; scaling too loosely wasted precious bits of mantissa precision.

## Solution / Reference Verification

Compare the `DP` resolution obtained above against `FIXED-FIXED_CONSTANT_POOL.agc` and `ERASABLE_ASSIGNMENTS.agc` in [Luminary099](../../reference/source/agc/virtualagc-Luminary099/ERASABLE_ASSIGNMENTS.agc). Ensure `test_double_precision_scaling_and_parity` passes in `unittest`.
