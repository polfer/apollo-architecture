---
title: BAILOUT and Alarm Codes
aliases:
  - BAILOUT
  - POODOO
  - AGC Alarm Codes
tags:
  - apollo
  - agc
  - fault-tolerance
  - alarms
  - bailout
type: software-component
chapter: null
section: 33 - Software Components
systems:
  - AGC
  - DSKY
  - PGNCS
status: verified
---

# BAILOUT and Alarm Codes

**Navigation:** [[Software Map of Content]] | [[AGC Alarm Codes Reference]] | [[Bibliography Index]]

## Layered Fault-Handling Architecture

Implemented in [ALARM_AND_ABORT.agc](../../reference/source/agc/Luminary099/ALARM_AND_ABORT.agc), Apollo's Block II flight software classified runtime anomalies into four distinct severity tiers rather than halting the CPU on every fault ([[REF-AGC-002]], [[REF-NASA-001]]):

1. **`ALARM` / `VARALARM` (Non-Abortive Warning)**:
   - Records the octal alarm code (`AAANN`) into the three-deep `FAILREG` ring (`FAILREG`, `FAILREG+1`, `FAILREG+2`, setting `BIT15` of `FAILREG+2` on overflow) and `ALMCADR` (`2CADR` of caller), turns on the DSKY `PROG` lamp (`DSPTAB+11D`, `OCT 40400`), and **returns directly to the caller** without restarting ([[REF-AGC-002]]).
2. **`PRIOLARM` (Priority Crew-Interactive Alarm)**:
   - Displays `V05N09` immediately over the current DSKY display (`PRIODSPR`) so the crew can acknowledge (`PRO`/`RSET`/`KEY REL`) and branch cleanly (`ALARM_AND_ABORT.agc` lines 101–126) ([[REF-AGC-002]]).
3. **`BAILOUT` / `BAILOUT1` (Software Restart — `*` in Assembly Tables)**:
   - Used for transient resource exhaustion or recoverable software faults (`01201` No VAC Areas, `01202` No Core Sets, `01203` Waitlist Overflow, `01104` Delay Routine Busy, `02000` DAP Overtime).
   - Logs the code in `FAILREG`, lights `PROG`, and jumps to `WHIMPER` -> `ENEMA` (`ALARM_AND_ABORT.agc` lines 133–149), triggering a **software restart** via [[Restart Protection and PHASE Tables]] that purges non-essential jobs and restores active guidance groups cleanly ([[REF-AGC-002]], [[REF-NASA-001]]).
4. **`POODOO` / `GOPOODOO` (Abortive Reset to `P00` — `**` in Assembly Tables)**:
   - Used for unrecoverable logic/state corruption (`01103` `CCSHOLE` unused `CCS` branch, `01204` negative Waitlist delta, `01302` negative `SQRT`, `01501` illegal `NVSUB`), terminating active `PHASE` groups (`V37KLEAN`/`MR.KLEAN`) and idling `SERVICER` into `P00` ([[REF-AGC-002]]).

## Key Connections

- **Reference & Events:** [[AGC Alarm Codes Reference]], [[Apollo 11 1201 and 1202 Alarms]], [[Restart Protection and PHASE Tables]], [[Executive]]
- **People:** [[Margaret Hamilton]], [[Jack Garman]], [[Steve Bales]]
