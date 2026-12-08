---
title: Powered Descent - Overview
aliases:
  - Luminary099 THE_LUNAR_LANDING Overview
  - P63LM and P68 Overview
tags:
  - apollo
  - agc
  - luminary099
  - powered-descent
  - p63
  - p68
  - annotated-source
type: annotated-source
chapter: null
section: 41 - Annotated Source Code
systems:
  - AGC
  - PGNCS
  - IMU
  - Apollo-LM
status: verified
---

# Powered Descent - Overview

**Navigation:** [[Annotated Source Code Index]] | [[Listing - Luminary099 THE_LUNAR_LANDING]] | Prev: [[Restart Protection - PHASE Tables and GOPROG]] | Next: [[Powered Descent - P63 to P66 Transitions]]
**Related Chapters & KG:** [[Chapter 14 - Landing on the Moon]] | [[Powered Descent Initiation and Landing Radar]] | [[P63 Braking Phase Guidance]] | [[Powered Descent Guidance P63-P66]] | [[Apollo 11 Powered Descent]]
**References:** [[REF-LUM-004]] | [[REF-AGC-002]] | [[REF-NASA-001]]

## Routine Metadata

| Field | Value |
| :--- | :--- |
| **Original Filename** | `THE_LUNAR_LANDING.agc` |
| **Software Version** | `Luminary 1A` (Revision `099`, Apollo 11 LM; `2021112-061`) |
| **Routine / Symbol** | `P63LM`, `FLAGORGY`, `IGNALG`, `IGNALOOP`, `DDUMCALC`, `DDUMGOOD`, `ASTNRET`, `P63SPOT2`–`P63SPOT4`, `LANDJUNK` (`P68`) |
| **Source Line Range** | Lines `47`–`276` (`P63LM`), `292`–`340` (`LANDJUNK` / `P68`) |
| **Original Listing Page** | Pages `785`–`792` |
| **Upstream Permalink** | https://github.com/virtualagc/virtualagc/blob/master/Luminary099/THE_LUNAR_LANDING.agc |
| **Local Original File** | [THE_LUNAR_LANDING.agc](../../../reference/source/agc/virtualagc-Luminary099/THE_LUNAR_LANDING.agc) ([chrislgarry mirror](../../../reference/source/agc/Luminary099/THE_LUNAR_LANDING.agc)) |
| **Purpose** | Executes `P63` Braking Phase pre-ignition setup (`R02BOTH` IMU check, `IGNALG`/`DDUMCALC` ignition time `TIG` Newton iteration, `R60LEM` burn-attitude maneuver, Landing Radar position-1 verification, and handoff to `BURNBABY`), plus `P68` Landing Confirmation (`LANDJUNK`). |
| **Inputs** | Target landing site `RLS`, target landing time `TLAND`, state vector (`RATT1`, `VATT1`, `TAT`), `REFSMMAT`, Landing Radar antenna discrete (`CHAN33` `BIT6`). |
| **Outputs** | Converged ignition time `TIG`, initial `TTF/8 = 0`, `CG` guidance matrix, `OUTOFPLN`, `WHICH = P63TABLE`, and jump to `BURNBABY` (`P63LM`); updated lunar surface coordinates `RLS` and `V06N43` display (`P68` `LANDJUNK`). |
| **Registers Affected** | `A`, `L`, `Q`, `EBANK` (`E2DPS` / `EBANK7`), `FBANK`, `CHAN12`, `CHAN33`. |
| **Memory Effects** | Mutates `WHICH`, `DVTHRUSH`, `DVCNTR`, `WCHPHASE` (`-1`), `FLPASS0` (`0`), `FLAGWRD*` (`NOTHROTL`, `REDFLAG`, `LRBYPASS`, `MUNFLAG`, `P25FLAG`, `RNDVZFLG`, `SURFFLAG`, `LETABORT`, `APSFLAG`), `CG`, `DELTAH`, `UNFC/2`, `TTF/8`, `TIG`, `OUTOFPLN`, `R60VSAVE`, and `RLS`. |
| **Calling Conventions** | Selected via `V37E 63E` (`P63LM`) or `V37E 68E` (`LANDJUNK`) under `FINDVAC` Executive job control with `PHASCHNG OCT 04024` checkpoints. |
| **Execution Constraints** | `P63LM` clears `CHAN12` bit 14 (`TRACK-ENABLE`), verifies `CHAN33` bit 6 for Landing Radar antenna Position 1 (flashing `CODE500` via `GOPERF1` if not yet cranked), and enforces `DDUMCRIT = +8 B-28` (`8` centiseconds = `0.08 s`, in `2^28` cs units per line `138`) convergence across up to `40D` iterations (`NIGNLOOP`), raising non-abortive `OCT 01412` if exhausted (`EXGSUB`, `LUNAR_LANDING_GUIDANCE_EQUATIONS.agc` line `746`). |
| **Callers / Callees** | **Callers:** `V37` program dispatcher (`PINBALL`/`EXTENDED_VERBS`). **Callees:** `R02BOTH`, `RP-TO-R`, `GUIDINIT`, `LEMPREC`, `MUNGRAV`, `?GUIDSUB` (`LUNAR_LANDING_GUIDANCE_EQUATIONS.agc`), `INTEGRVS`, `STCLOK2`, `R51P63`, `PFLITEDB`, `R60LEM`, `GOPERF1`, `SETPOS1`, `BURNBABY`, `LAT-LONG`, `R-TO-RP`, `REFMF`. |

---

## Verbatim Assembly Excerpt (`P63LM` Setup, `DDUMCALC`, & `P68 LANDJUNK`)

```agc
0047: P63LM		TC	PHASCHNG
0048: 		OCT	04024
0049: 
0050: 		TC	BANKCALL	# DO IMU STATUS CHECK ROUTINE R02
0051: 		CADR	R02BOTH
0052: 
0053: 		CAF	P63ADRES	# INITIALIZE WHICH FOR BURNBABY
0054: 		TS	WHICH
0055: 
0056: 		CAF	DPSTHRSH	# INITIALIZE DVMON
0057: 		TS	DVTHRUSH
0058: 		CAF	FOUR
0059: 		TS	DVCNTR
0060: 
0061: 		CS	ONE		# INITIALIZE WCHPHASE AND FLPASSO
0062: 		TS	WCHPHASE
0063: 
0064: 		CA	ZERO
0065: 		TS	FLPASS0
```

And the Landing Radar antenna check + handoff to `BURNBABY` (`lines 245`–`261`, p. `789`), followed by `P68` (`lines 292`–`325`, p. `791`):

```agc
0245: P63SPOT3	CA	BIT6		# IS THE LR ANTENNA IN POSITION 1 YET
0246: 		EXTEND
0247: 		RAND	CHAN33
0248: 		EXTEND
0249: 		BZF	P63SPOT4	# BRANCH IF ANTENNA ALREADY IN POSITION 1
0250: 
0251: 		CAF	CODE500		# ASTRONAUT:	PLEASE CRANK THE
0252: 		TC	BANKCALL	#		SILLY THING AROUND
0253: 		CADR	GOPERF1
0254: 		TCF	GOTOPOOH	# TERMINATE
0255: 		TCF	P63SPOT3	# PROCEED	SEE IF HE'S LYING
0256: 
0257: P63SPOT4	TC	BANKCALL	# ENTER		INITIALIZE LANDING RADAR
0258: 		CADR	SETPOS1
0259: 
0260: 		TC	POSTJUMP	# OFF TO SEE THE WIZARD ...
0261: 		CADR	BURNBABY
...
0292: LANDJUNK	TC	PHASCHNG
0293: 		OCT	04024
0294: 
0295: 		INHINT
0296: 		TC	BANKCALL	# ZERO ATTITUDE ERROR
0297: 		CADR	ZATTEROR
0298: 
0299: 		TC	BANKCALL	# SET 5 DEGREE DEADBAND
0300: 		CADR	SETMAXDB	
0301: 					
0302: 		TC	INTPRET		# TO INTERPRETIVE AS TIME IS NOT CRITICAL
0303: 		SET	CLEAR
0304: 			SURFFLAG
0305: 			LETABORT
```

## Architectural Commentary

1. **Simulated-Guidance Root Search for Ignition Time (`IGNALG` / `DDUMCALC`, lines `84`–`207`):**
   Before lighting the Descent Propulsion System (`DPS`), `P63LM` must find the exact ignition epoch `TIG` from which a quadratic guidance trajectory hits the braking-phase targets (`RIGNX`, `RIGNZ`, `VIGN`). Setting `WCHPHASE = -1` (`line 62`), `IGNALG` integrates the LM orbit forward (`LEMPREC` / `INTEGRVS`), runs `N = 3` passes (`?GUIDSUB`) of the actual landing guidance subroutine (`TTF/8CL` + `QUADGUID`) in `EXGSUB` mode, and refines `TDEC1` via `DDUMCALC`'s damped Newton step until `|dT| < DDUMCRIT`, finally subtracting `ZOOMTIME` (`~26 s` low-thrust ullage/trim window!) to set `TIG`.
2. **Pre-Burn Housekeeping & Astronaut Checklists:**
   - `FLAGORGY` (`lines 71`–`80`) clears `NOTHROTL`, `REDFLAG`, `LRBYPASS`, `P25FLAG`, and `RNDVZFLG` while setting `MUNFLAG`.
   - `R60LEM` (`line 240`) slews the LM to the desired burn attitude (`POINTVSM = UNIT(R60VSAVE)`).
   - `P63SPOT3` (`lines 245`–`255`) polls `CHAN33` bit 6 for the Landing Radar antenna in Position 1; if not set, `GOPERF1` flashes `V50N25` code `00500` (`# ASTRONAUT: PLEASE CRANK THE SILLY THING AROUND`), re-checking on `PROCEED` (`# SEE IF HE'S LYING`).
   - `P63SPOT4` initializes the Landing Radar (`SETPOS1`) and jumps to `BURNBABY` (`BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc`).
3. **`P68` Post-Landing Confirmation (`LANDJUNK`, lines `292`–`338`):**
   After engine shutdown on the lunar surface (`V37E 68E`), `P68` zeroes attitude error (`ZATTEROR`), widens DAP deadband to `5°` (`SETMAXDB`), sets `SURFFLAG` and `APSFLAG`, clears `LETABORT`, recomputes the exact landed `RLS` vector from `RN`, displays `V06N43` (latitude, longitude, altitude), and prepares `P57` lunar-surface IMU alignment (`REFMF`).

Proceed to [[Powered Descent - P63 to P66 Transitions]].
