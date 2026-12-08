---
title: Critical Sections INHINT RELINT and RESUME
aliases:
  - INHINT and RELINT
  - RESUME
  - T6JOBCHK
  - AGC Critical Sections
tags:
  - apollo
  - agc
  - concurrency
  - critical-sections
  - inhint
type: technical-note
chapter: 9
section: 09 - Concurrency and Interrupts
systems:
  - AGC
  - Apollo-CM
  - Apollo-LM
status: verified
order: 4
prev: "[[T1 through T6 Timers and Counter Increments]]"
next: "[[Cooperative vs Preemptive Concurrency in AGC]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-OS-001
  - REF-GNC-002
---

# Critical Sections: `INHINT`, `RELINT`, and `RESUME`

**Navigation:** [[Table of Contents]] | [[Chapter 09 - Concurrency and Interrupts]] | Prev: [[T1 through T6 Timers and Counter Increments]] | Next: [[Cooperative vs Preemptive Concurrency in AGC]]
**Related:** [[Hardware Interrupt Sources and RUPT Priority]] | [[AGC Instruction - INHINT]] | [[AGC Instruction - RELINT]] | [[AGC Instruction - RESUME]]
**Sources & Docs:** [[REF-OS-001]] | [[REF-GNC-002]] | [EXECUTIVE.agc](../../reference/source/agc/Luminary099/EXECUTIVE.agc) | [T6-RUPT_PROGRAMS.agc](../../reference/source/agc/Luminary099/T6-RUPT_PROGRAMS.agc)

---

## Masking Interrupts: `INHINT`, `RELINT`, and the 1-Instruction Delay

Because the Block II AGC has a single processor and no hardware atomic compare-and-swap across multi-word data structures (`2CADR`, `LST1`/`LST2`, `Core Set` swaps, `DP` state vectors), mutual exclusion between Executive jobs and interrupt handlers relies on disabling interrupts around critical sections using two dedicated pseudo-instructions (encoded via `EXTEND` / `TC` special forms in fixed memory) ([[REF-OS-001]]):

- **`INHINT` (Inhibit Interrupts):** Sets the hardware interrupt-inhibit flip-flop immediately, blocking all `RUPT1`–`RUPT10` vectors (though *not* `GO` restarts or `PINC`/`DINC` counter steals!) until `RELINT` or `RESUME` clears it.
- **`RELINT` (Release Interrupts):** Clears the interrupt-inhibit flip-flop—**with a crucial one-instruction hardware delay**. Why? Consider returning from an interrupt or exiting a `WAITLIST`/`EXECUTIVE` critical section:
  ```agc
  DXCH    ARUPT       # Restore A and L
  RELINT              # Re-enable interrupts AFTER the next instruction!
  RESUME              # Restores Z, BBANK, and instruction word BRUPT
  ```
  If `RELINT` enabled interrupts *immediately* before `RESUME` executed, a pending interrupt could fire between `RELINT` and `RESUME`, overwriting `ARUPT..BRUPT` while the previous interrupt was still returning! By delaying interrupt acceptance until **after the instruction following `RELINT`**, hardware guarantees that `RELINT; RESUME` (or `RELINT; DTCB` / `RELINT; TC Q`) completes atomically before the next `RUPT` is honored ([[REF-OS-001]]).

> [!IMPORTANT]
> **`RESUME` Mechanics (`WAITLIST.agc`, lines 433–439):**
> Look at how `WAITLIST.agc` exits an interrupt:
> ```agc
> RESUME  EXTEND
>         QXCH    QRUPT
> NOQRSM  CA      BANKRUPT
>         XCH     BBANK
> NOQBRSM DXCH    ARUPT
>         RELINT
>         RESUME
> ```
> Notice there are *two* symbols named `RESUME` in different senses: the label `RESUME` in `WAITLIST.agc` (`line 433`) is the **software epilogue routine** that restores `QRUPT`, `BBANK`, `ARUPT`, and `LRUPT`; its final line `RESUME` (`line 439`) is the **hardware pseudo-opcode** (`INDEX 0017`, i.e., `INDEX BRUPT` / `EXTEND` sequence) that restores `Z` from `ZRUPT`, re-executes/continues `BRUPT`, and clears the hardware interrupt-mode flip-flop!

## Scratch Memory Partitioning: `ITEMP` vs. `RUPTREG`

Because interrupts cannot nest (`INHINT` stays on throughout `RUPT` mode), MIT engineers split unswitched erasable scratch registers into **three strict concurrency tiers** (`ERASABLE_ASSIGNMENTS.agc`, lines 187–236) ([[REF-OS-001]]):

1. **`RUPTREG1` – `RUPTREG4` (`4` words):** Scratch registers reserved **exclusively for interrupt handlers** (and routines running with `INHINT` active that never call `EXECUTIVE`/`WAITLIST`). Because interrupts never nest, `T4RUPT`, `KEYRUPT1`, and `PHASCHNG` can freely overwrite `RUPTREG1–4` without corrupting any preempted Executive job!
2. **`ITEMP1` – `ITEMP6` (`6` words):** Scratch registers shared by **Executive (`EXECTEM1–2`, `NEWPRIO`, `LOCCTR`, `NEWLOC`) and Waitlist (`WAITEXIT`, `WAITBANK`, `WAITADR`, `WAITTEMP`) under `INHINT`**. Because `NOVAC`, `FINDVAC`, and `WAITLIST` all execute `INHINT` before touching `ITEMP1–6` and restore state before executing `RELINT`/`RESUME`, a `RUPT` handler can safely call `NOVAC` or `WAITLIST` even if it preempted a background job: either the background job had not yet entered the `INHINT` region (so it held no live `ITEMP` state), or it had already exited and released `ITEMP`.
3. **`TEM1` – `TEM5`, `BUF`, `BUF2` (`10` words):** **Executive job-level scratch** ("EXEC TEMPORARIES WHICH MAY BE USED BETWEEN CCS NEWJOBS"). Interrupt handlers must **never** touch `TEM1–5` or `BUF`, and jobs must never expect them to survive `CHANG1`/`CHANG2` or `JOBSLEEP`.

## The `5 ms` `INHINT` Ceiling and `T6JOBCHK` Polling

While `INHINT` provides clean mutual exclusion, holding `INHINT` too long threatens hard physical deadlines—especially **`T6RUPT`** (`TIME6` RCS thruster cutoffs at `0.625 ms` per tick). If a lengthy `INHINT` routine (or a long `T5RUPT` DAP pass, or `T4RUPT`) blocks `T6RUPT` for `10`–`20 ms`, RCS thrusters overshoot their commanded impulse, wasting propellant and inducing attitude limit-cycle oscillation.

MIT's solution in `Luminary099` is documented explicitly in `T6-RUPT_PROGRAMS.agc` (lines 50–51, 85–108):

> "ALL PROGRAMS WHICH OPERATE IN EITHER INTERRUPT MODE OR WITH INTERRUPT INHIBITED MUST CALL `T6JOBCHK` EVERY 5 MILLISECONDS TO PROCESS A POSSIBLE WAITING `T6RUPT` BEFORE IT CAN BE HONORED BY THE HARDWARE."

`T6JOBCHK` executes `CCS TIME6`:
- If `TIME6` is **positive (`+NZ`)**, the countdown is still running -> `TC Q` returns in 2 instructions (`~23 µs`).
- If `TIME6` is **negative zero (`-0` = `77777₈`)**, `TIME6` has just reached zero and a `T6RUPT` is either pending in the priority chain or about to fire on the next `DINC`! `T6JOBCHK` falls immediately into `T6JOB`, disables `CHAN13` bit 15, pops `T6NEXT` -> `TIME6` and `T6FURTHA` -> `T6NEXT`, and writes the next thruster state to **`CHAN5`/`CHAN6` right inside the caller's critical section**—so the RCS jets shut off on time even while interrupts remain inhibited!

Notice how `T6JOB` avoids a subtle race condition: if `T6JOB` processed the cutoff early while `T6RUPT` was already latched in hardware, what happens when `RELINT` eventually fires `DOT6RUPT`? `DOT6RUPT` simply calls `T6JOBCHK` again; `TIME6` now contains either the next positive delay or `POSMAX` (inactive), so `CCS TIME6` returns immediately and `DOT6RUPT` exits harmlessly via `RESUME`! Idempotent hardware-software handoff eliminates the double-firing bug completely.

---
**Navigation:** [[Table of Contents]] | [[Chapter 09 - Concurrency and Interrupts]] | Prev: [[T1 through T6 Timers and Counter Increments]] | Next: [[Cooperative vs Preemptive Concurrency in AGC]]
