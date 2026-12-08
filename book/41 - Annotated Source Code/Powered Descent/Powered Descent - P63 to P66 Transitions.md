---
title: Powered Descent - P63 to P66 Transitions
aliases:
  - GUILDENSTERN R13
  - P63 P64 P65 P66 P67 Transitions
tags:
  - apollo
  - agc
  - luminary099
  - powered-descent
  - p64
  - p65
  - p66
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

# Powered Descent - P63 to P66 Transitions

**Navigation:** [[Annotated Source Code Index]] | Prev: [[Powered Descent - Overview]] | Next: [[Landing Guidance - Overview]]
**Related Chapters & KG:** [[Chapter 14 - Landing on the Moon]] | [[P64 Approach Phase and Landing Point Designator]] | [[P65 Auto Terminal vs P66 Semiautomatic ROD on Apollo 11]] | [[Powered Descent Guidance P63-P66]]
**References:** [[REF-LUM-004]] | [[REF-AGC-002]] | [[REF-NASA-001]]

## Routine Metadata

| Field | Value |
| :--- | :--- |
| **Original Filename** | `LUNAR_LANDING_GUIDANCE_EQUATIONS.agc` |
| **Software Version** | `Luminary 1A` (Revision `099`, Apollo 11 LM; `2021112-061`) |
| **Routine / Symbol** | `WCHPHASE` Flight Sequence Tables, `GUILDEN`/`STERN` (`R13`), `STARTP64`, `P65START`, `STARTP66`, `STARTP67`, `EXTLOGIC`, `VERTGUID`, `RODTASK`, `RODCOMP`, `DESCBITS` |
| **Source Line Range** | Lines `50`–`110` (sequence tables), `144`–`280` (`GUILDENSTERN` & phase starters), `702`–`720` (`EXTLOGIC`), `907`–`1124` (`VERTGUID`/`RODCOMP`), `1233`–`1238` (`DESCBITS`) |
| **Original Listing Page** | Pages `798`–`803`, `811`, `815`–`819`, `822` |
| **Upstream Permalink** | https://github.com/virtualagc/virtualagc/blob/master/Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc#L144 |
| **Local Original File** | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc) |
| **Purpose** | Orchestrates automatic time-based transitions from `P63` Braking -> `P64` Approach -> `P65` Auto Terminal Descent (`EXTLOGIC`) and crew-initiated transitions into `P66` Rate-of-Descent (`ROD`) semiautomatic mode or `P67` manual throttle (`GUILDENSTERN` `R13`). |
| **Inputs** | `WCHPHASE` (`-1`=`IGNALG`, `0`=`BRAKQUAD`, `1`=`APPRQUAD`, `2`=`VERTICAL`), `WCHVERT` (`-2`=`P65`, `+0`=`P66`, `>0`=`P67`), `TTF/8`, `TENDBRAK`/`TENDAPPR`, `CHAN30` bit 5 (`UN-AUTO-THROTTLE`), `CHAN31` bit 13 (`UN-ATTITUDE-HOLD`), `RODCOUNT` (`DESCBITS`). |
| **Outputs** | Updates `MODREG` (`NEWMODEX` -> DSKY `PROG` `64`/`65`/`66`/`67`), `WCHPHASE`, `WCHVERT`, vertical target `VDGVERT`, and schedules `RODTASK`/`RODCOMP` (`1 s` `TWIDDLE` loop) in `P66`. |
| **Registers Affected** | `A`, `L`, `Q`, `CHAN13` (`BIT12` enables `RUPT10` LPD trap in `P64`), `CHAN30`, `CHAN31`. |
| **Memory Effects** | Mutates `MODREG`, `WCHPHASE`, `WCHPHOLD`, `WCHVERT`, `FLPASS0`, `RODCOUNT`, `VDGVERT`, `VBIAS`, `DELVROD`, `OLDPIPAX`–`Z`, `HDOTDISP`, `HCALC1`, `VHORIZ`, `/AFC/`, and `FLAGWRD1`/`2`/`6`. |
| **Calling Conventions** | Every 2-second `SERVOUT` guidance cycle enters `LUNLAND` -> `GUILDENSTERN` (`R13`), checks hardware discretes and `RODCOUNT`, then dispatches through `WCHPHASE`-indexed `TCF` jump tables. |
| **Execution Constraints** | `P66` (`RODCOMP`) decouples from the 2-second `SERVICER` cadence by scheduling itself at `1`-second intervals via `TWIDDLE` (`CAF 1SEC; TC TWIDDLE; ADRES RODTASK`) and calling `THROTTLE +3` directly (`line 1108`). |
| **Callers / Callees** | **Callers:** `SERVOUT` (`SERVICER.agc` via `AVGEXIT`), `MARKRUPT` -> `DESCBITS` (`ROD` switch). **Callees:** `NEWMODEX`, `FASTCHNG`, `THROTTLE +3`, `DISPEXIT +3` (`V06N60`). |

---

## Verbatim Assembly Excerpt (`GUILDENSTERN` & `EXTLOGIC` / `P66VERTA`)

```agc
0144: GUILDEN		EXTEND			# IS UN-AUTO-THROTTLE DISCRETE PRESENT?
0145:   STERN		READ CHAN30
0146: 		MASK	BIT5
0147: 		CCS	A
0148: 		TCF	STARTP67	# YES
0149: P67NOW?		TC	CHECKMM		# NO:  ARE WE IN P67 NOW?
0150: 		DEC	67
0151: 		TCF	STABL?		# NO
0152: STARTP66	TC	FASTCHNG	# YES
0153: 		TC	NEWMODEX
0154: DEC66		DEC	66
...
0203: STABL?		CAF	BIT13		# IS UN-ATTITUDE-HOLD DISCRETE PRESENT?
0204: 		EXTEND
0205: 		RAND	CHAN31
0206: 		CCS	A
0207: 		TCF	GUILDRET	# YES: ALL'S WELL
0208: 		
0209: P66NOW?		CS	MODREG
0210: 		AD	DEC66
0211: 		EXTEND
0212: 		BZF	RESTART?
0213: 		
0214: 		CA	RODCOUNT	# NO. HAS THE ROD SWITCH BEEN "CLICKED"?
0215: 		EXTEND
0216: 		BZF	GUILDRET	# NO. CONTINUE WITH AUTOMATIC LANDING.
0217: 		TCF	STARTP66	# YES. SWITCH INTO THE ROD MODE.
```

And the automatic `P63 -> P64 -> P65` transition logic (`EXTLOGIC`, lines `702`–`719`, p. `811`) plus `P66`'s `1 s` `TWIDDLE` loop (`lines 944`–`964`, p. `816`):

```agc
0702: EXTLOGIC	INDEX	WCHPHASE	# WCHPHASE = 1   APPRQUAD
0703: 		CA	TENDBRAK	# WCHPHASE = 0   BRAKQUAD
0704: 		AD	TTF/8
0705: 		
0706: EXSPOT1		EXTEND
0707: 		INDEX	WCHPHASE
0708: 		BZMF	WHATEXIT
0709: 		
0710: 		TC	FASTCHNG
0711: 		
0712: 		CA	WCHPHOLD
0713: 		AD	ONE
0714: 		TS	WCHPHASE
0715: 		CA	ZERO
0716: 		TS	FLPASS0		# RESET FLPASS0
0717: 		
0718: 		INDEX	WCHPHOLD
0719: 		TCF	WHATEXIT		
...
0944: RODTASK		CAF	PRIO22
0945: 		TC	FINDVAC
0946: 		EBANK=	DVCNTR
0947: 		2CADR	RODCOMP
0948: 
0949: 		TCF	TASKOVER
0950: 
0951: P66VERTA	TC	PHASCHNG	# TERMINATE GROUP 3.
0952: 		OCT	00003
0953: 
0954: 		CAF	1SEC
0955: 		TC	TWIDDLE
0956: 		ADRES	RODTASK
```

## Architectural Commentary & Apollo 11 Flight Verification

1. **Automatic `P63` -> `P64` -> `P65` Pipeline (`EXTLOGIC`):**
   - `BURNBABY` (`P63IGN`) transitions `WCHPHASE` from `-1` (`IGNALG`) to `0` (`BRAKQUAD`) at DPS ignition (`P63`).
   - On every 2-second cycle, `EXTLOGIC` checks `TTF/8 + TENDBRAK` (`WCHPHASE = 0`) or `TTF/8 + TENDAPPR` (`WCHPHASE = 1`). When `TTF/8` drops to the phase-end threshold (`> 0` after adding the negative `TEND*` constant, so `BZMF` falls through!), `EXTLOGIC` increments `WCHPHASE` and resets `FLPASS0 = 0`, causing the *next* pass's `BRSPOT1` (`INDEX WCHPHASE; TCF NEWPHASE`) to call `STARTP64` (`P64` Approach Phase, enabling `RUPT10` LPD redesignation) or `P65START` (`P65` Auto Terminal Vertical Descent).
2. **Why Apollo 11 Flew `P63 -> P64 -> P66` (Skipping `P65`):**
   Look at `GUILDENSTERN` (`lines 144`–`225`, named with typical MIT developer humor!). On every `LUNLAND` entry, before running any guidance equation:
   - If the crew disables auto-throttle (`CHAN30` bit 5), `GUILDENSTERN` immediately enters **`P67`** (manual throttle).
   - If the crew enters **Attitude Hold** (`CHAN31` bit 13 == `0`, active-low) OR clicks the **Rate-of-Descent (`ROD`)** switch (`RODCOUNT != 0` via `DESCBITS` at lines `1233`–`1238`), `GUILDENSTERN` switches immediately to **`P66`** (`STARTP66`), locking `VDGVERT = HDOTDISP` and adjusting commanded vertical velocity by `1 ft/s` per switch click (`RODSCAL1`) while the astronaut flies manual attitude/horizontal translation and the AGC controls throttle at `1`-second cadence (`RODTASK`/`RODCOMP`)!
   - During Apollo 11, Neil Armstrong switched to `ATT HOLD` and clicked the `ROD` switch during `P64` to fly over West Crater/boulder field in **`P66`** directly to touchdown—meaning **`P65` was never executed in flight on Apollo 11** ([[REF-NASA-001]]).

Proceed to [[Landing Guidance - Overview]].
