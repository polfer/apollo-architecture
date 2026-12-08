---
title: Trans-Earth Injection and Atmospheric Reentry Guidance
aliases:
  - TEI and Reentry Guidance
  - Comanche055 P61-P67
  - Atmospheric Reentry
tags:
  - apollo
  - apollo-11
  - tei
  - reentry
  - comanche055
  - p30
  - p61
  - p64
  - p67
type: technical-note
chapter: 16
section: 16 - Ascent and Rendezvous
systems:
  - AGC
  - PGNCS
  - IMU
  - DSKY
  - Apollo-CM
  - Ground
status: verified
order: 5
prev: "[[Docking and Comanche055 CM Coordination]]"
next: "[[Chapter 17 - The Abort Guidance System]]"
sources:
  - REF-AGC-001
  - REF-NASA-001
  - REF-A11-001
---

# Trans-Earth Injection and Atmospheric Reentry Guidance

---
**Navigation:** [[Table of Contents]] | [[Chapter 16 - Ascent and Rendezvous]] | Prev: [[Docking and Comanche055 CM Coordination]] | Next: [[Chapter 17 - The Abort Guidance System]]
**Related:** [[Comanche055 Overview]] | [[DPS and SPS Thrust Vector Control Loops]] | [[Apollo Command and Service Module]]
**Sources & Docs:** [[REF-AGC-001]] | [[REF-NASA-001]] | [P30,P37.agc](../../reference/source/agc/virtualagc-Comanche055/P30,P37.agc) | [P61-P67.agc](../../reference/source/agc/virtualagc-Comanche055/P61-P67.agc) | [REENTRY_CONTROL.agc](../../reference/source/agc/virtualagc-Comanche055/REENTRY_CONTROL.agc)

---

Returning from the Moon required two radically different regimes of `Comanche055` guidance: an impulsive Trans-Earth Injection (`TEI`) burn behind the Moon executed out of radio contact with Houston, followed sixty hours later by a hypersonic lifting atmospheric reentry that had to thread a $2^\circ$-wide entry corridor at Mach 36 without burning up or skipping back into space.

## Trans-Earth Injection (`P30` and `P40` SPS Burn)

On Apollo 11 (`MSC-00171` Table 3-I), `TEI` occurred behind the lunar farside on Revolution 31 at **`135:23:42.3` GET** (`~04:55:42` UTC, July 22, 1969) with *Columbia* out of MSFN line-of-sight [[REF-NASA-001]]. Prior to loss of signal, Mission Control uplinked the ground-computed `RTCC` maneuver PAD (`TIG` and three-axis local-vertical $\Delta \mathbf{v}$). The Command Module Pilot keyed those parameters into **`P30` (External $\Delta v$ Targeting)** in [P30,P37.agc](../../reference/source/agc/virtualagc-Comanche055/P30,P37.agc), which integrated the CSM state vector to `TIG`, displayed predicted apogee, perigee, $\Delta v$ magnitude, and middle gimbal angle (`V16N45`), and handed off to `P40` (`P40-P47.agc`) to slew the spacecraft and fire the 20,500-lbf Service Propulsion System (`SPS`) for ~150 seconds under `TVCDAPS` gimbal steering.

## The `P61`–`P67` Atmospheric Reentry Pipeline (`Comanche055`)

Approaching Earth at ~36,194 ft/s (`11.03 km/s`), *Columbia* executed `P61` through `P67` in [P61-P67.agc](../../reference/source/agc/virtualagc-Comanche055/P61-P67.agc) and [REENTRY_CONTROL.agc](../../reference/source/agc/virtualagc-Comanche055/REENTRY_CONTROL.agc) (`CM_ENTRY_DIGITAL_AUTOPILOT.agc`):

```mermaid
flowchart TD
    P61["P61: Entry Preparation (S61.2 predicts GMAX, VPRED, GAMMAEI, TTE)"] --> P62["P62: CM/SM Separation & Pre-Entry Trim Attitude"]
    P62 --> P63["P63: Initialization & Hold Entry Attitude to 0.05 g"]
    P63 -->|"Sensed drag >= 0.05 g"| P64["P64: Post-0.05g Constant Drag / Transition"]
    P64 -->|"Upcontrol / Ballistic Exit Phase"| P65["P65: Upcontrol (Skip-Out Modulation)"]
    P65 -->|"Keplerian Ballistic Arc"| P66["P66: Ballistic Phase & Final Range Steering"]
    P64 -->|"Direct Entry (No Skip)"| P67["P67: Final Phase (V < 1,000 ft/s -> Drogue & Main Chutes)"]
    P66 --> P67
```

Inspecting `P61-P67.agc` shows how each program transitioned cleanly as aerodynamic drag climbed and subsided:
- **`P61` (`Entry Preparation`, lines 79–162)**: Checked IMU orientation (`S61.1`, raising `01426` / `01427` if IMU axes were misaligned by $>30^\circ$ from $\mathbf{v} \times \mathbf{r}$), called `S61.2` (`TFFCONIC`, `FISHCALC` Fischer Earth ellipsoid model) to predict peak deceleration `GMAX`, entry velocity `VPRED`, flight-path angle `GAMMAEI` at 400,000 ft (`V06N60`), and range/time to the Entry Monitor System `0.05 g` interface (`V06N63`), and accepted splashdown latitude/longitude (`LAT(SPL)`, `LNG(SPL)`) and `HEADSUP` (`+1` lift down / `-1` lift up).
- **`P62` (`CM/SM Separation & Reorientation`, lines 187–290)**: Initiated `CM/POSE` and `AVERAGE G` (`S61.1`), flashed `OCT 41` (`GOPERF1R`) requesting pyrotechnic CM/SM separation, disabled the Service Module RCS DAP (`CM/DAPON`), enabled the CM Entry DAP, and commanded roll (`ROLLC = 0°` or `180°`), trim angle of attack (`ALFACOM = ALFAPAD`, ~`-20°` offset center-of-gravity lift), and zero sideslip (`BETACOM = 0`).
- **`P63` (`Entry Initialization`, lines 293+)**: Held the entry attitude until `PIPA` accelerometers sensed `0.05 g` aerodynamic drag (`195:03:06` GET), starting closed-loop range control.
- **`P64`–`P66` (`Drag Modulation by Roll`, `REENTRY_CONTROL.agc`)**: Because the Apollo Command Module had **no aerodynamic flaps or throttleable retro-rockets**, `Comanche055` controlled downrange distance and crossrange error solely by **rotating the fixed lift vector around the velocity vector (`ROLLC`)** using the CM's Reaction Control System roll jets! Rolling lift-up extended range (`L/D ≈ 0.30`); rolling lift-down pulled the capsule deeper into the atmosphere to shed energy; rolling left/right steered crossrange (`XRNGERR` vs `DNRNGERR` on `V06N66`, with periodic roll reversals keeping crossrange error bounded).
- **`P67` (`Termination`, lines 458–525)**: Triggered when Earth-relative velocity dropped below **`1,000 ft/s`**, displaying final roll command and splashdown range/lat/long (`V16N67`), disabling the Entry DAP (`CM/FLAGS`), and returning to `P00` (`GOTOPOOH`) for drogue and main parachute deployment—culminating in Apollo 11 splashdown in the Pacific Ocean at `195:18:35` GET (`16:50:35` UTC, July 24, 1969), roughly 1.7 nautical miles from the aimpoint [[REF-NASA-001]].

---
**Navigation:** [[Table of Contents]] | [[Chapter 16 - Ascent and Rendezvous]] | Prev: [[Docking and Comanche055 CM Coordination]] | Next: [[Chapter 17 - The Abort Guidance System]]
**Related:** [[Chapter 17 - The Abort Guidance System]] | [[Comanche055 Overview]] | [[Ground Computing RTCC and MSFN Integration]]
**Sources & Docs:** [[REF-AGC-001]] | [[REF-NASA-001]] | [[REF-A11-001]] | [P30,P37.agc](../../reference/source/agc/virtualagc-Comanche055/P30,P37.agc) | [P61-P67.agc](../../reference/source/agc/virtualagc-Comanche055/P61-P67.agc)
