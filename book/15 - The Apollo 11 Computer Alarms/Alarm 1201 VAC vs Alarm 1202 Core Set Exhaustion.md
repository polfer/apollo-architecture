---
title: Alarm 1201 VAC vs Alarm 1202 Core Set Exhaustion
aliases:
  - Alarm 1201 vs 1202
  - 01201 NO VAC AREAS
  - 01202 NO CORE SETS AVAILABLE
tags:
  - apollo
  - apollo-11
  - alarm-1201
  - alarm-1202
  - executive
  - core-set
  - vac-area
type: technical-note
chapter: 15
section: 15 - The Apollo 11 Computer Alarms
systems:
  - AGC
  - PGNCS
  - DSKY
  - Apollo-LM
status: verified
order: 3
prev: "[[Rendezvous Radar CDU 800 Hz Cycle Stealing]]"
next: "[[BAILOUT Restart Preserved and Dropped Work]]"
sources:
  - REF-AGC-002
  - REF-A11-003
  - REF-NASA-001
---

# Alarm 1201 VAC vs Alarm 1202 Core Set Exhaustion

---
**Navigation:** [[Table of Contents]] | [[Chapter 15 - The Apollo 11 Computer Alarms]] | Prev: [[Rendezvous Radar CDU 800 Hz Cycle Stealing]] | Next: [[BAILOUT Restart Preserved and Dropped Work]]
**Related:** [[Executive Priority Job Scheduler]] | [[Core Sets and Vector Accumulator Areas]] | [[Core Set]] | [[VAC Area]]
**Sources & Docs:** [[REF-AGC-002]] | [[REF-A11-003]] | [EXECUTIVE.agc](../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) | [ERASABLE_ASSIGNMENTS.agc](../../reference/source/agc/virtualagc-Luminary099/ERASABLE_ASSIGNMENTS.agc)

---

When CPU cycle stealing stretched `Luminary099`'s 2-second guidance cycle past its deadline, the Executive hit hard compile-time limits on its statically allocated job control blocks. Popular accounts frequently conflate alarms `1201` and `1202` or invert their definitions. Primary source [EXECUTIVE.agc](../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) settles both codes unambiguously:

> [!IMPORTANT]
> **Exact Primary-Source Meanings in `Luminary099/EXECUTIVE.agc`:**
> - **Alarm `01201` (`NO VAC AREAS`)**: Raised inside `FINDVAC2` (lines 151–152) when a job requiring a Vector Accumulator (`VAC`) area for [[The Mathematical Interpreter Virtual Machine|Interpreter]] math finds all **5 VAC areas** (`VAC1USE`–`VAC5USE`) already occupied.
> - **Alarm `01202` (`NO CORE SETS AVAILABLE`)**: Raised inside `NOVAC2`/`NEXTCORE` (lines 212–213) when either a `NOVAC` job or a `FINDVAC` job (after acquiring a VAC area) finds all **7 dynamic Core Sets** (`NO.CORES = DEC 7`) already occupied.

## Static Executive Pools in `ERASABLE_ASSIGNMENTS.agc`

Because the Block II AGC possessed only 2,048 words of erasable ferrite core memory, `Luminary099` never dynamically allocated heap memory. Instead, [ERASABLE_ASSIGNMENTS.agc](../../reference/source/agc/virtualagc-Luminary099/ERASABLE_ASSIGNMENTS.agc) carved out two fixed-size pools in unswitched erasable memory:

1. **8 Core Sets (`96` words total: `MPAC` + `83D`, lines 388–395)**:
   - Core Set `0` is the **currently running job** (`MPAC` through `PRIORITY`, 12 words: 7 words for `MPAC`, `MODE`, `LOC`, `BANKSET`, `PUSHLOC`, `PRIORITY`).
   - Core Sets `1` through `7` (`NO.CORES = DEC 7`) are the **7 dynamic slots** scanned by `NOVAC2`/`NOVAC3` (`EXECUTIVE.agc` lines 160–213). Each Core Set holds a waiting or sleeping job's `PRIORITY` (negative `-0` when free, positive when active, negative non-zero when sleeping via `JOBSLEEP`). (Note: an older comment at `EXECUTIVE.agc:162` reads *"SEVEN SETS OF ELEVEN REGISTERS EACH"*, while `COREINC` at line 323 is `DEC 12` and `ERASABLE_ASSIGNMENTS.agc:395` confirms *"EIGHT SETS OF 12 REGISTERS EACH"*.)
2. **5 VAC Areas (`220` words total: `VAC1USE`/`VAC1`..`VAC5USE`/`VAC5`, lines 446–455)**:
   - Each VAC area consists of 1 availability flag (`VACnUSE`, positive non-zero when free, `+0` when reserved) followed by `43` words (`ERASE +42D`) used for the Interpreter's pushdown list (`PDL`) and temporary vector/scalar registers (`0D`–`42D`).
   - Basic assembly jobs (`NOVAC`) consume **only** a Core Set. Interpretive jobs (`FINDVAC`) must acquire **both** a VAC area (first) and a Core Set (second).

## Tracing `FINDVAC2` (`1201`) and `NOVAC2` (`1202`) Line by Line

Here is the exact allocation path in `EXECUTIVE.agc` (lines 138–213):

```agc
FINDVAC2	TS	EXECTEM1	# (SAVE CALLER'S BANK FIRST.)
		CCS	VAC1USE
		TCF	VACFOUND
		CCS	VAC2USE
		TCF	VACFOUND
		CCS	VAC3USE
		TCF	VACFOUND
		CCS	VAC4USE
		TCF	VACFOUND
		CCS	VAC5USE
		TCF	VACFOUND
		LXCH	EXECTEM1
		CA	Q
		TC	BAILOUT1
		OCT	1201		# NO VAC AREAS.
```

If a `VAC` area is available, `VACFOUND` reserves it by storing `0` in `VACnUSE`, packs its base address into the low 9 bits of `NEWPRIO`, and **falls straight through into `NOVAC2`** (`line 160`) to search the 7 Core Sets:

```agc
NOVAC2		CAF	ZERO		# NOVAC ENTERS HERE.  FIND A CORE SET.
		TS	LOCCTR
		CAF	NO.CORES	# SEVEN SETS OF ELEVEN REGISTERS EACH.
NOVAC3		TS	EXECTEM2
		INDEX	LOCCTR
		CCS	PRIORITY	# EACH PRIORITY REGISTER CONTAINS -0 IF
		TCF	NEXTCORE	# THE CORRESPONDING CORE SET IS AVAILABLE.
NO.CORES	DEC	7
		TCF	NEXTCORE
...
NEXTCORE	CAF	COREINC
		ADS	LOCCTR
		CCS	EXECTEM2
		TCF	NOVAC3
		LXCH	EXECTEM1
		CA	Q
		TC	BAILOUT1	# NO CORE SETS AVAILABLE.
		OCT	1202
```

Notice the subtle coupling between the two alarms:
- A **`NOVAC` caller** (such as `LRVJOB` at priority `32`, `DORSAMP` at priority `25`, `PRIO14` display jobs, or `P63DISPS`/`P64DISPS` DSKY routines) enters directly at `NOVAC2`. It never touches `VACnUSE`, so it can **only** fail with `01202` (`NO CORE SETS AVAILABLE`).
- A **`FINDVAC` caller** (such as `SERVICER`'s `NORMLIZE`/`AVERAGEG` interpretive steps, `READACCS`->`SERVICER`, `INITDSP`, or `RODTASK`->`RODCOMP`) checks `VAC1USE`–`VAC5USE` *first*. If 5 interpretive jobs are already alive (waiting, running, or sleeping), `FINDVAC2` immediately triggers **`01201` (`NO VAC AREAS`)**. If fewer than 5 VAC areas are in use, `FINDVAC2` succeeds and falls into `NOVAC2`; if 7 `NOVAC` + `FINDVAC` jobs already fill all 7 Core Sets, it triggers **`01202` (`NO CORE SETS AVAILABLE`)**!

## Why Both Alarms Appeared During Apollo 11 Descent

During `P63` (`102:38:22` and `102:39:02` GET), `SERVICER` + `LUNLAND` + `DORSAMP` + `LRHJOB`/`LRVJOB` + `DISPLAY` + `DOWNLINK`/`DUMPCNT` jobs included several `NOVAC` assembly jobs alongside 2–3 interpretive `FINDVAC` jobs. Because `NOVAC` jobs outnumber `FINDVAC` jobs during `P63` braking and radar lock-on, the **7 Core Sets** filled up before all 5 VAC areas were consumed—producing **`1202`** alarms.

Later during `P64` approach (`~102:42:40`–`102:43:10` GET), additional interpretive jobs—such as `P64` target-redesignation / Landing Point Designator processing and flashing `V06N64` display handling overlapping with `SERVICER`—filled all **5 VAC areas** before all 7 Core Sets were exhausted, producing a **`1201`** alarm alongside further `1202`s [[REF-NASA-001]], [[REF-A11-003]]. In both cases, neither `01201` nor `01202` was a passive warning: both invoked `TC BAILOUT1`!

---
**Navigation:** [[Table of Contents]] | [[Chapter 15 - The Apollo 11 Computer Alarms]] | Prev: [[Rendezvous Radar CDU 800 Hz Cycle Stealing]] | Next: [[BAILOUT Restart Preserved and Dropped Work]]
**Related:** [[Executive]] | [[Core Sets and Vector Accumulator Areas]] | [[Software BAILOUT and Alarm Codes]]
**Sources & Docs:** [[REF-AGC-002]] | [[REF-A11-003]] | [EXECUTIVE.agc](../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) | [ERASABLE_ASSIGNMENTS.agc](../../reference/source/agc/virtualagc-Luminary099/ERASABLE_ASSIGNMENTS.agc)
