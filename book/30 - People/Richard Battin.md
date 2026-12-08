---
title: Richard Battin
aliases:
  - Richard H. Battin
  - Dick Battin
tags:
  - apollo
  - people
  - agc
  - navigation
  - kalman-filter
  - interpreter
type: person
chapter: null
section: 30 - People
systems:
  - AGC
  - PGNCS
  - Apollo-CM
  - Apollo-LM
status: verified
---

# Richard Battin

**Navigation:** [[People Map of Content]] | [[Software Map of Content]] | [[Bibliography Index]]

## Biographical Overview

Richard Horace Battin (March 3, 1925 – February 8, 2014) was an American applied mathematician and aerospace engineer who served as **Director of Mission Development** for the Apollo Guidance and Navigation Program at the MIT Instrumentation Laboratory ([CONTRACT_AND_APPROVALS.agc](../../reference/source/agc/Comanche055/CONTRACT_AND_APPROVALS.agc), lines 63–65) ([[REF-AGC-001]], [[REF-DOC-008]]).

## Documented Contributions to Apollo Computing

1. **The AGC Mathematical Interpreter**: Early in the Apollo program, Battin recognized that writing 3D double-precision orbital and navigation mathematics directly in 15-bit native AGC assembly would exhaust both programmer bandwidth and core rope capacity. Working with MIT programmers, he defined the [[AGC Mathematical Interpreter]]—a stack-based virtual machine supporting double-precision (`DP`) and triple-precision (`TP`) scalars, 3D vectors, and `3x3` matrices ([[REF-DOC-008]], [[REF-AGC-007]]).
2. **Square-Root Factor ($W$-matrix) / Sequential Recursive Kalman Filter**: Battin reformulated Rudolf Kalman's optimal estimation equations for onboard fixed-point computation (`MEASUREMENT_INCORPORATION.agc`), decomposing the covariance matrix into its square-root factor (`W`-matrix, $P = W W^T$) and incorporating scalar measurements sequentially (`INCORP1`, computing `SQRT`) to guarantee positive semi-definiteness in 15-bit/28-bit fixed-point arithmetic ([[Battin Recursive Kalman Filter]], [[REF-DOC-008]]).
3. **Lambert Targeting & Q-Guidance**: Battin developed the unified universal-variable conic and **Lambert orbital targeting** solvers used in Apollo rendezvous (`P32`–`P35`, `LAMBERT_AIMPOINT_GUIDANCE.agc`) and cislunar navigation, documented later in his classic monograph *An Introduction to the Mathematics and Methods of Astrodynamics* ([[REF-DOC-008]]).

## Key Connections

- **Algorithms & Software:** [[Battin Recursive Kalman Filter]], [[Lambert Orbital Targeting]], [[Rendezvous Conic Targeting]], [[AGC Mathematical Interpreter]]
- **Colleagues:** [[Hal Laning]], [[David Hoag]], [[Margaret Hamilton]], [[Charles Stark Draper]]
- **Concepts:** [[Double-Precision Vector Arithmetic]], [[Quaternion and REFSMMAT Rotations]]
