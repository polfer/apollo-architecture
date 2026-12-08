---
title: Hardware Parity Watchdog and Fail-Detect Circuits
aliases:
  - AGC Watchdog
  - Night Watchman
  - Hardware Fail-Detect
  - Parity Checking
tags:
  - apollo
  - agc
  - fault-tolerance
  - hardware
  - parity
type: technical-note
chapter: 10
section: 10 - Fault Tolerance
systems:
  - AGC
  - Apollo-CM
  - Apollo-LM
status: verified
order: 2
prev: "[[Chapter 10 - Fault Tolerance]]"
next: "[[Software BAILOUT and Alarm Codes]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-NASA-002
  - REF-OS-002
---

# Hardware Parity, Watchdog, and Fail-Detect Circuits

**Navigation:** [[Table of Contents]] | [[Chapter 10 - Fault Tolerance]] | Prev: [[Chapter 10 - Fault Tolerance]] | Next: [[Software BAILOUT and Alarm Codes]]
**Related:** [[Word Format and Parity Checking]] | [[IO Channels Interrupts Power and Reliability]] | [[Restart Groups and PHASE Tables]]
**Sources & Docs:** [[REF-OS-002]] | [[REF-NASA-002]] | [AGC_BLOCK_TWO_SELF_CHECK.agc](../../reference/source/agc/Luminary099/AGC_BLOCK_TWO_SELF_CHECK.agc) | [FRESH_START_AND_RESTART.agc](../../reference/source/agc/Luminary099/FRESH_START_AND_RESTART.agc)

---

## Hardware Error Detection Built Into the Block II Chassis

Before software can ever execute `ALARM` or `BAILOUT`, the Block II AGC hardware continuously monitors its own electrical, timing, and memory integrity using dedicated logic circuits in the central processor and alarm module ([[REF-NASA-002]], [[REF-OS-002]]):

1. **Memory Odd Parity Checking (Bit 16):**
   Every 16-bit word stored in both erasable ferrite core (`2K`) and core rope fixed memory (`36K`) carries 15 data bits plus **1 odd-parity bit** (chosen so the total number of `1` bits across all 16 bits is always odd—guaranteeing that an all-zeros unprogrammed/dead word `000000₈` has invalid even parity). Every read into the `G` memory buffer register passes through a parity-check tree. On erasable writes (`S` <= `1777₈`), hardware computes and writes the updated odd parity bit automatically. Any parity mismatch latches a **Parity Fail** alarm and triggers a hardware restart (`GO` -> `4000₈`) unless inhibited during bench testing.
2. **Night Watchman (`NEWJOB` Activity Monitor):**
   Named for the guard who must periodically punch a time clock to prove they are awake, the **Night Watchman** monitors erasable location **`0067₈` (`NEWJOB`)**. Every `1.28 seconds` (derived from the central scaler), hardware checks whether `NEWJOB` has been accessed (read or written) since the previous check! Remember that every running Executive job polls `CCS NEWJOB` frequently, the Interpreter reads `NEWJOB` between instructions, and `DUMMYJOB` writes/tests `NEWJOB` continuously inside its idle loop (`ADVAN`). If software enters an infinite tight loop without checking `NEWJOB`—or locks `INHINT` indefinitely—the Night Watchman fails to observe a `NEWJOB` access within two consecutive intervals (`~1.28`–`2.56 s`), turns on the DSKY **`RESTART`** light, and forces a hardware restart to `4000₈` (`GOPROG`)!
3. **`TC` Trap (Transfer Control Loop Detector):**
   A classic hardware or memory fault in a branch instruction can trap the CPU executing `TC self` or an uninterrupted chain of `TC` transfers that never executes a non-`TC` instruction. Hardware counts consecutive `TC` instructions; if an abnormally long unbroken run of `TC`s executes without completing normal arithmetic/load work, the `TC` Trap fires a hardware restart (`4000₈`).
4. **`RUPT` Lock Detector:**
   If the computer remains in interrupt mode (`INHINT` latched by a `RUPT` without executing `RESUME`) for longer than ~`1.28` seconds—for instance, due to an infinite loop inside an interrupt handler—hardware latches **`RUPT` Lock**, illuminates `RESTART`, and forces a jump to `4000₈`.
5. **Oscillator, Voltage, Counter-Fail, and Scalar-Double Monitors (`CHAN33`):**
   As documented in `INPUT_OUTPUT_CHANNEL_BIT_DESCRIPTIONS.agc` (lines 217–219), hardware exposes diagnostic status bits in **`CHAN33`**:
   - **Bit 13 (`PIPA FAIL`):** Pulsed accelerometer monitor fault.
   - **Bit 14 (`WARNING OF REPEATED ALARMS`):** Fires when hardware detects repeated restarts, counter failures, power-supply voltage excursions (`+4 V` / `+14 V` / `+28 V`), or scaler double-pulses—driving the **`RESTART`** warning indicator.
   - **Bit 15 (`LGC OSCILLATOR STOPPED`):** Clock loss monitor.

## `GOPROG` Hardware Restart Entry (`4000₈`)

When any of the hardware fail-detect circuits fires (or on initial power-on), hardware inhibits interrupts (`INHINT`), forces the program counter `Z` to octal **`4000₈`**, and executes:

```agc
4000:   INHINT
4001:   CAF     GOBB
4002:   XCH     BBANK
4003:   TCF     GOPROG
```

Inside `FRESH_START_AND_RESTART.agc` (lines 206–247), `GOPROG` performs three immediate survival checks before restoring mission software:

1. **Increment `REDOCTR` (`INCR REDOCTR`):** Counts total hardware/restart recoveries so ground telemetry (`DOWNLINK`) and crew diagnostics know a restart occurred.
2. **Protect `ERASCHK` Memory Tests (`ERESTORE`):** During idle time, `SELFCHK` (`AGC_BLOCK_TWO_SELF_CHECK.agc`) destructively tests each erasable RAM location using checkerboard patterns after backing up the pair into `SKEEP5`/`SKEEP6` and setting `ERESTORE = addr`. If a hardware restart interrupts `SELFCHK` mid-test, `GOPROG` inspects `ERESTORE`: if `ERESTORE == SKEEP7` (and `< 2000₈`), `GOPROG` restores the original contents from `SKEEP5`/`SKEEP6` before continuing! If `ERESTORE != SKEEP7`, RAM itself may be corrupted, so `GOPROG` aborts warm recovery and falls back to `DOFSTART` (Fresh Start)!
3. **Preserve Physical Flight Hardware State (`DSALMOUT`, `CHAN12`):** Unlike a PC cold reboot that resets all GPIO pins to zero, `GOPROG` reads `FLAGWRD5` bit `ENGONBIT` and explicitly re-asserts **`ENGINE ON`** (`BIT13` of `DSALMOUT`) or **`ENGINE OFF`** (`BIT14`), preserves `IMU` coarse-align / zero / gyro-enable flags (`CHAN12`, `CHAN14`), and keeps the `PROG`, `GIMBAL LOCK`, and `NO ATT` lamps intact while setting `BIT15` of `DSPTAB +11D`!

## Background Hardware Verification: `AGC_BLOCK_TWO_SELF_CHECK.agc`

Even while idling in `DUMMYJOB`, the AGC refused to sit passive. Whenever `SMODE` (`Noun 27`) was set to a non-zero test option (`V21N27E`), `SELFCHK` ran continuously at priority 0 (no Core Set!) checking erasable RAM (`±4`), fixed core rope bank sums (`±5`), or both (`±1, 2, 3, 6, 7, 10`, or `-0`). On any checksum or RAM mismatch, `SELFCHK` raised non-abortive alarm **`01102`** (`FAILREG`), recording the failing address in `V05N08` (`ALMCADR`), and `V91E` (`SHOW-BANKSUM`) allowed astronauts or pad technicians to read out every core rope bank's checksum one by one (`BUGGER` word verification) ([[REF-OS-002]]).

---
**Navigation:** [[Table of Contents]] | [[Chapter 10 - Fault Tolerance]] | Prev: [[Chapter 10 - Fault Tolerance]] | Next: [[Software BAILOUT and Alarm Codes]]
