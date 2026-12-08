---
title: AGC Memory Map and Superbank Table
aliases:
  - AGC Memory Map
  - Superbank Table
tags:
  - apollo
  - agc
  - technical-reference
  - memory
  - superbank
type: technical-reference
chapter: null
section: 36 - Technical Reference
systems:
  - AGC
status: verified
---

# AGC Memory Map and Superbank Table

**Navigation:** [[Hardware Map of Content]] | [[AGC Instruction Set Reference]] | [[Bibliography Index]]

![[Block-II-AGC-15bit-Word-and-Memory-Banking.svg|650]]

**Figure 36.1:** Block II AGC `15-bit + odd parity` word layout and complete `12`-bit address space mapping across Unswitched Erasable, Switched Erasable (`EB`), Fixed-Switchable (`FB` + `SUPERBNK`), and Fixed-Fixed memory. *Provenance:* Original technical diagram grounded in `E-2052` and `yaAGC`, see [[REF-IMG-021]] and [[REF-DOC-001]].

## Complete `12`-Bit Physical Address Space (`0000₈`–`7777₈`)

Verified directly against `FindMemoryWord()` in [agc_engine.c](../../reference/source/virtualagc/yaAGC/agc_engine.c) (lines 707–731) and [ERASABLE_ASSIGNMENTS.agc](../../reference/source/agc/Luminary099/ERASABLE_ASSIGNMENTS.agc) ([[REF-AGC-002]], [[REF-AGC-003]]):

| Octal Range | Decimal Words | Memory Type | Bank Selection | Contents |
| :--- | :--- | :--- | :--- | :--- |
| `0000`–`0023` | `20` | Unswitched Erasable (`E0`) | Always mapped | Central registers (`A`, `L`, `Q`, `EB`, `FB`, `Z`, `BB`, `ZERO`), `RUPT` saves, editing (`CYR`, `SR`, `CYL`, `EDOP`) |
| `0024`–`0060` | `29` | Unswitched Erasable (`E0`) | Always mapped | Hardware counters (`TIME2`–`TIME6`, `CDU`s, `PIPA`s, `RHC`, `INLINK`, `RNRAD`, `GYROCMD`, `CMD`s, `OUTLINK`) |
| `0061`–`0377` | `207` | Unswitched Erasable (`E0`) | Always mapped | `ITEMP`s, `NEWJOB` (`0067₈`), `FLAGWRD0`–`15`, `MPAC`/start of [[Core Set]]s, `FIXLOC`, `OVFIND` |
| `0400`–`0777` | `256` | Unswitched Erasable (`E1`) | Always mapped | Remainder of [[Core Set]]s, downlink buffers, `FAILREG`, [[VAC Area]]s (`VAC1`–`VAC5`), `PHASE1`–`PHASE6` |
| `1000`–`1377` | `256` | Unswitched Erasable (`E2`) | Always mapped | `DSPTAB`, `PINBALL` display/verb buffers, DAP/guidance globals, `SELFERAS` (`1357`–`1377₈`) |
| `1400`–`1777` | `256` | Switched Erasable (`E0`–`E7`) | `EB` (`0003₈`, bits `11–9`) | `1` of `8` erasable banks (`256` words each; `E3` holds `WAITLIST` `LST1`/`LST2` & `PHSNAME1`–`6`; `E0`–`E2` alias unswitched) |
| `2000`–`3777` | `1,024` | Fixed-Switchable (`00`–`43₈`) | `FB` (`0004₈`, bits `15–11`) + `CH7` | `1` of `36` fixed core-rope banks (`1,024` words each; `02`/`03` also alias fixed-fixed) |
| `4000`–`5777` | `1,024` | Fixed-Fixed (`Bank 02`) | Always mapped | `4000₈` `GOPROG` restart vector, interrupt vectors (`4004`–`4050₈`), Executive/Waitlist/Alarm entry points |
| `6000`–`7777` | `1,024` | Fixed-Fixed (`Bank 03`) | Always mapped | Fixed-fixed routines, `INTERPRETER` dispatch, common subroutines |

## Interrupt Vector Table (`Fixed Bank 02`, `4000₈`–`4050₈`)

Verified in [agc_engine.c](../../reference/source/virtualagc/yaAGC/agc_engine.c) (line 2510: `04000 + 4 * i`) and `INTERRUPT_LEAD_INS.agc`:

| Address | Vector | Priority | Trigger Source |
| :--- | :--- | :--- | :--- |
| `4000₈` | `GOJAM` / `GOPROG` | Reset | Hardware reset, parity/watchdog alarm, standby exit |
| `4004₈` | `T6RUPT` | `1` (Highest) | `TIME6` (`0031₈`) `DINC` `ZOUT` zero-crossing (RCS jet shutoff) |
| `4010₈` | `T5RUPT` | `2` | `TIME5` (`0030₈`) overflow (`100 ms` Digital Autopilot) |
| `4014₈` | `T3RUPT` | `3` | `TIME3` (`0026₈`) overflow ([[Waitlist]] `10 ms` tick) |
| `4020₈` | `T4RUPT` | `4` | `TIME4` (`0027₈`) overflow (`DSPOUT` DSKY relays, IMU/radar checks) |
| `4024₈` | `KEYRUPT1` | `5` | Main DSKY keyboard press (`Channel 15`) |
| `4030₈` | `KEYRUPT2` / `MARK` | `6` | Second DSKY (`CM`) / Optics or thrust key (`Channel 16`) |
| `4034₈` | `UPRUPT` | `7` | Ground uplink telemetry word (`INLINK`) |
| `4040₈` | `DOWNRUPT` | `8` | Downlink telemetry serialization (`Channel 34`/`35`, every `20 ms`) |
| `4044₈` | `RADARUPT` | `9` | Rendezvous / Landing Radar data ready (`RNRAD`) |
| `4050₈` | `HANDRUPT` | `10` (Lowest) | Hand controller (`RHC`/`THC`) trap bits (`Channel 31`/`32`) |

## Superbank Addressing Table (`FB` + `Channel 7`)

| `FB` (`EB`/`FB`/`BB` bits `15–11`) | `CH7` (`SUPERBNK` bit `7` = `0100₈`) | Effective Fixed Bank | YUL Pseudo-Address (`CADR`) |
| :--- | :--- | :--- | :--- |
| `00₈`–`27₈` (`0`–`23`) | Ignored (`0` or `1`) | `00₈`–`27₈` (`0`–`23`) | `00000₈`–`57777₈` (Note `02`/`03` = `4000`–`7777`) |
| `30₈`–`37₈` (`24`–`31`) | `0` (`SB = 0`) | `30₈`–`37₈` (`24`–`31`) | `60000₈`–`77777₈` |
| `30₈`–`33₈` (`24`–`27`) | `1` (`SB = 1`, `0100₈`) | `40₈`–`43₈` (`32`–`35`) | `100000₈`–`107777₈` (Top `4` rope banks) |
| `34₈`–`37₈` (`28`–`31`) | `1` (`SB = 1`) | Unpopulated (`44₈`–`47₈`) | Triggers Parity Fail alarm if read |

## Related

- [[Erasable Core Memory]] | [[Core Rope Fixed Memory]] | [[Superbank]] | [[AGC Central Registers]]
