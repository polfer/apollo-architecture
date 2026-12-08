---
title: AGC IO Channels Reference
aliases:
  - AGC IO Channels
  - Input Output Channels
tags:
  - apollo
  - agc
  - technical-reference
  - io-channels
type: technical-reference
chapter: null
section: 36 - Technical Reference
systems:
  - AGC
  - DSKY
  - IMU
  - PGNCS
status: verified
---

# AGC I/O Channels Reference

**Navigation:** [[Hardware Map of Content]] | [[AGC Instruction Set Reference]] | [[Bibliography Index]]

The Block II AGC communicates with spacecraft subsystems, displays, and internal watchdogs over a `9`-bit I/O channel space (`000₈`–`777₈`), accessed strictly via extended instructions (`READ`, `WRITE`, `RAND`, `WAND`, `ROR`, `WOR`, `RXOR`). Verified directly against [INPUT_OUTPUT_CHANNEL_BIT_DESCRIPTIONS.agc](../../reference/source/agc/Luminary099/INPUT_OUTPUT_CHANNEL_BIT_DESCRIPTIONS.agc) and [agc_engine.h](../../reference/source/virtualagc/yaAGC/agc_engine.h) ([[REF-AGC-002]], [[REF-AGC-003]]).

## Summary of Active Hardware Channels (`Luminary099` / `Comanche055`)

| Octal Ch | Symbol | Dir | Key Bit Assignments & Hardware Function |
| :--- | :--- | :--- | :--- |
| `001` | `LCHAN` (`L`) | R/W | Aliased directly to CPU register `L` (`0001₈`) |
| `002` | `QCHAN` (`Q`) | R/W | Aliased directly to CPU register `Q` (`0002₈`) |
| `003` | `HISCALAR` | R | Upper `14` bits of `33`-stage master scaler (`LSB = 5.12 s`) |
| `004` | `LOSCALAR` | R | Lower `14` bits of master scaler (`LSB = 1/3200 s = 0.3125 ms`) |
| `005` | `CHAN5` (`PYJETS`) | W | Pitch/Yaw RCS thruster valve commands (`bits 1–8`; LM `+`/`-` U,V,P jets) |
| `006` | `CHAN6` (`ROLLJETS`) | W | Roll RCS thruster valve commands (`bits 1–8`) |
| `007` | `SUPERBNK` | W | [[Superbank]] extension bits (`bits 5–7`; bit `7` = `0100₈` selects banks `40₈`–`43₈`); **not** cleared by `GOJAM` |
| `010` | `OUT0` | W | [[DSKY Hardware]] latching relays: bits `15–12` = relay row (`1–14₈`), bit `11` = sign/blank, bits `10–1` = two `5`-bit digits |
| `011` | `DSALMOUT` | W | DSKY lamps & engine discretes: bit `1` ISS warn, `2` `COMP ACTY`, `3` `UPLINK ACTY`, `4` `TEMP`, `5` `KEY REL`, `6` `V/N FLASH`, `7` `OPR ERR`, `10` Caution Reset (`RESTART` off), `13` `ENGINE ON`, `14` `ENGINE OFF` |
| `012` | `CHAN12` | W | Navigation/propulsion: `1` Zero RR CDU, `2` Enable RR err ctr, `4` Coarse Align IMU, `5` Zero IMU CDU, `6` Enable IMU err ctr, `8` Display Inertial Data, `9–12` DPS Pitch/Roll Trim (`-P/+P/-R/+R`), `13` LR Pos 2, `14` RR Auto Track, `15` ISS Turn-On Delay Complete |
| `013` | `CHAN13` | W | Radar/traps/timers: `1–3` Radar A/B/C mux, `4` Radar Activity, `6` Block Uplink, `7` Downlink Word Order, `8–9` RHC Read Enable/Start, `10` Test Lamps, `11` Enable Standby, `12–14` Reset Handrupt Traps `31A/31B/32`, `15` Enable `T6RUPT` |
| `014` | `CHAN14` | W | Pulse/drive enables: `2` Alt/AltRate sel, `3` Alt meter, `4` DPS Thrust Drive, `6` Gyro Enable, `7–8` Gyro Select, `9` Gyro `-` sign, `10` Gyro Activity, `11–15` Drive `CDU S/T/Z/Y/X` |
| `015` | `MNKEYIN` | R | Main DSKY 5-bit keyboard code (`bits 1–5`; raises `KEYRUPT1`) |
| `016` | `NAVKEYIN` | R | Nav panel / LM thrust switches: `3–5` Optics/AOT Mark X/Y/Reject, `6–7` LM `DESCENT+` / `DESCENT-` (`P66` ROD) |
| `030` | `CHAN30` | R | **Inverted (`0` = active)** discrete inputs: `1` Descent Abort, `3` Engine Armed, `4` Ascent Abort, `5` Auto Throttle, `7` RR CDU Fail, `9` IMU Operate, `10` PGNCS (not AGS) Control, `11` IMU Cage, `12` IMU CDU Fail, `13` IMU Fail, `14` ISS Turn-On Req, `15` Stable Member Temp OK |
| `031` | `CHAN31` | R | **Inverted (`0` = active)** hand controllers: `1–6` RHC ±Pitch/±Yaw/±Roll (also LPD redesignation), `7–12` THC ±X/±Y/±Z, `13` Att Hold, `14` Auto Stab, `15` RHC Out of Detent |
| `032` | `CHAN32` | R | **Inverted (`0` = active)** thruster inhibits & `PRO`: `1–8` Crew RCS jet pair disables, `9–10` DPS gimbal disable/fail, `14` DSKY `PRO` key (`020000₈`) |
| `033` | `CHAN33` | R/W | **Inverted (`0` = active)** radar & alarm latches (`bits 15–11` reset by `WRITE`): `2` RR Auto-Power, `3` RR Low Scale, `4` RR Data Good, `5` LR Range Good, `6` LR Pos 1, `7` LR Pos 2, `8` LR Vel Good, `9` LR Low Scale, `10` Block Uplink, `11` Uplink Too Fast, `12` Downlink Too Fast, `13` PIPA Fail, `14` Warning Repeated Alarms, `15` Oscillator Stopped |
| `034` | `DNTM1` | W | Downlink telemetry word `1` (`20 ms` serial frame triggers `DOWNRUPT`) |
| `035` | `DNTM2` | W | Downlink telemetry word `2` |
| `077` | `CHAN77` | R/W | Hardware Restart Monitor Alarm latches (`bit 1` Parity Fail, `3` TC Trap, `4` Rupt Lock, `5` Night Watchman; cleared by `WRITE`) |

> [!NOTE]
> Input channels `030₈`–`033₈` are **active-low** (`0` = asserted) due to fail-safe transistor switch sensing in spacecraft wiring (`INPUT_OUTPUT_CHANNEL_BIT_DESCRIPTIONS.agc` line 143) ([[REF-AGC-002]]).

## Related

- [[AGC Instruction - READ]] | [[AGC Instruction - WRITE]] | [[AGC Instruction - WAND]] | [[AGC Instruction - ROR]] | [[DSKY Hardware]]
