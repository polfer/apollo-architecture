---
title: PINBALL DSKY Monitor
aliases:
  - PINBALL
  - PINBALL GAME BUTTONS AND LIGHTS
tags:
  - apollo
  - agc
  - dsky
  - hci
  - pinball
type: software-component
chapter: null
section: 33 - Software Components
systems:
  - AGC
  - DSKY
  - Apollo-CM
  - Apollo-LM
status: verified
---

# PINBALL DSKY Monitor

**Navigation:** [[Software Map of Content]] | [[DSKY Verbs Nouns and Programs Reference]] | [[Bibliography Index]]

## Purpose & Historical Origin

**`PINBALL GAME BUTTONS AND LIGHTS`** ([PINBALL_GAME_BUTTONS_AND_LIGHTS.agc](../../reference/source/agc/Luminary099/PINBALL_GAME_BUTTONS_AND_LIGHTS.agc), documented in `MIT/IL E-2129` by Alan Green and Robert Filene) is the AGC's interactive DSKY monitor, parser, display multiplexer, and internal program UI library ([[REF-DOC-002]], [[REF-AGC-002]]). As [[Ramon Alonso]] recounted, the Verb/Noun grammar began as a quick demonstration interface at MIT Instrumentation Lab before becoming Apollo's flight crew standard (`PINBALL` lines 59–92) ([[REF-AGC-002]]).

## Architecture & Interfaces

1. **External Input (`KEYRUPT1` & `UPRUPT`)**:
   - Every DSKY keypress fires `KEYRUPT1`, reading the 5-bit keycode from `Channel 15` (`MNKEYIN`), placing it in `MPAC`, and scheduling a `NOVAC` Executive job at priority `30000₈` (`CHARIN`) ([[REF-AGC-002]]). Ground telemetry uplinks enter via `UPRUPT` through the exact same `CHARIN` parser (`P27` / remote keystrokes).
2. **Verb/Noun/Program State Machine**:
   - **Regular Verbs (`01`–`37`)**: Handled directly in `PINBALL` (`VERBFAN`) using `PINBALL_NOUN_TABLES.agc` for octal, decimal, fractional, degree, or `HMS` scaling.
   - **Extended Verbs (`40`–`99`)**: Dispatched via `EXTENDED_VERBS.agc` (e.g., `V47` AGS init, `V57` permit LR updates, `V82` orbit display).
   - **Major Mode Switch (`V37`)**: `MMCHANG` jumps to `V37` in `FRESH_START_AND_RESTART.agc` to cleanly tear down prior `PHASE` groups and start the requested Program (`P00`–`P79`).
3. **Internal Program Calls (`NVSUB` / `ENDIDLE` / `DSPMM`)**:
   - Mission programs call `NVSUB` (or `PRIODSPR` for urgent alarms) to request crew confirmation (`V50N25` flashing display), pausing via `ENDIDLE` until `PRO` (`V33`), `ENTR` (data load), or `V34` (`TERMINATE`) arrives.
   - Only **one** `PINBALL` job may sleep in `ENDIDLE`/`NVSBWAIT` at a time; a second attempt triggers `POODOO` alarm `01206` (`PINBALL` lines 143–146).
4. **Display Output (`DSPTAB` -> `Channel 10`)**:
   - `PINBALL` writes encoded relay patterns into `DSPTAB` (`12` entries) and sets `NOUT`; `T4RUPT` (`DSPOUT`) asynchronously shifts `DSPTAB` entries out to `Channel 10` (`OUT0`) latching relays at a controlled cadence ([[REF-AGC-002]], [[REF-DOC-002]]).

## Key Connections

- **Hardware & Reference:** [[DSKY Hardware]], [[DSKY Verbs Nouns and Programs Reference]], [[AGC IO Channels Reference]]
- **People:** [[Ramon Alonso]], [[Apollo 11 Crew - Armstrong Aldrin Collins]]
