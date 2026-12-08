---
title: P64 Approach Phase and Landing Point Designator
aliases:
  - P64 Approach Phase
  - Landing Point Designator
  - LPD
  - REDESIG
tags:
  - apollo
  - apollo-11
  - powered-descent
  - p64
  - lpd
  - hci
type: technical-note
chapter: 14
section: 14 - Landing on the Moon
systems:
  - AGC
  - PGNCS
  - DSKY
  - Apollo-LM
status: verified
order: 4
prev: "[[P63 Braking Phase Guidance]]"
next: "[[P65 Auto Terminal vs P66 Semiautomatic ROD on Apollo 11]]"
sources:
  - REF-AGC-002
  - REF-A11-002
  - REF-NASA-001
  - REF-A11-001
---

# P64 Approach Phase and Landing Point Designator

---
**Navigation:** [[Table of Contents]] | [[Chapter 14 - Landing on the Moon]] | Prev: [[P63 Braking Phase Guidance]] | Next: [[P65 Auto Terminal vs P66 Semiautomatic ROD on Apollo 11]]
**Related:** [[Landing Point Designator]] | [[Hardware Interrupt Sources and RUPT Priority]] | [[Apollo 11 Crew - Armstrong Aldrin Collins]]
**Sources & Docs:** [[REF-AGC-002]] | [[REF-A11-002]] | [[REF-NASA-001]] | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc)

---

At the end of the `P63` braking phase—when `TTF/8 + TENDBRAK` became positive in `EXTLOGIC` (`LUNAR_LANDING_GUIDANCE_EQUATIONS.agc` lines 702–719)—`Luminary099` incremented `WCHPHASE` from `0` to `1` (`APPRQUAD`), reset the pass counter `FLPASS0` to zero, and entered `STARTP64`. Physically, this transition occurred at "high gate" (around 7,500 ft altitude, roughly 2 minutes prior to targeted touchdown), when the Lunar Module pitched upright toward a vertical-ish attitude so Commander Neil Armstrong could see the lunar terrain ahead through his triangular forward window for the first time.

## Entering `P64` and Window Pointing (`EXNORM`)

`STARTP64` (`LUNAR_LANDING_GUIDANCE_EQUATIONS.agc` lines 269–278) switched `MODREG` to `64` (`TC NEWMODEX`), added `DELTTFAP` to `TTF/8TMP` to shift the time-to-go origin to the new approach target (`RGU`, `VDG`, `ADG` indexed by `TARGTDEX = 34₈`), cleared `REDFLAG`, and set `BIT12` of output channel `CHAN13` to **enable hardware interrupt `RUPT10`**—the dedicated Landing Point Designator (`LPD`) redesignation trap (`PITFALL`).

Because the descent engine only throttles magnitude and must vector the spacecraft itself to direct horizontal thrust, `P64` faced an attitude-scheduling constraint: the thrust vector $\mathbf{a}_{\text{FC}}$ fixes the LM $+X$ axis, leaving one degree of rotational freedom (yaw/roll around the thrust axis) free to aim the Commander's window toward the landing site! During `P63` (`EXBRAK`), the window vector `UNWC/2` had simply been `UNIT(R)` (keeping the S-band and radar geometry aligned); during `P64` (`EXNORM`, lines 758–807), `Luminary099` instead computed `UNWC/2 = UNIT(LAND - R)` blended smoothly with `CG +14` (the guidance out-of-plane vector) whenever the angle between the thrust axis `XNBPIP` and the line of sight lay between `PROJMIN` ($\sin 15^\circ / 8$) and `PROJMAX` ($\sin 25^\circ / 8$). The Digital Autopilot (`FINDCDUW`) then steered the LM so the Commander's window remained pointed squarely at the computer's intended landing point.

## The Landing Point Designator (`LPD`) and `V06N64`

Inside the Lunar Module, the Commander's left-hand forward window was etched with two graduated reticle scales aligned along his line of sight. By looking down through the matching angle numbers on the inner and outer panes to avoid parallax error, Armstrong could read the exact spot on the lunar surface toward which `Luminary099` was flying. To supply that angle in real time, `RGVGCALC` (lines 473–490) computed:

$$\theta_{\text{LPD}} = \arcsin\!\left(\text{unit}(\mathbf{r} - \mathbf{r}_{\text{LAND}}) \cdot \hat{\mathbf{x}}_{\text{NB}}\right)$$

converted it to degrees (`LOOKANGL`), and displayed it via `P64DISPS` (`V06N64`, flashing until the crew pressed `PROCEED` to set `REDFLAG` and enable redesignations):

| DSKY Register | Variable | Meaning During `P64` (`V06N64`) |
| :--- | :--- | :--- |
| **R1** | `LOOKANGL` (upper) / `TREDES` | LPD depression angle (`XX` degrees, plus remaining redesignation time) |
| **R2** | `ALT` / `HDOTDISP` | Altitude rate (`-XXX.X` ft/s) |
| **R3** | `RANGEDSP` / `HCALC1` | Altitude above landing site (`XXXX` ft) |

## Hand-Controller Redesignation (`PITFALL` and `REDESIG`)

If Armstrong looked through the `LPD` reticle at 42 degrees and saw craters or boulders at the computer's target, he could nudge the Attitude Controller Assembly (`ACA`) hand controller forward, backward, left, or right without leaving automatic guidance. Each discrete click on input channel `CHAN31` (`ALL4BITS = OCT 00063`: bits 1, 2, 5, 6) fired `RUPT10`, jumping from fixed-fixed `4050₈` (`INTERRUPT_LEAD_INS.agc` lines 86–89) to `PITFALL` (`LUNAR_LANDING_GUIDANCE_EQUATIONS.agc` lines 1140–1223):

```mermaid
sequenceDiagram
    participant Crew as "ACA Hand Controller"
    participant HW as "Chan 31 & RUPT10"
    participant PIT as "PITFALL / REDESMON"
    participant GUID as "REDESIG (P64 Pass)"

    Crew->>HW: Deflect ACA (pitch/roll click)
    HW->>PIT: Trigger RUPT10 -> PITFALL
    PIT->>PIT: Read ~CHAN31 & ALL4BITS -> ELVIRA
    PIT->>PIT: Schedule REDESMON via TWIDDLE (5 cs)
    PIT->>PIT: REDESMON polls Chan 31 every 7 cs via VARDELAY until released
    PIT->>PIT: COUNT'EM increments AZINCR1 (+-2 deg) or ELINCR1 (+-0.5 deg)
    PIT->>HW: Re-enable RUPT10 (Chan 13 Bit 12)
    GUID->>GUID: Apply AZINCR / ELINCR rotation to UNIT(LAND - R), update LAND
```

Notice the elegance of `PITFALL` and `REDESMON` (`COUNT'EM`):
- **Debounce in Software**: When `PITFALL` fires, `RUPT10` is inhibited by hardware until `REDESMON` finishes polling `CHAN31` every 7 centiseconds (`VARDELAY`). Once the crew releases the stick (`ELVIRA == 0`, `L != 0`), `COUNT'EM` checks that the crew is not in Attitude Hold (`BIT13` of `CHAN31`) and adds `ELEACH = .00873 rad` (**0.5°** in elevation) or `AZEACH = .03491 rad` (**2.0°** in azimuth) to `ELINCR1` / `AZINCR1`.
- **Safe Boundary Clamping**: On the next two-second `P64` guidance pass, `REDESIG` (lines 344–417) shifts `UNIT(LAND - R)` by `ELINCR` and `AZINCR`, clamps the depression angle against `DEPRCRIT` so the crew cannot redesignate straight onto the horizon, and reprojects the line-of-sight vector onto the lunar sphere radius `/LAND/` to produce the updated target `LAND`.

On Apollo 11, Armstrong saw the `LPD` pointing directly toward a football-field-sized crater ("West" Crater) surrounded by large boulders. Rather than iteratively redesignating further downrange in `P64`—while `TREDES` counted down toward zero and fuel margin grew tight—he used `LPD` redesignation briefly (commanding `PROCEED` on `V06N64` and nudging the target) and then, at `102:43:22` GET (roughly 400 feet altitude), switched out of `P64` automatic approach into `P66` semiautomatic Rate-of-Descent mode to fly horizontally past the crater by eye [[REF-NASA-001]], [[REF-A11-001]].

---
**Navigation:** [[Table of Contents]] | [[Chapter 14 - Landing on the Moon]] | Prev: [[P63 Braking Phase Guidance]] | Next: [[P65 Auto Terminal vs P66 Semiautomatic ROD on Apollo 11]]
**Related:** [[Landing Point Designator]] | [[Hardware Interrupt Sources and RUPT Priority]] | [[PINBALL DSKY Monitor]]
**Sources & Docs:** [[REF-AGC-002]] | [[REF-A11-002]] | [[REF-A11-001]] | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc)
