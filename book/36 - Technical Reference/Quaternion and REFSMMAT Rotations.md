---
title: Quaternion and REFSMMAT Rotations
aliases:
  - REFSMMAT Rotations
  - Coordinate Frame Rotations
  - Euler Angles and REFSMMAT
tags:
  - apollo
  - agc
  - math-concept
  - navigation
  - refsmmat
  - rotations
type: math-concept
chapter: null
section: 36 - Technical Reference
systems:
  - AGC
  - AGS
  - IMU
  - PGNCS
status: verified
---

# Quaternion and `REFSMMAT` Rotations

**Navigation:** [[Software Map of Content]] | [[Hardware Map of Content]] | [[Bibliography Index]]

## Coordinate Frames & Orientation Representations in Apollo

Apollo guidance navigated across four principal 3D coordinate frames—**Basic Reference Inertial** (Earth/Moon-centered J2000/B1950-epoch frame), **IMU Stable Member (`SM`)**, **Spacecraft Body (`NB` — Navigation Base)**, and **Local Vertical / Landing Site**—requiring compact, singularity-free transformations inside fixed-point memory ([[REF-AGC-002]], [[REF-DOC-008]]):

1. **[[REFSMMAT]] (`3×3` Inertial-to-Stable-Member Matrix)**:
   Stored in AGC erasable memory as three orthogonal unit row vectors (9 double-precision components = `18` words). Because `REFSMMAT` is orthonormal ($R^T R = I$), rotating a vector from Basic Reference to Stable Member uses interpretive `MXV REFSMMAT` ($\mathbf{v}_{SM} = R \mathbf{v}_{REF}$), and the inverse transformation requires no matrix inversion—just transpose multiplication `VXM` ($\mathbf{v}_{REF} = R^T \mathbf{v}_{SM}$) ([[REF-AGC-002]]).
2. **IMU Gimbal Angles (`CDUX`, `CDUY`, `CDUZ`) -> Body-to-Stable-Member (`NBSM` / `SMNB`)**:
   The [[IMU and CDU|IMU]] measures Euler gimbal angles $(\text{OG} = \text{CDUX}, \text{IG} = \text{CDUY}, \text{MG} = \text{CDUZ})$ in an `X-Z-Y` (outer-middle-inner) rotation sequence (`SMNB` / `NBSM` in `LEM_GEOMETRY.agc` and `CSM_GEOMETRY.agc`). Because middle gimbal angle $|\theta_Y| \to 90^\circ$ causes **gimbal lock** (loss of yaw/roll observability), `GIMBAL_LOCK_AVOIDANCE.agc` monitors $|\text{CDUY}|$ and commands `00401` alarms or attitude detours (`KALCMANU_STEERING`) ([[REF-AGC-002]], [[REF-DOC-008]]).
3. **Direction-Cosine Propagation (`AGS` Strapped-Down `ASA`) vs. Unit Quaternions**:
   - In the [[MARCO 4418 AEA|AGS]], the strapped-down [[Abort Sensor Assembly|ASA]] integrated a `3×3` direction-cosine matrix at `50 Hz` (`FP6`/`FP8`) with periodic re-orthonormalization to prevent numerical drift ([[REF-NASA-003]]).
   - Modern aerospace navigation represents attitude via **4-element unit quaternions** $q = (q_0, \mathbf{q}_v)$ ($\|q\| = 1$), eliminating gimbal lock with only `4` scalars instead of `9` matrix elements and reducing re-normalization to a single scalar divide; Apollo's `KALCMANU` steering computed eigenaxis rotation axes ($\mathbf{u}_i \times \mathbf{u}_f$) directly equivalent to quaternion axis-angle shortest-arc slews ([[REF-DOC-008]]).

## Related

- [[REFSMMAT]] | [[Double-Precision Vector Arithmetic]] | [[IMU and CDU]] | [[Abort Sensor Assembly]]
