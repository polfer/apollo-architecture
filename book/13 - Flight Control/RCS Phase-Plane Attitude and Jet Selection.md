---
title: RCS Phase-Plane Attitude and Jet Selection
aliases:
  - RCS Phase Plane
  - TJETLAW
  - Jet Selection Logic
tags:
  - apollo
  - agc
  - flight-control
  - dap
  - rcs
type: technical-note
chapter: 13
section: 13 - Flight Control
systems:
  - AGC
  - PGNCS
  - Apollo-CM
  - Apollo-LM
status: verified
order: 3
prev: "[[Digital Autopilot Architecture Overview]]"
next: "[[DPS and SPS Thrust Vector Control Loops]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-AGC-006
  - REF-GNC-002
---

# RCS Phase-Plane Attitude and Jet Selection

**Navigation:** [[Table of Contents]] | [[Chapter 13 - Flight Control]] | Prev: [[Digital Autopilot Architecture Overview]] | Next: [[DPS and SPS Thrust Vector Control Loops]]
**Related:** [[Digital Autopilot Architecture Overview]] | [[T1 through T6 Timers and Counter Increments]] | [[Control Loop Stability Sample Rates and Bending Modes]]
**Sources & Docs:** [[REF-GNC-002]] | [[REF-AGC-006]] | [TJET_LAW.agc](../../reference/source/agc/Luminary099/TJET_LAW.agc) | [Q_R-AXIS_RCS_AUTOPILOT.agc](../../reference/source/agc/Luminary099/Q_R-AXIS_RCS_AUTOPILOT.agc) | [RCS_FAILURE_MONITOR.agc](../../reference/source/agc/Luminary099/RCS_FAILURE_MONITOR.agc)

---

## Bang-Bang Control in the $(e, \dot{e})$ Phase Plane

Reaction Control System (`RCS`) hypergolic thrusters (`100 lbf` each on the LM, `16` jets in `4` quads) cannot be throttled smoothly—they are strictly **on or off**. If you drive an on-off thruster with a naive linear PID signum (`if error > 0 fire_neg`), the spacecraft chatters violently back and forth across zero error, burning through its RCS propellant budget in minutes.

Apollo's solution—implemented in `Luminary099/TJET_LAW.agc` (`pages 1460–1469`, designed by R. D. Goss and P. S. Weissman) and `Comanche055/RCS-CSM_DIGITAL_AUTOPILOT.agc`—is **minimum-fuel phase-plane switching control** across attitude error $e$ and error rate $\dot{e}$ (`EDOT`) ([[REF-GNC-002]], [[REF-AGC-006]]).

Under constant angular acceleration $\pm \alpha$ from an RCS thruster pair, a rigid body's trajectory in the $(e, \dot{e})$ plane obeys the kinematic parabola:
$$e - e_0 = -\frac{\dot{e}^2}{2\alpha} \quad \Longrightarrow \quad e + \frac{\dot{e}|\dot{e}|}{2\alpha} = \text{const}$$

Plotting $\dot{e}$ on the vertical axis against $e$ on the horizontal axis partitions the state space into **coast zones** (inside a selectable deadband `DB`, either $\pm 0.3^\circ$ tight or $\pm 5.0^\circ$ wide `MAXDB`) and **fire zones** bounded by parabolic switching curves!

![[RCS-Phase-Plane-Deadband-Control.svg|650]]
**Figure 13.1:** RCS attitude control phase plane $(e, \dot{e})$ illustrating the deadband coast corridor (`±DB`), parabolic braking/target switching boundaries (`FIREFCT`), and limit-cycle drift trajectory minimizing thruster propellant consumption. *Provenance:* Freshly authored architectural diagram grounded in `Luminary099/TJET_LAW.agc` and `MIT_Colossus3_GSOP_Sec3_Digital_Autopilots`, see [[REF-IMG-021]].

## Inside `TJETLAW`: `U`/`V` Axes, Zones 1–5, and Firing-Time Formulas

On the Lunar Module, the four RCS quads sit at $45^\circ$ to the pitch (`Q`) and yaw (`R`) axes! Rather than firing two orthogonal axes inefficiently, `Q_R-AXIS_RCS_AUTOPILOT.agc` (`ROT-TOUV`, line 58) transforms `(Q, R)` errors and rates by $45^\circ$ into the physical jet axes **`(U, V)`** (`P`, `U`, `V` indexed by `AXISCTR = -1, 0, +1`), allowing a single diagonal jet pair to torque directly along `U` or `V`!

For each axis (`P`, `U`, `V`), `TJETLAW` (`TJET_LAW.agc`, lines 84–300):
1. **Symmetry Folding (`NEGEDOT`):** If $\dot{e} \le 0$, `TJETLAW` negates both $e$ and $\dot{e}$ and flips `ROTSENSE` negative so all subsequent parabolic curves only need to handle the upper half-plane ($\dot{e} > 0$)!
2. **Large-Error Fallback (`RUFLAW1..3`):** If $|e| \ge \pi/16$ rad ($11.25^\circ$) or $|\dot{e}| \ge \pi/32$ rad/s ($5.625^\circ/\text{s}$), `TJETLAW` branches to simplified saturated firing laws (`RUFLAW`) to avoid fixed-point scaling overflow.
3. **Jet-Count Selection (`MAXJETS` vs. `SENSTEST`):** Normally uses 2-jet minimum-impulse couples (`NUMBERT`), stepping up to 4-jet maximum authority if error exceeds `FIREDB + 3°` (`-3DEG`, line 150) or if `SENSETYP` (translation coupling preference) requires it.
4. **Switching Function (`FIREFCT`, lines 170–192):**
   $$\text{FIREFCT} = -e - \frac{\dot{e}^2}{2 a_{\text{net1}}} - \text{FIREDB}$$
   - If $\text{FIREFCT} \le 0$ (**Zones 1, 2, 3**): The spacecraft is outside or crossing the braking parabola toward $+e$ -> **fire negative torque** to stop or reverse toward the deadband.
   - If $\text{FIREFCT} > 0$, `TJETLAW` checks the opposite boundary $e + \frac{\dot{e}^2}{2 a_{\text{coast}}} + \text{COASTDB}$:
     - If positive (**Zone 4**): **Coast** (set `TJET = 0`, unless jets are already firing toward the target parabola/strip in `JETSON`/`DRIFT/ON`, preventing thruster chatter).
     - If negative (**Zone 5**): Compute `HH` and `TTOAXIS` and apply one of three pulse durations:
       - $T_{\text{jet}} \le 50\text{ ms}$ -> `FORMULA1`: $T_{\text{jet}} = \frac{H}{0.025 + t_{\text{axis}}}$
       - $50 < T_{\text{jet}} \le 150\text{ ms}$ -> `FORMULA2`
       - $T_{\text{jet}} > 150\text{ ms}$ -> **`FULLTIME = 250 ms`** (`BIT11` at `4 s` scale), guaranteeing continuous firing past the next `100 ms` `T5RUPT` control sample period (`CSP`) without any thruster off-blink!

## `TIME6` Multiplexing and Live Jet-Failure Reconfiguration

Once `TJETLAW` produces signed firing times `TJP`, `TJU`, and `TJV`, **`JTLST`** schedules the `CHAN5` (`PYJETS` = `U/V/X` jets) and `CHAN6` (`ROLLJETS` = `P` jets) bit patterns into **`TIME6`**, **`T6NEXT`**, and **`T6FURTHA`** (`T6-RUPT_PROGRAMS.agc`), turning jets on immediately and letting `1600 Hz` `T6RUPT` snap each axis off cleanly to **`0.625 ms` resolution** (minimum impulse ~`14 ms` valve response!).

What if an RCS thruster leaks or freezes and the astronauts close one of the 8 propellant isolation switches on the cabin panel? **`RCS_FAILURE_MONITOR.agc`** (`pp. 190–192`, attached to **`T4RUPT`** every `480 ms`) reads **`CHAN32` bits `1–8`**, compares them against **`PVALVEST`**, maps the disabled pair via `5FAILTAB`/`6FAILTAB` into **`CH5MASK`** and **`CH6MASK`**, and spawns **`1/ACCJOB`** (`PRIO27`) to recompute `1/J` and the `TJETLAW` switching curves automatically—adapting the autopilot in under half a second to asymmetrical single-jet or half-couple operation!

---
**Navigation:** [[Table of Contents]] | [[Chapter 13 - Flight Control]] | Prev: [[Digital Autopilot Architecture Overview]] | Next: [[DPS and SPS Thrust Vector Control Loops]]
