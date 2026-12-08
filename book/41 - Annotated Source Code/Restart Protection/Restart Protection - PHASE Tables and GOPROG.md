---
title: Restart Protection - PHASE Tables and GOPROG
aliases:
  - PHASCHNG and RESTARTS
  - Luminary099 PHASE Tables
tags:
  - apollo
  - agc
  - luminary099
  - restart-protection
  - phase-tables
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

# Restart Protection - PHASE Tables and GOPROG

**Navigation:** [[Annotated Source Code Index]] | Prev: [[Restart Protection - Overview]] | Next: [[Powered Descent - Overview]]
**Related Chapters & KG:** [[Chapter 10 - Fault Tolerance]] | [[Restart Groups and PHASE Tables]] | [[Restart Protection and PHASE Tables]]
**References:** [[REF-LUM-003]] | [[REF-AGC-002]]

## Routine Metadata

| Field | Value |
| :--- | :--- |
| **Original Filename** | `PHASE_TABLE_MAINTENANCE.agc`, `RESTARTS_ROUTINE.agc`, and `RESTART_TABLES.agc` |
| **Software Version** | `Luminary 1A` (Revision `099`, Apollo 11 LM; `2021112-061`) |
| **Routine / Symbol** | `PHASCHNG`, `2PHSCHNG`, `PHSCHNG2`, `RESTARTS`, `ITSAVAR`, `ITSATBL`, `SIZETAB`, `5.2SPOT`, `5.4SPOT`, `4.27SPOT` |
| **Source Line Range** | `PHASE_TABLE_MAINTENANCE.agc` lines `206`–`413`; `RESTARTS_ROUTINE.agc` lines `41`–`314`; `RESTART_TABLES.agc` lines `99`–`302` |
| **Original Listing Page** | `PHASE_TABLE_MAINTENANCE.agc` pp. `1295`–`1302`; `RESTARTS_ROUTINE.agc` pp. `1303`–`1308`; `RESTART_TABLES.agc` pp. `238`–`243` |
| **Upstream Permalink** | https://github.com/virtualagc/virtualagc/blob/master/Luminary099/PHASE_TABLE_MAINTENANCE.agc#L206 |
| **Local Original File** | [PHASE_TABLE_MAINTENANCE.agc](../../../reference/source/agc/virtualagc-Luminary099/PHASE_TABLE_MAINTENANCE.agc), [RESTARTS_ROUTINE.agc](../../../reference/source/agc/virtualagc-Luminary099/RESTARTS_ROUTINE.agc), and [RESTART_TABLES.agc](../../../reference/source/agc/virtualagc-Luminary099/RESTART_TABLES.agc) |
| **Purpose** | Records atomic checkpoints (`PHASCHNG`/`2PHSCHNG`) across 6 independent restart groups and decodes those checkpoints (`RESTARTS`) after a hardware/software restart to re-enqueue jobs (`FINDVAC`/`NOVAC`), timed tasks (`WAITLIST` compensated by `TBASEk`), or `LONGCALL`s (compensated by `LONGBASE`). |
| **Inputs** | `PHASCHNG`: 15-bit octal descriptor `OCT XXXXX` (`Type A`, `Type B`, or `Type C`) + optional priority/`-GENADR`/`2CADR`. `RESTARTS`: `MPAC` = phase word (`TEMPPHS`), `MPAC+5` = group index `0..5` (`NUMGRPS`). |
| **Outputs** | Updated `PHASE1`–`PHASE6`, `-PHASE1`–`-PHASE6`, `TBASE1`–`TBASE6`, `LONGBASE`, `PHSNAME1`–`PHSNAME6`, `PHSPRDT1`–`PHSPRDT6` (`PHASCHNG`), or newly scheduled Executive/Waitlist work (`RESTARTS`). |
| **Registers Affected** | `A`, `L`, `Q`, `EBANK`, `FBANK`, `BBANK`, `CYR`, `SR`. |
| **Memory Effects** | Mutates `PHASEk`/`-PHASEk` tables and temporary registers `TEMPG`, `TEMPP`, `TEMPNM`, `TEMPBB`, `TEMPSW`, `TEMPSW2`, `TEMPPR`, `GOLOC`, `POINTER`, `LONGTIME`. |
| **Calling Conventions** | `TC PHASCHNG; OCT XXXXX` (or `TC 2PHSCHNG; OCT XXXXX; OCT YYYYY`). `GOPROG3` invokes `RESTARTS` via `TC SWCALL` for each active group (`PHASEk > 0`). |
| **Execution Constraints** | `PHASCHNG` runs under `INHINT`, writes `PHASEk` before `-PHASEk` for crash-consistency, and restricts `Type A` even phases to 2 entries (`6` words) and odd phases to 1 entry (`3` words) in `RESTART_TABLES.agc`. |
| **Callers / Callees** | **Callers:** `P63LM`, `LUNLAND`, `SERVICER`, `BURNBABY`, `GOPOODOO`, `GOPROG3`. **Callees:** `FINDVAC`, `NOVAC`, `WAITLIST`, `LONGCALL`, `INITDSP` (`X.1` display restart). |

---

## Verbatim Assembly Excerpt (`PHASCHNG` Bitfields, `RESTART_TABLES.agc`, & `RESTARTS`)

From `PHASE_TABLE_MAINTENANCE.agc` (lines `184`–`188`, `338`–`380`, pp. `1297`, `1301`):

```agc
0184: # SUMMARY OF BITS
0185: #	TYPE A		TL0 00P PPP PPP GGG
0186: #	TYPE B		TL1 DAP PPP PPP GGG
0187: #	TYPE C		TL0 1AD XXX CJW GGG
...
0338: 		CA	TEMPP		# START STORING THE PHASE INFORMATION
0339: 		NDX	TEMPG
0340: 		TS	PHASE1 -2
...
0378: BELOW4		CS	TEMPP		# AND STORE THE FINAL PART OF THE PHASE
0379: 		NDX	TEMPG
0380: 		TS	-PHASE1 -2
```

From `RESTART_TABLES.agc` (lines `257`–`287`, pp. `242`–`243`, showing Group 5 `SERVICER` / `REREADAC` recovery):

```agc
0257: 5.2SPOT		OCT	22000
0258: 		EBANK=	DVCNTR
0259: 		2CADR	NORMLIZE
0260: 		
0261: 		DEC	200
0262: 		EBANK=	DVCNTR
0263: 		-2CADR	REREADAC
0264: 		
0265: 5.4SPOT		DEC	200
0266: 		EBANK=	DVCNTR
0267: 		-2CADR	REREADAC
0268: 
0269: 		OCT	20000
0270: 		EBANK=	DVCNTR
0271: 		2CADR	SERVICER
```

And `RESTARTS_ROUTINE.agc` `FINDTIME` (lines `126`–`143`, pp. `1304`–`1305`, compensating Waitlist delay for elapsed time since `TBASEk`):

```agc
0126: FINDTIME	COM			# MAKE NEGITIVE SINCE IT WILL BE SUBTRACTD
0127: 		TS	L		# AND SAVE
0128: 		NDX	TEMP2G
0129: 		CS	TBASE1
0130: 		EXTEND
0131: 		SU	TIME1
0132: 		CCS	A
0133: 		COM
0134: ## Page 1305
0135: 		AD	OCT37776
0136: 		AD	ONE
0137: 		AD	L
0138: 		CCS	A
0139: 		CA	ZERO
0140: 		TCF	+2
0141: 		TCF	+1
0142: IMEDIATE	AD	ONE
0143: 		TC	GOLOC -1
```

## Architectural Commentary

1. **Three Checkpoint Encodings (`Type A`, `Type B`, `Type C`):**
   - **`Type A` (`TL0 00P PPP PPP GGG`):** Fixed table entry in `RESTART_TABLES.agc`. `G.0` deactivates group `G` (`OCT 00003` turns off Group 3); `G.1` restarts the DSKY display (`INITDSP` at prio `14`, line `60` of `RESTARTS_ROUTINE.agc`); `G.odd` restarts 1 item; `G.even` restarts **2** items (`PHSPART2`, lines `308`–`314` of `RESTARTS_ROUTINE.agc`).
   - **`Type C` (`TL0 1AD XXX CJW GGG`):** Variable/inline restart stored in `PHSNAMEk` and `PHSPRDTk` (no table slot needed!). For example, `LUNLAND` (`LUNAR_LANDING_GUIDANCE_EQUATIONS.agc` lines `129`–`131`) executes `TC PHASCHNG; OCT 05023; OCT 21000` (`Type C`: `G=3`, `J=1`, `D=1`, `A=0`, `T=0`, `L=0` — restart `LUNLAND` itself as a `FINDVAC` job at priority `21000₈`)!
   - **`Type B` (`TL1 DAP PPP PPP GGG`):** Hybrid checkpoint! Simultaneously restarts a variable `FINDVAC`/`NOVAC` job (`ITSLIKEB`, lines `144`–`157`) AND the first entry of fixed table `G.phase` (`PRT2CADR -> GETPART2`).
2. **Table Encoding Convention in `RESTART_TABLES.agc`:** Look at `5.4SPOT` (lines `265`–`271`):
   - Positive `CADRTAB` + positive `PRDTTAB` = `FINDVAC` job (`SERVICER` at `OCT 20000`); negative `PRDTTAB` = `NOVAC` job.
   - Negative `-2CADR` = `WAITLIST` task (`REREADAC` at `DEC 200` = `2.00` seconds after `TBASE5`!).
   - Negative `-GENADR` + positive `BBCON` = `LONGCALL` (`2.3SPOT`, `4.25SPOT`).
3. **Time-Compensated Waitlist Recovery (`FINDTIME`):** Because `TIME1` keeps ticking across a software/hardware restart, `FINDTIME` computes `elapsed = TIME1 - (-TBASEk)` (since `TBASEk` is stored negated as `CS TIME1` at line `363` of `PHASE_TABLE_MAINTENANCE.agc`) and subtracts `elapsed` from the scheduled delta `dT`. If `dT - elapsed <= 0`, `IMEDIATE` schedules the task in `1` centisecond (`AD ONE`) so `REREADAC`'s 2-second PIPA cadence never drifts or stalls after a `1201`/`1202` restart!

Proceed to [[Powered Descent - Overview]].
