---
title: Chapter 09 - Concurrency and Interrupts
aliases:
  - Concurrency and Interrupts
  - AGC Concurrency
tags:
  - apollo
  - agc
  - concurrency
  - interrupts
  - timers
type: chapter-index
chapter: 9
section: 09 - Concurrency and Interrupts
systems:
  - AGC
  - PGNCS
  - Apollo-CM
  - Apollo-LM
status: verified
order: 1
prev: "[[AGC OS vs Modern RTOS Comparison]]"
next: "[[Hardware Interrupt Sources and RUPT Priority]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-OS-001
  - REF-OS-003
---

# Chapter 09: Concurrency, Hardware Interrupts, and Timing

**Navigation:** [[Table of Contents]] | Prev: [[AGC OS vs Modern RTOS Comparison]] | Next: [[Hardware Interrupt Sources and RUPT Priority]]
**Related:** [[IO Channels Interrupts Power and Reliability]] | [[Executive Priority Job Scheduler]] | [[Waitlist Timer-Driven Tasks]] | [[Chapter 10 - Fault Tolerance]]
**Sources & Docs:** [[REF-OS-001]] | [[REF-OS-003]] | [INTERRUPT_LEAD_INS.agc](../../reference/source/agc/Luminary099/INTERRUPT_LEAD_INS.agc) | [T6-RUPT_PROGRAMS.agc](../../reference/source/agc/Luminary099/T6-RUPT_PROGRAMS.agc)

---

## Three Interlocking Layers of AGC Concurrency

A modern multicore processor achieves concurrency by executing instructions simultaneously across independent cores; the single-core Block II AGC achieved real-time concurrency by multiplexing three hardware and software mechanisms on top of a **11.7 µs memory cycle time (`MCT`)** (`2.048 MHz` master clock divided by 24) ([[REF-OS-001]], [[REF-AGC-002]]):

1. **Hardware Cycle Stealing (`PINC`, `MINC`, `DINC`, `SHINC`, `PCDU`, `MCDU`):** Autonomous unprogrammed sequences inside the CPU control logic that pause instruction execution for **exactly one `MCT`** between normal instructions to increment or decrement memory-mapped counter cells (`TIME1`–`TIME6`, `CDUX`–`CDUS`, `PIPAX`–`PIPAZ`, telemetry counters). No software interrupt handler runs, and no registers are disturbed—yet CPU throughput drops proportionally whenever external sensors pulse these counters rapidly.
2. **Preemptive Hardware Interrupts (`RUPT` Vectors at `4000₈–4050₈`):** Ten hardware-latched interrupt lines (`GO`/`GOPROG` restart plus 10 functional `RUPT`s: `T6RUPT`, `T5RUPT`, `T3RUPT`, `T4RUPT`, `KEYRUPT1`, `KEYRUPT2`, `UPRUPT`, `DOWNRUPT`, `RADAR RUPT`, and `RUPT10`) that preempt running Executive jobs at instruction boundaries when interrupts are enabled.
3. **Cooperative Executive Jobs (`NEWJOB` / `CHANG1` / `CHANG2`):** Background jobs running in normal CPU mode that never preempt one another mid-stream, yielding only at explicit `CCS NEWJOB` checks or Interpreter instruction boundaries.

```mermaid
flowchart TD
    MCT["CPU Instruction Stream (11.7 us MCT)"] -->|"1-MCT Cycle Steal"| CS["Unprogrammed Counters (PINC / DINC / PCDU -> TIME1..6, CDU, PIPA)"]
    CS -->|"Counter Overflow Latches RUPT"| IRQ["Hardware Interrupt Priority Encoder (10 RUPT Lines)"]
    IRQ -->|"Between Instructions if RELINT"| ISR["RUPT Mode (INHINT Set, Save ARUPT..BRUPT)"]
    ISR -->|"Waitlist / T4 / T5 / KEY / UP"| EXEC["Enqueue Job via NOVAC / FINDVAC (Set NEWJOB)"]
    ISR -->|"T6JOBCHK / RESUME"| RET["Restore State + RELINT (Wait 1 Instruction)"]
    EXEC -->|"Cooperative Yield"| BG["Executive Job Execution"]
```

## Reading Order in This Chapter

1. **[[Hardware Interrupt Sources and RUPT Priority]]** — Exact fixed-memory vector layout at `4000₈` in `INTERRUPT_LEAD_INS.agc`, hardware priority arbitration, single-level `ARUPT`–`BRUPT` shadow registers, and what each of the 10 `RUPT` vectors actually services in `Luminary099` and `Comanche055`.
2. **[[T1 through T6 Timers and Counter Increments]]** — How `TIME1` through `TIME6` work together as unprogrammed `PINC`/`DINC` counters driven by the 2.048 MHz scaler, including `TIME2`/`TIME1` 28-bit mission elapsed time, `TIME3` (`Waitlist`), `TIME4` (`DSKY`/monitors), `TIME5` (`DAP`), and `TIME6` (`1600 Hz` RCS jet cutoff).
3. **[[Critical Sections INHINT RELINT and RESUME]]** — Exact hardware semantics of `INHINT`, `RELINT`, `EXTEND`, `RESUME`, and `EDRUPT`; why `RELINT` waits one instruction before enabling interrupts; why `T6JOBCHK` must be polled every `5 ms` during long `INHINT` sections; and why `ITEMP1`–`ITEMP6` vs. `RUPTREG1`–`RUPTREG4` exist.
4. **[[Cooperative vs Preemptive Concurrency in AGC]]** — Race-condition taxonomy in a 2,048-word shared-memory computer, why `RXOR` / `ADS` atomic read-modify-write instructions matter, and how Apollo avoided priority inversion and stack corruption without mutexes or semaphores.

---
**Navigation:** [[Table of Contents]] | [[Chapter 08 - Operating System]] | Prev: [[AGC OS vs Modern RTOS Comparison]] | Next: [[Hardware Interrupt Sources and RUPT Priority]]
