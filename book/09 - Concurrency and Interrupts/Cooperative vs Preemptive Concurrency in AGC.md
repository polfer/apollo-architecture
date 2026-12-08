---
title: Cooperative vs Preemptive Concurrency in AGC
aliases:
  - AGC Concurrency Model
  - Cooperative vs Preemptive Concurrency
tags:
  - apollo
  - agc
  - concurrency
  - synchronization
type: technical-note
chapter: 9
section: 09 - Concurrency and Interrupts
systems:
  - AGC
  - Apollo-CM
  - Apollo-LM
status: verified
order: 5
prev: "[[Critical Sections INHINT RELINT and RESUME]]"
next: "[[Chapter 10 - Fault Tolerance]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-OS-001
  - REF-GNC-001
---

# Cooperative vs. Preemptive Concurrency in the AGC

**Navigation:** [[Table of Contents]] | [[Chapter 09 - Concurrency and Interrupts]] | Prev: [[Critical Sections INHINT RELINT and RESUME]] | Next: [[Chapter 10 - Fault Tolerance]]
**Related:** [[Executive Priority Job Scheduler]] | [[Critical Sections INHINT RELINT and RESUME]] | [[AGC OS vs Modern RTOS Comparison]]
**Sources & Docs:** [[REF-OS-001]] | [[REF-GNC-001]] | [EXECUTIVE.agc](../../reference/source/agc/Luminary099/EXECUTIVE.agc) | [CONIC_SUBROUTINES.agc](../../reference/source/agc/Luminary099/CONIC_SUBROUTINES.agc)

---

## Two-Tier Concurrency: Preemptive Hardware, Cooperative Software

If you classify the Block II AGC purely as "cooperative" or purely as "preemptive," you miss its defining architectural trick. The AGC is **strictly two-tiered**:

1. **Interrupts preempt Jobs (Preemptive Tier):** Any `RUPT` (`T6`, `T5`, `T3`, `T4`, `KEY`, `UP`, `DOWN`, `RADAR`, `RUPT10`) preempts the currently running Executive job at the very next instruction boundary (provided `INHINT` is not set). Even if a `PRIO37` job is executing, `DOWNRUPT` preempts it every 20 ms without waiting for a yield point.
2. **Jobs yield to Jobs (Cooperative Tier):** Between Executive jobs, **there is zero involuntary preemption**. When an interrupt calls `NOVAC` or `FINDVAC` to spawn a higher-priority job, `NOVAC` sets `NEWJOB` and exits via `RESUME` **back into the same lower-priority job** that was interrupted! The lower-priority job continues running until it reaches an Interpreter instruction boundary (`CHANG2`), a manual `CCS NEWJOB; TCF CHANG1` check, `JOBSLEEP`, or `ENDOFJOB` ([[REF-OS-001]]).

```mermaid
sequenceDiagram
    participant Low as "Low-Prio Job (e.g. P20 Conic)"
    participant RUPT as "T3RUPT (Waitlist)"
    participant EXEC as "Executive (CHANJOB)"
    participant High as "High-Prio Job (SERVICER)"

    Note over Low: Running in Core Set 0
    RUPT-->>Low: Hardware Preemption (T3RUPT)
    activate RUPT
    RUPT->>EXEC: TC FINDVAC (SERVICER, PRIO20) -> Sets NEWJOB
    RUPT-->>Low: RESUME returns to interrupted Low-Prio Job!
    deactivate RUPT
    Note over Low: Low continues until CCS NEWJOB / Interpreter boundary
    Low->>EXEC: CHANG1 / CHANG2
    EXEC->>High: Swap Core Set 0 <-> Slot k
    activate High
    High->>EXEC: ENDOFJOB
    deactivate High
    EXEC->>Low: Swap Low back into Core Set 0
```

## Atomic Read-Modify-Write Hardware Primitives

Even with cooperative job switching, a single job and an interrupt handler *still* run concurrently with respect to shared I/O channels and erasable state words (such as `DSPTAB`, `FLAGWRD0`–`15`, `RCSFLAGS`, `IMODES33`, and `TIME5`). Without atomic single-instruction updates, a read-modify-write sequence (`CA FLAGWRD5; MASK ...; TS FLAGWRD5`) could lose a flag bit set by `T4RUPT` or `KEYRUPT1` between `CA` and `TS`.

The Block II AGC hardware eliminated many of these races with **single-instruction atomic read-modify-write memory operations** (which cannot be interrupted mid-instruction):

- **`ADS` (Add to Storage):** Atomically computes `M[addr] <- A + M[addr]` (`2 MCTs`). Used in `RCS_FAILURE_MONITOR.agc` (`ADS CH5MASK`, `ADS PVALVEST`), `SERVICER.agc` (`ADS TIME5`), and `KEYRUPT_UPRUPT.agc` (`ADS FLAGWRD5`) to set non-overlapping bits or adjust timers without `INHINT`!
- **`INCR` / `DIM` (Increment / Diminish Storage):** Atomically adjusts a memory word by `+1` or `sgn(M)` (`2 MCTs`), used on `REDOCTR`, `TCP`, `TCQR`, and loop counters.
- **`DXCH` / `XCH` / `LXCH` / `QXCH`:** Atomically swaps a register with erasable memory in `2–3 MCTs` (e.g., `XCH INLINK` in `UPRUPT` simultaneously reads and zeroes `INLINK`!).
- **`WOR` / `WAND` (Write OR / Write AND to I/O Channel):** Atomically sets or clears specific bits in hardware channels (`WOR DSALMOUT`, `WAND CHAN12`) without corrupting sibling bits controlled by other subsystems (`ENGINE ON/OFF` vs. `COMP ACTY` lamp in channel 11).

When a multi-word invariant or read-check-write sequence cannot fit into a single `ADS`/`WOR` instruction—such as `FLAGWRD` bit clears (`CS BIT; MASK FLAGWRD; TS FLAGWRD`) or `PHASE` table pairs (`-PHASEn` / `PHASEn`)—the AGC falls back to **`INHINT`/`RELINT`**.

## Shared-State Hazards and Non-Reentrant Subroutines

Cooperative multitasking gave Apollo one priceless property: **any subroutine that does not call `CHANG1`, `JOBSLEEP`, or the Interpreter is automatically reentrant-safe across jobs** as long as it uses `TEM1`–`TEM5` or its own bank's temporaries. Conversely, **subroutines that *do* share global erasables across yield points are explicitly non-reentrant**, and the source code documents those concurrency contracts bluntly.

Look at two primary-source examples in `Luminary099`:
1. **`CONIC_SUBROUTINES.agc` (lines 54–56, 122–124):**
   `KEPLER` uses global `EBANK4` erasables (`ALPHAV`, `BETAV`, `XKEPNEW`, `RRECT`) rather than just the `VAC` pushdown stack (`PD`). As the header warns: *"THE CONIC SUBROUTINES CANNOT BE ALLOWED TO INTERRUPT EACH OTHER. IT IS UP TO THE USER TO GUARANTEE THIS CONDITION."* How does flight software enforce that mutual exclusion without OS mutexes? Through **coarse application locks** like **`INTSTALL` / `INTWAKE`** (`INTEGRATION_INITIALIZATION.agc`, also called by `INCORP2` in `MEASUREMENT_INCORPORATION.agc` line 238!), which puts competing integration/conic jobs into `JOBSLEEP` until the active owner finishes and calls `INTWAKE`!
2. **`PINBALL` Display Interlock (`DSPLOCK`):**
   An astronaut pressing keys (`CHARIN`) and an internal guidance program calling `NVSUB`/`GOFLASH` both mutate `VERBREG`, `NOUNREG`, and `DSPTAB`. Rather than letting two jobs interleave digits on the DSKY, `PINBALL` enforces a software mutex (`DSPLOCK`) and queues contending internal displays (`NVSBWAIT`) via `JOBSLEEP`/`JOBWAKE`.

## Why Priority Inversion Was Rare—and How It Could Still Happen

In a modern preemptive RTOS, **priority inversion** occurs when a low-priority thread holds a mutex needed by a high-priority thread while a medium-priority thread preempts the low-priority thread indefinitely.

In the AGC, short critical sections used **`INHINT`** (raising the holder above *all* interrupts and jobs, eliminating preemption while held, much like modern **Priority Ceiling Protocol** or spinlock-irqsave!). Longer subsystem locks—like `INTSTALL` (orbital integration) or `IMUCADR` (IMU ownership)—*could* theoretically experience priority inversion if a low-priority job held `INTSTALL` while a medium-priority `P20` or `PINBALL` job burned CPU. MIT prevented this empirically through **end-to-end priority hierarchy verification** (`PRIO05` for background integration `STATINT1`, `PRIO20` for `SERVICER`, `PRIO30` for `PINBALL` and `DSPMMJOB`, `PRIO35` for `NBDONLY`) and by keeping high-priority `SERVICER` independent of `INTSTALL` during powered burns.

---
**Navigation:** [[Table of Contents]] | [[Chapter 09 - Concurrency and Interrupts]] | Prev: [[Critical Sections INHINT RELINT and RESUME]] | Next: [[Chapter 10 - Fault Tolerance]]
