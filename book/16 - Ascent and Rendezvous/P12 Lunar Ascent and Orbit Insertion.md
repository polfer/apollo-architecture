---
title: P12 Lunar Ascent and Orbit Insertion
aliases:
  - P12 Lunar Ascent
  - ASCENT_GUIDANCE
  - Lunar Orbit Insertion
tags:
  - apollo
  - apollo-11
  - ascent
  - p12
  - aps
  - luminary099
type: technical-note
chapter: 16
section: 16 - Ascent and Rendezvous
systems:
  - AGC
  - PGNCS
  - IMU
  - DSKY
  - Apollo-LM
status: verified
order: 2
prev: "[[Chapter 16 - Ascent and Rendezvous]]"
next: "[[P20-P35 CSI CDH and TPI Rendezvous Sequence]]"
sources:
  - REF-AGC-002
  - REF-NASA-001
  - REF-A11-001
---

# P12 Lunar Ascent and Orbit Insertion

---
**Navigation:** [[Table of Contents]] | [[Chapter 16 - Ascent and Rendezvous]] | Prev: [[Chapter 16 - Ascent and Rendezvous]] | Next: [[P20-P35 CSI CDH and TPI Rendezvous Sequence]]
**Related:** [[Powered Descent Initiation and Landing Radar]] | [[Rendezvous Navigation P20]] | [[Apollo Lunar Module]]
**Sources & Docs:** [[REF-AGC-002]] | [[REF-NASA-001]] | [P12.agc](../../reference/source/agc/virtualagc-Luminary099/P12.agc) | [ASCENT_GUIDANCE.agc](../../reference/source/agc/virtualagc-Luminary099/ASCENT_GUIDANCE.agc)

---

Lunar liftoff reversed the problem of powered descent: instead of decelerating from orbital velocity to zero on a throttleable engine, `Luminary099`'s `P12` program (`P12LM` in [P12.agc](../../reference/source/agc/virtualagc-Luminary099/P12.agc) and `ASCENT` in [ASCENT_GUIDANCE.agc](../../reference/source/agc/virtualagc-Luminary099/ASCENT_GUIDANCE.agc)) had to accelerate a 10,700-lbm ascent stage from rest to ~6,050 ft/s on a **non-throttleable, constant-thrust** 3,500-lbf Ascent Propulsion System (`APS`) engine and hit a precise radial radius `RCO`, radial velocity `RDOTD`, cross-range `YCO`, and horizontal insertion velocity `ZDOTD` in *Columbia*'s orbital plane.

## Pre-Ignition Initialization (`P12LM` and `P12INIT`)

When the crew keyed `V37E 12E` on the surface after completing pre-liftoff IMU alignment (`P57`), `P12LM` (`P12.agc` lines 42–185) executed a disciplined sequence of checks and initializations:
1. **Checkpointing and Flags**: Recorded `PHASCHNG OCT 04024`, ran `R02BOTH` to verify IMU status, set `MUNFLAG`, `ACC4-2FL` (enabling 4-jet RCS translation for terminal trim), and `R10FLAG` (suppressing landing analog cross-pointer outputs), and cleared `RNDVZFLG`.
2. **Liftoff Time and State Prediction (`P12LMB`)**: Flashed `V06N33` (`TIG`) for crew confirmation, then called `GUIDINIT` (`WM`, `/LAND/`) and `LEMPREC` to propagate the Moon-fixed landing site `RLS` and CSM state vector (`VRECTCSM`, `RRECTCSM`) to `TIG`. From `VRECTCSM x RRECTCSM`, `COMMINIT` (lines 207–222) formed `QAXIS`, the unit normal to *Columbia*'s orbital plane, and computed out-of-plane offset `XRANGE` (`V06N76` alongside apolune/insertion targets `RDOTDNOM = 19.5 fps` and `VINJNOM = 5509.5 fps`).
3. **Vertical Rise Bias (`49FPS`)**: Because the ascent stage could not pitch immediately without clipping the descent stage or surface boulders, `P12` assumed a brief **vertical rise phase** (`~10 seconds` / `57 ft/s` total radial gain, modeled at tipover as `V(TIPOVER) = V(IGN) + 49FPS * UNIT/R/`) before pitching downrange into powered ascent steering (`ASCENT`, lines 140–153).
4. **Master Ignition (`BURNBABY`)**: Set `WHICH = P12ADRES`, computed initial pitch/yaw angles (`P12RET`), and transferred control via `POSTJUMP` to `BURNBABY`, firing the pyrotechnic stage-separation bolts and igniting the APS at `124:22:00.8` GET (`17:54:00` UTC on July 21, 1969, per `MSC-00171` Table 3-I) [[REF-NASA-001]], [[REF-A11-001]].

## Closed-Loop Linear-Tangent Ascent Steering (`ASCENT_GUIDANCE.agc`)

Once airborne, `SERVICER` called `ATMAG` and `ASCENT` every two seconds (`ASCENT_GUIDANCE.agc` lines 45–300). Unlike `P63`'s quartic polynomial (which modulated thrust magnitude via `THROTTLE`), `APS` thrust could not be throttled—only **steered in pitch and yaw** and **cut off** at the exact millisecond velocity-to-be-gained vanished.

```mermaid
flowchart TD
    AT["ATMAG: Measure ABDVCONV -> Update 1/DV0..3, TBUP = M/mdot, AT = VE/TBUP"] --> ASC["ASCENT: Project R, V onto Local Frame (UNIT/R/, LAXIS, ZAXIS1)"]
    ASC --> GEFF["Compute Effective Gravity GEFF = g.UR + |r x v|^2 / r^3"]
    GEFF --> VG["Compute Velocity-to-Gain VGVECT = (DRDOT, DYDOT, DZDOT) - TGO*GEFF*UR"]
    VG --> TGO["Solve Time-to-Go TGO = TBUP * (VG/VE)*(1 - KT*VG/VE) - TTO"]
    TGO -->|"TGO > 4 s"| LIN["Linear-Tangent Steering: Pitch Rate B (PRATE), Yaw Rate D (YRATE)"]
    TGO -->|"TGO <= 4 s"| CUT["ENGOFF: Arm Waitlist APS Shutdown at TGO - Tailoff"]
```

Inspecting lines 60–296 of `ASCENT_GUIDANCE.agc` reveals the elegance of MIT's **explicit linear-tangent guidance**:
- **Real-Time Mass & Thrust Tracking (`ATMAG`)**: Because propellant burn reduced LM mass continuously (`TBUP` = time to burn up remaining mass at current flow rate, where $\tau = V_e / a_T$), `ATMAG` divided `BIT3H` (`4` half-seconds = 2 s) by sensed $\Delta v$ (`ABDVCONV`), shifted a 4-sample moving average `1/DV0..1/DV3`, and recomputed current thrust acceleration `AT = VE / TBUP` on every cycle—making guidance completely immune to engine mixture-ratio or thrust tolerances!
- **Effective Gravity Compensation (`GEFF`)**: Subtracting centrifugal acceleration $|\mathbf{u}_R \times \mathbf{v}|^2 / r$ from radial lunar gravity $\mathbf{g} \cdot \mathbf{u}_R$ gave the net downward acceleration `GEFF`, which was integrated over `TGO` to predict gravity losses.
- **Explicit Time-to-Go (`TGO`)**: Expanding the Tsiolkovsky rocket equation $\Delta v = V_e \ln\!\left(\frac{\tau}{\tau - t_{\text{go}}}\right)$ to second order gave `TGO = TBUP * (VG/VE) * (1 - KT1 * VG/VE) - TTO`, compensating for `TTO` (engine tail-off impulse after valve closure).
- **Linear-Tangent Attitude Commands (`PRATE`, `YRATE`, `PCONS`, `YCONS`)**: Solving the calculus-of-variations optimal steering problem over `TGO` yielded radial acceleration $A + B(t - t_0)$ and cross-range acceleration $C + D(t - t_0)$ (`PCONS + PRATE*dt`, `YCONS + YRATE*dt`). Inside the final seconds (`TGO < T3`), `FLPC` froze `PRATE = YRATE = 0` so the spacecraft held a steady attitude into `APS` cutoff (`TGO <= 4SEC(17)` -> `ENGOFF`), handing off to `Waitlist` for millisecond-accurate engine shutdown followed by `FLRCS` RCS velocity trim.

On Apollo 11, *Eagle*'s `P12` ascent lasted ~7 minutes 15 seconds (`124:22:00.8`–`124:29:15.7` GET per `MSC-00171` Table 3-I), placing the LM cleanly into a `9.4 × 47.2` nautical-mile lunar orbit—within ~0.5 ft/s of the planned insertion target [[REF-NASA-001]].

---
**Navigation:** [[Table of Contents]] | [[Chapter 16 - Ascent and Rendezvous]] | Prev: [[Chapter 16 - Ascent and Rendezvous]] | Next: [[P20-P35 CSI CDH and TPI Rendezvous Sequence]]
**Related:** [[Lambert Orbital Targeting]] | [[DPS and SPS Thrust Vector Control Loops]] | [[Apollo 11]]
**Sources & Docs:** [[REF-AGC-002]] | [[REF-NASA-001]] | [[REF-A11-001]] | [P12.agc](../../reference/source/agc/virtualagc-Luminary099/P12.agc) | [ASCENT_GUIDANCE.agc](../../reference/source/agc/virtualagc-Luminary099/ASCENT_GUIDANCE.agc)
