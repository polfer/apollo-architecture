---
title: Waitlist Timer-Driven Tasks
aliases:
  - AGC Waitlist
  - T3RUPT
  - LONGCALL
tags:
  - apollo
  - agc
  - operating-system
  - waitlist
  - timers
type: technical-note
chapter: 8
section: 08 - Operating System
systems:
  - AGC
  - Apollo-CM
  - Apollo-LM
status: verified
order: 4
prev: "[[Core Sets and Vector Accumulator Areas]]"
next: "[[Program Dispatch and Mode Transitions]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-OS-001
  - REF-OS-003
---

# Waitlist Timer-Driven Tasks

**Navigation:** [[Table of Contents]] | [[Chapter 08 - Operating System]] | Prev: [[Core Sets and Vector Accumulator Areas]] | Next: [[Program Dispatch and Mode Transitions]]
**Related:** [[Waitlist]] | [[T1 through T6 Timers and Counter Increments]] | [[Hardware Interrupt Sources and RUPT Priority]]
**Sources & Docs:** [[REF-OS-001]] | [[REF-OS-003]] | [WAITLIST.agc](../../reference/source/agc/Luminary099/WAITLIST.agc) | [Comanche055 WAITLIST.agc](../../reference/source/agc/Comanche055/WAITLIST.agc)

---

## Purpose and Limits of the Waitlist Delta Queue

While the [[Executive Priority Job Scheduler|Executive]] schedules priority-ordered jobs that may take hundreds of milliseconds, spacecraft control and telemetry depend on **precisely timed events**—sampling accelerometers every 2.00 seconds, igniting or shutting down the Descent Propulsion System (`DPS`) at exact centisecond marks, staging ascent, or updating uplink/downlink timers. That timing layer is **Waitlist** (`Luminary099/WAITLIST.agc`, pp. 1117–1132) ([[REF-OS-001]]).

Waitlist is built around hardware counter **`TIME3`** (`0026₈`), which is incremented every **10 milliseconds (1 centisecond)** by a `PINC` memory-cycle steal from the central scaler (`2.048 MHz` divided down). Whenever `TIME3` overflows from `37777₈` (`+16383`) to `40000₈` (`-0` / positive overflow), hardware latches the **`T3RUPT`** interrupt.

To schedule up to **9 pending timed tasks** using only **one hardware timer (`TIME3`)**, `WAITLIST.agc` implements a sorted **differential (delta-time) queue** across two parallel arrays in `EBANK= LST1` (`EBANK 3`, `ERASABLE_ASSIGNMENTS.agc` lines 829–830):

- **`LST1` (8 words, `LST1` .. `LST1 + 7`):** Stores negative delta intervals (`-(T_{k+1} - T_k) + 1`) between consecutive scheduled tasks, plus unused tail slots initialized to `NEG1/2` (`60000₈` = `-16383`, representing `81.91` seconds for the sentinel).
- **`LST2` (18 words, `LST2` .. `LST2 + 16D`):** Stores `9 × 2CADR` task addresses (`GENADR` + `BBCON`), with unused slots initialized to `ENDTASK` (`-2CADR SVCT3`), a fixed-fixed dummy task whose address uniquely marks the end of the queue!
- **`TIME3` itself:** Holds `16384 - (T_1 - T_{\text{now}})` centiseconds—the complement of the time remaining until the **head** task (`LST2 + 0`) fires!

```mermaid
flowchart LR
    T3["TIME3 = 16384 - (T1 - T)"] -->|"Overflows to T3RUPT"| H1["Task 1: LST2[0..1] at T1"]
    H1 -->|"LST1[0] = -(T2 - T1) + 1"| H2["Task 2: LST2[2..3] at T2"]
    H2 -->|"LST1[1] = -(T3 - T2) + 1"| H3["Task 3: LST2[4..5] at T3"]
    H3 -->|"..."| H9["Slot 9: LST2[16..17] (ENDTASK Sentinel)"]
```

Look closely at the documented constraints in `WAITLIST.agc` (lines 58–62):
1. `1 <= Δt <= 16250` decimal (**10 ms to 162.5 seconds**). Values `<= 0` or `> 16250` trap to `WAITPOOH` -> `POODOO1` with alarm **`01204`**.
2. **9 tasks maximum** concurrently active (`LST2` holds 9 `2CADR` slots; a 10th concurrent task fails at `WTABORT` -> `FILLED` -> `BAILOUT1` with **`01203`**, `WAITLIST OVERFLOW -- TOO MANY TASKS`).
3. Every Waitlist task is entered in **`T3RUPT` interrupt mode** (`INHINT` active).
4. Every Waitlist task **must terminate via `TC TASKOVER`** (or `FIXDELAY`/`VARDELAY`, which re-enqueue the continuation and branch to `TASKOVER`), never `ENDOFJOB` or `RESUME` directly!

## Insertion, Chaining (`TWIDDLE`, `FIXDELAY`, `VARDELAY`), and `T3RUPT` Dispatch

Waitlist exposes four entry points for scheduling short delays (`WAITLIST.agc`, lines 120–169):

- **`WAITLIST`:** Standard call with `Δt` (in centiseconds) in `A`, followed inline by `2CADR TASK`. Returns to `L+3` (`RELINT` must be executed by the caller if not already in interrupt).
- **`TWIDDLE`:** Optimization when the task lies in the **same `EBANK` and `FBANK`/`SUPERBNK`** as the caller—takes a 1-word `ADRES TASK` instead of a 2-word `2CADR`, saving 1 word of precious fixed ROM (`WAITLIST.agc`, lines 72–78, 120–128).
- **`FIXDELAY` / `VARDELAY`:** Used **inside an already-running Waitlist task** to suspend and resume at the next instruction after a fixed (`CA` inline) or variable (`A` register) centisecond delay, automatically exiting the current pass via `DELAYEX` (`TCF TASKOVER - 2`)! Notice how `SVCT3` (`WAITLIST.agc` lines 194–196) uses `TC FIXDELAY; DEC 500; TC SVCT3` to poll `IMUCADR` every 5.00 seconds without consuming an Executive Core Set.

When `WAIT2` inserts a new task with target time `T_D = T + Δt`:
1. It checks `200₈ - C(TIME3)` (`AD BIT8; CCS A`) to detect whether `TIME3` has *already* overflowed (`T3RUPT` pending in hardware while interrupts were inhibited!) so `T_D - T_1 + 1` is computed without a 163.84-second wraparound glitch.
2. If `T_D < T_1` (the new task must fire *before* the current head task), `WAIT2` shifts `LST1` and `LST2` down by one slot, updates `LST1[0]` with `-(T_1 - T_D) + 1`, and rewrites `TIME3 = 16384 - Δt`.
3. Otherwise, `WTLST5` walks `LST1` accumulating deltas until `T_n <= T_D <= T_{n+1} - 1`, splits the interval `-(T_{n+1} - T_n) + 1` into `-(T_D - T_n) + 1` and `-(T_{n+1} - T_D) + 1`, and shifts only the tail of `LST1`/`LST2` (`WTLST4`).
4. Before returning (`LVWTLIST`), `WTLIST4` checks the shifted-out `LST2 + 16D` word against `ENDTASK`: if a real task was pushed off the end of the 9-entry queue, it branches to `WTABORT` (`OCT 01203`)!

When `TIME3` overflows, `T3RUPT` (`WAITLIST.agc`, lines 380–417) saves `SUPERBNK`+`BBANK` in `BANKRUPT` and `Q` in `QRUPT`, pops `LST1[0]` and `LST2[0..1]`, shifts the remaining 8 slots upward (inserting `NEG1/2` and `ENDTASK` at the tail), and adds `LST1[0] + POSMAX` to `TIME3` (`AD POSMAX; ADS TIME3`).

Look at lines 397–399 of `WAITLIST.agc`—a classic piece of 1's complement hardware-software co-design:
```agc
        ADS     TIME3       # May overflow if next task has delta = 0!
        TS      RUPTAGN
        CS      ZERO
        TS      RUPTAGN     # Sets RUPTAGN = +1 on overflow (TS clears OV, skips!)
```
`ADS TIME3` leaves the sum in `A` with overflow bits intact. `TS RUPTAGN` (`line 397`) stores the 15-bit result and exploits the hardware overflow-skip property of `TS`: if `A` overflowed (meaning `TIME3` hit zero/negative delta and Task 2 is also due on this exact centisecond), `TS` loads `+1` into `A` and **skips** `CS ZERO` (`line 398`), landing directly on `TS RUPTAGN` (`line 399`) and setting `RUPTAGN = +1`. If there was no overflow (Task 2 lies in the future), `TS` does not skip, so `CS ZERO; TS RUPTAGN` sets `RUPTAGN = -0`.

Then, when Task 1 finishes with `TC TASKOVER` (`lines 424–439`), `TASKOVER` runs `CCS RUPTAGN`:
- If `RUPTAGN == +1`, it loops immediately back to `T3RUPT2` to dispatch Task 2 **without returning to interrupted code**!
- If `RUPTAGN == -0`, it restores `SUPERBNK`, `BBANK`, `ARUPT`/`LRUPT`/`QRUPT`, executes `RELINT`, and executes `RESUME`.

## `LONGCALL`: Bridging Beyond 162.5 Seconds

Many orbital maneuvers—coast intervals, midcourse ignition countdowns, and state-vector propagation schedules (`2.3SPOT`, `600SECS` in `RESTART_TABLES.agc`)—span minutes or hours, far exceeding Waitlist's `162.5`-second single-precision limit. Rather than enlarging `LST1` to double precision, `WAITLIST.agc` (lines 481–557) provides **`LONGCALL`**, which accepts a double-precision `Δt` in `A, L` (scaled as `TIME2, TIME1`, i.e., $2^{28}$ centiseconds $\approx 31$ days maximum) and repeatedly schedules an internal Waitlist trampoline (`LONGCYCL`) for `BIT14` (`20000₈` = `8,192` centiseconds = `81.92` seconds, matching `WAITLIST.agc` line 516's `# ABOUT 1.25 MINUTES` comment). Once the remaining delta time drops below `8,192` centiseconds, `LASTTIME` calls `WAITLIST` one final time to invoke `GETCADR` -> `LONGCADR`.

Because `LONGCALL` consumes only **one** Waitlist slot at a time plus 6 shared erasable words (`LONGCADR`, `LONGBASE`, `LONGTIME` in `ERASABLE_ASSIGNMENTS.agc`), Apollo could schedule multi-hour countdowns without expanding the 9-slot `LST2` queue. (One caveat: because `LONGCADR`/`LONGTIME` are single static buffers, only one active `LONGCALL` could run at a time unless coordinated—a constraint carefully respected across `Comanche055` and `Luminary099` mission phases.)

---
**Navigation:** [[Table of Contents]] | [[Chapter 08 - Operating System]] | Prev: [[Core Sets and Vector Accumulator Areas]] | Next: [[Program Dispatch and Mode Transitions]]
