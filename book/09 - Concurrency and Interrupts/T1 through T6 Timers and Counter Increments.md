---
title: T1 through T6 Timers and Counter Increments
aliases:
  - TIME1 through TIME6
  - AGC Timers
  - Counter Increments
tags:
  - apollo
  - agc
  - concurrency
  - timers
  - counters
type: technical-note
chapter: 9
section: 09 - Concurrency and Interrupts
systems:
  - AGC
  - PGNCS
  - Apollo-CM
  - Apollo-LM
status: verified
order: 3
prev: "[[Hardware Interrupt Sources and RUPT Priority]]"
next: "[[Critical Sections INHINT RELINT and RESUME]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-OS-001
  - REF-GNC-002
---

# `T1` through `T6` Timers and Counter Increments

**Navigation:** [[Table of Contents]] | [[Chapter 09 - Concurrency and Interrupts]] | Prev: [[Hardware Interrupt Sources and RUPT Priority]] | Next: [[Critical Sections INHINT RELINT and RESUME]]
**Related:** [[Clock Generation Timing and T1-T12 Phases]] | [[AGC Central Registers]] | [[Waitlist Timer-Driven Tasks]] | [[Rendezvous Radar CDU 800 Hz Cycle Stealing]]
**Sources & Docs:** [[REF-OS-001]] | [[REF-GNC-002]] | [ERASABLE_ASSIGNMENTS.agc](../../reference/source/agc/Luminary099/ERASABLE_ASSIGNMENTS.agc) | [T6-RUPT_PROGRAMS.agc](../../reference/source/agc/Luminary099/T6-RUPT_PROGRAMS.agc)

---

## Memory-Mapped Counters Driven by Hardware Cycle Stealing

In a modern microcontroller, hardware timers live in peripheral MMIO registers (`TIM2->CNT`, `SysTick->VAL`) backed by dedicated silicon adders. In the Block II AGC, MIT engineers avoided building six 15-bit hardware counter adders by reusing the CPU's own memory and arithmetic paths via **unprogrammed counter increment sequences** ([[REF-OS-001]], [[REF-AGC-002]]):

- **`PINC` (Plus Increment):** Adds `+1` to a memory-mapped erasable register in `0024₈–0060₈` in **1 `MCT` (`11.7 µs`)** between normal instructions.
- **`MINC` (Minus Increment):** Subtracts `1` (`-1`) in `1 MCT`.
- **`DINC` (Diminish Increment):** Moves a signed value one step **toward zero** (`-1` if positive, `+1` if negative) in `1 MCT`—used by `TIME6`!

Because these counter cells (`TIME1`–`TIME6` at `0024₈–0031₈`, `CDUX`–`CDUS` at `0032₈–0036₈`, `PIPAX`–`PIPAZ` at `0037₈–0041₈`, etc.) are ordinary erasable ferrite-core words, software reads and resets them with ordinary `CA`, `TS`, `ADS`, and `CCS` instructions, while hardware advances them invisibly in `1 MCT` bursts.

## The Six Timers: `TIME1` through `TIME6`

| Register | Octal Addr | Tick Rate / Direction | Rollover / Interrupt | Primary Role in `Luminary099` & `Comanche055` |
| :--- | :--- | :--- | :--- | :--- |
| **`TIME2`** | `0024₈` | Incremented (`PINC`) on `TIME1` overflow (`163.84 s` / tick) | None (software reads DP `(TIME2, TIME1)`) | High-order word of 28-bit Mission Elapsed Time (`GET`) |
| **`TIME1`** | `0025₈` | `100 Hz` (`10 ms` / `PINC`) | Overflows at `2^14 = 16,384` cs (`163.84 s`) -> triggers `PINC` on `TIME2` | Low-order word of mission clock (`10 ms` LSB; `~31 days` in DP) |
| **`TIME3`** | `0026₈` | `100 Hz` (`10 ms` / `PINC`) | Overflows from `37777₈` (`+16383`) -> latches **`T3RUPT`** | **Waitlist** delta-queue timer (`WAITLIST.agc`) |
| **`TIME4`** | `0027₈` | `100 Hz` (`10 ms` / `PINC`) | Overflows from `37777₈` -> latches **`T4RUPT`** | **DSKY relay refresh** (`20 ms`/`120 ms`), `PROCEED` key poll, `1-sec` hardware monitors (`T4RUPT_PROGRAM.agc`) |
| **`TIME5`** | `0030₈` | `100 Hz` (`10 ms` / `PINC`) | Overflows from `37777₈` -> latches **`T5RUPT`** | **Digital Autopilot (`DAP`)** cyclic frame (`100 ms` LM RCS/GTS; `20–40 ms` CM TVC) |
| **`TIME6`** | `0031₈` | **`1600 Hz`** (`0.625 ms` / `DINC` when `CHAN13` bit 15 enabled) | Reaches `-0` (`77777₈`) after `0` -> latches **`T6RUPT`** 1 `DINC` later | **LM RCS thruster jet cutoff** (`0.625 ms` resolution, `T6-RUPT_PROGRAMS.agc`) |

Look carefully at the difference between `TIME1`–`TIME5` and **`TIME6`**:

- `TIME1`, `TIME3`, `TIME4`, and `TIME5` all tick upward at **100 Hz (`10 ms`)** (`PINC`) and are **staggered in phase** by the hardware scaler (`2.5 ms` apart in their `10 ms` pulse phases!) so their `PINC` cycle steals and resulting interrupts do not all collide at the same instant. Notice how `FRESH_START_AND_RESTART.agc` (lines 399–404) initializes `TIME3 = POSMAX`, `TIME4 = POSMAX - 2`, `TIME5 = POSMAX - 3` so that `T3RUPT`, `T4RUPT`, and `T5RUPT` fire on staggered centiseconds (`10 ms`, `30 ms`, `40 ms`) right after restart!
- **`TIME6`** ticks **16 times faster** (`1600 Hz`, every `625 µs`) via **`DINC`**, only when **`CHAN13` bit 15** (`ENABLE T6 RUPT`) is set. As documented in `T6-RUPT_PROGRAMS.agc` (lines 46–95), software loads a positive integer (`1..240` decimal = `0.625 ms .. 150 ms` or up to `250 ms` = `400` ticks) into `TIME6` and enables `CHAN13` bit 15. `DINC` counts `TIME6` down `N -> N-1 -> ... -> 1 -> +0` (skipping `-0`? No: when `TIME6` reaches `0`, the next `DINC` produces `-0` = `77777₈`, and **one `DINC` (`625 µs`) later**, hardware fires `T6RUPT`). For that reason, `T6JOB` immediately disables `CHAN13` bit 15 (`CAF POSMAX; EXTEND; WAND CHAN13`) whenever `TIME6 == -0` so `T6` cannot linger at `+0` with the enable bit set!

## How `READACCS` Phase-Locks `TIME3` and `TIME5`

A remarkable example of software-managed timer synchronization appears in `Luminary099/SERVICER.agc` (lines 79–88). `READACCS` is a Waitlist (`T3RUPT`) task that runs every `2.00` seconds during powered flight to read `PIPAX/Y/Z` and spawn `SERVICER` (plus Landing Radar / display updates `R10,R11`). If `T5RUPT` (`PAXIS` DAP) happened to coincide with `R10,R11` or `DOWNRUPT`, the `20 ms` telemetry window could drop downlink words. So `READACCS` reads `TIME5` directly and nudges it (`ADS TIME5`) by `+1` or `-1` centisecond (`10 ms`) so `PAXIS` (`T5RUPT`) stays offset by ~`70 ms` from `READACCS` (`T3RUPT`)!

## Cycle-Stealing Overhead Under Normal vs. Overload Conditions

In normal flight, counter increments consume a modest fraction of the `85,470` `MCT`s per second (`1 s / 11.7 µs`):
- `TIME1`, `TIME3`, `TIME4`, `TIME5` = `4 × 100 Hz` = `400 MCT/s` (`0.47%` CPU).
- `TIME6` (when active) = `1,600 MCT/s` (`1.87%` CPU).
- `CDUX/Y/Z` + `PIPAX/Y/Z` during steady maneuvers = a few hundred to ~`2,000 MCT/s` (`~1–2%`).

During Apollo 11's Powered Descent, however, the misconfigured Rendezvous Radar (`SLEW`) drove `CDUT` and `CDUS` at **800 Hz each** (`~12,800` total pulses/second across both channels), stealing ~`12,800 MCT/s`—roughly **15% of total CPU bandwidth**—without executing a single software instruction ([[REF-NASA-001]]). Understanding `T1`–`T6` and `CDU` cycle stealing is therefore the direct prerequisite to understanding the [[Chapter 15 - The Apollo 11 Computer Alarms|1201 and 1202 alarms]].

---
**Navigation:** [[Table of Contents]] | [[Chapter 09 - Concurrency and Interrupts]] | Prev: [[Hardware Interrupt Sources and RUPT Priority]] | Next: [[Critical Sections INHINT RELINT and RESUME]]
