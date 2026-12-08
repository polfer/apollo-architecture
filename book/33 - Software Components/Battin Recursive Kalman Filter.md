---
title: Battin Recursive Kalman Filter
aliases:
  - Kalman Filter
  - INCORP1
  - W-Matrix Filter
tags:
  - apollo
  - agc
  - algorithm
  - kalman-filter
  - navigation
type: algorithm
chapter: null
section: 33 - Software Components
systems:
  - AGC
  - PGNCS
  - Apollo-CM
  - Apollo-LM
status: verified
---

# Battin Recursive Kalman Filter

**Navigation:** [[Software Map of Content]] | [[People Map of Content]] | [[Bibliography Index]]

## Mathematical Motivation & Fixed-Point Challenge

Standard Kalman filtering updates a state vector $\hat{x}$ and covariance matrix $P$:
$$K = P H^T (H P H^T + R)^{-1}, \qquad P^+ = (I - K H) P$$
In 1960s 15-bit/28-bit fixed-point arithmetic on the AGC, computing $(I - K H) P$ directly risked subtracting nearly equal numbers—producing negative diagonal variances and filter divergence—and inverting matrices for multi-dimensional radar/optical measurements was prohibitive ([[REF-DOC-008]]).

## Battin's `W`-Matrix & Sequential Scalar Formulation (`INCORP1`)

[[Richard Battin]] reformulated the filter inside [MEASUREMENT_INCORPORATION.agc](../../reference/source/agc/Luminary099/MEASUREMENT_INCORPORATION.agc) (`INCORP1`, lines 29–100) and [Comanche055 MEASUREMENT_INCORPORATION.agc](../../reference/source/agc/Comanche055/MEASUREMENT_INCORPORATION.agc):
1. **Square-Root Factor (`W`-Matrix)**: Instead of storing covariance $P$ directly, the AGC maintained its square-root factor $W$ ($6\times 6$ for position/velocity, or $9\times 9$ when estimating radar/landmark bias, gated by `DMENFLG`), such that $P = W W^T$, guaranteeing positive semi-definiteness by construction ([[REF-AGC-002]], [[REF-DOC-008]]).
2. **Sequential Scalar Incorporation**: Each measurement (e.g., RR range, range-rate, shaft/trunnion angle in `P20`/`R22`, or CM sextant mark in `P23`) is processed **one scalar component at a time** with measurement geometry row `BVECTOR`, scalar residual `DELTAQ`, and scalar noise `VARIANCE`:
   - Computes $z = W^T b$, scalar $\gamma = \frac{1}{z^T z + \sigma^2}$, weighting vector $\omega = W z$, state update $\Delta x = \gamma \, \Delta q \, \omega$, and Potter's symmetric factor update:
     $$W^+ = W - \frac{\gamma}{1 + \sqrt{\gamma \sigma^2}} (W z) z^T$$
   - Zero matrix inversion is ever required; only a single scalar division and square root (`SQRT`) per measurement component ([[REF-AGC-002]], [[REF-DOC-008]]).
3. **Overflow Protection (`00421`)**: If `W`-matrix scaling exceeds representable bounds (`INTEGRV` / `W-MATRIX OVERFLOW`), the AGC flags alarm `00421` (`VARALARM`) and can reinitialize via `V93` ([[REF-AGC-002]]).

## Key Connections

- **Author & Programs:** [[Richard Battin]], [[Rendezvous Navigation P20]], [[AGC Mathematical Interpreter]]
- **Math Foundations:** [[Double-Precision Vector Arithmetic]], [[Ones Complement Fixed-Point Arithmetic]]
