---
title: Program Dispatch and Mode Transitions
aliases:
  - Major Mode Transitions
  - Verb 37
  - MODREG
tags:
  - apollo
  - agc
  - operating-system
  - programs
  - verb-37
type: technical-note
chapter: 8
section: 08 - Operating System
systems:
  - AGC
  - DSKY
  - Apollo-CM
  - Apollo-LM
status: verified
order: 5
prev: "[[Waitlist Timer-Driven Tasks]]"
next: "[[AGC OS vs Modern RTOS Comparison]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-OS-002
  - REF-HCI-001
---

# Program Dispatch and Mode Transitions

**Navigation:** [[Table of Contents]] | [[Chapter 08 - Operating System]] | Prev: [[Waitlist Timer-Driven Tasks]] | Next: [[AGC OS vs Modern RTOS Comparison]]
**Related:** [[Programs Routines Jobs and Tasks Taxonomy]] | [[Verbs Nouns Programs and Status Lamps]] | [[Restart Groups and PHASE Tables]]
**Sources & Docs:** [[REF-OS-002]] | [[REF-HCI-001]] | [FRESH_START_AND_RESTART.agc](../../reference/source/agc/Luminary099/FRESH_START_AND_RESTART.agc) | [PHASE_TABLE_MAINTENANCE.agc](../../reference/source/agc/Luminary099/PHASE_TABLE_MAINTENANCE.agc)

---

## Major Modes (`MODREG`) vs. Operating System Jobs

To the astronauts, the AGC appeared to run one named **Program** at a time—`P00` (Idling), `P12` (Powered Ascent), `P20` (Rendezvous Navigation), `P63` (Powered Descent Braking), and so on—displayed as a two-digit number in the DSKY's **`PROG`** electroluminescent window. Internally, a "Program" is not a single monolithic thread or binary process; it is a coordinated constellation of **Executive jobs, Waitlist tasks, flagwords, and `PHASE` restart checkpoints** orchestrated around a central erasable register: **`MODREG`** (`01067₈` area in unswitched erasable) ([[REF-OS-002]]).

Programmers updated the displayed Major Mode using **`NEWMODEX`** or **`NEWMODEA`** (`PHASE_TABLE_MAINTENANCE.agc`, lines 40–75):

- `TC NEWMODEX` reads an inline constant (`MM 63`, etc.) and writes it to `MODREG`.
- `MMDSPLAY` jumps to `SETUPDSP`, which spawns **`DSPMMJOB`** at high Executive priority **`PRIO30`** (`30000₈`) to format `MODREG` into two 5-bit relay codes inside `DSPTAB` so the DSKY's `PROG` digits update within one `T4RUPT` cycle (~120 ms).
- Routines could query the active mode via `CHECKMM`, which compares `MODREG` against an inline mode literal without touching the DSKY.

Why spawn `DSPMMJOB` via `NOVAC` instead of updating `DSPTAB` directly inside `NEWMODEX`? Because `NEWMODEX` could be called from either a normal Executive job *or* a brief Waitlist/interrupt task (like `P63`/`P64` phase transitions), and formatting decimal digits + grabbing `DSPTAB` interlocks safely belonged at `NOVAC` job level ([[REF-OS-002]]).

## How `V37` Executes a Major Mode Transition

The primary mechanism for switching between Major Modes is **`Verb 37` (`V37 NN E`)**, implemented in `FRESH_START_AND_RESTART.agc` (lines 674–880+) ([[REF-OS-002]], [[REF-HCI-001]]). Crucially, `V37` does **not** simply branch from one subroutine to another—doing so would leave stale Waitlist tasks, orphaned Executive jobs, and conflicting `PHASE` checkpoints running in the background! Instead, `V37` treats a Major Mode transition as a **controlled software restart (`GOPROG2`)**:

```mermaid
flowchart TD
    Crew["Crew enters V37 E NN E"] --> Guard{"NODOFLAG set or IMU init?"}
    Guard -->|"Yes"| A1520["Alarm 1520 -> PINBRNCH (Reject Change)"]
    Guard -->|"No"| Tab{"Valid MM in PREMM1 table?"}
    Tab -->|"P70 / P71"| AbortP["Immediate Abort Setup (SETUP70/71)"]
    Tab -->|"Invalid"| OprErr["OPR ERR Lamp -> Continue Current"]
    Tab -->|"Valid MM"| Serv{"SERVICER active (V37FLAG)?"}
    Serv -->|"Yes"| StopAvg["Clear AVEGFLAG -> Wait for SERVICER clean exit"]
    Serv -->|"No"| Case{"Which Target Program?"}
    StopAvg --> Case
    Case -->|"P00"| P00["Kill P20/P25; Schedule Group 2 Integration; Clear Groups 1,3,4,5,6"]
    Case -->|"P20 / P25"| P20["Preserve or Re-init Background Rendezvous (Group 2)"]
    Case -->|"Other Pnn"| Other["Set Group 4 -> V37XEQ; Clear Groups 1,3,5,6 (Keep Grp 2 if P20/P25)"]
    P00 --> Go2["GOPROG2 -> Clear Core Sets, VACs, Waitlist -> Restart Active PHASE Groups"]
    P20 --> Go2
    Other --> Go2
```

Trace the safety guards built into `V37` (`FRESH_START_AND_RESTART.agc`, lines 739–800):
1. **Critical-phase lockout (`NODOFLAG` / `NODOBIT`):** During critical burns or initialization (`IMODES30` bit 6), `V37` refuses the mode change and triggers non-abortive **alarm `1520`** (`MAJOR MODE CHANGE NOT PERMITTED`), preserving whatever critical program is already flying the spacecraft. (Exceptions: `P70` Ascent Abort and `P71` Abort Stage bypass `NODOFLAG` immediately at lines 748–754!)
2. **Table lookup (`CHECKTAB` / `PREMM1`):** `V37` scans the Major Mode permission table to verify that the requested two-digit number corresponds to an implemented program (`P00`, `P12`, `P20`, `P21`, `P25`, `P30`–`P35`, `P40`–`P47`, `P51`–`P53`, `P63`–`P68`, etc.). Invalid codes turn on `OPR ERR` without disturbing flight state.
3. **Graceful `SERVICER` shutdown (`ISSERVON`):** If `V37FLAG` (`FLAGWRD7` bit 5) shows `SERVICER` is actively integrating accelerometer readings during a burn, `V37` does *not* yank the rug out mid-integration. It clears `AVEGFLAG`, registers `CANV37` in `OUTROUTE`, and executes `ENDOFJOB`—letting `SERVICER` finish its current 2-second cycle cleanly before resuming `CANV37`.
4. **Coordinated `GOPROG2` restart:** Once safe, `V37` updates `MODREG`, configures `PHASE` Group 4 to point to `V37XEQ` (the startup job for the requested program), clears transient `PHASE` groups (`V37KLEAN` zeros Groups 1, 3, 5, and 6—preserving Group 2 if background `P20`/`P25` tracking is active!), and jumps to **`GOPROG2`**. `GOPROG2` sweeps clean all 8 Core Sets, all 5 `VAC` areas, Waitlist `LST1`/`LST2`, and `DSKY` locks (`STARTSB2`), then runs the standard `PHASE` scanner (`NXTRST`) to launch the new program cleanly from scratch!

## `GOTOPOOH` (`P00` Idle Fallback)

When a mission program completes, aborts via `POODOO`, or encounters a `PHASE`-table inconsistency where no active groups remain (`PINACT` at `FRESH_START_AND_RESTART.agc` line 345), the AGC enters **`GOTOPOOH`** (named after *Winnie-the-Pooh*, `P00` = "Pooh" in MIT I-Lab slang). `GOTOPOOH` clears override/ullage flags (`XOVINFLG`, `ULLAGFLG`), records restart spot `4.33` (`GOP00FIX`), and flashes **`V37 N99`** (`V37N99 VN 3799`) on the DSKY, prompting the astronaut to enter a new Major Mode via `V37` or return to `P00` idling (`P00` also maintains 9-minute orbital coast integration in Group 2 via `STATINT1`).

Notice the architectural beauty: **one unified restart engine (`GOPROG` / `GOPROG2`) handles both fault recovery and voluntary operator program transitions**. Rather than writing separate teardown destructors for 30+ mission programs—every one of which could leak a `VAC` area, leave a `T3` task dangling, or forget an `EBANK`—MIT engineers made `V37` tear down the entire transient runtime and rebuild only the authorized `PHASE` groups deterministically.

---
**Navigation:** [[Table of Contents]] | [[Chapter 08 - Operating System]] | Prev: [[Waitlist Timer-Driven Tasks]] | Next: [[AGC OS vs Modern RTOS Comparison]]
