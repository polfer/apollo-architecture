---
title: DSKY Verbs Nouns and Programs Reference
aliases:
  - DSKY Verbs Nouns Programs
  - Verbs and Nouns Reference
tags:
  - apollo
  - agc
  - dsky
  - technical-reference
  - pinball
type: technical-reference
chapter: null
section: 36 - Technical Reference
systems:
  - AGC
  - DSKY
  - Apollo-CM
  - Apollo-LM
status: verified
---

# DSKY Verbs, Nouns, and Programs Reference

**Navigation:** [[Hardware Map of Content]] | [[Software Map of Content]] | [[PINBALL DSKY Monitor]] | [[Bibliography Index]]

All codes below are verified directly from [Luminary099 ASSEMBLY_AND_OPERATION_INFORMATION.agc](../../reference/source/agc/Luminary099/ASSEMBLY_AND_OPERATION_INFORMATION.agc) (lines 160–682), [Luminary099 FRESH_START_AND_RESTART.agc](../../reference/source/agc/Luminary099/FRESH_START_AND_RESTART.agc) (lines 1063–1093), and [Comanche055 FRESH_START_AND_RESTART.agc](../../reference/source/agc/Comanche055/FRESH_START_AND_RESTART.agc) (lines 1256–1289) ([[REF-AGC-001]], [[REF-AGC-002]]).

## Major Verbs (`PINBALL` & `EXTENDED_VERBS`)

| Verb | Action | Category |
| :--- | :--- | :--- |
| `V01`–`V05` | Display Octal (`R1` / `R1,R2` / `R1,R2,R3`) | Regular Display |
| `V06` | Display Decimal (`R1` / `R1,R2` / `R1,R2,R3`) | Regular Display |
| `V11`–`V15` | Monitor Octal (`1 Hz` refresh) | Regular Monitor |
| `V16` | **Monitor Decimal (`1 Hz` refresh)** (e.g., `V16N68` descent) | Regular Monitor |
| `V21`–`V25` | Load Component `1`, `2`, `3`, `1+2`, or `1+2+3` | Regular Load |
| `V27` | Display Fixed Memory | Regular Special |
| `V32` | Recycle Program | Regular Control |
| `V33` | Proceed Without DSKY Inputs | Regular Control |
| `V34` | Terminate Function (`GOTOPOOH` / `P00` idle) | Regular Control |
| `V35` | **Test Lights** (illuminates all EL segments & lamps) | Regular Test |
| `V36` | Request Fresh Start (`GOPROG`) | Regular Control |
| `V37` | **Change Program (Major Mode)** (`V37E NNE`) | Regular Dispatch |
| `V40`–`V43` | Zero CDUs (`V40`), Coarse Align (`V41`), Fine Align IMU (`V42`), Load Att Error (`V43`) | Extended IMU |
| `V47` | **Initialize AGS (`R47`)** (LM `Luminary099` only) | Extended AGS |
| `V48` / `V49` | Request DAP Data Load (`R03`) / Crew Maneuver (`R62`) | Extended DAP |
| `V50` | **Please Perform** (flashing crew action request, e.g., `V50N25`) | Extended Crew |
| `V57` / `V58` | **Permit (`V57`) / Inhibit (`V58`) Landing Radar Updates** | Extended Radar |
| `V60` / `V63` | Command LR to Pos 2 (`V60`) / Sample Radar `1 Hz` (`R04`) | Extended Radar |
| `V69` | Cause Software Restart | Extended Test |
| `V70`–`V73` | Liftoff Time (`V70`), Block/Single Erasable Update (`V71`/`V72`), Clock (`V73`) | Extended Uplink |
| `V82` / `V83` | Request Orbit Params (`R30`) / Rendezvous Params (`R31`) | Extended Display |
| `V91` / `V96` / `V99` | Display Bank Sum (`V91`), Interrupt Integ -> `P00` (`V96`), Enable Engine (`V99`) | Extended Control |

## Representative Flight Nouns (`Luminary099`)

| Noun | Contents (`R1`, `R2`, `R3`) | Format / Usage |
| :--- | :--- | :--- |
| `N06` / `N07` | Option code / ECADR bit modify (`V25N07`) | Octal (`3` comps) |
| `N08` / `N09` | **Alarm Data (`ALMCADR`) / Alarm Codes (`FAILREG`)** (`V05N09`) | Octal (`3` comps) |
| `N18` / `N20` / `N22` | FDAI angles / `ICDU` gimbal angles / Desired `THETAD` | `xxx.xx°` (`3` comps) |
| `N25` | Checklist action code (`V50N25`: e.g., `00203` switch to GNC Auto) | Decimal (`3` comps) |
| `N36` | AGC Mission Clock (`TIME2`/`TIME1`: `HRS`, `MIN`, `SEC`) | Decimal `HMS` |
| `N40` | `TTOGO`, `VGDISP`, `DVTOTAL` (Burn monitoring) | `xxBxx`, `xxxx.x ft/s` |
| `N46` | DAP vehicle/jet configuration (`DAPDATR1`) | Octal (`1` comp) |
| `N47` | LM weight, CSM weight (`LEMMASS`, `CSMMASS`) | `xxxxx. lb` |
| `N63` | `ABVEL`, `HDOTDISP` (altitude rate), `HCALC1` (computed alt) | Landing |
| `N64` | **LPD time/angle (`FUNNYDSP`), `HDOTDISP`, `HCALC`** (`P64` approach) | Landing |
| `N68` | **Slant range (`nmi`), `TTF` (`min/sec`), `LR Alt - Computed Alt` (`ft`)** | Apollo 11 `P63` (`V16N68`) |

## Major Mode Programs (`V37` Dispatchable)

- **Shared / Common (`Comanche055` & `Luminary099`)**: `P00` (Idling `POOH`), `P06` (AGC Power Down / Standby), `P20` (Rendezvous Navigation), `P21` (Ground Track), `P22` (Landmark / Surface Radar Track), `P30` (External $\Delta V$), `P31` (Lambert Aimpoint), `P32`/`P72` (`CSI`), `P33`/`P73` (`CDH`), `P34`/`P74` (`TPI`), `P35`/`P75` (Midcourse), `P38`/`P39` (Stable Orbit), `P51`/`P52` (IMU Orientation/Realign), `P76` (Target $\Delta V$).
- **`Luminary099` (`LM`) Specific**: `P12` (Lunar Ascent), `P25` (Preferred Tracking), `P40` (`DPS`), `P41` (`RCS`), `P42` (`APS`), `P47` (Thrust Monitor), `P57` (Lunar Surface Alignment), `P63` (Braking), `P64` (Approach/LPD), `P65` (Auto Terminal), `P66` (Semiautomatic `ROD`), `P68` (Lunar Surface Confirmation), `P70` (`DPS` Abort), `P71` (`APS` Abort), `P78`/`P79`.
- **`Comanche055` (`CM`) Specific**: `P11` (Earth Orbit Insertion), `P17` (`TPI` Search), `P23` (Cislunar Optical Nav), `P37` (`TEI` Return-to-Earth), `P40`/`P41`/`P47` (`SPS`/`RCS`), `P53`/`P54` (Backup/Lunar Orbit Align), `P61`–`P67` (Entry Preparation, CM/SM Sep, Entry Guidance), `P77`.

## Related

- [[PINBALL DSKY Monitor]] | [[DSKY Hardware]] | [[Apollo 11 Powered Descent]]
