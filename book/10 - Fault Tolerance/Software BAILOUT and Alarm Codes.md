---
title: Software BAILOUT and Alarm Codes
aliases:
  - BAILOUT
  - Alarm Codes
  - POODOO and WHIMPER
tags:
  - apollo
  - agc
  - fault-tolerance
  - bailout
  - alarms
type: technical-note
chapter: 10
section: 10 - Fault Tolerance
systems:
  - AGC
  - DSKY
  - Apollo-CM
  - Apollo-LM
status: verified
order: 3
prev: "[[Hardware Parity Watchdog and Fail-Detect Circuits]]"
next: "[[Restart Groups and PHASE Tables]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-OS-002
  - REF-OS-003
---

# Software `BAILOUT` and Alarm Codes

**Navigation:** [[Table of Contents]] | [[Chapter 10 - Fault Tolerance]] | Prev: [[Hardware Parity Watchdog and Fail-Detect Circuits]] | Next: [[Restart Groups and PHASE Tables]]
**Related:** [[BAILOUT and Alarm Codes]] | [[AGC Alarm Codes Reference]] | [[Alarm 1201 VAC vs Alarm 1202 Core Set Exhaustion]]
**Sources & Docs:** [[REF-OS-002]] | [[REF-OS-003]] | [ALARM_AND_ABORT.agc](../../reference/source/agc/Luminary099/ALARM_AND_ABORT.agc) | [FRESH_START_AND_RESTART.agc](../../reference/source/agc/Luminary099/FRESH_START_AND_RESTART.agc)

---

## Three Severities of Software Anomaly

Not every software fault on Apollo warranted tearing down the current Executive schedule, and not every tear-down warranted abandoning the mission phase. In `Luminary099/ALARM_AND_ABORT.agc` (pp. 1381–1385) and `Comanche055/ALARM_AND_ABORT.agc`, MIT programmers implemented **three distinct escalation levels** ([[REF-OS-002]], [[REF-OS-003]]):

| Routine | Severity | Effect on Execution | Effect on `PHASE` Groups & DSKY | Typical Octal Codes |
| :--- | :--- | :--- | :--- | :--- |
| **`ALARM` / `ALARM1` / `VARALARM`** | **Advisory / Non-abortive** | Records code in `FAILREG` and **returns to caller** (`TC 1` after `OCT`) | Lights `PROG` alarm lamp (`DSPTAB +11D` `OCT 40400`); no restart | `00217` (`CURTAINS`), `01102` (Self-Check), `01520` (`V37` locked out) |
| **`BAILOUT` / `BAILOUT1`** | **Recoverable Software Restart** | Records code + `ALMCADR` in `FAILREG`, calls **`WHIMPER` -> `ENEMA` -> `GOPROG2`** | Clears Core Sets, `VAC`s, Waitlist; **preserves & restarts `PHASE` Groups 1–6** | `01201` (No VACs), `01202` (No Core Sets), `01203` (Waitlist full), `02000` (DAP overrun) |
| **`POODOO` / `POODOO1`** | **Program Abort (`GOPOODOO`)** | Records code in `FAILREG`, clears active flags, calls `V37KLEAN`/`MR.KLEAN`, goes to `WHIMPER` or `SERVIDLE` | **Kills `PHASE` groups** (`4.35SPOT` -> `GOPOODOO`) and drops crew to **`P00` (`GOTOPOOH`)** | `01103` (`CCSHOLE`), `01204` (`WAITPOOH` bad $\Delta t$), `00430` (`INT-ABRT`), `01501` (`PINBALL` illegal V/N) |

## How `FAILREG` Stores and Displays Alarm History (`V05N09`)

Whenever `ALARM`, `BAILOUT`, or `POODOO` fires, execution flows through `CHKFAIL1` (`ALARM_AND_ABORT.agc`, lines 66–99):

1. It saves the caller's `2CADR` (program counter + `BBANK`/`SUPERBNK`) in **`ALMCADR` / `ALMCADR +1`** (which the crew can inspect via `Verb 05 Noun 08` if needed, and which is streamed to Mission Control on the downlink!).
2. It scans three sequential erasable registers—**`FAILREG`**, **`FAILREG +1`**, and **`FAILREG +2`**—looking for the first `+0` slot:
   - First alarm goes into `FAILREG`, and `PROGLARM` sets `OCT 40400` in `DSPTAB +11D` (illuminating the yellow **`PROG`** warning lamp on the DSKY!).
   - Second alarm goes into `FAILREG +1`.
   - Third alarm goes into `FAILREG +2`.
   - If a **fourth** alarm arrives while all three `FAILREG` words are non-zero (`MULTFAIL`, lines 95–99), `ALARM_AND_ABORT.agc` overwrites `FAILREG +2` with `new_code + BIT15` (`OCT 40000` flag bit set), signaling to the crew or flight controllers that **more than three alarms occurred** before `RSET` (`Error Reset`) cleared `FAILREG`!
3. `BAILOUT` and `POODOO` share `CHKFAIL1` (`ALARM_AND_ABORT.agc`, lines 189–211) without altering the stored alarm code format:
   - `BAILOUT1` loads `ADR40400` (`TCF OCT40400`) into `ITEMP1` and `POODOO1` loads `ADR77770` (`TCF OCT77770`) into `ITEMP1`, while `ALARM` stores the caller's return `Q` into `ITEMP1`. When `CHKFAIL1` exits through `MULTEXIT` (`XCH ITEMP1; RELINT; INDEX A; TC 1`, lines 90–93), `BAILOUT1` branches to `OCT40400 + 1` (`WHIMPER`) and `POODOO1` branches to `OCT77770 + 1` (`GOPOODOO`), whereas `ALARM` returns to `Q + 1`! (`FAILREG` itself receives `BIT15` only via `MULTFAIL` when more than three alarms arrive before reset.)
   - When the astronaut keys **`V05 N09 E`** (`Monitor Alarm Codes`), `PINBALL` displays `FAILREG`, `FAILREG +1`, and `FAILREG +2` as three 5-digit octal words in `R1`, `R2`, and `R3`.

## Tracing `BAILOUT` Through `WHIMPER` and `ENEMA`

Why doesn't `BAILOUT` simply branch directly to `GOPROG2`? Look closely at lines 144–149 of `ALARM_AND_ABORT.agc`—one of the most subtle hardware-interaction idioms in the entire codebase:

```agc
WHIMPER     CA      TWO
            AD      Z
            TS      BRUPT
            RESUME
            TC      POSTJUMP    # RESUME SENDS CONTROL HERE
            CADR    ENEMA
```

**Why `WHIMPER` uses `RESUME`!**
`BAILOUT` can be called either from **normal Executive job mode** (`FINDVAC2` / `NEXTCORE`) *or* from **inside a hardware interrupt handler** (`WAITLIST` `WTABORT` inside `T3RUPT`, or `PAXIS` `DAPZRUPT` check inside `T5RUPT`)! If `BAILOUT` was called from inside an interrupt, the CPU's hardware **interrupt-mode flip-flop** is still set! Jumping straight to `GOPROG2` while still flagged "in interrupt" would prevent normal interrupt scheduling later and confuse `RUPT` lock detection. Executing `TS BRUPT; RESUME` unconditionally exits interrupt mode (clearing the hardware `RUPT` latch whether or not one was active) and transfers cleanly to `Z + 2` -> `TC POSTJUMP; CADR ENEMA`!

And `ENEMA` (`FRESH_START_AND_RESTART.agc`, lines 281–289) executes `INHINT`, calls `STARTSB1` and `STARTSB2` (the software-restart subset of `STARTSUB`, which **leaves `IMODES30`, `REDOCTR` hardware-preserved states, and engine/IMU channels intact**, clears all 8 Core Sets, 5 `VAC` areas, Waitlist `LST1`/`LST2`, and `DSPTAB` buffers), and enters **`GOPROG3`** to rebuild only the active `PHASE`-protected tasks and jobs!

## `CCSHOLE` and `CURTAINS`: Defensive Programming in Assembly

Every `CCS` (`Count, Compare, and Skip`) instruction in AGC assembly has **four** return branches (`+1` if `> +0`, `+2` if `== +0`, `+3` if `< -0`, `+4` if `== -0`). Whenever a programmer knew mathematically that one or more of those four branches should *never* be reachable (`PRIORITY` should never be `+0`; `RUPT` state should never reach a certain sign), MIT convention placed **`TC CCSHOLE`** in that unreachable branch!

If a hardware glitch, cosmic-ray bit flip, or software bug ever drove execution into that impossible branch, `CCSHOLE` (`ALARM_AND_ABORT.agc`, lines 178–181) immediately executed `TC ABORT2; OCT 1103` (`POODOO` abort with code **`01103`**), turning an unpredictable wild jump into a deterministic, logged abort! Similarly, `CURTAINS` (`lines 182–187`) logged non-abortive alarm **`00217`** and returned cleanly to the caller.

---
**Navigation:** [[Table of Contents]] | [[Chapter 10 - Fault Tolerance]] | Prev: [[Hardware Parity Watchdog and Fail-Detect Circuits]] | Next: [[Restart Groups and PHASE Tables]]
