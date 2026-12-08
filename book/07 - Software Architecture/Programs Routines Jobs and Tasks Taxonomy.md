---
title: Programs Routines Jobs and Tasks Taxonomy
aliases:
  - Apollo Software Taxonomy
  - Programs Routines Jobs and Tasks
tags:
  - apollo
  - software-architecture
  - executive
  - waitlist
  - taxonomy
type: technical-note
chapter: 7
section: 07 - Software Architecture
systems:
  - AGC
  - PGNCS
status: verified
order: 2
prev: "[[Chapter 07 - Software Architecture]]"
next: "[[The Mathematical Interpreter Virtual Machine]]"
sources:
  - REF-ARCH-001
  - REF-AGC-002
  - REF-MEM-001
---

# Programs, Routines, Jobs, and Tasks Taxonomy

**Navigation:** [[Table of Contents]] | [[Chapter 07 - Software Architecture]] | Prev: [[Chapter 07 - Software Architecture]] | Next: [[The Mathematical Interpreter Virtual Machine]]
**Related:** [[The Mathematical Interpreter Virtual Machine]] | [[Executive Priority Job Scheduler]] | [[Waitlist Timer-Driven Tasks]] | [[Core Set]] | [[VAC Area]]
**Sources & Docs:** [[REF-ARCH-001]] | [[REF-AGC-002]] | [[REF-MEM-001]] | [EXECUTIVE.agc](../../reference/source/agc/Luminary099/EXECUTIVE.agc) | [WAITLIST.agc](../../reference/source/agc/Luminary099/WAITLIST.agc)

---

In casual summaries, Apollo software terms like *Program*, *Routine*, *Job*, and *Task* are often used interchangeably. Inside `Comanche055` and `Luminary099`, however, those four nouns denote **strictly distinct architectural entities** with different scheduling mechanisms, memory ownership rules, interrupt states, and lifetimes ([[REF-ARCH-001]], [[REF-AGC-002]]).

## The Four Execution Abstractions

| Abstraction | Naming / Example | Scheduler & Dispatch | Execution Context & Constraints | Memory Ownership |
| :--- | :--- | :--- | :--- | :--- |
| **Program** (`Major Mode`) | `P00` (Idle), `P12` (Ascent), `P20` (Rendezvous), `P63`/`P64`/`P66` (Landing) | Selected by crew via `V37E` (or auto-transition); recorded in `MODREG` (`MM`) | Top-level mission state machine; spawns `Jobs` and `Tasks` | Owns erasable **overlay banks** (`E3`–`E7`) per phase |
| **Routine** | `R04` (Radar), `R30` (Orbit), `R60` (Attitude), `R63` | Invoked via Extended Verbs (`V40`–`V99`) or called by Programs | Reusable operational subsystem running alongside active `Pxx` | Uses shared/routine erasable slots + `VAC` if interpretive |
| **Task** | `WAITLIST` callback (`< 4 ms`) | `T3RUPT` (`10 ms` tick) delta-queue (`WAITLIST.agc`) | Runs **inside `T3RUPT` ISR (`InIsr = 1`)**; interrupts disabled! Must finish `< 4 ms` & exit via `TASKOVER`; **cannot run Interpreter** | Uses only `RUPTREG` / `ITEMP` temporaries or shared globals |
| **Job** | `NOVAC` (basic) or `FINDVAC` (interpretive) | Priority-ordered **`Executive`** (`EXECUTIVE.agc`); **cooperatively** preempted at `CCS NEWJOB` | Runs with **interrupts enabled**; may run **Interpreter**, sleep (`JOBSLEEP`), or yield (`CHANG1`/`CHANG2`) | Allocated a **`12`-word Core Set** (+ a **`44`-word `VAC` area** if `FINDVAC`) |

## Why Separate `Waitlist` Tasks from `Executive` Jobs?

Think of the `AGC` scheduler as a classic **two-level top-half / bottom-half** real-time architecture—decades before modern OS kernels popularized interrupt-top-half vs. workqueue-bottom-half splitting:

1. **Hard Real-Time Precision (`Tasks` in `Waitlist`):**
   - Suppose `P63` powered descent needs a guidance sample every `2.00 seconds` (`200` ticks of `10 ms`), or `BURNBABY` needs main engine ignition exactly `5.00 seconds` after ullage settle.
   - If you simply placed a `Job` in the `Executive`, a lower-priority job might be delayed indefinitely by CPU-heavy vector math, and `Executive` jobs had no built-in wall-clock delay queue.
   - Instead, `WAITLIST` kept a compact sorted **delta-time queue** driven by `T3RUPT` every `10 ms`. When a `Task`'s countdown reached zero, `T3RUPT` called it **immediately inside the interrupt handler**—guaranteeing `< 10 ms` jitter!
   - Because interrupts were masked while `T3RUPT` ran (risking `Rupt Lock` hardware reset at `140 ms` or missed `KEYRUPT`/`T6RUPT` events!), `Tasks` were strictly forbidden from running long math loops. Instead, a `Waitlist` task typically poked hardware (`ENGINE ON`), re-armed itself if periodic, called `FINDVAC` or `NOVAC` to enqueue a lower-urgency `Job`, and exited via `TC TASKOVER`!

2. **Long-Running Computation (`Jobs` in `Executive`):**
   - Computing guidance polynomials, Kalman filter matrix updates, or Lambert conic targeting took **tens to hundreds of milliseconds**—far too long to hold off `T5RUPT` (`DAP`) or `T6RUPT` (`RCS` jet cutoffs).
   - So the `Waitlist` task spawned an `Executive` **`Job`** (`FINDVAC` if it needed a `44`-word `VAC` work area for the Mathematical Interpreter; `NOVAC` if it ran pure native instructions using only its `12`-word Core Set) (`EXECUTIVE.agc` lines 37–60, [[REF-ARCH-001]]).
   - `Luminary099` statically pre-allocated **`8` Core Sets (`1` active slot `0` + `7` queued slots `1..7`, `12` words each = `96` words)** and **`5` `VAC` areas (`44` words each = `220` words)** (`ERASABLE_ASSIGNMENTS.agc` lines 376–443, [[REF-MEM-001]]).
   - When `FINDVAC` ran out of `VAC` areas, it triggered **`BAILOUT` alarm `1201`**; when `NOVAC`/`FINDVAC` ran out of Core Sets, it triggered **`BAILOUT` alarm `1202`** (`EXECUTIVE.agc` lines 146–147, 207–208)—the exact mechanism tested during Apollo 11's landing!

```mermaid
sequenceDiagram
    participant T3 as "T3RUPT (10 ms Timer ISR)"
    participant WL as "Waitlist Task (< 4 ms)"
    participant EX as "Executive (Core Sets & VACs)"
    participant Job as "Executive Job (Interpretive / Basic)"

    T3->>WL: "Timer expires -> run Task in ISR (InIsr=1)"
    WL->>EX: "TC FINDVAC (priority, 2CADR)"
    EX->>EX: "Allocate VAC1..5 + Core Set; set NEWJOB if higher prio"
    WL->>T3: "TC TASKOVER -> RESUME"
    Note over Job: "Background Job hits CCS NEWJOB / DANZIG"
    EX->>Job: "Swap Core Set 0 <-> new Core Set (CHANJOB), RELINT"
    Job->>EX: "Run heavy 3D math -> TC ENDOFJOB (free Core Set & VAC)"
```

## Special Interrupt-Driven Loops Outside `Executive`

Note one crucial fifth category: **high-rate hardware loops that bypassed `Executive` entirely**!
- The Lunar Module **Digital Autopilot (`DAP`)** ran directly off **`T5RUPT`** (`20 ms` / `40 ms` / `100 ms` cycles) and **`T6RUPT`** (`0.625 ms` jet cutoffs) rather than as an `Executive` job, because attitude stability could never wait behind lower-priority background jobs (`T5RUPT` preempted *every* `Executive` job automatically in hardware!).
- **Telemetry Downlink (`DOWNRUPT`, `50 Hz`)** and **DSKY Keystrokes (`KEYRUPT`, spawning `PINBALL` jobs via `NOVAC`)** likewise entered via `RUPT`s before handing sustained formatting work off to `Executive` jobs.

This strict separation of **ISRs → `<4 ms` Tasks → Preemptible Priority Jobs → Top-Level Major Modes** kept hard real-time actuation decoupled from multi-hundred-millisecond orbital mathematics. Next, we step inside the virtual machine that executed most of those guidance jobs: the **Mathematical Interpreter**.

## Knowledge Graph Links

- **Related Notes:** [[The Mathematical Interpreter Virtual Machine]] | [[Executive Priority Job Scheduler]] | [[Waitlist Timer-Driven Tasks]] | [[Alarm 1201 VAC vs Alarm 1202 Core Set Exhaustion]]
- **Annotated Code:** [[Executive - Overview]] | [[Waitlist - Overview]]
