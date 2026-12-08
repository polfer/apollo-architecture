---
title: Chapter 10 - Fault Tolerance
aliases:
  - AGC Fault Tolerance
  - Restart Protection Overview
tags:
  - apollo
  - agc
  - fault-tolerance
  - restarts
  - bailout
type: chapter-index
chapter: 10
section: 10 - Fault Tolerance
systems:
  - AGC
  - PGNCS
  - Apollo-CM
  - Apollo-LM
status: verified
order: 1
prev: "[[Cooperative vs Preemptive Concurrency in AGC]]"
next: "[[Hardware Parity Watchdog and Fail-Detect Circuits]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-NASA-001
  - REF-NASA-002
  - REF-OS-002
---

# Chapter 10: Fault Tolerance, Restarts, and Graceful Degradation

**Navigation:** [[Table of Contents]] | Prev: [[Cooperative vs Preemptive Concurrency in AGC]] | Next: [[Hardware Parity Watchdog and Fail-Detect Circuits]]
**Related:** [[BAILOUT and Alarm Codes]] | [[Restart Groups and PHASE Tables]] | [[Chapter 15 - The Apollo 11 Computer Alarms]]
**Sources & Docs:** [[REF-OS-002]] | [[REF-AGC-002]] | [[REF-NASA-001]] | [ALARM_AND_ABORT.agc](../../reference/source/agc/Luminary099/ALARM_AND_ABORT.agc) | [FRESH_START_AND_RESTART.agc](../../reference/source/agc/Luminary099/FRESH_START_AND_RESTART.agc)

---

## Designing for Survival Without Resetting the Mission

In a ground-based mainframe of the 1960s, a parity error, stack overflow, or scheduler deadlock meant halting the machine and printing a core dump for the operator. In lunar orbit or four minutes into Powered Descent, halting was lethal: the spacecraft would continue accelerating downward under lunar gravity whether the computer ran or not.

The Block II AGC's fault-tolerance architecture rested on **three interlocking principles** verified across `Luminary099` and `Comanche055` ([[REF-OS-002]], [[REF-NASA-002]]):

1. **Fail-Fast Hardware Detection:** Odd parity on every memory read, `TC` trap (`TC` loop detection), `RUPT` lock detection, Night Watchman (`NEWJOB` activity monitor), oscillator-stop, and scalar-double monitors catch stuck states or corrupted fetches within milliseconds and force a hardware jump to `4000₈` (`GOPROG`).
2. **Tiered Software Alarms (`ALARM` vs. `BAILOUT` vs. `POODOO`):** Non-fatal anomalies light `PROG` and record up to three octal codes in `FAILREG` (`V05N09`); pool exhaustion or DAP overruns call `BAILOUT` to execute a targeted warm restart (`WHIMPER` -> `ENEMA` -> `GOPROG2`); unrecoverable state corruption calls `POODOO` to terminate active mission groups and return to `P00` (`GOTOPOOH`).
3. **Checkpoint-Protected Recovery (`PHASE` Tables):** Mission-critical guidance (`SERVICER`, descent/ascent throttle & steering, rendezvous tracking, DAP) checkpoints progress into redundant complement-verified registers (`-PHASEn` / `PHASEn`). A warm restart takes **under 20 milliseconds**, wipes transient clutter (Core Sets, `VAC` areas, Waitlist, DSKY locks), and deterministically re-schedules only the protected flight programs.

```mermaid
stateDiagram-v2
    [*] --> NormalRun: "Exec / Waitlist Running"
    NormalRun --> Checkpoint: "TC PHASCHNG (Write -PHASEn and PHASEn)"
    Checkpoint --> NormalRun: "Commit Group State"
    NormalRun --> HardwareFault: "Parity / TC Trap / RUPT Lock / Night Watchman"
    NormalRun --> SoftwareAbort: "BAILOUT (1201 / 1202 / 1203 / 02000)"
    HardwareFault --> GOPROG: "4000 octal -> RESTART Lamp + REDOCTR++"
    SoftwareAbort --> ENEMA: "WHIMPER -> ENEMA -> GOPROG2"
    GOPROG --> VerifyTables: "Check ERASCHK & Verify -PHASEn XOR PHASEn = -0"
    ENEMA --> VerifyTables: "Clear Core Sets, VACs, & Waitlist"
    VerifyTables -->|"Corrupt"| FreshStart: "Alarm 1107 -> DOFSTRT1 / GOTOPOOH"
    VerifyTables -->|"Valid"| RestoreGroups: "RESTARTS scans Groups 1..6"
    RestoreGroups --> NormalRun: "Re-schedule Protected Guidance & DAP"
```

## Reading Order in This Chapter

1. **[[Hardware Parity Watchdog and Fail-Detect Circuits]]** — Odd parity generation and checking across erasable/fixed core, the Night Watchman (`NEWJOB` activity watchdog), `TC` Trap, `RUPT` Lock, oscillator/voltage/scalar-double fail-detect circuits, and `AGC_BLOCK_TWO_SELF_CHECK.agc`.
2. **[[Software BAILOUT and Alarm Codes]]** — How `ALARM`, `VARALARM`, `PRIOLARM`, `BAILOUT`, `WHIMPER`/`ENEMA`, `POODOO`, `CCSHOLE`, and `CURTAINS` work line-by-line in `ALARM_AND_ABORT.agc`, and how `FAILREG` (`+0..+2`) + `ALMCADR` report failures to the crew via `V05N09`.
3. **[[Restart Groups and PHASE Tables]]** — Bit-level mechanics of `PHASCHNG` (Type A, Type B, and Type C), `2PHSCHNG`, the six restart groups (`PHASE1`–`PHASE6`), complement verification (`RXOR`), `TBASE1`–`TBASE6`/`LONGBASE` elapsed-time compensation, and `RESTART_TABLES.agc`.
4. **[[Overload Degradation and Checkpoint Recovery]]** — How the combination of hardware fail-detects, `BAILOUT`, and `PHASE` checkpoints yields automatic load-shedding under transient CPU or sensor overload—and where the architectural boundaries of that protection lie.

---
**Navigation:** [[Table of Contents]] | [[Chapter 09 - Concurrency and Interrupts]] | Prev: [[Cooperative vs Preemptive Concurrency in AGC]] | Next: [[Hardware Parity Watchdog and Fail-Detect Circuits]]
