---
title: Luminary099 Source Index
aliases:
  - Luminary099 Index
  - Apollo 11 Lunar Module — Luminary 1A
tags:
  - apollo
  - agc
  - source-index
  - luminary099
type: source-index
chapter: null
section: 40 - Original Source Code
systems:
  - AGC
  - PGNCS
  - Apollo-LM
status: verified
---

# Luminary099 Source Index (Apollo 11 Lunar Module — Luminary 1A)

**Navigation:** [[Original Source Code Index]] | [[Listing - Luminary099 MAIN]] | [[Source Provenance Summary]] | [[Transcription Notes and Discrepancies]]
**References:** [[REF-AGC-002]] | [[REF-LUM-001]] | [[REF-SRC-001]]

This complete searchable index catalogs all **89** `.agc` modules (plus `MAIN.agc` and build/rope metadata) in the verified `virtualagc-Luminary099` edition (99 files, 65,531 lines across `.agc` modules, 1,634,696 bytes) alongside the corresponding `chrislgarry/Apollo-11` mirror (91 files, [README.md](../../../../reference/source/agc/Luminary099/README.md)).

> [!IMPORTANT]
> For `yaYUL` cross-assembly and bit-exact `.binsource` verification, use `reference/source/agc/virtualagc-Luminary099/`. The `chrislgarry/Apollo-11` snapshot is preserved in `reference/source/agc/Luminary099/` for provenance comparison (see [[Transcription Notes and Discrepancies]]).

## 1. Master Build Entry & Metadata Files

| File | Archive Edition | Lines | Size (Bytes) | Role |
| :--- | :--- | ---: | ---: | :--- |
| [MAIN.agc](../../../../reference/source/agc/virtualagc-Luminary099/MAIN.agc) | `virtualagc-Luminary099` | 170 | 8,904 | Master `$INCLUDE` build manifest (assembles cleanly with `yaYUL`) |
| [MAIN.agc](../../../../reference/source/agc/Luminary099/MAIN.agc) | `chrislgarry/Luminary099` | 91 | 3,815 | Historical 2016 mirror manifest |
| [AP11ROPE.binsource](../../../../reference/source/agc/virtualagc-Luminary099/AP11ROPE.binsource) | `virtualagc-Luminary099` | 6,133 | 265,022 | Core-rope octal verification dump (`AP11ROPE`) |
| [Apollo32.png](../../../../reference/source/agc/virtualagc-Luminary099/Apollo32.png) | `virtualagc-Luminary099` | — | 2,613 | Virtual AGC icon asset |
| [CMakeLists.txt](../../../../reference/source/agc/virtualagc-Luminary099/CMakeLists.txt) | `virtualagc-Luminary099` | 3 | 71 | Virtual AGC CMake build descriptor |
| [Default.style](../../../../reference/source/agc/virtualagc-Luminary099/Default.style) | `virtualagc-Luminary099` | 10 | 432 | Virtual AGC documentation formatting style |
| [Luminary099.binsource](../../../../reference/source/agc/virtualagc-Luminary099/Luminary099.binsource) | `virtualagc-Luminary099` | 6,150 | 232,076 | Core-rope octal verification dump (`Luminary099`) |
| [Main.annotation](../../../../reference/source/agc/virtualagc-Luminary099/Main.annotation) | `virtualagc-Luminary099` | 26 | 1,291 | Virtual AGC annotation metadata |
| [Makefile](../../../../reference/source/agc/virtualagc-Luminary099/Makefile) | `virtualagc-Luminary099` | 24 | 877 | Virtual AGC `yaYUL` build Makefile |

## 2. Complete `.agc` Module Inventory (89 Modules in Assembly Order)

| Log Section | `virtualagc-Luminary099` File | `chrislgarry` Mirror File | Listing Pages | Lines | Bytes | `COUNT*` Tags | Memory Banks / `SETLOC` |
| :--- | :--- | :--- | :--- | ---: | ---: | :--- | :--- |
| `HEADER` | [ASSEMBLY_AND_OPERATION_INFORMATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/ASSEMBLY_AND_OPERATION_INFORMATION.agc) | [ASSEMBLY_AND_OPERATION_INFORMATION.agc](../../../../reference/source/agc/Luminary099/ASSEMBLY_AND_OPERATION_INFORMATION.agc) | pp. 1-27 | 1,078 | 32,395 | — | — |
| `HEADER` | [TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc](../../../../reference/source/agc/virtualagc-Luminary099/TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc) | [TAGS_FOR_RELATIVE_SETLOC.agc](../../../../reference/source/agc/Luminary099/TAGS_FOR_RELATIVE_SETLOC.agc) | pp. 28-37 | 348 | 5,802 | — | `BLOCK 02`, `BLOCK 03`, `BANK 00` |
| `HEADER` | [CONTROLLED_CONSTANTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONTROLLED_CONSTANTS.agc) | [CONTROLLED_CONSTANTS.agc](../../../../reference/source/agc/Luminary099/CONTROLLED_CONSTANTS.agc) | pp. 38-53 | 562 | 15,220 | `$$/P40`, `$$/P70`, `$$/ASENT`, `$$/SERV` | `SETLOC P40S`, `SETLOC P40S1`, `SETLOC ASENT1` |
| `HEADER` | [INPUT_OUTPUT_CHANNEL_BIT_DESCRIPTIONS.agc](../../../../reference/source/agc/virtualagc-Luminary099/INPUT_OUTPUT_CHANNEL_BIT_DESCRIPTIONS.agc) | [INPUT_OUTPUT_CHANNEL_BIT_DESCRIPTIONS.agc](../../../../reference/source/agc/Luminary099/INPUT_OUTPUT_CHANNEL_BIT_DESCRIPTIONS.agc) | pp. 54-60 | 229 | 9,540 | — | — |
| `HEADER` | [FLAGWORD_ASSIGNMENTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/FLAGWORD_ASSIGNMENTS.agc) | [FLAGWORD_ASSIGNMENTS.agc](../../../../reference/source/agc/Luminary099/FLAGWORD_ASSIGNMENTS.agc) | pp. 61-88 | 1,260 | 36,522 | — | — |
| `HEADER` | [ERASABLE_ASSIGNMENTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/ERASABLE_ASSIGNMENTS.agc) | [ERASABLE_ASSIGNMENTS.agc](../../../../reference/source/agc/Luminary099/ERASABLE_ASSIGNMENTS.agc) | pp. 90-152 | 2,652 | 78,861 | — | `SETLOC 61`, `SETLOC 67`, `SETLOC 1400` |
| `HEADER` | [INTERRUPT_LEAD_INS.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERRUPT_LEAD_INS.agc) | [INTERRUPT_LEAD_INS.agc](../../../../reference/source/agc/Luminary099/INTERRUPT_LEAD_INS.agc) | pp. 153-154 | 120 | 2,532 | `$$/RUPTS` | `SETLOC 4000` |
| `HEADER` | [T4RUPT_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/T4RUPT_PROGRAM.agc) | [T4RUPT_PROGRAM.agc](../../../../reference/source/agc/Luminary099/T4RUPT_PROGRAM.agc) | pp. 155-189 | 1,364 | 38,034 | `$$/T4RPT` | `BANK 12`, `SETLOC T4RUP`, `BLOCK 02` |
| `HEADER` | [RCS_FAILURE_MONITOR.agc](../../../../reference/source/agc/virtualagc-Luminary099/RCS_FAILURE_MONITOR.agc) | [RCS_FAILURE_MONITOR.agc](../../../../reference/source/agc/Luminary099/RCS_FAILURE_MONITOR.agc) | pp. 190-192 | 178 | 6,160 | `$$/T4RCS` | `BANK 23`, `SETLOC RCSMONT` |
| `HEADER` | [DOWNLINK_LISTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWNLINK_LISTS.agc) | [DOWNLINK_LISTS.agc](../../../../reference/source/agc/Luminary099/DOWNLINK_LISTS.agc) | pp. 193-205 | 441 | 15,111 | `$$/DLIST` | `BANK 22`, `SETLOC DOWNTELM` |
| `HEADER` | [AGS_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGS_INITIALIZATION.agc) | [AGS_INITIALIZATION.agc](../../../../reference/source/agc/Luminary099/AGS_INITIALIZATION.agc) | pp. 206-210 | 234 | 6,419 | `$$/R47` | `BANK 40`, `SETLOC R47` |
| `HEADER` | [FRESH_START_AND_RESTART.agc](../../../../reference/source/agc/virtualagc-Luminary099/FRESH_START_AND_RESTART.agc) | [FRESH_START_AND_RESTART.agc](../../../../reference/source/agc/Luminary099/FRESH_START_AND_RESTART.agc) | pp. 211-237 | 1,251 | 28,616 | `$$/START`, `$$/P00`, `$$/INTIN` | `BANK 10`, `SETLOC FRANDRES`, `BLOCK 03` |
| `HEADER` | [RESTART_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTART_TABLES.agc) | [RESTART_TABLES.agc](../../../../reference/source/agc/Luminary099/RESTART_TABLES.agc) | pp. 238-243 | 303 | 7,630 | `$$/RSTAB` | `BANK 01`, `SETLOC RESTART` |
| `HEADER` | [AOTMARK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOTMARK.agc) | [AOTMARK.agc](../../../../reference/source/agc/Luminary099/AOTMARK.agc) | pp. 244-261 | 704 | 17,714 | `$$/MARK`, `$$/R59` | `BANK 12`, `SETLOC AOTMARK1`, `BANK 05` |
| `HEADER` | [EXTENDED_VERBS.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXTENDED_VERBS.agc) | [EXTENDED_VERBS.agc](../../../../reference/source/agc/Luminary099/EXTENDED_VERBS.agc) | pp. 262-300 | 1,687 | 38,168 | `$$/EXTVB`, `$$/R33`, `$$/R0477`, `$$/R03` | `BANK 7`, `SETLOC EXTVERBS`, `BANK 23` |
| `HEADER` | [PINBALL_NOUN_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_NOUN_TABLES.agc) | [PINBALL_NOUN_TABLES.agc](../../../../reference/source/agc/Luminary099/PINBALL_NOUN_TABLES.agc) | pp. 301-319 | 916 | 28,690 | `$$/NOUNS` | `BANK 6`, `SETLOC PINBALL3` |
| `HEADER` | [LEM_GEOMETRY.agc](../../../../reference/source/agc/virtualagc-Luminary099/LEM_GEOMETRY.agc) | [LEM_GEOMETRY.agc](../../../../reference/source/agc/Luminary099/LEM_GEOMETRY.agc) | pp. 320-325 | 214 | 5,365 | `$$/GEOM` | `BANK 23`, `SETLOC LEMGEOM`, `SETLOC INFLIGHT` |
| `HEADER` | [IMU_COMPENSATION_PACKAGE.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_COMPENSATION_PACKAGE.agc) | [IMU_COMPENSATION_PACKAGE.agc](../../../../reference/source/agc/Luminary099/IMU_COMPENSATION_PACKAGE.agc) | pp. 326-337 | 422 | 10,642 | `$$/ICOMP` | `BANK 7`, `SETLOC IMUCOMP` |
| `HEADER` | [R63.agc](../../../../reference/source/agc/virtualagc-Luminary099/R63.agc) | [R63.agc](../../../../reference/source/agc/Luminary099/R63.agc) | pp. 338-341 | 161 | 5,227 | `$$/R63` | `BANK 32`, `SETLOC BAWLANGS` |
| `HEADER` | [ATTITUDE_MANEUVER_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ATTITUDE_MANEUVER_ROUTINE.agc) | [ATTITUDE_MANEUVER_ROUTINE.agc](../../../../reference/source/agc/Luminary099/ATTITUDE_MANEUVER_ROUTINE.agc) | pp. 342-363 | 1,033 | 27,642 | `$$/KALC` | `BANK 15`, `SETLOC KALCMON1`, `BANK 13` |
| `HEADER` | [GIMBAL_LOCK_AVOIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/GIMBAL_LOCK_AVOIDANCE.agc) | [GIMBAL_LOCK_AVOIDANCE.agc](../../../../reference/source/agc/Luminary099/GIMBAL_LOCK_AVOIDANCE.agc) | p.  364 | 80 | 2,539 | — | `BANK 15`, `SETLOC KALCMON1` |
| `HEADER` | [KALCMANU_STEERING.agc](../../../../reference/source/agc/virtualagc-Luminary099/KALCMANU_STEERING.agc) | [KALCMANU_STEERING.agc](../../../../reference/source/agc/Luminary099/KALCMANU_STEERING.agc) | pp. 365-369 | 231 | 5,193 | — | `SETLOC KALCMON1` |
| `HEADER` | [SYSTEM_TEST_STANDARD_LEAD_INS.agc](../../../../reference/source/agc/virtualagc-Luminary099/SYSTEM_TEST_STANDARD_LEAD_INS.agc) | [SYSTEM_TEST_STANDARD_LEAD_INS.agc](../../../../reference/source/agc/Luminary099/SYSTEM_TEST_STANDARD_LEAD_INS.agc) | pp. 370-372 | 132 | 3,902 | `$$/P07` | `BANK 33`, `SETLOC E/PROG` |
| `HEADER` | [IMU_PERFORMANCE_TESTS_2.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_2.agc) | [IMU_PERFORMANCE_TEST_2.agc](../../../../reference/source/agc/Luminary099/IMU_PERFORMANCE_TEST_2.agc) | pp. 373-381 | 425 | 7,195 | `$$/P07` | `BANK 33`, `SETLOC IMU2`, `BLOCK 2` |
| `HEADER` | [IMU_PERFORMANCE_TESTS_4.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_4.agc) | [IMU_PERFORMANCE_TESTS_4.agc](../../../../reference/source/agc/Luminary099/IMU_PERFORMANCE_TESTS_4.agc) | pp. 382-389 | 366 | 6,514 | `$$/P07` | `BANK 33`, `SETLOC IMU4` |
| `HEADER` | [PINBALL_GAME__BUTTONS_AND_LIGHTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_GAME__BUTTONS_AND_LIGHTS.agc) | [PINBALL_GAME_BUTTONS_AND_LIGHTS.agc](../../../../reference/source/agc/Luminary099/PINBALL_GAME_BUTTONS_AND_LIGHTS.agc) | pp. 390-471 | 3,812 | 103,132 | `$$/PIN` | `BANK 40`, `SETLOC PINBALL1`, `BANK 41` |
| `HEADER` | [R60,R62.agc](../../../../reference/source/agc/virtualagc-Luminary099/R60,R62.agc) | [R60_62.agc](../../../../reference/source/agc/Luminary099/R60_62.agc) | pp. 472-485 | 593 | 15,636 | `$$/R06`, `$$/BALL`, `$$/VECPT`, `$$/R62` | `BANK 34`, `SETLOC MANUVER`, `SETLOC BAWLANGS` |
| `HEADER` | [S-BAND_ANTENNA_FOR_LM.agc](../../../../reference/source/agc/virtualagc-Luminary099/S-BAND_ANTENNA_FOR_LM.agc) | [S-BAND_ANTENNA_FOR_LM.agc](../../../../reference/source/agc/Luminary099/S-BAND_ANTENNA_FOR_LM.agc) | pp. 486-489 | 202 | 4,809 | `$$/R05` | `BANK 41`, `SETLOC SBAND` |
| `HEADER` | [RADAR_LEADIN_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RADAR_LEADIN_ROUTINES.agc) | [RADAR_LEADIN_ROUTINES.agc](../../../../reference/source/agc/Luminary099/RADAR_LEADIN_ROUTINES.agc) | pp. 490-491 | 106 | 2,739 | `$$/RLEAD` | `BANK 25`, `SETLOC RRLEADIN` |
| `HEADER` | [P20-P25.agc](../../../../reference/source/agc/virtualagc-Luminary099/P20-P25.agc) | [P20-P25.agc](../../../../reference/source/agc/Luminary099/P20-P25.agc) | pp. 492-613 | 5,192 | 123,039 | `$$/P20`, `$$/P22`, `$$/P25`, `$$/R22` | `BANK 33`, `SETLOC P20S`, `BANK 32` |
| `HEADER` | [P30,P37.agc](../../../../reference/source/agc/virtualagc-Luminary099/P30,P37.agc) | *(not present)* | pp. 614-617 | 198 | 5,219 | `$$/P30`, `$$/S30S` | `BANK 32`, `SETLOC P30S`, `SETLOC P30S1` |
| `HEADER` | [P32-P35,_P72-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P32-P35,_P72-P75.agc) | [P32-P35_P72-P75.agc](../../../../reference/source/agc/Luminary099/P32-P35_P72-P75.agc) | pp. 618-650 | 1,404 | 26,007 | `$$/P3272`, `$$/P3373`, `$$/CSI`, `$$/P3575` | `BANK 35`, `SETLOC CSI/CDH`, `BANK 34` |
| `HEADER` | [LAMBERT_AIMPOINT_GUIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/LAMBERT_AIMPOINT_GUIDANCE.agc) | *(not present)* | pp. 651-653 | 170 | 4,392 | `$$/P31` | `SETLOC GLM` |
| `HEADER` | [GROUND_TRACKING_DETERMINATION_PROGRAM_-_P21.agc](../../../../reference/source/agc/virtualagc-Luminary099/GROUND_TRACKING_DETERMINATION_PROGRAM_-_P21.agc) | [GROUND_TRACKING_DETERMINATION_PROGRAM.agc](../../../../reference/source/agc/Luminary099/GROUND_TRACKING_DETERMINATION_PROGRAM.agc) | pp. 654-657 | 211 | 5,128 | `$$/P21` | `BANK 33`, `SETLOC P20S` |
| `HEADER` | [P34-P35,_P74-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P34-P35,_P74-P75.agc) | [P34-35_P74-75.agc](../../../../reference/source/agc/Luminary099/P34-35_P74-75.agc) | pp. 658-702 | 1,781 | 35,270 | `$$/P3474`, `$$/P3575`, `$$/INITV`, `$$/MIDG` | `SETLOC CSI/CDH`, `SETLOC INTVEL`, `SETLOC MIDDGIM` |
| `HEADER` | [R31.agc](../../../../reference/source/agc/virtualagc-Luminary099/R31.agc) | [R31.agc](../../../../reference/source/agc/Luminary099/R31.agc) | pp. 703-708 | 272 | 5,263 | `$$/R31` | `BANK 40`, `SETLOC R31LOC`, `BANK 37` |
| `HEADER` | [P76.agc](../../../../reference/source/agc/virtualagc-Luminary099/P76.agc) | [P76.agc](../../../../reference/source/agc/Luminary099/P76.agc) | pp. 709-711 | 168 | 4,589 | `$$/P76` | `BANK 30`, `SETLOC P76LOC` |
| `HEADER` | [R30.agc](../../../../reference/source/agc/virtualagc-Luminary099/R30.agc) | [R30.agc](../../../../reference/source/agc/Luminary099/R30.agc) | pp. 712-722 | 475 | 15,115 | `$$/R30`, `$$/SR30S` | `BANK 31`, `SETLOC R30LOC` |
| `HEADER` | [STABLE_ORBIT_-_P38-P39.agc](../../../../reference/source/agc/virtualagc-Luminary099/STABLE_ORBIT_-_P38-P39.agc) | [STABLE_ORBIT.agc](../../../../reference/source/agc/Luminary099/STABLE_ORBIT.agc) | pp. 723-730 | 454 | 9,925 | `$$/P3879` | `BANK 04`, `SETLOC STBLEORB` |
| `HEADER` | [BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc) | [BURN_BABY_BURN--MASTER_IGNITION_ROUTINE.agc](../../../../reference/source/agc/Luminary099/BURN_BABY_BURN--MASTER_IGNITION_ROUTINE.agc) | pp. 731-751 | 1,066 | 22,819 | `$$/P40`, `$$/KILL` | `BANK 36`, `SETLOC P40S`, `BANK 31` |
| `HEADER` | [P40-P47.agc](../../../../reference/source/agc/virtualagc-Luminary099/P40-P47.agc) | [P40-P47.agc](../../../../reference/source/agc/Luminary099/P40-P47.agc) | pp. 752-784 | 1,482 | 31,676 | `$$/P40`, `$$/P41`, `$$/P42`, `$$/P47` | `BANK 36`, `SETLOC P40S`, `BANK 14` |
| `HEADER` | [THE_LUNAR_LANDING.agc](../../../../reference/source/agc/virtualagc-Luminary099/THE_LUNAR_LANDING.agc) | [THE_LUNAR_LANDING.agc](../../../../reference/source/agc/Luminary099/THE_LUNAR_LANDING.agc) | pp. 785-792 | 341 | 7,765 | `$$/P63`, `$$/P6567` | `BANK 32`, `SETLOC F2DPS*32`, `BANK 31` |
| `HEADER` | [THROTTLE_CONTROL_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/THROTTLE_CONTROL_ROUTINES.agc) | [THROTTLE_CONTROL_ROUTINES.agc](../../../../reference/source/agc/Luminary099/THROTTLE_CONTROL_ROUTINES.agc) | pp. 793-797 | 230 | 6,296 | `$$/THROT` | `BANK 31`, `SETLOC FTHROT` |
| `HEADER` | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc) | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../../../reference/source/agc/Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc) | pp. 798-828 | 1,484 | 34,369 | `$$/F2DPS`, `$$/R13` | `SETLOC P66LOC`, `BANK 11`, `SETLOC F2DPS*11` |
| `HEADER` | [P70-P71.agc](../../../../reference/source/agc/virtualagc-Luminary099/P70-P71.agc) | [P70-P71.agc](../../../../reference/source/agc/Luminary099/P70-P71.agc) | pp. 829-837 | 439 | 8,189 | `$$/R11`, `$$/P70` | `BANK 21`, `SETLOC R11`, `BANK 05` |
| `HEADER` | [P12.agc](../../../../reference/source/agc/virtualagc-Luminary099/P12.agc) | [P12.agc](../../../../reference/source/agc/Luminary099/P12.agc) | pp. 838-842 | 252 | 4,785 | `$$/P12` | `BANK 24`, `SETLOC P12`, `SETLOC P12A` |
| `HEADER` | [ASCENT_GUIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ASCENT_GUIDANCE.agc) | [ASCENT_GUIDANCE.agc](../../../../reference/source/agc/Luminary099/ASCENT_GUIDANCE.agc) | pp. 843-856 | 657 | 11,637 | `$$/ASENT` | `BANK 34`, `SETLOC ASCFILT`, `BANK 30` |
| `HEADER` | [SERVICER.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICER.agc) | [SERVICER.agc](../../../../reference/source/agc/Luminary099/SERVICER.agc) | pp. 857-897 | 1,726 | 35,517 | `$$/SERV` | `BANK 37`, `SETLOC SERV1`, `BANK 33` |
| `HEADER` | [LANDING_ANALOG_DISPLAYS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LANDING_ANALOG_DISPLAYS.agc) | [LANDING_ANALOG_DISPLAYS.agc](../../../../reference/source/agc/Luminary099/LANDING_ANALOG_DISPLAYS.agc) | pp. 898-907 | 539 | 11,906 | `$$/R10` | `BANK 21`, `SETLOC R10` |
| `HEADER` | [FINDCDUW_-_GUIDAP_INTERFACE.agc](../../../../reference/source/agc/virtualagc-Luminary099/FINDCDUW_-_GUIDAP_INTERFACE.agc) | [FINDCDUW--GUIDAP_INTERFACE.agc](../../../../reference/source/agc/Luminary099/FINDCDUW--GUIDAP_INTERFACE.agc) | pp. 908-925 | 747 | 18,759 | `$$/FCDUW` | `BANK 30`, `SETLOC FCDUW` |
| `HEADER` | [P51-P53.agc](../../../../reference/source/agc/virtualagc-Luminary099/P51-P53.agc) | [P51-P53.agc](../../../../reference/source/agc/Luminary099/P51-P53.agc) | pp. 926-983 | 2,349 | 44,016 | `$$/P52`, `$$/LOSAM`, `$$/R56`, `$$/R51` | `BANK 33`, `SETLOC P50S`, `SETLOC P50S1` |
| `HEADER` | [LUNAR_AND_SOLAR_EPHEMERIDES_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_AND_SOLAR_EPHEMERIDES_SUBROUTINES.agc) | [LUNAR_AND_SOLAR_EPHEMERIDES_SUBROUTINES.agc](../../../../reference/source/agc/Luminary099/LUNAR_AND_SOLAR_EPHEMERIDES_SUBROUTINES.agc) | pp. 984-987 | 201 | 6,480 | `$$/EPHEM` | `BANK 04`, `SETLOC EPHEM`, `SETLOC EPHEM1` |
| `HEADER` | [DOWN-TELEMETRY_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWN-TELEMETRY_PROGRAM.agc) | [DOWN_TELEMETRY_PROGRAM.agc](../../../../reference/source/agc/Luminary099/DOWN_TELEMETRY_PROGRAM.agc) | pp. 988-997 | 466 | 18,277 | `$$/DPROG` | `BANK 22`, `SETLOC DOWNTELM` |
| `HEADER` | [INTER-BANK_COMMUNICATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTER-BANK_COMMUNICATION.agc) | [INTER-BANK_COMMUNICATION.agc](../../../../reference/source/agc/Luminary099/INTER-BANK_COMMUNICATION.agc) | pp. 998-1001 | 182 | 6,089 | `$$/BANK` | `BLOCK 02` |
| `HEADER` | [INTERPRETER.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETER.agc) | [INTERPRETER.agc](../../../../reference/source/agc/Luminary099/INTERPRETER.agc) | pp. 1002-1094 | 3,088 | 79,475 | `$$/INTER` | `BLOCK 03`, `BANK 0`, `BLOCK 3` |
| `HEADER` | [FIXED-FIXED_CONSTANT_POOL.agc](../../../../reference/source/agc/virtualagc-Luminary099/FIXED-FIXED_CONSTANT_POOL.agc) | [FIXED_FIXED_CONSTANT_POOL.agc](../../../../reference/source/agc/Luminary099/FIXED_FIXED_CONSTANT_POOL.agc) | pp. 1095-1099 | 268 | 6,759 | `$$/FCONS` | `BLOCK 02`, `BLOCK 03` |
| `HEADER` | [INTERPRETIVE_CONSTANTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETIVE_CONSTANTS.agc) | [INTERPRETIVE_CONSTANT.agc](../../../../reference/source/agc/Luminary099/INTERPRETIVE_CONSTANT.agc) | pp. 1100-1101 | 85 | 2,065 | `$$/ICONS` | `SETLOC INTPRET1`, `SETLOC INTPRET2` |
| `HEADER` | [SINGLE_PRECISION_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/SINGLE_PRECISION_SUBROUTINES.agc) | [SINGLE_PRECISION_SUBROUTINES.agc](../../../../reference/source/agc/Luminary099/SINGLE_PRECISION_SUBROUTINES.agc) | p.  1102 | 72 | 1,894 | `$$/INTER` | `BLOCK 02` |
| `HEADER` | [EXECUTIVE.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) | [EXECUTIVE.agc](../../../../reference/source/agc/Luminary099/EXECUTIVE.agc) | pp. 1103-1116 | 508 | 11,983 | `$$/EXEC` | `BLOCK 02`, `BANK 01`, `BLOCK 2` |
| `HEADER` | [WAITLIST.agc](../../../../reference/source/agc/virtualagc-Luminary099/WAITLIST.agc) | [WAITLIST.agc](../../../../reference/source/agc/Luminary099/WAITLIST.agc) | pp. 1117-1132 | 577 | 15,346 | `$$/WAIT` | `BLOCK 02`, `BANK 01` |
| `HEADER` | [LATITUDE_LONGITUDE_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/LATITUDE_LONGITUDE_SUBROUTINES.agc) | [LATITUDE_LONGITUDE_SUBROUTINES.agc](../../../../reference/source/agc/Luminary099/LATITUDE_LONGITUDE_SUBROUTINES.agc) | pp. 1133-1139 | 313 | 7,324 | `$$/LT-LG` | `BANK 30`, `SETLOC LATLONG` |
| `HEADER` | [PLANETARY_INERTIAL_ORIENTATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/PLANETARY_INERTIAL_ORIENTATION.agc) | [PLANETARY_INERTIAL_ORIENTATION.agc](../../../../reference/source/agc/Luminary099/PLANETARY_INERTIAL_ORIENTATION.agc) | pp. 1140-1148 | 396 | 9,401 | `$$/LUROT` | `SETLOC PLANTIN1`, `SETLOC PLANTIN`, `BANK 25` |
| `HEADER` | [MEASUREMENT_INCORPORATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/MEASUREMENT_INCORPORATION.agc) | [MEASUREMENT_INCORPORATION.agc](../../../../reference/source/agc/Luminary099/MEASUREMENT_INCORPORATION.agc) | pp. 1149-1158 | 499 | 8,810 | `$$/INCOR` | `BANK 37`, `SETLOC MEASINC`, `SETLOC MEASINC1` |
| `HEADER` | [CONIC_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONIC_SUBROUTINES.agc) | [CONIC_SUBROUTINES.agc](../../../../reference/source/agc/Luminary099/CONIC_SUBROUTINES.agc) | pp. 1159-1204 | 1,879 | 48,478 | `$$/CONIC` | `SETLOC CONICS`, `SETLOC CONICS1`, `BANK 4` |
| `HEADER` | [INTEGRATION_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTEGRATION_INITIALIZATION.agc) | [INTEGRATION_INITIALIZATION.agc](../../../../reference/source/agc/Luminary099/INTEGRATION_INITIALIZATION.agc) | pp. 1205-1226 | 1,112 | 25,658 | `$$/INTIN` | `BANK 11`, `SETLOC INTINIT`, `BANK 27` |
| `HEADER` | [ORBITAL_INTEGRATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/ORBITAL_INTEGRATION.agc) | [ORBITAL_INTEGRATION.agc](../../../../reference/source/agc/Luminary099/ORBITAL_INTEGRATION.agc) | pp. 1227-1248 | 981 | 16,430 | `$$/ORBIT` | `BANK 13`, `SETLOC ORBITAL`, `SETLOC ORBITAL1` |
| `HEADER` | [INFLIGHT_ALIGNMENT_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/INFLIGHT_ALIGNMENT_ROUTINES.agc) | [INFLIGHT_ALIGNMENT_ROUTINES.agc](../../../../reference/source/agc/Luminary099/INFLIGHT_ALIGNMENT_ROUTINES.agc) | pp. 1249-1258 | 306 | 7,200 | `$$/INFLT` | `BANK 22`, `SETLOC INFLIGHT` |
| `HEADER` | [POWERED_FLIGHT_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/POWERED_FLIGHT_SUBROUTINES.agc) | [POWERED_FLIGHT_SUBROUTINES.agc](../../../../reference/source/agc/Luminary099/POWERED_FLIGHT_SUBROUTINES.agc) | pp. 1259-1267 | 455 | 11,431 | `$$/POWFL` | `BANK 14`, `SETLOC POWFLITE`, `BANK 10` |
| `HEADER` | [TIME_OF_FREE_FALL.agc](../../../../reference/source/agc/virtualagc-Luminary099/TIME_OF_FREE_FALL.agc) | [TIME_OF_FREE_FALL.agc](../../../../reference/source/agc/Luminary099/TIME_OF_FREE_FALL.agc) | pp. 1268-1283 | 703 | 29,646 | `$$/TFF` | `BANK 33`, `SETLOC TOF-FF`, `BANK 32` |
| `HEADER` | [AGC_BLOCK_TWO_SELF-CHECK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGC_BLOCK_TWO_SELF-CHECK.agc) | [AGC_BLOCK_TWO_SELF_CHECK.agc](../../../../reference/source/agc/Luminary099/AGC_BLOCK_TWO_SELF_CHECK.agc) | pp. 1284-1293 | 514 | 13,884 | `$$/SELF` | `BANK 25`, `SETLOC SELFCHEC` |
| `HEADER` | [PHASE_TABLE_MAINTENANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/PHASE_TABLE_MAINTENANCE.agc) | [PHASE_TABLE_MAINTENANCE.agc](../../../../reference/source/agc/Luminary099/PHASE_TABLE_MAINTENANCE.agc) | pp. 1294-1302 | 415 | 12,723 | `$$/PHASE` | `BLOCK 02`, `SETLOC FFTAG1`, `BANK 14` |
| `HEADER` | [RESTARTS_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTARTS_ROUTINE.agc) | [RESTARTS_ROUTINE.agc](../../../../reference/source/agc/Luminary099/RESTARTS_ROUTINE.agc) | pp. 1303-1308 | 331 | 8,028 | `$$/RSROU` | `BANK 01`, `SETLOC RESTART`, `BLOCK 02` |
| `HEADER` | [IMU_MODE_SWITCHING_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_MODE_SWITCHING_ROUTINES.agc) | [IMU_MODE_SWITCHING_ROUTINES.agc](../../../../reference/source/agc/Luminary099/IMU_MODE_SWITCHING_ROUTINES.agc) | pp. 1309-1337 | 1,079 | 23,875 | `$$/IMODE`, `$$/R02`, `$$/P06`, `$$/P05` | `BLOCK 02`, `SETLOC FFTAG3`, `BANK 11` |
| `HEADER` | [KEYRUPT,_UPRUPT.agc](../../../../reference/source/agc/virtualagc-Luminary099/KEYRUPT,_UPRUPT.agc) | [KEYRUPT_UPRUPT.agc](../../../../reference/source/agc/Luminary099/KEYRUPT_UPRUPT.agc) | pp. 1338-1340 | 136 | 4,028 | `$$/KEYUP` | `BANK 14`, `SETLOC KEYRUPT` |
| `HEADER` | [DISPLAY_INTERFACE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DISPLAY_INTERFACE_ROUTINES.agc) | [DISPLAY_INTERFACE_ROUTINES.agc](../../../../reference/source/agc/Luminary099/DISPLAY_INTERFACE_ROUTINES.agc) | pp. 1341-1373 | 1,466 | 40,385 | `$$/DSPLA` | `BLOCK 02`, `SETLOC FFTAG4`, `BANK 10` |
| `HEADER` | [SERVICE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICE_ROUTINES.agc) | [SERVICE_ROUTINES.agc](../../../../reference/source/agc/Luminary099/SERVICE_ROUTINES.agc) | pp. 1374-1380 | 229 | 5,641 | `$$/DSPLA`, `$$/FLAG`, `$$/DELAY`, `$$/TRAN` | `BANK 10`, `SETLOC DISPLAYS`, `BLOCK 02` |
| `HEADER` | [ALARM_AND_ABORT.agc](../../../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc) | [ALARM_AND_ABORT.agc](../../../../reference/source/agc/Luminary099/ALARM_AND_ABORT.agc) | pp. 1381-1385 | 256 | 5,317 | `$$/ALARM`, `$$/DSPLA` | `BLOCK 02`, `SETLOC FFTAG7`, `BANK 10` |
| `HEADER` | [UPDATE_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/UPDATE_PROGRAM.agc) | [UPDATE_PROGRAM.agc](../../../../reference/source/agc/Luminary099/UPDATE_PROGRAM.agc) | pp. 1386-1396 | 567 | 18,447 | `$$/P27` | `BANK 07`, `SETLOC EXTVERBS`, `BANK 04` |
| `HEADER` | [RTB_OP_CODES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RTB_OP_CODES.agc) | [RTB_OP_CODES.agc](../../../../reference/source/agc/Luminary099/RTB_OP_CODES.agc) | pp. 1397-1402 | 238 | 5,753 | `$$/RTB` | `BANK 22`, `SETLOC RTBCODES` |
| `HEADER` | [T6-RUPT_PROGRAMS.agc](../../../../reference/source/agc/virtualagc-Luminary099/T6-RUPT_PROGRAMS.agc) | [T6-RUPT_PROGRAMS.agc](../../../../reference/source/agc/Luminary099/T6-RUPT_PROGRAMS.agc) | pp. 1403-1405 | 168 | 4,761 | `$$/DAPT6` | `BLOCK 02`, `BANK 17`, `SETLOC DAPS2` |
| `HEADER` | [DAP_INTERFACE_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAP_INTERFACE_SUBROUTINES.agc) | [DAP_INTERFACE_SUBROUTINES.agc](../../../../reference/source/agc/Luminary099/DAP_INTERFACE_SUBROUTINES.agc) | pp. 1406-1409 | 181 | 5,089 | `$$/DAPIF` | `BANK 20`, `SETLOC DAPS3` |
| `HEADER` | [DAPIDLER_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAPIDLER_PROGRAM.agc) | [DAPIDLER_PROGRAM.agc](../../../../reference/source/agc/Luminary099/DAPIDLER_PROGRAM.agc) | pp. 1410-1420 | 485 | 13,257 | `$$/DAPID`, `$$/NEEDL` | `BANK 16`, `SETLOC DAPS1`, `BANK 20` |
| `HEADER` | [P-AXIS_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/P-AXIS_RCS_AUTOPILOT.agc) | [P-AXIS_RCS_AUTOPILOT.agc](../../../../reference/source/agc/Luminary099/P-AXIS_RCS_AUTOPILOT.agc) | pp. 1421-1441 | 1,064 | 21,495 | `$$/DAPP` | `BANK 16`, `SETLOC DAPS1` |
| `HEADER` | [Q,R-AXES_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/Q,R-AXES_RCS_AUTOPILOT.agc) | [Q_R-AXIS_RCS_AUTOPILOT.agc](../../../../reference/source/agc/Luminary099/Q_R-AXIS_RCS_AUTOPILOT.agc) | pp. 1442-1459 | 868 | 17,716 | `$$/DAPQR`, `$$/DAP` | `BANK 17`, `SETLOC DAPS2`, `BLOCK 3` |
| `HEADER` | [TJET_LAW.agc](../../../../reference/source/agc/virtualagc-Luminary099/TJET_LAW.agc) | [TJET_LAW.agc](../../../../reference/source/agc/Luminary099/TJET_LAW.agc) | pp. 1460-1469 | 526 | 17,616 | `$$/DAPTJ` | `BANK 17`, `SETLOC DAPS2` |
| `HEADER` | [KALMAN_FILTER.agc](../../../../reference/source/agc/virtualagc-Luminary099/KALMAN_FILTER.agc) | [KALMAN_FILTER.agc](../../../../reference/source/agc/Luminary099/KALMAN_FILTER.agc) | pp. 1470-1471 | 104 | 2,417 | `$$/DAP` | `BANK 16`, `SETLOC DAPS1` |
| `HEADER` | [TRIM_GIMBAL_CONTROL_SYSTEM.agc](../../../../reference/source/agc/virtualagc-Luminary099/TRIM_GIMBAL_CONTROL_SYSTEM.agc) | [TRIM_GIMBAL_CONTROL_SYSTEM.agc](../../../../reference/source/agc/Luminary099/TRIM_GIMBAL_CONTROL_SYSTEM.agc) | pp. 1472-1484 | 631 | 17,849 | `$$/DAPGT` | `BANK 21`, `SETLOC DAPS4`, `BANK 16` |
| `HEADER` | [AOSTASK_AND_AOSJOB.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOSTASK_AND_AOSJOB.agc) | [AOSTASK_AND_AOSJOB.agc](../../../../reference/source/agc/Luminary099/AOSTASK_AND_AOSJOB.agc) | pp. 1485-1506 | 1,074 | 29,038 | `$$/DAPAO` | `BANK 20`, `SETLOC DAPS3` |
| `HEADER` | [SPS_BACK-UP_RCS_CONTROL.agc](../../../../reference/source/agc/virtualagc-Luminary099/SPS_BACK-UP_RCS_CONTROL.agc) | [SPS_BACK-UP_RCS_CONTROL.agc](../../../../reference/source/agc/Luminary099/SPS_BACK-UP_RCS_CONTROL.agc) | pp. 1507-1510 | 197 | 6,097 | `$$/DAPBU` | `BANK 21`, `SETLOC DAPS4` |

## 3. Searchable `COUNT*` Log-Section Index

Every `COUNT*` directive marks a logical assembly log section used by `YUL`/`GAP`/`yaYUL` for instruction/word accounting:

| `COUNT*` Tag | Containing `.agc` File(s) |
| :--- | :--- |
| `$$/40.13` | `P40-P47.agc` |
| `$$/ALARM` | `ALARM_AND_ABORT.agc` |
| `$$/ASENT` | `CONTROLLED_CONSTANTS.agc`, `ASCENT_GUIDANCE.agc` |
| `$$/BALL` | `R60,R62.agc` |
| `$$/BANK` | `INTER-BANK_COMMUNICATION.agc` |
| `$$/CONIC` | `CONTROLLED_CONSTANTS.agc`, `CONIC_SUBROUTINES.agc` |
| `$$/CSI` | `P32-P35,_P72-P75.agc` |
| `$$/DAP` | `Q,R-AXES_RCS_AUTOPILOT.agc`, `KALMAN_FILTER.agc` |
| `$$/DAPAO` | `CONTROLLED_CONSTANTS.agc`, `AOSTASK_AND_AOSJOB.agc` |
| `$$/DAPBU` | `SPS_BACK-UP_RCS_CONTROL.agc` |
| `$$/DAPGT` | `TRIM_GIMBAL_CONTROL_SYSTEM.agc` |
| `$$/DAPID` | `DAPIDLER_PROGRAM.agc` |
| `$$/DAPIF` | `DAP_INTERFACE_SUBROUTINES.agc` |
| `$$/DAPP` | `P-AXIS_RCS_AUTOPILOT.agc` |
| `$$/DAPQR` | `Q,R-AXES_RCS_AUTOPILOT.agc` |
| `$$/DAPT6` | `T6-RUPT_PROGRAMS.agc` |
| `$$/DAPTJ` | `TJET_LAW.agc` |
| `$$/DELAY` | `SERVICE_ROUTINES.agc` |
| `$$/DLIST` | `DOWNLINK_LISTS.agc` |
| `$$/DPROG` | `DOWN-TELEMETRY_PROGRAM.agc` |
| `$$/DSPLA` | `DISPLAY_INTERFACE_ROUTINES.agc`, `SERVICE_ROUTINES.agc`, `ALARM_AND_ABORT.agc` |
| `$$/EPHEM` | `CONTROLLED_CONSTANTS.agc`, `LUNAR_AND_SOLAR_EPHEMERIDES_SUBROUTINES.agc` |
| `$$/EXEC` | `EXECUTIVE.agc` |
| `$$/EXTVB` | `EXTENDED_VERBS.agc`, `P20-P25.agc`, `SERVICE_ROUTINES.agc` |
| `$$/F2DPS` | `CONTROLLED_CONSTANTS.agc`, `LUNAR_LANDING_GUIDANCE_EQUATIONS.agc` |
| `$$/FCDUW` | `FINDCDUW_-_GUIDAP_INTERFACE.agc` |
| `$$/FCONS` | `FIXED-FIXED_CONSTANT_POOL.agc` |
| `$$/FLAG` | `SERVICE_ROUTINES.agc` |
| `$$/GEOM` | `LEM_GEOMETRY.agc` |
| `$$/ICOMP` | `IMU_COMPENSATION_PACKAGE.agc` |
| `$$/ICONS` | `INTERPRETIVE_CONSTANTS.agc` |
| `$$/IMODE` | `IMU_MODE_SWITCHING_ROUTINES.agc` |
| `$$/INCOR` | `MEASUREMENT_INCORPORATION.agc` |
| `$$/INFLT` | `P51-P53.agc`, `INFLIGHT_ALIGNMENT_ROUTINES.agc` |
| `$$/INITV` | `P34-P35,_P74-P75.agc` |
| `$$/INTER` | `INTERPRETER.agc`, `SINGLE_PRECISION_SUBROUTINES.agc` |
| `$$/INTIN` | `CONTROLLED_CONSTANTS.agc`, `FRESH_START_AND_RESTART.agc`, `INTEGRATION_INITIALIZATION.agc` |
| `$$/KALC` | `ATTITUDE_MANEUVER_ROUTINE.agc` |
| `$$/KEYUP` | `KEYRUPT,_UPRUPT.agc` |
| `$$/KILL` | `BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc` |
| `$$/LOSAM` | `CONTROLLED_CONSTANTS.agc`, `P51-P53.agc` |
| `$$/LPS20` | `P20-P25.agc` |
| `$$/LRS22` | `CONTROLLED_CONSTANTS.agc`, `P20-P25.agc` |
| `$$/LRS24` | `P20-P25.agc` |
| `$$/LSR22` | `P20-P25.agc` |
| `$$/LT-LG` | `CONTROLLED_CONSTANTS.agc`, `LATITUDE_LONGITUDE_SUBROUTINES.agc` |
| `$$/LUROT` | `CONTROLLED_CONSTANTS.agc`, `PLANETARY_INERTIAL_ORIENTATION.agc` |
| `$$/MARK` | `AOTMARK.agc` |
| `$$/MIDG` | `P34-P35,_P74-P75.agc` |
| `$$/NEEDL` | `DAPIDLER_PROGRAM.agc` |
| `$$/NOUNS` | `PINBALL_NOUN_TABLES.agc` |
| `$$/ORBIT` | `CONTROLLED_CONSTANTS.agc`, `ORBITAL_INTEGRATION.agc` |
| `$$/P00` | `FRESH_START_AND_RESTART.agc` |
| `$$/P05` | `IMU_MODE_SWITCHING_ROUTINES.agc` |
| `$$/P06` | `IMU_MODE_SWITCHING_ROUTINES.agc` |
| `$$/P07` | `CONTROLLED_CONSTANTS.agc`, `SYSTEM_TEST_STANDARD_LEAD_INS.agc`, `IMU_PERFORMANCE_TESTS_2.agc`, `IMU_PERFORMANCE_TESTS_4.agc` |
| `$$/P12` | `CONTROLLED_CONSTANTS.agc`, `P12.agc` |
| `$$/P20` | `P20-P25.agc` |
| `$$/P21` | `GROUND_TRACKING_DETERMINATION_PROGRAM_-_P21.agc` |
| `$$/P22` | `P20-P25.agc` |
| `$$/P25` | `P20-P25.agc` |
| `$$/P27` | `UPDATE_PROGRAM.agc` |
| `$$/P30` | `P30,P37.agc` |
| `$$/P31` | `LAMBERT_AIMPOINT_GUIDANCE.agc` |
| `$$/P3272` | `P32-P35,_P72-P75.agc` |
| `$$/P3373` | `P32-P35,_P72-P75.agc` |
| `$$/P3474` | `P34-P35,_P74-P75.agc` |
| `$$/P3575` | `P32-P35,_P72-P75.agc`, `P34-P35,_P74-P75.agc` |
| `$$/P3879` | `STABLE_ORBIT_-_P38-P39.agc` |
| `$$/P40` | `CONTROLLED_CONSTANTS.agc`, `BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc`, `P40-P47.agc` |
| `$$/P41` | `P40-P47.agc` |
| `$$/P42` | `P40-P47.agc` |
| `$$/P47` | `P40-P47.agc` |
| `$$/P51` | `P51-P53.agc` |
| `$$/P52` | `P51-P53.agc` |
| `$$/P57` | `P51-P53.agc` |
| `$$/P63` | `THE_LUNAR_LANDING.agc` |
| `$$/P6567` | `THE_LUNAR_LANDING.agc` |
| `$$/P70` | `CONTROLLED_CONSTANTS.agc`, `P70-P71.agc` |
| `$$/P76` | `P76.agc` |
| `$$/PERAP` | `P34-P35,_P74-P75.agc` |
| `$$/PHASE` | `PHASE_TABLE_MAINTENANCE.agc` |
| `$$/PIN` | `PINBALL_GAME__BUTTONS_AND_LIGHTS.agc` |
| `$$/POWFL` | `POWERED_FLIGHT_SUBROUTINES.agc` |
| `$$/R02` | `IMU_MODE_SWITCHING_ROUTINES.agc` |
| `$$/R03` | `CONTROLLED_CONSTANTS.agc`, `EXTENDED_VERBS.agc` |
| `$$/R0477` | `EXTENDED_VERBS.agc` |
| `$$/R05` | `CONTROLLED_CONSTANTS.agc`, `S-BAND_ANTENNA_FOR_LM.agc` |
| `$$/R06` | `R60,R62.agc` |
| `$$/R10` | `CONTROLLED_CONSTANTS.agc`, `LANDING_ANALOG_DISPLAYS.agc` |
| `$$/R11` | `P70-P71.agc` |
| `$$/R13` | `LUNAR_LANDING_GUIDANCE_EQUATIONS.agc` |
| `$$/R21` | `P20-P25.agc` |
| `$$/R22` | `P20-P25.agc` |
| `$$/R23` | `P20-P25.agc` |
| `$$/R24` | `P20-P25.agc` |
| `$$/R29` | `P20-P25.agc` |
| `$$/R30` | `CONTROLLED_CONSTANTS.agc`, `R30.agc` |
| `$$/R31` | `R31.agc` |
| `$$/R33` | `EXTENDED_VERBS.agc` |
| `$$/R36` | `P34-P35,_P74-P75.agc` |
| `$$/R47` | `AGS_INITIALIZATION.agc` |
| `$$/R50` | `P51-P53.agc` |
| `$$/R51` | `P51-P53.agc` |
| `$$/R52` | `P51-P53.agc` |
| `$$/R54` | `P51-P53.agc` |
| `$$/R55` | `P51-P53.agc` |
| `$$/R56` | `P51-P53.agc` |
| `$$/R59` | `AOTMARK.agc`, `P51-P53.agc` |
| `$$/R61` | `P20-P25.agc` |
| `$$/R62` | `R60,R62.agc` |
| `$$/R63` | `R63.agc` |
| `$$/RLEAD` | `RADAR_LEADIN_ROUTINES.agc` |
| `$$/RRSUB` | `P20-P25.agc` |
| `$$/RRUPT` | `CONTROLLED_CONSTANTS.agc`, `P20-P25.agc` |
| `$$/RSROU` | `RESTARTS_ROUTINE.agc` |
| `$$/RSTAB` | `RESTART_TABLES.agc` |
| `$$/RSUB` | `P20-P25.agc` |
| `$$/RTB` | `RTB_OP_CODES.agc` |
| `$$/RUPTS` | `INTERRUPT_LEAD_INS.agc` |
| `$$/S30S` | `P30,P37.agc` |
| `$$/S40.1` | `P40-P47.agc` |
| `$$/S40.2` | `P40-P47.agc` |
| `$$/S40.6` | `P40-P47.agc` |
| `$$/S40.8` | `P40-P47.agc` |
| `$$/S40.9` | `CONTROLLED_CONSTANTS.agc`, `P40-P47.agc` |
| `$$/S41.1` | `P40-P47.agc` |
| `$$/S52.1` | `P51-P53.agc` |
| `$$/S52.3` | `P51-P53.agc` |
| `$$/SELF` | `AGC_BLOCK_TWO_SELF-CHECK.agc` |
| `$$/SERV` | `CONTROLLED_CONSTANTS.agc`, `SERVICER.agc` |
| `$$/SR30S` | `R30.agc` |
| `$$/STARS` | `CONTROLLED_CONSTANTS.agc` |
| `$$/START` | `CONTROLLED_CONSTANTS.agc`, `FRESH_START_AND_RESTART.agc` |
| `$$/T4RCS` | `RCS_FAILURE_MONITOR.agc` |
| `$$/T4RPT` | `T4RUPT_PROGRAM.agc` |
| `$$/TFF` | `CONTROLLED_CONSTANTS.agc`, `TIME_OF_FREE_FALL.agc` |
| `$$/THROT` | `CONTROLLED_CONSTANTS.agc`, `THROTTLE_CONTROL_ROUTINES.agc` |
| `$$/TRAN` | `SERVICE_ROUTINES.agc` |
| `$$/VECPT` | `R60,R62.agc` |
| `$$/WAIT` | `WAITLIST.agc` |

## 4. Searchable Key Routine & Symbol Index

Representative column-1 routine, entry-point, and table labels extracted directly from `virtualagc-Luminary099/*.agc` (up to 25 primary labels per module; inspect the linked raw `.agc` files or `Full Listings/` notes for complete symbol tables):

| Symbol / Label | File | Line | Listing Page | Log Section |
| :--- | :--- | ---: | :--- | :--- |
| `RADARFF` | [TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc](../../../../reference/source/agc/virtualagc-Luminary099/TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc) | 36 | p. 28 | `HEADER` |
| `FFTAG1` | [TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc](../../../../reference/source/agc/virtualagc-Luminary099/TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc) | 37 | p. 28 | `HEADER` |
| `FFTAG2` | [TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc](../../../../reference/source/agc/virtualagc-Luminary099/TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc) | 38 | p. 28 | `HEADER` |
| `FFTAG3` | [TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc](../../../../reference/source/agc/virtualagc-Luminary099/TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc) | 39 | p. 28 | `HEADER` |
| `FFTAG4` | [TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc](../../../../reference/source/agc/virtualagc-Luminary099/TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc) | 40 | p. 28 | `HEADER` |
| `FFTAG7` | [TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc](../../../../reference/source/agc/virtualagc-Luminary099/TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc) | 41 | p. 28 | `HEADER` |
| `FFTAG8` | [TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc](../../../../reference/source/agc/virtualagc-Luminary099/TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc) | 42 | p. 28 | `HEADER` |
| `FFTAG9` | [TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc](../../../../reference/source/agc/virtualagc-Luminary099/TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc) | 43 | p. 28 | `HEADER` |
| `FFTAG10` | [TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc](../../../../reference/source/agc/virtualagc-Luminary099/TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc) | 44 | p. 28 | `HEADER` |
| `FFTAG11` | [TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc](../../../../reference/source/agc/virtualagc-Luminary099/TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc) | 45 | p. 28 | `HEADER` |
| `FFTAG12` | [TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc](../../../../reference/source/agc/virtualagc-Luminary099/TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc) | 46 | p. 28 | `HEADER` |
| `FFTAG13` | [TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc](../../../../reference/source/agc/virtualagc-Luminary099/TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc) | 47 | p. 28 | `HEADER` |
| `FFTAG5` | [TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc](../../../../reference/source/agc/virtualagc-Luminary099/TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc) | 51 | p. 28 | `HEADER` |
| `FFTAG6` | [TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc](../../../../reference/source/agc/virtualagc-Luminary099/TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc) | 52 | p. 28 | `HEADER` |
| `DLAYJOB` | [TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc](../../../../reference/source/agc/virtualagc-Luminary099/TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc) | 56 | p. 28 | `HEADER` |
| `RESTART` | [TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc](../../../../reference/source/agc/virtualagc-Luminary099/TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc) | 60 | p. 28 | `HEADER` |
| `LOADDAP1` | [TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc](../../../../reference/source/agc/virtualagc-Luminary099/TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc) | 61 | p. 28 | `HEADER` |
| `R02` | [TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc](../../../../reference/source/agc/virtualagc-Luminary099/TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc) | 65 | p. 28 | `HEADER` |
| `VERB37` | [TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc](../../../../reference/source/agc/virtualagc-Luminary099/TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc) | 66 | p. 28 | `HEADER` |
| `PINBALL4` | [TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc](../../../../reference/source/agc/virtualagc-Luminary099/TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc) | 67 | p. 28 | `HEADER` |
| `CONICS1` | [TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc](../../../../reference/source/agc/virtualagc-Luminary099/TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc) | 68 | p. 28 | `HEADER` |
| `KEYRUPT` | [TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc](../../../../reference/source/agc/virtualagc-Luminary099/TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc) | 69 | p. 28 | `HEADER` |
| `R36LM` | [TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc](../../../../reference/source/agc/virtualagc-Luminary099/TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc) | 70 | p. 28 | `HEADER` |
| `UPDATE2` | [TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc](../../../../reference/source/agc/virtualagc-Luminary099/TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc) | 71 | p. 28 | `HEADER` |
| `E/PROG` | [TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc](../../../../reference/source/agc/virtualagc-Luminary099/TAGS_FOR_RELATIVE_SETLOC_AND_BLANK_BANK_CARDS.agc) | 72 | p. 28 | `HEADER` |
| `FDPS` | [CONTROLLED_CONSTANTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONTROLLED_CONSTANTS.agc) | 40 | p. 38 | `HEADER` |
| `MDOTDPS` | [CONTROLLED_CONSTANTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONTROLLED_CONSTANTS.agc) | 41 | p. 38 | `HEADER` |
| `DTDECAY` | [CONTROLLED_CONSTANTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONTROLLED_CONSTANTS.agc) | 42 | p. 38 | `HEADER` |
| `FAPS` | [CONTROLLED_CONSTANTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONTROLLED_CONSTANTS.agc) | 43 | p. 38 | `HEADER` |
| `MDOTAPS` | [CONTROLLED_CONSTANTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONTROLLED_CONSTANTS.agc) | 44 | p. 38 | `HEADER` |
| `ATDECAY` | [CONTROLLED_CONSTANTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONTROLLED_CONSTANTS.agc) | 45 | p. 38 | `HEADER` |
| `FRCS4` | [CONTROLLED_CONSTANTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONTROLLED_CONSTANTS.agc) | 49 | p. 38 | `HEADER` |
| `FRCS2` | [CONTROLLED_CONSTANTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONTROLLED_CONSTANTS.agc) | 50 | p. 38 | `HEADER` |
| `K1VAL` | [CONTROLLED_CONSTANTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONTROLLED_CONSTANTS.agc) | 58 | p. 38 | `HEADER` |
| `K2VAL` | [CONTROLLED_CONSTANTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONTROLLED_CONSTANTS.agc) | 59 | p. 38 | `HEADER` |
| `K3VAL` | [CONTROLLED_CONSTANTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONTROLLED_CONSTANTS.agc) | 60 | p. 38 | `HEADER` |
| `S40.136` | [CONTROLLED_CONSTANTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONTROLLED_CONSTANTS.agc) | 64 | p. 38 | `HEADER` |
| `S40.136_` | [CONTROLLED_CONSTANTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONTROLLED_CONSTANTS.agc) | 65 | p. 38 | `HEADER` |
| `AT/RCS` | [CONTROLLED_CONSTANTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONTROLLED_CONSTANTS.agc) | 92 | p. 39 | `HEADER` |
| `APSVEX` | [CONTROLLED_CONSTANTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONTROLLED_CONSTANTS.agc) | 100 | p. 39 | `HEADER` |
| `FLAGWRD0` | [FLAGWORD_ASSIGNMENTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/FLAGWORD_ASSIGNMENTS.agc) | 249 | p. 65 | `HEADER` |
| `JSWITCH` | [FLAGWORD_ASSIGNMENTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/FLAGWORD_ASSIGNMENTS.agc) | 258 | p. 65 | `HEADER` |
| `JSWCHBIT` | [FLAGWORD_ASSIGNMENTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/FLAGWORD_ASSIGNMENTS.agc) | 259 | p. 65 | `HEADER` |
| `MIDFLAG` | [FLAGWORD_ASSIGNMENTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/FLAGWORD_ASSIGNMENTS.agc) | 262 | p. 65 | `HEADER` |
| `MIDFLBIT` | [FLAGWORD_ASSIGNMENTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/FLAGWORD_ASSIGNMENTS.agc) | 264 | p. 65 | `HEADER` |
| `MOONFLAG` | [FLAGWORD_ASSIGNMENTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/FLAGWORD_ASSIGNMENTS.agc) | 267 | p. 65 | `HEADER` |
| `MOONBIT` | [FLAGWORD_ASSIGNMENTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/FLAGWORD_ASSIGNMENTS.agc) | 268 | p. 65 | `HEADER` |
| `P21FLAG` | [FLAGWORD_ASSIGNMENTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/FLAGWORD_ASSIGNMENTS.agc) | 271 | p. 65 | `HEADER` |
| `P21FLBIT` | [FLAGWORD_ASSIGNMENTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/FLAGWORD_ASSIGNMENTS.agc) | 272 | p. 65 | `HEADER` |
| `FSPASFLG` | [FLAGWORD_ASSIGNMENTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/FLAGWORD_ASSIGNMENTS.agc) | 275 | p. 65 | `HEADER` |
| `FSPASBIT` | [FLAGWORD_ASSIGNMENTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/FLAGWORD_ASSIGNMENTS.agc) | 276 | p. 65 | `HEADER` |
| `P25FLAG` | [FLAGWORD_ASSIGNMENTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/FLAGWORD_ASSIGNMENTS.agc) | 280 | p. 66 | `HEADER` |
| `P25FLBIT` | [FLAGWORD_ASSIGNMENTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/FLAGWORD_ASSIGNMENTS.agc) | 281 | p. 66 | `HEADER` |
| `IMUSE` | [FLAGWORD_ASSIGNMENTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/FLAGWORD_ASSIGNMENTS.agc) | 284 | p. 66 | `HEADER` |
| `IMUSEBIT` | [FLAGWORD_ASSIGNMENTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/FLAGWORD_ASSIGNMENTS.agc) | 285 | p. 66 | `HEADER` |
| `EBANK` | [ERASABLE_ASSIGNMENTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/ERASABLE_ASSIGNMENTS.agc) | 104 | p. 92 | `HEADER` |
| `FBANK` | [ERASABLE_ASSIGNMENTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/ERASABLE_ASSIGNMENTS.agc) | 105 | p. 92 | `HEADER` |
| `BBANK` | [ERASABLE_ASSIGNMENTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/ERASABLE_ASSIGNMENTS.agc) | 107 | p. 92 | `HEADER` |
| `ARUPT` | [ERASABLE_ASSIGNMENTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/ERASABLE_ASSIGNMENTS.agc) | 110 | p. 92 | `HEADER` |
| `LRUPT` | [ERASABLE_ASSIGNMENTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/ERASABLE_ASSIGNMENTS.agc) | 111 | p. 92 | `HEADER` |
| `QRUPT` | [ERASABLE_ASSIGNMENTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/ERASABLE_ASSIGNMENTS.agc) | 112 | p. 92 | `HEADER` |
| `SAMPTIME` | [ERASABLE_ASSIGNMENTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/ERASABLE_ASSIGNMENTS.agc) | 113 | p. 92 | `HEADER` |
| `ZRUPT` | [ERASABLE_ASSIGNMENTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/ERASABLE_ASSIGNMENTS.agc) | 114 | p. 92 | `HEADER` |
| `BANKRUPT` | [ERASABLE_ASSIGNMENTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/ERASABLE_ASSIGNMENTS.agc) | 115 | p. 92 | `HEADER` |
| `BRUPT` | [ERASABLE_ASSIGNMENTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/ERASABLE_ASSIGNMENTS.agc) | 116 | p. 92 | `HEADER` |
| `CYR` | [ERASABLE_ASSIGNMENTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/ERASABLE_ASSIGNMENTS.agc) | 118 | p. 92 | `HEADER` |
| `CYL` | [ERASABLE_ASSIGNMENTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/ERASABLE_ASSIGNMENTS.agc) | 120 | p. 92 | `HEADER` |
| `EDOP` | [ERASABLE_ASSIGNMENTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/ERASABLE_ASSIGNMENTS.agc) | 121 | p. 92 | `HEADER` |
| `TIME2` | [ERASABLE_ASSIGNMENTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/ERASABLE_ASSIGNMENTS.agc) | 123 | p. 92 | `HEADER` |
| `TIME1` | [ERASABLE_ASSIGNMENTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/ERASABLE_ASSIGNMENTS.agc) | 124 | p. 92 | `HEADER` |
| `GOBB` | [INTERRUPT_LEAD_INS.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERRUPT_LEAD_INS.agc) | 93 | p. 154 | `HEADER` |
| `T6ADR` | [INTERRUPT_LEAD_INS.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERRUPT_LEAD_INS.agc) | 96 | p. 154 | `HEADER` |
| `T3RPTBB` | [INTERRUPT_LEAD_INS.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERRUPT_LEAD_INS.agc) | 99 | p. 154 | `HEADER` |
| `KEYRPTBB` | [INTERRUPT_LEAD_INS.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERRUPT_LEAD_INS.agc) | 102 | p. 154 | `HEADER` |
| `MKRUPTBB` | [INTERRUPT_LEAD_INS.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERRUPT_LEAD_INS.agc) | 105 | p. 154 | `HEADER` |
| `UPRPTBB` | [INTERRUPT_LEAD_INS.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERRUPT_LEAD_INS.agc) | 107 | p. 154 | `HEADER` |
| `DWNRPTBB` | [INTERRUPT_LEAD_INS.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERRUPT_LEAD_INS.agc) | 110 | p. 154 | `HEADER` |
| `RDRPTBB` | [INTERRUPT_LEAD_INS.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERRUPT_LEAD_INS.agc) | 113 | p. 154 | `HEADER` |
| `T4RPTBB` | [INTERRUPT_LEAD_INS.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERRUPT_LEAD_INS.agc) | 116 | p. 154 | `HEADER` |
| `RUPT10BB` | [INTERRUPT_LEAD_INS.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERRUPT_LEAD_INS.agc) | 119 | p. 154 | `HEADER` |
| `T4RUPT` | [T4RUPT_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/T4RUPT_PROGRAM.agc) | 44 | p. 155 | `HEADER` |
| `NORMT4` | [T4RUPT_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/T4RUPT_PROGRAM.agc) | 55 | p. 155 | `HEADER` |
| `100MRUPT` | [T4RUPT_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/T4RUPT_PROGRAM.agc) | 64 | p. 155 | `HEADER` |
| `RELTAB` | [T4RUPT_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/T4RUPT_PROGRAM.agc) | 68 | p. 155 | `HEADER` |
| `RELTAB11` | [T4RUPT_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/T4RUPT_PROGRAM.agc) | 79 | p. 155 | `HEADER` |
| `CDRVE` | [T4RUPT_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/T4RUPT_PROGRAM.agc) | 89 | p. 156 | `HEADER` |
| `DSPOUTSB` | [T4RUPT_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/T4RUPT_PROGRAM.agc) | 104 | p. 157 | `HEADER` |
| `DSPSCAN` | [T4RUPT_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/T4RUPT_PROGRAM.agc) | 110 | p. 157 | `HEADER` |
| `TABLNTH` | [T4RUPT_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/T4RUPT_PROGRAM.agc) | 115 | p. 157 | `HEADER` |
| `120MRUPT` | [T4RUPT_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/T4RUPT_PROGRAM.agc) | 117 | p. 157 | `HEADER` |
| `DSPLAY` | [T4RUPT_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/T4RUPT_PROGRAM.agc) | 124 | p. 157 | `HEADER` |
| `DSPOUT` | [T4RUPT_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/T4RUPT_PROGRAM.agc) | 138 | p. 157 | `HEADER` |
| `HANG20` | [T4RUPT_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/T4RUPT_PROGRAM.agc) | 145 | p. 157 | `HEADER` |
| `SETTIME4` | [T4RUPT_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/T4RUPT_PROGRAM.agc) | 150 | p. 157 | `HEADER` |
| `PROCEEDE` | [T4RUPT_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/T4RUPT_PROGRAM.agc) | 161 | p. 158 | `HEADER` |
| `T4JUMP` | [T4RUPT_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/T4RUPT_PROGRAM.agc) | 184 | p. 159 | `HEADER` |
| `20MRUPT` | [T4RUPT_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/T4RUPT_PROGRAM.agc) | 196 | p. 159 | `HEADER` |
| `NODSPOUT` | [T4RUPT_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/T4RUPT_PROGRAM.agc) | 201 | p. 160 | `HEADER` |
| `QUIKDSP` | [T4RUPT_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/T4RUPT_PROGRAM.agc) | 207 | p. 160 | `HEADER` |
| `QUIKRUPT` | [T4RUPT_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/T4RUPT_PROGRAM.agc) | 216 | p. 160 | `HEADER` |
| `NODSPY` | [T4RUPT_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/T4RUPT_PROGRAM.agc) | 226 | p. 160 | `HEADER` |
| `SYNCT4` | [T4RUPT_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/T4RUPT_PROGRAM.agc) | 229 | p. 160 | `HEADER` |
| `QUIKOFF` | [T4RUPT_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/T4RUPT_PROGRAM.agc) | 241 | p. 160 | `HEADER` |
| `14,11,9` | [T4RUPT_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/T4RUPT_PROGRAM.agc) | 246 | p. 160 | `HEADER` |
| `IMUMON` | [T4RUPT_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/T4RUPT_PROGRAM.agc) | 283 | p. 161 | `HEADER` |
| `RCSMONEX` | [RCS_FAILURE_MONITOR.agc](../../../../reference/source/agc/virtualagc-Luminary099/RCS_FAILURE_MONITOR.agc) | 64 | p. 190 | `HEADER` |
| `RCSMONIT` | [RCS_FAILURE_MONITOR.agc](../../../../reference/source/agc/virtualagc-Luminary099/RCS_FAILURE_MONITOR.agc) | 87 | p. 191 | `HEADER` |
| `RCSMON` | [RCS_FAILURE_MONITOR.agc](../../../../reference/source/agc/virtualagc-Luminary099/RCS_FAILURE_MONITOR.agc) | 89 | p. 191 | `HEADER` |
| `VOPENED` | [RCS_FAILURE_MONITOR.agc](../../../../reference/source/agc/virtualagc-Luminary099/RCS_FAILURE_MONITOR.agc) | 137 | p. 192 | `HEADER` |
| `1/ACCFIX` | [RCS_FAILURE_MONITOR.agc](../../../../reference/source/agc/virtualagc-Luminary099/RCS_FAILURE_MONITOR.agc) | 151 | p. 192 | `HEADER` |
| `5FAILTAB` | [RCS_FAILURE_MONITOR.agc](../../../../reference/source/agc/virtualagc-Luminary099/RCS_FAILURE_MONITOR.agc) | 158 | p. 192 | `HEADER` |
| `6FAILTAB` | [RCS_FAILURE_MONITOR.agc](../../../../reference/source/agc/virtualagc-Luminary099/RCS_FAILURE_MONITOR.agc) | 168 | p. 192 | `HEADER` |
| `ERASZERO` | [DOWNLINK_LISTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWNLINK_LISTS.agc) | 68 | p. 193 | `HEADER` |
| `UNKNOWN` | [DOWNLINK_LISTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWNLINK_LISTS.agc) | 69 | p. 193 | `HEADER` |
| `SPARE` | [DOWNLINK_LISTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWNLINK_LISTS.agc) | 70 | p. 193 | `HEADER` |
| `LOWIDCOD` | [DOWNLINK_LISTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWNLINK_LISTS.agc) | 71 | p. 193 | `HEADER` |
| `NOMDNLST` | [DOWNLINK_LISTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWNLINK_LISTS.agc) | 73 | p. 193 | `HEADER` |
| `AGSLIST` | [DOWNLINK_LISTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWNLINK_LISTS.agc) | 75 | p. 193 | `HEADER` |
| `UPDNLIST` | [DOWNLINK_LISTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWNLINK_LISTS.agc) | 77 | p. 193 | `HEADER` |
| `LMORBMDL` | [DOWNLINK_LISTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWNLINK_LISTS.agc) | 84 | p. 194 | `HEADER` |
| `LMORBM01` | [DOWNLINK_LISTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWNLINK_LISTS.agc) | 121 | p. 194 | `HEADER` |
| `LMORBM02` | [DOWNLINK_LISTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWNLINK_LISTS.agc) | 129 | p. 194 | `HEADER` |
| `LMORBM03` | [DOWNLINK_LISTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWNLINK_LISTS.agc) | 138 | p. 195 | `HEADER` |
| `LMORBM04` | [DOWNLINK_LISTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWNLINK_LISTS.agc) | 146 | p. 195 | `HEADER` |
| `LMORBM05` | [DOWNLINK_LISTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWNLINK_LISTS.agc) | 150 | p. 195 | `HEADER` |
| `LMORBM06` | [DOWNLINK_LISTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWNLINK_LISTS.agc) | 160 | p. 195 | `HEADER` |
| `LMCSTADL` | [DOWNLINK_LISTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWNLINK_LISTS.agc) | 170 | p. 196 | `HEADER` |
| `LMCSTA01` | [DOWNLINK_LISTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWNLINK_LISTS.agc) | 200 | p. 196 | `HEADER` |
| `LMCSTA02` | [DOWNLINK_LISTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWNLINK_LISTS.agc) | 201 | p. 196 | `HEADER` |
| `LMCSTA03` | [DOWNLINK_LISTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWNLINK_LISTS.agc) | 202 | p. 196 | `HEADER` |
| `LMCSTA04` | [DOWNLINK_LISTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWNLINK_LISTS.agc) | 203 | p. 196 | `HEADER` |
| `LMCSTA05` | [DOWNLINK_LISTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWNLINK_LISTS.agc) | 204 | p. 196 | `HEADER` |
| `LMCSTA06` | [DOWNLINK_LISTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWNLINK_LISTS.agc) | 206 | p. 196 | `HEADER` |
| `LMCSTA07` | [DOWNLINK_LISTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWNLINK_LISTS.agc) | 208 | p. 196 | `HEADER` |
| `LMRENDDL` | [DOWNLINK_LISTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWNLINK_LISTS.agc) | 220 | p. 198 | `HEADER` |
| `LMREND01` | [DOWNLINK_LISTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWNLINK_LISTS.agc) | 260 | p. 198 | `HEADER` |
| `LMREND02` | [DOWNLINK_LISTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWNLINK_LISTS.agc) | 261 | p. 198 | `HEADER` |
| `AGSINIT` | [AGS_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGS_INITIALIZATION.agc) | 82 | p. 206 | `HEADER` |
| `NEWAGS` | [AGS_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGS_INITIALIZATION.agc) | 91 | p. 207 | `HEADER` |
| `REDSPTEM` | [AGS_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGS_INITIALIZATION.agc) | 95 | p. 207 | `HEADER` |
| `AGSDISPK` | [AGS_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGS_INITIALIZATION.agc) | 98 | p. 207 | `HEADER` |
| `AGSVCALC` | [AGS_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGS_INITIALIZATION.agc) | 113 | p. 207 | `HEADER` |
| `CKSTALL` | [AGS_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGS_INITIALIZATION.agc) | 158 | p. 208 | `HEADER` |
| `AGSEND` | [AGS_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGS_INITIALIZATION.agc) | 172 | p. 208 | `HEADER` |
| `SCALEVEC` | [AGS_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGS_INITIALIZATION.agc) | 182 | p. 208 | `HEADER` |
| `LAGSLIST` | [AGS_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGS_INITIALIZATION.agc) | 214 | p. 209 | `HEADER` |
| `V01N14` | [AGS_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGS_INITIALIZATION.agc) | 215 | p. 209 | `HEADER` |
| `V50N00A` | [AGS_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGS_INITIALIZATION.agc) | 216 | p. 209 | `HEADER` |
| `V00N25` | [AGS_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGS_INITIALIZATION.agc) | 217 | p. 209 | `HEADER` |
| `V06N16` | [AGS_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGS_INITIALIZATION.agc) | 218 | p. 209 | `HEADER` |
| `V00N34` | [AGS_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGS_INITIALIZATION.agc) | 219 | p. 209 | `HEADER` |
| `V50N16` | [AGS_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGS_INITIALIZATION.agc) | 220 | p. 209 | `HEADER` |
| `TSCALE` | [AGS_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGS_INITIALIZATION.agc) | 221 | p. 209 | `HEADER` |
| `20SEC` | [AGS_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGS_INITIALIZATION.agc) | 222 | p. 209 | `HEADER` |
| `RSCALE` | [AGS_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGS_INITIALIZATION.agc) | 223 | p. 209 | `HEADER` |
| `VSCALE` | [AGS_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGS_INITIALIZATION.agc) | 224 | p. 209 | `HEADER` |
| `AGSRND1` | [AGS_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGS_INITIALIZATION.agc) | 225 | p. 209 | `HEADER` |
| `AGSRND2` | [AGS_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGS_INITIALIZATION.agc) | 228 | p. 209 | `HEADER` |
| `SLAP1` | [FRESH_START_AND_RESTART.agc](../../../../reference/source/agc/virtualagc-Luminary099/FRESH_START_AND_RESTART.agc) | 47 | p. 211 | `HEADER` |
| `STARTSW` | [FRESH_START_AND_RESTART.agc](../../../../reference/source/agc/virtualagc-Luminary099/FRESH_START_AND_RESTART.agc) | 50 | p. 211 | `HEADER` |
| `STARTSIM` | [FRESH_START_AND_RESTART.agc](../../../../reference/source/agc/virtualagc-Luminary099/FRESH_START_AND_RESTART.agc) | 51 | p. 211 | `HEADER` |
| `SIM2CADR` | [FRESH_START_AND_RESTART.agc](../../../../reference/source/agc/virtualagc-Luminary099/FRESH_START_AND_RESTART.agc) | 53 | p. 211 | `HEADER` |
| `SKIPSIM` | [FRESH_START_AND_RESTART.agc](../../../../reference/source/agc/virtualagc-Luminary099/FRESH_START_AND_RESTART.agc) | 56 | p. 211 | `HEADER` |
| `DOFSTART` | [FRESH_START_AND_RESTART.agc](../../../../reference/source/agc/virtualagc-Luminary099/FRESH_START_AND_RESTART.agc) | 74 | p. 211 | `HEADER` |
| `DOFSTRT1` | [FRESH_START_AND_RESTART.agc](../../../../reference/source/agc/virtualagc-Luminary099/FRESH_START_AND_RESTART.agc) | 80 | p. 211 | `HEADER` |
| `ENDRSTRT` | [FRESH_START_AND_RESTART.agc](../../../../reference/source/agc/virtualagc-Luminary099/FRESH_START_AND_RESTART.agc) | 186 | p. 213 | `HEADER` |
| `MR.KLEAN` | [FRESH_START_AND_RESTART.agc](../../../../reference/source/agc/virtualagc-Luminary099/FRESH_START_AND_RESTART.agc) | 189 | p. 213 | `HEADER` |
| `POOKLEAN` | [FRESH_START_AND_RESTART.agc](../../../../reference/source/agc/virtualagc-Luminary099/FRESH_START_AND_RESTART.agc) | 194 | p. 214 | `HEADER` |
| `V37KLEAN` | [FRESH_START_AND_RESTART.agc](../../../../reference/source/agc/virtualagc-Luminary099/FRESH_START_AND_RESTART.agc) | 197 | p. 214 | `HEADER` |
| `GOPROG` | [FRESH_START_AND_RESTART.agc](../../../../reference/source/agc/virtualagc-Luminary099/FRESH_START_AND_RESTART.agc) | 215 | p. 215 | `HEADER` |
| `BUTTONS` | [FRESH_START_AND_RESTART.agc](../../../../reference/source/agc/virtualagc-Luminary099/FRESH_START_AND_RESTART.agc) | 228 | p. 215 | `HEADER` |
| `DORSTART` | [FRESH_START_AND_RESTART.agc](../../../../reference/source/agc/virtualagc-Luminary099/FRESH_START_AND_RESTART.agc) | 256 | p. 215 | `HEADER` |
| `SETINFL` | [FRESH_START_AND_RESTART.agc](../../../../reference/source/agc/virtualagc-Luminary099/FRESH_START_AND_RESTART.agc) | 258 | p. 215 | `HEADER` |
| `ENEMA` | [FRESH_START_AND_RESTART.agc](../../../../reference/source/agc/virtualagc-Luminary099/FRESH_START_AND_RESTART.agc) | 290 | p. 216 | `HEADER` |
| `GOPROG2` | [FRESH_START_AND_RESTART.agc](../../../../reference/source/agc/virtualagc-Luminary099/FRESH_START_AND_RESTART.agc) | 293 | p. 216 | `HEADER` |
| `GOPROG2A` | [FRESH_START_AND_RESTART.agc](../../../../reference/source/agc/virtualagc-Luminary099/FRESH_START_AND_RESTART.agc) | 294 | p. 216 | `HEADER` |
| `GOPROG3` | [FRESH_START_AND_RESTART.agc](../../../../reference/source/agc/virtualagc-Luminary099/FRESH_START_AND_RESTART.agc) | 299 | p. 216 | `HEADER` |
| `PCLOOP` | [FRESH_START_AND_RESTART.agc](../../../../reference/source/agc/virtualagc-Luminary099/FRESH_START_AND_RESTART.agc) | 300 | p. 216 | `HEADER` |
| `NXTRST` | [FRESH_START_AND_RESTART.agc](../../../../reference/source/agc/virtualagc-Luminary099/FRESH_START_AND_RESTART.agc) | 333 | p. 217 | `HEADER` |
| `PACTIVE` | [FRESH_START_AND_RESTART.agc](../../../../reference/source/agc/virtualagc-Luminary099/FRESH_START_AND_RESTART.agc) | 340 | p. 217 | `HEADER` |
| `PINACT` | [FRESH_START_AND_RESTART.agc](../../../../reference/source/agc/virtualagc-Luminary099/FRESH_START_AND_RESTART.agc) | 346 | p. 217 | `HEADER` |
| `PTBAD` | [FRESH_START_AND_RESTART.agc](../../../../reference/source/agc/virtualagc-Luminary099/FRESH_START_AND_RESTART.agc) | 356 | p. 217 | `HEADER` |
| `STIKSTRT` | [FRESH_START_AND_RESTART.agc](../../../../reference/source/agc/virtualagc-Luminary099/FRESH_START_AND_RESTART.agc) | 367 | p. 218 | `HEADER` |
| `PRDTTAB` | [RESTART_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTART_TABLES.agc) | 94 | p. 239 | `HEADER` |
| `CADRTAB` | [RESTART_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTART_TABLES.agc) | 95 | p. 239 | `HEADER` |
| `SIZETAB` | [RESTART_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTART_TABLES.agc) | 99 | p. 239 | `HEADER` |
| `1.2SPOT` | [RESTART_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTART_TABLES.agc) | 111 | p. 239 | `HEADER` |
| `1.3SPOT` | [RESTART_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTART_TABLES.agc) | 121 | p. 239 | `HEADER` |
| `2.2SPOT` | [RESTART_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTART_TABLES.agc) | 127 | p. 239 | `HEADER` |
| `2.3SPOT` | [RESTART_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTART_TABLES.agc) | 131 | p. 239 | `HEADER` |
| `2.5SPOT` | [RESTART_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTART_TABLES.agc) | 138 | p. 240 | `HEADER` |
| `2.7SPOT` | [RESTART_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTART_TABLES.agc) | 142 | p. 240 | `HEADER` |
| `2.11SPOT` | [RESTART_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTART_TABLES.agc) | 146 | p. 240 | `HEADER` |
| `2.13SPOT` | [RESTART_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTART_TABLES.agc) | 150 | p. 240 | `HEADER` |
| `2.15SPOT` | [RESTART_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTART_TABLES.agc) | 154 | p. 240 | `HEADER` |
| `2.17SPOT` | [RESTART_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTART_TABLES.agc) | 158 | p. 240 | `HEADER` |
| `2.21SPOT` | [RESTART_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTART_TABLES.agc) | 162 | p. 240 | `HEADER` |
| `3.2SPOT` | [RESTART_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTART_TABLES.agc) | 168 | p. 240 | `HEADER` |
| `3.3SPOT` | [RESTART_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTART_TABLES.agc) | 172 | p. 240 | `HEADER` |
| `3.5SPOT` | [RESTART_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTART_TABLES.agc) | 176 | p. 240 | `HEADER` |
| `4.2SPOT` | [RESTART_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTART_TABLES.agc) | 182 | p. 240 | `HEADER` |
| `4.3SPOT` | [RESTART_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTART_TABLES.agc) | 194 | p. 241 | `HEADER` |
| `4.5SPOT` | [RESTART_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTART_TABLES.agc) | 198 | p. 241 | `HEADER` |
| `4.7SPOT` | [RESTART_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTART_TABLES.agc) | 202 | p. 241 | `HEADER` |
| `4.11SPOT` | [RESTART_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTART_TABLES.agc) | 206 | p. 241 | `HEADER` |
| `4.13SPOT` | [RESTART_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTART_TABLES.agc) | 210 | p. 241 | `HEADER` |
| `4.15SPOT` | [RESTART_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTART_TABLES.agc) | 214 | p. 241 | `HEADER` |
| `4.17SPOT` | [RESTART_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTART_TABLES.agc) | 218 | p. 241 | `HEADER` |
| `AOTMARK` | [AOTMARK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOTMARK.agc) | 46 | p. 244 | `HEADER` |
| `EXTVBCHK` | [AOTMARK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOTMARK.agc) | 53 | p. 244 | `HEADER` |
| `MKVAC` | [AOTMARK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOTMARK.agc) | 60 | p. 244 | `HEADER` |
| `MKVACFND` | [AOTMARK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOTMARK.agc) | 74 | p. 244 | `HEADER` |
| `MKABORT` | [AOTMARK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOTMARK.agc) | 89 | p. 245 | `HEADER` |
| `MKRELEAS` | [AOTMARK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOTMARK.agc) | 93 | p. 245 | `HEADER` |
| `KILLAOT` | [AOTMARK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOTMARK.agc) | 104 | p. 246 | `HEADER` |
| `GETDAT` | [AOTMARK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOTMARK.agc) | 107 | p. 246 | `HEADER` |
| `ENTERDAT` | [AOTMARK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOTMARK.agc) | 117 | p. 246 | `HEADER` |
| `DODAT` | [AOTMARK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOTMARK.agc) | 119 | p. 246 | `HEADER` |
| `CODE7` | [AOTMARK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOTMARK.agc) | 134 | p. 246 | `HEADER` |
| `CODE1TO6` | [AOTMARK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOTMARK.agc) | 148 | p. 246 | `HEADER` |
| `COASCODE` | [AOTMARK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOTMARK.agc) | 163 | p. 247 | `HEADER` |
| `OPTAXIS` | [AOTMARK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOTMARK.agc) | 181 | p. 248 | `HEADER` |
| `OANB` | [AOTMARK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOTMARK.agc) | 222 | p. 249 | `HEADER` |
| `SURFSTAR` | [AOTMARK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOTMARK.agc) | 269 | p. 250 | `HEADER` |
| `JUSTZY` | [AOTMARK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOTMARK.agc) | 278 | p. 250 | `HEADER` |
| `JUSTOA` | [AOTMARK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOTMARK.agc) | 303 | p. 250 | `HEADER` |
| `ABOUTONE` | [AOTMARK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOTMARK.agc) | 308 | p. 251 | `HEADER` |
| `DP1/12` | [AOTMARK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOTMARK.agc) | 310 | p. 251 | `HEADER` |
| `YZCHK` | [AOTMARK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOTMARK.agc) | 315 | p. 251 | `HEADER` |
| `YSZERO` | [AOTMARK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOTMARK.agc) | 321 | p. 251 | `HEADER` |
| `GETMKS` | [AOTMARK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOTMARK.agc) | 328 | p. 252 | `HEADER` |
| `PASTIT` | [AOTMARK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOTMARK.agc) | 335 | p. 252 | `HEADER` |
| `MARKCHEX` | [AOTMARK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOTMARK.agc) | 342 | p. 252 | `HEADER` |
| `GOEXTVB` | [EXTENDED_VERBS.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXTENDED_VERBS.agc) | 60 | p. 262 | `HEADER` |
| `LST2FAN` | [EXTENDED_VERBS.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXTENDED_VERBS.agc) | 63 | p. 262 | `HEADER` |
| `VERB69` | [EXTENDED_VERBS.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXTENDED_VERBS.agc) | 93 | p. 262 | `HEADER` |
| `TESTXACT` | [EXTENDED_VERBS.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXTENDED_VERBS.agc) | 129 | p. 263 | `HEADER` |
| `SETXTACT` | [EXTENDED_VERBS.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXTENDED_VERBS.agc) | 136 | p. 263 | `HEADER` |
| `XACTALM` | [EXTENDED_VERBS.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXTENDED_VERBS.agc) | 147 | p. 263 | `HEADER` |
| `TERMEXTV` | [EXTENDED_VERBS.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXTENDED_VERBS.agc) | 150 | p. 263 | `HEADER` |
| `ENDEXTVB` | [EXTENDED_VERBS.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXTENDED_VERBS.agc) | 152 | p. 264 | `HEADER` |
| `XACT0` | [EXTENDED_VERBS.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXTENDED_VERBS.agc) | 154 | p. 264 | `HEADER` |
| `ALM/END` | [EXTENDED_VERBS.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXTENDED_VERBS.agc) | 157 | p. 264 | `HEADER` |
| `GOPIN` | [EXTENDED_VERBS.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXTENDED_VERBS.agc) | 158 | p. 264 | `HEADER` |
| `CHKPOOH` | [EXTENDED_VERBS.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXTENDED_VERBS.agc) | 161 | p. 264 | `HEADER` |
| `OC24100` | [EXTENDED_VERBS.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXTENDED_VERBS.agc) | 166 | p. 264 | `HEADER` |
| `VBZERO` | [EXTENDED_VERBS.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXTENDED_VERBS.agc) | 179 | p. 265 | `HEADER` |
| `IMUZEROK` | [EXTENDED_VERBS.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXTENDED_VERBS.agc) | 182 | p. 265 | `HEADER` |
| `RRZEROK` | [EXTENDED_VERBS.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXTENDED_VERBS.agc) | 192 | p. 265 | `HEADER` |
| `RWAITK` | [EXTENDED_VERBS.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXTENDED_VERBS.agc) | 196 | p. 265 | `HEADER` |
| `LRPOS2K` | [EXTENDED_VERBS.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXTENDED_VERBS.agc) | 209 | p. 265 | `HEADER` |
| `LRP2ALM` | [EXTENDED_VERBS.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXTENDED_VERBS.agc) | 217 | p. 265 | `HEADER` |
| `DAPATTER` | [EXTENDED_VERBS.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXTENDED_VERBS.agc) | 224 | p. 266 | `HEADER` |
| `TOTATTER` | [EXTENDED_VERBS.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXTENDED_VERBS.agc) | 230 | p. 266 | `HEADER` |
| `VBCOARK` | [EXTENDED_VERBS.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXTENDED_VERBS.agc) | 277 | p. 267 | `HEADER` |
| `OP/INERT` | [EXTENDED_VERBS.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXTENDED_VERBS.agc) | 283 | p. 267 | `HEADER` |
| `RRIMUDIF` | [EXTENDED_VERBS.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXTENDED_VERBS.agc) | 295 | p. 268 | `HEADER` |
| `IMUCOARK` | [EXTENDED_VERBS.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXTENDED_VERBS.agc) | 296 | p. 268 | `HEADER` |
| `LODNNTAB` | [PINBALL_NOUN_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_NOUN_TABLES.agc) | 164 | p. 304 | `HEADER` |
| `LODMIXNN` | [PINBALL_NOUN_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_NOUN_TABLES.agc) | 178 | p. 304 | `HEADER` |
| `LODNLV` | [PINBALL_NOUN_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_NOUN_TABLES.agc) | 192 | p. 304 | `HEADER` |
| `MIXCON` | [PINBALL_NOUN_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_NOUN_TABLES.agc) | 195 | p. 304 | `HEADER` |
| `GTSFOUT` | [PINBALL_NOUN_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_NOUN_TABLES.agc) | 199 | p. 304 | `HEADER` |
| `SFCOM` | [PINBALL_NOUN_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_NOUN_TABLES.agc) | 204 | p. 305 | `HEADER` |
| `GTSFIN` | [PINBALL_NOUN_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_NOUN_TABLES.agc) | 209 | p. 305 | `HEADER` |
| `NNADTAB` | [PINBALL_NOUN_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_NOUN_TABLES.agc) | 216 | p. 305 | `HEADER` |
| `NNTYPTAB` | [PINBALL_NOUN_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_NOUN_TABLES.agc) | 393 | p. 308 | `HEADER` |
| `SFINTAB` | [PINBALL_NOUN_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_NOUN_TABLES.agc) | 540 | p. 311 | `HEADER` |
| `SFOUTAB` | [PINBALL_NOUN_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_NOUN_TABLES.agc) | 601 | p. 312 | `HEADER` |
| `IDADDTAB` | [PINBALL_NOUN_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_NOUN_TABLES.agc) | 663 | p. 314 | `HEADER` |
| `RUTMXTAB` | [PINBALL_NOUN_TABLES.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_NOUN_TABLES.agc) | 850 | p. 317 | `HEADER` |
| `SVDWN2` | [LEM_GEOMETRY.agc](../../../../reference/source/agc/virtualagc-Luminary099/LEM_GEOMETRY.agc) | 61 | p. 320 | `HEADER` |
| `SVDWN1` | [LEM_GEOMETRY.agc](../../../../reference/source/agc/virtualagc-Luminary099/LEM_GEOMETRY.agc) | 82 | p. 321 | `HEADER` |
| `RRANGLES` | [LEM_GEOMETRY.agc](../../../../reference/source/agc/virtualagc-Luminary099/LEM_GEOMETRY.agc) | 112 | p. 322 | `HEADER` |
| `RRNB` | [LEM_GEOMETRY.agc](../../../../reference/source/agc/virtualagc-Luminary099/LEM_GEOMETRY.agc) | 171 | p. 324 | `HEADER` |
| `RRNB1` | [LEM_GEOMETRY.agc](../../../../reference/source/agc/virtualagc-Luminary099/LEM_GEOMETRY.agc) | 183 | p. 324 | `HEADER` |
| `RRNBMPAC` | [LEM_GEOMETRY.agc](../../../../reference/source/agc/virtualagc-Luminary099/LEM_GEOMETRY.agc) | 196 | p. 324 | `HEADER` |
| `1/PIPA` | [IMU_COMPENSATION_PACKAGE.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_COMPENSATION_PACKAGE.agc) | 42 | p. 326 | `HEADER` |
| `1/PIPA1` | [IMU_COMPENSATION_PACKAGE.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_COMPENSATION_PACKAGE.agc) | 51 | p. 326 | `HEADER` |
| `IRIGCOMP` | [IMU_COMPENSATION_PACKAGE.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_COMPENSATION_PACKAGE.agc) | 89 | p. 328 | `HEADER` |
| `IRIG1` | [IMU_COMPENSATION_PACKAGE.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_COMPENSATION_PACKAGE.agc) | 117 | p. 328 | `HEADER` |
| `IRIGX` | [IMU_COMPENSATION_PACKAGE.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_COMPENSATION_PACKAGE.agc) | 122 | p. 329 | `HEADER` |
| `IRIGY` | [IMU_COMPENSATION_PACKAGE.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_COMPENSATION_PACKAGE.agc) | 144 | p. 329 | `HEADER` |
| `IRIGZ` | [IMU_COMPENSATION_PACKAGE.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_COMPENSATION_PACKAGE.agc) | 166 | p. 329 | `HEADER` |
| `GCOMPSUB` | [IMU_COMPENSATION_PACKAGE.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_COMPENSATION_PACKAGE.agc) | 190 | p. 331 | `HEADER` |
| `DRIFTSUB` | [IMU_COMPENSATION_PACKAGE.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_COMPENSATION_PACKAGE.agc) | 219 | p. 332 | `HEADER` |
| `DRFTSUB2` | [IMU_COMPENSATION_PACKAGE.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_COMPENSATION_PACKAGE.agc) | 238 | p. 332 | `HEADER` |
| `1/GYRO` | [IMU_COMPENSATION_PACKAGE.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_COMPENSATION_PACKAGE.agc) | 252 | p. 333 | `HEADER` |
| `LGCOMP` | [IMU_COMPENSATION_PACKAGE.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_COMPENSATION_PACKAGE.agc) | 273 | p. 333 | `HEADER` |
| `GCOMP1` | [IMU_COMPENSATION_PACKAGE.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_COMPENSATION_PACKAGE.agc) | 282 | p. 333 | `HEADER` |
| `COMPCHK` | [IMU_COMPENSATION_PACKAGE.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_COMPENSATION_PACKAGE.agc) | 295 | p. 333 | `HEADER` |
| `NBDONLY` | [IMU_COMPENSATION_PACKAGE.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_COMPENSATION_PACKAGE.agc) | 299 | p. 334 | `HEADER` |
| `NBD2` | [IMU_COMPENSATION_PACKAGE.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_COMPENSATION_PACKAGE.agc) | 324 | p. 334 | `HEADER` |
| `NBD3` | [IMU_COMPENSATION_PACKAGE.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_COMPENSATION_PACKAGE.agc) | 329 | p. 334 | `HEADER` |
| `FBIASSUB` | [IMU_COMPENSATION_PACKAGE.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_COMPENSATION_PACKAGE.agc) | 370 | p. 336 | `HEADER` |
| `LASTBIAS` | [IMU_COMPENSATION_PACKAGE.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_COMPENSATION_PACKAGE.agc) | 389 | p. 336 | `HEADER` |
| `GCOMPZER` | [IMU_COMPENSATION_PACKAGE.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_COMPENSATION_PACKAGE.agc) | 407 | p. 336 | `HEADER` |
| `V89CALL` | [R63.agc](../../../../reference/source/agc/virtualagc-Luminary099/R63.agc) | 93 | p. 339 | `HEADER` |
| `V89RECL` | [R63.agc](../../../../reference/source/agc/virtualagc-Luminary099/R63.agc) | 105 | p. 339 | `HEADER` |
| `ALINEX` | [R63.agc](../../../../reference/source/agc/virtualagc-Luminary099/R63.agc) | 130 | p. 339 | `HEADER` |
| `V89CALL1` | [R63.agc](../../../../reference/source/agc/virtualagc-Luminary099/R63.agc) | 134 | p. 340 | `HEADER` |
| `ALINEZ` | [R63.agc](../../../../reference/source/agc/virtualagc-Luminary099/R63.agc) | 152 | p. 340 | `HEADER` |
| `VB04N12` | [R63.agc](../../../../reference/source/agc/virtualagc-Luminary099/R63.agc) | 157 | p. 340 | `HEADER` |
| `VB06N18` | [R63.agc](../../../../reference/source/agc/virtualagc-Luminary099/R63.agc) | 158 | p. 340 | `HEADER` |
| `DP1MIN` | [R63.agc](../../../../reference/source/agc/virtualagc-Luminary099/R63.agc) | 160 | p. 341 | `HEADER` |
| `KALCMAN3` | [ATTITUDE_MANEUVER_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ATTITUDE_MANEUVER_ROUTINE.agc) | 435 | p. 351 | `HEADER` |
| `SECAD` | [ATTITUDE_MANEUVER_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ATTITUDE_MANEUVER_ROUTINE.agc) | 454 | p. 351 | `HEADER` |
| `CHECKMAX` | [ATTITUDE_MANEUVER_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ATTITUDE_MANEUVER_ROUTINE.agc) | 518 | p. 352 | `HEADER` |
| `ALTCALC` | [ATTITUDE_MANEUVER_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ATTITUDE_MANEUVER_ROUTINE.agc) | 529 | p. 353 | `HEADER` |
| `COFMAXGO` | [ATTITUDE_MANEUVER_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ATTITUDE_MANEUVER_ROUTINE.agc) | 572 | p. 353 | `HEADER` |
| `COMP12` | [ATTITUDE_MANEUVER_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ATTITUDE_MANEUVER_ROUTINE.agc) | 584 | p. 354 | `HEADER` |
| `METHOD2` | [ATTITUDE_MANEUVER_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ATTITUDE_MANEUVER_ROUTINE.agc) | 590 | p. 354 | `HEADER` |
| `U2POS` | [ATTITUDE_MANEUVER_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ATTITUDE_MANEUVER_ROUTINE.agc) | 596 | p. 354 | `HEADER` |
| `OKU21` | [ATTITUDE_MANEUVER_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ATTITUDE_MANEUVER_ROUTINE.agc) | 602 | p. 354 | `HEADER` |
| `METHOD1` | [ATTITUDE_MANEUVER_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ATTITUDE_MANEUVER_ROUTINE.agc) | 610 | p. 354 | `HEADER` |
| `U1POS` | [ATTITUDE_MANEUVER_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ATTITUDE_MANEUVER_ROUTINE.agc) | 616 | p. 354 | `HEADER` |
| `OKU12` | [ATTITUDE_MANEUVER_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ATTITUDE_MANEUVER_ROUTINE.agc) | 622 | p. 354 | `HEADER` |
| `METHOD3` | [ATTITUDE_MANEUVER_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ATTITUDE_MANEUVER_ROUTINE.agc) | 631 | p. 355 | `HEADER` |
| `U3POS` | [ATTITUDE_MANEUVER_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ATTITUDE_MANEUVER_ROUTINE.agc) | 637 | p. 355 | `HEADER` |
| `OKU31` | [ATTITUDE_MANEUVER_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ATTITUDE_MANEUVER_ROUTINE.agc) | 643 | p. 355 | `HEADER` |
| `MXM3` | [ATTITUDE_MANEUVER_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ATTITUDE_MANEUVER_ROUTINE.agc) | 660 | p. 356 | `HEADER` |
| `TRANSPOS` | [ATTITUDE_MANEUVER_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ATTITUDE_MANEUVER_ROUTINE.agc) | 675 | p. 356 | `HEADER` |
| `TRNSPSPD` | [ATTITUDE_MANEUVER_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ATTITUDE_MANEUVER_ROUTINE.agc) | 682 | p. 356 | `HEADER` |
| `MINANG` | [ATTITUDE_MANEUVER_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ATTITUDE_MANEUVER_ROUTINE.agc) | 711 | p. 357 | `HEADER` |
| `MAXANG` | [ATTITUDE_MANEUVER_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ATTITUDE_MANEUVER_ROUTINE.agc) | 713 | p. 357 | `HEADER` |
| `K3S1` | [ATTITUDE_MANEUVER_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ATTITUDE_MANEUVER_ROUTINE.agc) | 722 | p. 357 | `HEADER` |
| `K4SQ` | [ATTITUDE_MANEUVER_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ATTITUDE_MANEUVER_ROUTINE.agc) | 726 | p. 357 | `HEADER` |
| `SNGLCD` | [ATTITUDE_MANEUVER_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ATTITUDE_MANEUVER_ROUTINE.agc) | 728 | p. 357 | `HEADER` |
| `CNGL` | [ATTITUDE_MANEUVER_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ATTITUDE_MANEUVER_ROUTINE.agc) | 730 | p. 357 | `HEADER` |
| `LOCKANGL` | [ATTITUDE_MANEUVER_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ATTITUDE_MANEUVER_ROUTINE.agc) | 732 | p. 357 | `HEADER` |
| `LOCSKIRT` | [GIMBAL_LOCK_AVOIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/GIMBAL_LOCK_AVOIDANCE.agc) | 41 | p. 364 | `HEADER` |
| `NOGIMLOC` | [GIMBAL_LOCK_AVOIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/GIMBAL_LOCK_AVOIDANCE.agc) | 43 | p. 364 | `HEADER` |
| `WCALC` | [GIMBAL_LOCK_AVOIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/GIMBAL_LOCK_AVOIDANCE.agc) | 45 | p. 364 | `HEADER` |
| `ARATE` | [GIMBAL_LOCK_AVOIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/GIMBAL_LOCK_AVOIDANCE.agc) | 69 | p. 364 | `HEADER` |
| `ANGLTIME` | [GIMBAL_LOCK_AVOIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/GIMBAL_LOCK_AVOIDANCE.agc) | 77 | p. 364 | `HEADER` |
| `NEWDELHI` | [KALCMANU_STEERING.agc](../../../../reference/source/agc/virtualagc-Luminary099/KALCMANU_STEERING.agc) | 44 | p. 365 | `HEADER` |
| `NEWANGL` | [KALCMANU_STEERING.agc](../../../../reference/source/agc/virtualagc-Luminary099/KALCMANU_STEERING.agc) | 48 | p. 365 | `HEADER` |
| `INCRDCDU` | [KALCMANU_STEERING.agc](../../../../reference/source/agc/virtualagc-Luminary099/KALCMANU_STEERING.agc) | 70 | p. 365 | `HEADER` |
| `TMANUCHK` | [KALCMANU_STEERING.agc](../../../../reference/source/agc/virtualagc-Luminary099/KALCMANU_STEERING.agc) | 101 | p. 366 | `HEADER` |
| `MANUSTAL` | [KALCMANU_STEERING.agc](../../../../reference/source/agc/virtualagc-Luminary099/KALCMANU_STEERING.agc) | 104 | p. 366 | `HEADER` |
| `TIMECHK` | [KALCMANU_STEERING.agc](../../../../reference/source/agc/virtualagc-Luminary099/KALCMANU_STEERING.agc) | 112 | p. 366 | `HEADER` |
| `MANUOFF` | [KALCMANU_STEERING.agc](../../../../reference/source/agc/virtualagc-Luminary099/KALCMANU_STEERING.agc) | 126 | p. 366 | `HEADER` |
| `2NDRETRN` | [KALCMANU_STEERING.agc](../../../../reference/source/agc/virtualagc-Luminary099/KALCMANU_STEERING.agc) | 130 | p. 366 | `HEADER` |
| `DT/TAU` | [KALCMANU_STEERING.agc](../../../../reference/source/agc/virtualagc-Luminary099/KALCMANU_STEERING.agc) | 133 | p. 366 | `HEADER` |
| `MANUSTAT` | [KALCMANU_STEERING.agc](../../../../reference/source/agc/virtualagc-Luminary099/KALCMANU_STEERING.agc) | 135 | p. 366 | `HEADER` |
| `RATEBIAS` | [KALCMANU_STEERING.agc](../../../../reference/source/agc/virtualagc-Luminary099/KALCMANU_STEERING.agc) | 145 | p. 367 | `HEADER` |
| `ONESEK` | [KALCMANU_STEERING.agc](../../../../reference/source/agc/virtualagc-Luminary099/KALCMANU_STEERING.agc) | 173 | p. 367 | `HEADER` |
| `BIASCALE` | [KALCMANU_STEERING.agc](../../../../reference/source/agc/virtualagc-Luminary099/KALCMANU_STEERING.agc) | 176 | p. 367 | `HEADER` |
| `CONTMANU` | [KALCMANU_STEERING.agc](../../../../reference/source/agc/virtualagc-Luminary099/KALCMANU_STEERING.agc) | 178 | p. 367 | `HEADER` |
| `MANUCALL` | [KALCMANU_STEERING.agc](../../../../reference/source/agc/virtualagc-Luminary099/KALCMANU_STEERING.agc) | 185 | p. 367 | `HEADER` |
| `UPDTCALL` | [KALCMANU_STEERING.agc](../../../../reference/source/agc/virtualagc-Luminary099/KALCMANU_STEERING.agc) | 194 | p. 368 | `HEADER` |
| `MANUSTOP` | [KALCMANU_STEERING.agc](../../../../reference/source/agc/virtualagc-Luminary099/KALCMANU_STEERING.agc) | 204 | p. 369 | `HEADER` |
| `ENDROLL` | [KALCMANU_STEERING.agc](../../../../reference/source/agc/virtualagc-Luminary099/KALCMANU_STEERING.agc) | 215 | p. 369 | `HEADER` |
| `GOODMANU` | [KALCMANU_STEERING.agc](../../../../reference/source/agc/virtualagc-Luminary099/KALCMANU_STEERING.agc) | 221 | p. 369 | `HEADER` |
| `E/BKCALL` | [SYSTEM_TEST_STANDARD_LEAD_INS.agc](../../../../reference/source/agc/virtualagc-Luminary099/SYSTEM_TEST_STANDARD_LEAD_INS.agc) | 63 | p. 370 | `HEADER` |
| `E/SWITCH` | [SYSTEM_TEST_STANDARD_LEAD_INS.agc](../../../../reference/source/agc/virtualagc-Luminary099/SYSTEM_TEST_STANDARD_LEAD_INS.agc) | 77 | p. 370 | `HEADER` |
| `E/CALL` | [SYSTEM_TEST_STANDARD_LEAD_INS.agc](../../../../reference/source/agc/virtualagc-Luminary099/SYSTEM_TEST_STANDARD_LEAD_INS.agc) | 90 | p. 371 | `HEADER` |
| `E/JOBWAK` | [SYSTEM_TEST_STANDARD_LEAD_INS.agc](../../../../reference/source/agc/virtualagc-Luminary099/SYSTEM_TEST_STANDARD_LEAD_INS.agc) | 127 | p. 372 | `HEADER` |
| `REDO` | [IMU_PERFORMANCE_TESTS_2.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_2.agc) | 54 | p. 373 | `HEADER` |
| `GEOIMUTT` | [IMU_PERFORMANCE_TESTS_2.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_2.agc) | 57 | p. 373 | `HEADER` |
| `IMUBACK` | [IMU_PERFORMANCE_TESTS_2.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_2.agc) | 58 | p. 373 | `HEADER` |
| `NBPOSPL` | [IMU_PERFORMANCE_TESTS_2.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_2.agc) | 63 | p. 373 | `HEADER` |
| `GUESS` | [IMU_PERFORMANCE_TESTS_2.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_2.agc) | 69 | p. 373 | `HEADER` |
| `LATAZCHK` | [IMU_PERFORMANCE_TESTS_2.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_2.agc) | 70 | p. 373 | `HEADER` |
| `POSGMBL` | [IMU_PERFORMANCE_TESTS_2.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_2.agc) | 106 | p. 374 | `HEADER` |
| `GOESTIMS` | [IMU_PERFORMANCE_TESTS_2.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_2.agc) | 130 | p. 374 | `HEADER` |
| `ESTICADR` | [IMU_PERFORMANCE_TESTS_2.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_2.agc) | 133 | p. 374 | `HEADER` |
| `TORQUE` | [IMU_PERFORMANCE_TESTS_2.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_2.agc) | 134 | p. 374 | `HEADER` |
| `PIPACHK` | [IMU_PERFORMANCE_TESTS_2.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_2.agc) | 143 | p. 375 | `HEADER` |
| `PIPATASK` | [IMU_PERFORMANCE_TESTS_2.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_2.agc) | 164 | p. 375 | `HEADER` |
| `STARTPIP` | [IMU_PERFORMANCE_TESTS_2.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_2.agc) | 173 | p. 375 | `HEADER` |
| `PIPJOBB` | [IMU_PERFORMANCE_TESTS_2.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_2.agc) | 180 | p. 375 | `HEADER` |
| `AINGOTN` | [IMU_PERFORMANCE_TESTS_2.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_2.agc) | 208 | p. 376 | `HEADER` |
| `VERTDRFT` | [IMU_PERFORMANCE_TESTS_2.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_2.agc) | 218 | p. 376 | `HEADER` |
| `PON2` | [IMU_PERFORMANCE_TESTS_2.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_2.agc) | 225 | p. 376 | `HEADER` |
| `PON4` | [IMU_PERFORMANCE_TESTS_2.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_2.agc) | 230 | p. 376 | `HEADER` |
| `PON` | [IMU_PERFORMANCE_TESTS_2.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_2.agc) | 234 | p. 376 | `HEADER` |
| `GUESS1` | [IMU_PERFORMANCE_TESTS_2.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_2.agc) | 239 | p. 377 | `HEADER` |
| `VALMIS` | [IMU_PERFORMANCE_TESTS_2.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_2.agc) | 245 | p. 377 | `HEADER` |
| `ENDTEST1` | [IMU_PERFORMANCE_TESTS_2.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_2.agc) | 251 | p. 377 | `HEADER` |
| `OVERFFIX` | [IMU_PERFORMANCE_TESTS_2.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_2.agc) | 258 | p. 378 | `HEADER` |
| `COAALIGN` | [IMU_PERFORMANCE_TESTS_2.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_2.agc) | 263 | p. 378 | `HEADER` |
| `ALIGNCOA` | [IMU_PERFORMANCE_TESTS_2.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_2.agc) | 271 | p. 378 | `HEADER` |
| `ESTIMS` | [IMU_PERFORMANCE_TESTS_4.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_4.agc) | 71 | p. 383 | `HEADER` |
| `VERTSKIP` | [IMU_PERFORMANCE_TESTS_4.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_4.agc) | 100 | p. 383 | `HEADER` |
| `ALLOOP` | [IMU_PERFORMANCE_TESTS_4.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_4.agc) | 104 | p. 384 | `HEADER` |
| `SPECSTS` | [IMU_PERFORMANCE_TESTS_4.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_4.agc) | 133 | p. 384 | `HEADER` |
| `ALFLT` | [IMU_PERFORMANCE_TESTS_4.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_4.agc) | 141 | p. 385 | `HEADER` |
| `NORMLOP` | [IMU_PERFORMANCE_TESTS_4.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_4.agc) | 146 | p. 385 | `HEADER` |
| `ALCGKK` | [IMU_PERFORMANCE_TESTS_4.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_4.agc) | 166 | p. 385 | `HEADER` |
| `ALKCG` | [IMU_PERFORMANCE_TESTS_4.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_4.agc) | 169 | p. 385 | `HEADER` |
| `ALKCG2` | [IMU_PERFORMANCE_TESTS_4.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_4.agc) | 172 | p. 385 | `HEADER` |
| `ALFLT3` | [IMU_PERFORMANCE_TESTS_4.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_4.agc) | 180 | p. 385 | `HEADER` |
| `DELMLP` | [IMU_PERFORMANCE_TESTS_4.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_4.agc) | 182 | p. 385 | `HEADER` |
| `ALILP` | [IMU_PERFORMANCE_TESTS_4.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_4.agc) | 200 | p. 386 | `HEADER` |
| `ALKLP` | [IMU_PERFORMANCE_TESTS_4.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_4.agc) | 207 | p. 386 | `HEADER` |
| `LOOSE` | [IMU_PERFORMANCE_TESTS_4.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_4.agc) | 234 | p. 386 | `HEADER` |
| `BOOP` | [IMU_PERFORMANCE_TESTS_4.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_4.agc) | 257 | p. 387 | `HEADER` |
| `PERFERAS` | [IMU_PERFORMANCE_TESTS_4.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_4.agc) | 271 | p. 387 | `HEADER` |
| `SETUPER1` | [IMU_PERFORMANCE_TESTS_4.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_4.agc) | 292 | p. 388 | `HEADER` |
| `GEOSTRT4` | [IMU_PERFORMANCE_TESTS_4.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_4.agc) | 309 | p. 388 | `HEADER` |
| `SLEEPIE` | [IMU_PERFORMANCE_TESTS_4.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_4.agc) | 317 | p. 388 | `HEADER` |
| `SOMEERRR` | [IMU_PERFORMANCE_TESTS_4.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_4.agc) | 322 | p. 388 | `HEADER` |
| `SOMERR2` | [IMU_PERFORMANCE_TESTS_4.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_4.agc) | 329 | p. 388 | `HEADER` |
| `SCHZEROS` | [IMU_PERFORMANCE_TESTS_4.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_4.agc) | 337 | p. 388 | `HEADER` |
| `ONEDPP` | [IMU_PERFORMANCE_TESTS_4.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_4.agc) | 342 | p. 389 | `HEADER` |
| `INTVAL` | [IMU_PERFORMANCE_TESTS_4.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_4.agc) | 345 | p. 389 | `HEADER` |
| `SOUPLY` | [IMU_PERFORMANCE_TESTS_4.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_PERFORMANCE_TESTS_4.agc) | 349 | p. 389 | `HEADER` |
| `CHARIN` | [PINBALL_GAME__BUTTONS_AND_LIGHTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_GAME__BUTTONS_AND_LIGHTS.agc) | 475 | p. 398 | `HEADER` |
| `CHARIN2` | [PINBALL_GAME__BUTTONS_AND_LIGHTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_GAME__BUTTONS_AND_LIGHTS.agc) | 486 | p. 398 | `HEADER` |
| `ELRCODE1` | [PINBALL_GAME__BUTTONS_AND_LIGHTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_GAME__BUTTONS_AND_LIGHTS.agc) | 524 | p. 399 | `HEADER` |
| `ENTERJMP` | [PINBALL_GAME__BUTTONS_AND_LIGHTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_GAME__BUTTONS_AND_LIGHTS.agc) | 525 | p. 399 | `HEADER` |
| `89TEST` | [PINBALL_GAME__BUTTONS_AND_LIGHTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_GAME__BUTTONS_AND_LIGHTS.agc) | 528 | p. 399 | `HEADER` |
| `NUM` | [PINBALL_GAME__BUTTONS_AND_LIGHTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_GAME__BUTTONS_AND_LIGHTS.agc) | 548 | p. 399 | `HEADER` |
| `ENDNMTST` | [PINBALL_GAME__BUTTONS_AND_LIGHTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_GAME__BUTTONS_AND_LIGHTS.agc) | 591 | p. 400 | `HEADER` |
| `ENDNUM` | [PINBALL_GAME__BUTTONS_AND_LIGHTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_GAME__BUTTONS_AND_LIGHTS.agc) | 599 | p. 400 | `HEADER` |
| `ENDALL` | [PINBALL_GAME__BUTTONS_AND_LIGHTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_GAME__BUTTONS_AND_LIGHTS.agc) | 603 | p. 400 | `HEADER` |
| `MORNUM` | [PINBALL_GAME__BUTTONS_AND_LIGHTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_GAME__BUTTONS_AND_LIGHTS.agc) | 628 | p. 401 | `HEADER` |
| `CRITCON` | [PINBALL_GAME__BUTTONS_AND_LIGHTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_GAME__BUTTONS_AND_LIGHTS.agc) | 632 | p. 401 | `HEADER` |
| `GETINREL` | [PINBALL_GAME__BUTTONS_AND_LIGHTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_GAME__BUTTONS_AND_LIGHTS.agc) | 643 | p. 401 | `HEADER` |
| `INRELTAB` | [PINBALL_GAME__BUTTONS_AND_LIGHTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_GAME__BUTTONS_AND_LIGHTS.agc) | 648 | p. 401 | `HEADER` |
| `VERB` | [PINBALL_GAME__BUTTONS_AND_LIGHTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_GAME__BUTTONS_AND_LIGHTS.agc) | 670 | p. 402 | `HEADER` |
| `NVCOM` | [PINBALL_GAME__BUTTONS_AND_LIGHTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_GAME__BUTTONS_AND_LIGHTS.agc) | 673 | p. 402 | `HEADER` |
| `NOUN` | [PINBALL_GAME__BUTTONS_AND_LIGHTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_GAME__BUTTONS_AND_LIGHTS.agc) | 683 | p. 402 | `HEADER` |
| `NEGSGN` | [PINBALL_GAME__BUTTONS_AND_LIGHTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_GAME__BUTTONS_AND_LIGHTS.agc) | 688 | p. 402 | `HEADER` |
| `BOTHSGN` | [PINBALL_GAME__BUTTONS_AND_LIGHTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_GAME__BUTTONS_AND_LIGHTS.agc) | 691 | p. 402 | `HEADER` |
| `FIXCLPAS` | [PINBALL_GAME__BUTTONS_AND_LIGHTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_GAME__BUTTONS_AND_LIGHTS.agc) | 694 | p. 402 | `HEADER` |
| `POSGN` | [PINBALL_GAME__BUTTONS_AND_LIGHTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_GAME__BUTTONS_AND_LIGHTS.agc) | 700 | p. 402 | `HEADER` |
| `SGNCOM` | [PINBALL_GAME__BUTTONS_AND_LIGHTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_GAME__BUTTONS_AND_LIGHTS.agc) | 712 | p. 402 | `HEADER` |
| `SGNTAB` | [PINBALL_GAME__BUTTONS_AND_LIGHTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_GAME__BUTTONS_AND_LIGHTS.agc) | 731 | p. 403 | `HEADER` |
| `SIGNTEST` | [PINBALL_GAME__BUTTONS_AND_LIGHTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_GAME__BUTTONS_AND_LIGHTS.agc) | 735 | p. 403 | `HEADER` |
| `SGNTST1` | [PINBALL_GAME__BUTTONS_AND_LIGHTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_GAME__BUTTONS_AND_LIGHTS.agc) | 747 | p. 403 | `HEADER` |
| `CLEAR` | [PINBALL_GAME__BUTTONS_AND_LIGHTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/PINBALL_GAME__BUTTONS_AND_LIGHTS.agc) | 764 | p. 404 | `HEADER` |
| `R60LEM` | [R60,R62.agc](../../../../reference/source/agc/virtualagc-Luminary099/R60,R62.agc) | 113 | p. 473 | `HEADER` |
| `REDOMANN` | [R60,R62.agc](../../../../reference/source/agc/virtualagc-Luminary099/R60,R62.agc) | 116 | p. 473 | `HEADER` |
| `TOBALL` | [R60,R62.agc](../../../../reference/source/agc/virtualagc-Luminary099/R60,R62.agc) | 126 | p. 473 | `HEADER` |
| `TOBALLA` | [R60,R62.agc](../../../../reference/source/agc/virtualagc-Luminary099/R60,R62.agc) | 128 | p. 473 | `HEADER` |
| `REDOMANC` | [R60,R62.agc](../../../../reference/source/agc/virtualagc-Luminary099/R60,R62.agc) | 138 | p. 474 | `HEADER` |
| `TOBALLC` | [R60,R62.agc](../../../../reference/source/agc/virtualagc-Luminary099/R60,R62.agc) | 148 | p. 474 | `HEADER` |
| `AUTOMANV` | [R60,R62.agc](../../../../reference/source/agc/virtualagc-Luminary099/R60,R62.agc) | 154 | p. 474 | `HEADER` |
| `STARTMNV` | [R60,R62.agc](../../../../reference/source/agc/virtualagc-Luminary099/R60,R62.agc) | 159 | p. 474 | `HEADER` |
| `ENDMANUV` | [R60,R62.agc](../../../../reference/source/agc/virtualagc-Luminary099/R60,R62.agc) | 162 | p. 474 | `HEADER` |
| `ENDMANU1` | [R60,R62.agc](../../../../reference/source/agc/virtualagc-Luminary099/R60,R62.agc) | 163 | p. 474 | `HEADER` |
| `CHKLINUS` | [R60,R62.agc](../../../../reference/source/agc/virtualagc-Luminary099/R60,R62.agc) | 168 | p. 474 | `HEADER` |
| `RELINUS` | [R60,R62.agc](../../../../reference/source/agc/virtualagc-Luminary099/R60,R62.agc) | 186 | p. 475 | `HEADER` |
| `RER60` | [R60,R62.agc](../../../../reference/source/agc/virtualagc-Luminary099/R60,R62.agc) | 208 | p. 475 | `HEADER` |
| `R61TEST` | [R60,R62.agc](../../../../reference/source/agc/virtualagc-Luminary099/R60,R62.agc) | 213 | p. 475 | `HEADER` |
| `BIT14+7` | [R60,R62.agc](../../../../reference/source/agc/virtualagc-Luminary099/R60,R62.agc) | 223 | p. 475 | `HEADER` |
| `V06N18` | [R60,R62.agc](../../../../reference/source/agc/virtualagc-Luminary099/R60,R62.agc) | 225 | p. 475 | `HEADER` |
| `G+N,AUTO` | [R60,R62.agc](../../../../reference/source/agc/virtualagc-Luminary099/R60,R62.agc) | 232 | p. 475 | `HEADER` |
| `ISITAUTO` | [R60,R62.agc](../../../../reference/source/agc/virtualagc-Luminary099/R60,R62.agc) | 238 | p. 476 | `HEADER` |
| `BALLANGS` | [R60,R62.agc](../../../../reference/source/agc/virtualagc-Luminary099/R60,R62.agc) | 297 | p. 477 | `HEADER` |
| `ENDBALL` | [R60,R62.agc](../../../../reference/source/agc/virtualagc-Luminary099/R60,R62.agc) | 350 | p. 478 | `HEADER` |
| `VECPNT1` | [R60,R62.agc](../../../../reference/source/agc/virtualagc-Luminary099/R60,R62.agc) | 411 | p. 481 | `HEADER` |
| `VECPNT2` | [R60,R62.agc](../../../../reference/source/agc/virtualagc-Luminary099/R60,R62.agc) | 414 | p. 481 | `HEADER` |
| `VECPOINT` | [R60,R62.agc](../../../../reference/source/agc/virtualagc-Luminary099/R60,R62.agc) | 417 | p. 481 | `HEADER` |
| `VECLEAR` | [R60,R62.agc](../../../../reference/source/agc/virtualagc-Luminary099/R60,R62.agc) | 420 | p. 481 | `HEADER` |
| `STORANG` | [R60,R62.agc](../../../../reference/source/agc/virtualagc-Luminary099/R60,R62.agc) | 423 | p. 481 | `HEADER` |
| `SBANDANT` | [S-BAND_ANTENNA_FOR_LM.agc](../../../../reference/source/agc/virtualagc-Luminary099/S-BAND_ANTENNA_FOR_LM.agc) | 80 | p. 486 | `HEADER` |
| `CONV3` | [S-BAND_ANTENNA_FOR_LM.agc](../../../../reference/source/agc/virtualagc-Luminary099/S-BAND_ANTENNA_FOR_LM.agc) | 96 | p. 487 | `HEADER` |
| `CONV4` | [S-BAND_ANTENNA_FOR_LM.agc](../../../../reference/source/agc/virtualagc-Luminary099/S-BAND_ANTENNA_FOR_LM.agc) | 105 | p. 487 | `HEADER` |
| `CONV5` | [S-BAND_ANTENNA_FOR_LM.agc](../../../../reference/source/agc/virtualagc-Luminary099/S-BAND_ANTENNA_FOR_LM.agc) | 107 | p. 487 | `HEADER` |
| `COVCNV` | [S-BAND_ANTENNA_FOR_LM.agc](../../../../reference/source/agc/virtualagc-Luminary099/S-BAND_ANTENNA_FOR_LM.agc) | 139 | p. 488 | `HEADER` |
| `NOADJUST` | [S-BAND_ANTENNA_FOR_LM.agc](../../../../reference/source/agc/virtualagc-Luminary099/S-BAND_ANTENNA_FOR_LM.agc) | 159 | p. 488 | `HEADER` |
| `SBANDEX` | [S-BAND_ANTENNA_FOR_LM.agc](../../../../reference/source/agc/virtualagc-Luminary099/S-BAND_ANTENNA_FOR_LM.agc) | 177 | p. 488 | `HEADER` |
| `V06N51` | [S-BAND_ANTENNA_FOR_LM.agc](../../../../reference/source/agc/virtualagc-Luminary099/S-BAND_ANTENNA_FOR_LM.agc) | 196 | p. 489 | `HEADER` |
| `1OVSQRT2` | [S-BAND_ANTENNA_FOR_LM.agc](../../../../reference/source/agc/virtualagc-Luminary099/S-BAND_ANTENNA_FOR_LM.agc) | 197 | p. 489 | `HEADER` |
| `URP` | [S-BAND_ANTENNA_FOR_LM.agc](../../../../reference/source/agc/virtualagc-Luminary099/S-BAND_ANTENNA_FOR_LM.agc) | 200 | p. 489 | `HEADER` |
| `RADSAMP` | [RADAR_LEADIN_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RADAR_LEADIN_ROUTINES.agc) | 42 | p. 490 | `HEADER` |
| `DORSAMP` | [RADAR_LEADIN_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RADAR_LEADIN_ROUTINES.agc) | 64 | p. 490 | `HEADER` |
| `DORSAMP2` | [RADAR_LEADIN_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RADAR_LEADIN_ROUTINES.agc) | 70 | p. 490 | `HEADER` |
| `VARADAR` | [RADAR_LEADIN_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RADAR_LEADIN_ROUTINES.agc) | 93 | p. 491 | `HEADER` |
| `RDRLOCS` | [RADAR_LEADIN_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RADAR_LEADIN_ROUTINES.agc) | 99 | p. 491 | `HEADER` |
| `PROG22` | [P20-P25.agc](../../../../reference/source/agc/virtualagc-Luminary099/P20-P25.agc) | 109 | p. 492 | `HEADER` |
| `PROG20` | [P20-P25.agc](../../../../reference/source/agc/virtualagc-Luminary099/P20-P25.agc) | 110 | p. 492 | `HEADER` |
| `ORBCHGO` | [P20-P25.agc](../../../../reference/source/agc/virtualagc-Luminary099/P20-P25.agc) | 118 | p. 493 | `HEADER` |
| `ORBCHG1` | [P20-P25.agc](../../../../reference/source/agc/virtualagc-Luminary099/P20-P25.agc) | 128 | p. 493 | `HEADER` |
| `ORBCHG2` | [P20-P25.agc](../../../../reference/source/agc/virtualagc-Luminary099/P20-P25.agc) | 138 | p. 493 | `HEADER` |
| `ORBCHG3` | [P20-P25.agc](../../../../reference/source/agc/virtualagc-Luminary099/P20-P25.agc) | 146 | p. 493 | `HEADER` |
| `NOWMATX` | [P20-P25.agc](../../../../reference/source/agc/virtualagc-Luminary099/P20-P25.agc) | 179 | p. 494 | `HEADER` |
| `PROG20A` | [P20-P25.agc](../../../../reference/source/agc/virtualagc-Luminary099/P20-P25.agc) | 259 | p. 495 | `HEADER` |
| `P20LEM1` | [P20-P25.agc](../../../../reference/source/agc/virtualagc-Luminary099/P20-P25.agc) | 279 | p. 496 | `HEADER` |
| `526ALARM` | [P20-P25.agc](../../../../reference/source/agc/virtualagc-Luminary099/P20-P25.agc) | 294 | p. 496 | `HEADER` |
| `P20LEMA` | [P20-P25.agc](../../../../reference/source/agc/virtualagc-Luminary099/P20-P25.agc) | 302 | p. 496 | `HEADER` |
| `P20LEMB` | [P20-P25.agc](../../../../reference/source/agc/virtualagc-Luminary099/P20-P25.agc) | 308 | p. 496 | `HEADER` |
| `P20LEMB7` | [P20-P25.agc](../../../../reference/source/agc/virtualagc-Luminary099/P20-P25.agc) | 317 | p. 496 | `HEADER` |
| `P20LEMB5` | [P20-P25.agc](../../../../reference/source/agc/virtualagc-Luminary099/P20-P25.agc) | 324 | p. 497 | `HEADER` |
| `P20LEMB6` | [P20-P25.agc](../../../../reference/source/agc/virtualagc-Luminary099/P20-P25.agc) | 339 | p. 497 | `HEADER` |
| `P20LEMB1` | [P20-P25.agc](../../../../reference/source/agc/virtualagc-Luminary099/P20-P25.agc) | 348 | p. 497 | `HEADER` |
| `P20LEMB2` | [P20-P25.agc](../../../../reference/source/agc/virtualagc-Luminary099/P20-P25.agc) | 352 | p. 497 | `HEADER` |
| `P20LEMB3` | [P20-P25.agc](../../../../reference/source/agc/virtualagc-Luminary099/P20-P25.agc) | 355 | p. 497 | `HEADER` |
| `P20LEMB4` | [P20-P25.agc](../../../../reference/source/agc/virtualagc-Luminary099/P20-P25.agc) | 370 | p. 498 | `HEADER` |
| `P20LEMC3` | [P20-P25.agc](../../../../reference/source/agc/virtualagc-Luminary099/P20-P25.agc) | 375 | p. 498 | `HEADER` |
| `P20LEMC4` | [P20-P25.agc](../../../../reference/source/agc/virtualagc-Luminary099/P20-P25.agc) | 380 | p. 498 | `HEADER` |
| `P20LEMC` | [P20-P25.agc](../../../../reference/source/agc/virtualagc-Luminary099/P20-P25.agc) | 381 | p. 498 | `HEADER` |
| `P20LEMF` | [P20-P25.agc](../../../../reference/source/agc/virtualagc-Luminary099/P20-P25.agc) | 391 | p. 498 | `HEADER` |
| `P20LEMWT` | [P20-P25.agc](../../../../reference/source/agc/virtualagc-Luminary099/P20-P25.agc) | 393 | p. 498 | `HEADER` |
| `P20LMWT1` | [P20-P25.agc](../../../../reference/source/agc/virtualagc-Luminary099/P20-P25.agc) | 400 | p. 498 | `HEADER` |
| `P30` | [P30,P37.agc](../../../../reference/source/agc/virtualagc-Luminary099/P30,P37.agc) | 67 | p. 614 | `HEADER` |
| `P30N33` | [P30,P37.agc](../../../../reference/source/agc/virtualagc-Luminary099/P30,P37.agc) | 72 | p. 614 | `HEADER` |
| `PARAM30` | [P30,P37.agc](../../../../reference/source/agc/virtualagc-Luminary099/P30,P37.agc) | 85 | p. 614 | `HEADER` |
| `V06N33` | [P30,P37.agc](../../../../reference/source/agc/virtualagc-Luminary099/P30,P37.agc) | 94 | p. 615 | `HEADER` |
| `V06N42` | [P30,P37.agc](../../../../reference/source/agc/virtualagc-Luminary099/P30,P37.agc) | 95 | p. 615 | `HEADER` |
| `S30.1` | [P30,P37.agc](../../../../reference/source/agc/virtualagc-Luminary099/P30,P37.agc) | 148 | p. 616 | `HEADER` |
| `P32` | [P32-P35,_P72-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P32-P35,_P72-P75.agc) | 213 | p. 621 | `HEADER` |
| `P72` | [P32-P35,_P72-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P32-P35,_P72-P75.agc) | 215 | p. 621 | `HEADER` |
| `P32STRT` | [P32-P35,_P72-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P32-P35,_P72-P75.agc) | 216 | p. 621 | `HEADER` |
| `ALMXITA` | [P32-P35,_P72-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P32-P35,_P72-P75.agc) | 220 | p. 621 | `HEADER` |
| `ALMXIT` | [P32-P35,_P72-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P32-P35,_P72-P75.agc) | 222 | p. 621 | `HEADER` |
| `P32/P72A` | [P32-P35,_P72-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P32-P35,_P72-P75.agc) | 233 | p. 621 | `HEADER` |
| `VN0611` | [P32-P35,_P72-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P32-P35,_P72-P75.agc) | 238 | p. 621 | `HEADER` |
| `VN0655` | [P32-P35,_P72-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P32-P35,_P72-P75.agc) | 266 | p. 622 | `HEADER` |
| `P32/P72B` | [P32-P35,_P72-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P32-P35,_P72-P75.agc) | 280 | p. 622 | `HEADER` |
| `P32/P72C` | [P32-P35,_P72-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P32-P35,_P72-P75.agc) | 298 | p. 623 | `HEADER` |
| `P32/P72D` | [P32-P35,_P72-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P32-P35,_P72-P75.agc) | 302 | p. 623 | `HEADER` |
| `P32/P72E` | [P32-P35,_P72-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P32-P35,_P72-P75.agc) | 304 | p. 623 | `HEADER` |
| `P32/P72F` | [P32-P35,_P72-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P32-P35,_P72-P75.agc) | 310 | p. 623 | `HEADER` |
| `P33` | [P32-P35,_P72-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P32-P35,_P72-P75.agc) | 492 | p. 627 | `HEADER` |
| `P73` | [P32-P35,_P72-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P32-P35,_P72-P75.agc) | 494 | p. 627 | `HEADER` |
| `P33/P73A` | [P32-P35,_P72-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P32-P35,_P72-P75.agc) | 495 | p. 627 | `HEADER` |
| `P33/P73B` | [P32-P35,_P72-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P32-P35,_P72-P75.agc) | 505 | p. 627 | `HEADER` |
| `P33/P73C` | [P32-P35,_P72-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P32-P35,_P72-P75.agc) | 545 | p. 628 | `HEADER` |
| `P33/P73D` | [P32-P35,_P72-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P32-P35,_P72-P75.agc) | 549 | p. 628 | `HEADER` |
| `P33/P73E` | [P32-P35,_P72-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P32-P35,_P72-P75.agc) | 555 | p. 628 | `HEADER` |
| `P33/P73F` | [P32-P35,_P72-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P32-P35,_P72-P75.agc) | 564 | p. 628 | `HEADER` |
| `AVFLAGA` | [P32-P35,_P72-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P32-P35,_P72-P75.agc) | 591 | p. 629 | `HEADER` |
| `AVFLAGP` | [P32-P35,_P72-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P32-P35,_P72-P75.agc) | 596 | p. 629 | `HEADER` |
| `P20FLGON` | [P32-P35,_P72-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P32-P35,_P72-P75.agc) | 601 | p. 629 | `HEADER` |
| `DISDVLVC` | [P32-P35,_P72-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P32-P35,_P72-P75.agc) | 617 | p. 630 | `HEADER` |
| `P31` | [LAMBERT_AIMPOINT_GUIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/LAMBERT_AIMPOINT_GUIDANCE.agc) | 108 | p. 652 | `HEADER` |
| `REVN1645` | [LAMBERT_AIMPOINT_GUIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/LAMBERT_AIMPOINT_GUIDANCE.agc) | 165 | p. 653 | `HEADER` |
| `PROG21` | [GROUND_TRACKING_DETERMINATION_PROGRAM_-_P21.agc](../../../../reference/source/agc/virtualagc-Luminary099/GROUND_TRACKING_DETERMINATION_PROGRAM_-_P21.agc) | 95 | p. 655 | `HEADER` |
| `P21PROG1` | [GROUND_TRACKING_DETERMINATION_PROGRAM_-_P21.agc](../../../../reference/source/agc/virtualagc-Luminary099/GROUND_TRACKING_DETERMINATION_PROGRAM_-_P21.agc) | 103 | p. 655 | `HEADER` |
| `P21CONT` | [GROUND_TRACKING_DETERMINATION_PROGRAM_-_P21.agc](../../../../reference/source/agc/virtualagc-Luminary099/GROUND_TRACKING_DETERMINATION_PROGRAM_-_P21.agc) | 130 | p. 655 | `HEADER` |
| `P21VSAVE` | [GROUND_TRACKING_DETERMINATION_PROGRAM_-_P21.agc](../../../../reference/source/agc/virtualagc-Luminary099/GROUND_TRACKING_DETERMINATION_PROGRAM_-_P21.agc) | 148 | p. 656 | `HEADER` |
| `P21DSP` | [GROUND_TRACKING_DETERMINATION_PROGRAM_-_P21.agc](../../../../reference/source/agc/virtualagc-Luminary099/GROUND_TRACKING_DETERMINATION_PROGRAM_-_P21.agc) | 176 | p. 656 | `HEADER` |
| `600SEC` | [GROUND_TRACKING_DETERMINATION_PROGRAM_-_P21.agc](../../../../reference/source/agc/virtualagc-Luminary099/GROUND_TRACKING_DETERMINATION_PROGRAM_-_P21.agc) | 206 | p. 657 | `HEADER` |
| `V06N43` | [GROUND_TRACKING_DETERMINATION_PROGRAM_-_P21.agc](../../../../reference/source/agc/virtualagc-Luminary099/GROUND_TRACKING_DETERMINATION_PROGRAM_-_P21.agc) | 208 | p. 657 | `HEADER` |
| `V6N34` | [GROUND_TRACKING_DETERMINATION_PROGRAM_-_P21.agc](../../../../reference/source/agc/virtualagc-Luminary099/GROUND_TRACKING_DETERMINATION_PROGRAM_-_P21.agc) | 209 | p. 657 | `HEADER` |
| `K.01` | [GROUND_TRACKING_DETERMINATION_PROGRAM_-_P21.agc](../../../../reference/source/agc/virtualagc-Luminary099/GROUND_TRACKING_DETERMINATION_PROGRAM_-_P21.agc) | 210 | p. 657 | `HEADER` |
| `P34` | [P34-P35,_P74-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P34-P35,_P74-P75.agc) | 217 | p. 661 | `HEADER` |
| `P74` | [P34-P35,_P74-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P34-P35,_P74-P75.agc) | 219 | p. 661 | `HEADER` |
| `P34/P74A` | [P34-P35,_P74-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P34-P35,_P74-P75.agc) | 220 | p. 661 | `HEADER` |
| `P34/P74B` | [P34-P35,_P74-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P34-P35,_P74-P75.agc) | 238 | p. 661 | `HEADER` |
| `DELELO` | [P34-P35,_P74-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P34-P35,_P74-P75.agc) | 240 | p. 661 | `HEADER` |
| `P34/P74C` | [P34-P35,_P74-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P34-P35,_P74-P75.agc) | 241 | p. 661 | `HEADER` |
| `SWCHSET` | [P34-P35,_P74-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P34-P35,_P74-P75.agc) | 249 | p. 662 | `HEADER` |
| `INTLOOP` | [P34-P35,_P74-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P34-P35,_P74-P75.agc) | 250 | p. 662 | `HEADER` |
| `SWCHCLR` | [P34-P35,_P74-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P34-P35,_P74-P75.agc) | 268 | p. 662 | `HEADER` |
| `P34/P74D` | [P34-P35,_P74-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P34-P35,_P74-P75.agc) | 276 | p. 662 | `HEADER` |
| `P34/P74E` | [P34-P35,_P74-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P34-P35,_P74-P75.agc) | 279 | p. 662 | `HEADER` |
| `P35` | [P34-P35,_P74-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P34-P35,_P74-P75.agc) | 445 | p. 666 | `HEADER` |
| `P75` | [P34-P35,_P74-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P34-P35,_P74-P75.agc) | 449 | p. 666 | `HEADER` |
| `P35/P75A` | [P34-P35,_P74-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P34-P35,_P74-P75.agc) | 452 | p. 666 | `HEADER` |
| `P35/P75B` | [P34-P35,_P74-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P34-P35,_P74-P75.agc) | 457 | p. 666 | `HEADER` |
| `S33/34.1` | [P34-P35,_P74-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P34-P35,_P74-P75.agc) | 479 | p. 667 | `HEADER` |
| `ELCALC` | [P34-P35,_P74-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P34-P35,_P74-P75.agc) | 495 | p. 667 | `HEADER` |
| `TESTY` | [P34-P35,_P74-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P34-P35,_P74-P75.agc) | 517 | p. 667 | `HEADER` |
| `FIGTIME` | [P34-P35,_P74-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P34-P35,_P74-P75.agc) | 530 | p. 668 | `HEADER` |
| `OKMAX` | [P34-P35,_P74-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P34-P35,_P74-P75.agc) | 612 | p. 669 | `HEADER` |
| `REPETE` | [P34-P35,_P74-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P34-P35,_P74-P75.agc) | 620 | p. 669 | `HEADER` |
| `NEXTES` | [P34-P35,_P74-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P34-P35,_P74-P75.agc) | 633 | p. 670 | `HEADER` |
| `RESIGN` | [P34-P35,_P74-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P34-P35,_P74-P75.agc) | 641 | p. 670 | `HEADER` |
| `REVERS` | [P34-P35,_P74-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P34-P35,_P74-P75.agc) | 644 | p. 670 | `HEADER` |
| `STORDELT` | [P34-P35,_P74-P75.agc](../../../../reference/source/agc/virtualagc-Luminary099/P34-P35,_P74-P75.agc) | 651 | p. 670 | `HEADER` |
| `R31CALL` | [R31.agc](../../../../reference/source/agc/virtualagc-Luminary099/R31.agc) | 40 | p. 703 | `HEADER` |
| `DSPDELAY` | [R31.agc](../../../../reference/source/agc/virtualagc-Luminary099/R31.agc) | 45 | p. 703 | `HEADER` |
| `DISPN5X` | [R31.agc](../../../../reference/source/agc/virtualagc-Luminary099/R31.agc) | 64 | p. 703 | `HEADER` |
| `V83CALL` | [R31.agc](../../../../reference/source/agc/virtualagc-Luminary099/R31.agc) | 71 | p. 703 | `HEADER` |
| `DOCMBASE` | [R31.agc](../../../../reference/source/agc/virtualagc-Luminary099/R31.agc) | 93 | p. 704 | `HEADER` |
| `REV83` | [R31.agc](../../../../reference/source/agc/virtualagc-Luminary099/R31.agc) | 103 | p. 704 | `HEADER` |
| `OTHCONIC` | [R31.agc](../../../../reference/source/agc/virtualagc-Luminary099/R31.agc) | 133 | p. 704 | `HEADER` |
| `OTHINT` | [R31.agc](../../../../reference/source/agc/virtualagc-Luminary099/R31.agc) | 143 | p. 705 | `HEADER` |
| `COMPDISP` | [R31.agc](../../../../reference/source/agc/virtualagc-Luminary099/R31.agc) | 157 | p. 705 | `HEADER` |
| `GETRVN` | [R31.agc](../../../../reference/source/agc/virtualagc-Luminary099/R31.agc) | 215 | p. 706 | `HEADER` |
| `GETRVN2` | [R31.agc](../../../../reference/source/agc/virtualagc-Luminary099/R31.agc) | 246 | p. 707 | `HEADER` |
| `R31SURF` | [R31.agc](../../../../reference/source/agc/virtualagc-Luminary099/R31.agc) | 251 | p. 707 | `HEADER` |
| `ONEBASE` | [R31.agc](../../../../reference/source/agc/virtualagc-Luminary099/R31.agc) | 263 | p. 707 | `HEADER` |
| `V16N54` | [R31.agc](../../../../reference/source/agc/virtualagc-Luminary099/R31.agc) | 268 | p. 707 | `HEADER` |
| `P76` | [P76.agc](../../../../reference/source/agc/virtualagc-Luminary099/P76.agc) | 61 | p. 709 | `HEADER` |
| `COMPMAT` | [P76.agc](../../../../reference/source/agc/virtualagc-Luminary099/P76.agc) | 88 | p. 710 | `HEADER` |
| `INTOTHIS` | [P76.agc](../../../../reference/source/agc/virtualagc-Luminary099/P76.agc) | 121 | p. 710 | `HEADER` |
| `OUT` | [P76.agc](../../../../reference/source/agc/virtualagc-Luminary099/P76.agc) | 150 | p. 711 | `HEADER` |
| `ENDP76` | [P76.agc](../../../../reference/source/agc/virtualagc-Luminary099/P76.agc) | 151 | p. 711 | `HEADER` |
| `V06N84` | [P76.agc](../../../../reference/source/agc/virtualagc-Luminary099/P76.agc) | 155 | p. 711 | `HEADER` |
| `P76SUB1` | [P76.agc](../../../../reference/source/agc/virtualagc-Luminary099/P76.agc) | 157 | p. 711 | `HEADER` |
| `V82CALL` | [R30.agc](../../../../reference/source/agc/virtualagc-Luminary099/R30.agc) | 104 | p. 713 | `HEADER` |
| `V82GOFF` | [R30.agc](../../../../reference/source/agc/virtualagc-Luminary099/R30.agc) | 110 | p. 713 | `HEADER` |
| `V82GOFLP` | [R30.agc](../../../../reference/source/agc/virtualagc-Luminary099/R30.agc) | 128 | p. 713 | `HEADER` |
| `V82STALL` | [R30.agc](../../../../reference/source/agc/virtualagc-Luminary099/R30.agc) | 139 | p. 713 | `HEADER` |
| `FLAGGON` | [R30.agc](../../../../reference/source/agc/virtualagc-Luminary099/R30.agc) | 149 | p. 714 | `HEADER` |
| `OPTIONVN` | [R30.agc](../../../../reference/source/agc/virtualagc-Luminary099/R30.agc) | 156 | p. 714 | `HEADER` |
| `V16N44` | [R30.agc](../../../../reference/source/agc/virtualagc-Luminary099/R30.agc) | 157 | p. 714 | `HEADER` |
| `TFFBANK` | [R30.agc](../../../../reference/source/agc/virtualagc-Luminary099/R30.agc) | 158 | p. 714 | `HEADER` |
| `V82GOFF1` | [R30.agc](../../../../reference/source/agc/virtualagc-Luminary099/R30.agc) | 160 | p. 714 | `HEADER` |
| `OTHSHIP` | [R30.agc](../../../../reference/source/agc/virtualagc-Luminary099/R30.agc) | 170 | p. 714 | `HEADER` |
| `BOTHSHIP` | [R30.agc](../../../../reference/source/agc/virtualagc-Luminary099/R30.agc) | 173 | p. 714 | `HEADER` |
| `THISSHIP` | [R30.agc](../../../../reference/source/agc/virtualagc-Luminary099/R30.agc) | 190 | p. 715 | `HEADER` |
| `MINPERM` | [R30.agc](../../../../reference/source/agc/virtualagc-Luminary099/R30.agc) | 198 | p. 715 | `HEADER` |
| `MINPERE` | [R30.agc](../../../../reference/source/agc/virtualagc-Luminary099/R30.agc) | 200 | p. 715 | `HEADER` |
| `EARTHPAD` | [R30.agc](../../../../reference/source/agc/virtualagc-Luminary099/R30.agc) | 202 | p. 715 | `HEADER` |
| `MOONPAD` | [R30.agc](../../../../reference/source/agc/virtualagc-Luminary099/R30.agc) | 207 | p. 715 | `HEADER` |
| `BOTHPAD` | [R30.agc](../../../../reference/source/agc/virtualagc-Luminary099/R30.agc) | 211 | p. 715 | `HEADER` |
| `TICKTPER` | [R30.agc](../../../../reference/source/agc/virtualagc-Luminary099/R30.agc) | 220 | p. 715 | `HEADER` |
| `TICKTFF` | [R30.agc](../../../../reference/source/agc/virtualagc-Luminary099/R30.agc) | 229 | p. 715 | `HEADER` |
| `TICKTEST` | [R30.agc](../../../../reference/source/agc/virtualagc-Luminary099/R30.agc) | 239 | p. 716 | `HEADER` |
| `DOTICK` | [R30.agc](../../../../reference/source/agc/virtualagc-Luminary099/R30.agc) | 249 | p. 716 | `HEADER` |
| `TFFTICK` | [R30.agc](../../../../reference/source/agc/virtualagc-Luminary099/R30.agc) | 261 | p. 716 | `HEADER` |
| `TPERTICK` | [R30.agc](../../../../reference/source/agc/virtualagc-Luminary099/R30.agc) | 266 | p. 716 | `HEADER` |
| `V82GON` | [R30.agc](../../../../reference/source/agc/virtualagc-Luminary099/R30.agc) | 273 | p. 717 | `HEADER` |
| `V82REDSP` | [R30.agc](../../../../reference/source/agc/virtualagc-Luminary099/R30.agc) | 285 | p. 717 | `HEADER` |
| `P38` | [STABLE_ORBIT_-_P38-P39.agc](../../../../reference/source/agc/virtualagc-Luminary099/STABLE_ORBIT_-_P38-P39.agc) | 128 | p. 724 | `HEADER` |
| `P78` | [STABLE_ORBIT_-_P38-P39.agc](../../../../reference/source/agc/virtualagc-Luminary099/STABLE_ORBIT_-_P38-P39.agc) | 131 | p. 724 | `HEADER` |
| `OPTN1` | [STABLE_ORBIT_-_P38-P39.agc](../../../../reference/source/agc/virtualagc-Luminary099/STABLE_ORBIT_-_P38-P39.agc) | 172 | p. 725 | `HEADER` |
| `JUNCTN1` | [STABLE_ORBIT_-_P38-P39.agc](../../../../reference/source/agc/virtualagc-Luminary099/STABLE_ORBIT_-_P38-P39.agc) | 197 | p. 725 | `HEADER` |
| `RECYCLE` | [STABLE_ORBIT_-_P38-P39.agc](../../../../reference/source/agc/virtualagc-Luminary099/STABLE_ORBIT_-_P38-P39.agc) | 201 | p. 726 | `HEADER` |
| `OPTN2` | [STABLE_ORBIT_-_P38-P39.agc](../../../../reference/source/agc/virtualagc-Luminary099/STABLE_ORBIT_-_P38-P39.agc) | 221 | p. 726 | `HEADER` |
| `JUNCTN2` | [STABLE_ORBIT_-_P38-P39.agc](../../../../reference/source/agc/virtualagc-Luminary099/STABLE_ORBIT_-_P38-P39.agc) | 225 | p. 726 | `HEADER` |
| `MAINRTNE` | [STABLE_ORBIT_-_P38-P39.agc](../../../../reference/source/agc/virtualagc-Luminary099/STABLE_ORBIT_-_P38-P39.agc) | 243 | p. 726 | `HEADER` |
| `TEST3979` | [STABLE_ORBIT_-_P38-P39.agc](../../../../reference/source/agc/virtualagc-Luminary099/STABLE_ORBIT_-_P38-P39.agc) | 255 | p. 727 | `HEADER` |
| `P39P79` | [STABLE_ORBIT_-_P38-P39.agc](../../../../reference/source/agc/virtualagc-Luminary099/STABLE_ORBIT_-_P38-P39.agc) | 262 | p. 727 | `HEADER` |
| `MAINRTN1` | [STABLE_ORBIT_-_P38-P39.agc](../../../../reference/source/agc/virtualagc-Luminary099/STABLE_ORBIT_-_P38-P39.agc) | 264 | p. 727 | `HEADER` |
| `DSPLY58` | [STABLE_ORBIT_-_P38-P39.agc](../../../../reference/source/agc/virtualagc-Luminary099/STABLE_ORBIT_-_P38-P39.agc) | 282 | p. 727 | `HEADER` |
| `DSPLY81` | [STABLE_ORBIT_-_P38-P39.agc](../../../../reference/source/agc/virtualagc-Luminary099/STABLE_ORBIT_-_P38-P39.agc) | 285 | p. 727 | `HEADER` |
| `P39` | [STABLE_ORBIT_-_P38-P39.agc](../../../../reference/source/agc/virtualagc-Luminary099/STABLE_ORBIT_-_P38-P39.agc) | 341 | p. 728 | `HEADER` |
| `P79` | [STABLE_ORBIT_-_P38-P39.agc](../../../../reference/source/agc/virtualagc-Luminary099/STABLE_ORBIT_-_P38-P39.agc) | 346 | p. 728 | `HEADER` |
| `P39/P79A` | [STABLE_ORBIT_-_P38-P39.agc](../../../../reference/source/agc/virtualagc-Luminary099/STABLE_ORBIT_-_P38-P39.agc) | 350 | p. 728 | `HEADER` |
| `P39/P79B` | [STABLE_ORBIT_-_P38-P39.agc](../../../../reference/source/agc/virtualagc-Luminary099/STABLE_ORBIT_-_P38-P39.agc) | 358 | p. 729 | `HEADER` |
| `PREC/TT` | [STABLE_ORBIT_-_P38-P39.agc](../../../../reference/source/agc/virtualagc-Luminary099/STABLE_ORBIT_-_P38-P39.agc) | 378 | p. 729 | `HEADER` |
| `INTRPVP` | [STABLE_ORBIT_-_P38-P39.agc](../../../../reference/source/agc/virtualagc-Luminary099/STABLE_ORBIT_-_P38-P39.agc) | 412 | p. 730 | `HEADER` |
| `OTHERV` | [STABLE_ORBIT_-_P38-P39.agc](../../../../reference/source/agc/virtualagc-Luminary099/STABLE_ORBIT_-_P38-P39.agc) | 420 | p. 730 | `HEADER` |
| `VNDSPLY` | [STABLE_ORBIT_-_P38-P39.agc](../../../../reference/source/agc/virtualagc-Luminary099/STABLE_ORBIT_-_P38-P39.agc) | 433 | p. 730 | `HEADER` |
| `V06N33SR` | [STABLE_ORBIT_-_P38-P39.agc](../../../../reference/source/agc/virtualagc-Luminary099/STABLE_ORBIT_-_P38-P39.agc) | 442 | p. 730 | `HEADER` |
| `V06N55SR` | [STABLE_ORBIT_-_P38-P39.agc](../../../../reference/source/agc/virtualagc-Luminary099/STABLE_ORBIT_-_P38-P39.agc) | 443 | p. 730 | `HEADER` |
| `V04N06SR` | [STABLE_ORBIT_-_P38-P39.agc](../../../../reference/source/agc/virtualagc-Luminary099/STABLE_ORBIT_-_P38-P39.agc) | 444 | p. 730 | `HEADER` |
| `V06N57SR` | [STABLE_ORBIT_-_P38-P39.agc](../../../../reference/source/agc/virtualagc-Luminary099/STABLE_ORBIT_-_P38-P39.agc) | 445 | p. 730 | `HEADER` |
| `P12TABLE` | [BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc) | 83 | p. 731 | `HEADER` |
| `P40TABLE` | [BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc) | 97 | p. 731 | `HEADER` |
| `P41TABLE` | [BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc) | 113 | p. 732 | `HEADER` |
| `P42TABLE` | [BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc) | 121 | p. 732 | `HEADER` |
| `P63TABLE` | [BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc) | 136 | p. 732 | `HEADER` |
| `ABRTABLE` | [BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc) | 151 | p. 733 | `HEADER` |
| `BURNBABY` | [BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc) | 168 | p. 733 | `HEADER` |
| `B*RNB*B*` | [BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc) | 178 | p. 733 | `HEADER` |
| `P42SPOT` | [BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc) | 190 | p. 733 | `HEADER` |
| `P12SPOT` | [BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc) | 191 | p. 733 | `HEADER` |
| `P63SPOT` | [BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc) | 192 | p. 733 | `HEADER` |
| `P40SPOT` | [BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc) | 193 | p. 733 | `HEADER` |
| `P41SPOT` | [BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc) | 197 | p. 734 | `HEADER` |
| `GOMIDAV` | [BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc) | 220 | p. 734 | `HEADER` |
| `CALLT-35` | [BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc) | 231 | p. 734 | `HEADER` |
| `TIG-35` | [BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc) | 259 | p. 735 | `HEADER` |
| `P41BLANK` | [BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc) | 284 | p. 735 | `HEADER` |
| `TIG-30.1` | [BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc) | 288 | p. 735 | `HEADER` |
| `TIG-30A` | [BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc) | 295 | p. 736 | `HEADER` |
| `TIG-30` | [BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc) | 301 | p. 736 | `HEADER` |
| `WANTAPS` | [BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc) | 326 | p. 736 | `HEADER` |
| `ULLGNOT` | [BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc) | 330 | p. 736 | `HEADER` |
| `REDO2.17` | [BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc) | 343 | p. 736 | `HEADER` |
| `REDO4.2` | [BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc) | 348 | p. 737 | `HEADER` |
| `ULLGTASK` | [BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc) | 356 | p. 737 | `HEADER` |
| `P40LM` | [P40-P47.agc](../../../../reference/source/agc/virtualagc-Luminary099/P40-P47.agc) | 121 | p. 753 | `HEADER` |
| `P40IN` | [P40-P47.agc](../../../../reference/source/agc/virtualagc-Luminary099/P40-P47.agc) | 150 | p. 754 | `HEADER` |
| `P40SXT4` | [P40-P47.agc](../../../../reference/source/agc/virtualagc-Luminary099/P40-P47.agc) | 169 | p. 754 | `HEADER` |
| `P41MANU` | [P40-P47.agc](../../../../reference/source/agc/virtualagc-Luminary099/P40-P47.agc) | 171 | p. 754 | `HEADER` |
| `POSTBURN` | [P40-P47.agc](../../../../reference/source/agc/virtualagc-Luminary099/P40-P47.agc) | 181 | p. 754 | `HEADER` |
| `P40PHS1` | [P40-P47.agc](../../../../reference/source/agc/virtualagc-Luminary099/P40-P47.agc) | 193 | p. 755 | `HEADER` |
| `TIGNOW` | [P40-P47.agc](../../../../reference/source/agc/virtualagc-Luminary099/P40-P47.agc) | 197 | p. 755 | `HEADER` |
| `TERM40` | [P40-P47.agc](../../../../reference/source/agc/virtualagc-Luminary099/P40-P47.agc) | 212 | p. 755 | `HEADER` |
| `P41LM` | [P40-P47.agc](../../../../reference/source/agc/virtualagc-Luminary099/P40-P47.agc) | 227 | p. 755 | `HEADER` |
| `P41FJET` | [P40-P47.agc](../../../../reference/source/agc/virtualagc-Luminary099/P40-P47.agc) | 239 | p. 755 | `HEADER` |
| `P41FJET1` | [P40-P47.agc](../../../../reference/source/agc/virtualagc-Luminary099/P40-P47.agc) | 241 | p. 755 | `HEADER` |
| `P41IN` | [P40-P47.agc](../../../../reference/source/agc/virtualagc-Luminary099/P40-P47.agc) | 246 | p. 756 | `HEADER` |
| `P41NORM` | [P40-P47.agc](../../../../reference/source/agc/virtualagc-Luminary099/P40-P47.agc) | 248 | p. 756 | `HEADER` |
| `BLNKWAIT` | [P40-P47.agc](../../../../reference/source/agc/virtualagc-Luminary099/P40-P47.agc) | 286 | p. 756 | `HEADER` |
| `REDO6.7` | [P40-P47.agc](../../../../reference/source/agc/virtualagc-Luminary099/P40-P47.agc) | 290 | p. 756 | `HEADER` |
| `DYNMDISP` | [P40-P47.agc](../../../../reference/source/agc/virtualagc-Luminary099/P40-P47.agc) | 306 | p. 757 | `HEADER` |
| `CALCN85` | [P40-P47.agc](../../../../reference/source/agc/virtualagc-Luminary099/P40-P47.agc) | 320 | p. 757 | `HEADER` |
| `P42LM` | [P40-P47.agc](../../../../reference/source/agc/virtualagc-Luminary099/P40-P47.agc) | 334 | p. 757 | `HEADER` |
| `P42STAGE` | [P40-P47.agc](../../../../reference/source/agc/virtualagc-Luminary099/P40-P47.agc) | 344 | p. 757 | `HEADER` |
| `P47LM` | [P40-P47.agc](../../../../reference/source/agc/virtualagc-Luminary099/P40-P47.agc) | 364 | p. 758 | `HEADER` |
| `STARTP47` | [P40-P47.agc](../../../../reference/source/agc/virtualagc-Luminary099/P40-P47.agc) | 376 | p. 758 | `HEADER` |
| `CALCN83` | [P40-P47.agc](../../../../reference/source/agc/virtualagc-Luminary099/P40-P47.agc) | 391 | p. 758 | `HEADER` |
| `P47BOD` | [P40-P47.agc](../../../../reference/source/agc/virtualagc-Luminary099/P40-P47.agc) | 413 | p. 759 | `HEADER` |
| `P47BODY` | [P40-P47.agc](../../../../reference/source/agc/virtualagc-Luminary099/P40-P47.agc) | 423 | p. 759 | `HEADER` |
| `IMPLBURN` | [P40-P47.agc](../../../../reference/source/agc/virtualagc-Luminary099/P40-P47.agc) | 432 | p. 759 | `HEADER` |
| `P63LM` | [THE_LUNAR_LANDING.agc](../../../../reference/source/agc/virtualagc-Luminary099/THE_LUNAR_LANDING.agc) | 47 | p. 785 | `HEADER` |
| `FLAGORGY` | [THE_LUNAR_LANDING.agc](../../../../reference/source/agc/virtualagc-Luminary099/THE_LUNAR_LANDING.agc) | 71 | p. 785 | `HEADER` |
| `IGNALG` | [THE_LUNAR_LANDING.agc](../../../../reference/source/agc/virtualagc-Luminary099/THE_LUNAR_LANDING.agc) | 84 | p. 785 | `HEADER` |
| `IGNALOOP` | [THE_LUNAR_LANDING.agc](../../../../reference/source/agc/virtualagc-Luminary099/THE_LUNAR_LANDING.agc) | 117 | p. 786 | `HEADER` |
| `DDUMCALC` | [THE_LUNAR_LANDING.agc](../../../../reference/source/agc/virtualagc-Luminary099/THE_LUNAR_LANDING.agc) | 141 | p. 787 | `HEADER` |
| `DDUMGOOD` | [THE_LUNAR_LANDING.agc](../../../../reference/source/agc/virtualagc-Luminary099/THE_LUNAR_LANDING.agc) | 193 | p. 788 | `HEADER` |
| `R60INIT` | [THE_LUNAR_LANDING.agc](../../../../reference/source/agc/virtualagc-Luminary099/THE_LUNAR_LANDING.agc) | 204 | p. 788 | `HEADER` |
| `IGNALGRT` | [THE_LUNAR_LANDING.agc](../../../../reference/source/agc/virtualagc-Luminary099/THE_LUNAR_LANDING.agc) | 210 | p. 788 | `HEADER` |
| `ASTNCLOK` | [THE_LUNAR_LANDING.agc](../../../../reference/source/agc/virtualagc-Luminary099/THE_LUNAR_LANDING.agc) | 213 | p. 788 | `HEADER` |
| `ASTNRET` | [THE_LUNAR_LANDING.agc](../../../../reference/source/agc/virtualagc-Luminary099/THE_LUNAR_LANDING.agc) | 218 | p. 788 | `HEADER` |
| `P63SPOT2` | [THE_LUNAR_LANDING.agc](../../../../reference/source/agc/virtualagc-Luminary099/THE_LUNAR_LANDING.agc) | 223 | p. 788 | `HEADER` |
| `P63SPOT3` | [THE_LUNAR_LANDING.agc](../../../../reference/source/agc/virtualagc-Luminary099/THE_LUNAR_LANDING.agc) | 245 | p. 789 | `HEADER` |
| `P63SPOT4` | [THE_LUNAR_LANDING.agc](../../../../reference/source/agc/virtualagc-Luminary099/THE_LUNAR_LANDING.agc) | 257 | p. 789 | `HEADER` |
| `P63ADRES` | [THE_LUNAR_LANDING.agc](../../../../reference/source/agc/virtualagc-Luminary099/THE_LUNAR_LANDING.agc) | 267 | p. 789 | `HEADER` |
| `ASTNDEX` | [THE_LUNAR_LANDING.agc](../../../../reference/source/agc/virtualagc-Luminary099/THE_LUNAR_LANDING.agc) | 269 | p. 789 | `HEADER` |
| `CODE500` | [THE_LUNAR_LANDING.agc](../../../../reference/source/agc/virtualagc-Luminary099/THE_LUNAR_LANDING.agc) | 271 | p. 789 | `HEADER` |
| `99999CON` | [THE_LUNAR_LANDING.agc](../../../../reference/source/agc/virtualagc-Luminary099/THE_LUNAR_LANDING.agc) | 273 | p. 789 | `HEADER` |
| `GUIDDURN` | [THE_LUNAR_LANDING.agc](../../../../reference/source/agc/virtualagc-Luminary099/THE_LUNAR_LANDING.agc) | 275 | p. 789 | `HEADER` |
| `DDUMCRIT` | [THE_LUNAR_LANDING.agc](../../../../reference/source/agc/virtualagc-Luminary099/THE_LUNAR_LANDING.agc) | 276 | p. 789 | `HEADER` |
| `LANDJUNK` | [THE_LUNAR_LANDING.agc](../../../../reference/source/agc/virtualagc-Luminary099/THE_LUNAR_LANDING.agc) | 292 | p. 791 | `HEADER` |
| `V06N43*` | [THE_LUNAR_LANDING.agc](../../../../reference/source/agc/virtualagc-Luminary099/THE_LUNAR_LANDING.agc) | 340 | p. 792 | `HEADER` |
| `THROTTLE` | [THROTTLE_CONTROL_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/THROTTLE_CONTROL_ROUTINES.agc) | 43 | p. 793 | `HEADER` |
| `AFDUMP` | [THROTTLE_CONTROL_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/THROTTLE_CONTROL_ROUTINES.agc) | 48 | p. 793 | `HEADER` |
| `WHERETO` | [THROTTLE_CONTROL_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/THROTTLE_CONTROL_ROUTINES.agc) | 73 | p. 793 | `HEADER` |
| `FCOMPSET` | [THROTTLE_CONTROL_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/THROTTLE_CONTROL_ROUTINES.agc) | 96 | p. 794 | `HEADER` |
| `LOWFCOLD` | [THROTTLE_CONTROL_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/THROTTLE_CONTROL_ROUTINES.agc) | 100 | p. 794 | `HEADER` |
| `FLATOUT1` | [THROTTLE_CONTROL_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/THROTTLE_CONTROL_ROUTINES.agc) | 106 | p. 794 | `HEADER` |
| `FLATOUT2` | [THROTTLE_CONTROL_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/THROTTLE_CONTROL_ROUTINES.agc) | 108 | p. 794 | `HEADER` |
| `DOPIF` | [THROTTLE_CONTROL_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/THROTTLE_CONTROL_ROUTINES.agc) | 120 | p. 794 | `HEADER` |
| `DOIT` | [THROTTLE_CONTROL_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/THROTTLE_CONTROL_ROUTINES.agc) | 130 | p. 795 | `HEADER` |
| `FWCOMP` | [THROTTLE_CONTROL_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/THROTTLE_CONTROL_ROUTINES.agc) | 165 | p. 795 | `HEADER` |
| `THDUMP` | [THROTTLE_CONTROL_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/THROTTLE_CONTROL_ROUTINES.agc) | 193 | p. 796 | `HEADER` |
| `FLATOUT` | [THROTTLE_CONTROL_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/THROTTLE_CONTROL_ROUTINES.agc) | 197 | p. 796 | `HEADER` |
| `WHATOUT` | [THROTTLE_CONTROL_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/THROTTLE_CONTROL_ROUTINES.agc) | 198 | p. 796 | `HEADER` |
| `MASSMULT` | [THROTTLE_CONTROL_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/THROTTLE_CONTROL_ROUTINES.agc) | 208 | p. 796 | `HEADER` |
| `FEXTRA` | [THROTTLE_CONTROL_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/THROTTLE_CONTROL_ROUTINES.agc) | 226 | p. 797 | `HEADER` |
| `/AF/CNST` | [THROTTLE_CONTROL_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/THROTTLE_CONTROL_ROUTINES.agc) | 228 | p. 797 | `HEADER` |
| `NEWPHASE` | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc) | 61 | p. 798 | `HEADER` |
| `PREGUIDE` | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc) | 68 | p. 798 | `HEADER` |
| `WHATGUID` | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc) | 75 | p. 798 | `HEADER` |
| `AFTRGUID` | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc) | 82 | p. 798 | `HEADER` |
| `WHATEXIT` | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc) | 90 | p. 799 | `HEADER` |
| `WHATDISP` | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc) | 95 | p. 799 | `HEADER` |
| `WHATALM` | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc) | 102 | p. 799 | `HEADER` |
| `TARGTDEX` | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc) | 108 | p. 799 | `HEADER` |
| `GUIDSUB` | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc) | 122 | p. 799 | `HEADER` |
| `LUNLAND` | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc) | 127 | p. 799 | `HEADER` |
| `GUILDEN` | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc) | 144 | p. 800 | `HEADER` |
| `STARTP66` | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc) | 152 | p. 800 | `HEADER` |
| `STRTP66A` | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc) | 158 | p. 800 | `HEADER` |
| `VRTSTART` | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc) | 183 | p. 800 | `HEADER` |
| `STARTP67` | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc) | 196 | p. 801 | `HEADER` |
| `GUILDRET` | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc) | 233 | p. 801 | `HEADER` |
| `BRSPOT1` | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc) | 254 | p. 802 | `HEADER` |
| `P65START` | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc) | 261 | p. 802 | `HEADER` |
| `STARTP64` | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc) | 269 | p. 802 | `HEADER` |
| `TTFINCR` | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc) | 297 | p. 803 | `HEADER` |
| `BRSPOT2` | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc) | 337 | p. 804 | `HEADER` |
| `REDESIG` | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc) | 344 | p. 804 | `HEADER` |
| `REDES1` | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc) | 393 | p. 805 | `HEADER` |
| `CALCRGVG` | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc) | 443 | p. 806 | `HEADER` |
| `RGVGCALC` | [LUNAR_LANDING_GUIDANCE_EQUATIONS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_LANDING_GUIDANCE_EQUATIONS.agc) | 452 | p. 806 | `HEADER` |
| `R10,R11` | [P70-P71.agc](../../../../reference/source/agc/virtualagc-Luminary099/P70-P71.agc) | 42 | p. 829 | `HEADER` |
| `PIPCTR1` | [P70-P71.agc](../../../../reference/source/agc/virtualagc-Luminary099/P70-P71.agc) | 51 | p. 829 | `HEADER` |
| `PIPCTR` | [P70-P71.agc](../../../../reference/source/agc/virtualagc-Luminary099/P70-P71.agc) | 52 | p. 829 | `HEADER` |
| `R10,R11A` | [P70-P71.agc](../../../../reference/source/agc/virtualagc-Luminary099/P70-P71.agc) | 56 | p. 829 | `HEADER` |
| `10,11` | [P70-P71.agc](../../../../reference/source/agc/virtualagc-Luminary099/P70-P71.agc) | 78 | p. 829 | `HEADER` |
| `P70` | [P70-P71.agc](../../../../reference/source/agc/virtualagc-Luminary099/P70-P71.agc) | 110 | p. 830 | `HEADER` |
| `P70A` | [P70-P71.agc](../../../../reference/source/agc/virtualagc-Luminary099/P70-P71.agc) | 111 | p. 830 | `HEADER` |
| `P71` | [P70-P71.agc](../../../../reference/source/agc/virtualagc-Luminary099/P70-P71.agc) | 113 | p. 830 | `HEADER` |
| `P71A` | [P70-P71.agc](../../../../reference/source/agc/virtualagc-Luminary099/P70-P71.agc) | 114 | p. 830 | `HEADER` |
| `CNTABTAD` | [P70-P71.agc](../../../../reference/source/agc/virtualagc-Luminary099/P70-P71.agc) | 122 | p. 830 | `HEADER` |
| `1DEC70` | [P70-P71.agc](../../../../reference/source/agc/virtualagc-Luminary099/P70-P71.agc) | 124 | p. 830 | `HEADER` |
| `1DEC71` | [P70-P71.agc](../../../../reference/source/agc/virtualagc-Luminary099/P70-P71.agc) | 125 | p. 830 | `HEADER` |
| `CONTABRT` | [P70-P71.agc](../../../../reference/source/agc/virtualagc-Luminary099/P70-P71.agc) | 132 | p. 830 | `HEADER` |
| `ABRTJADR` | [P70-P71.agc](../../../../reference/source/agc/virtualagc-Luminary099/P70-P71.agc) | 137 | p. 831 | `HEADER` |
| `ABRTJASK` | [P70-P71.agc](../../../../reference/source/agc/virtualagc-Luminary099/P70-P71.agc) | 139 | p. 831 | `HEADER` |
| `SVEXITAD` | [P70-P71.agc](../../../../reference/source/agc/virtualagc-Luminary099/P70-P71.agc) | 211 | p. 832 | `HEADER` |
| `MODE70` | [P70-P71.agc](../../../../reference/source/agc/virtualagc-Luminary099/P70-P71.agc) | 213 | p. 832 | `HEADER` |
| `MODE71` | [P70-P71.agc](../../../../reference/source/agc/virtualagc-Luminary099/P70-P71.agc) | 215 | p. 832 | `HEADER` |
| `DAPBITS` | [P70-P71.agc](../../../../reference/source/agc/virtualagc-Luminary099/P70-P71.agc) | 217 | p. 832 | `HEADER` |
| `GOABORT` | [P70-P71.agc](../../../../reference/source/agc/virtualagc-Luminary099/P70-P71.agc) | 225 | p. 832 | `HEADER` |
| `70DEC` | [P70-P71.agc](../../../../reference/source/agc/virtualagc-Luminary099/P70-P71.agc) | 248 | p. 833 | `HEADER` |
| `P70INIT` | [P70-P71.agc](../../../../reference/source/agc/virtualagc-Luminary099/P70-P71.agc) | 251 | p. 833 | `HEADER` |
| `INJTARG` | [P70-P71.agc](../../../../reference/source/agc/virtualagc-Luminary099/P70-P71.agc) | 283 | p. 833 | `HEADER` |
| `BOTHPOLY` | [P70-P71.agc](../../../../reference/source/agc/virtualagc-Luminary099/P70-P71.agc) | 285 | p. 833 | `HEADER` |
| `UPRATE` | [P70-P71.agc](../../../../reference/source/agc/virtualagc-Luminary099/P70-P71.agc) | 304 | p. 834 | `HEADER` |
| `P12LM` | [P12.agc](../../../../reference/source/agc/virtualagc-Luminary099/P12.agc) | 42 | p. 838 | `HEADER` |
| `P12LMB` | [P12.agc](../../../../reference/source/agc/virtualagc-Luminary099/P12.agc) | 86 | p. 839 | `HEADER` |
| `NEWLOAD` | [P12.agc](../../../../reference/source/agc/virtualagc-Luminary099/P12.agc) | 118 | p. 839 | `HEADER` |
| `P12RET` | [P12.agc](../../../../reference/source/agc/virtualagc-Luminary099/P12.agc) | 154 | p. 840 | `HEADER` |
| `YAWDUN` | [P12.agc](../../../../reference/source/agc/virtualagc-Luminary099/P12.agc) | 164 | p. 840 | `HEADER` |
| `P12INIT` | [P12.agc](../../../../reference/source/agc/virtualagc-Luminary099/P12.agc) | 186 | p. 840 | `HEADER` |
| `COMMINIT` | [P12.agc](../../../../reference/source/agc/virtualagc-Luminary099/P12.agc) | 207 | p. 841 | `HEADER` |
| `P12ADRES` | [P12.agc](../../../../reference/source/agc/virtualagc-Luminary099/P12.agc) | 223 | p. 841 | `HEADER` |
| `GUIDINIT` | [P12.agc](../../../../reference/source/agc/virtualagc-Luminary099/P12.agc) | 229 | p. 841 | `HEADER` |
| `49FPS` | [P12.agc](../../../../reference/source/agc/virtualagc-Luminary099/P12.agc) | 248 | p. 842 | `HEADER` |
| `VINJNOM` | [P12.agc](../../../../reference/source/agc/virtualagc-Luminary099/P12.agc) | 249 | p. 842 | `HEADER` |
| `RDOTDNOM` | [P12.agc](../../../../reference/source/agc/virtualagc-Luminary099/P12.agc) | 250 | p. 842 | `HEADER` |
| `ATMAG` | [ASCENT_GUIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ASCENT_GUIDANCE.agc) | 45 | p. 843 | `HEADER` |
| `BIT3H` | [ASCENT_GUIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ASCENT_GUIDANCE.agc) | 89 | p. 844 | `HEADER` |
| `ASCENT` | [ASCENT_GUIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ASCENT_GUIDANCE.agc) | 97 | p. 845 | `HEADER` |
| `MAINENG` | [ASCENT_GUIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ASCENT_GUIDANCE.agc) | 166 | p. 846 | `HEADER` |
| `T2TEST` | [ASCENT_GUIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ASCENT_GUIDANCE.agc) | 186 | p. 846 | `HEADER` |
| `NORATES` | [ASCENT_GUIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ASCENT_GUIDANCE.agc) | 212 | p. 847 | `HEADER` |
| `RATES` | [ASCENT_GUIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ASCENT_GUIDANCE.agc) | 218 | p. 847 | `HEADER` |
| `CHKBMAG` | [ASCENT_GUIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ASCENT_GUIDANCE.agc) | 244 | p. 848 | `HEADER` |
| `PROK` | [ASCENT_GUIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ASCENT_GUIDANCE.agc) | 254 | p. 848 | `HEADER` |
| `CONST` | [ASCENT_GUIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ASCENT_GUIDANCE.agc) | 269 | p. 848 | `HEADER` |
| `CMPONENT` | [ASCENT_GUIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ASCENT_GUIDANCE.agc) | 285 | p. 848 | `HEADER` |
| `NO-ATP` | [ASCENT_GUIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ASCENT_GUIDANCE.agc) | 323 | p. 849 | `HEADER` |
| `AIMER` | [ASCENT_GUIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ASCENT_GUIDANCE.agc) | 329 | p. 849 | `HEADER` |
| `MAINLINE` | [ASCENT_GUIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ASCENT_GUIDANCE.agc) | 345 | p. 850 | `HEADER` |
| `CLRXFLAG` | [ASCENT_GUIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ASCENT_GUIDANCE.agc) | 355 | p. 850 | `HEADER` |
| `ASCTERM` | [ASCENT_GUIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ASCENT_GUIDANCE.agc) | 358 | p. 850 | `HEADER` |
| `ASCTERM1` | [ASCENT_GUIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ASCENT_GUIDANCE.agc) | 366 | p. 850 | `HEADER` |
| `ASCTERM2` | [ASCENT_GUIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ASCENT_GUIDANCE.agc) | 379 | p. 850 | `HEADER` |
| `ASCTERM3` | [ASCENT_GUIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ASCENT_GUIDANCE.agc) | 380 | p. 850 | `HEADER` |
| `ASCTERM4` | [ASCENT_GUIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ASCENT_GUIDANCE.agc) | 381 | p. 850 | `HEADER` |
| `CHECKALT` | [ASCENT_GUIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ASCENT_GUIDANCE.agc) | 387 | p. 850 | `HEADER` |
| `EXITVR` | [ASCENT_GUIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ASCENT_GUIDANCE.agc) | 394 | p. 851 | `HEADER` |
| `EXITVR1` | [ASCENT_GUIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ASCENT_GUIDANCE.agc) | 403 | p. 851 | `HEADER` |
| `ANG1CHEK` | [ASCENT_GUIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ASCENT_GUIDANCE.agc) | 411 | p. 851 | `HEADER` |
| `OFFROT` | [ASCENT_GUIDANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/ASCENT_GUIDANCE.agc) | 423 | p. 851 | `HEADER` |
| `PREREAD` | [SERVICER.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICER.agc) | 51 | p. 857 | `HEADER` |
| `BIBIBIAS` | [SERVICER.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICER.agc) | 58 | p. 857 | `HEADER` |
| `GOREADAX` | [SERVICER.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICER.agc) | 81 | p. 857 | `HEADER` |
| `READACCS` | [SERVICER.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICER.agc) | 88 | p. 858 | `HEADER` |
| `PIPSDONE` | [SERVICER.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICER.agc) | 101 | p. 858 | `HEADER` |
| `REDO5.5` | [SERVICER.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICER.agc) | 103 | p. 858 | `HEADER` |
| `MAKEACCS` | [SERVICER.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICER.agc) | 147 | p. 859 | `HEADER` |
| `AVEGOUT` | [SERVICER.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICER.agc) | 150 | p. 859 | `HEADER` |
| `GNUTFAZ5` | [SERVICER.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICER.agc) | 158 | p. 859 | `HEADER` |
| `GNUFAZE5` | [SERVICER.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICER.agc) | 163 | p. 859 | `HEADER` |
| `AVOUTCAD` | [SERVICER.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICER.agc) | 169 | p. 859 | `HEADER` |
| `ENDJBCAD` | [SERVICER.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICER.agc) | 171 | p. 859 | `HEADER` |
| `SERVICER` | [SERVICER.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICER.agc) | 184 | p. 860 | `HEADER` |
| `GETABVAL` | [SERVICER.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICER.agc) | 196 | p. 860 | `HEADER` |
| `MASSMON` | [SERVICER.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICER.agc) | 208 | p. 860 | `HEADER` |
| `MOONSPOT` | [SERVICER.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICER.agc) | 228 | p. 860 | `HEADER` |
| `AVERAGEG` | [SERVICER.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICER.agc) | 243 | p. 861 | `HEADER` |
| `GOSERV` | [SERVICER.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICER.agc) | 248 | p. 861 | `HEADER` |
| `COPYCYCL` | [SERVICER.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICER.agc) | 250 | p. 861 | `HEADER` |
| `DVMON` | [SERVICER.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICER.agc) | 271 | p. 861 | `HEADER` |
| `DVCNTSET` | [SERVICER.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICER.agc) | 280 | p. 861 | `HEADER` |
| `USEGTS` | [SERVICER.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICER.agc) | 295 | p. 862 | `HEADER` |
| `NODVMON1` | [SERVICER.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICER.agc) | 300 | p. 862 | `HEADER` |
| `NODVMON2` | [SERVICER.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICER.agc) | 304 | p. 862 | `HEADER` |
| `LOTHRUST` | [SERVICER.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICER.agc) | 309 | p. 862 | `HEADER` |
| `LANDISP` | [LANDING_ANALOG_DISPLAYS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LANDING_ANALOG_DISPLAYS.agc) | 40 | p. 898 | `HEADER` |
| `ALTROUT` | [LANDING_ANALOG_DISPLAYS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LANDING_ANALOG_DISPLAYS.agc) | 52 | p. 898 | `HEADER` |
| `ARCOMP` | [LANDING_ANALOG_DISPLAYS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LANDING_ANALOG_DISPLAYS.agc) | 59 | p. 898 | `HEADER` |
| `DATAOUT` | [LANDING_ANALOG_DISPLAYS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LANDING_ANALOG_DISPLAYS.agc) | 89 | p. 899 | `HEADER` |
| `ALTOUT` | [LANDING_ANALOG_DISPLAYS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LANDING_ANALOG_DISPLAYS.agc) | 95 | p. 899 | `HEADER` |
| `ZDATA2` | [LANDING_ANALOG_DISPLAYS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LANDING_ANALOG_DISPLAYS.agc) | 120 | p. 899 | `HEADER` |
| `OLDDATA` | [LANDING_ANALOG_DISPLAYS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LANDING_ANALOG_DISPLAYS.agc) | 122 | p. 899 | `HEADER` |
| `NEWDATA` | [LANDING_ANALOG_DISPLAYS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LANDING_ANALOG_DISPLAYS.agc) | 140 | p. 900 | `HEADER` |
| `DISINDAT` | [LANDING_ANALOG_DISPLAYS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LANDING_ANALOG_DISPLAYS.agc) | 149 | p. 900 | `HEADER` |
| `INTLZE` | [LANDING_ANALOG_DISPLAYS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LANDING_ANALOG_DISPLAYS.agc) | 182 | p. 900 | `HEADER` |
| `SPEEDRUN` | [LANDING_ANALOG_DISPLAYS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LANDING_ANALOG_DISPLAYS.agc) | 191 | p. 901 | `HEADER` |
| `GET22/32` | [LANDING_ANALOG_DISPLAYS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LANDING_ANALOG_DISPLAYS.agc) | 306 | p. 903 | `HEADER` |
| `LATFWDV` | [LANDING_ANALOG_DISPLAYS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LANDING_ANALOG_DISPLAYS.agc) | 316 | p. 903 | `HEADER` |
| `VMONITOR` | [LANDING_ANALOG_DISPLAYS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LANDING_ANALOG_DISPLAYS.agc) | 349 | p. 904 | `HEADER` |
| `CHKLASTY` | [LANDING_ANALOG_DISPLAYS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LANDING_ANALOG_DISPLAYS.agc) | 368 | p. 904 | `HEADER` |
| `LASTOK` | [LANDING_ANALOG_DISPLAYS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LANDING_ANALOG_DISPLAYS.agc) | 383 | p. 904 | `HEADER` |
| `LASTPOSY` | [LANDING_ANALOG_DISPLAYS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LANDING_ANALOG_DISPLAYS.agc) | 394 | p. 905 | `HEADER` |
| `POSVMAXY` | [LANDING_ANALOG_DISPLAYS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LANDING_ANALOG_DISPLAYS.agc) | 401 | p. 905 | `HEADER` |
| `LASTNEGY` | [LANDING_ANALOG_DISPLAYS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LANDING_ANALOG_DISPLAYS.agc) | 408 | p. 905 | `HEADER` |
| `NEGVMAXY` | [LANDING_ANALOG_DISPLAYS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LANDING_ANALOG_DISPLAYS.agc) | 414 | p. 905 | `HEADER` |
| `LVLIMITS` | [LANDING_ANALOG_DISPLAYS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LANDING_ANALOG_DISPLAYS.agc) | 422 | p. 905 | `HEADER` |
| `LATVPOS` | [LANDING_ANALOG_DISPLAYS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LANDING_ANALOG_DISPLAYS.agc) | 449 | p. 906 | `HEADER` |
| `LATVNEG` | [LANDING_ANALOG_DISPLAYS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LANDING_ANALOG_DISPLAYS.agc) | 454 | p. 906 | `HEADER` |
| `NEGLMLV` | [LANDING_ANALOG_DISPLAYS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LANDING_ANALOG_DISPLAYS.agc) | 461 | p. 906 | `HEADER` |
| `LVMINLM` | [LANDING_ANALOG_DISPLAYS.agc](../../../../reference/source/agc/virtualagc-Luminary099/LANDING_ANALOG_DISPLAYS.agc) | 480 | p. 906 | `HEADER` |
| `INITCDUW` | [FINDCDUW_-_GUIDAP_INTERFACE.agc](../../../../reference/source/agc/virtualagc-Luminary099/FINDCDUW_-_GUIDAP_INTERFACE.agc) | 113 | p. 910 | `HEADER` |
| `FINDCDUW` | [FINDCDUW_-_GUIDAP_INTERFACE.agc](../../../../reference/source/agc/virtualagc-Luminary099/FINDCDUW_-_GUIDAP_INTERFACE.agc) | 123 | p. 910 | `HEADER` |
| `PAUTNO` | [FINDCDUW_-_GUIDAP_INTERFACE.agc](../../../../reference/source/agc/virtualagc-Luminary099/FINDCDUW_-_GUIDAP_INTERFACE.agc) | 180 | p. 912 | `HEADER` |
| `AFTRFLTR` | [FINDCDUW_-_GUIDAP_INTERFACE.agc](../../../../reference/source/agc/virtualagc-Luminary099/FINDCDUW_-_GUIDAP_INTERFACE.agc) | 215 | p. 913 | `HEADER` |
| `FETCHZNB` | [FINDCDUW_-_GUIDAP_INTERFACE.agc](../../../../reference/source/agc/virtualagc-Luminary099/FINDCDUW_-_GUIDAP_INTERFACE.agc) | 222 | p. 913 | `HEADER` |
| `DCMCL` | [FINDCDUW_-_GUIDAP_INTERFACE.agc](../../../../reference/source/agc/virtualagc-Luminary099/FINDCDUW_-_GUIDAP_INTERFACE.agc) | 233 | p. 913 | `HEADER` |
| `MGARET` | [FINDCDUW_-_GUIDAP_INTERFACE.agc](../../../../reference/source/agc/virtualagc-Luminary099/FINDCDUW_-_GUIDAP_INTERFACE.agc) | 276 | p. 914 | `HEADER` |
| `DELGMBLP` | [FINDCDUW_-_GUIDAP_INTERFACE.agc](../../../../reference/source/agc/virtualagc-Luminary099/FINDCDUW_-_GUIDAP_INTERFACE.agc) | 280 | p. 914 | `HEADER` |
| `CDUWXFR` | [FINDCDUW_-_GUIDAP_INTERFACE.agc](../../../../reference/source/agc/virtualagc-Luminary099/FINDCDUW_-_GUIDAP_INTERFACE.agc) | 421 | p. 918 | `HEADER` |
| `TCQCDUW` | [FINDCDUW_-_GUIDAP_INTERFACE.agc](../../../../reference/source/agc/virtualagc-Luminary099/FINDCDUW_-_GUIDAP_INTERFACE.agc) | 453 | p. 918 | `HEADER` |
| `FLTRSUB` | [FINDCDUW_-_GUIDAP_INTERFACE.agc](../../../../reference/source/agc/virtualagc-Luminary099/FINDCDUW_-_GUIDAP_INTERFACE.agc) | 464 | p. 919 | `HEADER` |
| `UNWCTEST` | [FINDCDUW_-_GUIDAP_INTERFACE.agc](../../../../reference/source/agc/virtualagc-Luminary099/FINDCDUW_-_GUIDAP_INTERFACE.agc) | 483 | p. 919 | `HEADER` |
| `NB2CDUSP` | [FINDCDUW_-_GUIDAP_INTERFACE.agc](../../../../reference/source/agc/virtualagc-Luminary099/FINDCDUW_-_GUIDAP_INTERFACE.agc) | 497 | p. 920 | `HEADER` |
| `16OCT` | [FINDCDUW_-_GUIDAP_INTERFACE.agc](../../../../reference/source/agc/virtualagc-Luminary099/FINDCDUW_-_GUIDAP_INTERFACE.agc) | 539 | p. 920 | `HEADER` |
| `DVBYCOSM` | [FINDCDUW_-_GUIDAP_INTERFACE.agc](../../../../reference/source/agc/virtualagc-Luminary099/FINDCDUW_-_GUIDAP_INTERFACE.agc) | 555 | p. 921 | `HEADER` |
| `ARCTRGSP` | [FINDCDUW_-_GUIDAP_INTERFACE.agc](../../../../reference/source/agc/virtualagc-Luminary099/FINDCDUW_-_GUIDAP_INTERFACE.agc) | 581 | p. 922 | `HEADER` |
| `USECOS` | [FINDCDUW_-_GUIDAP_INTERFACE.agc](../../../../reference/source/agc/virtualagc-Luminary099/FINDCDUW_-_GUIDAP_INTERFACE.agc) | 610 | p. 922 | `HEADER` |
| `SINZERO` | [FINDCDUW_-_GUIDAP_INTERFACE.agc](../../../../reference/source/agc/virtualagc-Luminary099/FINDCDUW_-_GUIDAP_INTERFACE.agc) | 620 | p. 922 | `HEADER` |
| `SPARCSIN` | [FINDCDUW_-_GUIDAP_INTERFACE.agc](../../../../reference/source/agc/virtualagc-Luminary099/FINDCDUW_-_GUIDAP_INTERFACE.agc) | 633 | p. 923 | `HEADER` |
| `DPL1` | [FINDCDUW_-_GUIDAP_INTERFACE.agc](../../../../reference/source/agc/virtualagc-Luminary099/FINDCDUW_-_GUIDAP_INTERFACE.agc) | 656 | p. 923 | `HEADER` |
| `DPL3` | [FINDCDUW_-_GUIDAP_INTERFACE.agc](../../../../reference/source/agc/virtualagc-Luminary099/FINDCDUW_-_GUIDAP_INTERFACE.agc) | 657 | p. 923 | `HEADER` |
| `DPL5` | [FINDCDUW_-_GUIDAP_INTERFACE.agc](../../../../reference/source/agc/virtualagc-Luminary099/FINDCDUW_-_GUIDAP_INTERFACE.agc) | 658 | p. 923 | `HEADER` |
| `DPL7` | [FINDCDUW_-_GUIDAP_INTERFACE.agc](../../../../reference/source/agc/virtualagc-Luminary099/FINDCDUW_-_GUIDAP_INTERFACE.agc) | 659 | p. 923 | `HEADER` |
| `DPL9` | [FINDCDUW_-_GUIDAP_INTERFACE.agc](../../../../reference/source/agc/virtualagc-Luminary099/FINDCDUW_-_GUIDAP_INTERFACE.agc) | 660 | p. 923 | `HEADER` |
| `LIMITSUB` | [FINDCDUW_-_GUIDAP_INTERFACE.agc](../../../../reference/source/agc/virtualagc-Luminary099/FINDCDUW_-_GUIDAP_INTERFACE.agc) | 669 | p. 924 | `HEADER` |
| `PROG52` | [P51-P53.agc](../../../../reference/source/agc/virtualagc-Luminary099/P51-P53.agc) | 135 | p. 927 | `HEADER` |
| `P52A` | [P51-P53.agc](../../../../reference/source/agc/virtualagc-Luminary099/P51-P53.agc) | 144 | p. 928 | `HEADER` |
| `P52B` | [P51-P53.agc](../../../../reference/source/agc/virtualagc-Luminary099/P51-P53.agc) | 146 | p. 928 | `HEADER` |
| `P52E` | [P51-P53.agc](../../../../reference/source/agc/virtualagc-Luminary099/P51-P53.agc) | 163 | p. 928 | `HEADER` |
| `OPT4` | [P51-P53.agc](../../../../reference/source/agc/virtualagc-Luminary099/P51-P53.agc) | 167 | p. 928 | `HEADER` |
| `P52T` | [P51-P53.agc](../../../../reference/source/agc/virtualagc-Luminary099/P51-P53.agc) | 171 | p. 928 | `HEADER` |
| `P52V` | [P51-P53.agc](../../../../reference/source/agc/virtualagc-Luminary099/P51-P53.agc) | 187 | p. 928 | `HEADER` |
| `P52W` | [P51-P53.agc](../../../../reference/source/agc/virtualagc-Luminary099/P51-P53.agc) | 199 | p. 930 | `HEADER` |
| `P52D` | [P51-P53.agc](../../../../reference/source/agc/virtualagc-Luminary099/P51-P53.agc) | 203 | p. 930 | `HEADER` |
| `P52H` | [P51-P53.agc](../../../../reference/source/agc/virtualagc-Luminary099/P51-P53.agc) | 211 | p. 930 | `HEADER` |
| `REGCOARS` | [P51-P53.agc](../../../../reference/source/agc/virtualagc-Luminary099/P51-P53.agc) | 214 | p. 930 | `HEADER` |
| `COARSRET` | [P51-P53.agc](../../../../reference/source/agc/virtualagc-Luminary099/P51-P53.agc) | 217 | p. 930 | `HEADER` |
| `P52F` | [P51-P53.agc](../../../../reference/source/agc/virtualagc-Luminary099/P51-P53.agc) | 220 | p. 930 | `HEADER` |
| `P52OUT` | [P51-P53.agc](../../../../reference/source/agc/virtualagc-Luminary099/P51-P53.agc) | 222 | p. 930 | `HEADER` |
| `VB05N09` | [P51-P53.agc](../../../../reference/source/agc/virtualagc-Luminary099/P51-P53.agc) | 224 | p. 930 | `HEADER` |
| `V06N34*` | [P51-P53.agc](../../../../reference/source/agc/virtualagc-Luminary099/P51-P53.agc) | 225 | p. 930 | `HEADER` |
| `COARSTYP` | [P51-P53.agc](../../../../reference/source/agc/virtualagc-Luminary099/P51-P53.agc) | 230 | p. 931 | `HEADER` |
| `P52LS` | [P51-P53.agc](../../../../reference/source/agc/virtualagc-Luminary099/P51-P53.agc) | 257 | p. 932 | `HEADER` |
| `N89DISP` | [P51-P53.agc](../../../../reference/source/agc/virtualagc-Luminary099/P51-P53.agc) | 286 | p. 933 | `HEADER` |
| `LSDISP` | [P51-P53.agc](../../../../reference/source/agc/virtualagc-Luminary099/P51-P53.agc) | 299 | p. 933 | `HEADER` |
| `V06N89*` | [P51-P53.agc](../../../../reference/source/agc/virtualagc-Luminary099/P51-P53.agc) | 319 | p. 933 | `HEADER` |
| `S50` | [P51-P53.agc](../../../../reference/source/agc/virtualagc-Luminary099/P51-P53.agc) | 377 | p. 935 | `HEADER` |
| `LOCSAM` | [P51-P53.agc](../../../../reference/source/agc/virtualagc-Luminary099/P51-P53.agc) | 378 | p. 935 | `HEADER` |
| `EARTCNTR` | [P51-P53.agc](../../../../reference/source/agc/virtualagc-Luminary099/P51-P53.agc) | 390 | p. 935 | `HEADER` |
| `MOONCNTR` | [P51-P53.agc](../../../../reference/source/agc/virtualagc-Luminary099/P51-P53.agc) | 407 | p. 935 | `HEADER` |
| `LUNPOS` | [LUNAR_AND_SOLAR_EPHEMERIDES_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_AND_SOLAR_EPHEMERIDES_SUBROUTINES.agc) | 113 | p. 985 | `HEADER` |
| `LSPOS` | [LUNAR_AND_SOLAR_EPHEMERIDES_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_AND_SOLAR_EPHEMERIDES_SUBROUTINES.agc) | 115 | p. 985 | `HEADER` |
| `POSITA` | [LUNAR_AND_SOLAR_EPHEMERIDES_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_AND_SOLAR_EPHEMERIDES_SUBROUTINES.agc) | 130 | p. 985 | `HEADER` |
| `POSITB` | [LUNAR_AND_SOLAR_EPHEMERIDES_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_AND_SOLAR_EPHEMERIDES_SUBROUTINES.agc) | 133 | p. 985 | `HEADER` |
| `POSITD` | [LUNAR_AND_SOLAR_EPHEMERIDES_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_AND_SOLAR_EPHEMERIDES_SUBROUTINES.agc) | 149 | p. 986 | `HEADER` |
| `POSITF` | [LUNAR_AND_SOLAR_EPHEMERIDES_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_AND_SOLAR_EPHEMERIDES_SUBROUTINES.agc) | 166 | p. 986 | `HEADER` |
| `POSITE` | [LUNAR_AND_SOLAR_EPHEMERIDES_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_AND_SOLAR_EPHEMERIDES_SUBROUTINES.agc) | 188 | p. 987 | `HEADER` |
| `LUNVEL` | [LUNAR_AND_SOLAR_EPHEMERIDES_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_AND_SOLAR_EPHEMERIDES_SUBROUTINES.agc) | 193 | p. 987 | `HEADER` |
| `STMP` | [LUNAR_AND_SOLAR_EPHEMERIDES_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_AND_SOLAR_EPHEMERIDES_SUBROUTINES.agc) | 198 | p. 987 | `HEADER` |
| `GTMP` | [LUNAR_AND_SOLAR_EPHEMERIDES_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_AND_SOLAR_EPHEMERIDES_SUBROUTINES.agc) | 199 | p. 987 | `HEADER` |
| `TIMEP` | [LUNAR_AND_SOLAR_EPHEMERIDES_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/LUNAR_AND_SOLAR_EPHEMERIDES_SUBROUTINES.agc) | 200 | p. 987 | `HEADER` |
| `DODOWNTM` | [DOWN-TELEMETRY_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWN-TELEMETRY_PROGRAM.agc) | 178 | p. 991 | `HEADER` |
| `WO1` | [DOWN-TELEMETRY_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWN-TELEMETRY_PROGRAM.agc) | 182 | p. 991 | `HEADER` |
| `DNPHASE1` | [DOWN-TELEMETRY_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWN-TELEMETRY_PROGRAM.agc) | 186 | p. 991 | `HEADER` |
| `DNPHASE2` | [DOWN-TELEMETRY_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWN-TELEMETRY_PROGRAM.agc) | 192 | p. 991 | `HEADER` |
| `DODNADR` | [DOWN-TELEMETRY_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWN-TELEMETRY_PROGRAM.agc) | 193 | p. 991 | `HEADER` |
| `MINTIME2` | [DOWN-TELEMETRY_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWN-TELEMETRY_PROGRAM.agc) | 194 | p. 991 | `HEADER` |
| `DNADRDCR` | [DOWN-TELEMETRY_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWN-TELEMETRY_PROGRAM.agc) | 200 | p. 992 | `HEADER` |
| `CHKLIST` | [DOWN-TELEMETRY_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWN-TELEMETRY_PROGRAM.agc) | 202 | p. 992 | `HEADER` |
| `NEWLIST` | [DOWN-TELEMETRY_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWN-TELEMETRY_PROGRAM.agc) | 206 | p. 992 | `HEADER` |
| `NEXTINCL` | [DOWN-TELEMETRY_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWN-TELEMETRY_PROGRAM.agc) | 211 | p. 992 | `HEADER` |
| `MINB1314` | [DOWN-TELEMETRY_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWN-TELEMETRY_PROGRAM.agc) | 224 | p. 992 | `HEADER` |
| `SETWO` | [DOWN-TELEMETRY_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWN-TELEMETRY_PROGRAM.agc) | 226 | p. 992 | `HEADER` |
| `DODNCHAN` | [DOWN-TELEMETRY_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWN-TELEMETRY_PROGRAM.agc) | 235 | p. 992 | `HEADER` |
| `WOZERO` | [DOWN-TELEMETRY_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWN-TELEMETRY_PROGRAM.agc) | 247 | p. 992 | `HEADER` |
| `DODNPTR` | [DOWN-TELEMETRY_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWN-TELEMETRY_PROGRAM.agc) | 253 | p. 993 | `HEADER` |
| `SNAPLOOP` | [DOWN-TELEMETRY_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWN-TELEMETRY_PROGRAM.agc) | 272 | p. 993 | `HEADER` |
| `SNAPAGN` | [DOWN-TELEMETRY_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWN-TELEMETRY_PROGRAM.agc) | 283 | p. 993 | `HEADER` |
| `LDNPHAS2` | [DOWN-TELEMETRY_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWN-TELEMETRY_PROGRAM.agc) | 288 | p. 993 | `HEADER` |
| `SNAPEND` | [DOWN-TELEMETRY_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWN-TELEMETRY_PROGRAM.agc) | 301 | p. 994 | `HEADER` |
| `FETCH2WD` | [DOWN-TELEMETRY_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWN-TELEMETRY_PROGRAM.agc) | 303 | p. 994 | `HEADER` |
| `DOSUBLST` | [DOWN-TELEMETRY_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWN-TELEMETRY_PROGRAM.agc) | 316 | p. 994 | `HEADER` |
| `NEXTINSL` | [DOWN-TELEMETRY_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWN-TELEMETRY_PROGRAM.agc) | 317 | p. 994 | `HEADER` |
| `DNTMEXIT` | [DOWN-TELEMETRY_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWN-TELEMETRY_PROGRAM.agc) | 331 | p. 994 | `HEADER` |
| `TMEXITL` | [DOWN-TELEMETRY_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWN-TELEMETRY_PROGRAM.agc) | 334 | p. 994 | `HEADER` |
| `TMRESUME` | [DOWN-TELEMETRY_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DOWN-TELEMETRY_PROGRAM.agc) | 336 | p. 994 | `HEADER` |
| `BANKCALL` | [INTER-BANK_COMMUNICATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTER-BANK_COMMUNICATION.agc) | 43 | p. 998 | `HEADER` |
| `SWCALL` | [INTER-BANK_COMMUNICATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTER-BANK_COMMUNICATION.agc) | 50 | p. 998 | `HEADER` |
| `SWRETURN` | [INTER-BANK_COMMUNICATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTER-BANK_COMMUNICATION.agc) | 58 | p. 998 | `HEADER` |
| `POSTJUMP` | [INTER-BANK_COMMUNICATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTER-BANK_COMMUNICATION.agc) | 66 | p. 998 | `HEADER` |
| `BANKJUMP` | [INTER-BANK_COMMUNICATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTER-BANK_COMMUNICATION.agc) | 72 | p. 998 | `HEADER` |
| `Q+10000` | [INTER-BANK_COMMUNICATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTER-BANK_COMMUNICATION.agc) | 75 | p. 998 | `HEADER` |
| `PRIO12` | [INTER-BANK_COMMUNICATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTER-BANK_COMMUNICATION.agc) | 76 | p. 998 | `HEADER` |
| `MAKECADR` | [INTER-BANK_COMMUNICATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTER-BANK_COMMUNICATION.agc) | 81 | p. 999 | `HEADER` |
| `SUPDACAL` | [INTER-BANK_COMMUNICATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTER-BANK_COMMUNICATION.agc) | 86 | p. 999 | `HEADER` |
| `IBNKCALL` | [INTER-BANK_COMMUNICATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTER-BANK_COMMUNICATION.agc) | 109 | p. 1000 | `HEADER` |
| `ISWCALL` | [INTER-BANK_COMMUNICATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTER-BANK_COMMUNICATION.agc) | 114 | p. 1000 | `HEADER` |
| `ISWRETRN` | [INTER-BANK_COMMUNICATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTER-BANK_COMMUNICATION.agc) | 122 | p. 1000 | `HEADER` |
| `USPRCADR` | [INTER-BANK_COMMUNICATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTER-BANK_COMMUNICATION.agc) | 132 | p. 1000 | `HEADER` |
| `SUPERSW` | [INTER-BANK_COMMUNICATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTER-BANK_COMMUNICATION.agc) | 177 | p. 1001 | `HEADER` |
| `INTPRET` | [INTERPRETER.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETER.agc) | 54 | p. 1002 | `HEADER` |
| `INTRSM` | [INTERPRETER.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETER.agc) | 67 | p. 1002 | `HEADER` |
| `DLOAD` | [INTERPRETER.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETER.agc) | 72 | p. 1002 | `HEADER` |
| `SLOAD2` | [INTERPRETER.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETER.agc) | 75 | p. 1002 | `HEADER` |
| `NEWMODE` | [INTERPRETER.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETER.agc) | 83 | p. 1003 | `HEADER` |
| `DANZIG` | [INTERPRETER.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETER.agc) | 85 | p. 1003 | `HEADER` |
| `NOIBNKSW` | [INTERPRETER.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETER.agc) | 88 | p. 1003 | `HEADER` |
| `NEWOPS` | [INTERPRETER.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETER.agc) | 98 | p. 1003 | `HEADER` |
| `LOW7` | [INTERPRETER.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETER.agc) | 103 | p. 1003 | `HEADER` |
| `OPJUMP` | [INTERPRETER.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETER.agc) | 108 | p. 1003 | `HEADER` |
| `ADDRESS` | [INTERPRETER.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETER.agc) | 117 | p. 1004 | `HEADER` |
| `DIRADRES` | [INTERPRETER.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETER.agc) | 121 | p. 1004 | `HEADER` |
| `NEG4` | [INTERPRETER.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETER.agc) | 126 | p. 1004 | `HEADER` |
| `NETZERO` | [INTERPRETER.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETER.agc) | 141 | p. 1005 | `HEADER` |
| `ITR15` | [INTERPRETER.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETER.agc) | 143 | p. 1005 | `HEADER` |
| `IERASTST` | [INTERPRETER.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETER.agc) | 146 | p. 1005 | `HEADER` |
| `ITR12` | [INTERPRETER.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETER.agc) | 154 | p. 1005 | `HEADER` |
| `GEADDR` | [INTERPRETER.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETER.agc) | 157 | p. 1005 | `HEADER` |
| `ITR10` | [INTERPRETER.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETER.agc) | 161 | p. 1005 | `HEADER` |
| `DODLOAD*` | [INTERPRETER.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETER.agc) | 169 | p. 1006 | `HEADER` |
| `INDEX` | [INTERPRETER.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETER.agc) | 172 | p. 1006 | `HEADER` |
| `INDEX2` | [INTERPRETER.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETER.agc) | 188 | p. 1006 | `HEADER` |
| `ITR11` | [INTERPRETER.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETER.agc) | 204 | p. 1006 | `HEADER` |
| `INDWORK` | [INTERPRETER.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETER.agc) | 207 | p. 1006 | `HEADER` |
| `INDERASE` | [INTERPRETER.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETER.agc) | 210 | p. 1006 | `HEADER` |
| `DPOSMAX` | [FIXED-FIXED_CONSTANT_POOL.agc](../../../../reference/source/agc/virtualagc-Luminary099/FIXED-FIXED_CONSTANT_POOL.agc) | 39 | p. 1095 | `HEADER` |
| `POSMAX` | [FIXED-FIXED_CONSTANT_POOL.agc](../../../../reference/source/agc/virtualagc-Luminary099/FIXED-FIXED_CONSTANT_POOL.agc) | 40 | p. 1095 | `HEADER` |
| `LIMITS` | [FIXED-FIXED_CONSTANT_POOL.agc](../../../../reference/source/agc/virtualagc-Luminary099/FIXED-FIXED_CONSTANT_POOL.agc) | 42 | p. 1095 | `HEADER` |
| `NEG1/2` | [FIXED-FIXED_CONSTANT_POOL.agc](../../../../reference/source/agc/virtualagc-Luminary099/FIXED-FIXED_CONSTANT_POOL.agc) | 44 | p. 1095 | `HEADER` |
| `BIT15` | [FIXED-FIXED_CONSTANT_POOL.agc](../../../../reference/source/agc/virtualagc-Luminary099/FIXED-FIXED_CONSTANT_POOL.agc) | 49 | p. 1095 | `HEADER` |
| `BIT14` | [FIXED-FIXED_CONSTANT_POOL.agc](../../../../reference/source/agc/virtualagc-Luminary099/FIXED-FIXED_CONSTANT_POOL.agc) | 50 | p. 1095 | `HEADER` |
| `BIT13` | [FIXED-FIXED_CONSTANT_POOL.agc](../../../../reference/source/agc/virtualagc-Luminary099/FIXED-FIXED_CONSTANT_POOL.agc) | 51 | p. 1095 | `HEADER` |
| `BIT12` | [FIXED-FIXED_CONSTANT_POOL.agc](../../../../reference/source/agc/virtualagc-Luminary099/FIXED-FIXED_CONSTANT_POOL.agc) | 52 | p. 1095 | `HEADER` |
| `BIT11` | [FIXED-FIXED_CONSTANT_POOL.agc](../../../../reference/source/agc/virtualagc-Luminary099/FIXED-FIXED_CONSTANT_POOL.agc) | 53 | p. 1095 | `HEADER` |
| `BIT10` | [FIXED-FIXED_CONSTANT_POOL.agc](../../../../reference/source/agc/virtualagc-Luminary099/FIXED-FIXED_CONSTANT_POOL.agc) | 54 | p. 1095 | `HEADER` |
| `BIT9` | [FIXED-FIXED_CONSTANT_POOL.agc](../../../../reference/source/agc/virtualagc-Luminary099/FIXED-FIXED_CONSTANT_POOL.agc) | 55 | p. 1095 | `HEADER` |
| `BIT8` | [FIXED-FIXED_CONSTANT_POOL.agc](../../../../reference/source/agc/virtualagc-Luminary099/FIXED-FIXED_CONSTANT_POOL.agc) | 56 | p. 1095 | `HEADER` |
| `BIT7` | [FIXED-FIXED_CONSTANT_POOL.agc](../../../../reference/source/agc/virtualagc-Luminary099/FIXED-FIXED_CONSTANT_POOL.agc) | 57 | p. 1095 | `HEADER` |
| `BIT6` | [FIXED-FIXED_CONSTANT_POOL.agc](../../../../reference/source/agc/virtualagc-Luminary099/FIXED-FIXED_CONSTANT_POOL.agc) | 58 | p. 1095 | `HEADER` |
| `BIT5` | [FIXED-FIXED_CONSTANT_POOL.agc](../../../../reference/source/agc/virtualagc-Luminary099/FIXED-FIXED_CONSTANT_POOL.agc) | 59 | p. 1095 | `HEADER` |
| `BIT4` | [FIXED-FIXED_CONSTANT_POOL.agc](../../../../reference/source/agc/virtualagc-Luminary099/FIXED-FIXED_CONSTANT_POOL.agc) | 60 | p. 1095 | `HEADER` |
| `BIT3` | [FIXED-FIXED_CONSTANT_POOL.agc](../../../../reference/source/agc/virtualagc-Luminary099/FIXED-FIXED_CONSTANT_POOL.agc) | 61 | p. 1095 | `HEADER` |
| `BIT2` | [FIXED-FIXED_CONSTANT_POOL.agc](../../../../reference/source/agc/virtualagc-Luminary099/FIXED-FIXED_CONSTANT_POOL.agc) | 62 | p. 1095 | `HEADER` |
| `BIT1` | [FIXED-FIXED_CONSTANT_POOL.agc](../../../../reference/source/agc/virtualagc-Luminary099/FIXED-FIXED_CONSTANT_POOL.agc) | 63 | p. 1095 | `HEADER` |
| `NEG0` | [FIXED-FIXED_CONSTANT_POOL.agc](../../../../reference/source/agc/virtualagc-Luminary099/FIXED-FIXED_CONSTANT_POOL.agc) | 66 | p. 1095 | `HEADER` |
| `ZERO` | [FIXED-FIXED_CONSTANT_POOL.agc](../../../../reference/source/agc/virtualagc-Luminary099/FIXED-FIXED_CONSTANT_POOL.agc) | 67 | p. 1095 | `HEADER` |
| `FIVE` | [FIXED-FIXED_CONSTANT_POOL.agc](../../../../reference/source/agc/virtualagc-Luminary099/FIXED-FIXED_CONSTANT_POOL.agc) | 72 | p. 1095 | `HEADER` |
| `SEVEN` | [FIXED-FIXED_CONSTANT_POOL.agc](../../../../reference/source/agc/virtualagc-Luminary099/FIXED-FIXED_CONSTANT_POOL.agc) | 74 | p. 1095 | `HEADER` |
| `ELEVEN` | [FIXED-FIXED_CONSTANT_POOL.agc](../../../../reference/source/agc/virtualagc-Luminary099/FIXED-FIXED_CONSTANT_POOL.agc) | 79 | p. 1095 | `HEADER` |
| `LOW4` | [FIXED-FIXED_CONSTANT_POOL.agc](../../../../reference/source/agc/virtualagc-Luminary099/FIXED-FIXED_CONSTANT_POOL.agc) | 83 | p. 1095 | `HEADER` |
| `DP1/4TH` | [INTERPRETIVE_CONSTANTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETIVE_CONSTANTS.agc) | 38 | p. 1100 | `HEADER` |
| `UNITZ` | [INTERPRETIVE_CONSTANTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETIVE_CONSTANTS.agc) | 40 | p. 1100 | `HEADER` |
| `UNITY` | [INTERPRETIVE_CONSTANTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETIVE_CONSTANTS.agc) | 42 | p. 1100 | `HEADER` |
| `UNITX` | [INTERPRETIVE_CONSTANTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETIVE_CONSTANTS.agc) | 44 | p. 1100 | `HEADER` |
| `ZEROVECS` | [INTERPRETIVE_CONSTANTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETIVE_CONSTANTS.agc) | 46 | p. 1100 | `HEADER` |
| `DPHALF` | [INTERPRETIVE_CONSTANTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETIVE_CONSTANTS.agc) | 52 | p. 1100 | `HEADER` |
| `DPPOSMAX` | [INTERPRETIVE_CONSTANTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETIVE_CONSTANTS.agc) | 53 | p. 1100 | `HEADER` |
| `ZUNIT` | [INTERPRETIVE_CONSTANTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETIVE_CONSTANTS.agc) | 63 | p. 1101 | `HEADER` |
| `YUNIT` | [INTERPRETIVE_CONSTANTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETIVE_CONSTANTS.agc) | 65 | p. 1101 | `HEADER` |
| `XUNIT` | [INTERPRETIVE_CONSTANTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETIVE_CONSTANTS.agc) | 67 | p. 1101 | `HEADER` |
| `ZEROVEC` | [INTERPRETIVE_CONSTANTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETIVE_CONSTANTS.agc) | 69 | p. 1101 | `HEADER` |
| `LODPMAX` | [INTERPRETIVE_CONSTANTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETIVE_CONSTANTS.agc) | 78 | p. 1101 | `HEADER` |
| `LODPMAX1` | [INTERPRETIVE_CONSTANTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETIVE_CONSTANTS.agc) | 80 | p. 1101 | `HEADER` |
| `ZERODP` | [INTERPRETIVE_CONSTANTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETIVE_CONSTANTS.agc) | 82 | p. 1101 | `HEADER` |
| `HALFDP` | [INTERPRETIVE_CONSTANTS.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTERPRETIVE_CONSTANTS.agc) | 83 | p. 1101 | `HEADER` |
| `SPCOS` | [SINGLE_PRECISION_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/SINGLE_PRECISION_SUBROUTINES.agc) | 39 | p. 1102 | `HEADER` |
| `SPSIN` | [SINGLE_PRECISION_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/SINGLE_PRECISION_SUBROUTINES.agc) | 40 | p. 1102 | `HEADER` |
| `SPT` | [SINGLE_PRECISION_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/SINGLE_PRECISION_SUBROUTINES.agc) | 43 | p. 1102 | `HEADER` |
| `POLLEY` | [SINGLE_PRECISION_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/SINGLE_PRECISION_SUBROUTINES.agc) | 54 | p. 1102 | `HEADER` |
| `ARG90` | [SINGLE_PRECISION_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/SINGLE_PRECISION_SUBROUTINES.agc) | 68 | p. 1102 | `HEADER` |
| `NOVAC` | [EXECUTIVE.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) | 42 | p. 1103 | `HEADER` |
| `FINDVAC` | [EXECUTIVE.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) | 57 | p. 1103 | `HEADER` |
| `SPVACIN` | [EXECUTIVE.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) | 62 | p. 1103 | `HEADER` |
| `SPVAC` | [EXECUTIVE.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) | 70 | p. 1103 | `HEADER` |
| `CHANG1` | [EXECUTIVE.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) | 77 | p. 1103 | `HEADER` |
| `CHANG2` | [EXECUTIVE.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) | 84 | p. 1103 | `HEADER` |
| `JOBSLEEP` | [EXECUTIVE.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) | 95 | p. 1105 | `HEADER` |
| `JOBWAKE` | [EXECUTIVE.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) | 102 | p. 1105 | `HEADER` |
| `PRIOCHNG` | [EXECUTIVE.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) | 112 | p. 1105 | `HEADER` |
| `ENDOFJOB` | [EXECUTIVE.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) | 122 | p. 1105 | `HEADER` |
| `ENDFIND` | [EXECUTIVE.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) | 126 | p. 1105 | `HEADER` |
| `EXECBANK` | [EXECUTIVE.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) | 129 | p. 1105 | `HEADER` |
| `FAKEPRET` | [EXECUTIVE.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) | 131 | p. 1105 | `HEADER` |
| `FINDVAC2` | [EXECUTIVE.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) | 138 | p. 1106 | `HEADER` |
| `VACFOUND` | [EXECUTIVE.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) | 154 | p. 1106 | `HEADER` |
| `NOVAC2` | [EXECUTIVE.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) | 160 | p. 1106 | `HEADER` |
| `NOVAC3` | [EXECUTIVE.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) | 163 | p. 1106 | `HEADER` |
| `NO.CORES` | [EXECUTIVE.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) | 167 | p. 1106 | `HEADER` |
| `CORFOUND` | [EXECUTIVE.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) | 172 | p. 1107 | `HEADER` |
| `SPECTEST` | [EXECUTIVE.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) | 185 | p. 1107 | `HEADER` |
| `SETLOC` | [EXECUTIVE.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) | 194 | p. 1107 | `HEADER` |
| `NEXTCORE` | [EXECUTIVE.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) | 206 | p. 1107 | `HEADER` |
| `CHANJOB` | [EXECUTIVE.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) | 219 | p. 1108 | `HEADER` |
| `ENDPRCHG` | [EXECUTIVE.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) | 273 | p. 1109 | `HEADER` |
| `JOBSLP1` | [EXECUTIVE.agc](../../../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) | 286 | p. 1110 | `HEADER` |
| `TWIDDLE` | [WAITLIST.agc](../../../../reference/source/agc/virtualagc-Luminary099/WAITLIST.agc) | 133 | p. 1119 | `HEADER` |
| `WAITLIST` | [WAITLIST.agc](../../../../reference/source/agc/virtualagc-Luminary099/WAITLIST.agc) | 142 | p. 1119 | `HEADER` |
| `DLY2` | [WAITLIST.agc](../../../../reference/source/agc/virtualagc-Luminary099/WAITLIST.agc) | 149 | p. 1119 | `HEADER` |
| `LVWTLIST` | [WAITLIST.agc](../../../../reference/source/agc/virtualagc-Luminary099/WAITLIST.agc) | 155 | p. 1119 | `HEADER` |
| `WAITBB` | [WAITLIST.agc](../../../../reference/source/agc/virtualagc-Luminary099/WAITLIST.agc) | 160 | p. 1119 | `HEADER` |
| `FIXDELAY` | [WAITLIST.agc](../../../../reference/source/agc/virtualagc-Luminary099/WAITLIST.agc) | 164 | p. 1119 | `HEADER` |
| `VARDELAY` | [WAITLIST.agc](../../../../reference/source/agc/virtualagc-Luminary099/WAITLIST.agc) | 170 | p. 1119 | `HEADER` |
| `DELAYEX` | [WAITLIST.agc](../../../../reference/source/agc/virtualagc-Luminary099/WAITLIST.agc) | 181 | p. 1120 | `HEADER` |
| `ENDTASK` | [WAITLIST.agc](../../../../reference/source/agc/virtualagc-Luminary099/WAITLIST.agc) | 187 | p. 1121 | `HEADER` |
| `SVCT3` | [WAITLIST.agc](../../../../reference/source/agc/virtualagc-Luminary099/WAITLIST.agc) | 189 | p. 1121 | `HEADER` |
| `CKIMUSE` | [WAITLIST.agc](../../../../reference/source/agc/virtualagc-Luminary099/WAITLIST.agc) | 194 | p. 1121 | `HEADER` |
| `SVCT3X` | [WAITLIST.agc](../../../../reference/source/agc/virtualagc-Luminary099/WAITLIST.agc) | 207 | p. 1121 | `HEADER` |
| `WAIT2` | [WAITLIST.agc](../../../../reference/source/agc/virtualagc-Luminary099/WAITLIST.agc) | 216 | p. 1122 | `HEADER` |
| `WTLST4` | [WAITLIST.agc](../../../../reference/source/agc/virtualagc-Luminary099/WAITLIST.agc) | 258 | p. 1123 | `HEADER` |
| `WTLST5` | [WAITLIST.agc](../../../../reference/source/agc/virtualagc-Luminary099/WAITLIST.agc) | 287 | p. 1124 | `HEADER` |
| `WTABORT` | [WAITLIST.agc](../../../../reference/source/agc/virtualagc-Luminary099/WAITLIST.agc) | 338 | p. 1125 | `HEADER` |
| `FILLED` | [WAITLIST.agc](../../../../reference/source/agc/virtualagc-Luminary099/WAITLIST.agc) | 347 | p. 1126 | `HEADER` |
| `WTLST2` | [WAITLIST.agc](../../../../reference/source/agc/virtualagc-Luminary099/WAITLIST.agc) | 361 | p. 1127 | `HEADER` |
| `T3RUPT` | [WAITLIST.agc](../../../../reference/source/agc/virtualagc-Luminary099/WAITLIST.agc) | 393 | p. 1128 | `HEADER` |
| `T3RUPT2` | [WAITLIST.agc](../../../../reference/source/agc/virtualagc-Luminary099/WAITLIST.agc) | 399 | p. 1128 | `HEADER` |
| `TASKOVER` | [WAITLIST.agc](../../../../reference/source/agc/virtualagc-Luminary099/WAITLIST.agc) | 437 | p. 1129 | `HEADER` |
| `RESUME` | [WAITLIST.agc](../../../../reference/source/agc/virtualagc-Luminary099/WAITLIST.agc) | 446 | p. 1129 | `HEADER` |
| `NOQRSM` | [WAITLIST.agc](../../../../reference/source/agc/virtualagc-Luminary099/WAITLIST.agc) | 448 | p. 1129 | `HEADER` |
| `NOQBRSM` | [WAITLIST.agc](../../../../reference/source/agc/virtualagc-Luminary099/WAITLIST.agc) | 450 | p. 1129 | `HEADER` |
| `LONGCALL` | [WAITLIST.agc](../../../../reference/source/agc/virtualagc-Luminary099/WAITLIST.agc) | 494 | p. 1130 | `HEADER` |
| `LAT-LONG` | [LATITUDE_LONGITUDE_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/LATITUDE_LONGITUDE_SUBROUTINES.agc) | 61 | p. 1133 | `HEADER` |
| `CALLRTRP` | [LATITUDE_LONGITUDE_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/LATITUDE_LONGITUDE_SUBROUTINES.agc) | 72 | p. 1133 | `HEADER` |
| `LALOTORV` | [LATITUDE_LONGITUDE_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/LATITUDE_LONGITUDE_SUBROUTINES.agc) | 125 | p. 1135 | `HEADER` |
| `CALLRPRT` | [LATITUDE_LONGITUDE_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/LATITUDE_LONGITUDE_SUBROUTINES.agc) | 151 | p. 1135 | `HEADER` |
| `GETERAD` | [LATITUDE_LONGITUDE_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/LATITUDE_LONGITUDE_SUBROUTINES.agc) | 171 | p. 1136 | `HEADER` |
| `B2XSC` | [LATITUDE_LONGITUDE_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/LATITUDE_LONGITUDE_SUBROUTINES.agc) | 189 | p. 1136 | `HEADER` |
| `DP1/2` | [LATITUDE_LONGITUDE_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/LATITUDE_LONGITUDE_SUBROUTINES.agc) | 190 | p. 1136 | `HEADER` |
| `B2/A2` | [LATITUDE_LONGITUDE_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/LATITUDE_LONGITUDE_SUBROUTINES.agc) | 191 | p. 1136 | `HEADER` |
| `ARCTAN` | [LATITUDE_LONGITUDE_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/LATITUDE_LONGITUDE_SUBROUTINES.agc) | 205 | p. 1137 | `HEADER` |
| `CLROVFLW` | [LATITUDE_LONGITUDE_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/LATITUDE_LONGITUDE_SUBROUTINES.agc) | 207 | p. 1137 | `HEADER` |
| `NEGCOS` | [LATITUDE_LONGITUDE_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/LATITUDE_LONGITUDE_SUBROUTINES.agc) | 223 | p. 1137 | `HEADER` |
| `ARCTANXX` | [LATITUDE_LONGITUDE_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/LATITUDE_LONGITUDE_SUBROUTINES.agc) | 227 | p. 1137 | `HEADER` |
| `NEGOUT` | [LATITUDE_LONGITUDE_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/LATITUDE_LONGITUDE_SUBROUTINES.agc) | 230 | p. 1137 | `HEADER` |
| `2DZERO` | [LATITUDE_LONGITUDE_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/LATITUDE_LONGITUDE_SUBROUTINES.agc) | 239 | p. 1137 | `HEADER` |
| `SETGAMMA` | [LATITUDE_LONGITUDE_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/LATITUDE_LONGITUDE_SUBROUTINES.agc) | 258 | p. 1138 | `HEADER` |
| `SETGMEX` | [LATITUDE_LONGITUDE_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/LATITUDE_LONGITUDE_SUBROUTINES.agc) | 264 | p. 1138 | `HEADER` |
| `GAMRP` | [LATITUDE_LONGITUDE_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/LATITUDE_LONGITUDE_SUBROUTINES.agc) | 266 | p. 1138 | `HEADER` |
| `SETRE` | [LATITUDE_LONGITUDE_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/LATITUDE_LONGITUDE_SUBROUTINES.agc) | 291 | p. 1139 | `HEADER` |
| `SETRXX` | [LATITUDE_LONGITUDE_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/LATITUDE_LONGITUDE_SUBROUTINES.agc) | 302 | p. 1139 | `HEADER` |
| `TSTRLSRM` | [LATITUDE_LONGITUDE_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/LATITUDE_LONGITUDE_SUBROUTINES.agc) | 304 | p. 1139 | `HEADER` |
| `SETREX` | [LATITUDE_LONGITUDE_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/LATITUDE_LONGITUDE_SUBROUTINES.agc) | 311 | p. 1139 | `HEADER` |
| `RP-TO-R` | [PLANETARY_INERTIAL_ORIENTATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/PLANETARY_INERTIAL_ORIENTATION.agc) | 65 | p. 1140 | `HEADER` |
| `RPTORB` | [PLANETARY_INERTIAL_ORIENTATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/PLANETARY_INERTIAL_ORIENTATION.agc) | 72 | p. 1140 | `HEADER` |
| `RPTORA` | [PLANETARY_INERTIAL_ORIENTATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/PLANETARY_INERTIAL_ORIENTATION.agc) | 78 | p. 1140 | `HEADER` |
| `R-TO-RP` | [PLANETARY_INERTIAL_ORIENTATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/PLANETARY_INERTIAL_ORIENTATION.agc) | 119 | p. 1142 | `HEADER` |
| `RTORPB` | [PLANETARY_INERTIAL_ORIENTATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/PLANETARY_INERTIAL_ORIENTATION.agc) | 128 | p. 1142 | `HEADER` |
| `RPRPXXXX` | [PLANETARY_INERTIAL_ORIENTATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/PLANETARY_INERTIAL_ORIENTATION.agc) | 133 | p. 1142 | `HEADER` |
| `RTORPA` | [PLANETARY_INERTIAL_ORIENTATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/PLANETARY_INERTIAL_ORIENTATION.agc) | 137 | p. 1142 | `HEADER` |
| `MOONMX` | [PLANETARY_INERTIAL_ORIENTATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/PLANETARY_INERTIAL_ORIENTATION.agc) | 169 | p. 1143 | `HEADER` |
| `MOONMXA` | [PLANETARY_INERTIAL_ORIENTATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/PLANETARY_INERTIAL_ORIENTATION.agc) | 221 | p. 1144 | `HEADER` |
| `NEWANGLE` | [PLANETARY_INERTIAL_ORIENTATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/PLANETARY_INERTIAL_ORIENTATION.agc) | 273 | p. 1145 | `HEADER` |
| `EARTHMX` | [PLANETARY_INERTIAL_ORIENTATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/PLANETARY_INERTIAL_ORIENTATION.agc) | 319 | p. 1146 | `HEADER` |
| `EARTHL` | [PLANETARY_INERTIAL_ORIENTATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/PLANETARY_INERTIAL_ORIENTATION.agc) | 367 | p. 1147 | `HEADER` |
| `1B1` | [PLANETARY_INERTIAL_ORIENTATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/PLANETARY_INERTIAL_ORIENTATION.agc) | 380 | p. 1148 | `HEADER` |
| `RPREXIT` | [PLANETARY_INERTIAL_ORIENTATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/PLANETARY_INERTIAL_ORIENTATION.agc) | 381 | p. 1148 | `HEADER` |
| `EARTHMXX` | [PLANETARY_INERTIAL_ORIENTATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/PLANETARY_INERTIAL_ORIENTATION.agc) | 382 | p. 1148 | `HEADER` |
| `504RPR` | [PLANETARY_INERTIAL_ORIENTATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/PLANETARY_INERTIAL_ORIENTATION.agc) | 383 | p. 1148 | `HEADER` |
| `SINNODI` | [PLANETARY_INERTIAL_ORIENTATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/PLANETARY_INERTIAL_ORIENTATION.agc) | 384 | p. 1148 | `HEADER` |
| `DVECTR` | [PLANETARY_INERTIAL_ORIENTATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/PLANETARY_INERTIAL_ORIENTATION.agc) | 385 | p. 1148 | `HEADER` |
| `CVECTR` | [PLANETARY_INERTIAL_ORIENTATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/PLANETARY_INERTIAL_ORIENTATION.agc) | 386 | p. 1148 | `HEADER` |
| `504AZ` | [PLANETARY_INERTIAL_ORIENTATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/PLANETARY_INERTIAL_ORIENTATION.agc) | 387 | p. 1148 | `HEADER` |
| `TIMSUBM` | [PLANETARY_INERTIAL_ORIENTATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/PLANETARY_INERTIAL_ORIENTATION.agc) | 388 | p. 1148 | `HEADER` |
| `504LPL` | [PLANETARY_INERTIAL_ORIENTATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/PLANETARY_INERTIAL_ORIENTATION.agc) | 389 | p. 1148 | `HEADER` |
| `AVECTR` | [PLANETARY_INERTIAL_ORIENTATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/PLANETARY_INERTIAL_ORIENTATION.agc) | 390 | p. 1148 | `HEADER` |
| `BVECTR` | [PLANETARY_INERTIAL_ORIENTATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/PLANETARY_INERTIAL_ORIENTATION.agc) | 391 | p. 1148 | `HEADER` |
| `MMATRIX` | [PLANETARY_INERTIAL_ORIENTATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/PLANETARY_INERTIAL_ORIENTATION.agc) | 392 | p. 1148 | `HEADER` |
| `INCORP1` | [MEASUREMENT_INCORPORATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/MEASUREMENT_INCORPORATION.agc) | 68 | p. 1149 | `HEADER` |
| `Z123` | [MEASUREMENT_INCORPORATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/MEASUREMENT_INCORPORATION.agc) | 78 | p. 1149 | `HEADER` |
| `INCOR1` | [MEASUREMENT_INCORPORATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/MEASUREMENT_INCORPORATION.agc) | 97 | p. 1150 | `HEADER` |
| `INCOR1A` | [MEASUREMENT_INCORPORATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/MEASUREMENT_INCORPORATION.agc) | 104 | p. 1150 | `HEADER` |
| `INCOR1B` | [MEASUREMENT_INCORPORATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/MEASUREMENT_INCORPORATION.agc) | 127 | p. 1150 | `HEADER` |
| `INCOR1C` | [MEASUREMENT_INCORPORATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/MEASUREMENT_INCORPORATION.agc) | 133 | p. 1150 | `HEADER` |
| `INCOR2` | [MEASUREMENT_INCORPORATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/MEASUREMENT_INCORPORATION.agc) | 167 | p. 1151 | `HEADER` |
| `INCOR2AB` | [MEASUREMENT_INCORPORATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/MEASUREMENT_INCORPORATION.agc) | 192 | p. 1152 | `HEADER` |
| `INCOR3` | [MEASUREMENT_INCORPORATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/MEASUREMENT_INCORPORATION.agc) | 196 | p. 1152 | `HEADER` |
| `INCORP2` | [MEASUREMENT_INCORPORATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/MEASUREMENT_INCORPORATION.agc) | 240 | p. 1153 | `HEADER` |
| `FAZA` | [MEASUREMENT_INCORPORATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/MEASUREMENT_INCORPORATION.agc) | 262 | p. 1153 | `HEADER` |
| `FAZA1` | [MEASUREMENT_INCORPORATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/MEASUREMENT_INCORPORATION.agc) | 267 | p. 1154 | `HEADER` |
| `FAZB` | [MEASUREMENT_INCORPORATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/MEASUREMENT_INCORPORATION.agc) | 327 | p. 1155 | `HEADER` |
| `FAZB1` | [MEASUREMENT_INCORPORATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/MEASUREMENT_INCORPORATION.agc) | 330 | p. 1155 | `HEADER` |
| `FAZB2` | [MEASUREMENT_INCORPORATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/MEASUREMENT_INCORPORATION.agc) | 352 | p. 1155 | `HEADER` |
| `FAZB5` | [MEASUREMENT_INCORPORATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/MEASUREMENT_INCORPORATION.agc) | 357 | p. 1155 | `HEADER` |
| `FAZC` | [MEASUREMENT_INCORPORATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/MEASUREMENT_INCORPORATION.agc) | 363 | p. 1155 | `HEADER` |
| `FAZAB` | [MEASUREMENT_INCORPORATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/MEASUREMENT_INCORPORATION.agc) | 374 | p. 1156 | `HEADER` |
| `FAZAB1` | [MEASUREMENT_INCORPORATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/MEASUREMENT_INCORPORATION.agc) | 396 | p. 1156 | `HEADER` |
| `FAZAB2` | [MEASUREMENT_INCORPORATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/MEASUREMENT_INCORPORATION.agc) | 400 | p. 1156 | `HEADER` |
| `FAZAB3` | [MEASUREMENT_INCORPORATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/MEASUREMENT_INCORPORATION.agc) | 407 | p. 1156 | `HEADER` |
| `FAZAB4` | [MEASUREMENT_INCORPORATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/MEASUREMENT_INCORPORATION.agc) | 415 | p. 1156 | `HEADER` |
| `FAZAB5` | [MEASUREMENT_INCORPORATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/MEASUREMENT_INCORPORATION.agc) | 423 | p. 1157 | `HEADER` |
| `DOCSM` | [MEASUREMENT_INCORPORATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/MEASUREMENT_INCORPORATION.agc) | 429 | p. 1157 | `HEADER` |
| `DOCSM1` | [MEASUREMENT_INCORPORATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/MEASUREMENT_INCORPORATION.agc) | 432 | p. 1157 | `HEADER` |
| `KEPLERN` | [CONIC_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONIC_SUBROUTINES.agc) | 606 | p. 1174 | `HEADER` |
| `1REV` | [CONIC_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONIC_SUBROUTINES.agc) | 649 | p. 1174 | `HEADER` |
| `STOREMAX` | [CONIC_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONIC_SUBROUTINES.agc) | 654 | p. 1175 | `HEADER` |
| `PERIODCH` | [CONIC_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONIC_SUBROUTINES.agc) | 665 | p. 1175 | `HEADER` |
| `MODDONE` | [CONIC_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONIC_SUBROUTINES.agc) | 675 | p. 1175 | `HEADER` |
| `STORBNDS` | [CONIC_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONIC_SUBROUTINES.agc) | 687 | p. 1175 | `HEADER` |
| `STOREMIN` | [CONIC_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONIC_SUBROUTINES.agc) | 697 | p. 1175 | `HEADER` |
| `DXCOMP` | [CONIC_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONIC_SUBROUTINES.agc) | 700 | p. 1175 | `HEADER` |
| `XDIFF` | [CONIC_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONIC_SUBROUTINES.agc) | 707 | p. 1176 | `HEADER` |
| `KEPLOOP` | [CONIC_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONIC_SUBROUTINES.agc) | 711 | p. 1176 | `HEADER` |
| `NDXCHNGE` | [CONIC_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONIC_SUBROUTINES.agc) | 755 | p. 1177 | `HEADER` |
| `POSDELX` | [CONIC_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONIC_SUBROUTINES.agc) | 762 | p. 1177 | `HEADER` |
| `NEWDELX` | [CONIC_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONIC_SUBROUTINES.agc) | 772 | p. 1177 | `HEADER` |
| `BRNCHCTR` | [CONIC_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONIC_SUBROUTINES.agc) | 779 | p. 1177 | `HEADER` |
| `PDXCHNGE` | [CONIC_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONIC_SUBROUTINES.agc) | 785 | p. 1177 | `HEADER` |
| `BADX` | [CONIC_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONIC_SUBROUTINES.agc) | 792 | p. 1177 | `HEADER` |
| `TIMEOVFL` | [CONIC_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONIC_SUBROUTINES.agc) | 800 | p. 1178 | `HEADER` |
| `CMNTOVFL` | [CONIC_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONIC_SUBROUTINES.agc) | 804 | p. 1178 | `HEADER` |
| `NEGTOVFL` | [CONIC_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONIC_SUBROUTINES.agc) | 815 | p. 1178 | `HEADER` |
| `KEPCONVG` | [CONIC_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONIC_SUBROUTINES.agc) | 818 | p. 1178 | `HEADER` |
| `DELTIME` | [CONIC_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONIC_SUBROUTINES.agc) | 876 | p. 1180 | `HEADER` |
| `ITERATOR` | [CONIC_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONIC_SUBROUTINES.agc) | 937 | p. 1182 | `HEADER` |
| `SGNCHECK` | [CONIC_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONIC_SUBROUTINES.agc) | 958 | p. 1182 | `HEADER` |
| `MINCHECK` | [CONIC_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONIC_SUBROUTINES.agc) | 966 | p. 1182 | `HEADER` |
| `MODNGDEL` | [CONIC_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/CONIC_SUBROUTINES.agc) | 974 | p. 1182 | `HEADER` |
| `STATEINT` | [INTEGRATION_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTEGRATION_INITIALIZATION.agc) | 283 | p. 1209 | `HEADER` |
| `STATINT1` | [INTEGRATION_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTEGRATION_INITIALIZATION.agc) | 291 | p. 1209 | `HEADER` |
| `600SECS` | [INTEGRATION_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTEGRATION_INITIALIZATION.agc) | 305 | p. 1210 | `HEADER` |
| `ENDINT` | [INTEGRATION_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTEGRATION_INITIALIZATION.agc) | 307 | p. 1210 | `HEADER` |
| `SETIFLGS` | [INTEGRATION_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTEGRATION_INITIALIZATION.agc) | 318 | p. 1210 | `HEADER` |
| `NOINT` | [INTEGRATION_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTEGRATION_INITIALIZATION.agc) | 325 | p. 1210 | `HEADER` |
| `ATOPCSM` | [INTEGRATION_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTEGRATION_INITIALIZATION.agc) | 341 | p. 1210 | `HEADER` |
| `MOVEACSM` | [INTEGRATION_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTEGRATION_INITIALIZATION.agc) | 353 | p. 1211 | `HEADER` |
| `PTOACSM` | [INTEGRATION_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTEGRATION_INITIALIZATION.agc) | 371 | p. 1211 | `HEADER` |
| `CLRMOON` | [INTEGRATION_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTEGRATION_INITIALIZATION.agc) | 375 | p. 1211 | `HEADER` |
| `SETMOON` | [INTEGRATION_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTEGRATION_INITIALIZATION.agc) | 380 | p. 1211 | `HEADER` |
| `MOVEPCSM` | [INTEGRATION_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTEGRATION_INITIALIZATION.agc) | 385 | p. 1211 | `HEADER` |
| `ATOPLEM` | [INTEGRATION_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTEGRATION_INITIALIZATION.agc) | 396 | p. 1211 | `HEADER` |
| `MOVEALEM` | [INTEGRATION_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTEGRATION_INITIALIZATION.agc) | 408 | p. 1212 | `HEADER` |
| `PTOALEM` | [INTEGRATION_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTEGRATION_INITIALIZATION.agc) | 420 | p. 1212 | `HEADER` |
| `MOVEPLEM` | [INTEGRATION_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTEGRATION_INITIALIZATION.agc) | 428 | p. 1212 | `HEADER` |
| `USEPIOS` | [INTEGRATION_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTEGRATION_INITIALIZATION.agc) | 438 | p. 1212 | `HEADER` |
| `SETBANK` | [INTEGRATION_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTEGRATION_INITIALIZATION.agc) | 468 | p. 1213 | `HEADER` |
| `INTBANK` | [INTEGRATION_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTEGRATION_INITIALIZATION.agc) | 473 | p. 1213 | `HEADER` |
| `CSMPREC` | [INTEGRATION_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTEGRATION_INITIALIZATION.agc) | 511 | p. 1214 | `HEADER` |
| `IFLAGP` | [INTEGRATION_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTEGRATION_INITIALIZATION.agc) | 518 | p. 1214 | `HEADER` |
| `LEMPREC` | [INTEGRATION_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTEGRATION_INITIALIZATION.agc) | 524 | p. 1214 | `HEADER` |
| `CSMCONIC` | [INTEGRATION_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTEGRATION_INITIALIZATION.agc) | 532 | p. 1214 | `HEADER` |
| `IFLAGC` | [INTEGRATION_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTEGRATION_INITIALIZATION.agc) | 538 | p. 1214 | `HEADER` |
| `LEMCONIC` | [INTEGRATION_INITIALIZATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/INTEGRATION_INITIALIZATION.agc) | 542 | p. 1214 | `HEADER` |
| `KEPPREP` | [ORBITAL_INTEGRATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/ORBITAL_INTEGRATION.agc) | 46 | p. 1227 | `HEADER` |
| `FBR3` | [ORBITAL_INTEGRATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/ORBITAL_INTEGRATION.agc) | 113 | p. 1229 | `HEADER` |
| `ACCOMP` | [ORBITAL_INTEGRATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/ORBITAL_INTEGRATION.agc) | 133 | p. 1230 | `HEADER` |
| `GETRPSV` | [ORBITAL_INTEGRATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/ORBITAL_INTEGRATION.agc) | 202 | p. 1231 | `HEADER` |
| `GAMCOMP` | [ORBITAL_INTEGRATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/ORBITAL_INTEGRATION.agc) | 224 | p. 1231 | `HEADER` |
| `GOBAQUE` | [ORBITAL_INTEGRATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/ORBITAL_INTEGRATION.agc) | 310 | p. 1233 | `HEADER` |
| `INT-ABRT` | [ORBITAL_INTEGRATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/ORBITAL_INTEGRATION.agc) | 330 | p. 1233 | `HEADER` |
| `OBLATE` | [ORBITAL_INTEGRATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/ORBITAL_INTEGRATION.agc) | 339 | p. 1234 | `HEADER` |
| `COMTERM` | [ORBITAL_INTEGRATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/ORBITAL_INTEGRATION.agc) | 363 | p. 1234 | `HEADER` |
| `QUALITY3` | [ORBITAL_INTEGRATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/ORBITAL_INTEGRATION.agc) | 435 | p. 1235 | `HEADER` |
| `NBRANCH` | [ORBITAL_INTEGRATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/ORBITAL_INTEGRATION.agc) | 490 | p. 1237 | `HEADER` |
| `COSPHIE` | [ORBITAL_INTEGRATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/ORBITAL_INTEGRATION.agc) | 497 | p. 1237 | `HEADER` |
| `DIFEQTAB` | [ORBITAL_INTEGRATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/ORBITAL_INTEGRATION.agc) | 503 | p. 1237 | `HEADER` |
| `TIMESTEP` | [ORBITAL_INTEGRATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/ORBITAL_INTEGRATION.agc) | 506 | p. 1237 | `HEADER` |
| `INLUNCHK` | [ORBITAL_INTEGRATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/ORBITAL_INTEGRATION.agc) | 526 | p. 1237 | `HEADER` |
| `RECTEST` | [ORBITAL_INTEGRATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/ORBITAL_INTEGRATION.agc) | 531 | p. 1237 | `HEADER` |
| `CALLRECT` | [ORBITAL_INTEGRATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/ORBITAL_INTEGRATION.agc) | 554 | p. 1238 | `HEADER` |
| `INTGRATE` | [ORBITAL_INTEGRATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/ORBITAL_INTEGRATION.agc) | 556 | p. 1238 | `HEADER` |
| `DIFEQ0` | [ORBITAL_INTEGRATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/ORBITAL_INTEGRATION.agc) | 563 | p. 1238 | `HEADER` |
| `EARSPH` | [ORBITAL_INTEGRATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/ORBITAL_INTEGRATION.agc) | 574 | p. 1238 | `HEADER` |
| `LUNSPH` | [ORBITAL_INTEGRATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/ORBITAL_INTEGRATION.agc) | 577 | p. 1238 | `HEADER` |
| `DOSWITCH` | [ORBITAL_INTEGRATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/ORBITAL_INTEGRATION.agc) | 591 | p. 1239 | `HEADER` |
| `ORIGCHNG` | [ORBITAL_INTEGRATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/ORBITAL_INTEGRATION.agc) | 595 | p. 1239 | `HEADER` |
| `RECTIFY` | [ORBITAL_INTEGRATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/ORBITAL_INTEGRATION.agc) | 631 | p. 1240 | `HEADER` |
| `MINIRECT` | [ORBITAL_INTEGRATION.agc](../../../../reference/source/agc/virtualagc-Luminary099/ORBITAL_INTEGRATION.agc) | 643 | p. 1240 | `HEADER` |
| `CALCGTA` | [INFLIGHT_ALIGNMENT_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/INFLIGHT_ALIGNMENT_ROUTINES.agc) | 50 | p. 1249 | `HEADER` |
| `ARCTRIG` | [INFLIGHT_ALIGNMENT_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/INFLIGHT_ALIGNMENT_ROUTINES.agc) | 106 | p. 1251 | `HEADER` |
| `TRIG1` | [INFLIGHT_ALIGNMENT_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/INFLIGHT_ALIGNMENT_ROUTINES.agc) | 119 | p. 1251 | `HEADER` |
| `TRIG2` | [INFLIGHT_ALIGNMENT_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/INFLIGHT_ALIGNMENT_ROUTINES.agc) | 130 | p. 1251 | `HEADER` |
| `CALCGA` | [INFLIGHT_ALIGNMENT_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/INFLIGHT_ALIGNMENT_ROUTINES.agc) | 152 | p. 1253 | `HEADER` |
| `CALCGA1` | [INFLIGHT_ALIGNMENT_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/INFLIGHT_ALIGNMENT_ROUTINES.agc) | 188 | p. 1253 | `HEADER` |
| `GIMLOCK1` | [INFLIGHT_ALIGNMENT_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/INFLIGHT_ALIGNMENT_ROUTINES.agc) | 205 | p. 1254 | `HEADER` |
| `AXISGEN` | [INFLIGHT_ALIGNMENT_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/INFLIGHT_ALIGNMENT_ROUTINES.agc) | 226 | p. 1255 | `HEADER` |
| `AXISGEN1` | [INFLIGHT_ALIGNMENT_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/INFLIGHT_ALIGNMENT_ROUTINES.agc) | 233 | p. 1255 | `HEADER` |
| `AXISGEN2` | [INFLIGHT_ALIGNMENT_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/INFLIGHT_ALIGNMENT_ROUTINES.agc) | 262 | p. 1255 | `HEADER` |
| `AXISGEN3` | [INFLIGHT_ALIGNMENT_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/INFLIGHT_ALIGNMENT_ROUTINES.agc) | 286 | p. 1256 | `HEADER` |
| `QTSN45` | [INFLIGHT_ALIGNMENT_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/INFLIGHT_ALIGNMENT_ROUTINES.agc) | 300 | p. 1257 | `HEADER` |
| `.166...` | [INFLIGHT_ALIGNMENT_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/INFLIGHT_ALIGNMENT_ROUTINES.agc) | 302 | p. 1257 | `HEADER` |
| `CDUTRIG` | [POWERED_FLIGHT_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/POWERED_FLIGHT_SUBROUTINES.agc) | 75 | p. 1259 | `HEADER` |
| `CD*TR*G` | [POWERED_FLIGHT_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/POWERED_FLIGHT_SUBROUTINES.agc) | 80 | p. 1259 | `HEADER` |
| `CDUTRIGS` | [POWERED_FLIGHT_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/POWERED_FLIGHT_SUBROUTINES.agc) | 85 | p. 1259 | `HEADER` |
| `CD*TR*GS` | [POWERED_FLIGHT_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/POWERED_FLIGHT_SUBROUTINES.agc) | 93 | p. 1260 | `HEADER` |
| `TR*GL**P` | [POWERED_FLIGHT_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/POWERED_FLIGHT_SUBROUTINES.agc) | 96 | p. 1260 | `HEADER` |
| `QUICTRIG` | [POWERED_FLIGHT_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/POWERED_FLIGHT_SUBROUTINES.agc) | 133 | p. 1261 | `HEADER` |
| `CDU*SMNB` | [POWERED_FLIGHT_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/POWERED_FLIGHT_SUBROUTINES.agc) | 179 | p. 1262 | `HEADER` |
| `TRG*SMNB` | [POWERED_FLIGHT_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/POWERED_FLIGHT_SUBROUTINES.agc) | 183 | p. 1262 | `HEADER` |
| `C*MM*N1` | [POWERED_FLIGHT_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/POWERED_FLIGHT_SUBROUTINES.agc) | 185 | p. 1262 | `HEADER` |
| `C*MM*N2` | [POWERED_FLIGHT_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/POWERED_FLIGHT_SUBROUTINES.agc) | 187 | p. 1262 | `HEADER` |
| `CDU*NBSM` | [POWERED_FLIGHT_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/POWERED_FLIGHT_SUBROUTINES.agc) | 192 | p. 1262 | `HEADER` |
| `TRG*NBSM` | [POWERED_FLIGHT_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/POWERED_FLIGHT_SUBROUTINES.agc) | 196 | p. 1262 | `HEADER` |
| `C*MM*N3` | [POWERED_FLIGHT_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/POWERED_FLIGHT_SUBROUTINES.agc) | 198 | p. 1262 | `HEADER` |
| `*SMNB*` | [POWERED_FLIGHT_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/POWERED_FLIGHT_SUBROUTINES.agc) | 212 | p. 1263 | `HEADER` |
| `*NBSM*` | [POWERED_FLIGHT_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/POWERED_FLIGHT_SUBROUTINES.agc) | 215 | p. 1263 | `HEADER` |
| `AX*SR*T` | [POWERED_FLIGHT_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/POWERED_FLIGHT_SUBROUTINES.agc) | 236 | p. 1263 | `HEADER` |
| `R*TL**P` | [POWERED_FLIGHT_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/POWERED_FLIGHT_SUBROUTINES.agc) | 240 | p. 1263 | `HEADER` |
| `LOOP2` | [POWERED_FLIGHT_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/POWERED_FLIGHT_SUBROUTINES.agc) | 255 | p. 1263 | `HEADER` |
| `LOOP1` | [POWERED_FLIGHT_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/POWERED_FLIGHT_SUBROUTINES.agc) | 257 | p. 1264 | `HEADER` |
| `TSTPOINT` | [POWERED_FLIGHT_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/POWERED_FLIGHT_SUBROUTINES.agc) | 294 | p. 1264 | `HEADER` |
| `SINESLOC` | [POWERED_FLIGHT_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/POWERED_FLIGHT_SUBROUTINES.agc) | 300 | p. 1264 | `HEADER` |
| `INDEXI` | [POWERED_FLIGHT_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/POWERED_FLIGHT_SUBROUTINES.agc) | 302 | p. 1264 | `HEADER` |
| `CALCSMSC` | [POWERED_FLIGHT_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/POWERED_FLIGHT_SUBROUTINES.agc) | 318 | p. 1265 | `HEADER` |
| `XNBECADR` | [POWERED_FLIGHT_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/POWERED_FLIGHT_SUBROUTINES.agc) | 324 | p. 1265 | `HEADER` |
| `FLESHPOT` | [POWERED_FLIGHT_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/POWERED_FLIGHT_SUBROUTINES.agc) | 328 | p. 1265 | `HEADER` |
| `TFFDELQ` | [TIME_OF_FREE_FALL.agc](../../../../reference/source/agc/virtualagc-Luminary099/TIME_OF_FREE_FALL.agc) | 66 | p. 1268 | `HEADER` |
| `RMAG1` | [TIME_OF_FREE_FALL.agc](../../../../reference/source/agc/virtualagc-Luminary099/TIME_OF_FREE_FALL.agc) | 67 | p. 1268 | `HEADER` |
| `TFFQ1` | [TIME_OF_FREE_FALL.agc](../../../../reference/source/agc/virtualagc-Luminary099/TIME_OF_FREE_FALL.agc) | 69 | p. 1268 | `HEADER` |
| `CDELF/2` | [TIME_OF_FREE_FALL.agc](../../../../reference/source/agc/virtualagc-Luminary099/TIME_OF_FREE_FALL.agc) | 71 | p. 1268 | `HEADER` |
| `NRTERM` | [TIME_OF_FREE_FALL.agc](../../../../reference/source/agc/virtualagc-Luminary099/TIME_OF_FREE_FALL.agc) | 73 | p. 1268 | `HEADER` |
| `RTERM` | [TIME_OF_FREE_FALL.agc](../../../../reference/source/agc/virtualagc-Luminary099/TIME_OF_FREE_FALL.agc) | 75 | p. 1268 | `HEADER` |
| `TFFVSQ` | [TIME_OF_FREE_FALL.agc](../../../../reference/source/agc/virtualagc-Luminary099/TIME_OF_FREE_FALL.agc) | 76 | p. 1268 | `HEADER` |
| `TFF1/ALF` | [TIME_OF_FREE_FALL.agc](../../../../reference/source/agc/virtualagc-Luminary099/TIME_OF_FREE_FALL.agc) | 77 | p. 1268 | `HEADER` |
| `TFFRTALF` | [TIME_OF_FREE_FALL.agc](../../../../reference/source/agc/virtualagc-Luminary099/TIME_OF_FREE_FALL.agc) | 79 | p. 1268 | `HEADER` |
| `TFFALFA` | [TIME_OF_FREE_FALL.agc](../../../../reference/source/agc/virtualagc-Luminary099/TIME_OF_FREE_FALL.agc) | 80 | p. 1268 | `HEADER` |
| `TFFNP` | [TIME_OF_FREE_FALL.agc](../../../../reference/source/agc/virtualagc-Luminary099/TIME_OF_FREE_FALL.agc) | 81 | p. 1268 | `HEADER` |
| `TFF/RTMU` | [TIME_OF_FREE_FALL.agc](../../../../reference/source/agc/virtualagc-Luminary099/TIME_OF_FREE_FALL.agc) | 83 | p. 1268 | `HEADER` |
| `NRMAG` | [TIME_OF_FREE_FALL.agc](../../../../reference/source/agc/virtualagc-Luminary099/TIME_OF_FREE_FALL.agc) | 84 | p. 1268 | `HEADER` |
| `TFFX` | [TIME_OF_FREE_FALL.agc](../../../../reference/source/agc/virtualagc-Luminary099/TIME_OF_FREE_FALL.agc) | 86 | p. 1268 | `HEADER` |
| `TFFTEM` | [TIME_OF_FREE_FALL.agc](../../../../reference/source/agc/virtualagc-Luminary099/TIME_OF_FREE_FALL.agc) | 87 | p. 1268 | `HEADER` |
| `TFFCONIC` | [TIME_OF_FREE_FALL.agc](../../../../reference/source/agc/virtualagc-Luminary099/TIME_OF_FREE_FALL.agc) | 165 | p. 1271 | `HEADER` |
| `TFFCONMU` | [TIME_OF_FREE_FALL.agc](../../../../reference/source/agc/virtualagc-Luminary099/TIME_OF_FREE_FALL.agc) | 167 | p. 1271 | `HEADER` |
| `DUMPCNIC` | [TIME_OF_FREE_FALL.agc](../../../../reference/source/agc/virtualagc-Luminary099/TIME_OF_FREE_FALL.agc) | 212 | p. 1272 | `HEADER` |
| `RAPO` | [TIME_OF_FREE_FALL.agc](../../../../reference/source/agc/virtualagc-Luminary099/TIME_OF_FREE_FALL.agc) | 257 | p. 1274 | `HEADER` |
| `RPER` | [TIME_OF_FREE_FALL.agc](../../../../reference/source/agc/virtualagc-Luminary099/TIME_OF_FREE_FALL.agc) | 258 | p. 1274 | `HEADER` |
| `TFFRP/RA` | [TIME_OF_FREE_FALL.agc](../../../../reference/source/agc/virtualagc-Luminary099/TIME_OF_FREE_FALL.agc) | 260 | p. 1274 | `HEADER` |
| `MAXRA` | [TIME_OF_FREE_FALL.agc](../../../../reference/source/agc/virtualagc-Luminary099/TIME_OF_FREE_FALL.agc) | 288 | p. 1274 | `HEADER` |
| `DUMPRPRA` | [TIME_OF_FREE_FALL.agc](../../../../reference/source/agc/virtualagc-Luminary099/TIME_OF_FREE_FALL.agc) | 291 | p. 1274 | `HEADER` |
| `CALCTPER` | [TIME_OF_FREE_FALL.agc](../../../../reference/source/agc/virtualagc-Luminary099/TIME_OF_FREE_FALL.agc) | 390 | p. 1277 | `HEADER` |
| `CALCTFF` | [TIME_OF_FREE_FALL.agc](../../../../reference/source/agc/virtualagc-Luminary099/TIME_OF_FREE_FALL.agc) | 393 | p. 1277 | `HEADER` |
| `SBIT1` | [AGC_BLOCK_TWO_SELF-CHECK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGC_BLOCK_TWO_SELF-CHECK.agc) | 102 | p. 1285 | `HEADER` |
| `SBIT2` | [AGC_BLOCK_TWO_SELF-CHECK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGC_BLOCK_TWO_SELF-CHECK.agc) | 103 | p. 1285 | `HEADER` |
| `SBIT3` | [AGC_BLOCK_TWO_SELF-CHECK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGC_BLOCK_TWO_SELF-CHECK.agc) | 104 | p. 1285 | `HEADER` |
| `SBIT4` | [AGC_BLOCK_TWO_SELF-CHECK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGC_BLOCK_TWO_SELF-CHECK.agc) | 105 | p. 1285 | `HEADER` |
| `SBIT5` | [AGC_BLOCK_TWO_SELF-CHECK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGC_BLOCK_TWO_SELF-CHECK.agc) | 106 | p. 1285 | `HEADER` |
| `SBIT6` | [AGC_BLOCK_TWO_SELF-CHECK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGC_BLOCK_TWO_SELF-CHECK.agc) | 107 | p. 1285 | `HEADER` |
| `SBIT7` | [AGC_BLOCK_TWO_SELF-CHECK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGC_BLOCK_TWO_SELF-CHECK.agc) | 108 | p. 1285 | `HEADER` |
| `SBIT8` | [AGC_BLOCK_TWO_SELF-CHECK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGC_BLOCK_TWO_SELF-CHECK.agc) | 109 | p. 1285 | `HEADER` |
| `SBIT9` | [AGC_BLOCK_TWO_SELF-CHECK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGC_BLOCK_TWO_SELF-CHECK.agc) | 110 | p. 1285 | `HEADER` |
| `SBIT10` | [AGC_BLOCK_TWO_SELF-CHECK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGC_BLOCK_TWO_SELF-CHECK.agc) | 111 | p. 1285 | `HEADER` |
| `SBIT11` | [AGC_BLOCK_TWO_SELF-CHECK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGC_BLOCK_TWO_SELF-CHECK.agc) | 112 | p. 1285 | `HEADER` |
| `SBIT12` | [AGC_BLOCK_TWO_SELF-CHECK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGC_BLOCK_TWO_SELF-CHECK.agc) | 113 | p. 1285 | `HEADER` |
| `SBIT13` | [AGC_BLOCK_TWO_SELF-CHECK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGC_BLOCK_TWO_SELF-CHECK.agc) | 114 | p. 1285 | `HEADER` |
| `SBIT14` | [AGC_BLOCK_TWO_SELF-CHECK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGC_BLOCK_TWO_SELF-CHECK.agc) | 115 | p. 1285 | `HEADER` |
| `SBIT15` | [AGC_BLOCK_TWO_SELF-CHECK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGC_BLOCK_TWO_SELF-CHECK.agc) | 116 | p. 1285 | `HEADER` |
| `S+ZERO` | [AGC_BLOCK_TWO_SELF-CHECK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGC_BLOCK_TWO_SELF-CHECK.agc) | 118 | p. 1285 | `HEADER` |
| `S+1` | [AGC_BLOCK_TWO_SELF-CHECK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGC_BLOCK_TWO_SELF-CHECK.agc) | 119 | p. 1285 | `HEADER` |
| `S+2` | [AGC_BLOCK_TWO_SELF-CHECK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGC_BLOCK_TWO_SELF-CHECK.agc) | 120 | p. 1285 | `HEADER` |
| `S+3` | [AGC_BLOCK_TWO_SELF-CHECK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGC_BLOCK_TWO_SELF-CHECK.agc) | 121 | p. 1285 | `HEADER` |
| `S+4` | [AGC_BLOCK_TWO_SELF-CHECK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGC_BLOCK_TWO_SELF-CHECK.agc) | 122 | p. 1285 | `HEADER` |
| `S+5` | [AGC_BLOCK_TWO_SELF-CHECK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGC_BLOCK_TWO_SELF-CHECK.agc) | 123 | p. 1285 | `HEADER` |
| `S+6` | [AGC_BLOCK_TWO_SELF-CHECK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGC_BLOCK_TWO_SELF-CHECK.agc) | 124 | p. 1285 | `HEADER` |
| `S+7` | [AGC_BLOCK_TWO_SELF-CHECK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGC_BLOCK_TWO_SELF-CHECK.agc) | 126 | p. 1286 | `HEADER` |
| `S8BITS` | [AGC_BLOCK_TWO_SELF-CHECK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGC_BLOCK_TWO_SELF-CHECK.agc) | 127 | p. 1286 | `HEADER` |
| `CNTRCON` | [AGC_BLOCK_TWO_SELF-CHECK.agc](../../../../reference/source/agc/virtualagc-Luminary099/AGC_BLOCK_TWO_SELF-CHECK.agc) | 128 | p. 1286 | `HEADER` |
| `NEWMODEX` | [PHASE_TABLE_MAINTENANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/PHASE_TABLE_MAINTENANCE.agc) | 48 | p. 1294 | `HEADER` |
| `NEWMODEA` | [PHASE_TABLE_MAINTENANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/PHASE_TABLE_MAINTENANCE.agc) | 52 | p. 1294 | `HEADER` |
| `MMDSPLAY` | [PHASE_TABLE_MAINTENANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/PHASE_TABLE_MAINTENANCE.agc) | 53 | p. 1294 | `HEADER` |
| `PREBJUMP` | [PHASE_TABLE_MAINTENANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/PHASE_TABLE_MAINTENANCE.agc) | 54 | p. 1294 | `HEADER` |
| `CHECKMM` | [PHASE_TABLE_MAINTENANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/PHASE_TABLE_MAINTENANCE.agc) | 60 | p. 1294 | `HEADER` |
| `TCQ` | [PHASE_TABLE_MAINTENANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/PHASE_TABLE_MAINTENANCE.agc) | 67 | p. 1294 | `HEADER` |
| `SETUPDSP` | [PHASE_TABLE_MAINTENANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/PHASE_TABLE_MAINTENANCE.agc) | 74 | p. 1294 | `HEADER` |
| `DSPMMJOB` | [PHASE_TABLE_MAINTENANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/PHASE_TABLE_MAINTENANCE.agc) | 85 | p. 1294 | `HEADER` |
| `2PHSCHNG` | [PHASE_TABLE_MAINTENANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/PHASE_TABLE_MAINTENANCE.agc) | 206 | p. 1298 | `HEADER` |
| `PHASCHNG` | [PHASE_TABLE_MAINTENANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/PHASE_TABLE_MAINTENANCE.agc) | 232 | p. 1298 | `HEADER` |
| `PHSCHNGA` | [PHASE_TABLE_MAINTENANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/PHASE_TABLE_MAINTENANCE.agc) | 236 | p. 1298 | `HEADER` |
| `PHASJUMP` | [PHASE_TABLE_MAINTENANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/PHASE_TABLE_MAINTENANCE.agc) | 241 | p. 1299 | `HEADER` |
| `ADRPCHN2` | [PHASE_TABLE_MAINTENANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/PHASE_TABLE_MAINTENANCE.agc) | 246 | p. 1299 | `HEADER` |
| `ONEORTWO` | [PHASE_TABLE_MAINTENANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/PHASE_TABLE_MAINTENANCE.agc) | 248 | p. 1299 | `HEADER` |
| `OLDPRIO` | [PHASE_TABLE_MAINTENANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/PHASE_TABLE_MAINTENANCE.agc) | 261 | p. 1299 | `HEADER` |
| `CON1` | [PHASE_TABLE_MAINTENANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/PHASE_TABLE_MAINTENANCE.agc) | 265 | p. 1299 | `HEADER` |
| `TOCON2` | [PHASE_TABLE_MAINTENANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/PHASE_TABLE_MAINTENANCE.agc) | 277 | p. 1299 | `HEADER` |
| `CON2ADR` | [PHASE_TABLE_MAINTENANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/PHASE_TABLE_MAINTENANCE.agc) | 281 | p. 1299 | `HEADER` |
| `GETPRIO` | [PHASE_TABLE_MAINTENANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/PHASE_TABLE_MAINTENANCE.agc) | 283 | p. 1299 | `HEADER` |
| `GETNEWNM` | [PHASE_TABLE_MAINTENANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/PHASE_TABLE_MAINTENANCE.agc) | 289 | p. 1300 | `HEADER` |
| `TEMPG` | [PHASE_TABLE_MAINTENANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/PHASE_TABLE_MAINTENANCE.agc) | 299 | p. 1300 | `HEADER` |
| `TEMPP` | [PHASE_TABLE_MAINTENANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/PHASE_TABLE_MAINTENANCE.agc) | 300 | p. 1300 | `HEADER` |
| `TEMPNM` | [PHASE_TABLE_MAINTENANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/PHASE_TABLE_MAINTENANCE.agc) | 301 | p. 1300 | `HEADER` |
| `TEMPBB` | [PHASE_TABLE_MAINTENANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/PHASE_TABLE_MAINTENANCE.agc) | 302 | p. 1300 | `HEADER` |
| `TEMPSW` | [PHASE_TABLE_MAINTENANCE.agc](../../../../reference/source/agc/virtualagc-Luminary099/PHASE_TABLE_MAINTENANCE.agc) | 303 | p. 1300 | `HEADER` |
| `RESTARTS` | [RESTARTS_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTARTS_ROUTINE.agc) | 41 | p. 1303 | `HEADER` |
| `GETPART2` | [RESTARTS_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTARTS_ROUTINE.agc) | 56 | p. 1303 | `HEADER` |
| `ITSAVAR` | [RESTARTS_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTARTS_ROUTINE.agc) | 67 | p. 1303 | `HEADER` |
| `RTRNCADR` | [RESTARTS_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTARTS_ROUTINE.agc) | 82 | p. 1303 | `HEADER` |
| `ITSAWAIT` | [RESTARTS_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTARTS_ROUTINE.agc) | 88 | p. 1304 | `HEADER` |
| `TIMETEST` | [RESTARTS_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTARTS_ROUTINE.agc) | 93 | p. 1304 | `HEADER` |
| `ITSINDIR` | [RESTARTS_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTARTS_ROUTINE.agc) | 108 | p. 1304 | `HEADER` |
| `FINDTIME` | [RESTARTS_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTARTS_ROUTINE.agc) | 126 | p. 1304 | `HEADER` |
| `IMEDIATE` | [RESTARTS_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTARTS_ROUTINE.agc) | 142 | p. 1305 | `HEADER` |
| `ITSLIKEB` | [RESTARTS_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTARTS_ROUTINE.agc) | 144 | p. 1305 | `HEADER` |
| `ITSAJOB` | [RESTARTS_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTARTS_ROUTINE.agc) | 159 | p. 1305 | `HEADER` |
| `CHKNOVAC` | [RESTARTS_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTARTS_ROUTINE.agc) | 161 | p. 1305 | `HEADER` |
| `ITSNOVAC` | [RESTARTS_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTARTS_ROUTINE.agc) | 169 | p. 1305 | `HEADER` |
| `ITSATBL` | [RESTARTS_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTARTS_ROUTINE.agc) | 174 | p. 1305 | `HEADER` |
| `CONTBL2` | [RESTARTS_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTARTS_ROUTINE.agc) | 190 | p. 1306 | `HEADER` |
| `ITSLGCL1` | [RESTARTS_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTARTS_ROUTINE.agc) | 225 | p. 1306 | `HEADER` |
| `ITSLGCL2` | [RESTARTS_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTARTS_ROUTINE.agc) | 246 | p. 1307 | `HEADER` |
| `LONGCLCL` | [RESTARTS_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTARTS_ROUTINE.agc) | 265 | p. 1307 | `HEADER` |
| `ITSLNGCL` | [RESTARTS_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTARTS_ROUTINE.agc) | 272 | p. 1307 | `HEADER` |
| `ITSWTLST` | [RESTARTS_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTARTS_ROUTINE.agc) | 280 | p. 1307 | `HEADER` |
| `ITSAJOB2` | [RESTARTS_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTARTS_ROUTINE.agc) | 289 | p. 1308 | `HEADER` |
| `ITSEVEN` | [RESTARTS_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTARTS_ROUTINE.agc) | 296 | p. 1308 | `HEADER` |
| `PHSPART2` | [RESTARTS_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTARTS_ROUTINE.agc) | 308 | p. 1308 | `HEADER` |
| `TEMPPHS` | [RESTARTS_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTARTS_ROUTINE.agc) | 316 | p. 1308 | `HEADER` |
| `TEMP2G` | [RESTARTS_ROUTINE.agc](../../../../reference/source/agc/virtualagc-Luminary099/RESTARTS_ROUTINE.agc) | 317 | p. 1308 | `HEADER` |
| `ZEROICDU` | [IMU_MODE_SWITCHING_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_MODE_SWITCHING_ROUTINES.agc) | 53 | p. 1309 | `HEADER` |
| `SPSCODE` | [IMU_MODE_SWITCHING_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_MODE_SWITCHING_ROUTINES.agc) | 59 | p. 1309 | `HEADER` |
| `IMUZERO` | [IMU_MODE_SWITCHING_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_MODE_SWITCHING_ROUTINES.agc) | 69 | p. 1310 | `HEADER` |
| `IMUZEROA` | [IMU_MODE_SWITCHING_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_MODE_SWITCHING_ROUTINES.agc) | 80 | p. 1310 | `HEADER` |
| `MODEEXIT` | [IMU_MODE_SWITCHING_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_MODE_SWITCHING_ROUTINES.agc) | 114 | p. 1311 | `HEADER` |
| `IMUZERO2` | [IMU_MODE_SWITCHING_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_MODE_SWITCHING_ROUTINES.agc) | 117 | p. 1311 | `HEADER` |
| `IMUZERO3` | [IMU_MODE_SWITCHING_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_MODE_SWITCHING_ROUTINES.agc) | 127 | p. 1311 | `HEADER` |
| `IMUCOARS` | [IMU_MODE_SWITCHING_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_MODE_SWITCHING_ROUTINES.agc) | 144 | p. 1312 | `HEADER` |
| `COARS` | [IMU_MODE_SWITCHING_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_MODE_SWITCHING_ROUTINES.agc) | 155 | p. 1312 | `HEADER` |
| `COARS1` | [IMU_MODE_SWITCHING_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_MODE_SWITCHING_ROUTINES.agc) | 161 | p. 1312 | `HEADER` |
| `COARS2` | [IMU_MODE_SWITCHING_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_MODE_SWITCHING_ROUTINES.agc) | 185 | p. 1313 | `HEADER` |
| `COMPOS` | [IMU_MODE_SWITCHING_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_MODE_SWITCHING_ROUTINES.agc) | 197 | p. 1313 | `HEADER` |
| `NEXTCDU` | [IMU_MODE_SWITCHING_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_MODE_SWITCHING_ROUTINES.agc) | 204 | p. 1313 | `HEADER` |
| `CHKCORS` | [IMU_MODE_SWITCHING_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_MODE_SWITCHING_ROUTINES.agc) | 219 | p. 1313 | `HEADER` |
| `CORSCHK2` | [IMU_MODE_SWITCHING_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_MODE_SWITCHING_ROUTINES.agc) | 231 | p. 1314 | `HEADER` |
| `COARSERR` | [IMU_MODE_SWITCHING_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_MODE_SWITCHING_ROUTINES.agc) | 235 | p. 1314 | `HEADER` |
| `COARSTOL` | [IMU_MODE_SWITCHING_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_MODE_SWITCHING_ROUTINES.agc) | 244 | p. 1314 | `HEADER` |
| `COMNEG` | [IMU_MODE_SWITCHING_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_MODE_SWITCHING_ROUTINES.agc) | 246 | p. 1314 | `HEADER` |
| `COMZERO` | [IMU_MODE_SWITCHING_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_MODE_SWITCHING_ROUTINES.agc) | 255 | p. 1314 | `HEADER` |
| `SENDPULS` | [IMU_MODE_SWITCHING_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_MODE_SWITCHING_ROUTINES.agc) | 260 | p. 1314 | `HEADER` |
| `CA+ECE` | [IMU_MODE_SWITCHING_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_MODE_SWITCHING_ROUTINES.agc) | 266 | p. 1314 | `HEADER` |
| `SETCOARS` | [IMU_MODE_SWITCHING_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_MODE_SWITCHING_ROUTINES.agc) | 272 | p. 1315 | `HEADER` |
| `RNDREFDR` | [IMU_MODE_SWITCHING_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_MODE_SWITCHING_ROUTINES.agc) | 304 | p. 1315 | `HEADER` |
| `IMUFINE` | [IMU_MODE_SWITCHING_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_MODE_SWITCHING_ROUTINES.agc) | 323 | p. 1316 | `HEADER` |
| `IMUFINED` | [IMU_MODE_SWITCHING_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/IMU_MODE_SWITCHING_ROUTINES.agc) | 348 | p. 1316 | `HEADER` |
| `KEYRUPT1` | [KEYRUPT,_UPRUPT.agc](../../../../reference/source/agc/virtualagc-Luminary099/KEYRUPT,_UPRUPT.agc) | 39 | p. 1338 | `HEADER` |
| `KEYCOM` | [KEYRUPT,_UPRUPT.agc](../../../../reference/source/agc/virtualagc-Luminary099/KEYRUPT,_UPRUPT.agc) | 46 | p. 1338 | `HEADER` |
| `ACCEPTUP` | [KEYRUPT,_UPRUPT.agc](../../../../reference/source/agc/virtualagc-Luminary099/KEYRUPT,_UPRUPT.agc) | 51 | p. 1338 | `HEADER` |
| `UPRUPT` | [KEYRUPT,_UPRUPT.agc](../../../../reference/source/agc/virtualagc-Luminary099/KEYRUPT,_UPRUPT.agc) | 64 | p. 1339 | `HEADER` |
| `UPRPT1` | [KEYRUPT,_UPRUPT.agc](../../../../reference/source/agc/virtualagc-Luminary099/KEYRUPT,_UPRUPT.agc) | 74 | p. 1339 | `HEADER` |
| `UPOK` | [KEYRUPT,_UPRUPT.agc](../../../../reference/source/agc/virtualagc-Luminary099/KEYRUPT,_UPRUPT.agc) | 90 | p. 1339 | `HEADER` |
| `CLUPLOCK` | [KEYRUPT,_UPRUPT.agc](../../../../reference/source/agc/virtualagc-Luminary099/KEYRUPT,_UPRUPT.agc) | 101 | p. 1339 | `HEADER` |
| `TMFAIL2` | [KEYRUPT,_UPRUPT.agc](../../../../reference/source/agc/virtualagc-Luminary099/KEYRUPT,_UPRUPT.agc) | 107 | p. 1339 | `HEADER` |
| `UPTEST` | [KEYRUPT,_UPRUPT.agc](../../../../reference/source/agc/virtualagc-Luminary099/KEYRUPT,_UPRUPT.agc) | 111 | p. 1339 | `HEADER` |
| `HI10` | [KEYRUPT,_UPRUPT.agc](../../../../reference/source/agc/virtualagc-Luminary099/KEYRUPT,_UPRUPT.agc) | 115 | p. 1340 | `HEADER` |
| `ELRCODE` | [KEYRUPT,_UPRUPT.agc](../../../../reference/source/agc/virtualagc-Luminary099/KEYRUPT,_UPRUPT.agc) | 119 | p. 1340 | `HEADER` |
| `BLANKET` | [DISPLAY_INTERFACE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DISPLAY_INTERFACE_ROUTINES.agc) | 481 | p. 1354 | `HEADER` |
| `ENDMARK` | [DISPLAY_INTERFACE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DISPLAY_INTERFACE_ROUTINES.agc) | 489 | p. 1354 | `HEADER` |
| `CLEARMRK` | [DISPLAY_INTERFACE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DISPLAY_INTERFACE_ROUTINES.agc) | 492 | p. 1354 | `HEADER` |
| `MARKEND` | [DISPLAY_INTERFACE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DISPLAY_INTERFACE_ROUTINES.agc) | 515 | p. 1354 | `HEADER` |
| `GOMARK` | [DISPLAY_INTERFACE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DISPLAY_INTERFACE_ROUTINES.agc) | 518 | p. 1354 | `HEADER` |
| `GOMARS` | [DISPLAY_INTERFACE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DISPLAY_INTERFACE_ROUTINES.agc) | 520 | p. 1355 | `HEADER` |
| `KLEENEX` | [DISPLAY_INTERFACE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DISPLAY_INTERFACE_ROUTINES.agc) | 523 | p. 1355 | `HEADER` |
| `GOMARKF` | [DISPLAY_INTERFACE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DISPLAY_INTERFACE_ROUTINES.agc) | 524 | p. 1355 | `HEADER` |
| `GOMARK2` | [DISPLAY_INTERFACE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DISPLAY_INTERFACE_ROUTINES.agc) | 529 | p. 1355 | `HEADER` |
| `MARKFORM` | [DISPLAY_INTERFACE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DISPLAY_INTERFACE_ROUTINES.agc) | 530 | p. 1355 | `HEADER` |
| `GOMARK3` | [DISPLAY_INTERFACE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DISPLAY_INTERFACE_ROUTINES.agc) | 533 | p. 1355 | `HEADER` |
| `GOMARK4` | [DISPLAY_INTERFACE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DISPLAY_INTERFACE_ROUTINES.agc) | 537 | p. 1355 | `HEADER` |
| `GOMARKR` | [DISPLAY_INTERFACE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DISPLAY_INTERFACE_ROUTINES.agc) | 541 | p. 1355 | `HEADER` |
| `GOMARKFR` | [DISPLAY_INTERFACE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DISPLAY_INTERFACE_ROUTINES.agc) | 546 | p. 1355 | `HEADER` |
| `GOMARK2R` | [DISPLAY_INTERFACE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DISPLAY_INTERFACE_ROUTINES.agc) | 551 | p. 1355 | `HEADER` |
| `GOMARK3R` | [DISPLAY_INTERFACE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DISPLAY_INTERFACE_ROUTINES.agc) | 555 | p. 1355 | `HEADER` |
| `MAKEMARK` | [DISPLAY_INTERFACE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DISPLAY_INTERFACE_ROUTINES.agc) | 559 | p. 1355 | `HEADER` |
| `MARKPLAY` | [DISPLAY_INTERFACE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DISPLAY_INTERFACE_ROUTINES.agc) | 576 | p. 1356 | `HEADER` |
| `GOGOMARK` | [DISPLAY_INTERFACE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DISPLAY_INTERFACE_ROUTINES.agc) | 583 | p. 1356 | `HEADER` |
| `MARKCOP` | [DISPLAY_INTERFACE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DISPLAY_INTERFACE_ROUTINES.agc) | 590 | p. 1356 | `HEADER` |
| `COPYTOGO` | [DISPLAY_INTERFACE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DISPLAY_INTERFACE_ROUTINES.agc) | 593 | p. 1356 | `HEADER` |
| `COPYPACS` | [DISPLAY_INTERFACE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DISPLAY_INTERFACE_ROUTINES.agc) | 596 | p. 1356 | `HEADER` |
| `CHKPRIO` | [DISPLAY_INTERFACE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DISPLAY_INTERFACE_ROUTINES.agc) | 616 | p. 1356 | `HEADER` |
| `MARKPERF` | [DISPLAY_INTERFACE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DISPLAY_INTERFACE_ROUTINES.agc) | 629 | p. 1357 | `HEADER` |
| `GODSP` | [DISPLAY_INTERFACE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DISPLAY_INTERFACE_ROUTINES.agc) | 633 | p. 1357 | `HEADER` |
| `UPENT2` | [SERVICE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICE_ROUTINES.agc) | 40 | p. 1374 | `HEADER` |
| `JOIN` | [SERVICE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICE_ROUTINES.agc) | 46 | p. 1374 | `HEADER` |
| `DOWNENT2` | [SERVICE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICE_ROUTINES.agc) | 49 | p. 1374 | `HEADER` |
| `UPFLAG` | [SERVICE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICE_ROUTINES.agc) | 79 | p. 1375 | `HEADER` |
| `COMFLAG` | [SERVICE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICE_ROUTINES.agc) | 84 | p. 1375 | `HEADER` |
| `DOWNFLAG` | [SERVICE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICE_ROUTINES.agc) | 90 | p. 1375 | `HEADER` |
| `DEBIT` | [SERVICE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICE_ROUTINES.agc) | 95 | p. 1375 | `HEADER` |
| `DELAYJOB` | [SERVICE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICE_ROUTINES.agc) | 130 | p. 1377 | `HEADER` |
| `DELLOOP` | [SERVICE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICE_ROUTINES.agc) | 133 | p. 1377 | `HEADER` |
| `OK2DELAY` | [SERVICE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICE_ROUTINES.agc) | 146 | p. 1377 | `HEADER` |
| `TCGETCAD` | [SERVICE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICE_ROUTINES.agc) | 156 | p. 1377 | `HEADER` |
| `WAKER` | [SERVICE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICE_ROUTINES.agc) | 163 | p. 1377 | `HEADER` |
| `TCSLEEP` | [SERVICE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICE_ROUTINES.agc) | 171 | p. 1378 | `HEADER` |
| `WAKECAD` | [SERVICE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICE_ROUTINES.agc) | 172 | p. 1378 | `HEADER` |
| `GENTRAN` | [SERVICE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICE_ROUTINES.agc) | 201 | p. 1379 | `HEADER` |
| `B5OFF` | [SERVICE_ROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/SERVICE_ROUTINES.agc) | 223 | p. 1380 | `HEADER` |
| `ALARM` | [ALARM_AND_ABORT.agc](../../../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc) | 55 | p. 1381 | `HEADER` |
| `ALARM2` | [ALARM_AND_ABORT.agc](../../../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc) | 58 | p. 1381 | `HEADER` |
| `BORTENT` | [ALARM_AND_ABORT.agc](../../../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc) | 61 | p. 1381 | `HEADER` |
| `PRIOENT` | [ALARM_AND_ABORT.agc](../../../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc) | 63 | p. 1381 | `HEADER` |
| `LARMENT` | [ALARM_AND_ABORT.agc](../../../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc) | 68 | p. 1381 | `HEADER` |
| `CHKFAIL1` | [ALARM_AND_ABORT.agc](../../../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc) | 71 | p. 1381 | `HEADER` |
| `CHKFAIL2` | [ALARM_AND_ABORT.agc](../../../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc) | 76 | p. 1381 | `HEADER` |
| `FAIL3` | [ALARM_AND_ABORT.agc](../../../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc) | 81 | p. 1381 | `HEADER` |
| `PROGLARM` | [ALARM_AND_ABORT.agc](../../../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc) | 90 | p. 1382 | `HEADER` |
| `MULTEXIT` | [ALARM_AND_ABORT.agc](../../../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc) | 95 | p. 1382 | `HEADER` |
| `MULTFAIL` | [ALARM_AND_ABORT.agc](../../../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc) | 100 | p. 1382 | `HEADER` |
| `PRIOLARM` | [ALARM_AND_ABORT.agc](../../../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc) | 122 | p. 1382 | `HEADER` |
| `BAILOUT` | [ALARM_AND_ABORT.agc](../../../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc) | 138 | p. 1382 | `HEADER` |
| `WHIMPER` | [ALARM_AND_ABORT.agc](../../../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc) | 149 | p. 1383 | `HEADER` |
| `POODOO` | [ALARM_AND_ABORT.agc](../../../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc) | 155 | p. 1383 | `HEADER` |
| `ABORT2` | [ALARM_AND_ABORT.agc](../../../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc) | 157 | p. 1383 | `HEADER` |
| `GOPOODOO` | [ALARM_AND_ABORT.agc](../../../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc) | 167 | p. 1383 | `HEADER` |
| `STRTIDLE` | [ALARM_AND_ABORT.agc](../../../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc) | 179 | p. 1383 | `HEADER` |
| `CCSHOLE` | [ALARM_AND_ABORT.agc](../../../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc) | 183 | p. 1383 | `HEADER` |
| `CURTAINS` | [ALARM_AND_ABORT.agc](../../../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc) | 187 | p. 1383 | `HEADER` |
| `BAILOUT1` | [ALARM_AND_ABORT.agc](../../../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc) | 194 | p. 1384 | `HEADER` |
| `BOTHABRT` | [ALARM_AND_ABORT.agc](../../../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc) | 197 | p. 1384 | `HEADER` |
| `POODOO1` | [ALARM_AND_ABORT.agc](../../../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc) | 202 | p. 1384 | `HEADER` |
| `ALARM1` | [ALARM_AND_ABORT.agc](../../../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc) | 207 | p. 1384 | `HEADER` |
| `ALMNCADR` | [ALARM_AND_ABORT.agc](../../../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc) | 209 | p. 1384 | `HEADER` |
| `V70UPDAT` | [UPDATE_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/UPDATE_PROGRAM.agc) | 166 | p. 1388 | `HEADER` |
| `V71UPDAT` | [UPDATE_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/UPDATE_PROGRAM.agc) | 170 | p. 1388 | `HEADER` |
| `V72UPDAT` | [UPDATE_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/UPDATE_PROGRAM.agc) | 174 | p. 1388 | `HEADER` |
| `V73UPDAT` | [UPDATE_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/UPDATE_PROGRAM.agc) | 178 | p. 1388 | `HEADER` |
| `UPERROR` | [UPDATE_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/UPDATE_PROGRAM.agc) | 188 | p. 1388 | `HEADER` |
| `CKMDMORE` | [UPDATE_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/UPDATE_PROGRAM.agc) | 192 | p. 1388 | `HEADER` |
| `UP70` | [UPDATE_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/UPDATE_PROGRAM.agc) | 205 | p. 1389 | `HEADER` |
| `UP71` | [UPDATE_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/UPDATE_PROGRAM.agc) | 206 | p. 1389 | `HEADER` |
| `UP72` | [UPDATE_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/UPDATE_PROGRAM.agc) | 207 | p. 1389 | `HEADER` |
| `UP73` | [UPDATE_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/UPDATE_PROGRAM.agc) | 208 | p. 1389 | `HEADER` |
| `UPPART2` | [UPDATE_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/UPDATE_PROGRAM.agc) | 217 | p. 1389 | `HEADER` |
| `OHWELL1` | [UPDATE_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/UPDATE_PROGRAM.agc) | 241 | p. 1389 | `HEADER` |
| `OHWELL2` | [UPDATE_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/UPDATE_PROGRAM.agc) | 264 | p. 1390 | `HEADER` |
| `UPVERIFY` | [UPDATE_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/UPDATE_PROGRAM.agc) | 281 | p. 1390 | `HEADER` |
| `UPOUT4` | [UPDATE_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/UPDATE_PROGRAM.agc) | 302 | p. 1391 | `HEADER` |
| `CK4V32` | [UPDATE_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/UPDATE_PROGRAM.agc) | 306 | p. 1391 | `HEADER` |
| `ADUPTEMP` | [UPDATE_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/UPDATE_PROGRAM.agc) | 313 | p. 1391 | `HEADER` |
| `ADUPBUFF` | [UPDATE_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/UPDATE_PROGRAM.agc) | 314 | p. 1391 | `HEADER` |
| `UPLOADNV` | [UPDATE_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/UPDATE_PROGRAM.agc) | 315 | p. 1391 | `HEADER` |
| `UPVRFYNV` | [UPDATE_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/UPDATE_PROGRAM.agc) | 316 | p. 1391 | `HEADER` |
| `UP21` | [UPDATE_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/UPDATE_PROGRAM.agc) | 317 | p. 1391 | `HEADER` |
| `UPDTPHAS` | [UPDATE_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/UPDATE_PROGRAM.agc) | 318 | p. 1391 | `HEADER` |
| `UPSTORE` | [UPDATE_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/UPDATE_PROGRAM.agc) | 322 | p. 1391 | `HEADER` |
| `UPEND73` | [UPDATE_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/UPDATE_PROGRAM.agc) | 344 | p. 1392 | `HEADER` |
| `UPFNDVAC` | [UPDATE_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/UPDATE_PROGRAM.agc) | 352 | p. 1392 | `HEADER` |
| `LOADTIME` | [RTB_OP_CODES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RTB_OP_CODES.agc) | 42 | p. 1397 | `HEADER` |
| `CDULOGIC` | [RTB_OP_CODES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RTB_OP_CODES.agc) | 49 | p. 1397 | `HEADER` |
| `SGNAGREE` | [RTB_OP_CODES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RTB_OP_CODES.agc) | 65 | p. 1397 | `HEADER` |
| `1STO2S` | [RTB_OP_CODES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RTB_OP_CODES.agc) | 71 | p. 1397 | `HEADER` |
| `V1STO2S` | [RTB_OP_CODES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RTB_OP_CODES.agc) | 78 | p. 1397 | `HEADER` |
| `TPMODE` | [RTB_OP_CODES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RTB_OP_CODES.agc) | 94 | p. 1398 | `HEADER` |
| `2V1STO2S` | [RTB_OP_CODES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RTB_OP_CODES.agc) | 99 | p. 1398 | `HEADER` |
| `1TO2SUB` | [RTB_OP_CODES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RTB_OP_CODES.agc) | 109 | p. 1398 | `HEADER` |
| `CDUINC` | [RTB_OP_CODES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RTB_OP_CODES.agc) | 128 | p. 1398 | `HEADER` |
| `PULSEIMU` | [RTB_OP_CODES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RTB_OP_CODES.agc) | 156 | p. 1400 | `HEADER` |
| `SIGNMPAC` | [RTB_OP_CODES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RTB_OP_CODES.agc) | 175 | p. 1401 | `HEADER` |
| `DPMODE` | [RTB_OP_CODES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RTB_OP_CODES.agc) | 179 | p. 1401 | `HEADER` |
| `NORMUNX1` | [RTB_OP_CODES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RTB_OP_CODES.agc) | 191 | p. 1401 | `HEADER` |
| `NORMUNIT` | [RTB_OP_CODES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RTB_OP_CODES.agc) | 193 | p. 1401 | `HEADER` |
| `OFFTUNIT` | [RTB_OP_CODES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RTB_OP_CODES.agc) | 226 | p. 1402 | `HEADER` |
| `NOSHIFT` | [RTB_OP_CODES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RTB_OP_CODES.agc) | 229 | p. 1402 | `HEADER` |
| `VECSGNAG` | [RTB_OP_CODES.agc](../../../../reference/source/agc/virtualagc-Luminary099/RTB_OP_CODES.agc) | 234 | p. 1402 | `HEADER` |
| `T6JOBCHK` | [T6-RUPT_PROGRAMS.agc](../../../../reference/source/agc/virtualagc-Luminary099/T6-RUPT_PROGRAMS.agc) | 90 | p. 1404 | `HEADER` |
| `T6JOB` | [T6-RUPT_PROGRAMS.agc](../../../../reference/source/agc/virtualagc-Luminary099/T6-RUPT_PROGRAMS.agc) | 97 | p. 1404 | `HEADER` |
| `ENABLET6` | [T6-RUPT_PROGRAMS.agc](../../../../reference/source/agc/virtualagc-Luminary099/T6-RUPT_PROGRAMS.agc) | 114 | p. 1404 | `HEADER` |
| `GOCH56` | [T6-RUPT_PROGRAMS.agc](../../../../reference/source/agc/virtualagc-Luminary099/T6-RUPT_PROGRAMS.agc) | 123 | p. 1404 | `HEADER` |
| `WRITEP` | [T6-RUPT_PROGRAMS.agc](../../../../reference/source/agc/virtualagc-Luminary099/T6-RUPT_PROGRAMS.agc) | 133 | p. 1404 | `HEADER` |
| `WRITEU` | [T6-RUPT_PROGRAMS.agc](../../../../reference/source/agc/virtualagc-Luminary099/T6-RUPT_PROGRAMS.agc) | 139 | p. 1405 | `HEADER` |
| `WRITEV` | [T6-RUPT_PROGRAMS.agc](../../../../reference/source/agc/virtualagc-Luminary099/T6-RUPT_PROGRAMS.agc) | 149 | p. 1405 | `HEADER` |
| `00314OCT` | [T6-RUPT_PROGRAMS.agc](../../../../reference/source/agc/virtualagc-Luminary099/T6-RUPT_PROGRAMS.agc) | 152 | p. 1405 | `HEADER` |
| `DOT6RUPT` | [T6-RUPT_PROGRAMS.agc](../../../../reference/source/agc/virtualagc-Luminary099/T6-RUPT_PROGRAMS.agc) | 161 | p. 1405 | `HEADER` |
| `RESTORDB` | [DAP_INTERFACE_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAP_INTERFACE_SUBROUTINES.agc) | 87 | p. 1407 | `HEADER` |
| `SETMAXDB` | [DAP_INTERFACE_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAP_INTERFACE_SUBROUTINES.agc) | 92 | p. 1407 | `HEADER` |
| `CALLACCS` | [DAP_INTERFACE_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAP_INTERFACE_SUBROUTINES.agc) | 97 | p. 1407 | `HEADER` |
| `SETMINDB` | [DAP_INTERFACE_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAP_INTERFACE_SUBROUTINES.agc) | 104 | p. 1407 | `HEADER` |
| `PFLITEDB` | [DAP_INTERFACE_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAP_INTERFACE_SUBROUTINES.agc) | 107 | p. 1407 | `HEADER` |
| `NARROWDB` | [DAP_INTERFACE_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAP_INTERFACE_SUBROUTINES.agc) | 113 | p. 1407 | `HEADER` |
| `WIDEDB` | [DAP_INTERFACE_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAP_INTERFACE_SUBROUTINES.agc) | 115 | p. 1408 | `HEADER` |
| `POWERDB` | [DAP_INTERFACE_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAP_INTERFACE_SUBROUTINES.agc) | 116 | p. 1408 | `HEADER` |
| `ZATTEROR` | [DAP_INTERFACE_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAP_INTERFACE_SUBROUTINES.agc) | 118 | p. 1408 | `HEADER` |
| `STOPRATE` | [DAP_INTERFACE_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAP_INTERFACE_SUBROUTINES.agc) | 129 | p. 1408 | `HEADER` |
| `ALLCOAST` | [DAP_INTERFACE_SUBROUTINES.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAP_INTERFACE_SUBROUTINES.agc) | 160 | p. 1408 | `HEADER` |
| `CHEKBITS` | [DAPIDLER_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAPIDLER_PROGRAM.agc) | 46 | p. 1410 | `HEADER` |
| `CHEKMORE` | [DAPIDLER_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAPIDLER_PROGRAM.agc) | 62 | p. 1410 | `HEADER` |
| `DAPIDLER` | [DAPIDLER_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAPIDLER_PROGRAM.agc) | 73 | p. 1411 | `HEADER` |
| `CHECKUP` | [DAPIDLER_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAPIDLER_PROGRAM.agc) | 88 | p. 1411 | `HEADER` |
| `STARTDAP` | [DAPIDLER_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAPIDLER_PROGRAM.agc) | 96 | p. 1411 | `HEADER` |
| `CALLGMBL` | [DAPIDLER_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAPIDLER_PROGRAM.agc) | 131 | p. 1412 | `HEADER` |
| `SETTIME5` | [DAPIDLER_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAPIDLER_PROGRAM.agc) | 169 | p. 1412 | `HEADER` |
| `IDLERADR` | [DAPIDLER_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAPIDLER_PROGRAM.agc) | 174 | p. 1413 | `HEADER` |
| `MOREIDLE` | [DAPIDLER_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAPIDLER_PROGRAM.agc) | 176 | p. 1413 | `HEADER` |
| `SHUTDOWN` | [DAPIDLER_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAPIDLER_PROGRAM.agc) | 182 | p. 1413 | `HEADER` |
| `MANFLAG` | [DAPIDLER_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAPIDLER_PROGRAM.agc) | 199 | p. 1413 | `HEADER` |
| `BGIM23` | [DAPIDLER_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAPIDLER_PROGRAM.agc) | 200 | p. 1413 | `HEADER` |
| `PAXADIDL` | [DAPIDLER_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAPIDLER_PROGRAM.agc) | 202 | p. 1413 | `HEADER` |
| `MS100` | [DAPIDLER_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAPIDLER_PROGRAM.agc) | 204 | p. 1413 | `HEADER` |
| `COSMG` | [DAPIDLER_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAPIDLER_PROGRAM.agc) | 205 | p. 1413 | `HEADER` |
| `JUMPDSP` | [DAPIDLER_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAPIDLER_PROGRAM.agc) | 206 | p. 1413 | `HEADER` |
| `DSPCADR` | [DAPIDLER_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAPIDLER_PROGRAM.agc) | 211 | p. 1413 | `HEADER` |
| `ALTDSPLY` | [DAPIDLER_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAPIDLER_PROGRAM.agc) | 250 | p. 1414 | `HEADER` |
| `DSPLYTOT` | [DAPIDLER_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAPIDLER_PROGRAM.agc) | 278 | p. 1415 | `HEADER` |
| `NEEDLER` | [DAPIDLER_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAPIDLER_PROGRAM.agc) | 387 | p. 1418 | `HEADER` |
| `NEEDLE11` | [DAPIDLER_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAPIDLER_PROGRAM.agc) | 398 | p. 1418 | `HEADER` |
| `NEEDLER2` | [DAPIDLER_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAPIDLER_PROGRAM.agc) | 414 | p. 1418 | `HEADER` |
| `NEEDLES3` | [DAPIDLER_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAPIDLER_PROGRAM.agc) | 422 | p. 1418 | `HEADER` |
| `NEEDLES` | [DAPIDLER_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAPIDLER_PROGRAM.agc) | 434 | p. 1419 | `HEADER` |
| `DACLOOP` | [DAPIDLER_PROGRAM.agc](../../../../reference/source/agc/virtualagc-Luminary099/DAPIDLER_PROGRAM.agc) | 435 | p. 1419 | `HEADER` |
| `PAXIS` | [P-AXIS_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/P-AXIS_RCS_AUTOPILOT.agc) | 51 | p. 1421 | `HEADER` |
| `1STOTWOS` | [P-AXIS_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/P-AXIS_RCS_AUTOPILOT.agc) | 108 | p. 1422 | `HEADER` |
| `SUBDIVDE` | [P-AXIS_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/P-AXIS_RCS_AUTOPILOT.agc) | 113 | p. 1422 | `HEADER` |
| `DIVIDER` | [P-AXIS_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/P-AXIS_RCS_AUTOPILOT.agc) | 133 | p. 1422 | `HEADER` |
| `OVERSUB` | [P-AXIS_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/P-AXIS_RCS_AUTOPILOT.agc) | 138 | p. 1422 | `HEADER` |
| `BACKP` | [P-AXIS_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/P-AXIS_RCS_AUTOPILOT.agc) | 147 | p. 1423 | `HEADER` |
| `LMONLY` | [P-AXIS_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/P-AXIS_RCS_AUTOPILOT.agc) | 266 | p. 1425 | `HEADER` |
| `SMALPDIF` | [P-AXIS_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/P-AXIS_RCS_AUTOPILOT.agc) | 287 | p. 1425 | `HEADER` |
| `P-RATE` | [P-AXIS_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/P-AXIS_RCS_AUTOPILOT.agc) | 288 | p. 1425 | `HEADER` |
| `Q-RATE` | [P-AXIS_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/P-AXIS_RCS_AUTOPILOT.agc) | 318 | p. 1426 | `HEADER` |
| `R-RATE` | [P-AXIS_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/P-AXIS_RCS_AUTOPILOT.agc) | 350 | p. 1427 | `HEADER` |
| `KAOS` | [P-AXIS_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/P-AXIS_RCS_AUTOPILOT.agc) | 373 | p. 1427 | `HEADER` |
| `WORKTIME` | [P-AXIS_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/P-AXIS_RCS_AUTOPILOT.agc) | 374 | p. 1427 | `HEADER` |
| `PAXFILT` | [P-AXIS_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/P-AXIS_RCS_AUTOPILOT.agc) | 395 | p. 1428 | `HEADER` |
| `SUPERADR` | [P-AXIS_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/P-AXIS_RCS_AUTOPILOT.agc) | 412 | p. 1428 | `HEADER` |
| `SUPERJOB` | [P-AXIS_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/P-AXIS_RCS_AUTOPILOT.agc) | 416 | p. 1428 | `HEADER` |
| `PRETIMCK` | [P-AXIS_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/P-AXIS_RCS_AUTOPILOT.agc) | 417 | p. 1428 | `HEADER` |
| `CHKRTIMR` | [P-AXIS_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/P-AXIS_RCS_AUTOPILOT.agc) | 420 | p. 1428 | `HEADER` |
| `TURNOFFQ` | [P-AXIS_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/P-AXIS_RCS_AUTOPILOT.agc) | 440 | p. 1428 | `HEADER` |
| `TURNOFFR` | [P-AXIS_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/P-AXIS_RCS_AUTOPILOT.agc) | 449 | p. 1429 | `HEADER` |
| `QGIMBITS` | [P-AXIS_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/P-AXIS_RCS_AUTOPILOT.agc) | 457 | p. 1429 | `HEADER` |
| `RGIMBITS` | [P-AXIS_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/P-AXIS_RCS_AUTOPILOT.agc) | 458 | p. 1429 | `HEADER` |
| `SKIPPAXS` | [P-AXIS_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/P-AXIS_RCS_AUTOPILOT.agc) | 460 | p. 1429 | `HEADER` |
| `CHKVISFZ` | [P-AXIS_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/P-AXIS_RCS_AUTOPILOT.agc) | 478 | p. 1429 | `HEADER` |
| `TRYUORV` | [P-AXIS_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/P-AXIS_RCS_AUTOPILOT.agc) | 489 | p. 1429 | `HEADER` |
| `CALLQERR` | [Q,R-AXES_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/Q,R-AXES_RCS_AUTOPILOT.agc) | 48 | p. 1442 | `HEADER` |
| `Q,RORGTS` | [Q,R-AXES_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/Q,R-AXES_RCS_AUTOPILOT.agc) | 59 | p. 1442 | `HEADER` |
| `RCS` | [Q,R-AXES_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/Q,R-AXES_RCS_AUTOPILOT.agc) | 62 | p. 1442 | `HEADER` |
| `SENSEGET` | [Q,R-AXES_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/Q,R-AXES_RCS_AUTOPILOT.agc) | 82 | p. 1442 | `HEADER` |
| `TSENSE` | [Q,R-AXES_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/Q,R-AXES_RCS_AUTOPILOT.agc) | 109 | p. 1443 | `HEADER` |
| `TSNUMBRT` | [Q,R-AXES_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/Q,R-AXES_RCS_AUTOPILOT.agc) | 127 | p. 1443 | `HEADER` |
| `TSNEXTS` | [Q,R-AXES_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/Q,R-AXES_RCS_AUTOPILOT.agc) | 137 | p. 1443 | `HEADER` |
| `QRCONTRL` | [Q,R-AXES_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/Q,R-AXES_RCS_AUTOPILOT.agc) | 149 | p. 1444 | `HEADER` |
| `CHKBIT10` | [Q,R-AXES_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/Q,R-AXES_RCS_AUTOPILOT.agc) | 154 | p. 1444 | `HEADER` |
| `FIREQR` | [Q,R-AXES_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/Q,R-AXES_RCS_AUTOPILOT.agc) | 175 | p. 1444 | `HEADER` |
| `CHECKIN` | [Q,R-AXES_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/Q,R-AXES_RCS_AUTOPILOT.agc) | 198 | p. 1445 | `HEADER` |
| `MINQR` | [Q,R-AXES_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/Q,R-AXES_RCS_AUTOPILOT.agc) | 215 | p. 1445 | `HEADER` |
| `MINRTN` | [Q,R-AXES_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/Q,R-AXES_RCS_AUTOPILOT.agc) | 220 | p. 1445 | `HEADER` |
| `MIMRET` | [Q,R-AXES_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/Q,R-AXES_RCS_AUTOPILOT.agc) | 232 | p. 1445 | `HEADER` |
| `60MS` | [Q,R-AXES_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/Q,R-AXES_RCS_AUTOPILOT.agc) | 241 | p. 1446 | `HEADER` |
| `MINADR` | [Q,R-AXES_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/Q,R-AXES_RCS_AUTOPILOT.agc) | 242 | p. 1446 | `HEADER` |
| `14MS` | [Q,R-AXES_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/Q,R-AXES_RCS_AUTOPILOT.agc) | 244 | p. 1446 | `HEADER` |
| `TRANS4` | [Q,R-AXES_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/Q,R-AXES_RCS_AUTOPILOT.agc) | 246 | p. 1446 | `HEADER` |
| `CHEKSTIK` | [Q,R-AXES_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/Q,R-AXES_RCS_AUTOPILOT.agc) | 253 | p. 1446 | `HEADER` |
| `40CYCL` | [Q,R-AXES_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/Q,R-AXES_RCS_AUTOPILOT.agc) | 268 | p. 1446 | `HEADER` |
| `1/10S` | [Q,R-AXES_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/Q,R-AXES_RCS_AUTOPILOT.agc) | 269 | p. 1446 | `HEADER` |
| `LINRAT` | [Q,R-AXES_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/Q,R-AXES_RCS_AUTOPILOT.agc) | 270 | p. 1446 | `HEADER` |
| `DAMPING` | [Q,R-AXES_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/Q,R-AXES_RCS_AUTOPILOT.agc) | 274 | p. 1446 | `HEADER` |
| `RHCACTIV` | [Q,R-AXES_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/Q,R-AXES_RCS_AUTOPILOT.agc) | 277 | p. 1446 | `HEADER` |
| `ENTERQR` | [Q,R-AXES_RCS_AUTOPILOT.agc](../../../../reference/source/agc/virtualagc-Luminary099/Q,R-AXES_RCS_AUTOPILOT.agc) | 316 | p. 1447 | `HEADER` |
| `TJETLAW` | [TJET_LAW.agc](../../../../reference/source/agc/virtualagc-Luminary099/TJET_LAW.agc) | 91 | p. 1461 | `HEADER` |
| `NEGEDOT` | [TJET_LAW.agc](../../../../reference/source/agc/virtualagc-Luminary099/TJET_LAW.agc) | 108 | p. 1461 | `HEADER` |
| `SETSENSE` | [TJET_LAW.agc](../../../../reference/source/agc/virtualagc-Luminary099/TJET_LAW.agc) | 116 | p. 1461 | `HEADER` |
| `SCALEE` | [TJET_LAW.agc](../../../../reference/source/agc/virtualagc-Luminary099/TJET_LAW.agc) | 129 | p. 1461 | `HEADER` |
| `SCALEDOT` | [TJET_LAW.agc](../../../../reference/source/agc/virtualagc-Luminary099/TJET_LAW.agc) | 148 | p. 1462 | `HEADER` |
| `ERRTEST` | [TJET_LAW.agc](../../../../reference/source/agc/virtualagc-Luminary099/TJET_LAW.agc) | 157 | p. 1462 | `HEADER` |
| `MAXJETS` | [TJET_LAW.agc](../../../../reference/source/agc/virtualagc-Luminary099/TJET_LAW.agc) | 166 | p. 1462 | `HEADER` |
| `SENSTEST` | [TJET_LAW.agc](../../../../reference/source/agc/virtualagc-Luminary099/TJET_LAW.agc) | 170 | p. 1462 | `HEADER` |
| `TJCALC` | [TJET_LAW.agc](../../../../reference/source/agc/virtualagc-Luminary099/TJET_LAW.agc) | 173 | p. 1462 | `HEADER` |
| `ZONE4,5` | [TJET_LAW.agc](../../../../reference/source/agc/virtualagc-Luminary099/TJET_LAW.agc) | 189 | p. 1462 | `HEADER` |
| `ZONE4` | [TJET_LAW.agc](../../../../reference/source/agc/virtualagc-Luminary099/TJET_LAW.agc) | 206 | p. 1463 | `HEADER` |
| `JETSON` | [TJET_LAW.agc](../../../../reference/source/agc/virtualagc-Luminary099/TJET_LAW.agc) | 213 | p. 1463 | `HEADER` |
| `DRIFT/ON` | [TJET_LAW.agc](../../../../reference/source/agc/virtualagc-Luminary099/TJET_LAW.agc) | 225 | p. 1463 | `HEADER` |
| `COASTTJ` | [TJET_LAW.agc](../../../../reference/source/agc/virtualagc-Luminary099/TJET_LAW.agc) | 231 | p. 1463 | `HEADER` |
| `ZONE5` | [TJET_LAW.agc](../../../../reference/source/agc/virtualagc-Luminary099/TJET_LAW.agc) | 237 | p. 1463 | `HEADER` |
| `FULLTIME` | [TJET_LAW.agc](../../../../reference/source/agc/virtualagc-Luminary099/TJET_LAW.agc) | 280 | p. 1464 | `HEADER` |
| `RETURNTJ` | [TJET_LAW.agc](../../../../reference/source/agc/virtualagc-Luminary099/TJET_LAW.agc) | 284 | p. 1464 | `HEADER` |
| `FORMULA1` | [TJET_LAW.agc](../../../../reference/source/agc/virtualagc-Luminary099/TJET_LAW.agc) | 301 | p. 1465 | `HEADER` |
| `FORMULA2` | [TJET_LAW.agc](../../../../reference/source/agc/virtualagc-Luminary099/TJET_LAW.agc) | 312 | p. 1465 | `HEADER` |
| `Z123COMP` | [TJET_LAW.agc](../../../../reference/source/agc/virtualagc-Luminary099/TJET_LAW.agc) | 328 | p. 1465 | `HEADER` |
| `ZON1,2,3` | [TJET_LAW.agc](../../../../reference/source/agc/virtualagc-Luminary099/TJET_LAW.agc) | 341 | p. 1465 | `HEADER` |
| `ZONE2,3` | [TJET_LAW.agc](../../../../reference/source/agc/virtualagc-Luminary099/TJET_LAW.agc) | 355 | p. 1466 | `HEADER` |
| `ZONE2` | [TJET_LAW.agc](../../../../reference/source/agc/virtualagc-Luminary099/TJET_LAW.agc) | 359 | p. 1466 | `HEADER` |
| `ZONE3` | [TJET_LAW.agc](../../../../reference/source/agc/virtualagc-Luminary099/TJET_LAW.agc) | 361 | p. 1466 | `HEADER` |
| `ZONE1` | [TJET_LAW.agc](../../../../reference/source/agc/virtualagc-Luminary099/TJET_LAW.agc) | 367 | p. 1466 | `HEADER` |
| `RATELOOP` | [KALMAN_FILTER.agc](../../../../reference/source/agc/virtualagc-Luminary099/KALMAN_FILTER.agc) | 40 | p. 1470 | `HEADER` |
| `LOOPRATE` | [KALMAN_FILTER.agc](../../../../reference/source/agc/virtualagc-Luminary099/KALMAN_FILTER.agc) | 63 | p. 1470 | `HEADER` |
| `STORTORK` | [KALMAN_FILTER.agc](../../../../reference/source/agc/virtualagc-Luminary099/KALMAN_FILTER.agc) | 73 | p. 1470 | `HEADER` |
| `SMALLTJU` | [KALMAN_FILTER.agc](../../../../reference/source/agc/virtualagc-Luminary099/KALMAN_FILTER.agc) | 79 | p. 1470 | `HEADER` |
| `ROTORQUE` | [KALMAN_FILTER.agc](../../../../reference/source/agc/virtualagc-Luminary099/KALMAN_FILTER.agc) | 87 | p. 1471 | `HEADER` |
| `NEGTORK` | [KALMAN_FILTER.agc](../../../../reference/source/agc/virtualagc-Luminary099/KALMAN_FILTER.agc) | 100 | p. 1471 | `HEADER` |
| `GTS` | [TRIM_GIMBAL_CONTROL_SYSTEM.agc](../../../../reference/source/agc/virtualagc-Luminary099/TRIM_GIMBAL_CONTROL_SYSTEM.agc) | 51 | p. 1472 | `HEADER` |
| `GTSGO+ON` | [TRIM_GIMBAL_CONTROL_SYSTEM.agc](../../../../reference/source/agc/virtualagc-Luminary099/TRIM_GIMBAL_CONTROL_SYSTEM.agc) | 74 | p. 1472 | `HEADER` |
| `GOQTRIMG` | [TRIM_GIMBAL_CONTROL_SYSTEM.agc](../../../../reference/source/agc/virtualagc-Luminary099/TRIM_GIMBAL_CONTROL_SYSTEM.agc) | 77 | p. 1472 | `HEADER` |
| `GTSQAXIS` | [TRIM_GIMBAL_CONTROL_SYSTEM.agc](../../../../reference/source/agc/virtualagc-Luminary099/TRIM_GIMBAL_CONTROL_SYSTEM.agc) | 101 | p. 1473 | `HEADER` |
| `ALGORTHM` | [TRIM_GIMBAL_CONTROL_SYSTEM.agc](../../../../reference/source/agc/virtualagc-Luminary099/TRIM_GIMBAL_CONTROL_SYSTEM.agc) | 113 | p. 1473 | `HEADER` |
| `HUGEQUOT` | [TRIM_GIMBAL_CONTROL_SYSTEM.agc](../../../../reference/source/agc/virtualagc-Luminary099/TRIM_GIMBAL_CONTROL_SYSTEM.agc) | 148 | p. 1474 | `HEADER` |
| `HAVEQUOT` | [TRIM_GIMBAL_CONTROL_SYSTEM.agc](../../../../reference/source/agc/virtualagc-Luminary099/TRIM_GIMBAL_CONTROL_SYSTEM.agc) | 152 | p. 1474 | `HEADER` |
| `POSFNCT1` | [TRIM_GIMBAL_CONTROL_SYSTEM.agc](../../../../reference/source/agc/virtualagc-Luminary099/TRIM_GIMBAL_CONTROL_SYSTEM.agc) | 180 | p. 1474 | `HEADER` |
| `NEGFNCT1` | [TRIM_GIMBAL_CONTROL_SYSTEM.agc](../../../../reference/source/agc/virtualagc-Luminary099/TRIM_GIMBAL_CONTROL_SYSTEM.agc) | 182 | p. 1474 | `HEADER` |
| `DEFUNCT` | [TRIM_GIMBAL_CONTROL_SYSTEM.agc](../../../../reference/source/agc/virtualagc-Luminary099/TRIM_GIMBAL_CONTROL_SYSTEM.agc) | 190 | p. 1474 | `HEADER` |
| `NEG1/3` | [TRIM_GIMBAL_CONTROL_SYSTEM.agc](../../../../reference/source/agc/virtualagc-Luminary099/TRIM_GIMBAL_CONTROL_SYSTEM.agc) | 195 | p. 1475 | `HEADER` |
| `NEGFNCT2` | [TRIM_GIMBAL_CONTROL_SYSTEM.agc](../../../../reference/source/agc/virtualagc-Luminary099/TRIM_GIMBAL_CONTROL_SYSTEM.agc) | 197 | p. 1475 | `HEADER` |
| `FUNCT2` | [TRIM_GIMBAL_CONTROL_SYSTEM.agc](../../../../reference/source/agc/virtualagc-Luminary099/TRIM_GIMBAL_CONTROL_SYSTEM.agc) | 201 | p. 1475 | `HEADER` |
| `FUNCT3` | [TRIM_GIMBAL_CONTROL_SYSTEM.agc](../../../../reference/source/agc/virtualagc-Luminary099/TRIM_GIMBAL_CONTROL_SYSTEM.agc) | 205 | p. 1475 | `HEADER` |
| `GETROOT` | [TRIM_GIMBAL_CONTROL_SYSTEM.agc](../../../../reference/source/agc/virtualagc-Luminary099/TRIM_GIMBAL_CONTROL_SYSTEM.agc) | 233 | p. 1475 | `HEADER` |
| `NEGATE` | [TRIM_GIMBAL_CONTROL_SYSTEM.agc](../../../../reference/source/agc/virtualagc-Luminary099/TRIM_GIMBAL_CONTROL_SYSTEM.agc) | 251 | p. 1476 | `HEADER` |
| `BGIM` | [TRIM_GIMBAL_CONTROL_SYSTEM.agc](../../../../reference/source/agc/virtualagc-Luminary099/TRIM_GIMBAL_CONTROL_SYSTEM.agc) | 266 | p. 1476 | `HEADER` |
| `CHNL12` | [TRIM_GIMBAL_CONTROL_SYSTEM.agc](../../../../reference/source/agc/virtualagc-Luminary099/TRIM_GIMBAL_CONTROL_SYSTEM.agc) | 267 | p. 1476 | `HEADER` |
| `ACDT+C12` | [TRIM_GIMBAL_CONTROL_SYSTEM.agc](../../../../reference/source/agc/virtualagc-Luminary099/TRIM_GIMBAL_CONTROL_SYSTEM.agc) | 268 | p. 1476 | `HEADER` |
| `QRNDXER` | [TRIM_GIMBAL_CONTROL_SYSTEM.agc](../../../../reference/source/agc/virtualagc-Luminary099/TRIM_GIMBAL_CONTROL_SYSTEM.agc) | 345 | p. 1478 | `HEADER` |
| `NZACCDOT` | [TRIM_GIMBAL_CONTROL_SYSTEM.agc](../../../../reference/source/agc/virtualagc-Luminary099/TRIM_GIMBAL_CONTROL_SYSTEM.agc) | 347 | p. 1478 | `HEADER` |
| `TIMEGMBL` | [TRIM_GIMBAL_CONTROL_SYSTEM.agc](../../../../reference/source/agc/virtualagc-Luminary099/TRIM_GIMBAL_CONTROL_SYSTEM.agc) | 349 | p. 1478 | `HEADER` |
| `TIMQGMBL` | [TRIM_GIMBAL_CONTROL_SYSTEM.agc](../../../../reference/source/agc/virtualagc-Luminary099/TRIM_GIMBAL_CONTROL_SYSTEM.agc) | 357 | p. 1479 | `HEADER` |
| `ALPHATRY` | [TRIM_GIMBAL_CONTROL_SYSTEM.agc](../../../../reference/source/agc/virtualagc-Luminary099/TRIM_GIMBAL_CONTROL_SYSTEM.agc) | 365 | p. 1479 | `HEADER` |
| `SETNEGU` | [TRIM_GIMBAL_CONTROL_SYSTEM.agc](../../../../reference/source/agc/virtualagc-Luminary099/TRIM_GIMBAL_CONTROL_SYSTEM.agc) | 382 | p. 1479 | `HEADER` |
| `1/ACCSET` | [AOSTASK_AND_AOSJOB.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOSTASK_AND_AOSJOB.agc) | 96 | p. 1486 | `HEADER` |
| `1/ACCJOB` | [AOSTASK_AND_AOSJOB.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOSTASK_AND_AOSJOB.agc) | 102 | p. 1486 | `HEADER` |
| `1/ACCS` | [AOSTASK_AND_AOSJOB.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOSTASK_AND_AOSJOB.agc) | 107 | p. 1486 | `HEADER` |
| `MASSFIX` | [AOSTASK_AND_AOSJOB.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOSTASK_AND_AOSJOB.agc) | 147 | p. 1487 | `HEADER` |
| `DPSFLITE` | [AOSTASK_AND_AOSJOB.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOSTASK_AND_AOSJOB.agc) | 155 | p. 1487 | `HEADER` |
| `STCTR` | [AOSTASK_AND_AOSJOB.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOSTASK_AND_AOSJOB.agc) | 176 | p. 1487 | `HEADER` |
| `STCTR1` | [AOSTASK_AND_AOSJOB.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOSTASK_AND_AOSJOB.agc) | 181 | p. 1487 | `HEADER` |
| `COMMEQS` | [AOSTASK_AND_AOSJOB.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOSTASK_AND_AOSJOB.agc) | 204 | p. 1488 | `HEADER` |
| `GOODEPS1` | [AOSTASK_AND_AOSJOB.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOSTASK_AND_AOSJOB.agc) | 216 | p. 1488 | `HEADER` |
| `BIGIQ` | [AOSTASK_AND_AOSJOB.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOSTASK_AND_AOSJOB.agc) | 227 | p. 1488 | `HEADER` |
| `GOODEPS2` | [AOSTASK_AND_AOSJOB.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOSTASK_AND_AOSJOB.agc) | 237 | p. 1489 | `HEADER` |
| `JACCUV` | [AOSTASK_AND_AOSJOB.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOSTASK_AND_AOSJOB.agc) | 247 | p. 1489 | `HEADER` |
| `LRESC` | [AOSTASK_AND_AOSJOB.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOSTASK_AND_AOSJOB.agc) | 276 | p. 1489 | `HEADER` |
| `SPSCONT` | [AOSTASK_AND_AOSJOB.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOSTASK_AND_AOSJOB.agc) | 303 | p. 1490 | `HEADER` |
| `LOOP3` | [AOSTASK_AND_AOSJOB.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOSTASK_AND_AOSJOB.agc) | 317 | p. 1490 | `HEADER` |
| `FRSTZERO` | [AOSTASK_AND_AOSJOB.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOSTASK_AND_AOSJOB.agc) | 331 | p. 1490 | `HEADER` |
| `ZACCDOT` | [AOSTASK_AND_AOSJOB.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOSTASK_AND_AOSJOB.agc) | 334 | p. 1490 | `HEADER` |
| `STACCDOT` | [AOSTASK_AND_AOSJOB.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOSTASK_AND_AOSJOB.agc) | 335 | p. 1490 | `HEADER` |
| `DOCKTEST` | [AOSTASK_AND_AOSJOB.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOSTASK_AND_AOSJOB.agc) | 354 | p. 1491 | `HEADER` |
| `DVOVSUB` | [AOSTASK_AND_AOSJOB.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOSTASK_AND_AOSJOB.agc) | 381 | p. 1492 | `HEADER` |
| `ZEROPLUS` | [AOSTASK_AND_AOSJOB.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOSTASK_AND_AOSJOB.agc) | 398 | p. 1492 | `HEADER` |
| `GOODNEG` | [AOSTASK_AND_AOSJOB.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOSTASK_AND_AOSJOB.agc) | 404 | p. 1493 | `HEADER` |
| `MAKEMAX` | [AOSTASK_AND_AOSJOB.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOSTASK_AND_AOSJOB.agc) | 413 | p. 1493 | `HEADER` |
| `MAXPLUS` | [AOSTASK_AND_AOSJOB.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOSTASK_AND_AOSJOB.agc) | 419 | p. 1493 | `HEADER` |
| `INERCONA` | [AOSTASK_AND_AOSJOB.agc](../../../../reference/source/agc/virtualagc-Luminary099/AOSTASK_AND_AOSJOB.agc) | 434 | p. 1493 | `HEADER` |
| `RATELIM2` | [SPS_BACK-UP_RCS_CONTROL.agc](../../../../reference/source/agc/virtualagc-Luminary099/SPS_BACK-UP_RCS_CONTROL.agc) | 106 | p. 1508 | `HEADER` |
| `POSTHRST` | [SPS_BACK-UP_RCS_CONTROL.agc](../../../../reference/source/agc/virtualagc-Luminary099/SPS_BACK-UP_RCS_CONTROL.agc) | 107 | p. 1508 | `HEADER` |
| `NEGCHECK` | [SPS_BACK-UP_RCS_CONTROL.agc](../../../../reference/source/agc/virtualagc-Luminary099/SPS_BACK-UP_RCS_CONTROL.agc) | 114 | p. 1508 | `HEADER` |
| `SETCTR` | [SPS_BACK-UP_RCS_CONTROL.agc](../../../../reference/source/agc/virtualagc-Luminary099/SPS_BACK-UP_RCS_CONTROL.agc) | 120 | p. 1508 | `HEADER` |
| `ZAPTJ` | [SPS_BACK-UP_RCS_CONTROL.agc](../../../../reference/source/agc/virtualagc-Luminary099/SPS_BACK-UP_RCS_CONTROL.agc) | 125 | p. 1509 | `HEADER` |
| `POSCHECK` | [SPS_BACK-UP_RCS_CONTROL.agc](../../../../reference/source/agc/virtualagc-Luminary099/SPS_BACK-UP_RCS_CONTROL.agc) | 129 | p. 1509 | `HEADER` |
| `CTRCHECK` | [SPS_BACK-UP_RCS_CONTROL.agc](../../../../reference/source/agc/virtualagc-Luminary099/SPS_BACK-UP_RCS_CONTROL.agc) | 132 | p. 1509 | `HEADER` |
| `UTIME` | [SPS_BACK-UP_RCS_CONTROL.agc](../../../../reference/source/agc/virtualagc-Luminary099/SPS_BACK-UP_RCS_CONTROL.agc) | 139 | p. 1509 | `HEADER` |
| `OLDSENSE` | [SPS_BACK-UP_RCS_CONTROL.agc](../../../../reference/source/agc/virtualagc-Luminary099/SPS_BACK-UP_RCS_CONTROL.agc) | 141 | p. 1509 | `HEADER` |
| `NEGFIRE` | [SPS_BACK-UP_RCS_CONTROL.agc](../../../../reference/source/agc/virtualagc-Luminary099/SPS_BACK-UP_RCS_CONTROL.agc) | 142 | p. 1509 | `HEADER` |
| `PLUSFIRE` | [SPS_BACK-UP_RCS_CONTROL.agc](../../../../reference/source/agc/virtualagc-Luminary099/SPS_BACK-UP_RCS_CONTROL.agc) | 146 | p. 1509 | `HEADER` |
| `SPSRCS` | [SPS_BACK-UP_RCS_CONTROL.agc](../../../../reference/source/agc/virtualagc-Luminary099/SPS_BACK-UP_RCS_CONTROL.agc) | 159 | p. 1509 | `HEADER` |
| `SPSSTART` | [SPS_BACK-UP_RCS_CONTROL.agc](../../../../reference/source/agc/virtualagc-Luminary099/SPS_BACK-UP_RCS_CONTROL.agc) | 165 | p. 1509 | `HEADER` |
| `NEGTHRST` | [SPS_BACK-UP_RCS_CONTROL.agc](../../../../reference/source/agc/virtualagc-Luminary099/SPS_BACK-UP_RCS_CONTROL.agc) | 186 | p. 1510 | `HEADER` |
| `TJZERO` | [SPS_BACK-UP_RCS_CONTROL.agc](../../../../reference/source/agc/virtualagc-Luminary099/SPS_BACK-UP_RCS_CONTROL.agc) | 192 | p. 1510 | `HEADER` |
| `RATELIM1` | [SPS_BACK-UP_RCS_CONTROL.agc](../../../../reference/source/agc/virtualagc-Luminary099/SPS_BACK-UP_RCS_CONTROL.agc) | 195 | p. 1510 | `HEADER` |
| `RATEDB1` | [SPS_BACK-UP_RCS_CONTROL.agc](../../../../reference/source/agc/virtualagc-Luminary099/SPS_BACK-UP_RCS_CONTROL.agc) | 196 | p. 1510 | `HEADER` |
