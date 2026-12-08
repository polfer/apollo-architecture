---
title: Powered Descent Initiation and Landing Radar
aliases:
  - PDI and Landing Radar
  - IGNALG
  - Landing Radar Updates
tags:
  - apollo
  - apollo-11
  - powered-descent
  - pdi
  - landing-radar
  - servicer
type: technical-note
chapter: 14
section: 14 - Landing on the Moon
systems:
  - AGC
  - PGNCS
  - IMU
  - DSKY
  - Apollo-LM
status: verified
order: 2
prev: "[[Chapter 14 - Landing on the Moon]]"
next: "[[P63 Braking Phase Guidance]]"
sources:
  - REF-AGC-002
  - REF-NASA-001
  - REF-A11-002
---

# Powered Descent Initiation and Landing Radar

---
**Navigation:** [[Table of Contents]] | [[Chapter 14 - Landing on the Moon]] | Prev: [[Chapter 14 - Landing on the Moon]] | Next: [[P63 Braking Phase Guidance]]
**Related:** [[Rendezvous and Landing Radar]] | [[Battin Recursive Kalman Filter and Radar Updates]] | [[IMU and CDU]]
**Sources & Docs:** [[REF-AGC-002]] | [[REF-NASA-001]] | [THE_LUNAR_LANDING.agc](../../reference/source/agc/virtualagc-Luminary099/THE_LUNAR_LANDING.agc) | [SERVICER.agc](../../reference/source/agc/virtualagc-Luminary099/SERVICER.agc)

---

Before the Lunar Module Descent Propulsion System (DPS) could ignite at Powered Descent Initiation (`PDI`), `Luminary099` had to solve two interlocking problems: determining the exact ignition time `TIG` that aligned the spacecraft's orbital trajectory with the targeted landing-site polynomial, and continuously correcting the inertial state vector once the Landing Radar (`LR`) acquired the lunar surface.

## Pre-Ignition Targeting (`P63LM` and `IGNALG`)

When the Lunar Module Pilot selected `P63` via `V37E 63E`, control entered `P63LM` in [THE_LUNAR_LANDING.agc](../../reference/source/agc/virtualagc-Luminary099/THE_LUNAR_LANDING.agc). After writing a `PHASCHNG` restart checkpoint (`OCT 04024`, protecting Group 4) and invoking `R02BOTH` to verify IMU alignment and power status, `P63LM` initialized the `DVMON` thrust-monitoring thresholds (`DPSTHRSH`), set `WCHPHASE` to `-1` (`IGNALG`), cleared `FLPASS0` to `+0`, and cleared bit 14 of output channel `CHAN12` to remove the radar track-enable discrete. It then entered the [[The Mathematical Interpreter Virtual Machine|Interpreter]] (`FLAGORGY`) to clear `NOTHROTL`, `REDFLAG`, `LRBYPASS`, `P25FLAG`, and `RNDVZFLG`, while setting `MUNFLAG` so gravity routines selected lunar harmonics rather than Earth gravity.

In `IGNALG`, the LGC transformed the landing-site vector `RLS` from Moon-fixed coordinates (`RP-TO-R`) through `REFSMMAT` into the stable-member inertial frame (`LAND`), subtracted an estimated powered-flight duration `GUIDDURN` (`+66440` centiseconds, ~664.4 s) from `TLAND`, and integrated the coasting state vector forward via `LEMPREC`. Because `IGNALG` ran in coasting flight before ignition, it called `?GUIDSUB` (which executed `N = 3` passes of quadratic guidance `GUIDSUB` starting at `CALCRGVG`) to evaluate the horizontal downrange, crossrange, and radial velocity residuals relative to the desired braking target. `DDUMCALC` then formed a linearized Newton step:

$$\Delta t_{\text{ign}} = \frac{\frac{1}{16}(R_{\text{ign},z} - R_{\text{GU},2}) + 16\,R_{\text{GU},1}^2 K_{\text{ign},y} + (R_{\text{GU},0} - R_{\text{ign},x}) K_{\text{ign},x} + (\lVert \mathbf{V}_{\text{GU}} \rVert - V_{\text{ign}}) K_{\text{ign},v}}{2^{10}\left(V_{\text{GU},2} - 16\,V_{\text{GU},0} K_{\text{ign},x}\right)}$$

Until `ABS(DDUM) < DDUMCRIT` (`+8 B-28` cs), `IGNALG` repeatedly updated `TDEC1` and integrated the trajectory with `INTEGRVS` (capped at `NIGNLOOP = 40D` iterations, raising non-abortive alarm `01412` if exhausted). Once converged (`DDUMGOOD`), it subtracted `ZOOMTIME` (the ~26-second low-thrust trim phase before full throttle) to yield ignition time `TIG`, computed out-of-plane crossrange `OUTOFPLN`, and handed off to `R51P63` and `R60LEM` to slew *Eagle* into its burn attitude. At `P63SPOT3`, the software checked channel `CHAN33` bit 6 to confirm the Landing Radar antenna was physically cranked into Position 1 (pointing along the descent thrust axis); if not, it flashed checklist code `00500` (`GOPERF1`) asking the crew to reposition the antenna before jumping (`TC POSTJUMP`) to `BURNBABY`.

> [!NOTE]
> **Ignition Sequencing (`BURNBABY`):** In `BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc`, `Luminary099` first fired +X Reaction Control System (`RCS`) ullage thrusters to settle propellants, commanded DPS ignition at minimum (~10%) throttle for 26 seconds (`ZOOMTIME`) while the trim gimbal aligned the thrust vector through the center of mass, and then commanded `FLATOUT` (`4096` throttle pulses) to ramp the engine to full thrust for braking.

## `SERVICER` and `AVERAGE G` State Propagation

During powered flight, the [[Executive]] ran `SERVICER` every 2.0 seconds (triggered by a `WAITLIST` task `READACCS` that read and zeroed the three `PIPA` accelerometer counters `PIPAX`, `PIPAY`, `PIPAZ` on `TIME1`). `SERVICER` (`AVERAGE G`) converted accumulated $\Delta \mathbf{v}$ pulses into inertial velocity and position increments, adding gravitational acceleration `GDT/2` integrated over the two-second step:

$$\mathbf{r}_{k+1} = \mathbf{r}_k + \mathbf{v}_k \Delta t + \frac{1}{2}\Delta \mathbf{v}_{\text{PIPA}} \Delta t + \frac{1}{2}\mathbf{g}_{\text{eff}} \Delta t^2, \qquad \mathbf{v}_{k+1} = \mathbf{v}_k + \Delta \mathbf{v}_{\text{PIPA}} + \mathbf{g}_{\text{eff}} \Delta t$$

At the end of `SERVICER` (`SERVOUT`), control branched to `LUNLAND` inside [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc), placing a Group 3 restart checkpoint (`OCT 05023`, priority `21000` octal — just above `SERVICER`'s priority `20000`) so any hardware or software restart during guidance would resume the guidance pass immediately after the preserved `PIPA` read.

## Landing Radar (`LR`) Velocity and Altitude Incorporation

Inertial navigation alone could not overcome pre-PDI orbital state-vector uncertainties of several thousand feet in downrange position and tens of feet per second in altitude rate. At `P63` ignition, *Eagle* flew windows-up (face-up) with the Landing Radar beam pointed away from the Moon until the spacecraft pitched closer to vertical. As `SERVICER.agc` shows, once altitude fell below ~40,000 ft and velocity dropped below `2KFT/SEC` (`2,000 ft/s`), `SERVICER` enabled Landing Radar altitude (`LRHJOB`) and three-beam Doppler velocity (`LRVJOB`) sampling via [RADAR_LEADIN_ROUTINES.agc](../../reference/source/agc/virtualagc-Luminary099/RADAR_LEADIN_ROUTINES.agc).

```mermaid
flowchart TD
    PIPA["READACCS (Every 2.0 s via Waitlist)"] -->|"PIPAX/Y/Z deltas"| AVG["SERVICER / AVERAGE G"]
    LR["Landing Radar (4 beams: 3 Doppler V, 1 Alt)"] -->|"RADAREAD / RSTACK"| LRV["LRVJOB & LRHJOB (Prio 32)"]
    LRV -->|"Sensed vs Predicted Residual & Reasonableness Gate"| KWT["Weighting Curve W(V) in SERVICER.agc"]
    KWT -->|"Update GNUR / GNUV -> R1S / V1S"| AVG
    AVG -->|"SERVIDLE / SERVOUT"| LUNLAND["LUNLAND (P63-P67 Guidance, Prio 21)"]
```

In `SERVICER.agc` (lines 1330–1384), Landing Radar updates did **not** use a full $6 \times 6$ covariance Kalman matrix; instead, MIT engineers precomputed velocity-dependent scalar gains (`LRWVZ`, `LRWVFZ`, `LRVMAX`, `LRVF`, and `LRWVFF` for `P65`–`P67`) that linearly tapered the weight applied to the radar residual $\Delta \mathbf{v}_{\text{LR}} = \mathbf{v}_{\text{LR}} - \mathbf{v}_{\text{PGNCS}}$ between `LRVMAX` and `LRVF`, clamping to zero above `LRVMAX` and holding a constant weight below `LRVF`. Reasonableness tests checked radar data-good bits (`CHAN33`), antenna position (`Position 1` vs `Position 2` after pitch-over), and residual bounds before blending the radar reading into `GNUR` (radius) and `GNUV` (velocity).

On Apollo 11, *Eagle* began landing slightly fast downrange because residual cabin-atmosphere venting after undocking and subtle lunar mascon gravity anomalies shifted its trajectory roughly 4 nautical miles downrange of the planned center of Landing Site 2 (`Sea of Tranquility`). The Landing Radar locked onto altitude at ~35,000–39,000 ft (`102:38:22` GET), feeding `V06N68` (`DELTAH`, the difference between inertial altitude and radar-measured altitude) to the crew—who observed `DELTAH` at roughly `-2,900` ft before selecting `V57E` (`LR` updates enabled) and letting `SERVICER` smoothly converge the estimated altitude onto the true lunar surface [[REF-NASA-001]], [[REF-A11-001]].

---
**Navigation:** [[Table of Contents]] | [[Chapter 14 - Landing on the Moon]] | Prev: [[Chapter 14 - Landing on the Moon]] | Next: [[P63 Braking Phase Guidance]]
**Related:** [[Rendezvous and Landing Radar]] | [[Powered Descent Guidance Algorithm]] | [[Luminary099 Overview]]
**Sources & Docs:** [[REF-AGC-002]] | [[REF-NASA-001]] | [SERVICER.agc](../../reference/source/agc/virtualagc-Luminary099/SERVICER.agc) | [RADAR_LEADIN_ROUTINES.agc](../../reference/source/agc/virtualagc-Luminary099/RADAR_LEADIN_ROUTINES.agc)
