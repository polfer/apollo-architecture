---
title: Executive - NOVAC
aliases:
  - NOVAC
  - FAKEPRET
tags:
  - apollo
  - agc
  - luminary099
  - executive
  - novac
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

# Executive - NOVAC

**Navigation:** [[Annotated Source Code Index]] | Prev: [[Executive - Job Allocation]] | Next: [[Executive - Priority Handling]]
**Related Chapters & KG:** [[Chapter 08 - Operating System]] | [[Executive Priority Job Scheduler]] | [[Executive]]
**References:** [[REF-LUM-001]] | [[REF-AGC-002]]

## Routine Metadata

| Field | Value |
| :--- | :--- |
| **Original Filename** | `EXECUTIVE.agc` |
| **Software Version** | `Luminary 1A` (Revision `099`, Apollo 11 LM; `2021112-061`) |
| **Routine / Symbol** | `NOVAC`, `FAKEPRET`, `NOVAC2`, `ENDFIND` |
| **Source Line Range** | Lines `42`–`53` (`NOVAC`), `126`–`131` (`ENDFIND`, `FAKEPRET`), `160`–`169` (`NOVAC2`) |
| **Original Listing Page** | Pages `1103`, `1105`–`1106` |
| **Upstream Permalink** | https://github.com/virtualagc/virtualagc/blob/master/Luminary099/EXECUTIVE.agc#L42 |
| **Local Original File** | [EXECUTIVE.agc](../../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) |
| **Purpose** | Schedules a native-mode ("basic") Executive job that requires **no** 44-word `VAC` work area, consuming only a 12-word Core Set (`PRIORITY`, `PUSHLOC`, `LOC`, `BANKSET`, `MPAC`–`MPAC+6`) and never triggering a `1201` VAC exhaustion alarm. |
| **Inputs** | `A` = shifted job priority (`PRIOxx`, bits `10`–`14`); `Q` points to inline `2CADR` of target basic job. |
| **Outputs** | Core Set initialized with `PRIORITY = PRIOxx + FAKEPRET`, `PUSHLOC = FAKEPRET`, `LOC`/`BANKSET` = target `2CADR`, and `NEWJOB` updated if priority exceeds current highest job; returns to caller at `Q+2` with caller's `FBANK` restored. |
| **Registers Affected** | `A`, `L`, `Q`, `FBANK`, `OVFIND`, `FIXLOC`. |
| **Memory Effects** | Mutates `NEWPRIO`, `NEWLOC`–`NEWLOC+1`, `EXECTEM1`, `EXECTEM2`, `LOCCTR`, chosen Core Set (`PRIORITY`, `PUSHLOC`, `LOC`, `BANKSET`), and `NEWJOB`. Leaves `VAC1USE`–`VAC5USE` completely untouched. |
| **Calling Conventions** | `CAF PRIOxx; TC NOVAC; 2CADR BASICJOB` (or `EBANK= ...; 2CADR BASICJOB`). Returns to `Q+2` via `ENDFIND`. |
| **Execution Constraints** | Target job **must not** enter the Mathematical Interpreter (`TC INTPRET`) or access VAC-relative work-area addresses unless it separately acquires a VAC area; interrupts inhibited (`INHINT`) during call until `ENDFIND`. |
| **Callers / Callees** | **Callers:** `SVCT3` (`WAITLIST.agc`), `SETUPDSP` (`PHASE_TABLE_MAINTENANCE.agc`), `RESTARTS` (`RESTARTS_ROUTINE.agc` for negative priorities), `SERVICER` / `R10`. **Callees:** `NOVAC2` -> `CORFOUND` -> `ENDFIND`, or `BAILOUT1` (`OCT 1202`) if all Core Sets are occupied. |

---

## Verbatim Assembly Excerpt (`NOVAC`, `ENDFIND`, & `FAKEPRET`)

```agc
0042: NOVAC		INHINT
0043: 		AD	FAKEPRET	# LOC(MPAC +6) - LOC(QPRET)
0044: 		TS	NEWPRIO		# PRIORITY OF NEW JOB + NOVAC C(FIXLOC)
0045: 
0046: 		EXTEND
0047: 		INDEX	Q		# Q WILL BE UNDISTURBED THROUGHOUT.
0048: 		DCA	0		# 2CADR OF JOB ENTERED.
0049: 		DXCH	NEWLOC
0050: 		CAF	EXECBANK
0051: 		XCH	FBANK
0052: 		TS	EXECTEM1
0053: 		TCF	NOVAC2		# ENTER EXECUTIVE BANK.
...
0126: ENDFIND		CA	EXECTEM1	# RETURN TO CALLER AFTER JOB ENTRY
0127: 		TS	FBANK		# COMPLETE.
0128: 		TCF	Q+2
0129: EXECBANK	CADR	FINDVAC2
0130: 
0131: FAKEPRET	ADRES	MPAC -36D	# LOC(MPAC +6) - LOC(QPRET)
```

## Architectural Commentary

1. **Why `FAKEPRET` Exists (`ADRES MPAC -36D`):** Even a `NOVAC` job swaps its 7-word `MPAC` registers during `CHANJOB` and may use `MPAC`–`MPAC+6` as scratch space (or even check `FIXLOC`). Rather than adding conditional `if (has_vac)` branches inside `CHANJOB` (`lines 258–260`) and `ENDJOB1` (`lines 379–391`), the Executive encodes a synthetic "virtual VAC base" in the low 9 bits of `PRIORITY` via `FAKEPRET = MPAC - 36D` (`LOC(MPAC + 6) - LOC(QPRET)`):
   - In `CORFOUND` (line `175`), `CA NEWPRIO; MASK LOW9` puts `FAKEPRET` into `PUSHLOC`.
   - When `CHANJOB` runs (`lines 258–260`), `CAF LOW9; MASK PRIORITY; TS FIXLOC` sets `FIXLOC = FAKEPRET`. If any routine later references `QPRET` via `INDEX FIXLOC`, `FAKEPRET + QPRET == MPAC + 6`, placing it safely inside Core Set 0's `MPAC+6` scratch word rather than corrupting random erasable memory!
   - When `ENDJOB1` terminates a job (lines `379–387`, p. `1113`), it simply checks `CS FAKEPRET; AD L; EXTEND; BZMF EJSCAN`. Because any genuine `VACnUSE` address is strictly greater than `FAKEPRET` (in upper unswitched erasable), `L <= FAKEPRET` immediately tells `ENDJOB1` this was a `NOVAC` job with **no VAC area to free**, branching straight to `EJSCAN`!
2. **Design Tradeoff (`NOVAC` vs. `FINDVAC`):**
   - Only **5 VAC areas** existed in `Luminary099` (`VAC1USE`–`VAC5USE`), whereas **7 background Core Sets** existed (`PRIORITY +12D`..`+84D`). Short native-assembly jobs (such as DSKY mode-display `DSPMMJOB` in `PHASE_TABLE_MAINTENANCE.agc` line `77` or `SVCT3`'s `NBDONLY` in `WAITLIST.agc` line `201`) deliberately used `NOVAC` so they would never waste one of the 5 precious VAC areas or fail with a `1201` alarm under heavy interpretive load.
   - However, `NOVAC` still consumes one of the 7 Core Sets—meaning too many concurrent `NOVAC` or `FINDVAC` jobs will still exhaust Core Sets at `NEXTCORE` (`OCT 1202`)!

Proceed to [[Executive - Priority Handling]] and [[Executive - Resource Exhaustion]].
