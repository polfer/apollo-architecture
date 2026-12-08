---
title: Astronaut DSKY Workflows and Human Factors
aliases:
  - DSKY Workflows
  - Astronaut DSKY Procedures
tags:
  - apollo
  - agc
  - dsky
  - human-factors
  - workflows
type: technical-note
chapter: 11
section: 11 - Human Computer Interface
systems:
  - AGC
  - DSKY
  - Apollo-CM
  - Apollo-LM
status: verified
order: 5
prev: "[[PINBALL GAME BUTTONS AND LIGHTS Internals]]"
next: "[[Chapter 12 - Navigation and Guidance]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-HCI-001
  - REF-HCI-002
  - REF-NASA-001
---

# Astronaut DSKY Workflows and Human Factors

**Navigation:** [[Table of Contents]] | [[Chapter 11 - Human Computer Interface]] | Prev: [[PINBALL GAME BUTTONS AND LIGHTS Internals]] | Next: [[Chapter 12 - Navigation and Guidance]]
**Related:** [[Verbs Nouns Programs and Status Lamps]] | [[PINBALL GAME BUTTONS AND LIGHTS Internals]] | [[Chapter 14 - Landing on the Moon]] | [[Human-in-the-Loop Observability and Verification Tradeoffs]]
**Sources & Docs:** [[REF-HCI-001]] | [[REF-HCI-002]] | [[REF-NASA-001]] | [PINBALL_GAME_BUTTONS_AND_LIGHTS.agc](../../reference/source/agc/Luminary099/PINBALL_GAME_BUTTONS_AND_LIGHTS.agc) | [FRESH_START_AND_RESTART.agc](../../reference/source/agc/Luminary099/FRESH_START_AND_RESTART.agc)

---

## Real Apollo 11 DSKY Keystroke Sequences

Reading `PINBALL` source code shows how compactly astronauts operated the PGNCS during time-critical flight phases. Five canonical workflows illustrate the dialogue between crew and flight software ([[REF-HCI-001]], [[REF-NASA-001]]):

### 1. Initiating Powered Descent (`V37 E 63 E`)
To transition from Lunar Orbit (`P00` or `P20`) into Powered Descent Braking (`P63`):
1. Crew presses **`VERB`** -> **`3`** -> **`7`** -> **`ENTR`** (`MMCHANG` in `PINBALL`).
2. DSKY clears `PROG` or awaits program number (`Noun` field reflects `V37` prompt).
3. Crew presses **`6`** -> **`3`** -> **`ENTR`**.
4. `V37` (`FRESH_START_AND_RESTART.agc`) verifies `NODOFLAG == 0`, sets `MODREG = 63`, runs `GOPROG2`, illuminates **`63`** in `PROG`, and launches `P63`, which displays **`V06 N61`** (`R1` = time-to-go in braking phase, `R2` = time to ignition, `R3` = crossrange distance; `PINBALL_NOUN_TABLES.agc` lines 303–305) and **`V99`** ("Please Enable Engine Ignition" -> crew presses **`PRO`**).

### 2. Monitoring Lunar Landing Guidance (`V16 N68 E`)
During `P63` and `P64`, the Lunar Module Pilot (Buzz Aldrin on Apollo 11) monitored descent telemetry using **`V16 N68`**:
- Keystrokes: **`VERB`** -> **`1`** -> **`6`** -> **`NOUN`** -> **`6`** -> **`8`** -> **`ENTR`**.
- `R1` displays **Slant Range to Landing Site** (`XXX.XX` nautical miles or `XXXXX` feet), `R2` displays **Time-to-Go in Braking Phase** (`MM:SS`), and `R3` displays **`DELTAH` (`LR altitude - computed altitude` in feet)** (`PINBALL_NOUN_TABLES.agc` lines 322–324; `THE_LUNAR_LANDING.agc` line 104)—updated automatically every `1.0` second (`MONITOR`) while Neil Armstrong looked out the forward window for the Landing Point Designator (`LPD`) angle. (Altitude rate and computed altitude were displayed on `N63` and `N64`.)

### 3. Inspecting and Clearing `1202` / `1201` Alarms (`V05 N09 E`, `RSET`, `KEY REL`)
When the `PROG` lamp lit during Apollo 11 Powered Descent:
1. Aldrin pressed **`VERB`** -> **`0`** -> **`5`** -> **`NOUN`** -> **`0`** -> **`9`** -> **`ENTR`**.
2. `PINBALL` locked `DSPLOCK`, displayed `1202` in `R1` (`FAILREG`), and lit **`KEY REL`** (`CADRSTOR != 0`, because `P63`/`P64`'s `N68`/`N64` monitor was waiting in the background!).
3. After reporting `1202` to Houston, Aldrin pressed **`RSET`** (`ERROR RESET`) to clear `FAILREG` and extinguish `PROG`, then pressed **`KEY REL`** so `PINBALL` called `PINBRNCH` and restored the landing guidance display!

### 4. Loading Data (`V21 N27 E` or `V25 N33 E`)
When Mission Control read up target parameters or diagnostic modes over voice:
- Crew enters **`V21 N27 E`** (`Load 1 Component` into `SMODE`).
- `PINBALL` blanks `R1` and flashes `V21 N27`.
- Crew keys **`+`** (sign is **mandatory** for decimal input; omitting `+`/`-` enters octal!) -> **`0`** -> **`0`** -> **`0`** -> **`0`** -> **`4`** -> **`ENTR`**.

### 5. Recovering From `OPR ERR` (`CLR` / `RSET`)
If a gloved finger struck `8` in an octal field or pressed `ENTR` prematurely, `CHARALRM` lit `OPR ERR` and froze numeric entry. Pressing **`RSET`** extinguished `OPR ERR` and `CLR` backed out the partial register entry without aborting any background flight program.

## Human-Factors Engineering Tradeoffs

Why did the DSKY work so remarkably well under Apollo's physical constraints—yet also induce well-documented crew errors?

- **What Worked:**
  - **Glove-friendly spacing and tactile snap:** The 19 keys sat on generous `1`-inch centers with mechanical snap-action switches that gave unambiguous tactile clicks through pressurized A7L gloves.
  - **Non-blocking priority separation:** Typing a `V05N09` diagnostic query never paused `SERVICER` or the `DAP`; `CHARIN` ran as a normal `NOVAC` job (`PRIO30`), and `KEY REL` cleanly returned screen ownership to the mission program (`CADRSTOR`).
  - **Uplink symmetry (`UPRUPT` -> `CHARIN`):** Ground flight controllers at Houston's RTCC could virtually "press DSKY buttons" remotely by uplinking 5-bit keycodes (`TRIPLE CHAR REDUNDANCY` in `UPRUPT`) straight into `CHARIN`, allowing Mission Control to load state vectors (`P27`) without crew transcription errors!
- **What Created Cognitive Friction:**
  - **Opaque numeric codes:** Memorizing dozens of two-digit Verbs (`V06`, `V16`, `V37`, `V68`, `V99`) and Nouns (`N20`, `N33`, `N43`, `N68`) required laminated Cue Cards and checklists Velcroed beside the DSKY. A famous Apollo 14 near-abort (caused by a loose solder ball in the Abort pushbutton, rescued by [[Don Eyles]]'s live DSKY patch!) and an Apollo 11/12/15 `V37`/`P00` accidental-entry risk highlighted how unforgiving two-digit octal/decimal codes could be without mnemonic labels (`P63`, `N68`) ([[REF-HCI-001]]).
  - **Decimal vs. Octal Sign Trap:** Forgetting `+` or `-` before a 5-digit entry silently interpreted the digits as **octal** rather than decimal (unless the Noun had bit 4 `DECIMAL ONLY` set in `PINBALL_NOUN_TABLES.agc`, which forced `OPR ERR` on missing sign!).

> [!TIP]
> **Modern Observability Lesson:**
> Even in 1969, `PINBALL` separated **interactive operator queries (`CHARIN` + `DSPLOCK` + `KEY REL`)** from **background safety-critical control loops (`SERVICER` + `DAP`)**. Operators could inspect live registers (`V05N09`, `V16N68`) in flight without halting the control loop—an early hardware-enforced equivalent of read-only runtime telemetry endpoints in modern embedded flight controllers.

---
**Navigation:** [[Table of Contents]] | [[Chapter 11 - Human Computer Interface]] | Prev: [[PINBALL GAME BUTTONS AND LIGHTS Internals]] | Next: [[Chapter 12 - Navigation and Guidance]]
