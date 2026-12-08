---
title: AGC OS vs Modern RTOS Comparison
aliases:
  - AGC vs Modern RTOS
  - Modern RTOS Comparison
tags:
  - apollo
  - agc
  - operating-system
  - rtos
  - modern-comparison
type: technical-note
chapter: 8
section: 08 - Operating System
systems:
  - AGC
  - Apollo-CM
  - Apollo-LM
status: explanatory-model
order: 6
prev: "[[Program Dispatch and Mode Transitions]]"
next: "[[Chapter 09 - Concurrency and Interrupts]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-OS-001
  - REF-OS-002
  - REF-NASA-002
---

# AGC OS vs. Modern RTOS Comparison

**Navigation:** [[Table of Contents]] | [[Chapter 08 - Operating System]] | Prev: [[Program Dispatch and Mode Transitions]] | Next: [[Chapter 09 - Concurrency and Interrupts]]
**Related:** [[Executive Priority Job Scheduler]] | [[Waitlist Timer-Driven Tasks]] | [[Cooperative vs Preemptive Concurrency in AGC]] | [[Reliability Determinism and Static Allocation]]
**Sources & Docs:** [[REF-OS-001]] | [[REF-OS-002]] | [[REF-NASA-002]] | [EXECUTIVE.agc](../../reference/source/agc/Luminary099/EXECUTIVE.agc) | [WAITLIST.agc](../../reference/source/agc/Luminary099/WAITLIST.agc)

---

> [!NOTE]
> **Epistemic Status (`explanatory-model`):** The historical behaviors of `EXECUTIVE.agc`, `WAITLIST.agc`, and `GOPROG` summarized below are `verified` from `Luminary099` and `Comanche055`. The structural mappings to modern real-time operating systems (FreeRTOS, Zephyr, VxWorks, POSIX `SCHED_FIFO`, and event-driven async runtimes) are `explanatory-model` comparisons designed to clarify where 21st-century abstractions illuminate Apollo's design and where they diverge.

## Side-by-Side Architectural Mapping

An experienced embedded or systems engineer reading `EXECUTIVE.agc` and `WAITLIST.agc` immediately recognizes familiar primitives—priority queues, timer delta lists, worker pools, and watchdog restarts—yet every single one operates under constraints rarely seen in modern 32-bit or 64-bit microcontrollers ([[REF-OS-001]], [[REF-NASA-002]]).

| Dimension | Block II AGC (`Luminary099` / `Comanche055`) | Modern RTOS (FreeRTOS / Zephyr / VxWorks) | Modern Async Event Loop (Tokio / Node / `libuv`) |
| :--- | :--- | :--- | :--- |
| **Preemption Model** | **Hybrid:** Hardware `RUPT`s preempt jobs between instructions; **Jobs are cooperative** (`CCS NEWJOB` / Interpreter boundaries) | **Fully preemptive** priority scheduler (`SysTick` or ISR immediately switches thread stack on ready higher-priority task) | **Cooperative** single-threaded or work-stealing `await` yield points |
| **Timer Layer** | **`Waitlist` (`TIME3`)**: 9-slot sorted centisecond delta queue running in `INHINT` ISR mode (`<= 4 ms` per task) | Software timers (`xTimer`) typically deferred to a **Timer Daemon Thread** (runs in thread context, not ISR) | Timer wheel / min-heap (`epoll_wait` / `kqueue`) dispatching callbacks on main loop |
| **Task/Thread Context** | Split: 8 × 12-word **Core Sets** + 5 × 44-word **`VAC`** areas (`316` words total) | Dedicated **TCB + private stack** per thread (typically `512 B`–`8 KB` per thread) | Stackless state-machine futures allocated on heap or fixed arena |
| **Memory Protection** | None (`MMU` absent); all jobs share one 2K erasable address space + `EBANK` discipline | Optional `MPU` regions; `VxWorks`/POSIX RTOSes use full `MMU` virtual memory isolation | Language/OS process isolation (`MMU` / Rust borrow checker) |
| **Memory Allocation** | **100% static** at assembly time (`ERASE`, fixed Core Set & VAC pools) | Optional static (`xTaskCreateStatic`) or heap (`pvPortMalloc`), discouraged in DO-178C Level A | Dynamic heap allocation by default |
| **Overload Response** | **`BAILOUT` (`1201`/`1202`) -> `GOPROG`** (<20 ms warm restart shedding non-checkpointed jobs) | Priority inheritance, watchdog reset (often multi-second cold boot), or `malloc` failure | Backpressure, bounded queues, request shedding, or OOM killer |

## Where the Modern RTOS Analogy Works

1. **Priority-Based Scheduling (`SCHED_FIFO` / FreeRTOS Priority Ready List):**
   Just like `SCHED_FIFO` in POSIX or FreeRTOS's fixed-priority scheduler, the AGC Executive always runs the single highest-priority ready job (`PRIORITY` `01000₈–37000₈`) and never performs time-sliced round-robin sharing among equal priorities. If a `PRIO30` job never yields and never exits, lower-priority jobs starve indefinitely—exactly as in a strict real-time priority scheduler.
2. **Interrupt Deferral ("Top Half / Bottom Half"):**
   Modern OS kernels split interrupt service into a fast **top half** (running with interrupts masked in ISR context) and a deferred **bottom half** (kernel thread, workqueue, or `softirq`). The AGC uses this exact pattern: `KEYRUPT1`, `READACCS` (`Waitlist`), and `RCSMONIT` (`T4RUPT`) do minimal hardware I/O in `RUPT` mode and call `NOVAC` or `FINDVAC` to defer heavy work (`CHARIN`, `SERVICER`, `1/ACCJOB`) to Executive job context ([[REF-OS-001]]).
3. **Coarse Cooperative Yielding (`await` / Protothreads):**
   Because the Mathematical Interpreter checks `NEWJOB` between interpretive instructions (`CHANG2`) and native routines poll `CCS NEWJOB` at loop boundaries (`CHANG1`), an Executive job behaves remarkably like a modern **stackless coroutine or `async` task**! Instead of saving an arbitrary hardware call stack on every timer tick, the AGC only switches jobs at well-defined yield points where `MPAC`, `LOC`, `BANKSET`, and `FIXLOC` hold the complete architectural state.

## Where Modern Analogies Break Down

1. **Zero-Stack Preemption Is Impossible in Hardware:**
   In a modern Cortex-M or RISC-V RTOS, an ISR can trigger `PendSV` at *any* arbitrary instruction, push `R0–R12, LR, PC, xPSR` onto the interrupted thread's private RAM stack, and switch stacks cleanly. The Block II AGC had **no hardware stack pointer** and could not afford 8 separate 100-word call stacks in 2K of RAM. Consequently, **an Executive job can never be preempted mid-computation by another Executive job**—only by a hardware `RUPT` (which saves only `A, L, Q, Z, BBANK, SUPERBNK` into fixed single-level registers `ARUPT..BRUPT`). Even `T3RUPT` tasks cannot preempt *each other* (`INHINT` remains active until `RESUME`).
2. **Shared Unprotected Globals (`ITEMP1`–`ITEMP6` vs. `VAC`):**
   Modern RTOS threads have thread-local stacks so function-local variables are automatically private. In the AGC, native instructions had no stack frame: registers `TEM1`–`TEM5` and `BUF`–`BUF2` were **global scratch memory** (`EXEC TEMPORARIES WHICH MAY BE USED BETWEEN CCS NEWJOBS` in `ERASABLE_ASSIGNMENTS.agc`, line 236)! Calling `CHANG1` (or any subroutine that called `CHANG1`) *clobbered* all `TEM1`–`TEM5` scratch values unless the programmer had explicitly moved live state into `MPAC` or the job's `VAC` area! Every context switch was an explicit contract between programmer and Executive.
3. **Waitlist Tasks Run *Inside* Interrupt Mode (`INHINT`):**
   In FreeRTOS, timer callbacks run in a normal preemptible daemon task (`Tmr Svc`). In the AGC, `Waitlist` (`T3RUPT`) tasks execute **directly inside hardware interrupt state** with all other interrupts inhibited! That gave Waitlist sub-millisecond jitter—critical for engine ignition and staging—at the cost of a strict 4-millisecond runtime ceiling and the rule that Waitlist tasks had to poll `T6JOBCHK` if they risked delaying a thruster cutoff (`T6RUPT`).
4. **Reset as a First-Class Scheduling Primitive (`V37` and `BAILOUT`):**
   Modern servers treat process restarts or `panic()` as catastrophic failure modes; Apollo treated **targeted, checkpointed warm restart (`GOPROG` / `GOPROG2`)** as both a routine fault-containment boundary (`BAILOUT` `1201`/`1202`) and the normal mechanism for switching programs (`V37`). Because `PHASE` tables preserved mission state across a 20 ms reset, restarting the Executive was cheaper, safer, and easier to verify than building complex lock-free cancellation or dynamic garbage collection for 2,048 words of core RAM ([[REF-OS-002]]).

---
**Navigation:** [[Table of Contents]] | [[Chapter 08 - Operating System]] | Prev: [[Program Dispatch and Mode Transitions]] | Next: [[Chapter 09 - Concurrency and Interrupts]]
