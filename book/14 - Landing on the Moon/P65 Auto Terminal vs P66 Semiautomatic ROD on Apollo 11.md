---
title: P65 Auto Terminal vs P66 Semiautomatic ROD on Apollo 11
aliases:
  - P65 vs P66 on Apollo 11
  - P65 Auto Terminal Descent
  - P66 Rate of Descent
  - GUILDENSTERN
tags:
  - apollo
  - apollo-11
  - powered-descent
  - p65
  - p66
  - p67
  - rod
type: technical-note
chapter: 14
section: 14 - Landing on the Moon
systems:
  - AGC
  - PGNCS
  - DSKY
  - Apollo-LM
status: verified
order: 5
prev: "[[P64 Approach Phase and Landing Point Designator]]"
next: "[[Touchdown Engine Shutdown and Transcript Correlation]]"
sources:
  - REF-AGC-002
  - REF-NASA-001
  - REF-A11-001
  - REF-A11-002
---

# P65 Auto Terminal vs P66 Semiautomatic ROD on Apollo 11

---
**Navigation:** [[Table of Contents]] | [[Chapter 14 - Landing on the Moon]] | Prev: [[P64 Approach Phase and Landing Point Designator]] | Next: [[Touchdown Engine Shutdown and Transcript Correlation]]
**Related:** [[Apollo 11 Powered Descent]] | [[Powered Descent Guidance P63-P66]] | [[Apollo 11 Crew - Armstrong Aldrin Collins]]
**Sources & Docs:** [[REF-AGC-002]] | [[REF-NASA-001]] | [[REF-A11-001]] | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc)

---

One of the most persistent misconceptions in popular summaries of Apollo 11 is that the spacecraft automatically stepped through `P63`, `P64`, and `P65` before landing, or conversely that Armstrong switched the computer off entirely (`P67` or AGS) to land by hand. Primary flight code (`Luminary099`) and the *Apollo 11 Mission Report* (`MSC-00171`) prove a far more nuanced engineering story: `Luminary099` contained **three** terminal descent programs (`P65`, `P66`, and `P67`) monitored by a hardware-discrete state machine named `GUILDENSTERN` (`R13`), and Apollo 11 transitioned directly from `P64` to **`P66` (Semiautomatic Rate-of-Descent)**—never entering `P65` automatic terminal landing or `P67` manual throttle [[REF-NASA-001]], [[REF-A11-001]].

## How `GUILDENSTERN` (`R13`) Arbitrated Terminal Modes

Inside `SERVICER`, before `LUNLAND` entered `P63` or `P64`, `GUILDENSTERN` (`LUNAR_LANDING_GUIDANCE_EQUATIONS.agc` lines 144–226) polled three cockpit hardware inputs on every pass:
1. **Manual Throttle Discrete** (`CHAN30` `BIT5`): If set, `STARTP67` immediately switched `MODREG` to `67` (`WCHVERT = +10`, `WCHPHASE = 2`). In `P67` (`P67VERT`), the LGC stopped issuing throttle or attitude commands—computing only `VHORIZ` and `V06N60` displays while the Commander controlled throttle and attitude manually.
2. **Attitude-Hold Discrete** (`CHAN31` `BIT13`): Normally `BIT13` is `1` when in automatic `PGNCS` guidance. When the Commander switched the Attitude Control mode from `PGNS AUTO` to `ATT HOLD`, `BIT13` dropped to `0` (`STABL?` failed to branch to `GUILDRET`).
3. **Rate-of-Descent (`ROD`) Switch Counter** (`RODCOUNT`): A spring-loaded toggle switch (`INCR` / `DECR` on `CHAN16` bits 6 and 7) handled by interrupt trap `DESCBITS` (lines 1233–1238), incrementing or decrementing `RODCOUNT` by `±1` per click (nominally `±1 ft/s` per click).

If `ATT HOLD` was engaged *or* `RODCOUNT` was non-zero while not in `P67`, `GUILDENSTERN` entered `STARTP66` (`MODREG = 66`, `WCHVERT = 0`, `WCHPHASE = 2`) without the crew ever typing `V37E 66E` on the DSKY!

## `P65` Automatic Velocity Nulling vs. `P66` Rate-of-Descent (`ROD`)

| Attribute | `P65` (Automatic Terminal Descent) | `P66` (Semiautomatic Rate-of-Descent) | `P67` (Manual Descent) |
| :--- | :--- | :--- | :--- |
| **Entry Condition** | `EXTLOGIC` when `TTF/8 + TENDBRAK >= 0` in `P64` | `ATT HOLD` (`Chan 31 Bit 13 = 0`) or `ROD` click (`RODCOUNT != 0`) | Manual throttle discrete (`Chan 30 Bit 5 = 1`) |
| **`WCHVERT` Value** | `-2` (`CS TWO`) | `+0` | `+10` (`CAF TEN`) |
| **Loop Period** | `2.0 s` (via `SERVICER`) | **`1.0 s`** (`RODTASK` via `TWIDDLE` `1SEC`) | `2.0 s` (via `SERVICER`) |
| **Horizontal Control** | Automatic nulling of horizontal velocity (`V2FG - VGU`) | Crew tilts LM manually via ACA (`ATT HOLD`); LGC compensates thrust tilt | Crew manual attitude and manual throttle |
| **Vertical Control** | Automatic constant descent rate (`V2FG`) | Closed-loop throttle holds `VDGVERT` (`±1 ft/s` per `ROD` click) | Crew manual throttle lever |
| **Apollo 11 Usage** | **Not flown** (bypassed at ~400 ft) | **Flown to touchdown** (`102:43:22`–`102:45:40` GET) | **Not flown** |

Look closely at the two terminal control laws in `LUNAR_LANDING_GUIDANCE_EQUATIONS.agc`:

1. **`P65VERT` (Lines 917–923)**: Designed for a completely hands-off vertical descent beginning roughly 150 feet above the target (`TTF` near `TCGFVERT`), `P65` computed a simple first-order velocity-nulling acceleration:
   $$\mathbf{a}_{\text{CG}} = \frac{\mathbf{v}_{\text{2FG}} - \mathbf{v}_G}{\tau_{\text{VERT}}}$$
   where `V2FG` commanded zero horizontal velocity and a fixed vertical sink rate (~`-3 ft/s`), steering both attitude and throttle automatically to the surface.
2. **`P66VERTA` / `RODCOMP` (Lines 951–1123)**: `P66` freed the Commander to tilt the spacecraft manually with the hand controller (generating horizontal thrust to skim over boulders) while the LGC took over the high-workload throttle modulation at **twice the normal guidance rate (1 Hz)**. `P66VERTA` scheduled `RODTASK` every `1SEC` (`100` cs) via `TWIDDLE`, which spawned `RODCOMP` at priority `22`. `RODCOMP` converted `RODCOUNT` clicks into changes in desired vertical velocity `VDGVERT`, updated `HDOTDISP` from `PIPA` and gravity integration, and solved for the total thrust acceleration magnitude `/AFC/` needed to achieve the commanded vertical rate even as the pilot tilted the thrust vector off-vertical (`UNITX * CDU*NBSM` projected onto local vertical `14D`):
   $$a_{\text{FC}} = \frac{\left(\frac{\dot{h}_{\text{des}} - \dot{h}}{\tau_{\text{ROD}}} + g\right)}{\hat{\mathbf{x}}_{\text{NB}} \cdot \hat{\mathbf{r}}}$$
   plus a lag-compensation term using `DELVROD` and `LAG/TAU`, clamped cleanly between `MINFORCE / MASS` and `MAXFORCE / MASS` before calling `THROTTLE +3`.

> [!IMPORTANT]
> **Why `P66` Was Ideal for Apollo 11:** Trying to simultaneously judge horizontal drift over boulder fields through a small window *and* manually hold a 1.5-ton descent rate with a laggy throttle lever on Earth simulators proved exhausting. Splitting authority—human eyes and hand controller on horizontal tilt (`ATT HOLD`), computer 1 Hz closed-loop servo on vertical rate (`P66` `ROD`)—let Armstrong level off at ~250–300 feet altitude, fly horizontally across West Crater at 50–60 ft/s, arrest his forward drift over smooth regolith, and ease *Eagle* down at `-1` to `-2 ft/s` [[REF-NASA-001]], [[REF-A11-001]].

---
**Navigation:** [[Table of Contents]] | [[Chapter 14 - Landing on the Moon]] | Prev: [[P64 Approach Phase and Landing Point Designator]] | Next: [[Touchdown Engine Shutdown and Transcript Correlation]]
**Related:** [[Digital Autopilot]] | [[RCS Phase-Plane Attitude and Jet Selection]] | [[Apollo 11 Powered Descent]]
**Sources & Docs:** [[REF-AGC-002]] | [[REF-NASA-001]] | [[REF-A11-001]] | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc)
