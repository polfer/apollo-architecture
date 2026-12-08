---
title: Abort Guidance - FP8 Executive and Ascent
aliases:
  - FP8 EXEC and Orbit Insertion
  - AGS Orbit Insertion and Steering
tags:
  - apollo
  - ags
  - fp8
  - executive
  - ascent
  - annotated-source
type: annotated-source
chapter: null
section: 41 - Annotated Source Code
systems:
  - AGS
  - DEDA
  - Apollo-LM
status: verified
---

# Abort Guidance - FP8 Executive and Ascent

**Navigation:** [[Annotated Source Code Index]] | Prev: [[Abort Guidance - Overview]] | Next: [[Historical Documents Index]]
**Related Chapters & KG:** [[Chapter 17 - The Abort Guidance System]] | [[Chapter 16 - Ascent and Rendezvous]] | [[AGS Flight Program 6 and 8]]
**References:** [[REF-AGC-004]] | [[REF-SRC-002]] | [[REF-NASA-003]] | [[REF-NASA-005]]

## Routine Metadata

| Field | Value |
| :--- | :--- |
| **Original Filename** | `FP8.aea` (and corresponding routines in `FP6.aea`) |
| **Software Version** | AGS `Flight Program 8` (`FP8`, Apollo 13+) |
| **Routine / Symbol** | `TIMEA`, `EXEC`, `EXEC1`, `EXEC2`/`EXEC7`/`EXECM`, `ORBI2`, `Q5` (Guidance Law), `STEER`, `STEER1`–`STEER4`, `Q7`, `OVFLT` |
| **Source Line Range** | `FP8.aea` lines `1812`–`2098` (`ORBIT INSERTION SECTION`–`OVFLT`), `2129`–`2247` (`EXEC2`–`EXEC6`), `3779`–`3867` (`TIMEA`/`EXEC`/`EXEC1`) |
| **Original Listing Page** | Pages `45`–`57`, `96`–`98` |
| **Upstream Permalink** | https://github.com/virtualagc/virtualagc/blob/master/FP8/FP8.aea#L1812 |
| **Local Original File** | [FP8.aea](../../../reference/source/ags/FP8/FP8.aea) |
| **Purpose** | Drives the AGS's deterministic cyclic executive (`TIMEA`/`EXEC`/`EXEC1`/`EXEC2`, splitting each `2.0`-second major cycle into `50` minor `40 ms` slices via `MU10` and `BRANCH`) and computes lunar ascent / abort orbit-insertion steering (`ORBIT INSERTION`, `Q5` linear-tangent/quadratic jerk guidance law, and `STEER`/`Q7` body pointing cosines `A11BD`–`A13BD`). |
| **Inputs** | Minor cycle counter `MU10`, `BRANCH` pointer, `S0` (AGS function mode), `S10` (guidance mode), `DISC1` (`ABORT` / `ABORT STAGE` discretes), `R`, `RB`, `H`, `HDOT`, `VY0`, `VHSQ`, `AT` (thrust acceleration), `TBO` (time to burnout), `A11`–`A33` (body direction cosines). |
| **Outputs** | Updated `BRANCH`, `TA1` (2-second clock), `RFDOT`, `AL`, `RD2DOT`, `RD3DOT`, `RF`, `VGX`–`VGZ`, `VSMGX`–`VSMGZ`, `A11BD`–`A13BD` (commanded X-body pointing direction). |
| **Registers Affected** | `A`, `Q`, `X1` (index register `1`), overflow latch (`TOV`/`OVFLT`). |
| **Memory Effects** | Mutates `TA1`, `DEDASC`, `BRANCH`, `TMPBR`, `MU10`, `DSPSC`, `POUT`, `PDOUT`, `RFDOT`, `AL`, `RD2DOT`, `YD2DOT`, `RD3DOT`, `YD3DOT`, `RF`, `RB`, `VG`, `VGX`–`VGZ`, `VSMGX`–`VSMGZ`, `A11BD`–`A13BD`, `TS0`–`TS15`. |
| **Calling Conventions** | Long guidance computations voluntarily yield back to the cyclic scheduler via `TSQ EXEC` (`lines 1807`, `1865`, `1985`, `2084`), which saves the return address (`Q`) directly into `BRANCH` so the next `40 ms` minor cycle resumes right after `TSQ EXEC`! |
| **Execution Constraints** | `MU10` counts `0` to `49` (`49B17` check at line `3862`); at `MU10 == 50`, `EXEC1` resets `MU10` and forces `BRANCH = BR50` (`EXEC2`) to synchronize the `2.0`-second major cycle! `OVFLT` clamps division/multiplication overflows cleanly to `PMAX` or `NMAX`. |
| **Callers / Callees** | **Callers:** Cyclic `20 ms`/`40 ms` hardware `DELAY` loop (`TIMEA`, `EXEC1`). **Callees:** `SQRTE`, `OVFLT`, `DPVMAG`, `EADICS`, `ATTERR`, `VRSH`, `DSPLY`. |

---

## Verbatim Assembly Excerpt (`EXEC` / `EXEC1` Cooperative Coroutine & `Q5` / `STEER` Ascent Guidance)

Look at `TIMEA`, `EXEC`, and `EXEC1` (`lines 3779`–`3867`, pp. `96`–`98`) — a textbook static **coroutine scheduler** in 18-bit assembly without a single stack frame:

```asm
3779: TIMEA	CLZ	TA1		# UPDATE ABS TIME.
3780: 	ADD	1B17		# EQU TO 2SECS.
3781: 	STO	TA1
3782: 	CLA	1B11		# I.C. DEDA COUNTER
3783: 	STO 	DEDASC
3784: EXEC	STQ	BRANCH		# SET NEXT BRANCH.
3785: 	CLZ	DEDASC
3786: 	*ALS	1
3787: 	TMI	*+3		# - IS TIME TO DEDA.
3788: 	STO	DEDASC
3789: 	TRA	EXIT41
3790: 	CLZ	BRANCH		# SAVE BRANCH IN
3791: 	STO	TMPBR		# TEMPORARY BRANCH
3792: 	CLA	DEDABR		# DEDA START
3793: 	STO	BRANCH
3794: 	TRA	EXIT41		# TO SOFT DISPLAY
...
3857: EXEC1	CLZ	MU10		# UPDATE MINOR CYCLE COUNT.
3858: 	ADD	1B17
3859: 	STO	MU10
3860: 	TRA	EXIT43
3861: 	CLA	MU10		# CHECK FOR END.
3862: 	SUB	49B17
3863: 	TMI	DELAY		# -IS NOT END.
3864: 	CLZ	MU10
3865: 	CLA	BR50		# BR50 START.
3866: 	STO	BRANCH
3867: 	TRA	DELAY
```

And the lunar ascent / abort Orbit Insertion guidance law (`Q5`, `lines 1899`–`1985`, pp. `48`–`50`) and steering (`STEER`, `lines 1989`–`2007`, p. `50`):

```asm
1899: Q5	CLA	RFDOT		# GUIDANCE LAW
1900: 	STO	TS4		# SET FOR INDEXING
...
1915: 	MPY	1B3		# B16
1916: 	*DVP	TBO		# 16-9=7
1917: 	SUZ	TS1		# R OR YD2DOT
1918: 	STO	TS0		# TEST FOR OVERFLOW
1919: 	CLZ	TS2		# SIGN IF OVERFLOW
1920: 	TSQ	OVFLT
1921: 	STO	RD2DOT,1
...
1984: 	STO	RD2DOT		# CMD RAD ACCEL AT 7
1985: 	TSQ	EXEC
1986: #
1987: #		STEERING EQUATIONS.
1988: #
1989: STEER	CLA	21J
1990: 	SUB	H
1991: 	TMI	STEER1
1992: 	CLA	22J
1993: 	SUB	HDOT
1994: 	TMI	STEER1
1995: 	CLA	1B3	=1024B13 # COMMAND X-AXIS VERT
1996: 	STO	VG
1997: 	CLA	PMAX		# PSIP=1
1998: 	TRA	*+9
```

## Architectural Commentary

1. **`TSQ EXEC` Coroutine Yielding (AGC vs. AGS Comparison):**
   Where the AGC uses a priority-preemptive-at-poll Executive (`7` Core Sets, `5` VACs, `NEWJOB`, `T3RUPT` interrupts), the AGS uses a **single static continuation pointer `BRANCH`**! Every minor cycle (`40 ms`, counted by `MU10` up to `49`), the fixed `20 ms`/`40 ms` hardware tasks (`ASA` sensor integration, attitude errors, display refresh) run first, and then control jumps indirectly through `BRANCH` into a multi-cycle guidance/navigation slice. When that slice finishes a safe checkpoint (e.g., after `Q5` computes `RD2DOT` at line `1985`), it simply executes `TSQ EXEC` (`line 3784`: `STQ BRANCH`), saving its resumption PC directly into `BRANCH` and returning via `EXIT41` -> `DSPLY` -> `EXEC1` -> `DELAY`!
2. **Preempting `BRANCH` for `DEDA` & Major-Cycle Reset:**
   - Look at `EXEC` lines `3785`–`3794`: `DEDASC` shifts left (`*ALS 1`) each `40 ms` cycle; when its sign bit triggers `TMI`, `EXEC` stashes `BRANCH` in `TMPBR` and redirects `BRANCH` to `DEDABR` (`DEDA` command processing), restoring `TMPBR` once `DEDA` finishes!
   - Look at `EXEC1` lines `3861`–`3866`: on the 50th minor cycle (`2.00 s`), `EXEC1` overwrites `BRANCH` with `BR50` (`EXEC2`, line `2129`), guaranteeing a hard `2.0`-second major-cycle heartbeat for `S0` mode dispatch, `DEDA` store requests (`NEWDD`), and downlink formatting.
3. **Ascent & Abort Guidance (`ORBIT INSERTION` + `Q5` + `STEER`):**
   - `ORBI2` (`lines 1835`–`1862`) checks `DISC1` for `ABORT` or `ABORT STAGE`; if active and central angle `THETAF` exceeds `12J`, it swaps in alternate slope/intercept targets (`10J`, `11J` -> `7J`, `4K10`) to ensure a safe perilune altitude `AL`.
   - `STEER` (`lines 1989`–`1998`) enforces a pitch-over safety gate: until altitude `H > 21J` (`25,000` ft) or altitude rate `HDOT > 22J` (`50` ft/s), the AGS commands pure vertical thrust (`PSIP = 1`) before pitching toward the horizontal orbital insertion plane.
   - `OVFLT` (`lines 2091`–`2098`) acts as an inline saturating clamp (`PMAX` or `NMAX`) whenever `TBO` is small enough to overflow `RD2DOT` or `RD3DOT` divides.

Proceed to [[Historical Documents Index]] and [[Transcription Notes and Discrepancies]].
