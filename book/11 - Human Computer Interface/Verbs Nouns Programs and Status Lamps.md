---
title: Verbs Nouns Programs and Status Lamps
aliases:
  - AGC Verbs and Nouns
  - DSKY Status Lamps
tags:
  - apollo
  - agc
  - dsky
  - verbs-nouns
  - hci
type: technical-note
chapter: 11
section: 11 - Human Computer Interface
systems:
  - AGC
  - DSKY
  - Apollo-CM
  - Apollo-LM
status: verified
order: 3
prev: "[[DSKY Physical Construction and Electroluminescent Displays]]"
next: "[[PINBALL GAME BUTTONS AND LIGHTS Internals]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-HCI-001
  - REF-HCI-002
---

# Verbs, Nouns, Programs, and Status Lamps

**Navigation:** [[Table of Contents]] | [[Chapter 11 - Human Computer Interface]] | Prev: [[DSKY Physical Construction and Electroluminescent Displays]] | Next: [[PINBALL GAME BUTTONS AND LIGHTS Internals]]
**Related:** [[DSKY Verbs Nouns and Programs Reference]] | [[Program Dispatch and Mode Transitions]] | [[Software BAILOUT and Alarm Codes]]
**Sources & Docs:** [[REF-HCI-001]] | [[REF-HCI-002]] | [PINBALL_NOUN_TABLES.agc](../../reference/source/agc/Luminary099/PINBALL_NOUN_TABLES.agc) | [EXTENDED_VERBS.agc](../../reference/source/agc/Luminary099/EXTENDED_VERBS.agc)

---

## The Grammar of Spaceflight: `Verb` (Action) + `Noun` (Data)

Every human interaction with the AGC follows a strict prefix-action syntax modeled on English imperative clauses: **Verb** specifies *what operation to perform*, and **Noun** specifies *which erasable variables or spacecraft subsystem to operate on* ([[REF-HCI-001]], [[REF-HCI-002]]).

### Core `PINBALL` Verbs (`01`–`37`)
`PINBALL_GAME_BUTTONS_AND_LIGHTS.agc` groups built-in verbs into five families:

| Range | Category | Representative Verbs in `Luminary099` |
| :--- | :--- | :--- |
| `01`–`07` | **Single-Shot Display** | `V01`–`V03` display Octal R1/R2/R3; `V04`/`V05` display Octal 2/3 components (`V05N09` = `FAILREG`); `V06` display **Decimal** (scaled engineering units!) |
| `11`–`17` | **Monitor Display (`1 Hz`)** | Same formats as `01`–`07`, automatically refreshed once per second (`MONSAVE`, e.g., `V16N68` = LM landing range/velocity/altitude) |
| `21`–`25` | **Load Data** | `V21` load R1, `V22` load R2, `V23` load R3, `V24` load R1+R2, `V25` load R1+R2+R3 |
| `30`–`37` | **Control & Special Functions** | `V30` Executive request; `V31` Waitlist request; `V32` Recycle; `V33` Proceed; `V34` Terminate; `V35` **Lamp Test**; `V36` **Fresh Start** (`SLAP1`); `V37` **Change Program (Major Mode)** |

### Extended Verbs (`40`–`99`, `EXTENDED_VERBS.agc`)
Verbs `>= 40` bypass `PINBALL`'s standard display/load loops and dispatch through `VERBFAN` to **`EXTENDED_VERBS.agc`** (executed as an Executive job at `PRIO30` unless lowered):
- `V40`–`V47`: Hardware mode tests and initialization (`V41` coarse-align IMU/RR; `V47` **`AGS` initialization** — sends LM/CSM state vectors to the DEDA/AGS format!).
- `V50`–`V59`: Crew-requested routines (`V56` terminate `P20`/`P25` tracking; `V57` toggle Landing Radar inhibit).
- `V60`–`V79`: System utilities (`V62` radar test; `V65` optical/telemetry test; `V68` CM SPS stroke test in `Comanche055`; `V70`–`V73` uplink update verbs; `V77`–`V79` DAP configurations).
- `V80`–`V99`: Navigation/diagnostic verbs (`V82` orbit parameter display `HAPO`/`HPER`; `V83` rendezvous range/range-rate `R31`; `V91` `SHOW-BANKSUM`; `V99` **Enable Engine Ignition** in `P40`/`P63`).

## How Nouns Map Erasable Addresses and Engineering Units (`PINBALL_NOUN_TABLES.agc`)

A Noun (`00`–`99`) is not just an arbitrary ID—it is an index into three packed fixed-memory tables in `PINBALL_NOUN_TABLES.agc` (`lines 31–120`):
1. **Component & Permission Code (`5` bits):** `1`, `2`, or `3` components (`R1`, `R1..R2`, `R1..R3`), plus bit 4 (`DECIMAL ONLY`) and bit 5 (`NO LOAD` read-only protection!).
2. **Scale Factor (`SF`) Routine Code:** Selects how binary words convert to human units—octal, straight fractional, `CDU` angles (`000.00–359.99°`), `ARITH DP1..4`, Landing Radar (`+0000X`), or `HH:MM:SS.SS` (`TIME2`/`TIME1`, Noun `36` / `33`).
3. **Scale Factor Constant Code:** Selects engineering multipliers (`XXX.XX NM`, `XXXXX. FT/SEC`, `XXXXX. FT`, `XXXXX. LBS`), so `R1`, `R2`, `R3` display intuitive imperial units (`ft`, `ft/s`, `NM`, `deg`) even though internal AGC math runs purely in metric SI powers of two (`meters * 2^-29`, `m/cs * 2^-7`)!

**Mixed Nouns** allow a single Noun (like `N68` in `P63`/`P64` or `N09` alarms) to pull its 3 components from *three unrelated erasable addresses* (`IDAD1TEM`, `IDAD2TEM`, `IDAD3TEM`) instead of contiguous registers.

## The Fourteen Status and Warning Annunciators

Understanding the DSKY annunciators prevents the most frequent misconceptions about Apollo alarms:

| Lamp | Color / Location | Driven By | Exact Meaning |
| :--- | :--- | :--- | :--- |
| **`COMP ACTY`** | Green (top right) | `CHAN11` bit 2 (`DUMMYJOB`/`ADVAN`) | Lit whenever any Executive job is running (`NEWJOB != -0`); flickers/dark when idle in `SELFCHK` |
| **`UPLINK ACTY`** | White | `CHAN11` bit 3 (`UPRUPT`) | Receiving S-Band uplink words (`P27` / `UPBUFF`) |
| **`NO ATT`** | White | Hardware `IMU` discrete | IMU inertial reference invalid / coarse align / gimbal cage |
| **`STBY`** | White | Hardware power switch | AGC in low-power Standby mode (oscillator/timers alive, logic powered down) |
| **`KEY REL`** | White (flashing) | `CHAN11` bit 5 (`CHARIN`) | Crew keypress interrupted a background program's `NVSUB`/`GOFLASH` display (`CADRSTOR != 0`); press `KEY REL` to return screen to software |
| **`OPR ERR`** | White (flashing) | `CHAN11` bit 7 (`CHARALRM`) | Illegal key sequence, decimal `8`/`9` entered in octal field, or invalid Verb/Noun |
| **`TEMP`** | Yellow | `CHAN11` bit 4 / IMU temp | IMU stable-member temperature out of nominal bounds |
| **`GIMBAL LOCK`** | Yellow | `IMU` hardware | Middle gimbal angle exceeds `~70°` (approaching `85°` mechanical gimbal lock) |
| **`PROG`** | Yellow | `DSPTAB +11D` `OCT 40400` | At least one alarm code logged in `FAILREG` (`V05N09` to read, `RSET` to clear) |
| **`RESTART`** | Yellow | Hardware fail-detect + `CHAN33` bit 14 | Hardware restart (`4000₈` `GOPROG`) or repeated alarm/voltage/oscillator fault |
| **`TRACKER`** | Yellow | `DSPTAB +11D` | Optics / Rendezvous Radar / Landing Radar tracker failure (`IMU`/`RADAR` monitor) |
| **`ALT` / `VEL`** | Yellow (LM only) | `DSPTAB +11D` | Landing Radar altitude (`ALT`) or velocity (`VEL`) data invalid / unlocked (`CHAN33` bits 5 & 8) |

---
**Navigation:** [[Table of Contents]] | [[Chapter 11 - Human Computer Interface]] | Prev: [[DSKY Physical Construction and Electroluminescent Displays]] | Next: [[PINBALL GAME BUTTONS AND LIGHTS Internals]]
