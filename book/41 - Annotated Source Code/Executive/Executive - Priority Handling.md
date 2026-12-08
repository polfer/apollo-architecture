---
title: Executive - Priority Handling
aliases:
  - CHANJOB
  - EJSCAN
  - CHANG1 and CHANG2
tags:
  - apollo
  - agc
  - luminary099
  - executive
  - priority
  - scheduling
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

# Executive - Priority Handling

**Navigation:** [[Annotated Source Code Index]] | Prev: [[Executive - NOVAC]] | Next: [[Executive - Resource Exhaustion]]
**Related Chapters & KG:** [[Chapter 08 - Operating System]] | [[Chapter 09 - Concurrency and Interrupts]] | [[Executive Priority Job Scheduler]]
**References:** [[REF-LUM-001]] | [[REF-AGC-002]]

## Routine Metadata

| Field | Value |
| :--- | :--- |
| **Original Filename** | `EXECUTIVE.agc` |
| **Software Version** | `Luminary 1A` (Revision `099`, Apollo 11 LM; `2021112-061`) |
| **Routine / Symbol** | `CHANG1`, `CHANG2`, `CHANJOB`, `JOBSLEEP`, `JOBWAKE`, `PRIOCHNG`, `ENDOFJOB`, `EJSCAN`, `EJ1`, `EJ2` |
| **Source Line Range** | Lines `77`–`124` (stubs), `217`–`462` (core handlers) |
| **Original Listing Page** | Pages `1103`–`1105`, `1108`–`1115` |
| **Upstream Permalink** | https://github.com/virtualagc/virtualagc/blob/master/Luminary099/EXECUTIVE.agc#L219 |
| **Local Original File** | [EXECUTIVE.agc](../../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) |
| **Purpose** | Implements cooperative job preemption (`CHANG1`/`CHANG2` -> `CHANJOB`), symmetric Core Set 0 context swapping, dynamic priority adjustment (`PRIOCHNG`), sleep/wake synchronization (`JOBSLEEP`/`JOBWAKE`), and highest-priority rescanning on job termination (`ENDOFJOB` -> `EJSCAN`). |
| **Inputs** | `NEWJOB` (relative Core Set offset `12`..`84` decimal), `A` = new priority (`PRIOCHNG`) or wake `FCADR` (`JOBWAKE`), `Q` = caller return address (`CHANG1`, `JOBSLEEP`). |
| **Outputs** | Resumes the highest-priority active job (`DTCB` for native jobs, `TCF INTRSM` for interpretive jobs) or transitions to `DUMMYJOB` if no active jobs remain. |
| **Registers Affected** | `A`, `L`, `Q`, `FBANK`, `BBANK`, `SUPERBNK`, `Z`, `OVFIND`, `FIXLOC`. |
| **Memory Effects** | Swaps all 12 words of Core Set `0` (`LOC`, `BANKSET`, `MPAC`–`MPAC+6`, `PUSHLOC`, `PRIORITY`) with Core Set `NEWJOB`; updates `BUF`–`BUF+2`, `NEWJOB`, and `VACnUSE` on `ENDOFJOB`. |
| **Calling Conventions** | Cooperative preemption poll: `CCS NEWJOB; TCF CHANG1` (native) or `DANZIG` -> `TCF CHANG2` (Interpreter). Termination: `TCF ENDOFJOB`. |
| **Execution Constraints** | `CHANJOB` and `EJSCAN` run under `INHINT`; `CHANG1` relies on `BBANK` being valid before swap; `EJSCAN` hardcodes an unrolled 7-slot scan (`PRIORITY +12D`..`PRIORITY +84D`). |
| **Callers / Callees** | **Callers:** `DANZIG` (`INTERPRETER.agc`), `SERVICER`, `PINBALL`, `LUNLAND`. **Callees:** `INTRSM` (`INTERPRETER.agc`), `DUMMYJOB` (`EXECUTIVE.agc`), `ADVAN`. |

---

## Verbatim Assembly Excerpt (`CHANJOB` Context Swap & `EJSCAN` Priority Scan)

```agc
0217:  -2		LXCH	LOC
0218:  -1		CAE	BANKSET		# BANKSET, NOT BBANK, HAS RIGHT CONTENTS.
0219: CHANJOB		INHINT
0220: 		EXTEND
0221: 		ROR	SUPERBNK	# PICK UP CURRENT SBANK FOR BBCON
0222: 		XCH	L		# LOC IN A AND BBCON IN L.
0223:  +4		INDEX	NEWJOB		# SWAP LOC AND BANKSET.
0224: 		DXCH	LOC
0225: 		DXCH	LOC
0226: 
0227: 		CAE	BANKSET
0228: 		EXTEND
0229: 		WRITE	SUPERBNK	# SET SBANK FOR NEW JOB.
...
0254: 		DXCH	PUSHLOC
0255: 		INDEX	NEWJOB
0256: 		DXCH	PUSHLOC
0257: 		DXCH	PUSHLOC		# SWAPS PUSHLOC AND PRIORITY.
0258: 		CAF	LOW9		# SET FIXLOC TO BASE OF VAC AREA.
0259: 		MASK	PRIORITY
0260: 		TS	FIXLOC
...
0273: ENDPRCHG	RELINT
0274: 		DXCH	LOC		# BASIC JOBS HAVE POSITIVE ADDRESSES, SO
0275: 		EXTEND			# DISPATCH WITH A DTCB.
0276: 		BZMF	+2		# IF INTERPRETIVE, SET UP EBANK, ETC.
0277: 		DTCB
0278: ## Page 1110
0279: 		COM			# EPILOGUE TO JOB CHANGE FOR INTERPRETIVE
0280: 		AD	ONE
0281: 		TS	LOC		# RESUME.
0282: 		TCF	INTRSM
```

And the unrolled linear priority scanner `EJSCAN` (lines `393`–`461`, pp. `1113`–`1115`):

```agc
0393: EJSCAN		CCS	PRIORITY +12D
0394: 		TC	EJ1
0395: 		TC	CCSHOLE
0396: 		TCF	+1
0397: 
0398: 		CCS	PRIORITY +24D	# EXAMINE EACH PRIORITY REGISTER TO FIND
0399: 		TC	EJ1		# THE JOB OF HIGHEST ACTIVE PRIORITY.
0400: 		TC	CCSHOLE
0401: 		TCF	+1
...
0448: EJ1		TS	BUF 	+2
0449: 		AD	BUF 	+1	# - OLD HIGH PRIORITY.
0450: 		CCS	A
0451: 		CS	BUF 	+2
0452: 		TCF	EJ2		# NEW HIGH PRIORITY.
0453: 		NOOP
0454: 		INDEX	Q
0455: 		TC	2		# PROCEED WITH SEARCH.
0456: 
0457: EJ2		TS	BUF 	+1
0458: 		EXTEND
0459: 		QXCH	BUF		# FOR LOCATING CCS PRIORITY + X INSTR.
0460: 		INDEX	BUF
0461: 		TC	2
```

## Architectural Commentary

1. **Symmetric Triple-`DXCH` In-Place Swap (`CHANJOB`):** Instead of maintaining a separate "current job pointer" and indexing every job state read through a pointer, the AGC Executive keeps the **currently running job physically in Core Set 0**. Swapping Core Set `0` with Core Set `NEWJOB` uses the classic 3-instruction `DXCH` / `INDEX NEWJOB; DXCH` / `DXCH` triple exchange for `LOC`/`BANKSET`, `MPAC`..`MPAC+6`, and `PUSHLOC`/`PRIORITY` — requiring zero temporary stack buffers!
2. **Signed `LOC` Distinguishes Native vs. Interpretive Suspension:** Look at `CHANG2` (line `84`: `CS LOC # NEGATIVE LOC SHOWS JOB = INTERPRETIVE.`) vs. `ENDPRCHG` (lines `274`–`282`):
   - A native job suspended via `CHANG1` has a positive `LOC`, so `BZMF +2` falls through to `DTCB` (`DXCH Z` + bank restore).
   - An interpretive job suspended via `CHANG2` has `LOC` stored negated (`-LOC`), so `BZMF +2` branches to `COM; AD ONE; TS LOC; TCF INTRSM`, restoring the absolute `LOC` and re-entering the Interpreter dispatcher (`INTERPRETER.agc` line `67`).
   - Meanwhile, the overflow indicator `OVFIND` (which is a shared global register) is packed into the sign of `PUSHLOC` during the swap (`lines 247`–`252` and `262`–`270`) so interpretive overflow state survives preemption cleanly!
3. **Unrolled `EJSCAN` & `-CCSPR` Offset Trick:** Notice lines `403`–`406` and `442`–`446`: `EJSCAN` places the constant `-CCSPR (-CCS PRIORITY)` directly inside the unreachable `+0` branch slot of `PRIORITY +36D` (a classic AGC space-saving trick!), and `EJ2` records `Q` (the return address just after `TC EJ1`) in `BUF`. At the end of the scan (`line 442`), `INDEX A; CAF 0 -1` reads back the `CCS PRIORITY + k*12D` instruction word itself and adds `-CCS PRIORITY`, yielding `k*12D` (`NEWJOB`) in just three instructions!

Proceed to [[Executive - Resource Exhaustion]].
