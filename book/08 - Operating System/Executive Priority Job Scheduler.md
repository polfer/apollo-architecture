---
title: Executive Priority Job Scheduler
aliases:
  - AGC Executive
  - EXEC
  - NOVAC and FINDVAC
tags:
  - apollo
  - agc
  - operating-system
  - executive
  - scheduler
type: technical-note
chapter: 8
section: 08 - Operating System
systems:
  - AGC
  - Apollo-CM
  - Apollo-LM
status: verified
order: 2
prev: "[[Chapter 08 - Operating System]]"
next: "[[Core Sets and Vector Accumulator Areas]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-OS-001
  - REF-OS-003
---

# Executive Priority Job Scheduler

**Navigation:** [[Table of Contents]] | [[Chapter 08 - Operating System]] | Prev: [[Chapter 08 - Operating System]] | Next: [[Core Sets and Vector Accumulator Areas]]
**Related:** [[Executive]] | [[Cooperative vs Preemptive Concurrency in AGC]] | [[Software BAILOUT and Alarm Codes]]
**Sources & Docs:** [[REF-OS-001]] | [[REF-OS-003]] | [EXECUTIVE.agc](../../reference/source/agc/Luminary099/EXECUTIVE.agc) | [Comanche055 EXECUTIVE.agc](../../reference/source/agc/Comanche055/EXECUTIVE.agc)

---

## Jobs vs. Tasks in the AGC Model

In modern systems engineering, the words "job" and "task" are often treated as interchangeable synonyms for a schedulable unit of work. In Apollo flight software, they represent two strictly separated execution classes ([[REF-OS-001]], [[REF-AGC-002]]):

- A **Task** is a short, time-critical routine dispatched directly inside hardware interrupt state by [[Waitlist Timer-Driven Tasks|Waitlist]] (`T3RUPT`) or by periodic timer interrupts (`T4RUPT`, `T5RUPT`, `T6RUPT`). Tasks run with interrupts inhibited (`INHINT` implicit in `RUPT` mode), have no private `Core Set` or `VAC` area, cannot be preempted by the Executive, and must finish in a few milliseconds (typically `< 4 ms`) so they do not starve other interrupts or delay `TIME6` thruster cutoffs.
- A **Job** is a longer-running, lower-urgency computation—such as `SERVICER` powered-flight navigation, `PINBALL` keyboard decoding, or `P20` rendezvous Kalman filtering—that runs in non-interrupt (normal) CPU mode under the **Executive** (`EXECUTIVE.agc`). Jobs execute with interrupts enabled, have a fixed 5-bit octal priority (`01000₈` through `37000₈`), and cooperate with one another to yield the CPU when a higher-priority job becomes ready.

The separation was driven by hardware reality: because interrupts execute with the interrupt inhibit latch set (`INHINT`), a task cannot run for tens of milliseconds without blocking keyboard presses, radar reads, and `10 ms` clock ticks. Whenever a short interrupt task discovers that substantial computation is needed—for example, `READACCS` sampling the `PIPA` accelerometers and spawning `SERVICER`, or `KEYRUPT1` reading a keycode and spawning `CHARIN`—it enqueues an Executive job and exits immediately via `TASKOVER` or `RESUME`.

## Creating Jobs: `NOVAC`, `FINDVAC`, and `SPVAC`

Every Executive job enters the system through one of three fixed-fixed entry points in `Luminary099/EXECUTIVE.agc` (and identically in `Comanche055/EXECUTIVE.agc`) ([[REF-OS-001]], [[REF-OS-003]]):

| Entry Point | Purpose | Inputs | Behavior on Pool Exhaustion |
| :--- | :--- | :--- | :--- |
| `NOVAC` | Enqueue a **basic-only** job (no Interpreter vector stack needed) | Priority in `A`; `2CADR` of job immediately following `TC NOVAC` | `TC BAILOUT1` with `OCT 1202` (`NO CORE SETS AVAILABLE`) |
| `FINDVAC` | Enqueue an **interpretive** (or mixed) job requiring a `VAC` work area | Priority in `A`; `2CADR` of job immediately following `TC FINDVAC` | `TC BAILOUT1` with `OCT 1201` (`NO VAC AREAS`) or `01202` (`NO CORE SETS`) |
| `SPVAC` | Enqueue a `FINDVAC` job with `2CADR` passed dynamically in registers `A` and `L` | `INHINT` by caller; priority stored in `NEWPRIO`; `2CADR` in `A, L` | Same as `FINDVAC` (`01201` / `01202`) |

Both `NOVAC` and `FINDVAC` immediately execute `INHINT` on entry so that an interrupt handler (such as `T3RUPT`, `T4RUPT`, or `KEYRUPT1`) and a background job cannot race while scanning `VAC1USE`–`VAC5USE` or the Core Set `PRIORITY` words.

> [!EXAMPLE]
> **Calling `NOVAC` vs. `FINDVAC` in `Luminary099`:**
> In `KEYRUPT_UPRUPT.agc` (lines 47–50), a DSKY keypress executes inside interrupt state and spawns `CHARIN` as a lightweight basic job requiring no vector stack:
> ```agc
> ACCEPTUP    CAF     CHRPRIO     # Priority 30000 octal
>             TC      NOVAC
>             EBANK=  DSPCOUNT
>             2CADR   CHARIN
> ```
> By contrast, `SERVICER.agc` (lines 97–100) spawns the interpretive powered-flight navigation loop via `FINDVAC`:
> ```agc
>             CA      PRIO20      # Priority 20000 octal
>             TC      FINDVAC
>             EBANK=  DVCNTR
>             2CADR   SERVICER
> ```
> Why does `NOVAC` add `FAKEPRET` (`ADRES MPAC -36D`, i.e., `LOC(MPAC + 6) - LOC(QPRET)`) to `NEWPRIO`? Because `CORFOUND` unconditionally masks the low 9 bits of `PRIORITY` into `PUSHLOC` and `FIXLOC`. Setting those low 9 bits to `MPAC - 36D` points `QPRET` (`FIXLOC + 42D`) directly at `MPAC + 6`, giving a `NOVAC` job harmless scratch semantics without reserving a real `VAC` area ([[REF-OS-001]]).

## Priority Encoding and Preemption Signaling (`NEWJOB`)

Each job's priority occupies the upper bits of its 15-bit `PRIORITY` register (bits `15–10`, always positive and non-zero for an active ready job, typically octal `01000₈` to `37000₈`), while the lower 9 bits (`LOW9`) hold the erasable base address of its assigned `VAC` area (or the `FAKEPRET` offset for a `NOVAC` job).

Notice how the Executive encodes **four distinct states** in a single 15-bit 1's complement `PRIORITY` word inside each 12-word Core Set:

1. **Positive non-zero (`+NZ`):** Active, runnable job. Higher numeric value means higher scheduling priority.
2. **Negative zero (`-0` = `77777₈`):** Core Set is **free/available** (`FRESH_START_AND_RESTART.agc` initializes all 8 `PRIORITY` slots to `CS ZERO`, i.e., `-0`).
3. **Negative non-zero (`-NZ`):** Job is **sleeping** (`JOBSLP1` executes `CS PRIORITY`, storing the 1's complement of its positive priority so the slot is neither free nor runnable, yet preserves its original priority and `VAC` pointer for `JOBWAKE`).
4. **Positive zero (`+0` = `00000₈`):** Unused in normal Core Set slots (and skipped by `CCS` hole checks).

When `NOVAC` or `FINDVAC` allocates a Core Set (`CORFOUND`), it compares the newly created job's priority against the currently highest-priority job (`INDEX NEWJOB; CS PRIORITY; AD NEWPRIO; EXTEND; BZMF ENDFIND`). If the new job strictly outranks the currently running job (or the currently flagged `NEWJOB`), the Executive stores the new Core Set's byte-like register offset (`12`, `24`, ..., `84`) into **location `0067₈` (`NEWJOB`)** ([[REF-OS-001]]).

Why is `NEWJOB` fixed at erasable address `0067₈` ("MUST BE AT LOC 67 DUE TO WIRING" in `ERASABLE_ASSIGNMENTS.agc`)? Because in hardware, the Block II AGC displays or interacts with `NEWJOB` and, more importantly, every cooperative yield point in flight code checks `NEWJOB` directly:

- **In basic (native) assembly code:** Long loops periodically execute `CCS NEWJOB; TCF CHANG1`! If `NEWJOB` is `+0` (no higher-priority job waiting), `CCS +0` skips three words and continues execution with only **2 MCTs (~23.4 µs)** of polling overhead. If `NEWJOB` is positive non-zero (`+NZ`), execution falls through to `TCF CHANG1`, which saves `Q` into `LOC`, sets `BBANK` to `EXECBANK`, and enters `CHANJOB`.
- **In the Mathematical Interpreter:** Every time the Interpreter finishes decoding an interpretive opcode pair or reaches a clean instruction boundary, the Interpreter's dispatch loop automatically tests `NEWJOB` and branches to `CHANG2` (storing `-LOC` in `LOC` so `CHANJOB` knows to resume via `INTRSM` rather than `DTCB`) ([[REF-OS-001]]).

```mermaid
stateDiagram-v2
    [*] --> Free: "PRIORITY = -0 (77777 octal)"
    Free --> ActiveReady: "NOVAC / FINDVAC allocates Core Set"
    ActiveReady --> Running: "Core Set 0 (Highest Priority)"
    Running --> ActiveReady: "NEWJOB > 0 -> CHANG1 / CHANG2 swap"
    Running --> Sleeping: "JOBSLEEP (PRIORITY = ~PRIORITY < 0)"
    Sleeping --> ActiveReady: "JOBWAKE (PRIORITY = ~PRIORITY > 0)"
    Running --> Free: "ENDOFJOB (Release VAC & Core Set)"
    Running --> Idle: "All Core Sets -0 -> DUMMYJOB (SELFCHK)"
```

## Context Switching, `JOBSLEEP` / `JOBWAKE`, and `DUMMYJOB`

When a job finishes (`TC ENDOFJOB`), `ENDJOB1` inhibits interrupts, checks whether its `LOW9` `VAC` pointer exceeds `FAKEPRET` (releasing the `VACnUSE` lock word if it holds a real `VAC` area), and jumps to `EJSCAN`. `EJSCAN` scans all 7 queued Core Sets (`PRIORITY +12D` through `PRIORITY +84D`) using an unrolled sequence of `CCS` instructions, locates the active job with the maximum positive priority, writes its offset into `NEWJOB`, and branches to `CHANJOB` to swap that Core Set into Core Set `0` ([[REF-OS-001]]).

If a job must wait for an asynchronous hardware event—such as an IMU alignment completion, an optics mark, or a DSKY crew input via `ENDIDLE`—it calls `JOBSLEEP` with its wakeup `FCADR` in `A`. `JOBSLP1` complements `PRIORITY` (`CS PRIORITY`) to mark the Core Set sleeping without losing its `VAC` area or priority, saves `BBANK` + `SUPERBNK` in `BANKSET`, and jumps to `EJSCAN` to dispatch the next ready job. Later, when an interrupt or task completes the event, it calls `JOBWAKE` with the target `FCADR`; `JOBWAKE2` scans Core Sets for a sleeping job (`-NZ` priority) matching that `FCADR`, re-complements `PRIORITY` back to positive (`CS PRIORITY`), reconstructs the `2CADR`, and updates `NEWJOB` if the newly awakened job outranks the current runner.

And what happens when **no jobs are ready** (`CCS BUF +1` finds no positive priority across all 7 queued slots)? `EJSCAN` drops into `DUMMYJOB`:

1. `DUMMYJOB` sets `NEWJOB` to `-0` (`CS ZERO; TS NEWJOB`), executes `RELINT`, and clears bit 2 of `DSALMOUT` (channel 11)—**turning OFF the green `COMP ACTY` (Computer Activity) lamp on the DSKY**!
2. It loops in `ADVAN`: as soon as an interrupt spawns a job and sets `NEWJOB` to `>= +0`, `ADVAN` turns the green `COMP ACTY` lamp back **ON** (`WOR DSALMOUT` with bit 2) and dispatches the new job (`NUCHANG2` or `NUDIRECT`).
3. While `NEWJOB` remains `-0`, `DUMMYJOB` branches to `SELFCHK` (`AGC_BLOCK_TWO_SELF-CHECK.agc`), spending idle CPU cycles continuously verifying erasable memory and fixed-memory checksums ([[REF-OS-001]], [[REF-OS-002]]).

That single hardware/software detail explains one of the most iconic sights on the Apollo DSKY: the green `COMP ACTY` light flickered whenever the AGC transitioned between `DUMMYJOB` (idle self-check) and real Executive jobs, and stayed solidly lit when the CPU was saturated.

---
**Navigation:** [[Table of Contents]] | [[Chapter 08 - Operating System]] | Prev: [[Chapter 08 - Operating System]] | Next: [[Core Sets and Vector Accumulator Areas]]
