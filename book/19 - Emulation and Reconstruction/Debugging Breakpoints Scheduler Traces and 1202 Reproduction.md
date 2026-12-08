---
title: Debugging Breakpoints Scheduler Traces and 1202 Reproduction
aliases:
  - Debugging and 1202 Reproduction
  - yaAGC Debugger
  - Reproducing 1201 and 1202
tags:
  - apollo
  - emulation
  - debugging
  - breakpoints
  - alarm-1202
  - scheduler
type: technical-note
chapter: 19
section: 19 - Emulation and Reconstruction
systems:
  - AGC
  - AGS
status: verified
order: 5
prev: "[[Running yaAGC yaAGS and Simulated DSKY]]"
next: "[[Chapter 20 - Lessons for Modern Engineers]]"
sources:
  - REF-AGC-002
  - REF-AGC-003
  - REF-EMU-001
  - REF-A11-003
---

# Debugging, Breakpoints, Scheduler Traces, and `1202` Reproduction

---
**Navigation:** [[Table of Contents]] | [[Chapter 19 - Emulation and Reconstruction]] | Prev: [[Running yaAGC yaAGS and Simulated DSKY]] | Next: [[Chapter 20 - Lessons for Modern Engineers]]
**Related:** [[Lab 13 - Reproducing the 1201 and 1202 Alarms]] | [[Python AGC Models Guide]] | [[Alarm 1201 VAC vs Alarm 1202 Core Set Exhaustion]]
**Sources & Docs:** [[REF-AGC-003]] | [[REF-EMU-001]] | [agc_help.c](../../reference/source/virtualagc/yaAGC/agc_help.c) | [EXECUTIVE.agc](../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) | [ALARM_AND_ABORT.agc](../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc)

---

Virtual AGC is more than a black-box flight-software player: both `yaAGC` and `yaAGS` embed interactive symbolic debuggers backed by `yaYUL`/`yaLEMAP` `.symtab` files. By inspecting [agc_help.c](../../reference/source/virtualagc/yaAGC/agc_help.c) and [agc_cli.c](../../reference/source/virtualagc/yaAGC/agc_cli.c), we can set breakpoints on `EXECUTIVE.agc` and `ALARM_AND_ABORT.agc`, trace `Core Set` and `VAC` usage, and understand both how to induce a `1202`/`1201` alarm in `yaAGC` and how our companion Python scheduler model complements it.

## 1. Symbolic Debugging in `yaAGC` (**Documentation-Verified from Source**)

When launched **without** `--nodebug` and **with** `--symbols=MAIN.agc.symtab` (and optional `--directory=...`), `yaAGC` exposes a `GDB/MI`-compatible CLI debugger (`agc_help.c` lines 22–114):

| Debugger Command | Effect (`yaAGC/agc_help.c`) | Architectural Use Case |
| :--- | :--- | :--- |
| `break FINDVAC2` / `break BAILOUT1` | Sets execution breakpoint at symbol or bank/offset | Trap Executive VAC allocation or `BAILOUT` software restarts |
| `info registers` / `info all-registers` | Prints `A`, `L`, `Q`, `EB`, `FB`, `Z`, `BB`, `SUPERBNK` | Inspect bank switching and return addresses during `CHANJOB` |
| `info channels` / `info interrupts` | Shows I/O channel states and active `RUPT` level | Monitor `CHAN12`/`CHAN14` discretes and `T3`/`T4`/`T5`/`RADAR` traps |
| `x/12o PRIORITY` | Examines 12 octal words of Core Set `0` | Inspect running job `PRIORITY`, `PUSHLOC`, `BANKSET`, `LOC`, `MPAC` |
| `print VAC1USE` / `print FAILREG` | Prints symbol values in erasable memory | Verify free `VAC` counters or logged alarm codes (`01201`/`01202`) |
| `set var *E0,1554=6` | Modifies erasable memory at runtime | Inject synthetic faults, `RR` `CDU` flags, or `Core Set` saturation |
| `step` / `next` / `cont` / `bt` | Steps or continues execution; prints stack backtrace | Trace `WHIMPER` -> `ENEMA` -> `GOPROG3` recovery |
| `log` | Writes executed instruction trace to log file | Capture deterministic cycle-by-cycle scheduler traces |

## 2. Reproducing `1201` / `1202` Behavior: Two Complementary Approaches

Why does a freshly booted `yaAGC` running `Luminary099` in `P00` not spontaneously emit `1202` alarms? Because `1202` requires **both** a heavy `P63`/`P64` `SERVICER` + `LR` + `DISPLAY` CPU load **and** ~12,800/s `CDU` cycle-stealing `PINC`/`MINC` increments (which `yaAGC` only receives if a peripheral simulator injects `CDUT`/`CDUS` channel pulses over TCP, or if `Core Sets` / `VAC` areas are deliberately saturated via debugger fault injection).

1. **In `yaAGC` via Debugger Fault Injection (`documentation-verified` procedure)**:
   - Launch `yaAGC --exec=MAIN.agc.bin --symbols=MAIN.agc.symtab --no-resume`.
   - Set breakpoints at `BAILOUT1` and `GOPROG3` (`break BAILOUT1`, `break GOPROG3`).
   - Once `Luminary099` reaches `DUMMYJOB` (`P00` idle), inspect `VAC1USE`..`VAC5USE` and the 7 `PRIORITY` slots (`PRIORITY +12D` through `PRIORITY +84D`), then either drive a full `P63` simulation with an external `CDU` pulse script on TCP port `19697` or simulate pool exhaustion in the debugger by writing positive priorities (`set`) into all 7 Core Sets before the next `NOVAC` call—observing `NOVAC3`/`NEXTCORE` hit `TC BAILOUT1 / OCT 1202`, log `01202` in `FAILREG`, clear the pools in `ENEMA`, and rebuild `PHASE`-protected tasks in `RESTARTS`.
2. **In `agc_scheduler_model.py` (`explanatory-model` — Verified via `unittest`)**:
   - In Chapter 15 and [[Lab 13 - Reproducing the 1201 and 1202 Alarms]], our companion Python simulation (`book/42 - Modern Code Examples/python/agc_scheduler_model.py`, `[[Python AGC Models Guide]]`) models the exact `7` Core Set / `5` VAC pool capacities, `10 ms` `Waitlist` ticks, and a tunable `radar_cycle_steal_fraction` parameter (`0.15` for 800 Hz `RR` `CDU` stealing)—allowing you to sweep CPU cycle stealing from `0%` to `20%` and watch `01201`/`01202` `BAILOUT` restarts trigger deterministically while `PHASE`-protected guidance completes (`explanatory-model`, never conflated with bit-exact `yaAGC` hardware).

---
**Navigation:** [[Table of Contents]] | [[Chapter 19 - Emulation and Reconstruction]] | Prev: [[Running yaAGC yaAGS and Simulated DSKY]] | Next: [[Chapter 20 - Lessons for Modern Engineers]]
**Related:** [[Chapter 20 - Lessons for Modern Engineers]] | [[Lab 13 - Reproducing the 1201 and 1202 Alarms]] | [[Python AGC Models Guide]]
**Sources & Docs:** [[REF-AGC-002]] | [[REF-AGC-003]] | [[REF-EMU-001]] | [agc_help.c](../../reference/source/virtualagc/yaAGC/agc_help.c) | [EXECUTIVE.agc](../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc)
