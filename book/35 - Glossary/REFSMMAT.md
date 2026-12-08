---
title: REFSMMAT
aliases:
  - Reference to Stable Member Matrix
tags:
  - apollo
  - agc
  - glossary
  - navigation
  - imu
  - coordinate-frames
type: glossary
chapter: null
section: 35 - Glossary
systems:
  - AGC
  - IMU
  - PGNCS
status: verified
---

# REFSMMAT (Reference to Stable Member Matrix)

**Navigation:** [[Apollo Computing Glossary]] | [[Quaternion and REFSMMAT Rotations]] | [[Bibliography Index]]

**`REFSMMAT`** (*Reference to Stable Member Matrix*) is the `3×3` orthonormal rotation matrix stored in AGC erasable memory (`18` words = `9` double-precision components) that transforms 3D vectors from the **Basic Reference Coordinate System** (Earth- or Moon-centered inertial frame) into the physical **IMU Stable Member** (`SM`) coordinate frame ([[REF-AGC-002]], [[REF-DOC-008]]).

- **Why It Exists**: Rather than torquing the [[IMU and CDU|IMU]] mechanical gimbals to a fixed astronomical orientation for every burn, mission planners could align the Stable Member to a mission-specific orientation (such as Local Vertical at landing site or preferred burn orientation to avoid gimbal lock) and record that exact transformation in `REFSMMAT` ([[REF-AGC-002]]).
- **Usage in Flight Code**: In [THE_LUNAR_LANDING.agc](../../reference/source/agc/Luminary099/THE_LUNAR_LANDING.agc) (lines 85–86 and 114–115), `P63` rotates the landing-site vector `R` into Stable Member coordinates via interpretive `MXV REFSMMAT` (`Matrix × Vector`), allowing `SERVICER` to integrate `PIPA` accelerometer counts directly without per-sample matrix transformations ([[REF-AGC-002]]).

## Related

- [[Quaternion and REFSMMAT Rotations]] | [[IMU and CDU]] | [[Double-Precision Vector Arithmetic]]
