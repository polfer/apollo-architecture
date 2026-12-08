---
title: Landing Guidance - Target Polynomial and Throttle
aliases:
  - TTF8CL ROOTPSRS and QUADGUID
  - THROTTLE Control Routine
tags:
  - apollo
  - agc
  - luminary099
  - landing-guidance
  - throttle
  - rootpsrs
  - annotated-source
type: annotated-source
chapter: null
section: 41 - Annotated Source Code
systems:
  - AGC
  - PGNCS
  - Apollo-LM
status: verified
---

# Landing Guidance - Target Polynomial and Throttle

**Navigation:** [[Annotated Source Code Index]] | Prev: [[Landing Guidance - Overview]] | Next: [[Abort Guidance - Overview]]
**Related Chapters & KG:** [[Chapter 14 - Landing on the Moon]] | [[Powered Descent Guidance Algorithm]] | [[Double-Precision Vector Arithmetic]]
**References:** [[REF-LUM-004]] | [[REF-AGC-002]] | [[REF-AGC-005]]

## Routine Metadata

| Field | Value |
| :--- | :--- |
| **Original Filename** | `LUNAR_LANDING_GUIDANCE_EQUATIONS.agc` & `THROTTLE_CONTROL_ROUTINES.agc` |
| **Software Version** | `Luminary 1A` (Revision `099`, Apollo 11 LM; `2021112-061`) |
| **Routine / Symbol** | `TTF/8CL`, `ROOTPSRS`, `QUADGUID`, `AFCCALC1`–`AFCCALC3`, `THROTTLE`, `WHERETO`, `DOPIF`, `DOIT`, `FWCOMP`, `FLATOUT`, `MASSMULT` |
| **Source Line Range** | `LUNAR_LANDING_GUIDANCE_EQUATIONS.agc` lines `499`–`637` (`TTF/8CL`/`QUADGUID`), `1282`–`1382` (`ROOTPSRS`), `1422`–`1426` (`1406POO`/`1406ALM`); `THROTTLE_CONTROL_ROUTINES.agc` lines `43`–`228` |
| **Original Listing Page** | `LUNAR_LANDING_GUIDANCE_EQUATIONS.agc` pp. `807`–`810`, `822`–`826`; `THROTTLE_CONTROL_ROUTINES.agc` pp. `793`–`797` |
| **Upstream Permalink** | https://github.com/virtualagc/virtualagc/blob/master/Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc#L499 |
| **Local Original File** | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc) and [THROTTLE_CONTROL_ROUTINES.agc](../../../reference/source/agc/virtualagc-Luminary099/THROTTLE_CONTROL_ROUTINES.agc) |
| **Purpose** | Solves the cubic vertical time-to-go polynomial for `TTF/8` via Newton-Raphson (`TTF/8CL` -> `ROOTPSRS`), computes the quadratic/quartic commanded acceleration vector `UNFC/2` (`QUADGUID`), clamps horizontal authority to preserve vertical lift (`AFCCALC2`–`AFCCALC3`), and converts `/AFC/` into DPS throttle pulses (`THROTTLE`) accounting for the 10%–55%/94% non-throttleable gap and engine response lag (`FWEIGHT`). |
| **Inputs** | `RGU`, `VGU`, target polynomials `RDG`/`VDG`/`ADG`/`JDG2TTF`, `LEADTIME`, `GDT/2`, `MASS`, `ABDELV` (`THROTTLE`), `LOWCRIT`/`HIGHCRIT`, `THROTLAG`. |
| **Outputs** | Converged `TTF/8`, `UNFC/2` (desired thrust acceleration vector in stable-member frame), `/AFC/`, `FC`, `FCOLD`, `PIF`, `PSEUDO55`/`THRUST` (pulse counts sent via `CHAN14` bit 4), and `FWEIGHT`. |
| **Registers Affected** | `A`, `L`, `Q`, `EBANK` (`EBANK5`/`EBANK7`), `CHAN14` (`BIT4` enables throttle counter). |
| **Memory Effects** | Mutates `TABLTTF`..`TABLTTF+10`, `DERCOFN`, `ROOTPS`, `DXCRIT`, `TTF/8`, `UNFC/2`, `/AFC/`, `FP`, `FC`, `FCODD`, `FCOLD`, `PIFPSET`, `PIF`, `PSEUDO55`, `THRUST`, `TTHROT`, `FWEIGHT`. |
| **Calling Conventions** | `TTF/8CL` falls directly into `QUADGUID`; `GDUMP1` calls `TC THROTTLE`; `RODCOMP` (`P66`) calls `TC BANKCALL; CADR THROTTLE +3`; `BURNBABY` calls `FLATOUT` (`4096` full-throttle pulses). |
| **Execution Constraints** | `ROOTPSRS` terminates after at most `8` Newton passes (`MODE MASK BIT4`); failure raises `1406POO` (`POODOO 01406` in `IGNALG`) or `1406ALM` (`ALARM 01406` + `RATESTOP` in flight). `THROTTLE` enforces the DPS hardware forbidden throttle band (`~55%`–`94%`: `LOWCRIT` to `HIGHCRIT` hysteresis via `FLATOUT1`/`FCOMPSET`). |
| **Callers / Callees** | **Callers:** `BRSPOT3` (`LUNAR_LANDING_GUIDANCE_EQUATIONS.agc`), `GDUMP1`, `RODCOMP` (`THROTTLE +3`), `BURNBABY` (`FLATOUT`). **Callees:** `ROOTPSRS` (`POWRSERS`, `DDV/BDDV`, `ABS`), `THROTTLE` (`MASSMULT`, `FASTCHNG`). |

---

## Verbatim Assembly Excerpt (`QUADGUID` & `THROTTLE` / `WHERETO`)

From `LUNAR_LANDING_GUIDANCE_EQUATIONS.agc` (lines `543`–`565`, `610`–`637`, pp. `808`–`810`):

```agc
0543: #	AS PUBLISHED:-
0544: #		              -     -        -     -
0545: #		-     -     6(VDG + VG)   12(RDG - RG)
0546: #		ACG = ADG + ----------- + ------------
0547: #		                TTF        (TTF)(TTF)
0548: #	AS HERE PROGRAMMED:-
0549: #		             -     -
0550: #		      3 (1/4(RDG - RG)   -     - )
0551: #		      - (------------- + VDG + VG)
0552: #		-     4 (    TTF/8               )   -
0553: #		ACG = ---------------------------- + ADG
0554: #		                  TTF/8
0555: 
0556: QUADGUID	CS	TTF/8
0557: 		AD	LEADTIME	# LEADTIME IS A NEGATIVE NUMBER
0558: 		AD	POSMAX		# SAFEGUARD THE COMPUTATIONS THAT FOLLOW
0559: 		TS	L		#	BY FORCING -TTF+LEADTIME > OR = ZERO
0560: 		CS	L
0561: 		AD	L
0562: 		ZL
0563: 		EXTEND
0564: 		DV	TTF/8
0565: 		TS	BUF		# - RATIO OF LAG-DIMINISHED TTF TO TTF
...
0610: AFCCALC1	VXM	VSL1		# VERTGUID COMES HERE
0611: 			CG
0612: 		PDVL	V/SC
0613: 			GDT/2
0614: 			GSCALE
0615: 		BVSU	STADR
0616: 		STORE	UNFC/2		# UNFC/2 NEED NOT BE UNITIZED
0617: 		ABVAL
0618: AFCCALC2	STODL	/AFC/		# MAGNITUDE OF AFC FOR THROTTLE
0619: 			UNFC/2		# VERTICAL COMPONENT
0620: 		DSQ	PDDL
0621: 			UNFC/2 +2	# OUT-OF-PLANE
0622: 		DSQ	PDDL
0623: 			HIGHESTF
0624: 		DDV	DSQ
0625: 			MASS		#                        2    2    2
0626: 		DSU	DSU		# AMAXHORIZ = SQRT(ATOTAL - A  - A  )
0627: 		BPL	DLOAD		#                            1    0
0628: 			AFCCALC3
0629: 			ZEROVECS
0630: AFCCALC3	SQRT	DAD
0631: 			UNFC/2 +4
0632: ## Page 810
0633: 		BPL	BDSU
0634: 			AFCCLEND
0635: 			UNFC/2 +4
0636: 		STORE	UNFC/2 +4
0637: AFCCLEND	EXIT
```

And from `THROTTLE_CONTROL_ROUTINES.agc` (`lines 73`–`108`, `130`–`138`, pp. `793`–`795`):

```agc
0073: WHERETO		CA	EBANK5		# INITIALIZE L*WCR*T AND H*GHCR*T FROM
0074: 		TS	EBANK		# 	PAD LOADED ERASABLES IN W-MATRIX
0075: ## Page 794
0076: 		EBANK=	LOWCRIT
0077: 		EXTEND
0078: 		DCA	LOWCRIT
0079: 		DXCH	L*WCR*T
0080: 		CA	EBANK7
0081: 		TS	EBANK
0082: 		EBANK=	PIF
0083: 		CS	ZERO		# INITIALIZE PIFPSET
0084: 		TS	PIFPSET
0085: 		CS	H*GHCR*T
0086: 		AD	FCOLD
0087: 		EXTEND
0088: 		BZMF	LOWFCOLD	# BRANCH IF FCOLD < OR = HIGHCRIT
0089: 		CS	L*WCR*T
0090: 		AD	FCODD
0091: 		EXTEND
0092: 		BZMF	FCOMPSET	# BRANCH IF FC < OR = LOWCRIT
0093: 		CA	FP		# SEE NOTE 1
0094: 		TCF	FLATOUT1
...
0130: DOIT		CA	PIF
0131: 		AD	PIFPSET		# ADD IN PIFPSET, WITHOUT CHANGING PIF
0132: 		TS	PSEUDO55
0133: 		TS	THRUST
0134: 		CAF	BIT4
0135: 		EXTEND
0136: 		WOR	CHAN14
0137: 		CA	TIME1
0138: 		TS	TTHROT
```

## Architectural Commentary

1. **Nested Horner Form & Lead-Time Compensation (`QUADGUID`):**
   Notice how `QUADGUID` avoids squaring `TTF` directly (which would lose precision at large `TTF` or overflow at tiny `TTF`). By storing `TTF/8` (`2^3` scaling) and evaluating `(3/4) * ((1/4)(RDG - RG)/(TTF/8) + VDG + VG) / (TTF/8) + ADG` with lag-diminished `LEADTIME` weights in `26D`/`28D`/`30D`, every intermediate term stays cleanly inside `[-1, +1)` fractional AGC range!
2. **Protecting Vertical & Out-of-Plane Authority (`AFCCALC2`–`AFCCALC3`):**
   If total requested acceleration exceeds the maximum physical DPS thrust (`HIGHESTF / MASS`), a naive vector clamp would scale down vertical deceleration equally with horizontal deceleration—risking impact with the lunar surface! Instead, `AFCCALC2`–`AFCCALC3` subtract vertical (`UNFC/2`) and out-of-plane (`UNFC/2 +2`) squared accelerations from `(HIGHESTF / MASS)^2`, capping **only** the downrange/horizontal component `UNFC/2 +4` to `AMAXHORIZ`!
3. **DPS Throttle Hysteresis & PIPA Lag Compensation (`THROTTLE`):**
   Because the LM Descent Engine suffered cavitation/erosion if operated steadily between ~55% and ~94% thrust, `WHERETO` implements a two-threshold (`LOWCRIT` / `HIGHCRIT`) state machine using `FCOLD`: above `HIGHCRIT`, thrust snaps to full throttle (`FLATOUT1`) until `FCODD` drops below `LOWCRIT`, at which point `FCOMPSET` compensates `PIFPSET = -(FMAXODD - FP)` so the stepper valve cleanly steps down from full throttle to the desired mid-range thrust. Meanwhile `FWCOMP` (`lines 152`–`191`) computes `FWEIGHT` to correct `FP` (derived from 2-second integrated `ABDELV`) for thrust-ramping lag during the preceding PIPA interval!

Proceed to [[Abort Guidance - Overview]].
