---
title: Restart Groups and PHASE Tables
aliases:
  - PHASE Tables
  - PHASCHNG
  - Restart Groups
tags:
  - apollo
  - agc
  - fault-tolerance
  - restarts
  - phase-tables
type: technical-note
chapter: 10
section: 10 - Fault Tolerance
systems:
  - AGC
  - Apollo-CM
  - Apollo-LM
status: verified
order: 4
prev: "[[Software BAILOUT and Alarm Codes]]"
next: "[[Overload Degradation and Checkpoint Recovery]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-OS-002
  - REF-OS-003
---

# Restart Groups and `PHASE` Tables

**Navigation:** [[Table of Contents]] | [[Chapter 10 - Fault Tolerance]] | Prev: [[Software BAILOUT and Alarm Codes]] | Next: [[Overload Degradation and Checkpoint Recovery]]
**Related:** [[Restart Protection and PHASE Tables]] | [[Software BAILOUT and Alarm Codes]] | [[Program Dispatch and Mode Transitions]]
**Sources & Docs:** [[REF-OS-002]] | [[REF-OS-003]] | [PHASE_TABLE_MAINTENANCE.agc](../../reference/source/agc/Luminary099/PHASE_TABLE_MAINTENANCE.agc) | [RESTARTS_ROUTINE.agc](../../reference/source/agc/Luminary099/RESTARTS_ROUTINE.agc) | [RESTART_TABLES.agc](../../reference/source/agc/Luminary099/RESTART_TABLES.agc)

---

## Checkpointing Without Checksums: The `-PHASEn` / `PHASEn` Invariant

If an AGC restart (`GOPROG` or `ENEMA`) occurred *in the middle* of updating a checkpoint, a half-written checkpoint would restart the wrong routine or corrupt Waitlist timing. Because erasable core memory had no hardware transaction log, MIT engineers enforced atomicity with a **double-buffered 1's complement invariant** across **6 independent Restart Groups** (`Group 1` through `Group 6`, defined by `NUMGRPS EQUALS FIVE` in `FRESH_START_AND_RESTART.agc`) ([[REF-OS-002]]).

In unswitched erasable memory (`ERASABLE_ASSIGNMENTS.agc`, lines 466–479), each group `n ∈ {1..6}` owns an adjacent pair of registers: **`-PHASEn`** and **`PHASEn`**. Notice the update sequence in `PHSCHNG2` (`PHASE_TABLE_MAINTENANCE.agc`, lines 334–376):

1. First, `PHSCHNG2` (under `INHINT`) writes the new positive phase descriptor to `PHASEn`.
2. Next, it updates `TBASEn` (if `T` bit is set) or `LONGBASE` (if `L` bit is set), and for Type C/B writes `PHSPRDTn` and `PHSNAME n`.
3. **Finally**, it writes the 1's complement `~PHASEn` (`CS TEMPP`) into **`-PHASEn`**.

On any restart (`GOPROG3`, `FRESH_START_AND_RESTART.agc` lines 290–305), the recovery engine scans all six pairs with **`RXOR LCHAN`**:
```agc
        DCA     -PHASE1     # Loads -PHASEn into A, PHASEn into L
        EXTEND
        RXOR    LCHAN       # Bitwise XOR of -PHASEn and PHASEn
        CCS     A           # Must be -0 (77777 octal = all 1s)!
        TCF     PTBAD       # Any non-(-0) result -> Alarm 1107 + Fresh Start!
```
If a hardware restart interrupted `PHASCHNG` *before* `-PHASEn` was updated, `-PHASEn XOR PHASEn` is not all ones (`-0`), triggering `PTBAD` (`OCT 1107`). If both match, the checkpoint is guaranteed consistent, and `NXTRST` dispatches `RESTARTS` (`RESTARTS_ROUTINE.agc`) for every group whose `PHASEn` is non-zero!

## The Six Restart Groups

By partitioning flight software into **six orthogonal Restart Groups**, independent mission functions can advance, checkpoint, and clear their phases without stepping on one another:

| Group | Typical Subsystem Ownership in `Luminary099` | Examples from `RESTART_TABLES.agc` & `Luminary099` |
| :--- | :--- | :--- |
| **Group 1** | Ullage / miscellaneous pre-ignition sequences | `1.3SPOT` (`ULLGTASK` with `-GENADR SAVET-30`) |
| **Group 2** | Background orbital integration, Rendezvous (`P20`/`P22`/`P25`), and `R10`/`R11` | `2.3SPOT` (`STATEINT` 600s `LONGCALL`), `2.5SPOT` (`STATINT1`), `2.7SPOT` (`P20LEMC1`), `2.15SPOT` (`R22RSTRT`), `2.21SPOT` (`R10,R11`) |
| **Group 3** | Ascent/descent timing & special burn sub-phases | `3.3SPOT` (`ZOOM`), `3.5SPOT` (`S40.13`) |
| **Group 4** | Primary Major Mode (`V37` programs, ignition, landing, aborts, `P00`) | `4.2SPOT` (`TIG-5`), `4.3SPOT` (`GOABORT`), `4.11SPOT` (`ENGOFTSK`), `4.23SPOT` (`IGNITION`), `4.27SPOT` (`P70A`), `4.33SPOT` (`GOP00FIX`), `4.35SPOT` (`GOPOODOO`) |
| **Group 5** | **`SERVICER`** (`PIPA` accelerometer reads, `READACCS`, `NORMLIZE`) | `5.2SPOT` (`NORMLIZE` / `REREADAC`), `5.5SPOT` (`REDO5.5` -> `SERVICER`), `5.7SPOT` (`PREREAD`) |
| **Group 6** | Display / secondary background tasks | Cleared by `V37KLEAN` (`MR.KLEAN` clears all 6) |

Look at why **`V37KLEAN`** (`FRESH_START_AND_RESTART.agc`, lines 188–200) clears Groups `1, 3, 5, 6` while leaving **Group 2** intact when `P20`/`P25` is active: astronauts can run Rendezvous Navigation (`P20`) continuously in Group 2 while switching Major Modes in Group 4 (`V37`)!

## Encoding `PHASCHNG`: Type A, Type B, and Type C

`PHASE_TABLE_MAINTENANCE.agc` (lines 84–180) encodes every checkpoint inside a single 15-bit octal control word following `TC PHASCHNG`:

- **Type A (Fixed Table Restart): `TL0 00P PPP PPP GGG`**
  - `GGG` (`1–7`): Group number.
  - `PPPPPPP` (`0–127` octal): Phase number:
    - `G.0` (`P = 0`): Deactivate group `G`.
    - `G.1` (`P = 1`): Re-activate the **last DSKY display** (`INITDSP` at `PRIO14`, `RESTARTS_ROUTINE.agc` lines 54–59).
    - `G.ODD` (`P >= 3` odd): Single fixed table entry in `RESTART_TABLES.agc` (`CADRTAB` + `PRDTTAB`), spawning 1 job, 1 Waitlist task, or 1 `LONGCALL`.
    - `G.EVEN` (`P >= 2` even): Double fixed table entry, spawning **two** items (e.g., `4.2SPOT` restarts both `TIG-5` and `REDO4.2`)!
  - `T` (bit 15): Record current `-TIME1` in `TBASEn` so Waitlist tasks restart at `Δt - elapsed`!
  - `L` (bit 14): Record current `(TIME2, TIME1)` in `LONGBASE` so `LONGCALL`s restart with remaining time!
- **Type C (Variable Restart): `TL0 1AD XXX CJW GGG`**
  - Used when a routine wants to restart *itself* (or a dynamic `2CADR` / priority / $\Delta t$) without adding a static entry to `RESTART_TABLES.agc`. Stores the target `2CADR` in `PHSNAMEn`/`PHSBBn` and priority or $\Delta t$ in `PHSPRDTn`. Bits `C`, `J`, `W` select `LONGCALL`, `Job` (`+PRIO` = `FINDVAC`, `-PRIO` = `NOVAC`), or `Waitlist`.
- **Type B (Hybrid Fixed + Variable): `TL1 DAP PPP PPP GGG`**
  - Combines a variable `Job` (in `PHSNAMEn`/`PHSPRDTn`) **plus** one fixed table entry (`G.1`, `G.ODD`, or the first half of `G.EVEN`) in a single atomic checkpoint!

## Elapsed-Time Compensation (`TBASEn` and `FINDTIME`)

Suppose `SERVICER` schedules `READACCS` on Waitlist to fire in `2.00` seconds (`200` centiseconds), records `TBASE5 = -TIME1` via `PHASCHNG`, and `1.40` seconds later a `1202` `BAILOUT` wipes `LST1`/`LST2`. If `RESTARTS` blindly re-scheduled `READACCS` for a fresh `2.00` seconds, the accelerometers would be sampled `1.40` seconds late, distorting velocity integration!

Instead, `FINDTIME` (`RESTARTS_ROUTINE.agc`, lines 120–137) computes:
$$\Delta t_{\text{remaining}} = \Delta t_{\text{orig}} - (\text{TIME1}_{\text{now}} - \text{TIME1}_{\text{saved}})$$
(handling 14-bit `TIME1` wraparound via `AD OCT37776; AD ONE`). If $\Delta t_{\text{remaining}} > 0$, `Waitlist` receives the exact remaining centiseconds; if $\Delta t_{\text{remaining}} \le 0$ (the deadline already passed during the restart!), `IMEDIATE` adds `ONE` (`1` centisecond = `10 ms`) so the overdue task fires on the very next `T3RUPT`! And for `LONGCALL`s (`ITSLGCL2`, lines 240–258), it computes double-precision `LONGTIME - (TIME2_now - LONGBASE)` identically.

---
**Navigation:** [[Table of Contents]] | [[Chapter 10 - Fault Tolerance]] | Prev: [[Software BAILOUT and Alarm Codes]] | Next: [[Overload Degradation and Checkpoint Recovery]]
