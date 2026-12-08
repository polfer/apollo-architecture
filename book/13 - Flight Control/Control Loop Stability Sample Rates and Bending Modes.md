---
title: Control Loop Stability Sample Rates and Bending Modes
aliases:
  - DAP Stability
  - Bending Modes
  - Sample Rates
tags:
  - apollo
  - agc
  - flight-control
  - stability
  - bending-modes
type: technical-note
chapter: 13
section: 13 - Flight Control
systems:
  - AGC
  - PGNCS
  - Apollo-CM
  - Apollo-LM
status: verified
order: 5
prev: "[[DPS and SPS Thrust Vector Control Loops]]"
next: "[[Chapter 14 - Landing on the Moon]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-AGC-006
  - REF-GNC-002
---

# Control Loop Stability, Sample Rates, and Bending Modes

**Navigation:** [[Table of Contents]] | [[Chapter 13 - Flight Control]] | Prev: [[DPS and SPS Thrust Vector Control Loops]] | Next: [[Chapter 14 - Landing on the Moon]]
**Related:** [[Digital Autopilot Architecture Overview]] | [[DPS and SPS Thrust Vector Control Loops]] | [[T1 through T6 Timers and Counter Increments]]
**Sources & Docs:** [[REF-AGC-006]] | [[REF-GNC-002]] | [Comanche055 TVCDAPS.agc](../../reference/source/agc/Comanche055/TVCDAPS.agc) | [P-AXIS_RCS_AUTOPILOT.agc](../../reference/source/agc/Luminary099/P-AXIS_RCS_AUTOPILOT.agc)

---

## Choosing Sample Rates Under an 11.7 µs CPU Budget

In digital control theory, sampling faster is always easier for stability—phase lag from a zero-order hold scales as $\frac{1}{2} \omega T_s$, so doubling the sample period $T_s$ eats directly into phase margin. Yet every `T5RUPT` interrupt on the Block II AGC consumed **1 to 3 milliseconds** of `INHINT` CPU time (`10%–30%` of the processor if run at `100 Hz`!). MIT and Draper control engineers therefore tuned each autopilot's sample rate right near the minimum frequency required by the vehicle's rigid-body and structural bandwidths ([[REF-AGC-006]], [[REF-GNC-002]]):

| Control Loop | Sample Period (`T_s`) | Rate (`f_s`) | Engineering Rationale |
| :--- | :--- | :--- | :--- |
| **Guidance (`SERVICER` / `P40` / `P63`)** | `2.00 s` | `0.5 Hz` | Trajectory and gravity evolve over tens of seconds; outer loop generates slow attitude-rate commands |
| **LM RCS / `GTS` DAP (`Luminary099`)** | `100 ms` | `10 Hz` | Rigid-body LM bandwidth `< 1 Hz`; `T6RUPT` (`0.625 ms`) decouples pulse-width precision from `100 ms` cycle! |
| **CM RCS DAP (`Comanche055`)** | `100 ms` | `10 Hz` | Coast and slow rotational maneuvers |
| **CM `SPS` TVC (`Comanche055/TVCDAPS.agc`)** | `40 ms` / axis (`20 ms` alternating) | `25 Hz` / axis | Must stabilize high-thrust `SPS` + docked **`CSM/LM` bending modes (`~1.5–4 Hz`)** (`Nyquist = 12.5 Hz`) |
| **LM `TIME6` Thruster Cutoff (`T6RUPT`)** | `0.625 ms` tick | `1,600 Hz` | Ensures crisp `14 ms+` minimum-impulse limit cycling without waiting for the next `100 ms` `T5RUPT` |

Notice the genius of decoupling **decision rate (`10 Hz`)** from **actuation cutoff precision (`1,600 Hz`)** on the Lunar Module: by offloading thruster turn-off timing to `TIME6`, the LM got sub-millisecond impulse accuracy while paying only a `10 Hz` CPU tax for `TJETLAW` and rate estimation!

## Structural Bending Modes and Propellant Slosh (`TVCDAPS.agc`)

A spacecraft is not a rigid steel brick—especially when the Apollo Command/Service Module and Lunar Module are joined nose-to-nose at the docking tunnel (`~100,000 lb` total stack with a flexible neck!). Firing the `20,500 lbf` `SPS` engine excites two dangerous physical oscillations ([[REF-AGC-006]]):
1. **Structural Bending Modes:** When the `SPS` bell gimbals, the docked `CSM/LM` stack flexes like a beam (`first bending mode ~2 Hz`, second mode higher). Because the `IMU` sits inside the Command Module Equipment Bay, its `CDU`s measure *rigid-body rotation plus local structural bending angle*! If a simple high-gain PD controller feeds that `2 Hz` bending signal straight back into the hydraulic gimbal actuator, the actuator pumps energy *in phase* with the structural flex—causing catastrophic divergent bending oscillation!
2. **Propellant Slosh:** Tons of liquid hypergolic fuel/oxidizer slosh inside the SPS and DPS tanks (`~0.5–1 Hz`), shifting the instantaneous center of mass and adding lightly damped poles to the plant transfer function.

`Comanche055/TVCDAPS.agc` (`FWDFLTR` and `MIT_Colossus3_GSOP_Sec3_Digital_Autopilots`) solved both simultaneously via a **6th-order linear digital filter** (three cascaded bilinear/difference-equation second-order sections `TMP1..TMP6`) whose coefficients (`DAPDATR1` configuration-selected) were **gain-scheduled and notch-shaped** for four distinct vehicle configurations: `CSM-alone`, `CSM+LM` (docked), `CSM-heavy`, and `LM-ascent`! The notch poles provided **gain/phase stabilization** at the `1.5–4 Hz` structural bending frequencies without sacrificing low-frequency rigid-body phase margin (`~30°–45°`) or static stiffness against CG offset (`PDELOFF`).

Even more remarkably, astronauts and engineers could verify the closed-loop bending stability margins on orbit or during ground checkout using **`Verb 68` (`V68` / `TVCSTROKETEST.agc` -> `PSTROKER`/`HACK`)**, which injected a calibrated deterministic square/pulse waveform straight into the `SPS` gimbal actuator (`STROKER`) to measure structural damping directly!

## Computational Delay and Quantization Guardrails

Finally, two subtle digital-implementation effects received explicit defensive code in both `Luminary099` and `Comanche055`:
- **Transport Lag Compensation:** Because reading `CDUX/Y/Z` at the start of `T5RUPT` and outputting `CHAN5`/`CHAN6` or `TVCPITCH` at the end introduces a `1`–`2 ms` (or half-sample) computational delay—and because `DAP` filters run in fixed point—MIT modeled the exact Z-transform $z^{-1}$ delay in the `GSOP` stability proofs (`REF-AGC-006`) and staggered `PITCHDAP` and `YAWDAP` by `20 ms` (`1/2 TVCDT`) to flatten peak CPU load.
- **Slew-Rate Spike Rejection (`RLIMTEST`):** A transient `CDU` glitch or single-sample bit-flip differentiating across a `40 ms` step would produce a massive fake angular rate spike into `FWDFLTR`. `RLIMTEST` (`Comanche055/TVCDAPS.agc`, lines 158–166) explicitly clamps any single-sample `CDU` delta exceeding `2.33°` (`> 58°/s`) to zero before it can hit the bending filter—preventing a single sensor transient from slamming the `SPS` gimbal against its mechanical stops.

---
**Navigation:** [[Table of Contents]] | [[Chapter 13 - Flight Control]] | Prev: [[DPS and SPS Thrust Vector Control Loops]] | Next: [[Chapter 14 - Landing on the Moon]]
