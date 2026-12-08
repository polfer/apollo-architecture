---
title: DSKY Physical Construction and Electroluminescent Displays
aliases:
  - DSKY Hardware Details
  - Electroluminescent Displays
  - OUT0 Relays
tags:
  - apollo
  - agc
  - dsky
  - hardware
  - relays
type: technical-note
chapter: 11
section: 11 - Human Computer Interface
systems:
  - AGC
  - DSKY
  - Apollo-CM
  - Apollo-LM
status: verified
order: 2
prev: "[[Chapter 11 - Human Computer Interface]]"
next: "[[Verbs Nouns Programs and Status Lamps]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-HCI-001
  - REF-NASA-002
  - REF-IMG-002
---

# DSKY Physical Construction and Electroluminescent Displays

**Navigation:** [[Table of Contents]] | [[Chapter 11 - Human Computer Interface]] | Prev: [[Chapter 11 - Human Computer Interface]] | Next: [[Verbs Nouns Programs and Status Lamps]]
**Related:** [[DSKY Hardware]] | [[AGC IO Channels Reference]] | [[T1 through T6 Timers and Counter Increments]]
**Sources & Docs:** [[REF-HCI-001]] | [[REF-NASA-002]] | [[REF-IMG-002]] | [PINBALL_GAME_BUTTONS_AND_LIGHTS.agc](../../reference/source/agc/Luminary099/PINBALL_GAME_BUTTONS_AND_LIGHTS.agc) | [T4RUPT_PROGRAM.agc](../../reference/source/agc/Luminary099/T4RUPT_PROGRAM.agc)

---

## Cabin Packaging: Two DSKYs in the CM, One in the LM

The Display and Keyboard (`DSKY`) was built as a ruggedized, hermetically sealed cockpit terminal (~8 × 8 × 6.5 inches, ~17.5 lb) electrically separate from the AGC tray chassis ([[REF-NASA-002]]). The Command Module carried **two** DSKYs wired in parallel to the CMC—one on the Main Display Console (`MDC`) and one in the Lower Equipment Bay (`LEB`) near the sextant/scanning telescope—while the Lunar Module carried **one** DSKY centered on Panel 4 between the Commander and Lunar Module Pilot so both crew members could read and operate it simultaneously.

![[AGC-DSKY-F8-DFBW-EC96-43408-1.jpg|650]]
**Figure 11.2:** Surviving Block II Apollo `DSKY` hardware unit photographed at NASA Dryden Flight Research Center (repurposed in the F-8 Digital Fly-By-Wire program). Note the green electroluminescent display panel at upper right, caution/status annunciators at upper left, and 19-pushbutton layout below. *Provenance:* NASA Dryden Flight Research Center public domain photograph `EC96-43408-1`, see [[REF-IMG-002]].

## Electroluminescent (`EL`) Digits and Magnetic Latching Relays

Unlike modern LEDs or LCDs, each DSKY digit in `PROG` (`MD1–MD2`), `VERB` (`VD1–VD2`), `NOUN` (`ND1–ND2`), and the three signed 5-digit data registers `R1`, `R2`, `R3` (`15` data digits + `6` `+`/`-` half-bars + `COMP ACTY` backlight = 21 seven-segment EL modules) used **phosphor-coated electroluminescent capacitors** excited by a `250 Vrms` `800 Hz` AC power rail ([[REF-NASA-002]]).

Driving 7 segments × 21 digits directly from AGC RTL flatpack logic would have required ~150 high-voltage transistors. Instead, MIT and Raytheon built a **compact latching-relay matrix** inside the DSKY:

- **Channel `10` (`OUT0`):** A single 15-bit output word drives **one row (`RELAYWORD`) per `T4RUPT` cycle (`20 ms`)**! As documented in `PINBALL_GAME_BUTTONS_AND_LIGHTS.agc` (lines 386–430), `OUT0` is formatted as `AAAAB CCCCC DDDDD`:
  - **Bits `15–12` (`AAAA`, `1..14₈`):** Selects which relay word (`0001` = row 0 `R3D4/R3D5`, ..., `1011` = row 10 `MD1/MD2`, `1100` = `RELTAB11` lamp relays).
  - **Bit `11` (`B`):** Controls the `+` or `-` sign bar associated with that row (`+R1` on row 6, `-R1` on row 5, `+R2` on row 4, `-R2` on row 3, `+R3` on row 1, `-R3` on row 0).
  - **Bits `10–6` (`CCCCC`) and `5–1` (`DDDDD`):** Two **5-bit compressed relay codes** that energize the miniature latching relays for a pair of digits (`0=10101₂`, `1=00011₂`, `2=11001₂`, `3=11011₂`, `4=01111₂`, `5=11110₂`, `6=11100₂`, `7=10011₂`, `8=11101₂`, `9=11111₂`, `BLANK=00000₂`).
- Why **latching** relays? Once a `10 ms`–`20 ms` pulse flips a reed/latching relay pair into its new state, it stays locked magnetically without consuming coil current—which is also why the DSKY held its last displayed numbers even during brief CPU pauses or restarts!

## Status Lamps (`DSALMOUT`) and the 19-Key Matrix (`MNKEYIN` vs. `CHAN32`)

While `OUT0` drives the numeric digits and row-11 annunciator relays (`TEMP`, `GIMBAL LOCK`, `PROG`, `RESTART`, `TRACKER`, `ALT`, `VEL`), **`CHAN11` (`DSALMOUT`)** drives the high-priority lamps directly via discrete relay drivers (`INPUT_OUTPUT_CHANNEL_BIT_DESCRIPTIONS.agc`, lines 53–62):
- Bit 1: `ISS WARNING`
- Bit 2: `COMP ACTY` (toggled directly by `DUMMYJOB` and `ADVAN`!)
- Bit 3: `UPLINK ACTY` (lit by `UPRUPT`)
- Bit 4: `TEMP` caution
- Bit 5: `KEY REL`
- Bit 6: `VERB/NOUN` flash (`T4RUPT` toggles hardware/DSPTAB flash)
- Bit 7: `OPR ERR`

On the input side, pressing any of **18** keys (`0–9`, `VERB`, `NOUN`, `+`, `-`, `CLR`, `ENTR`, `KEY REL`, `RSET`) encodes a **5-bit keycode** into `CHAN15` (`MNKEYIN`) and triggers **`KEYRUPT1`** (`4024₈`). The **19th key—`PRO` (`PROCEED`)—has no keycode in `MNKEYIN`** (`PINBALL` line 384)! Instead, `PRO` is wired to **Channel `32` bit 14** (inverted) and polled every **`120 ms`** inside `T4RUPT_PROGRAM.agc` (`PROCEEDE`, lines 152–170), so holding `PRO` for 5 seconds or using it during `P00` standby transitions remains reliable even independently of the 5-bit diode matrix.

---
**Navigation:** [[Table of Contents]] | [[Chapter 11 - Human Computer Interface]] | Prev: [[Chapter 11 - Human Computer Interface]] | Next: [[Verbs Nouns Programs and Status Lamps]]
