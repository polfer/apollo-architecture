---
title: Ground Call Bales Garman and Modern Backpressure
aliases:
  - Bales and Garman Call
  - Modern Backpressure and Overload Limits
tags:
  - apollo
  - apollo-11
  - alarm-1202
  - mocr
  - steve-bales
  - jack-garman
  - backpressure
type: technical-note
chapter: 15
section: 15 - The Apollo 11 Computer Alarms
systems:
  - AGC
  - PGNCS
  - Ground
  - Apollo-LM
status: verified
order: 5
prev: "[[BAILOUT Restart Preserved and Dropped Work]]"
next: "[[Chapter 16 - Ascent and Rendezvous]]"
sources:
  - REF-NASA-001
  - REF-NASA-002
  - REF-A11-001
  - REF-A11-003
---

# Ground Call Bales Garman and Modern Backpressure

---
**Navigation:** [[Table of Contents]] | [[Chapter 15 - The Apollo 11 Computer Alarms]] | Prev: [[BAILOUT Restart Preserved and Dropped Work]] | Next: [[Chapter 16 - Ascent and Rendezvous]]
**Related:** [[Steve Bales]] | [[Jack Garman]] | [[Bill Tindall]] | [[Overload Degradation and Checkpoint Recovery]]
**Sources & Docs:** [[REF-NASA-001]] | [[REF-NASA-002]] | [[REF-A11-001]] | [[REF-A11-003]] | [NASA-CR-182505_Computers_in_Spaceflight.pdf](../../reference/documents/NASA-CR-182505_Computers_in_Spaceflight.pdf)

---

A self-recovering computer is useless if the human flight team believes a `PROG` alarm means an imminent guidance collapse and calls an abort. The reason Apollo 11 continued past five `1202` and `1201` alarms was a pre-trained human decision loop linking the MOCR Guidance Officer (`GUIDO`), the backroom software specialist (`SPAN`), and the Flight Director.

![[Bill-Tindall-Gene-Kranz-MOCR-Apollo11-NASA.png|650]]

**Figure 15.2:** Howard W. ("Bill") Tindall Jr. (left), Chief of Apollo Data Priority Coordination, and White Flight Director Gene Kranz in the Mission Operations Control Room (MOCR) during Apollo 11. *Provenance:* NASA Manned Spacecraft Center photograph, see [[REF-IMG-020]].

## The Pre-Flight Simulation and the MOCR `GO` Call

Two weeks before Apollo 11 launched, during an integrated descent simulation on July 5, 1969, Sim Supervisor Dick Koos injected a `1202` program alarm. Guidance Officer [[Steve Bales]] called an abort—and in the post-simulation debriefing realized he had called an unnecessary abort on a recoverable Executive overflow [[REF-NASA-002]], [[REF-A11-003]]. In response, Bales and backroom computer specialist [[Jack Garman]] (who had worked closely with MIT I-Lab's software team) compiled a systematic reference table of every LGC program alarm code, separating **non-recoverable `POODOO`/hardware failures** (abort immediately) from **Executive/Waitlist overload restarts** (`1201`, `1202`, `1203`)—which were **`GO` as long as they remained intermittent** and did not lock the computer into continuous restarts without guidance updates.

When Armstrong called *"Program Alarm... It's a 1202"* at `102:38:22` GET:
- Inside the MOCR, Bales scanned telemetry confirming the LGC was still updating velocity, attitude, and throttle (`SERVICER` was completing passes), while Garman in the backroom checked his handwritten alarm list and confirmed over the loop: *"It's Executive overflow. If it doesn't occur again, we're GO"* [[REF-A11-001]], [[REF-NASA-002]].
- Bales called **"GO!"** to Flight Director Gene Kranz, who passed it through CAPCOM Charlie Duke to *Eagle* within seconds of Armstrong's tense *"Give us a reading on the 1202 Program Alarm."*
- When four more alarms struck (`1202` at `102:39:02` and `1201`/`1202` bursts during `P64`), Garman and Bales watched the intervals between alarms and spacecraft attitude stability; because guidance kept converging and the `AGS` backup state remained clean, the flight team held `GO` all the way to Tranquility Base.

![[Apollo-11-MOCR-EVA-S69-39593.jpg|650]]

**Figure 15.3:** Mission Operations Control Room (MOCR) consoles at NASA Manned Spacecraft Center during Apollo 11 lunar operations, linked to the Real-Time Computer Complex (`RTCC`) telemetry displays that allowed Steve Bales and Jack Garman to verify LGC health during the `1202`/`1201` alarms. *Provenance:* NASA photograph `S69-39593`, see [[REF-IMG-019]].

## Modern Systems Comparison: Load Shedding, Backpressure, and Limits of the Analogy

To a modern distributed-systems or embedded-RTOS engineer, Apollo 11's `1201`/`1202` recovery looks strikingly familiar—and strikingly alien:

| Concept | Apollo 11 `Luminary099` Mechanism | Modern Real-Time / Distributed Equivalent | Where the Comparison Breaks Down |
| :--- | :--- | :--- | :--- |
| **Bounded Resource Pools** | Static `7` Core Sets (`1202`) & `5` VAC areas (`1201`) | Fixed-size worker pools / bounded MPMC queues | Modern systems usually return `EAGAIN` / drop *only* the rejected request; `BAILOUT` wiped **all** queued jobs |
| **Load Shedding** | `ENEMA` discards uncheckpointed display, radar, & downlink jobs | Adaptive admission control / shedding non-critical RPCs | `Luminary099` had no per-job admission control—it shed load by throwing a global software reset |
| **Checkpointed Recovery** | `GOPROG3` restarts `PHASE`-protected `SERVICER` & `LUNLAND` | Checkpoint-restart / Erlang supervisor trees | AGC `PHASE` tables were hand-coded per instruction boundary (`TC PHASCHNG`), not generic actor supervision |
| **Hardware Contention** | `CDU` `PINC`/`MINC` DMA cycle stealing without software visibility | Unthrottled NIC/DMA/PCIe interrupts starving CPU cores | Modern kernels use NAPI polling, IRQ coalescing, or IOMMU/QoS rate limits; AGC hardware had zero counter-rate throttle |

> [!TIP]
> **The Enduring Architectural Lesson:** `Luminary099` survived not because its Executive prevented overload—indeed, the Executive had **no backpressure** against `RR` `CDU` pulses or `NOVAC`/`FINDVAC` callers—but because MIT Instrumentation Laboratory assumed overload *could* happen and designed **idempotent, `PHASE`-checkpointed flight loops** paired with a **fast, deterministic software restart (`BAILOUT` -> `ENEMA`)** that recovered in tens of milliseconds without disturbing spacecraft attitude or inertial state.

---
**Navigation:** [[Table of Contents]] | [[Chapter 15 - The Apollo 11 Computer Alarms]] | Prev: [[BAILOUT Restart Preserved and Dropped Work]] | Next: [[Chapter 16 - Ascent and Rendezvous]]
**Related:** [[Chapter 20 - Lessons for Modern Engineers]] | [[Fault Containment Graceful Degradation and Redundancy]] | [[Ground Computing RTCC and MSFN Integration]]
**Sources & Docs:** [[REF-NASA-001]] | [[REF-NASA-002]] | [[REF-A11-001]] | [[REF-A11-003]] | [NASA-CR-182505_Computers_in_Spaceflight.pdf](../../reference/documents/NASA-CR-182505_Computers_in_Spaceflight.pdf)
