---
title: DPS and SPS Thrust Vector Control Loops
aliases:
  - Thrust Vector Control
  - Trim Gimbal Control
  - TVCDAPS and GTS
tags:
  - apollo
  - agc
  - flight-control
  - tvc
  - propulsion
type: technical-note
chapter: 13
section: 13 - Flight Control
systems:
  - AGC
  - PGNCS
  - Apollo-CM
  - Apollo-LM
status: verified
order: 4
prev: "[[RCS Phase-Plane Attitude and Jet Selection]]"
next: "[[Control Loop Stability Sample Rates and Bending Modes]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-AGC-006
  - REF-GNC-002
---

# `DPS` and `SPS` Thrust Vector Control Loops

**Navigation:** [[Table of Contents]] | [[Chapter 13 - Flight Control]] | Prev: [[RCS Phase-Plane Attitude and Jet Selection]] | Next: [[Control Loop Stability Sample Rates and Bending Modes]]
**Related:** [[Digital Autopilot Architecture Overview]] | [[RCS Phase-Plane Attitude and Jet Selection]] | [[Control Loop Stability Sample Rates and Bending Modes]]
**Sources & Docs:** [[REF-GNC-002]] | [[REF-AGC-006]] | [TRIM_GIMBAL_CONTROL_SYSTEM.agc](../../reference/source/agc/Luminary099/TRIM_GIMBAL_CONTROL_SYSTEM.agc) | [THROTTLE_CONTROL_ROUTINES.agc](../../reference/source/agc/Luminary099/THROTTLE_CONTROL_ROUTINES.agc) | [Comanche055 TVCDAPS.agc](../../reference/source/agc/Comanche055/TVCDAPS.agc)

---

## Two Radically Different Gimbal Actuators: LM `DPS` vs. CM `SPS`

Whenever a main engine—the Command/Service Module's `20,500 lbf` Service Propulsion System (`SPS`) or the Lunar Module's throttleable `1,050–10,500 lbf` Descent Propulsion System (`DPS`)—fires, even a tiny `1 cm` mismatch between the thrust vector and the spacecraft's shifting center of mass (`CG`) creates a huge disturbing torque. Relying solely on `100 lbf` RCS thrusters to fight main-engine CG offsets would exhaust RCS propellant rapidly. Both vehicles therefore gimballed their main engines—but with **completely different actuator physics and control algorithms** ([[REF-GNC-002]], [[REF-AGC-006]]):

| Feature | LM `DPS` Trim Gimbal (`Luminary099/TRIM_GIMBAL_CONTROL_SYSTEM.agc`) | CM `SPS` Hydraulic TVC (`Comanche055/TVCDAPS.agc`) |
| :--- | :--- | :--- |
| **Actuator Hardware** | Slow **electromechanical screw-jack** (`±6°` gimbal range, constant slew rate ~`0.2°/s`, **bang-off-bang** `±` drive!) | Fast **dual-redundant servo-hydraulic actuator** (`±4.5°`, proportional position command) |
| **AGC Interface** | Discrete bits **`CHAN12` bits 9–12** (`-P`, `+P`, `-R`, `+R` gimbal trim drive) | Incremental DAC error counters **`TVCPITCH` / `TVCYAW`** (`CHAN11` bits 13–14 counter release) |
| **Sample Rate** | `10 Hz` (`100 ms` alternating/coordinated with `RCS` on `T5RUPT`) | `25 Hz` per axis (`PITCHDAP` & `YAWDAP` alternating every **`20 ms`** = `50 Hz` `T5RUPT`!) |
| **Control Law** | **Time-optimal 3rd-order `NEGUSUM` switching function** (3-state: `+Drive`, `0`, `-Drive`) | **Linear sampled-data PID/lead-lag + 6th-order bending filter** (`FWDFLTR`) + **CG-offset tracker** |

## LM Descent Trim Gimbal (`GTS`) and Throttle Control

Look at `TRIM_GIMBAL_CONTROL_SYSTEM.agc` (`lines 56–62`) in `Luminary099`: because the DPS trim gimbal cannot jump to an arbitrary angle—it can only slew at constant acceleration/rate (`DRIVE ∈ {-1, 0, +1}`)—`GTS` implements a **minimum-time bang-bang third-order switching law** (`NEGUSUM`) over attitude error (`QDIFF`/`RDIFF`), angular rate (`OMEGA`), estimated offset acceleration (`ALPHA = AOSQ/R`), and gimbal authority `K` (`KQ`/`KR`):

$$\Delta = \operatorname{sgn}\!\left(\omega + \frac{\alpha |\alpha|}{2K}\right)$$
$$\text{NEGUSUM} = K e + \alpha\left(\Delta \omega + \frac{\alpha^2}{3K}\right) + \Delta K^{3/2} \sqrt{\Delta \omega + \frac{\alpha^2}{2K}}$$
$$\text{DRIVE} = -\operatorname{sgn}(\text{NEGUSUM})$$

Look closely at what `NEGUSUM` computes: `GTS` treats the gimbal slew rate itself as the derivative of angular acceleration ($\dot{\alpha} = \pm K$), steering both attitude error *and* engine-offset torque smoothly to zero (`e = 0, \omega = 0, \alpha = 0`) in minimum time with zero overshoot! Whenever `GTS` runs (`COTROLER`), it sets `QGIMTIMR` and `RGIMTIMR` to `200 ms` (`line 53`) as hardware runaway timers, while `PAXIS` continues controlling roll (`P`-axis) solely with RCS jets (a single engine cannot produce roll torque!). Meanwhile, **`THROTTLE_CONTROL_ROUTINES.agc`** (`pp. 793–797`) reads `ABDELV` (`SERVICER`), compares present thrust `FP` to guidance-desired thrust `FC` (`10%–94%` throttleable region plus fixed max thrust), and steps **`THRUST`** (`0055₈`) via `CHAN14` bit 4 (`THRUST DRIVE ACTIVITY`).

## CM `SPS` Thrust Vector Control (`TVCDAPS.agc`)

The Command/Service Module—especially when **docked to the Lunar Module** (`CSM/LM` stack, `DAPDATR1` configuration bits `14–13`)—faced a far stiffer, faster control problem (`20,500 lbf` SPS thrust acting across a `~30 ft` flexible docked tunnel!). In `Comanche055/TVCDAPS.agc` (`pp. 961–978`), MIT replaced slow `100 ms` switching with a **`50 Hz` (`20 ms`) alternating `PITCHDAP` / `YAWDAP` loop**:

1. **Incremental `CDU` Rate Integration (`PINTEGRL`):** Reads `CDUY`/`CDUZ`, rejects glitch spikes exceeding `2.33°/sample` (`RLIMTEST`), transforms gimbal rates into body-axis rates (`OMEGAYB`, `OMEGAZB`), and integrates body-axis rate error `OMEGAYC - OMEGAYB` against cross-product steering commands (`S40.8`) into `PERRB`/`YERRB`.
2. **6th-Order Digital Filter (`FWDFLTR`):** Passes `ERRBTMP` through three cascaded second-order biquad stages (`TMP1..TMP6`) with variable gain (`OPTVARK` scaled by `VARK` and `1/CONACC` from `TVCEXECUTIVE`) to stabilize rigid-body attitude while attenuating structural bending modes!
3. **CG-Offset Tracker (`PDELOFF` / `YDELOFF`):** A slow minor feedback loop tracks the steady-state gimbal trim angle needed to balance the shifting center of mass as SPS propellant burns, feeding `POFFSET` forward so the main attitude integrator doesn't have to carry a permanent bias error.
4. **Incremental Error Counter Output (`POUT`):** Writes `CMDTMP - PCMD` into `TVCPITCH`/`TVCYAW` (`OPTICS` DAC error counters), driving the analog hydraulic servo valves smoothly without resetting on software glitches.

---
**Navigation:** [[Table of Contents]] | [[Chapter 13 - Flight Control]] | Prev: [[RCS Phase-Plane Attitude and Jet Selection]] | Next: [[Control Loop Stability Sample Rates and Bending Modes]]
