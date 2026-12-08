---
title: DSKY Hardware
aliases:
  - DSKY
  - Display and Keyboard
tags:
  - apollo
  - dsky
  - hardware
  - hci
  - agc
type: hardware
chapter: null
section: 32 - Hardware Components
systems:
  - DSKY
  - AGC
  - Apollo-CM
  - Apollo-LM
status: verified
---

# DSKY Hardware (Display and Keyboard)

**Navigation:** [[Hardware Map of Content]] | [[Software Map of Content]] | [[Bibliography Index]]

![[AGC-DSKY-F8-DFBW-EC96-43408-1.jpg|650]]

**Figure 32.10:** Physical Apollo Block II Display and Keyboard (`DSKY`) unit (`EC96-43408-1`). *Provenance:* NASA public-domain photograph, see [[REF-IMG-002]].

## Physical & Electrical Architecture

The **Display and Keyboard (`DSKY`)** was the crew's primary digital interface to the Block II AGC—two identical units in the [[Apollo Command and Service Module]] (`MDC` and `LEB`) and one in the [[Apollo Lunar Module]] ([[REF-DOC-002]], [[REF-DOC-008]]).

![[DSKY-Front-Panel-Annotated.svg|650]]

**Figure 32.11:** Annotated Block II DSKY front panel layout showing status lamps, `PROG`/`VERB`/`NOUN` 2-digit fields, three 5-digit signed `R1`/`R2`/`R3` registers, and 19-key matrix. *Provenance:* Original technical diagram grounded in `E-2129` and `PINBALL`, see [[REF-IMG-021]] and [[REF-DOC-002]].

## Display Fields, Relays, & I/O Channels

1. **Electroluminescent (`EL`) Numeric Segments (`Channel 10` / `OUT0`)**:
   - Powered by a `250 V`, `800 Hz` AC electroluminescent supply (`~135` numeric segments + 3 `+`/`-` signs).
   - Driven through **`Channel 10` (`OUT0`)** latching reed relays arranged in `14₈` (`12` decimal) rows: bits `15`–`12` select the relay row (`1`–`14₈`), bit `11` controls sign/blanking, and bits `10`–`1` encode two 5-bit digit patterns (`21₈`=`0`, `03₈`=`1`, ..., `35₈`=`9`, `00₈`=blank) ([[REF-DOC-002]], [[REF-AGC-002]], [[REF-AGC-003]]).
   - Updating the displays happens in `T4RUPT` (`DSPOUT`) from the `DSPTAB` buffer populated by [[PINBALL DSKY Monitor|PINBALL]].
2. **Status & Caution Lamps (`Channel 11` / `DSALMOUT` & Hardware Lines)**:
   - Left indicator matrix: `UPLINK ACTY`, `NO ATT`, `STBY`, `KEY REL`, `OPR ERR`, `TEMP`, `GIMBAL LOCK`, `PROG` (driven by `DSPTAB+11D` / `CH11` or hardware lines), `RESTART` (hardware `GOJAM` latch cleared by `CH11` bit `10` or pressing `RSET`), and `TRACKER` / `ALT` / `VEL`.
   - `COMP ACTY` (green light): Driven by `CH11` bit `2` whenever the [[Executive]] runs a non-idle job ([[REF-AGC-002]], [[REF-AGC-003]]).
3. **19-Key Matrix (`Channel 15` & `Channel 32`)**:
   - Keys `0`–`9`, `+`, `-`, `VERB`, `NOUN`, `CLR`, `ENTR`, `KEY REL`, `RSET` encode a 5-bit keycode onto **`Channel 15` (`MNKEYIN`)** and assert interrupt **`KEYRUPT1`** (`5`).
   - **`PRO` (`Proceed`)** is wired separately to **`Channel 32` bit `14`** (`020000₈`, inverted) so hardware can also detect a sustained `PRO` press to toggle AGC **`STANDBY`** (`STBY`) mode ([[REF-AGC-002]], [[REF-AGC-003]]).

## Key Connections

- **Software & Reference:** [[PINBALL DSKY Monitor]], [[DSKY Verbs Nouns and Programs Reference]], [[AGC IO Channels Reference]]
- **People & Comparison:** [[Ramon Alonso]], [[DEDA Hardware]]
