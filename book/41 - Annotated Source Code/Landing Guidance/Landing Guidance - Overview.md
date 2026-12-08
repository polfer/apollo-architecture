---
title: Landing Guidance - Overview
aliases:
  - Luminary099 Landing Guidance Overview
  - LUNLAND RGVGCALC and REDESIG
tags:
  - apollo
  - agc
  - luminary099
  - landing-guidance
  - lpd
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

# Landing Guidance - Overview

**Navigation:** [[Annotated Source Code Index]] | Prev: [[Powered Descent - P63 to P66 Transitions]] | Next: [[Landing Guidance - Target Polynomial and Throttle]]
**Related Chapters & KG:** [[Chapter 14 - Landing on the Moon]] | [[Powered Descent Guidance Algorithm]] | [[Landing Point Designator]] | [[Quaternion and REFSMMAT Rotations]]
**References:** [[REF-LUM-004]] | [[REF-AGC-002]] | [[REF-AGC-005]]

## Routine Metadata

| Field | Value |
| :--- | :--- |
| **Original Filename** | `LUNAR_LANDING_GUIDANCE_EQUATIONS.agc` |
| **Software Version** | `Luminary 1A` (Revision `099`, Apollo 11 LM; `2021112-061`) |
| **Routine / Symbol** | `LUNLAND`, `TTFINCR`, `REDESIG`, `RGVGCALC`, `CGCALC`, `EXBRAK`, `EXNORM`, `PITFALL`, `REDESMON` |
| **Source Line Range** | Lines `127`–`131` (`LUNLAND`), `297`–`493` (`TTFINCR`–`BRSPOT3`), `651`–`837` (`CGCALC`–`GDUMP1`), `1140`–`1222` (`PITFALL`/`REDESMON`) |
| **Original Listing Page** | Pages `799`, `802`–`807`, `810`–`814`, `820`–`822` |
| **Upstream Permalink** | https://github.com/virtualagc/virtualagc/blob/master/Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc#L127 |
| **Local Original File** | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc) |
| **Purpose** | Runs the 2-second closed-loop lunar landing guidance cycle: rotates the landing-site vector `LAND` for lunar spin (`TTFINCR`), applies astronaut Landing Point Designator (`LPD`) azimuth/elevation shifts (`REDESIG`/`PITFALL`), transforms state `(R, V)` into guidance coordinates `(RGU, VGU)` (`RGVGCALC`), builds guidance matrix `CG` (`CGCALC`), and drives `THROTTLE` + `FINDCDUW` attitude steering (`GDUMP1`). |
| **Inputs** | `PIPTIME1`, `R`, `V`, `LAND`, `WM` (lunar angular velocity), `ELINCR1`/`AZINCR1` (from `PITFALL`/`REDESMON` via `CHAN31`), `XNBPIP`, `GDT/2`, `MASS`, `OVFIND`. |
| **Outputs** | Updated `LAND`, `TTF/8`, `RGU`, `VGU`, `CG` (`3×3` matrix), `LOOKANGL` (for `P64` LPD window angle), `VHORIZ`, `RANGEDSP`, `UNWC/2` (window pointing vector), `UNFC/2`, `/AFC/`, and `THROTTLE`/`FINDCDUW` actuator commands. |
| **Registers Affected** | `A`, `L`, `Q`, `EBANK`, `BBANK`, `CHAN13`, `CHAN31`. |
| **Memory Effects** | Mutates `TPIPOLD`, `TPIP`, `TTF/8TMP`, `TTF/8`, `LAND`, `RGU`, `VGU`, `ANGTERM`, `CG`, `UNFC/2`, `/AFC/`, `UNWC/2`, `LOOKANGL`, `VHORIZ`, `RANGEDSP`, `ELINCR1`, `AZINCR1`, `ELVIRA`, `ZERLINA`, `-PHASE3`, `-PHASE5`. |
| **Calling Conventions** | `LUNLAND` entered from `SERVOUT` (`SERVICER.agc`); `PITFALL` entered from `RUPT10` hardware trap when hand-controller LPD deflections occur during `P64`. |
| **Execution Constraints** | `LUNLAND` sets Group 5 (`00035`: retain only PIPA task) and Group 3 (`05023`, priority `21000₈`, higher than `SERVICER`'s `20000₈`!). `EXOVFLOW` catches any interpretive arithmetic overflow (`OVFIND != 0`), sounds non-abortive `OCT 01410` alarm, and skips `THROTTLE`/`FINDCDUW` (`RATESTOP`) rather than commanding garbage thrust! |
| **Callers / Callees** | **Callers:** `SERVOUT` (`SERVICER.agc`), `RUPT10` (`PITFALL`). **Callees:** `TDISPSET`, `SPARCSIN`, `THROTTLE`, `FINDCDUW`, `STOPRATE`, `REGODSPR`, `REFLASHR`, `TWIDDLE`/`VARDELAY`. |

---

## Verbatim Assembly Excerpt (`LUNLAND`, `TTFINCR`, & `EXVERT`/`EXOVFLOW`)

```agc
0127: LUNLAND		TC	PHASCHNG
0128: 		OCT	00035		# GROUP 5:  RETAIN ONLY PIPA TASK
0129: 		TC	PHASCHNG
0130: 		OCT	05023		# GROUP 3:  PROTECT GUIDANCE WITH PRIO 21  
0131: 		OCT	21000		#	JUST HIGHER THAN SERVICER'S PRIORITY
...
0297: TTFINCR		TC	INTPRET
0298: 		DLOAD	DSU
0299: 			TPIP
0300: 			TPIPOLD
0301: 		SLR	PUSH		# SHIFT SCALES DELTA TIME TO 2(17) CSECS
0302: 			11D
0303: 		VXSC	VXV
0304: 			LAND
0305: 			WM
0306: 		BVSU	RTB
0307: 			LAND
0308: 			NORMUNIT
0309: 		VXSC	VSL1
0310: 			/LAND/
0311: 		STODL	LANDTEMP
0312: 		EXIT
...
0814: EXVERT		CA	OVFIND		# IF OVERFLOW ANYWHERE IN GUIDANCE
0815: 		EXTEND			#	DON'T CALL THROTTLE OR FINDCDUW
0816: 		BZF	+13
0817: 
0818: EXOVFLOW	TC	ALARM		# SOUND THE ALARM NON-ABORTIVELY.
0819: 		OCT	01410
```

## Architectural Commentary

1. **Rotating the Lunar Landing Site (`TTFINCR`, lines `297`–`312`):**
   Because the Moon rotates beneath the inertial `REFSMMAT` frame with angular velocity `WM`, `TTFINCR` updates `LAND` every pass via first-order rotation `LAND - (LAND × WM) * dT` re-normalized to fixed radius `/LAND/` (`NORMUNIT`), while advancing `TTF/8` by `(TPIP - TPIPOLD)/8`.
2. **Landing Point Designator (`PITFALL` / `REDESMON` / `REDESIG`):**
   During `P64` Approach, the Commander looks through the etched LPD reticle on the forward LM window (`LOOKANGL` computed at lines `483`–`490`) and clicks the Attitude Control Assembly (`ACA`) stick left/right (`±2°` azimuth, `AZEACH = .03491` rad) or fore/aft (`±0.5°` elevation, `ELEACH = .00873` rad). Hardware trap `PITFALL` (`lines 1140`–`1158`) schedules `REDESMON` via `TWIDDLE`/`VARDELAY` (`7` cs debounce), accumulates `ELINCR1`/`AZINCR1` (skipping if in Attitude Hold), and `REDESIG` (`lines 344`–`417`) rotates `LAND` along the slant ray with a horizon clamp (`DEPRCRIT`)!
3. **Overflow Containment (`EXVERT` / `EXOVFLOW`, lines `814`–`830`):**
   Rather than letting a transient interpretive overflow (`OVFIND != 0`) command full-scale garbage to the DPS throttle or RCS jets, `EXVERT` checks `OVFIND` right before `GDUMP1`. If set, `EXOVFLOW` raises non-abortive alarm `01410` and falls into `RATESTOP` (preserving current thrust/attitude hold) until the next clean 2-second cycle!

Proceed to [[Landing Guidance - Target Polynomial and Throttle]].
