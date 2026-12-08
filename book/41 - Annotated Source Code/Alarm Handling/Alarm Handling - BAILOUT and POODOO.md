---
title: Alarm Handling - BAILOUT and POODOO
aliases:
  - BAILOUT and POODOO
  - WHIMPER and ENEMA
tags:
  - apollo
  - agc
  - luminary099
  - alarms
  - bailout
  - restart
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

# Alarm Handling - BAILOUT and POODOO

**Navigation:** [[Annotated Source Code Index]] | Prev: [[Alarm Handling - Overview]] | Next: [[Restart Protection - Overview]]
**Related Chapters & KG:** [[Chapter 10 - Fault Tolerance]] | [[Chapter 15 - The Apollo 11 Computer Alarms]] | [[Software BAILOUT and Alarm Codes]] | [[BAILOUT and Alarm Codes]]
**References:** [[REF-LUM-003]] | [[REF-LUM-001]] | [[REF-AGC-002]]

## Routine Metadata

| Field | Value |
| :--- | :--- |
| **Original Filename** | `ALARM_AND_ABORT.agc` |
| **Software Version** | `Luminary 1A` (Revision `099`, Apollo 11 LM; `2021112-061`) |
| **Routine / Symbol** | `BAILOUT`, `BAILOUT1`, `WHIMPER`, `POODOO`, `POODOO1`, `GOPOODOO`, `STRTIDLE`, `CCSHOLE`, `CURTAINS`, `FLAGS` |
| **Source Line Range** | Lines `137`–`205`, `246`–`255` |
| **Original Listing Page** | Pages `1382`–`1385` |
| **Upstream Permalink** | https://github.com/virtualagc/virtualagc/blob/master/Luminary099/ALARM_AND_ABORT.agc#L138 |
| **Local Original File** | [ALARM_AND_ABORT.agc](../../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc) |
| **Purpose** | Implements the two escalating software fault-containment paths: `BAILOUT`/`BAILOUT1` (preserving restart `PHASE` groups and triggering a software restart via `WHIMPER` -> `ENEMA`) and `POODOO`/`POODOO1` (canceling active `PHASE` groups and dropping to `P00` idle via `GOPOODOO`/`SERVIDLE`). |
| **Inputs** | Inline `OCT AAANN` at `Q` (`BAILOUT`, `POODOO`), or caller `2CADR` in `A,L` and `OCT AAANN` at `Q` (`BAILOUT1`, `POODOO1`). |
| **Outputs** | Never returns to caller (`BAILOUT`/`POODOO`): logs alarm in `FAILREG` + `ALMCADR`, illuminates `PROG` lamp, and jumps via `WHIMPER` (`POSTJUMP ENEMA`) or `GOPOODOO` (`4.35SPOT` -> `SERVIDLE` / `GOTOPOOH`). |
| **Registers Affected** | `A`, `L`, `Q`, `BRUPT`, `Z` (via `RESUME` in `WHIMPER`). |
| **Memory Effects** | Mutates `ALMCADR`..`ALMCADR+1`, `FAILREG`..`FAILREG+2`, `DSPTAB +11D`, `-PHASE4` (`OCT 35` = `4.35SPOT` in `POODOO`), `FLAGWRD2`/`FLAGWRD3`/`FLGWRD10` (in `FLAGS`), and all `PHASE` tables cleared if `GOPOODOO` runs `V37KLEAN`/`MR.KLEAN`. |
| **Calling Conventions** | `TC BAILOUT; OCT AAANN`, `TC POODOO; OCT AAANN`, or cross-bank `BAILOUT1`/`POODOO1` with `2CADR` in `A,L`. |
| **Execution Constraints** | Executes under `INHINT`; `WHIMPER` uses `BRUPT` + `RESUME` so that **whether called from normal job context or an interrupt handler**, `RESUME` cleanly exits interrupt mode into `ENEMA`! |
| **Callers / Callees** | **Callers:** `EXECUTIVE.agc` (`BAILOUT1` for `1201`/`1202`), `WAITLIST.agc` (`BAILOUT1` for `1203`, `POODOO1` for `1204`), `LUNAR_LANDING_GUIDANCE_EQUATIONS.agc` (`POODOO` for `1406`). **Callees:** `ENEMA` (`FRESH_START_AND_RESTART.agc`), `FLAGS`, `V37KLEAN`, `MR.KLEAN`, `SERVIDLE` (`SERVICER.agc`). |

---

## Verbatim Assembly Excerpt (`BAILOUT`, `WHIMPER`, `POODOO`, `GOPOODOO`, `CCSHOLE`)

```agc
0138: BAILOUT		INHINT
0139: 		CA	Q
0140: ## Page 1383
0141: 		TS	ALMCADR
0142: 
0143: 		INDEX	Q
0144: 		CAF	0
0145: 		TC	BORTENT
0146: OCT40400	OCT	40400
0147: 
0148: 		INHINT
0149: WHIMPER		CA	TWO
0150: 		AD	Z
0151: 		TS	BRUPT
0152: 		RESUME
0153: 		TC	POSTJUMP	# RESUME SENDS CONTROL HERE
0154: 		CADR	ENEMA
0155: POODOO		INHINT
0156: 		CA	Q
0157: ABORT2		TS	ALMCADR
0158: 		INDEX	Q
0159: 		CAF	0
0160: 		TC	BORTENT
0161: OCT77770	OCT	77770		# DON'T MOVE
0162: 
0163: 		CAF	OCT35		# 4.35SPOT FOR GOPOODOO
0164: 		TS	L
0165: 		COM
0166: 		DXCH	-PHASE4
0167: GOPOODOO	INHINT
0168: 		TC	BANKCALL	# RESET STATEFLG, REINTFLG, AND NODOFLAG.
0169: 		CADR	FLAGS
0170: 		CA	FLAGWRD7	# IS SERVICER CURRENTLY IN OPERATION?
0171: 		MASK	V37FLBIT
0172: 		CCS	A
0173: 		TCF	STRTIDLE
0174: 		TC	BANKCALL	# TERMINATE GRPS 1, 3, 5, AND 6
0175: 		CADR	V37KLEAN
0176: 		TC	BANKCALL	# TERMINATE GRPS 2, 4, 1, 3, 5, AND 6
0177: 		CADR	MR.KLEAN	#	(I.E., GRP 4 LAST)
0178: 		TCF	WHIMPER
0179: STRTIDLE	CAF	BBSERVDL
0180: 		TC	SUPERSW
0181: 		TC	BANKCALL	# PUT SERVICER INTO ITS "GROUND" STATE
0182: 		CADR	SERVIDLE	# AND PROCEED TO GOTOPOOH.
0183: CCSHOLE		INHINT
0184: 		CA	Q
0185: 		TC	ABORT2
0186: OCT1103		OCT	1103
```

## Architectural Commentary

1. **The `ITEMP1` Return-Pointer Dispatch Trick (`OCT40400` vs. `OCT77770`):**
   Notice how `BAILOUT`, `POODOO`, `BAILOUT1`, and `POODOO1` all reuse `CHKFAIL1`..`MULTEXIT` (`lines 71`–`98`) without duplicating a single line of `FAILREG` or `PROGLARM` code!
   - When `TC BORTENT` runs from `BAILOUT` (line `145`), `Q` points to line `146` (`OCT40400` — which is `1` instruction before `148 INHINT`!). `LARMENT` saves `Q` in `ITEMP1`, and `MULTEXIT` (`INDEX A; TC 1`) jumps to `Q + 1` = `148 INHINT` -> `WHIMPER`!
   - When `TC BORTENT` runs from `POODOO` (`ABORT2`, line `160`), `Q` points to line `161` (`OCT77770`), so `MULTEXIT` jumps to `163 CAF OCT35` -> `GOPOODOO`!
   - Even `BAILOUT1` (`lines 194`–`201`) and `POODOO1` (`lines 202`–`205`) set `ITEMP1` directly to `ADR40400` (`TCF OCT40400`) or `ADR77770` (`TCF OCT77770`), jumping straight into `CHKFAIL1` so `MULTEXIT` lands on the exact same `BAILOUT` or `POODOO` continuation!
2. **Why `WHIMPER` Executes `RESUME` (`lines 149`–`154`):**
   Look at `CA TWO; AD Z; TS BRUPT; RESUME; TC POSTJUMP; CADR ENEMA`. Because `BAILOUT1` can be invoked either from a normal Executive job **or** from inside a hardware interrupt (`T3RUPT` / `T4RUPT`), the CPU might currently be in interrupt state (`INHINT` + hardware interrupt latch active). Writing `Z + 2` (`line 153`) into `BRUPT` and executing `RESUME` simultaneously **clears the hardware interrupt state if one was active** and transfers control to `TC POSTJUMP; CADR ENEMA`! (Notice `RESUME` in `ALARM_AND_ABORT.agc` line `152` is the hardware `RESUME` instruction — `INDEX 0017` — which sets `Z = BRUPT`!)
3. **Why `BAILOUT` Saved Apollo 11 While `POODOO` Would Have Aborted Guidance:**
   - `BAILOUT` (`1201`/`1202` in `EXECUTIVE.agc`, `1203` in `WAITLIST.agc`) preserves all `PHASE` restart tables and calls `ENEMA` (software restart), which immediately re-launches `SERVICER`, `LUNLAND`, and display monitoring cleanly.
   - `POODOO` (`1204` in `WAITLIST.agc`, `1103` in `CCSHOLE`, `1406` in `IGNALG` if `TTF` root-finding fails) stamps Group 4 with `4.35SPOT` (`GOPOODOO` in `RESTART_TABLES.agc` line `250`), clears `STATEFLG`/`REINTFLG`/`NODOFLAG` (`FLAGS`), wipes `PHASE1`–`PHASE6` (`V37KLEAN`/`MR.KLEAN`), or puts `SERVICER` into `SERVIDLE` -> `GOTOPOOH` (`P00` idle)!

Proceed to [[Restart Protection - Overview]].
