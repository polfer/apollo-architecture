---
title: Restart Protection - Overview
aliases:
  - Luminary099 Restart Protection Overview
  - Hardware vs Software Restarts
tags:
  - apollo
  - agc
  - luminary099
  - restart-protection
  - fault-tolerance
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

# Restart Protection - Overview

**Navigation:** [[Annotated Source Code Index]] | Prev: [[Alarm Handling - BAILOUT and POODOO]] | Next: [[Restart Protection - PHASE Tables and GOPROG]]
**Related Chapters & KG:** [[Chapter 10 - Fault Tolerance]] | [[Restart Groups and PHASE Tables]] | [[Restart Protection and PHASE Tables]]
**References:** [[REF-LUM-003]] | [[REF-AGC-002]]

## Routine Metadata

| Field | Value |
| :--- | :--- |
| **Original Filename** | `FRESH_START_AND_RESTART.agc` |
| **Software Version** | `Luminary 1A` (Revision `099`, Apollo 11 LM; `2021112-061`) |
| **Routine / Symbol** | `SLAP1`, `DOFSTART`, `MR.KLEAN`, `V37KLEAN`, `GOPROG`, `ENEMA`, `GOPROG2`, `STARTSUB`, `STARTSB1`, `STARTSB2` |
| **Source Line Range** | Lines `47`–`588` (`FRESH_START_AND_RESTART.agc`) |
| **Original Listing Page** | Pages `211`–`222` |
| **Upstream Permalink** | https://github.com/virtualagc/virtualagc/blob/master/Luminary099/FRESH_START_AND_RESTART.agc#L215 |
| **Local Original File** | [FRESH_START_AND_RESTART.agc](../../../reference/source/agc/virtualagc-Luminary099/FRESH_START_AND_RESTART.agc) ([chrislgarry mirror](../../../reference/source/agc/Luminary099/FRESH_START_AND_RESTART.agc)) |
| **Purpose** | Distinguishes a full Fresh Start (`SLAP1` / `V36`) from Hardware Restarts (`GOPROG` at `4000₈` `GOJAM`) and Software Restarts (`ENEMA` from `BAILOUT`/`WHIMPER`), re-initializing OS tables while preserving spacecraft state and re-dispatching protected `PHASE` groups. |
| **Inputs** | Hardware `GOJAM` entry at `GOPROG` (after parity/clock/voltage fault), `TC POSTJUMP; CADR ENEMA` (from `BAILOUT`), or `SLAP1` (DSKY `V36`). |
| **Outputs** | Clears transient scheduler/Waitlist state (`PRIORITY`, `VACnUSE`, `LST1`/`LST2`, `TIME3`–`TIME6`, `DSPTAB`), verifies `-PHASEk`/`PHASEk` complement pairs, and restarts all active groups (`1`–`6`) via `RESTARTS` (`SWCALL`). |
| **Registers Affected** | `A`, `L`, `Q`, `EBANK`, `BBANK`, `SUPERBNK`, `Z`, `TIME3`–`TIME5`. |
| **Memory Effects** | Increments `REDOCTR`, clears `PRIORITY`..`PRIORITY+84D` (`-0`), restores `VAC1USE`–`VAC5USE`, resets `LST1`/`LST2` (`ENDTASK`), sets `T5ADR = DAPIDLER`, resets I/O channels selectively (preserving engine-on/off and IMU flags), and checks/restores `ERESTORE` (`SKEEP5`–`SKEEP7`). |
| **Calling Conventions** | Hardware vector `4000₈` jumps to `GOPROG`; software `WHIMPER` jumps to `ENEMA`; `V36` jumps to `SLAP1`; cleanup callers invoke `TC BANKCALL; CADR MR.KLEAN` or `V37KLEAN`. |
| **Execution Constraints** | Runs under `INHINT`; `STARTSB2` must preserve engine state (`DSALMOUT` / `ENGONBIT`), IMU alignment/gimbal discrete bits (`CHAN12`, `IMODES30`), and `PROG`/`GIMBAL LOCK`/`NO ATT` lamps on hardware restart while resetting volatile OS queues. |
| **Callers / Callees** | **Callers:** `GOJAM` (`4000₈`), `WHIMPER` (`ALARM_AND_ABORT.agc`), `PINBALL` (`V36`), `GOPOODOO`. **Callees:** `STARTSUB`/`STARTSB1`/`STARTSB2`, `LIGHTSET`, `MMDSPLAY`, `RESTARTS` (`RESTARTS_ROUTINE.agc`), `DUMMYJOB +2`, `GOTOPOOH`. |

---

## Verbatim Assembly Excerpt (`GOPROG`, `ENEMA`, & `STARTSUB`)

```agc
0215: GOPROG		INCR	REDOCTR		# ADVANCE RESTART COUNTER.
0216: 
0217: 		LXCH	Q
0218: 		EXTEND
0219: 		ROR	SUPERBNK
0220: 		DXCH	RSBBQ
...
0256: DORSTART	TC	STARTSUB	# DO INITIALIZATION AFTER ERASE RESTORE.
...
0274: 		CA	BIT4		# TURN ON THROTTLE COUNTER
0275: 		EXTEND
0276: 		WOR	CHAN14		# TURN ON THRUST DRIVE
0277: 		CS	FLAGWRD5
0278: 		MASK	ENGONBIT
0279: 		CCS	A
0280: 		TCF	+5
0281: 		CAF	BIT13
0282: 		EXTEND
0283: 		WOR	DSALMOUT	# TURN ENGINE ON
0284: 		TCF	GOPROG3
0285:  +5		CAF	BIT14
0286: 		EXTEND
0287: 		WOR	DSALMOUT	# TURN ENGINE OFF.
0288: 		TCF	GOPROG3
0289: 
0290: ENEMA		INHINT
0291: 		TC	STARTSB1
0292: 		TCF	GOPROG2A
...
0299: GOPROG3		CAF	NUMGRPS		# VERIFY PHASE TABLE AGREEMENTS
0300: PCLOOP		TS	MPAC +5
0301: 		DOUBLE
0302: 		EXTEND
0303: 		INDEX	A
0304: 		DCA	-PHASE1		# COMPLEMENT INTO A, DIRECT INTO L.
0305: 		EXTEND
0306: 		RXOR	LCHAN		# RESULT MUST BE -0 FOR AGREEMENT.
0307: 		CCS	A
0308: 		TCF	PTBAD		# RESTART FAILURE.
0309: 		TCF	PTBAD
0310: 		TCF	PTBAD
0311: ## Page 217
0312: 		CCS	MPAC +5		# PROCESS ALL RESTART GROUPS.
0313: 		TCF	PCLOOP
```

## Architectural Commentary

1. **Three Restart Entry Tiers (`SLAP1`, `GOPROG`, `ENEMA`):**
   - **`SLAP1` (Fresh Start, lines `47`–`187`):** Triggered on power-up or astronaut `V36`. Turns off engines and RCS jets (`CHAN5`, `CHAN6`), zeroes `FAILREG` and `REDOCTR`, resets `STATE` flagwords (preserving `REFSMFLG`, `SURFFLAG`, `CMOONFLG`, `LMOONFLG`, `APSFLAG`), wipes all phase groups (`MR.KLEAN`), and drops to `DUMMYJOB`.
   - **`GOPROG` (Hardware Restart, lines `215`–`288`):** Triggered by hardware `GOJAM` at address `4000₈` (parity error, voltage transient, scaler/oscillator fault, or T-fail watchdog). Increments `REDOCTR`, saves `RSBBQ`, checks whether the erasable self-test `ERASCHK` was mid-swap (`ERESTORE`/`SKEEP5`–`SKEEP7` atomic rollback!), re-asserts engine on/off hardware discretes from `FLAGWRD5` (`ENGONBIT`), and falls into `GOPROG3`.
   - **`ENEMA` (Software Restart, lines `290`–`297`):** Triggered by `BAILOUT`/`WHIMPER` (e.g., `1201`/`1202` alarms). Enters `STARTSB1`/`STARTSB2` (skipping `ERASCHK` and `STARTSUB`'s downlink reset if `GOPROG2`, though `ENEMA` calls `STARTSB1` -> `STARTSB2`), clearing `WAITLIST` (`LST1`/`LST2`), `EXECUTIVE` (`PRIORITY`/`VACnUSE`), and `TIME3`–`TIME6` (`T5ADR = DAPIDLER`), while preserving `DSALMOUT` engine discretes and all `PHASE` groups, then runs `GOPROG3`!
2. **Double-Buffered Phase Integrity Check (`GOPROG3`/`PCLOOP`, lines `299`–`313`):**
   Every restart group `k` (`1..6`) stores both `-PHASEk` and `PHASEk` in consecutive words. `PHASCHNG` updates `PHASEk` **first** and `-PHASEk` **last** (lines `340` and `380` of `PHASE_TABLE_MAINTENANCE.agc`), so a hardware restart occurring mid-update leaves `-PHASEk != ~PHASEk`! `PCLOOP` checks `(−PHASEk) XOR PHASEk == 77777₈` (`-0` in `CCS A`) across all groups; any mismatch jumps to `PTBAD` (`OCT 1107` alarm + `DOFSTRT1` soft reset).
3. **Why `P66` (`RODFLAG`) & `R10` (`DIDFLAG`) Clear on Restart (`lines 320`–`330`):** Notice `GOPROG3` explicitly clears `DIDFLBIT`, `RODFLBIT`, and `P21FLBIT` so that if a restart occurred during `P66` landing or `R10` analog displays, the restarted task cleanly re-initializes its hardware/PIPA deltas without corrupting `VDGVERT` (see `RESTART?` in `LUNAR_LANDING_GUIDANCE_EQUATIONS.agc` line `219`)!

Proceed to [[Restart Protection - PHASE Tables and GOPROG]].
