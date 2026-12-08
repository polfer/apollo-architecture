---
title: Chapter 11 - Human Computer Interface
aliases:
  - Apollo Human Computer Interface
  - DSKY Overview
tags:
  - apollo
  - agc
  - dsky
  - hci
  - pinball
type: chapter-index
chapter: 11
section: 11 - Human Computer Interface
systems:
  - AGC
  - DSKY
  - Apollo-CM
  - Apollo-LM
status: verified
order: 1
prev: "[[Overload Degradation and Checkpoint Recovery]]"
next: "[[DSKY Physical Construction and Electroluminescent Displays]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-HCI-001
  - REF-HCI-002
  - REF-IMG-002
  - REF-IMG-021
---

# Chapter 11: Human–Computer Interface and the DSKY

**Navigation:** [[Table of Contents]] | Prev: [[Overload Degradation and Checkpoint Recovery]] | Next: [[DSKY Physical Construction and Electroluminescent Displays]]
**Related:** [[DSKY Hardware]] | [[PINBALL DSKY Monitor]] | [[DSKY Verbs Nouns and Programs Reference]]
**Sources & Docs:** [[REF-HCI-001]] | [[REF-HCI-002]] | [[REF-IMG-002]] | [[REF-IMG-021]] | [PINBALL_GAME_BUTTONS_AND_LIGHTS.agc](../../reference/source/agc/Luminary099/PINBALL_GAME_BUTTONS_AND_LIGHTS.agc)

---

## Designing a Spacecraft Terminal Without a QWERTY Keyboard

In the early 1960s, most human-computer interaction meant punched cards, paper tape, or teletypewriters—none of which could fit inside an Apollo Command Module or Lunar Module cabin or survive vibration, vacuum, and gloved operation. Conversely, many Apollo astronauts—accustomed to dedicated aircraft dials, toggle switches, and warning horns—were skeptical of sharing a single multiplexed digital keypad for propulsion, star alignment, radar tracking, and orbital targeting ([[REF-HCI-001]]).

As MIT Instrumentation Laboratory engineer [[Ramon Alonso|Ramón Alonso]] later recalled in notes preserved in `PINBALL_GAME_BUTTONS_AND_LIGHTS.agc` (lines 59–92), the **Verb/Noun** grammar began as an improvised lab demonstration designed to make a prototype guidance computer look interactive to visitors—and endured into flight because its compact, two-digit command language mapped cleanly onto 15-bit hardware registers, latching relays, and a 19-key numeric pad ([[REF-HCI-001]], [[REF-HCI-002]]).

![[DSKY-Front-Panel-Annotated.svg|650]]
**Figure 11.1:** Annotated front-panel layout of the Block II Apollo Display and Keyboard (`DSKY`), showing the `COMP ACTY` lamp, `PROG`/`VERB`/`NOUN` two-digit fields, three signed 5-digit display registers (`R1`, `R2`, `R3`), caution/status warning annunciators, and 19-key matrix. *Provenance:* Freshly authored architectural diagram derived from `Luminary099` `PINBALL` and NASA drawings, see [[REF-IMG-021]].

## Reading Order in This Chapter

1. **[[DSKY Physical Construction and Electroluminescent Displays]]** — Electroluminescent (`EL`) green 7-segment panels, high-voltage AC drive, magnetic latching relays driven via `OUT0` (channel 10), status lamp relays via `DSALMOUT` (channel 11), and keyboard scanning (`MNKEYIN` channel 15 vs. `CHAN32` `PROCEED`).
2. **[[Verbs Nouns Programs and Status Lamps]]** — The `Verb`–`Noun`–`Program` command grammar, normal vs. extended verbs (`EXTENDED_VERBS.agc`), normal vs. mixed nouns (`PINBALL_NOUN_TABLES.agc`), and what each caution/status lamp (`COMP ACTY`, `KEY REL`, `OPR ERR`, `PROG`, `RESTART`, `TEMP`, `GIMBAL LOCK`, `NO ATT`, `STBY`, `UPLINK ACTY`, `TRACKER`, `ALT`, `VEL`) actually indicates.
3. **[[PINBALL GAME BUTTONS AND LIGHTS Internals]]** — Tracing a keystroke end-to-end from `KEYRUPT1` -> `CHARIN` -> `DSPTAB` -> `T4RUPT` (`DSPOUT`), decimal-to-binary scaling (`DECON`), `DSPLOCK` contention between crew and software (`NVSUB` / `GOFLASH`), and `KEY REL` recovery.
4. **[[Astronaut DSKY Workflows and Human Factors]]** — Complete keystroke walkthroughs (`V37E 63E`, `V16N68E`, `V06N43`, `V21N27E`, `V05N09E`, `PRO`), ergonomics in bulky pressurized gloves, ambiguity/error traps, and human-factors lessons from Apollo flight operations.

---
**Navigation:** [[Table of Contents]] | [[Chapter 10 - Fault Tolerance]] | Prev: [[Overload Degradation and Checkpoint Recovery]] | Next: [[DSKY Physical Construction and Electroluminescent Displays]]
