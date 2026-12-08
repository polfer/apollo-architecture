---
title: Executive - Job Allocation
aliases:
  - FINDVAC
  - Core Sets and VAC Areas
tags:
  - apollo
  - agc
  - luminary099
  - executive
  - allocation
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

# Executive - Job Allocation

**Navigation:** [[Annotated Source Code Index]] | Prev: [[Executive - Overview]] | Next: [[Executive - NOVAC]]
**Related Chapters & KG:** [[Chapter 08 - Operating System]] | [[Core Sets and Vector Accumulator Areas]] | [[Core Set]] | [[VAC Area]]
**References:** [[REF-LUM-001]] | [[REF-AGC-002]]

## Routine Metadata

| Field | Value |
| :--- | :--- |
| **Original Filename** | `EXECUTIVE.agc` |
| **Software Version** | `Luminary 1A` (Revision `099`, Apollo 11 LM; `2021112-061`) |
| **Routine / Symbol** | `FINDVAC`, `SPVAC`, `FINDVAC2`, `VACFOUND`, `NOVAC2`, `NOVAC3`, `CORFOUND` |
| **Source Line Range** | Lines `57`–`73` (`FINDVAC`, `SPVAC`), `138`–`192` (`FINDVAC2`–`SPECTEST`) |
| **Original Listing Page** | Pages `1103`, `1106`–`1107` |
| **Upstream Permalink** | https://github.com/virtualagc/virtualagc/blob/master/Luminary099/EXECUTIVE.agc#L57 |
| **Local Original File** | [EXECUTIVE.agc](../../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) |
| **Purpose** | Allocates one of 5 static Vector Accumulator (`VAC`) work areas (for interpretive or multi-register jobs) and one of 7 static Core Sets (`PRIORITY`..`PRIORITY+84D`), initializing `PUSHLOC` and `NEWJOB`. |
| **Inputs** | `A` = 6-bit octal priority shifted into high bits (`PRIOxx`, e.g., `PRIO20` = `20000₈`); `Q` points to `2CADR` of job (`FINDVAC`), or `A,L` holds `2CADR` and `NEWPRIO` holds priority (`SPVAC`). |
| **Outputs** | Allocated Core Set (`LOC`, `BANKSET`, `PRIORITY`, `PUSHLOC`) and reserved `VACnUSE = +0`; `LOCCTR` holds the relative byte/word offset (`0, 12, 24, ..., 84` decimal) of the allocated Core Set. |
| **Registers Affected** | `A`, `L`, `Q`, `FBANK`, `OVFIND`, `FIXLOC`. |
| **Memory Effects** | Zeroes chosen `VACnUSE` (`VAC1USE`–`VAC5USE`); writes `NEWPRIO`, `NEWLOC`–`NEWLOC+1`, `EXECTEM1`–`EXECTEM2`, `LOCCTR`, `PRIORITY+LOCCTR`, `PUSHLOC+LOCCTR`, `LOC+LOCCTR`, `BANKSET+LOCCTR`, and `NEWJOB`. |
| **Calling Conventions** | Normal call: `CAF PRIOxx; TC FINDVAC; 2CADR JOBNAME` (returns to `Q+2`). `SPVAC` variant: caller executes `INHINT`, stores priority in `NEWPRIO`, loads `2CADR` in `A,L`, and calls `TC SPVAC`. |
| **Execution Constraints** | Runs under `INHINT` until `ENDFIND` (or caller's `RELINT`). Fixed upper bound: **5 VAC areas** (`44` words each) and **7 Core Sets** (`12` words each). |
| **Callers / Callees** | **Callers:** `RODTASK` (`LUNAR_LANDING_GUIDANCE_EQUATIONS.agc`), `RESTARTS` (`RESTARTS_ROUTINE.agc`), `P20`/`SERVICER`/mission programs. **Callees:** `BAILOUT1` on exhaustion, `SETLOC` / `ENDFIND`. |

---

## Verbatim Assembly Excerpt (`FINDVAC` & `FINDVAC2` / `VACFOUND`)

```agc
0057: FINDVAC		INHINT
0058: 		TS	NEWPRIO
0059: 		EXTEND
0060: 		INDEX	Q
0061: 		DCA	0
0062: SPVACIN		DXCH	NEWLOC
0063: 		CAF	EXECBANK
0064: 		XCH	FBANK
0065: 		TCF	FINDVAC2	# OFF TO EXECUTIVE SWITCHED-BANK.
...
0138: FINDVAC2	TS	EXECTEM1	# (SAVE CALLER'S BANK FIRST.)
0139: 		CCS	VAC1USE
0140: 		TCF	VACFOUND
0141: 		CCS	VAC2USE
0142: 		TCF	VACFOUND
0143: 		CCS	VAC3USE
0144: 		TCF	VACFOUND
0145: 		CCS	VAC4USE
0146: 		TCF	VACFOUND
0147: 		CCS	VAC5USE
0148: 		TCF	VACFOUND
0149: 		LXCH	EXECTEM1
0150: 		CA	Q
0151: 		TC	BAILOUT1
0152: 		OCT	1201		# NO VAC AREAS.
0153: 
0154: VACFOUND	AD	TWO		# RESERVE THIS VAC AREA BY STORING A ZERO
0155: 		ZL			# IN ITS VAC USE REGISTER AND STORE THE
0156: 		INDEX	A		# ADDRESS OF THE FIRST WORD OF IT IN THE
0157: 		LXCH	0 	-1	# LOW NINE BITS OF THE PRIORITY WORD.
0158: 		ADS	NEWPRIO
```

## Architectural Commentary

1. **Self-Describing Free-List via `VACnUSE`:** Each `VACnUSE` register (`VAC1USE` through `VAC5USE`, initialized in `STARTSB2` at lines `529`–`538` of `FRESH_START_AND_RESTART.agc` spaced by `LTHVACA DEC 44`) does double duty:
   - When free, `VACnUSE` holds the **erasable address of `VACnUSE` itself** (which is positive non-zero).
   - `CCS VACnUSE` checks whether it is `> 0`; if so, `CCS` leaves `VACnUSE - 1` in `A` and takes the `TCF VACFOUND` branch!
   - `VACFOUND` adds `2` (`AD TWO`) to `A`, forming `addr(VACnUSE) + 1` (the address of the **first data word** of the chosen `VAC` work area right after `VACnUSE`), zeroes `L` (`ZL`), and executes `INDEX A; LXCH 0 -1` — which swaps `L` (`0`) into `VACnUSE` (marking that VAC area allocated) while keeping `A = addr(VACnUSE) + 1` intact. `ADS NEWPRIO` then adds that base data-word address directly into the low 9 bits of `NEWPRIO` in a single instruction.
2. **Core Set Table Scan (`NOVAC2` / `NOVAC3`, lines `160`–`170`):** Next, `FINDVAC2` falls directly into `NOVAC2`. With `NO.CORES = DEC 7` (line `167`), the countdown `CCS EXECTEM2` executes `8` iterations (`7, 6, 5, 4, 3, 2, 1, 0`) across Core Sets `0` through `7` spaced by `COREINC = DEC 12` (`line 323`: `PRIORITY`, `PUSHLOC`, `LOC`, `BANKSET`, `MPAC`–`MPAC+6`, plus 1 alignment/padding word — although line `162`'s comment says `SEVEN SETS OF ELEVEN REGISTERS EACH`, `STARTSB2` clears all 8 slots `PRIORITY` through `PRIORITY +84D`). Core Set `0` holds the currently running job, and Core Sets `1..7` (`+12D` through `+84D`) hold up to 7 queued/sleeping background jobs.
3. **Free vs. Active vs. Sleeping Encoding in `PRIORITY` (`lines 165`–`172`):** `CCS PRIORITY` dispatches four ways on the signed priority word:
   - `PRIORITY > +0` (active job) -> branches to `TCF NEXTCORE` (`line 166`)
   - `PRIORITY == +0` -> unreachable slot holding `NO.CORES DEC 7` (`line 167`)
   - `PRIORITY < -0` (sleeping job, negated by `JOBSLP1`) -> branches to `TCF NEXTCORE` (`line 168`)
   - `PRIORITY == -0` (free Core Set) -> falls through to `CORFOUND` (`line 172`)!
   That 4-way `CCS` dispatch distinguishes *active*, *sleeping*, and *available* slots in a single machine instruction.
4. **Immediate vs. Queued Dispatch (`SPECTEST` vs. `SETLOC`):** If `LOCCTR == 0` (the CPU was idle, so Core Set `0` was free) and `NEWJOB` is `-0` (`SPECTEST`), `NEWJOB` is set to `+0` so `DUMMYJOB`'s `ADVAN` loop will immediately dispatch via `NUDIRECT` without a Core Set swap. Otherwise (`SETLOC`), the new priority is compared against the current highest-priority Core Set (`INDEX NEWJOB; CS PRIORITY; AD NEWPRIO`), updating `NEWJOB = LOCCTR` only if the new job strictly outranks the current leader.

Proceed to [[Executive - NOVAC]], [[Executive - Priority Handling]], and [[Executive - Resource Exhaustion]].
