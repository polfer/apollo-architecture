---
title: Waitlist - Overview
aliases:
  - Luminary099 WAITLIST Overview
  - AGC Waitlist Overview
tags:
  - apollo
  - agc
  - luminary099
  - waitlist
  - interrupts
  - timing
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

# Waitlist - Overview

**Navigation:** [[Annotated Source Code Index]] | [[Listing - Luminary099 WAITLIST]] | Prev: [[Executive - Resource Exhaustion]] | Next: [[Waitlist - Task Registration and Timing]]
**Related Chapters & KG:** [[Chapter 08 - Operating System]] | [[Chapter 09 - Concurrency and Interrupts]] | [[Waitlist Timer-Driven Tasks]] | [[Waitlist]]
**References:** [[REF-LUM-001]] | [[REF-AGC-002]]

## Routine Metadata

| Field | Value |
| :--- | :--- |
| **Original Filename** | `WAITLIST.agc` |
| **Software Version** | `Luminary 1A` (Revision `099`, Apollo 11 LM; `2021112-061`) |
| **Routine / Symbol** | `WAITLIST` (`T3RUPT`, `T3RUPT2`, `TASKOVER`, `RESUME`, `ENDTASK`, `SVCT3`, `LONGCALL`, `LONGCYCL`, `GETCADR`) |
| **Source Line Range** | Lines `40`–`577` (header lines `1`–`39`) |
| **Original Listing Page** | Pages `1117`–`1132` |
| **Upstream Permalink** | https://github.com/virtualagc/virtualagc/blob/master/Luminary099/WAITLIST.agc |
| **Local Original File** | [WAITLIST.agc](../../../reference/source/agc/virtualagc-Luminary099/WAITLIST.agc) ([chrislgarry mirror](../../../reference/source/agc/Luminary099/WAITLIST.agc)) |
| **Purpose** | Provides centisecond-resolution (`10 ms`) hardware-timer (`TIME3`) scheduling for up to 9 short, interrupt-inhibited real-time tasks via a differential delta-queue (`LST1`/`LST2`), plus `LONGCALL` chaining for delays exceeding `162.5` seconds. |
| **Inputs** | `A` = delta time in centiseconds (`1 <= dT <= 16250D` for `WAITLIST`, double-precision `TIME2,TIME1` scale in `A,L` for `LONGCALL`); inline `2CADR` (or `ADRES` for `TWIDDLE`). |
| **Outputs** | Dispatches due tasks inside `T3RUPT` interrupt context (`DTCB`), chains back-to-back tasks via `TASKOVER` when `RUPTAGN > 0`, and returns to interrupted program via `RESUME`. |
| **Registers Affected** | `A`, `L`, `Q`, `FBANK`, `BBANK`, `SUPERBNK`, `Z`, `TIME3`. |
| **Memory Effects** | Updates `TIME3`, `LST1`..`LST1+7` (8 delta-time words), `LST2`..`LST2+16D` (9 `2CADR` task slots ending in `ENDTASK`), `WAITEXIT`, `WAITADR`, `WAITBANK`, `WAITTEMP`, `BANKRUPT`, `QRUPT`, `ARUPT`, `RUPTAGN`, and `LONGCALL` temporaries (`LONGTIME`, `LONGCADR`, `LONGEXIT`). |
| **Calling Conventions** | Tasks run in interrupt context (`INHINT` active) and **must** terminate by branching to `TCF TASKOVER` (never `ENDOFJOB` or `RESUME` directly). |
| **Execution Constraints** | Maximum `9` queued tasks (`OCT 1203` overflow alarm); `1 <= dT <= 16250D` centiseconds (`OCT 01204` alarm via `WAITPOOH`/`LONGPOOH`); tasks must be brief (~1–4 ms) to avoid starving `T4RUPT`/`T5RUPT`/`T6RUPT`. |
| **Callers / Callees** | **Callers:** Hardware `T3RUPT` vector (`TIME3` overflow), `FIXDELAY`/`VARDELAY`, `RESTARTS`, `P40`/`BURNBABY`, `RODCOMP`. **Callees:** Dispatched Waitlist tasks, `SVCT3` (`NBDONLY` drift check), `BAILOUT1` (`01203`), `POODOO1` (`01204`). |

---

## Architecture & Source Excerpt (`T3RUPT`, `TASKOVER`, & `ENDTASK`)

While the **Executive** schedules relatively long, preemptable background jobs (`NOVAC`/`FINDVAC`), **Waitlist** manages brief, time-critical tasks driven directly by the AGC's 100 Hz (`10 ms`) hardware counter `TIME3`.

Instead of scanning every timer slot on every 10 ms tick, `WAITLIST.agc` stores tasks in chronological order as a **differential delta-queue**:
- Hardware counter `TIME3` counts up toward `16384` (`2^14`, octal `40000`) and triggers `T3RUPT` on overflow: `C(TIME3) = 16384 - (T1 - T)`.
- `LST1` (`8` words) holds negated inter-task intervals: `C(LST1 + k) = -(T_{k+2} - T_{k+1}) + 1`.
- `LST2` (`9` double-word `2CADR`s = `18` words) holds the task addresses, terminated by the sentinel `-2CADR SVCT3` (`ENDTASK`, line `187`, refreshed every `81.91` seconds via `NEG1/2`).

When `TIME3` overflows, `T3RUPT` (lines `393`–`430`, p. `1128`) pops the head task from `LST1`/`LST2` and dispatches it via `DTCB`:

```agc
0393: T3RUPT		EXTEND
0394: 		ROR	SUPERBNK	# READ CURRENT SUPERBANK VALUE AND
0395: 		TS	BANKRUPT	# SAVE WITH E AND F BANK VALUES.
0396: 		EXTEND
0397: 		QXCH	QRUPT
0398: 
0399: T3RUPT2		CAF	NEG1/2		# DISPATCH WAITLIST TASK.
0400: 		XCH	LST1 	+7
0401: 		XCH	LST1 	+6
0402: 		XCH	LST1 	+5
0403: 		XCH	LST1 	+4	# 1. MOVE UP LST1 CONTENTS, ENTERING
0404: 		XCH	LST1 	+3	#    A VALUE OF 1/2 +1 AT THE BOTTOM
0405: 		XCH	LST1 	+2	#    FOR T6-T5, CORRESPONDING TO THE
0406: 		XCH	LST1 	+1	#    INTERVAL 81.91 SEC FOR ENDTASK.
0407: 		XCH	LST1
0408: 		AD	POSMAX		# 2. SET T3 = 1.0 - T2 - T USING LIST 1.
0409: 		ADS	TIME3		# SO T3 WONT TICK DURING UPDATE.
0410: 		TS	RUPTAGN
0411: 		CS	ZERO
0412: 		TS	RUPTAGN		# SETS RUPTAGN TO +1 ON OVERFLOW.
0413: 
0414: 		EXTEND			# DISPATCH TASK.
0415: 		DCS	ENDTASK
0416: 		DXCH	LST2 	+16D
...
0424: 		DXCH	LST2
0425: 
0426: 		XCH	L
0427: 		EXTEND
0428: 		WRITE 	SUPERBNK	# SET SUPERBANK FROM BBCON OF 2CADR
0429: 		XCH	L		# RESTORE TO L FOR DXCH Z.
0430: 		DTCB
```

## Architectural Commentary

1. **Zero-Loop Shift via Chained `XCH` / `DXCH`:** Shifting an 8-word queue in software on a 1960s machine without block-move instructions is accomplished by 8 sequential `XCH LST1 +k` instructions (`lines 399–407`) and 9 sequential `DXCH LST2 +2k` instructions (`lines 415–424`) from bottom to top, simultaneously inserting `NEG1/2` (`-81.91` s) at `LST1+7` and `-2CADR SVCT3` (`DCS ENDTASK`) at `LST2+16D`!
2. **Same-Tick Cascade Detection (`RUPTAGN`, lines `408`–`412` and `437`–`440`):** Suppose two tasks were scheduled for the same centisecond (`LST1 == -0`, i.e., `-(T2 - T1) + 1` after `AD POSMAX` overflows `TIME3` or leaves `TIME3` already expired). `ADS TIME3` sets the `TIME3` hardware counter and leaves the overflow-adjusted sum in `A`; `TS RUPTAGN; CS ZERO; TS RUPTAGN` cleverly captures hardware overflow (`+1` if `A` overflowed `TIME3`)! When the first task finishes with `TC TASKOVER` (line `437`), `CCS RUPTAGN` sees `+1` and loops directly back to `T3RUPT2` without even executing `RESUME`, dispatching the back-to-back task immediately!
3. **`ENDTASK` Heartbeat (`SVCT3`, lines `187`–`210`):** Even when zero user tasks are queued, `ENDTASK` (`SVCT3`) runs every `81.91` seconds to check `FLAGWRD2` (`DRIFTFLG`) and schedule `NBDONLY` (gyro bias drift compensation) as a priority-35 `NOVAC` job if the IMU is free.
4. **Extending Beyond 162.5 Seconds (`LONGCALL`, lines `494`–`569`):** Because `TIME3` is a 14-bit counter (`16,384` cs = `163.84` s, capped at `162.5` s by `WAITLIST`), longer delays use `LONGCALL`. It repeatedly schedules `LONGCYCL` via `WAITLIST` in `BIT14` chunks (`20000₈ = 8,192` cs = `81.92` s, matching the source comment `# ABOUT 1.25 MINUTES` at line `529`) until the remaining double-precision `LONGTIME` drops below `BIT14`, then schedules `GETCADR` for the residual interval.

Proceed to [[Waitlist - Task Registration and Timing]].
