---
title: Lambert Orbital Targeting
aliases:
  - Lambert Problem
  - General Lambert Aimpoint Guidance
tags:
  - apollo
  - agc
  - algorithm
  - orbital-mechanics
  - lambert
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

# Lambert Orbital Targeting

**Navigation:** [[Software Map of Content]] | [[People Map of Content]] | [[Bibliography Index]]

## Problem Statement

Given an initial position vector $\mathbf{r}_1$ at ignition time $t_1$, a target aimpoint position vector $\mathbf{r}_2$ at arrival time $t_2$, and gravitational parameter $\mu$, **Lambert's problem** finds the required initial velocity vector $\mathbf{v}_{1,\text{req}}$ on the connecting two-body Keplerian conic so the maneuver burn supplies $\Delta\mathbf{v} = \mathbf{v}_{1,\text{req}} - \mathbf{v}_1$ ([[REF-DOC-008]], [[REF-AGC-002]]).

## Apollo Implementation (`GENERAL_LAMBERT_AIMPOINT_GUIDANCE.agc`)

Implemented in [GENERAL_LAMBERT_AIMPOINT_GUIDANCE.agc](../../reference/source/agc/Luminary099/GENERAL_LAMBERT_AIMPOINT_GUIDANCE.agc) and `CONIC_SUBROUTINES.agc` (`LAMBERT`, `TIMETHET`, `TIMERAD`) using [[Richard Battin]]'s **universal-variable formulation** ([[REF-AGC-002]], [[REF-DOC-008]]):
- **Why Universal Variables?** Traditional Keplerian equations split awkwardly into separate trigonometric (elliptic), parabolic, and hyperbolic branches near $e \approx 1$. Battin's universal anomaly $\chi$ (or $x$-parameter with Stumpff $C(z), S(z)$ series) unifies elliptic, parabolic, and hyperbolic transfers inside a single smooth fixed-point iteration without singularities ([[REF-DOC-008]]).
- **Iterative Time-of-Flight Matching**: Inside the [[AGC Mathematical Interpreter]], `LAMBERT` iterates on the cotangent/semiparameter variable until computed transfer time $t(\mathbf{r}_1, \mathbf{r}_2)$ converges within tolerance (`<= 1 s` or loop limit, guarding against alarm `00607` `NO SOLN FROM TIME-THETA OR TIME-RADIUS`) ([[REF-AGC-002]]).
- **Mission Uses**: Powers `P30` external $\Delta V$ targeting, `P31` general Lambert aimpoint, `P34`/`P74` Terminal Phase Initiation (`TPI`), `P35`/`P75` midcourse rendezvous corrections, and `P37` return-to-Earth targeting ([[REF-AGC-001]], [[REF-AGC-002]]).

## Key Connections

- **Companion Algorithm & Programs:** [[Rendezvous Conic Targeting]], [[Rendezvous Navigation P20]], [[AGC Mathematical Interpreter]]
- **People & Math:** [[Richard Battin]], [[Double-Precision Vector Arithmetic]]
