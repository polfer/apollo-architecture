---
title: Executive - Overview
aliases:
  - Luminary099 EXECUTIVE Overview
  - AGC Executive Overview
tags:
  - apollo
  - agc
  - luminary099
  - executive
  - operating-system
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

# Executive - Overview

**Navigation:** [[Annotated Source Code Index]] | [[Listing - Luminary099 EXECUTIVE]] | Next: [[Executive - Job Allocation]]
**Related Chapters & KG:** [[Chapter 08 - Operating System]] | [[Executive Priority Job Scheduler]] | [[Executive]]
**References:** [[REF-LUM-001]] | [[REF-AGC-002]]

## Routine Metadata

| Field | Value |
| :--- | :--- |
| **Original Filename** | `EXECUTIVE.agc` |
| **Software Version** | `Luminary 1A` (Revision `099`, Apollo 11 LM; `2021112-061`) |
| **Routine / Symbol** | `EXECUTIVE` (`NOVAC`, `FINDVAC`, `SPVAC`, `CHANG1`, `CHANG2`, `JOBSLEEP`, `JOBWAKE`, `PRIOCHNG`, `ENDOFJOB`, `DUMMYJOB`, `SUPDXCHZ`) |
| **Source Line Range** | Lines `36`–`508` (header lines `1`–`35`) |
| **Original Listing Page** | Pages `1103`–`1116` (header states `Pages: 1103-1114`; actual `# Page` markers inside file span `## Page 1103`–`## Page 1116`) |
| **Upstream Permalink** | https://github.com/virtualagc/virtualagc/blob/master/Luminary099/EXECUTIVE.agc |
| **Local Original File** | [EXECUTIVE.agc](../../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) ([chrislgarry mirror](../../../reference/source/agc/Luminary099/EXECUTIVE.agc)) |
| **Purpose** | Provides non-preemptive (cooperative priority-checked) multi-job scheduling, static Core Set and VAC work-area allocation, job sleep/wake, priority changes, and the idle/self-check loop (`DUMMYJOB`) for all background AGC flight computations. |
| **Inputs** | Priority word in `A` (`NEWPRIO`), target `2CADR` inline after `TC` or in `A,L` (`SPVAC`), or sleeping job `FCADR` in `A` (`JOBWAKE`). |
| **Outputs** | Dispatched highest-priority job running in Core Set 0 (`LOC`, `BANKSET`, `MPAC`–`MPAC+6`, `PUSHLOC`, `PRIORITY`); `NEWJOB` (`0` = running job is highest, `>0` = relative offset of higher-priority Core Set, `-0` = idle). |
| **Registers Affected** | `A`, `L`, `Q`, `FBANK`, `BBANK`, `SUPERBNK`, `Z` (via `DTCB`/`TC`). |
| **Memory Effects** | Mutates `PRIORITY` (7 Core Sets spaced by `COREINC = 12` words), `VAC1USE`–`VAC5USE` (5 VAC work areas), `NEWJOB`, `NEWPRIO`, `NEWLOC`, `LOCCTR`, `EXECTEM1`–`EXECTEM2`, `OVFIND`, `FIXLOC`, `BUF`–`BUF+2`, and `DSALMOUT` bit 2 (green `COMP ACTY` lamp). |
| **Calling Conventions** | Fixed-fixed (`BLOCK 02`) entry stubs preserve caller's `FBANK`/`BBANK`, set `INHINT`, capture inline `2CADR` via `INDEX Q; DCA 0`, and switch to `BANK 01` (`EXECBANK`) before returning at `Q+2` (`ENDFIND`) or dispatching via `DTCB`. |
| **Execution Constraints** | Interrupts inhibited (`INHINT`) during allocation, Core Set scanning, and context swaps (`CHANJOB`); relies on cooperative preemption checks (`CCS NEWJOB`) inside long-running basic loops and the Interpreter (`DANZIG`). |
| **Callers / Callees** | **Callers:** `WAITLIST` tasks, `T4RUPT`/`T6RUPT`, `PINBALL`, `P63LM`, `SERVICER`, `RESTARTS`. **Callees:** `BAILOUT1` ([[Alarm Handling - BAILOUT and POODOO]]), `INTRSM` ([[Interpreter - Overview]]), `SELFCHK` (`AGC_BLOCK_TWO_SELF-CHECK.agc`). |

---

## Architecture & Source Excerpt: Fixed-Fixed Entry Stubs vs. Switched-Bank Core

The Block II AGC has no dynamic heap and no hardware MMU. To minimize consumption of scarce unswitched fixed-fixed memory (`BLOCK 02`, banks `02`–`03`), `EXECUTIVE.agc` splits cleanly into two regions:
1. **Fixed-Fixed Entry Stubs (`BLOCK 02`, lines `37`–`131`, pp. `1103`–`1105`):** Tiny entry trampolines (`NOVAC`, `FINDVAC`, `SPVAC`, `CHANG1`, `CHANG2`, `JOBSLEEP`, `JOBWAKE`, `PRIOCHNG`, `ENDOFJOB`, `ENDFIND`, `EXECBANK`, `FAKEPRET`) callable from any memory bank without the caller first switching `FBANK` or `BBANK`.
2. **Switched-Bank Core (`BANK 01`, lines `136`–`491`, pp. `1106`–`1116`):** The heavy allocators (`FINDVAC2`, `NOVAC2`), Core Set context swapper (`CHANJOB`), priority scanner (`EJSCAN`), and `DUMMYJOB` idle loop execute in fixed bank `01`. A trailing `BLOCK 2` helper (`SUPDXCHZ`, lines `493`–`505`) provides superbank-aware `2CADR` transfer.

Notice how `DUMMYJOB` (lines `469`–`491`, p. `1116`) is explicitly documented as *not* a job itself, but a subroutine of the Executive that turns off the green `COMP ACTY` light (`DSALMOUT` bit 2) and runs background self-checks (`SELFCHK`) until `NEWJOB` becomes non-negative:

```agc
0469: DUMMYJOB	CS	ZERO		# SET NEWJOB TO -0 FOR IDLING.
0470: 		TS	NEWJOB
0471: 		RELINT
0472: 		CS	TWO		# TURN OFF THE ACTIVITY LIGHT.
0473: 		EXTEND
0474: 		WAND	DSALMOUT
0475: ADVAN		CCS	NEWJOB		# IS A NEWJOB ACTIVE?
0476: 		TCF	NUCHANG2	# YES... ONE REQUIRING A CHANGE JOB.
0477: 		CAF	TWO		# NEW JOB ALREADY IN POSITION FOR
0478: 		TCF	NUDIRECT	# EXECUTION.
0479: 
0480: 		CA	SELFRET
0481: 		TS	L		# PUT RETURN ADDRESS IN L.
0482: 		CAF	SELFBANK
0483: 		TCF	SUPDXCHZ +1	# AND DISPATCH JOB.
0484: 
0485: 		EBANK=	SELFRET
0486: SELFBANK	BBCON	SELFCHK
0487: 
0488: NUDIRECT	EXTEND			# TURN THE GREEN LIGHT BACK ON.
0489: 		WOR	DSALMOUT
0490: 		DXCH	LOC		# JOBS STARTED IN THIS FASHION MUST BE
0491: 		TCF	SUPDXCHZ
```

## Architectural Commentary

- **Four-Way `CCS` Branching in `ADVAN` (lines `475`–`483`):** The AGC's `CCS` (`Count, Compare, and Skip`) instruction tests a word's sign and magnitude simultaneously:
  - `NEWJOB > 0` -> executes `TCF NUCHANG2` (Core Set `NEWJOB` needs to be swapped into Core Set 0 via `CHANJOB`).
  - `NEWJOB == +0` -> falls through to `CAF TWO; TCF NUDIRECT` (a new job was placed directly into Core Set 0 while idling).
  - `NEWJOB == -0` -> skips to `CA SELFRET` and executes one slice of `SELFCHK` before re-checking `NEWJOB`! (The fourth `CCS` slot for `< -0` is unreachable because `NEWJOB` is never set negative non-zero.)
- **Activity Light Discipline:** Whenever `DUMMYJOB` enters idle, it clears bit 2 of `DSALMOUT` (turning off the DSKY `COMP ACTY` lamp); as soon as `NUDIRECT` or `NUCHANG2` dispatches a job, bit 2 is set back to `1`.
- **Listing Page Discrepancy Note:** The file header comment on line `10` reads `Pages: 1103-1114`, whereas the actual MIT hardcopy page markers inside `EXECUTIVE.agc` continue through `## Page 1116` (matching `MAIN.agc` line `504`: `pp. 1103-1116`).

Proceed to [[Executive - Job Allocation]], [[Executive - NOVAC]], [[Executive - Priority Handling]], and [[Executive - Resource Exhaustion]].
