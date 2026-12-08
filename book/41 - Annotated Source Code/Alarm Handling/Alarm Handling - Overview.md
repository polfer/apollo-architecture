---
title: Alarm Handling - Overview
aliases:
  - Luminary099 ALARM_AND_ABORT Overview
  - FAILREG and ALARM
tags:
  - apollo
  - agc
  - luminary099
  - alarms
  - fault-tolerance
  - annotated-source
type: annotated-source
chapter: null
section: 41 - Annotated Source Code
systems:
  - AGC
  - DSKY
  - PGNCS
  - Apollo-LM
status: verified
---

# Alarm Handling - Overview

**Navigation:** [[Annotated Source Code Index]] | [[Listing - Luminary099 ALARM_AND_ABORT]] | Prev: [[Interpreter - Dispatch and Stack]] | Next: [[Alarm Handling - BAILOUT and POODOO]]
**Related Chapters & KG:** [[Chapter 10 - Fault Tolerance]] | [[Software BAILOUT and Alarm Codes]] | [[BAILOUT and Alarm Codes]] | [[AGC Alarm Codes Reference]]
**References:** [[REF-LUM-003]] | [[REF-AGC-002]]

## Routine Metadata

| Field | Value |
| :--- | :--- |
| **Original Filename** | `ALARM_AND_ABORT.agc` |
| **Software Version** | `Luminary 1A` (Revision `099`, Apollo 11 LM; `2021112-061`) |
| **Routine / Symbol** | `ALARM`, `ALARM2`, `BORTENT`, `PRIOENT`, `LARMENT`, `CHKFAIL1`, `PROGLARM`, `PRIOLARM`, `VARALARM`, `ALARM1` |
| **Source Line Range** | Lines `36`–`132`, `207`–`238` |
| **Original Listing Page** | Pages `1381`–`1382`, `1384` |
| **Upstream Permalink** | https://github.com/virtualagc/virtualagc/blob/master/Luminary099/ALARM_AND_ABORT.agc |
| **Local Original File** | [ALARM_AND_ABORT.agc](../../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc) ([chrislgarry mirror](../../../reference/source/agc/Luminary099/ALARM_AND_ABORT.agc)) |
| **Purpose** | Records non-abortive (`ALARM`, `VARALARM`, `ALARM1`) and operator-interactive (`PRIOLARM` via `V05N09`) software fault codes into the 3-word `FAILREG` ring/overflow buffer and illuminates the DSKY `PROG` alarm lamp (`DSPTAB +11D`). |
| **Inputs** | Inline octal alarm code (`OCT AAANN`) at `Q` (`ALARM`) or in `A` (`VARALARM`), or in `L` (`ALARM1` / `ALMNCADR`); `BUF2` for `PRIOLARM`. |
| **Outputs** | Returns to caller at `Q+1` (`MULTEXIT` -> `INDEX A; TC 1`) with `FAILREG`..`FAILREG+2` updated, `ALMCADR`..`ALMCADR+1` holding caller `2CADR`, and `DSPTAB +11D` `PROG` alarm bit set. |
| **Registers Affected** | `A`, `L`, `Q`, `BBANK` (`PRIOLARM` in `BANK 10`). |
| **Memory Effects** | Mutates `ALMCADR` (`2CADR` of caller), `ALMCADR+1`, `ITEMP1`, `FAILREG`, `FAILREG+1`, `FAILREG+2` (with `BIT15` set on `>3` alarms via `MULTFAIL`), and `DSPTAB +11D` (`OCT 40400`). |
| **Calling Conventions** | `TC ALARM; OCT AAANN` (callable from interrupt or Executive job); `CAF CODE; TC VARALARM`; `CAF CODE; TC BANKCALL; CADR PRIOLARM`. |
| **Execution Constraints** | Runs under `INHINT` (`RELINT` at `MULTEXIT`, line `96`; note `VARALARM` returns via `TC ALMCADR`!). `FAILREG` holds at most 3 distinct slots before `MULTFAIL` overwrites `FAILREG+2` with `BIT15` overflow flag. |
| **Callers / Callees** | **Callers:** `EXGSUB`/`EXOVFLOW`/`1406ALM` (`LUNAR_LANDING_GUIDANCE_EQUATIONS.agc`), `PTBAD` (`FRESH_START_AND_RESTART.agc`), radar/IMU monitors. **Callees:** `PRIODSPR` (`DISPLAY_INTERFACE_ROUTINES.agc`) for `PRIOLARM`. |

---

## Verbatim Assembly Excerpt (`ALARM`, `CHKFAIL1`–`FAIL3`, & `PROGLARM`)

```agc
0055: ALARM		INHINT
0056: 
0057: 		CA	Q
0058: ALARM2		TS	ALMCADR
0059: 		INDEX	Q
0060: 		CA	0
0061: BORTENT		TS	L
0062: 
0063: PRIOENT		CA	BBANK
0064:  +1		EXTEND
0065: 		ROR	SUPERBNK	# ADD SUPER BITS.
0066: 		TS	ALMCADR +1
0067: 
0068: LARMENT		CA	Q		# STORE RETURN FOR ALARM
0069: 		TS	ITEMP1
0070: 
0071: CHKFAIL1	CCS	FAILREG		# IS ANYTHING IN FAILREG
0072: 		TCF	CHKFAIL2	# YES TRY NEXT REG
0073: 		LXCH	FAILREG
0074: 		TCF	PROGLARM	# TURN ALARM LIGHT ON FOR FIRST ALARM
0075: 
0076: CHKFAIL2	CCS	FAILREG +1
0077: 		TCF	FAIL3
0078: 		LXCH	FAILREG +1
0079: 		TCF	MULTEXIT
0080: 
0081: FAIL3		CA	FAILREG +2
0082: 		MASK	POSMAX
0083: 		CCS	A
0084: 		TCF	MULTFAIL
0085: 		LXCH	FAILREG +2
0086: 		TCF	MULTEXIT
0087: 
0088: ## Page 1382
0089: 
0090: PROGLARM	CS	DSPTAB +11D
0091: 		MASK	OCT40400
0092: 		ADS	DSPTAB +11D
0093: 
0094: 
0095: MULTEXIT	XCH	ITEMP1		# OBTAIN RETURN ADDRESS IN A
0096: 		RELINT
0097: 		INDEX	A
0098: 		TC	1
0099: 
0100: MULTFAIL	CA	L
0101: 		AD	BIT15
0102: 		TS	FAILREG +2
0103: 
0104: 		TCF	MULTEXIT
```

## Architectural Commentary

1. **Three-Slot `FAILREG` Latch & `BIT15` Overflow Flag:**
   - The AGC stores up to three alarm codes in `FAILREG`, `FAILREG+1`, and `FAILREG+2` (cleared by `SLAP1` Fresh Start in `FRESH_START_AND_RESTART.agc` lines `66`–`68` and by `PINBALL` `ERROR RESET` in `PINBALL_GAME__BUTTONS_AND_LIGHTS.agc` lines `3797`–`3799`).
   - On the *first* alarm (`FAILREG == 0`), `PROGLARM` (`lines 90`–`92`) sets bit 9 (`00400` + `40000` sign/update flag = `OCT 40400`) in `DSPTAB +11D`, causing `T4RUPT`'s DSKY relay driver to illuminate the `PROG` alarm lamp!
   - On a *second* or *third* alarm, `FAILREG+1` or `FAILREG+2` is populated without toggling `PROGLARM` again.
   - If a *fourth* (or subsequent) alarm occurs (`FAILREG+2` already non-zero), `MULTFAIL` (`lines 100`–`102`) writes the latest code plus `BIT15` (`40000₈`) into `FAILREG+2` (notice `FAIL3` masks with `POSMAX` so `BIT15` doesn't turn the value negative in `CCS`!).
2. **Non-Abortive vs. Priority Display Alarms:**
   - `ALARM` (`lines 55`–`104`) simply logs the fault and turns on the `PROG` lamp, letting the caller continue executing (`MULTEXIT` returns to `Q+1`, skipping the inline `OCT AAANN`). Astronauts inspect the latched codes by keying `V05N09`!
   - `PRIOLARM` (`lines 122`–`131`, in `BANK 10` `DISPLAYS`) goes further by calling `PRIODSPR` with `V05N09`, flashing the alarm code immediately on the DSKY with `PROCEED` / `TERMINATE` / `ENTER` hooks.
3. **Diagnostic Forensics (`ALMCADR`):** Notice `PRIOENT` (`lines 63`–`66`) packs `BBANK` combined with `SUPERBNK` (`ROR SUPERBNK`) into `ALMCADR+1` alongside `Q` in `ALMCADR`. That preserves the complete 2-word `2CADR` of the exact instruction that raised the alarm!

Proceed to [[Alarm Handling - BAILOUT and POODOO]].
