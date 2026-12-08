---
title: Hardware Interrupt Sources and RUPT Priority
aliases:
  - RUPT Priority
  - Interrupt Lead-Ins
  - AGC Interrupts
tags:
  - apollo
  - agc
  - concurrency
  - interrupts
  - rupt
type: technical-note
chapter: 9
section: 09 - Concurrency and Interrupts
systems:
  - AGC
  - PGNCS
  - Apollo-CM
  - Apollo-LM
status: verified
order: 2
prev: "[[Chapter 09 - Concurrency and Interrupts]]"
next: "[[T1 through T6 Timers and Counter Increments]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-OS-001
  - REF-OS-003
---

# Hardware Interrupt Sources and RUPT Priority

**Navigation:** [[Table of Contents]] | [[Chapter 09 - Concurrency and Interrupts]] | Prev: [[Chapter 09 - Concurrency and Interrupts]] | Next: [[T1 through T6 Timers and Counter Increments]]
**Related:** [[IO Channels Interrupts Power and Reliability]] | [[AGC Central Registers]] | [[Critical Sections INHINT RELINT and RESUME]]
**Sources & Docs:** [[REF-OS-001]] | [[REF-OS-003]] | [INTERRUPT_LEAD_INS.agc](../../reference/source/agc/Luminary099/INTERRUPT_LEAD_INS.agc) | [Comanche055 INTERRUPT_LEAD_INS.agc](../../reference/source/agc/Comanche055/INTERRUPT_LEAD_INS.agc)

---

## The Fixed Interrupt Vector Table at `4000₈`

When an external peripheral or internal timer asserts an interrupt request on the Block II AGC, hardware does not consult a RAM-based interrupt descriptor table. Instead, the vector table is **hard-woven into Fixed-Fixed core rope memory** beginning at octal address **`4000₈`** (`SETLOC 4000` in `INTERRUPT_LEAD_INS.agc`, pp. 153–154) ([[REF-OS-001]]).

Each slot in the vector table is **exactly 4 words wide** (`4000₈`, `4004₈`, `4010₈`, ..., `4050₈`). When the CPU accepts an interrupt between normal instructions, hardware performs a `RUPT` sequence (`ZRUPT` saves `Z`, `BRUPT` holds the interrupted instruction word, and the hardware inhibits further interrupts before transferring control to `4000₈ + 4*n`):

| Octal Vector | Slot | Name in `Luminary099` | Trigger Source | Target Routine |
| :--- | :--- | :--- | :--- | :--- |
| `4000₈` | `GO` (`0`) | `GOPROG` | Hardware power-on, Night Watchman, parity/TC-trap/scalar-double restart | `GOPROG` (`FRESH_START_AND_RESTART.agc`) |
| `4004₈` | `RUPT1` | `T6RUPT` | `TIME6` counter overflow (`1600 Hz` RCS jet cutoff timer) | `DOT6RUPT` (`T6-RUPT_PROGRAMS.agc`) |
| `4010₈` | `RUPT2` | `T5RUPT` | `TIME5` counter overflow (`100 ms` Digital Autopilot frame) | `T5ADR` (`PAXIS`, `DAPIDLER`, etc.) |
| `4014₈` | `RUPT3` | `T3RUPT` | `TIME3` counter overflow (`Waitlist` centisecond queue) | `T3RUPT` (`WAITLIST.agc`) |
| `4020₈` | `RUPT4` | `T4RUPT` | `TIME4` counter overflow (`20 ms`/`120 ms` DSKY relays & 1-sec monitors) | `T4RUPT` (`T4RUPT_PROGRAM.agc`) |
| `4024₈` | `RUPT5` | `KEYRUPT1` | Main DSKY keyboard keypress (channel 15 `MNKEYIN`) | `KEYRUPT1` (`KEYRUPT_UPRUPT.agc`) |
| `4030₈` | `RUPT6` | `KEYRUPT2` | Navigation / optics / AOT mark (`NAVKEYIN` channel 16) | `MARKRUPT` (`AOTMARK.agc` / CM `SXTMARK.agc`) |
| `4034₈` | `RUPT7` | `UPRUPT` | S-Band ground uplink 15-bit word ready (`INLINK`) | `UPRUPT` (`KEYRUPT_UPRUPT.agc`) |
| `4040₈` | `RUPT8` | `DOWNRUPT` | Downlink telemetry end-pulse (`50 Hz` / every `20 ms`) | `DODOWNTM` (`DOWN_TELEMETRY_PROGRAM.agc`) |
| `4044₈` | `RUPT9` | `RADAR RUPT` | Rendezvous or Landing Radar data ready (`RNRAD`) | `RADAREAD` (`RADAR_LEADIN_ROUTINES.agc`) |
| `4050₈` | `RUPT10` | `RUPT10` | Lunar Landing `P64` Landing Point Designator / analog display update (`PITFALL`) | `PITFALL` (`LANDING_ANALOG_DISPLAYS.agc`) |

In [`Comanche055/INTERRUPT_LEAD_INS.agc`](../../reference/source/agc/Comanche055/INTERRUPT_LEAD_INS.agc) (lines 66–91), the Command Module shares the exact same 11-slot hardware layout (`4000₈`–`4050₈`) while tailoring the sensor vectors to CM hardware: `RUPT6` (`4030₈`) invokes CM sextant/optics marking (`MARKRUPT` in `SXTMARK.agc`), `4044₈` (`RADAR RUPT`) maps to **`TCF VHFREAD`** (Command Module VHF ranging), and `4050₈` (`HAND CONTROL RUPT`) is unused and maps directly to **`TCF RESUME +3 # NOT USED`** (whereas `Luminary099` uses `4044₈` for `RADAREAD` and `4050₈` for `PITFALL`).

## Hardware Priority Arbitration and Non-Nesting

When multiple `RUPT` flip-flops are latched simultaneously—say, `T3RUPT`, `T5RUPT`, and `DOWNRUPT` all arrive while an Executive routine holds `INHINT`—how does the AGC decide which vector executes first when `RELINT` re-enables interrupts?

The Block II priority encoder resolves ties strictly by **fixed hardware vector order** (`T6RUPT` highest among normal interrupts, down to `RUPT10` lowest; `GO`/`4000₈` is a hardware restart that overrides everything):

```text
GO (4000) > T6RUPT (4004) > T5RUPT (4010) > T3RUPT (4014) > T4RUPT (4020)
  > KEYRUPT1 (4024) > KEYRUPT2 (4030) > UPRUPT (4034) > DOWNRUPT (4040)
  > RADAR RUPT (4044) > RUPT10 (4050)
```

Notice the engineering logic behind that ordering:
- **`T6RUPT` (`4004₈`)** is #1 because Reaction Control System thruster firing pulses are measured in milliseconds (`1`–`250 ms` at `0.625 ms` resolution); delaying a jet cutoff degrades propellant efficiency and attitude accuracy.
- **`T5RUPT` (`4010₈`)** is #2 because the Digital Autopilot runs every `100 ms` (or `20–40 ms` in CM TVC) and computes those thruster commands.
- **`T3RUPT` (`4014₈`)** and **`T4RUPT` (`4020₈`)** govern Waitlist and DSKY/health monitors.
- **Human/Telemetry/Radar (`4024₈–4044₈`)** tolerate a few milliseconds of latency without physical instability.

Crucially, **AGC interrupts never nest**. The moment hardware enters a `RUPT` vector, it sets the interrupt-inhibit flip-flop (`INHINT`), and the shadow registers (`ARUPT`, `LRUPT`, `QRUPT`, `ZRUPT`, `BANKRUPT`, `BRUPT` at octal `0010₈–0017₈`) are **one level deep**. If software executed `RELINT` inside an interrupt handler before `RESUME`, a second interrupt would overwrite `ARUPT..BRUPT` and destroy the interrupted job's return state! Consequently, every AGC interrupt handler runs completely non-preemptively from its `4000₈+4n` lead-in through `RESUME`.

## Inside the 4-Word Lead-In Sequence

Because each vector slot is only 4 words long, `INTERRUPT_LEAD_INS.agc` uses an ultra-compact prologue (`lines 37–50`):

```agc
        DXCH    ARUPT       # Saves A and L into ARUPT (10) & LRUPT (11)
        CAF     T3RPTBB     # Loads handler's BBANK into A
        XCH     BBANK       # Switches BBANK, puts interrupted BBANK into A
        TCF     T3RUPT      # Jumps to handler (with old BBANK in A!)
```

Notice that `DXCH ARUPT` swaps **both** `A` and `L` into `ARUPT` and `LRUPT` in a single double-exchange instruction (`2 MCTs`)! Then the handler (`T3RUPT`, `T4RUPT`, `KEYRUPT1`, etc.) immediately saves `A` (the old `BBANK`, optionally `ROR SUPERBNK`ed) into `BANKRUPT` and exchanges `Q` into `QRUPT` (`EXTEND; QXCH QRUPT`). Four instructions in the vector table plus three instructions at the handler entry preserve the entire interrupted CPU state across 36 kilowords of banked ROM and 2 kilowords of banked RAM!

---
**Navigation:** [[Table of Contents]] | [[Chapter 09 - Concurrency and Interrupts]] | Prev: [[Chapter 09 - Concurrency and Interrupts]] | Next: [[T1 through T6 Timers and Counter Increments]]
