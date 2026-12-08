---
title: Chapter 15 - The Apollo 11 Computer Alarms
aliases:
  - Chapter 15
  - Apollo 11 1201 and 1202 Alarms
tags:
  - apollo
  - apollo-11
  - alarm-1201
  - alarm-1202
  - executive
  - bailout
type: chapter-index
chapter: 15
section: 15 - The Apollo 11 Computer Alarms
systems:
  - AGC
  - PGNCS
  - DSKY
  - Apollo-LM
  - Ground
status: verified
order: 1
prev: "[[Touchdown Engine Shutdown and Transcript Correlation]]"
next: "[[Rendezvous Radar CDU 800 Hz Cycle Stealing]]"
sources:
  - REF-AGC-002
  - REF-NASA-001
  - REF-NASA-002
  - REF-A11-001
  - REF-A11-003
---

# Chapter 15 — The Apollo 11 Computer Alarms

---
**Navigation:** [[Table of Contents]] | [[Chapter 15 - The Apollo 11 Computer Alarms]] | Prev: [[Touchdown Engine Shutdown and Transcript Correlation]] | Next: [[Rendezvous Radar CDU 800 Hz Cycle Stealing]]
**Related:** [[Apollo 11 1201 and 1202 Alarms]] | [[Executive]] | [[BAILOUT and Alarm Codes]] | [[Jack Garman]] | [[Steve Bales]]
**Sources & Docs:** [[REF-AGC-002]] | [[REF-NASA-001]] | [[REF-A11-003]] | [EXECUTIVE.agc](../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) | [ALARM_AND_ABORT.agc](../../reference/source/agc/virtualagc-Luminary099/ALARM_AND_ABORT.agc)

---

Five minutes and seventeen seconds into Apollo 11's powered lunar descent (`102:38:22` GET), as *Eagle* descended past 33,500 feet under `P63` braking guidance, the `PROG` lamp on the Lunar Module's DSKY lit up and `V05N09` flashed `01202` in Register 1. Over the next five minutes, four more `1202` and `1201` program alarms punctuated the descent. In popular retellings, the Apollo 11 alarms are often reduced to a vague miracle of "priority scheduling" or an astronaut turning off a failing computer. In reality, the incident was a textbook deterministic interaction between electrical hardware timing, fixed-size kernel resource pools, and checkpointed software restarts—and every step of it can be traced line by line through `Luminary099` and the *Apollo 11 Mission Report* (`MSC-00171`) [[REF-NASA-001]], [[REF-A11-003]].

![[Apollo-11-1202-Alarm-Cycle-Stealing-Timeline.svg|650]]

**Figure 15.1:** End-to-end causal chain of the Apollo 11 `1202` and `1201` program alarms: an out-of-phase 800 Hz Rendezvous Radar (`RR`) reference signal drove spurious `CDU` counter-increment cycle stealing (`~13–15%` CPU loss), delaying `SERVICER` (`P63`/`P64`) enough that overlapping jobs exhausted the Executive's 7 dynamic Core Sets (`01202`) or 5 VAC areas (`01201`), triggering `BAILOUT1` software restarts that preserved `PHASE`-protected guidance while shedding lower-priority display work. *Provenance:* Original architectural timeline derived from `Luminary099` (`EXECUTIVE.agc`, `ALARM_AND_ABORT.agc`, `RESTARTS_ROUTINE.agc`) and `MSC-00171`, see [[REF-IMG-021]].

## Separating Verified Engineering Fact from Popular Myth

> [!WARNING]
> **Epistemic Audit of Common 1202/1201 Myths:**
> 1. *Myth: "Buzz Aldrin left the Rendezvous Radar on by mistake against checklist rules."* **Fact (`verified`):** Leaving the Rendezvous Radar (`RR`) energized and its mode switch in `SLEW` during descent was an **intentional crew-checklist configuration** so the radar would stay warmed up and ready for an immediate abort rendezvous [[REF-NASA-001]], [[REF-A11-003]]. The fault was an undocumented hardware phase-reference mismatch between the LM's two 800 Hz power supplies.
> 2. *Myth: "1202 meant the computer crashed and rebooted from scratch, or Armstrong shut the computer off to fly manually."* **Fact (`verified`):** A `BAILOUT` software restart (`WHIMPER` -> `ENEMA` -> `GOPROG2`) did **not** erase erasable memory or abort guidance; it re-initialized the Executive and Waitlist while immediately restarting `PHASE`-protected `SERVICER` and `P63`/`P64` guidance within milliseconds. Furthermore, Armstrong landed in `P66` (computer-controlled vertical rate) rather than switching off the LGC.
> 3. *Myth: "1201 is Core Set exhaustion and 1202 is VAC exhaustion."* **Fact (`verified`):** Primary source [EXECUTIVE.agc](../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) proves the reverse: **`01201` is `NO VAC AREAS`** (line 152, exhausting the 5 interpretive Vector Accumulator areas) and **`01202` is `NO CORE SETS AVAILABLE`** (line 213, exhausting the 7 dynamic job Core Sets).

## Chapter Roadmap

1. **[[Rendezvous Radar CDU 800 Hz Cycle Stealing]]**: Explains the LM 800 Hz power-supply phase ambiguity (`SLEW` mode), how `PINC`/`MINC` counter-increment memory cycles stole ~13–15% of AGC CPU time without firing interrupts, and why `Luminary099`'s 2-second `SERVICER` cycle ran dangerously close to saturation.
2. **[[Alarm 1201 VAC vs Alarm 1202 Core Set Exhaustion]]**: Traces `FINDVAC2` (`OCT 1201`, `VAC1USE`–`VAC5USE`) and `NOVAC2` (`OCT 1202`, `NO.CORES = 7`) in `EXECUTIVE.agc`, showing the exact jobs competing in memory during `P63` and `P64`.
3. **[[BAILOUT Restart Preserved and Dropped Work]]**: Follows `BAILOUT1` -> `WHIMPER` -> `ENEMA` -> `RESTARTS` in `ALARM_AND_ABORT.agc`, `FRESH_START_AND_RESTART.agc`, and `RESTARTS_ROUTINE.agc` to catalog what `PHASE`-protected work survived and what lower-priority work was shed.
4. **[[Ground Call Bales Garman and Modern Backpressure]]**: Examines the MOCR/SPAN decision loop (`Steve Bales`, `Jack Garman`, `Gene Kranz`) and draws rigorous comparisons—and limits—between Apollo's static pool exhaustion + restart recovery and modern load shedding, backpressure, and bounded queues.

---
**Navigation:** [[Table of Contents]] | [[Chapter 15 - The Apollo 11 Computer Alarms]] | Prev: [[Touchdown Engine Shutdown and Transcript Correlation]] | Next: [[Rendezvous Radar CDU 800 Hz Cycle Stealing]]
**Related:** [[Chapter 14 - Landing on the Moon]] | [[Software BAILOUT and Alarm Codes]] | [[Restart Groups and PHASE Tables]]
**Sources & Docs:** [[REF-AGC-002]] | [[REF-NASA-001]] | [[REF-A11-003]] | [EXECUTIVE.agc](../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc)
