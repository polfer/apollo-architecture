---
title: Touchdown Engine Shutdown and Transcript Correlation
aliases:
  - Apollo 11 Touchdown
  - P68 Landing Confirmation
  - Landing Analog Displays
tags:
  - apollo
  - apollo-11
  - powered-descent
  - touchdown
  - p68
  - transcripts
type: technical-note
chapter: 14
section: 14 - Landing on the Moon
systems:
  - AGC
  - PGNCS
  - DSKY
  - Apollo-LM
  - Ground
status: verified
order: 6
prev: "[[P65 Auto Terminal vs P66 Semiautomatic ROD on Apollo 11]]"
next: "[[Chapter 15 - The Apollo 11 Computer Alarms]]"
sources:
  - REF-AGC-002
  - REF-NASA-001
  - REF-A11-001
---

# Touchdown Engine Shutdown and Transcript Correlation

---
**Navigation:** [[Table of Contents]] | [[Chapter 14 - Landing on the Moon]] | Prev: [[P65 Auto Terminal vs P66 Semiautomatic ROD on Apollo 11]] | Next: [[Chapter 15 - The Apollo 11 Computer Alarms]]
**Related:** [[Apollo 11]] | [[Apollo 11 Powered Descent]] | [[Apollo 11 Crew - Armstrong Aldrin Collins]]
**Sources & Docs:** [[REF-AGC-002]] | [[REF-NASA-001]] | [[REF-A11-001]] | [LANDING_ANALOG_DISPLAYS.agc](../../reference/source/agc/virtualagc-Luminary099/LANDING_ANALOG_DISPLAYS.agc) | [THE_LUNAR_LANDING.agc](../../reference/source/agc/virtualagc-Luminary099/THE_LUNAR_LANDING.agc) | [MSC-00171_Apollo_11_Mission_Report.pdf](../../reference/documents/MSC-00171_Apollo_11_Mission_Report.pdf)

---

During the final minute of `P66` terminal flight, neither Armstrong nor Aldrin looked down at the DSKY inside the cockpit; Armstrong watched the lunar surface out the forward window while Aldrin read altitude, altitude rate, and horizontal velocity aloud from the panel meters driven by `LANDING_ANALOG_DISPLAYS.agc` (`R10`). Correlating `Luminary099`'s analog display driver, engine-shutdown logic, and post-touchdown `P68` confirmation against the *Apollo 11 Mission Report* (`MSC-00171`) and air-to-ground voice transcript reconstructs the exact hardware-software handshake at Tranquility Base.

## Cockpit Analog Displays (`LANDING_ANALOG_DISPLAYS.agc` / `R10`)

While `RODCOMP` throttled the DPS at 1 Hz and `VERTDISP` updated DSKY `V06N60` (`VHORIZ`, `HDOTDISP`, `HCALC1`), [LANDING_ANALOG_DISPLAYS.agc](../../reference/source/agc/virtualagc-Luminary099/LANDING_ANALOG_DISPLAYS.agc) ran `LANDISP` (`R10`) at **4 Hz** (alternating altitude rate `ALTROUT` and altitude `ALTOUT` every 0.25 s, plus updating forward/lateral velocity cross-pointer meters `FORVMETR` and `LATVMETR`). Notice lines 59–93 and 191–250 of `LANDING_ANALOG_DISPLAYS.agc`:
- Because `SERVICER` only updated `V` and `R` every 2.0 seconds, `SPEEDRUN` extrapolated velocity `VVECT` between `SERVICER` passes using `PIPAX/Y/Z` plus `GDT/2 * (TIME1 - PIPTIME)`!
- `ARCOMP` computed the dot product `RUNIT . VVECT`, converted it to `0.5 ft/s` per bit (`ALTRATE`), and wrote it to the `ALTM` output register (`CHAN14` `BIT2 = 1`, `BIT3 = 1`) to drive the LM's analog altitude/altitude-rate tape meter.
- Every alternate 0.25 s pass (`ALTOUT`), `LANDISP` extrapolated altitude `ALTSAVE` using `ALTRATE` and wrote unsigned 15-bit range data with `BIT2 = 0`.
- When Aldrin called out *"40 feet, down 2 1/2. Picking up some dust. 30 feet, 2 1/2 down. Faint shadow. 4 forward. Drifting to the right a little,"* he was reading the `R10` tape meter and cross-pointer needles fed directly by `LANDISP` and `RODCOMP` [[REF-A11-001]].

## Chronological Correlation of Apollo 11 Powered Descent (`MSC-00171` & `Luminary099`)

| Approximate GET | Mission Event | Flight Transcript / `MSC-00171` Fact | Active `Luminary099` Code |
| :--- | :--- | :--- | :--- |
| **`102:33:05`** | Powered Descent Initiation (`PDI`) | DPS ignites at 10% trim thrust (`ZOOMTIME`), ramps to full thrust at +26 s | `P63LM` -> `BURNBABY` (`WCHPHASE = 0`), `FLATOUT` |
| **`102:38:22`** | `1202` Alarm #1 | *"Program Alarm... It's a 1202."* (`NO CORE SETS AVAILABLE`) | `EXECUTIVE` -> `BAILOUT1` -> `GOPROG` (`P63` restarts) |
| **`102:38:48`** | Landing Radar Lock-on | Altitude lock (~35,000–39,000 ft); `V06N68` `DELTAH` ~ `-2,900` ft; `V57E` updates state | `RADAR_LEADIN_ROUTINES` -> `SERVICER` (`LRHJOB`/`LRVJOB`) |
| **`102:39:02`** | `1202` Alarm #2 | Second `1202` alarm; Bales/Garman confirm `GO` | `EXECUTIVE` -> `BAILOUT1` -> `RESTARTS_ROUTINE` |
| **`102:41:32`** | High Gate (`P64` Entry) | LM enters `P64` (`MSC-00171` Table 5-1); pitches upright with `LPD` displaying target angle toward West Crater | `EXTLOGIC` -> `STARTP64` (`WCHPHASE = 1`), `EXNORM`, `PITFALL` |
| **`102:42:18`–`102:42:58`** | `1201` & `1202` Alarms #3–#5 | `1201` alarm (`102:42:18` GET) followed by `1202` alarms during `P64` approach | `FINDVAC2` (`1201`) / `NOVAC2` (`1202`) -> `BAILOUT1` |
| **`102:43:22`** | Switch to `P66` (`ROD`) | Enter `P66` (`MSC-00171` Table 5-1); Armstrong takes `ATT HOLD` (~400 ft) to fly over West Crater while `ROD` regulates sink rate | `GUILDENSTERN` (`STABL?` -> `STARTP66`) -> `RODCOMP` (1 Hz) |
| **`102:44:11`** | Landing Radar Data Not Good | Brief low-altitude Landing Radar dropout (`MSC-00171` Table 5-1) before re-acquiring velocity/altitude | `RADAR_LEADIN_ROUTINES` / `SERVICER` reasonableness gate |
| **`102:45:17`** | Low Fuel Call | *"30 seconds"* propellant remaining call from Houston | `RODCOMP` + `LANDISP` (`R10`) at ~50 ft altitude |
| **`102:45:40`** | **Touchdown (`CONTACT LIGHT`)** | Aldrin: *"Contact light!"*; Armstrong presses `ENGINE STOP` ~1 s later | Lunar probes close contact light; `CHAN30` / engine off |
| **`102:45:41+`** | `P68` Confirmation | Crew selects `P68`; LGC computes landed coordinates `LAT-LONG` / `RLS` | `LANDJUNK` (`THE_LUNAR_LANDING.agc` lines 292–340) -> `V06N43` |

## Touchdown, Engine Shutdown, and `P68` (`LANDJUNK`)

At `102:45:40` GET, one of the 67-inch lunar-contact probes beneath *Eagle*'s landing footpads touched the Moon, illuminating the blue `CONTACT LIGHT` on the cockpit panel. Approximately one second later, Armstrong pressed the `ENG STOP` pushbutton (`102:45:41` GET) and switched the mode control to `PGNS AUTO`, shutting down the DPS (`Engine Arm` off) and halting `RODCOMP` thrust commands. After verifying spacecraft stability, the crew entered `V37E 68E` to invoke `P68` (`LANDJUNK` in `THE_LUNAR_LANDING.agc` lines 292–340).

`LANDJUNK` immediately checkpointed Group 4 (`OCT 04024`), zeroed attitude errors (`ZATTEROR`), set the Digital Autopilot to a wide 5-degree deadband (`SETMAXDB`) so RCS jets would not fight the lunar surface slope, set `SURFFLAG` and `APSFLAG` (preparing the ascent stage flags) while clearing `LETABORT`, computed landed selenographic coordinates via `LAT-LONG`, saved the Moon-fixed landing vector `RLS`, and flashed `V06N43` (*"ASTRONAUT: NOW LOOK WHERE YOU ENDED UP"*). Finally, `LANDJUNK` initialized `GSAV` and `REFMF` for post-landing gravity-vector IMU alignment (`P57`) and exited via `GOTOPOOH` (`P00`).

![[Apollo-11-Aldrin-Lunar-Surface-AS11-40-5903.jpg|650]]

**Figure 14.3:** Buzz Aldrin on the lunar surface near Lunar Module *Eagle* at Tranquility Base, photographed by Neil Armstrong on July 20, 1969 following successful `P63`–`P66` powered descent and `P68` landing confirmation. *Provenance:* NASA photograph `AS11-40-5903`, see [[REF-IMG-017]].

---
**Navigation:** [[Table of Contents]] | [[Chapter 14 - Landing on the Moon]] | Prev: [[P65 Auto Terminal vs P66 Semiautomatic ROD on Apollo 11]] | Next: [[Chapter 15 - The Apollo 11 Computer Alarms]]
**Related:** [[Chapter 15 - The Apollo 11 Computer Alarms]] | [[Apollo 11 1201 and 1202 Alarms]] | [[DSKY Verbs Nouns and Programs Reference]]
**Sources & Docs:** [[REF-AGC-002]] | [[REF-NASA-001]] | [[REF-A11-001]] | [LANDING_ANALOG_DISPLAYS.agc](../../reference/source/agc/virtualagc-Luminary099/LANDING_ANALOG_DISPLAYS.agc) | [THE_LUNAR_LANDING.agc](../../reference/source/agc/virtualagc-Luminary099/THE_LUNAR_LANDING.agc)
