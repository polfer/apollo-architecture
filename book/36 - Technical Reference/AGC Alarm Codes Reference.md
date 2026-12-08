---
title: AGC Alarm Codes Reference
aliases:
  - AGC Alarm Codes
  - Program Alarms Table
tags:
  - apollo
  - agc
  - technical-reference
  - alarms
  - bailout
type: technical-reference
chapter: null
section: 36 - Technical Reference
systems:
  - AGC
  - DSKY
  - PGNCS
status: verified
---

# AGC Alarm Codes Reference (`Luminary099` & `Comanche055`)

**Navigation:** [[Software Map of Content]] | [[BAILOUT and Alarm Codes]] | [[Bibliography Index]]

When an AGC fault occurs, the `PROG` lamp lights and the crew inspects `FAILREG` (`+0`, `+1`, `+2`) via **`V05N09`**. Verified directly against [Luminary099 ASSEMBLY_AND_OPERATION_INFORMATION.agc](../../reference/source/agc/Luminary099/ASSEMBLY_AND_OPERATION_INFORMATION.agc) (lines 895–1022) and [Comanche055 ASSEMBLY_AND_OPERATION_INFORMATION.agc](../../reference/source/agc/Comanche055/ASSEMBLY_AND_OPERATION_INFORMATION.agc) (lines 867–960) ([[REF-AGC-001]], [[REF-AGC-002]]).

- **Non-Abortive (`ALARM`/`VARALARM`)**: Logs code and returns.
- **Restart (`*` / `BAILOUT`)**: Triggers software restart via [[Restart Protection and PHASE Tables]].
- **Abort to `P00` (`**` / `POODOO`)**: Terminates active `PHASE` groups and idles to `P00`.
- **Priority (`P` / `PRIOLARM`)**: Immediately pops up `V05N09` over current display.

## Core Executive, Waitlist, Interpreter, & System Alarms

| Octal Code | Class | Meaning | Module / Routine |
| :--- | :--- | :--- | :--- |
| `01102` | Non-abortive | AGC/CMC Self-Test Error | `SELF CHECK` |
| `01103` | `POODOO` (`**`) | Unused `CCS` branch executed (`CCSHOLE`) | `ALARM_AND_ABORT` |
| `01104` | `BAILOUT` (`*`) | Delay routine busy | `EXEC` / `SERVICE_ROUTINES` |
| `01105` | Non-abortive | Downlink too fast | `T4RUPT` |
| `01106` | Non-abortive | Uplink too fast | `T4RUPT` |
| `01107` | Non-abortive | `PHASE` table integrity failure (`PHASEn + -PHASEn != -0`) | `RESTART` |
| `01201` | `BAILOUT` (`*`) | **Executive overflow — no [[VAC Area]]s** (`FINDVAC2`) | `EXECUTIVE` (`Apollo 11` ×1) |
| `01202` | `BAILOUT` (`*`) | **Executive overflow — no [[Core Set]]s** (`NEXTCORE`) | `EXECUTIVE` (`Apollo 11` ×4) |
| `01203` | `BAILOUT` (`*`) | **[[Waitlist]] overflow — too many tasks** | `WAITLIST` |
| `01204` | `POODOO` (`**`) | `WAITLIST` / `LONGCALL` called with `<= 0` delta-time | `WAITLIST` |
| `01206` | `POODOO` (`**`) | Second job attempts to sleep in `PINBALL` | `PINBALL` |
| `01207` | `BAILOUT` (`*`) | No VAC areas for optics/AOT marks | `AOTMARK` / `SXTMARK` |
| `01210` | `POODOO` (`**`) | Two programs using IMU/device simultaneously | `IMU MODE SWITCH` |
| `01211` | `BAILOUT` (`*`) | Illegal interrupt of extended verb | `AOTMARK` / `SXTMARK` |
| `01301` | Non-abortive | `ARCSIN`/`ARCCOS` argument `> 1` | `INTERPRETER` |
| `01302` | `POODOO` (`**`) | `SQRT` called with negative argument | `INTERPRETER` |
| `01501` | `POODOO` (`**`) | Illegal `V/N` in internal `NVSUB` call | `PINBALL` |
| `01502` | `POODOO` (`**`) | Illegal flashing display | `GOPLAY` |
| `01520` | Non-abortive | `V37` request not permitted at this time | `V37` |
| `01521` | `POODOO` (`**`) | `P01` illegally selected (`Comanche055` post-[[Apollo 8]] fix) | `P01` / `P07` |

## Guidance, Radar, IMU, & DAP Alarms (`Luminary099`)

| Octal Code | Class | Meaning | Module / Routine |
| :--- | :--- | :--- | :--- |
| `00206`–`00220` | Non-abortive | IMU turn-on, coarse align, PIPA fail, gimbal lock, or no `REFSMMAT` (`00220`) | `T4RUPT` / `IMU` |
| `00401`–`00405` | Non-abortive | Desired gimbal angle yields gimbal lock (`00401`) or stars unavailable | `GIMBAL_LOCK` / `P52` |
| `00421` | Non-abortive | Kalman `W`-matrix overflow (`INTEGRV`) | `MEASUREMENT_INC` |
| `00430` | `POODOO` (`**`) | Subsurface state vector / acceleration overflow in integration | `ORBITAL_INT` |
| `00501`–`00530` | Mostly `P` | Rendezvous / Landing Radar antenna limits, auto-discrete, or data invalid | `P20` / `R21`–`R25` / `SERVICER` |
| `00600`–`00611` | Non-abortive (`00607` `**`) | Conic/Lambert targeting bounds or no solution (`TIMETHET`/`TIMERAD`) | `P32`–`P35` / `CONIC` |
| `01406` | `**` in `IGNALG`, Alarm in `P63`/`P64` | Bad return from `ROOTPSRS` (`TTF/8` root finder) | `LUNAR_LANDING_GUID` |
| `01407` | Non-abortive | `VG` increasing (`> 90°` from thrust vector) | `S40.8` |
| `01410`–`01412` | Non-abortive | Unintentional guidance overflow / `P63` `IGNALG` non-convergence | `LUNAR_LANDING` |
| `02000` | `BAILOUT` (`*`) | **DAP still in progress at next `T5RUPT`** | `DAP` |
| `02001`–`02004` | Non-abortive | Jet failures disabled translation (`02001`/`02002`) or rotation (`02003`/`02004`) | `DAP` |

## Related

- [[BAILOUT and Alarm Codes]] | [[Apollo 11 1201 and 1202 Alarms]] | [[Restart Protection and PHASE Tables]]
