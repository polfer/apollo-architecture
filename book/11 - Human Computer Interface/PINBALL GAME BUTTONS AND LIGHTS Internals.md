---
title: PINBALL GAME BUTTONS AND LIGHTS Internals
aliases:
  - PINBALL Internals
  - CHARIN and DSPTAB
  - NVSUB and GOFLASH
tags:
  - apollo
  - agc
  - dsky
  - pinball
  - hci
type: technical-note
chapter: 11
section: 11 - Human Computer Interface
systems:
  - AGC
  - DSKY
  - Apollo-CM
  - Apollo-LM
status: verified
order: 4
prev: "[[Verbs Nouns Programs and Status Lamps]]"
next: "[[Astronaut DSKY Workflows and Human Factors]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-HCI-001
  - REF-HCI-002
---

# `PINBALL GAME BUTTONS AND LIGHTS` Internals

**Navigation:** [[Table of Contents]] | [[Chapter 11 - Human Computer Interface]] | Prev: [[Verbs Nouns Programs and Status Lamps]] | Next: [[Astronaut DSKY Workflows and Human Factors]]
**Related:** [[PINBALL DSKY Monitor]] | [[Hardware Interrupt Sources and RUPT Priority]] | [[Cooperative vs Preemptive Concurrency in AGC]]
**Sources & Docs:** [[REF-HCI-001]] | [[REF-HCI-002]] | [PINBALL_GAME_BUTTONS_AND_LIGHTS.agc](../../reference/source/agc/Luminary099/PINBALL_GAME_BUTTONS_AND_LIGHTS.agc) | [DISPLAY_INTERFACE_ROUTINES.agc](../../reference/source/agc/Luminary099/DISPLAY_INTERFACE_ROUTINES.agc)

---

## Tracing a Keystroke From Finger to Electroluminescent Digit

At `~3,800` lines (`pages 390–471` in `Luminary099`), `PINBALL_GAME_BUTTONS_AND_LIGHTS.agc` is one of the largest single modules in the Apollo flight software—nearly 10% of the fixed memory budget! Why did a numeric keypad take so much ROM? Because `PINBALL` had to simultaneously run an interactive **character parser**, a **scaled multi-precision binary/decimal converter**, an **internal programmatic UI API** (`NVSUB`/`GOFLASH`/`PRIOLARM`), a **1 Hz background monitor**, and an **asynchronous relay serializer** (`DSPTAB` -> `DSPOUT`) without blocking flight guidance ([[REF-HCI-001]]).

```mermaid
sequenceDiagram
    participant Crew as "Astronaut Keypress"
    participant RUPT as "KEYRUPT1 (4024 octal)"
    participant EXEC as "CHARIN Job (PRIO 30000)"
    participant TAB as "DSPTAB[0..11]"
    participant T4 as "T4RUPT / DSPOUT (20 ms)"
    participant DSKY as "OUT0 Relays -> EL Digits"

    Crew->>RUPT: Latch 5-bit keycode in CHAN15 (MNKEYIN)
    RUPT->>EXEC: NOVAC CHARIN with keycode in MPAC
    RUPT-->>Crew: RESUME (< 150 us)
    EXEC->>EXEC: Acquire DSPLOCK; decode key via jump table
    EXEC->>TAB: Write negated relay-pair word (DSPIN); NOUT++
    loop Every 20 ms while NOUT > 0
        T4->>TAB: Scan DSPCNT for negative DSPTAB entry
        T4->>DSKY: Flip sign positive, combine RELTAB, WRITE OUT0
    end
```

## Inside `CHARIN`: Input State Machine and `DECTOBIN`

When `KEYRUPT1` (`KEYRUPT_UPRUPT.agc`, lines 35–55) reads bits `1–5` of `MNKEYIN` (`CHAN15`) and spawns `CHARIN` via `NOVAC` at `CHRPRIO` (`30000₈`), `CHARIN` executes four steps (`PINBALL_GAME_BUTTONS_AND_LIGHTS.agc`, lines 463–650):

1. **Lock & `KEY REL` Guard:** `CAF ONE; XCH DSPLOCK` sets `DSPLOCK = 1` (preventing internal flight routines from overwriting the screen mid-keystroke). If `CADRSTOR != 0` (meaning an internal `ENDIDLE` / `GOFLASH` prompt was waiting for crew response) and the key is not `ERROR RESET`, `CHARIN` turns on **`KEY REL`** (`RELDSPON`) to remind the crew they are temporarily eclipsing a program prompt!
2. **32-Way Jump Table (`CHARIN2`):** Using `INDEX A; TC +1`, `CHARIN2` dispatches directly on the 5-bit keycode (`1–7`, `89TEST` for `8`/`9`, `0`, `VERB`, `ERROR`, `VBRELDSP` for `KEY REL`, `POSGN`, `NEGSGN`, `ENTERJMP`, `CLEAR`, `NOUN`). Invalid codes hit `CHARALRM`, lighting `OPR ERR`.
3. **Position Tracking (`DSPCOUNT` & `DECBRNCH`):** `DSPCOUNT` tracks which digit position (`25₈ = MD1`, `23₈–22₈ = VD1–VD2`, `21₈–20₈ = ND1–ND2`, `16₈–12₈ = R1D1–R1D5`, `11₈–05₈ = R2`, `04₈–00₈ = R3`) receives the next digit. `89TEST` inspects `DECBRNCH`: if `+0` (octal mode—no `+` or `-` key was pressed before typing into `R1..R3`), pressing `8` or `9` is rejected immediately with `OPR ERR`!
4. **On-the-Fly Octal vs. Decimal Conversion (`NUM` / `DECTOBIN`):**
   - In **octal mode**, `NUM` shifts `VERBREG`/`XREG`/`YREG`/`ZREG` left by 3 bits (`CYL` rotation!) and ORs/adds the new 3-bit digit.
   - In **decimal mode**, `DECTOBIN` multiplies the accumulated integer by `10` (`SHORTMP`) and adds the new digit; upon reaching the 5th digit (`ENDNUM` / `DECEND`), it multiplies the double-precision integer by `DECON` (`2DEC 1 E-5 B14` = $2^{14}/10^5$), converting a 5-digit decimal number (`±99999`) into a fractional double-precision binary value ready for scale-factor conversion (`SF`) when `ENTR` is pressed!

## `DSPTAB` & `DSPOUT`: Decoupling Slow Relays From Fast Software

Why didn't `CHARIN` write directly to `OUT0` (`CHAN10`)? Because mechanical latching relays take **`~15–20 ms`** to switch cleanly—an eternity compared to the `11.7 µs` CPU cycle! Writing two relay rows back-to-back in software would drop pulses or overload the relay driver.

Instead, `DSPIN` writes the updated 11-bit relay pair into **`DSPTAB[row]`** **negated** (sign bit = `1`) and increments **`NOUT`**. Every `20 ms`, `T4RUPT`'s `DSPOUT` routine (`T4RUPT_PROGRAM.agc`, lines 95–141) scans `DSPTAB` circularly via `DSPCNT` (`10 -> 0 -> 10`):
- Positive `DSPTAB` entries are already latched on the DSKY hardware and are skipped.
- On the **first negative `DSPTAB` entry** found, `DSPOUT` flips it back to positive (`AD ONE`), merges its row number from `RELTAB` (`bits 15–12`), executes **`EXTEND; WRITE OUT0`**, decrements `NOUT`, and stops for `20 ms` (`HANG20`)!
- Even updating every digit on all three registers (`11` rows) takes at most `11 × 20 ms = 220 ms`, consuming virtually zero CPU per `T4RUPT` while guaranteeing hardware-safe relay pulse spacing.

## Internal APIs: `NVSUB`, `GOFLASH`, `PRIOLARM`, and `ENDIDLE`

Flight software (`P20`, `P30`, `P63`, `GOTOPOOH`) rarely touched `DSPTAB` directly. Instead, `DISPLAY_INTERFACE_ROUTINES.agc` and `PINBALL` provided higher-level dialog primitives ([[REF-HCI-001]]):
- **`NVSUB`:** Requests a display or monitor update (`A = (Verb << 7) | Noun`). If `DSPLOCK` is held by the astronaut, `NVSUB` sleeps (`NVSBWAIT`) via `JOBSLEEP` until the crew presses `ENTR` or `KEY REL`.
- **`GOFLASH` / `GOFLASHR` / `GOPERF1..4`:** Flashes `VERB` and `NOUN` (`CHAN11` bit 6) and puts the calling job to sleep in `ENDIDLE` (`CADRSTOR`), waiting for one of **three crew responses** (returning to `call + 1` on **Terminate `V34`**, `call + 2` on **Proceed `V33`/`PRO`**, or `call + 3` on **Recycle/Enter `V32`**!).
- **`PRIOLARM`:** Priority alarm display (`ALARM_AND_ABORT.agc`, lines 117–126) that displays **`V05 N09`** (`FAILREG`) immediately to alert the crew without losing `CADRSTOR` return semantics.

---
**Navigation:** [[Table of Contents]] | [[Chapter 11 - Human Computer Interface]] | Prev: [[Verbs Nouns Programs and Status Lamps]] | Next: [[Astronaut DSKY Workflows and Human Factors]]
