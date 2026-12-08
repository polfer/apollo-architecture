---
title: BAILOUT Restart Preserved and Dropped Work
aliases:
  - BAILOUT Restart Behavior
  - WHIMPER and ENEMA
  - Preserved vs Dropped Jobs
tags:
  - apollo
  - apollo-11
  - bailout
  - restart
  - phase-table
  - alarm-and-abort
type: technical-note
chapter: 15
section: 15 - The Apollo 11 Computer Alarms
systems:
  - AGC
  - PGNCS
  - Apollo-LM
status: verified
order: 4
prev: "[[Alarm 1201 VAC vs Alarm 1202 Core Set Exhaustion]]"
next: "[[Ground Call Bales Garman and Modern Backpressure]]"
sources:
  - REF-AGC-002
  - REF-A11-003
  - REF-NASA-001
---

# BAILOUT Restart Preserved and Dropped Work

---
**Navigation:** [[Table of Contents]] | [[Chapter 15 - The Apollo 11 Computer Alarms]] | Prev: [[Alarm 1201 VAC vs Alarm 1202 Core Set Exhaustion]] | Next: [[Ground Call Bales Garman and Modern Backpressure]]
**Related:** [[Restart Groups and PHASE Tables]] | [[BAILOUT and Alarm Codes]] | [[Overload Degradation and Checkpoint Recovery]]
**Sources & Docs:** [[REF-AGC-002]] | [[REF-A11-003]] | [ALARM_AND_ABORT.agc](../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc) | [FRESH_START_AND_RESTART.agc](../../reference/source/agc/virtualagc-Luminary099/FRESH_START_AND_RESTART.agc) | [RESTARTS_ROUTINE.agc](../../reference/source/agc/virtualagc-Luminary099/RESTARTS_ROUTINE.agc)

---

When `FINDVAC2` or `NOVAC2` hit resource exhaustion, it did **not** return an error code to the caller (like `malloc` returning `NULL`). Instead, it jumped via `TC BAILOUT1` into [ALARM_AND_ABORT.agc](../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc)—triggering a **software restart** that wiped the congested scheduler queues clean while reconstructing every mission-critical task and job from non-volatile erasable `PHASE` checkpoints.

## The `BAILOUT1` -> `WHIMPER` -> `ENEMA` -> `GOPROG3` Execution Path

Tracing lines 138–217 of `ALARM_AND_ABORT.agc` and lines 290–300 of [FRESH_START_AND_RESTART.agc](../../reference/source/agc/virtualagc-Luminary099/FRESH_START_AND_RESTART.agc) reveals exactly how a `1201` or `1202` alarm resets the operating system without touching hardware state:

1. **Recording the Alarm (`BAILOUT1` -> `BOTHABRT` -> `CHKFAIL1` -> `PROGLARM`)**:
   - `BAILOUT1` enters with `INHINT` active, saves the caller's `2CADR` into `ALMCADR`, loads `OCT 40400` (`ADR40400`) into `ITEMP1` (actually jumping via `BOTHABRT` to `CHKFAIL1` with the alarm code `01201` or `01202` in `L`).
   - `CHKFAIL1` / `CHKFAIL2` / `FAIL3` store the octal alarm code into the first empty slot of the 3-word ring `FAILREG`, `FAILREG +1`, `FAILREG +2` (making it visible via telemetry downlink and `V05N09` on the DSKY), and `PROGLARM` sets `OCT 40400` in `DSPTAB +11D` to illuminate the **`PROG` alarm lamp** and mark the status word for refresh.
   - In `BAILOUT1` (`ALARM_AND_ABORT.agc` lines 194–201), `CAF ADR40400` and `BOTHABRT` store `TCF OCT40400` (`ADR40400`) into `ITEMP1` before branching via `TCF CHKFAIL1`. Once `CHKFAIL1` logs the alarm and lights `PROG`, `MULTEXIT` (`ALARM_AND_ABORT.agc` lines 95–98) executes `XCH ITEMP1; RELINT; INDEX A; TC 1`—which executes the instruction at `ADR40400 + 1` (`OCT 40400` in the `BAILOUT` block, immediately preceding `WHIMPER` at line 149) and drops straight into `WHIMPER`.
2. **Software Interrupt-Exit Trick (`WHIMPER` -> `ENEMA`)**:
   - Look at `WHIMPER` (lines 149–154):
     ```agc
     WHIMPER		CA	TWO
     		AD	Z
     		TS	BRUPT
     		RESUME
     		TC	POSTJUMP	# RESUME SENDS CONTROL HERE
     		CADR	ENEMA
     ```
   - Why does `BAILOUT` use `RESUME`? Because `BAILOUT` might be called **either** from an ordinary Executive job **or** from inside a hardware `RUPT` interrupt handler! Writing `Z + 2` into `BRUPT` and executing `RESUME` cleanly clears the hardware interrupt-in-progress flip-flop (if one was active) and lands at `TC POSTJUMP / CADR ENEMA` with interrupts re-enabled—transitioning into [FRESH_START_AND_RESTART.agc](../../reference/source/agc/virtualagc-Luminary099/FRESH_START_AND_RESTART.agc).
3. **Clearing the Scheduler (`ENEMA` -> `STARTSB1` / `LIGHTSET`)**:
   - Notice `ENEMA` (`FRESH_START_AND_RESTART.agc` line 290) **skips** `GOPROG`'s hardware engine-off/fresh-start sequence! It preserves IMU orientation, `REFSMMAT`, state vectors `R`/`V`/`RN`/`VN`, `WCHPHASE`, `LAND`, `TTF/8`, and `CHAN12`/`CHAN14` hardware discretes.
   - `STARTSB1` resets the **Executive** (`VAC1USE`..`VAC5USE` reset to non-zero available, all 7 Core Set `PRIORITY` words reset to `-0` free, `NEWJOB = +0`) and resets the **Waitlist** (`LST1`, `LST2` cleared to `ENDTASK` / `NEG1/2`).
   - `LIGHTSET` sets `RESTART` indicator lamp on DSKY and leaves `PROG` lamp active.
4. **Rebuilding Essential Work (`GOPROG3` -> `RESTARTS`)**:
   - `GOPROG3` loops across the 6 restart groups (`NUMGRPS = 6`) via [RESTARTS_ROUTINE.agc](../../reference/source/agc/virtualagc-Luminary099/RESTARTS_ROUTINE.agc). Each group stores a phase number (`PHASE1`–`PHASE6`) and its 1's complement (`-PHASE1`–`-PHASE6`); if they agree, `RESTARTS` re-spawns every task and job registered for that active phase!

## What Survived vs. What Was Dropped

```mermaid
flowchart TD
    B["BAILOUT1 (01201 or 01202)"] -->|"Logs code in FAILREG + lights PROG"| W["WHIMPER -> ENEMA (Clears all 7 Core Sets, 5 VACs, Waitlist)"]
    W -->|"Preserves state vectors, IMU, REFSMMAT, WCHPHASE, throttle"| G3["GOPROG3 scans Restart Groups 1..6"]
    G3 -->|"Group 3: SERVICER / LUNLAND"| P["RESTARTED: P63/P64 Guidance, THROTTLE, DAP"]
    G3 -->|"Group 5: READACCS / PIPAs"| P2["RESTARTED: 2.0 s PIPA & T5RUPT DAP loop"]
    G3 -->|"Group X.1: INITDSP"| D["RESTARTED: Active DSKY Noun display"]
    W -->|"Unprotected / Non-PHASE jobs"| X["DROPPED: Pending LR/RR samples, queued background/downlink jobs"]
```

| Category | Specific `Luminary099` Work | Fate on `1201`/`1202` `BAILOUT` | Why? |
| :--- | :--- | :--- | :--- |
| **Inertial & Guidance State** | `RN`, `VN`, `R`, `V`, `REFSMMAT`, `LAND`, `TTF/8`, `WCHPHASE` | **Preserved intact** | Stored in dedicated erasable memory outside Executive Core Sets/VACs |
| **Autopilot (`T5RUPT`/`T6RUPT`)** | `DAP` attitude control & jet firing (`T5`/`T6`) | **Preserved / immediately re-armed** | Hardware timer `TIME5`/`TIME6` + `STARTSB1` / phase protection |
| **Accelerometer & `SERVICER`** | `READACCS` (Group 5, `OCT 00035`) & `LUNLAND` (Group 3, `OCT 05023`) | **Restarted from checkpoint** | Explicit `TC PHASCHNG` checkpoints (`LUNAR_LANDING_GUIDANCE_EQUATIONS.agc:127-131`) |
| **DSKY `V05N09` / Active Display** | `INITDSP` (Phase `X.1` -> `FINDVAC PRIO14`) | **Restarted** | `RESTARTS_ROUTINE.agc` lines 56–65 checks `X.1` display restart flag |
| **Radar Sampling & Telemetry** | `DORSAMP`, `LRVJOB`/`LRHJOB` queued work, downlink snapshots | **Dropped** | Uncheckpointed jobs cleared from Core Sets/Waitlist; re-queued cleanly on next 2.0 s `SERVICER` pass |

The entire `BAILOUT` sequence—from `BAILOUT1` to resuming `SERVICER` / `LUNLAND`—took only a few tens of milliseconds. Because `WCHPHASE`, state vectors, and the Digital Autopilot remained intact, *Eagle*'s engine never shut down, attitude never wavered, and the backlog of piled-up radar/telemetry jobs vanished instantly, acting as an involuntary **load-shedding reset** [[REF-A11-003]].

---
**Navigation:** [[Table of Contents]] | [[Chapter 15 - The Apollo 11 Computer Alarms]] | Prev: [[Alarm 1201 VAC vs Alarm 1202 Core Set Exhaustion]] | Next: [[Ground Call Bales Garman and Modern Backpressure]]
**Related:** [[Restart Protection and PHASE Tables]] | [[Overload Degradation and Checkpoint Recovery]] | [[Executive]]
**Sources & Docs:** [[REF-AGC-002]] | [[REF-A11-003]] | [ALARM_AND_ABORT.agc](../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc) | [FRESH_START_AND_RESTART.agc](../../reference/source/agc/virtualagc-Luminary099/FRESH_START_AND_RESTART.agc) | [RESTARTS_ROUTINE.agc](../../reference/source/agc/virtualagc-Luminary099/RESTARTS_ROUTINE.agc)
