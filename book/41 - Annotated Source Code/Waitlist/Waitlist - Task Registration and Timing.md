---
title: Waitlist - Task Registration and Timing
aliases:
  - WAITLIST and TWIDDLE
  - WTLST2 and WTLST5
tags:
  - apollo
  - agc
  - luminary099
  - waitlist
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

# Waitlist - Task Registration and Timing

**Navigation:** [[Annotated Source Code Index]] | Prev: [[Waitlist - Overview]] | Next: [[Interpreter - Overview]]
**Related Chapters & KG:** [[Chapter 08 - Operating System]] | [[Chapter 09 - Concurrency and Interrupts]] | [[Waitlist Timer-Driven Tasks]]
**References:** [[REF-LUM-001]] | [[REF-AGC-002]]

## Routine Metadata

| Field | Value |
| :--- | :--- |
| **Original Filename** | `WAITLIST.agc` |
| **Software Version** | `Luminary 1A` (Revision `099`, Apollo 11 LM; `2021112-061`) |
| **Routine / Symbol** | `WAITLIST`, `TWIDDLE`, `FIXDELAY`, `VARDELAY`, `WAIT2`, `WTLST4`, `WTLST5`, `WTLST2`, `FILLED`, `WAITPOOH` |
| **Source Line Range** | Lines `133`–`181` (entry stubs), `216`–`373` (insertion), `572`–`576` (`LONGPOOH`/`WAITPOOH`) |
| **Original Listing Page** | Pages `1119`–`1127`, `1132` |
| **Upstream Permalink** | https://github.com/virtualagc/virtualagc/blob/master/Luminary099/WAITLIST.agc#L133 |
| **Local Original File** | [WAITLIST.agc](../../../reference/source/agc/virtualagc-Luminary099/WAITLIST.agc) |
| **Purpose** | Inserts a timed task at its sorted chronological position in the 9-entry `LST1`/`LST2` delta-queue, adjusting `TIME3` if the new task precedes all currently queued tasks, or aborting with `01203` (overflow) / `01204` (non-positive delay). |
| **Inputs** | `A` = `DELTAT` in centiseconds (`1 <= dT <= 16250D`); inline `2CADR` (`WAITLIST`), inline `ADRES` (`TWIDDLE`), or caller return `Q` (`FIXDELAY`/`VARDELAY`). |
| **Outputs** | Returns to `Q+2` (`LVWTLIST`) for `WAITLIST`/`TWIDDLE`, or `TASKOVER` (`DELAYEX`) for `FIXDELAY`/`VARDELAY` with `LST1`/`LST2`/`TIME3` updated. |
| **Registers Affected** | `A`, `L`, `Q`, `FBANK`, `BBANK`, `TIME3`. |
| **Memory Effects** | Mutates `WAITEXIT`, `WAITADR`, `WAITBANK`, `WAITTEMP`, `LST1`..`LST1+7`, `LST2`..`LST2+16D`, and `TIME3`. |
| **Calling Conventions** | `CA DELTAT; TC WAITLIST; 2CADR TASK; RELINT` (for `WAITLIST`); `CA DELTAT; TC TWIDDLE; ADRES TASK` (same `EBANK`/`FBANK`); `TC FIXDELAY; DEC DT` (task-only self-reschedule). |
| **Execution Constraints** | Executes under `INHINT`; `WAITLIST` header lines `112`–`126` note exact setup latency (`~1.05 ms` + counter increments + any prior `INHINT` delay). Maximum `9` active tasks (`ENDTASK` check at line `280`). |
| **Callers / Callees** | **Callers:** `LONGCYCL`, `LASTTIME`, `SVCT3X`, `REDESMON` (`VARDELAY`), `PITFALL` (`TWIDDLE`), `RODTASK` (`P66VERTA`), `RESTARTS`. **Callees:** `BAILOUT1` (`OCT 01203`), `POODOO1` (`OCT 01204`), `LVWTLIST`. |

---

## Verbatim Assembly Excerpt (`TWIDDLE`, `WAITLIST`, & `WAIT2` Insertion)

```agc
0133: TWIDDLE		INHINT
0134: 		TS	L		# SAVE DELAY TIME IN L
0135: 		CA	POSMAX
0136: 		ADS	Q		# CREATING OVERFLOW AND Q-1 IN Q
0137: 		CA	BBANK
0138: 		EXTEND
0139: 		ROR	SUPERBNK
0140: 		XCH	L
0141: 
0142: WAITLIST	INHINT
0143: 		XCH	Q		# SAVE DELTA T IN Q AND RETURN IN
0144: 		TS	WAITEXIT	# WAITEXIT.
0145: 		EXTEND
0146: 		INDEX	WAITEXIT	# IF TWIDDLING, THE TS SKIPS TO HERE
0147: 		DCA	0		# PICK UP 2CADR OF TASK.
0148:  -1		TS	WAITADR		# BBCON WILL REMAIN IN L
0149: DLY2		CAF	WAITBB		# ENTRY FROM FIXDELAY AND VARDELAY.
0150: 		XCH	BBANK
0151: 		TCF	WAIT2
...
0216: WAIT2		TS	WAITBANK	# BBANK OF CALLING PROGRAM.
0217: 		CA	Q
0218: 		EXTEND
0219: 		BZMF	WAITPOOH
0220: 
0221: 		CS	TIME3
0222: 		AD	BIT8		# BIT 8 = OCT 200
0223: 		CCS	A		# TEST 200 - C(TIME3).  IF POSITIVE,
0224: 					# IT MEANS THAT TIME3 OVERFLOW HAS OCCURRED PRIOR TO CS TIME3 AND THAT
0225: 					# C(TIME3) = T - T1, INSTEAD OF 1.0 - (T1 - T).  THE FOLLOWING FOUR
0226: 					# ORDERS SET C(A) = TD - T1 + 1 IN EITHER CASE.
0227: 
0228: 		AD	OCT40001	# OVERFLOW HAS OCCURRED.  SET C(A) =
0229: 		CS	A		# T - T1 + 1.0 - 201
0230: 
0231: # NORMAL CASE (C(A) NNZ) YIELDS SAME C(A):  -( -(1.0-(T1-T)) + 200) - 1
0232: 
0233: 		AD	OCT40201
0234: 		AD	Q		# RESULT = TD - T1 + 1.
```

And the 9-task overflow & invalid-delay guards (`lines 279`–`284`, `347`–`349`, `572`–`576`):

```agc
0279: 		DXCH	LST2 	+16D
0280: 		AD	ENDTASK		# END ITEM, AS CHECK FOR EXCEEDING
0281: 					# THE LENGTH OF THE LIST.
0282: 		EXTEND			# DUMMY TASK ADRES SHOULD BE IN FIXED-
0283: 		BZF	LVWTLIST	# FIXED SO ITS ADRES ALONE DISTINGUISHES
0284: 		TCF	WTABORT		# IT.
...
0347: FILLED		DXCH	WAITEXIT
0348: 		TC	BAILOUT1	# NO ROOM IN THE INN
0349: 		OCT	01203
...
0574: WAITPOOH	DXCH	WAITEXIT
0575:  +2		TC	POODOO1
0576: 		OCT	01204
```

## Architectural Commentary

1. **`TWIDDLE` Overflow Skip Trick (lines `133`–`148`):**
   When a task and caller reside in the same `EBANK` and `FBANK`, `TWIDDLE` saves one core-rope word by accepting a 1-word `ADRES TASK` instead of a 2-word `2CADR`:
   - `TS L` saves `DELTAT` in `L`.
   - `CA POSMAX; ADS Q` adds `37777₈` to the 14-bit return address `Q_orig`. Because `Q_orig >= 1`, the sum `37777₈ + Q_orig` overflows 15 bits (`040000 + Q_orig - 1`), storing `Q_orig - 1` into `Q` *with the 16-bit overflow condition preserved in the central register `Q`* (central registers `< 0020₈` are not overflow-corrected on write).
   - `CA BBANK; EXTEND; ROR SUPERBNK; XCH L` places `BBANK | SUPERBNK` into `L` and moves `DELTAT` back into `A`.
   - Entering `WAITLIST`, `XCH Q` moves `DELTAT` into `Q` and moves the overflowed 16-bit value `040000 + Q_orig - 1` from `Q` into `A`.
   - `TS WAITEXIT` writes the overflow-corrected 15-bit value `Q_orig - 1` into `WAITEXIT` (so `LVWTLIST`'s `DXCH WAITEXIT; AD TWO; DTCB` will return cleanly to `Q_orig + 1`). Because `A` held overflow, `TS` **skips the next word** (`EXTEND` at line `145`) and lands directly on `INDEX WAITEXIT` (`line 146`).
   - Without `EXTEND`, the `DCA 0` word at line `147` (assembled by `YUL`/`yaYUL` as `030001`, because `DCA` encodes `030000 + addr + 1` under `EXTEND`) executes as **`CA 1`**! Thus `INDEX WAITEXIT; CA 1` reads `WAITEXIT + 1 = Q_orig` (`ADRES TASK`) into `A` while leaving `L` (`BBANK | SUPERBNK`) intact, and `TS WAITADR` stores the target address directly!
2. **`TIME3` Rollover Guard (`lines 221`–`234`):** Because `WAITLIST` can be called inside another interrupt while `TIME3` has *just* overflowed (`T3RUPT` pending), `C(TIME3)` might already have wrapped past `0` to a small positive value `T - T1` instead of `16384 - (T1 - T)`. Testing `200₈ - C(TIME3)` (`AD BIT8; CCS A`) detects whether `TIME3` is in the post-overflow small-positive region (`< 200₈`) and adjusts the `TD - T1 + 1` calculation symmetrically!
3. **Alarms `01203` vs. `01204`:**
   - `OCT 01203` (`FILLED`, line `349`): Waitlist overflow (`> 9` concurrent tasks) triggers `BAILOUT1` (software restart, preserving `PHASE` groups).
   - `OCT 01204` (`WAITPOOH`/`LONGPOOH`, line `576`): Non-positive delta-time (`<= 0`) passed to `WAITLIST` or `LONGCALL` triggers `POODOO1` (abort/reset, since a non-positive delay indicates a logic bug in the caller).

Proceed to [[Interpreter - Overview]].
