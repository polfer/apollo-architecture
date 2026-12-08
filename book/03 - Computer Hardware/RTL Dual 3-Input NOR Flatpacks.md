---
title: RTL Dual 3-Input NOR Flatpacks
aliases:
  - Dual 3-Input NOR Flatpacks
  - RTL NOR Logic
tags:
  - apollo
  - hardware
  - rtl
  - nor-gate
  - integrated-circuits
type: technical-note
chapter: 3
section: 03 - Computer Hardware
systems:
  - AGC
status: evidence-supported
order: 3
prev: "[[Physical Construction Trays and Wire-Wrap]]"
next: "[[Clock Generation Timing and T1-T12 Phases]]"
sources:
  - REF-HIST-002
  - REF-HW-001
  - REF-NASA-002
  - REF-IMG-012
---

# RTL Dual 3-Input NOR Flatpacks

**Navigation:** [[Table of Contents]] | [[Chapter 03 - Computer Hardware]] | Prev: [[Physical Construction Trays and Wire-Wrap]] | Next: [[Clock Generation Timing and T1-T12 Phases]]
**Related:** [[MIT Instrumentation Laboratory and Integrated Circuits]] | [[Physical Construction Trays and Wire-Wrap]] | [[Clock Generation Timing and T1-T12 Phases]]
**Sources & Docs:** [[REF-HIST-002]] | [[REF-HW-001]] | [[REF-NASA-002]] | [[REF-IMG-012]]

---

Every register flip-flop, bus multiplexer, parity tree, 16-bit adder bit-slice, and micro-sequence decoder inside the Block II Apollo Guidance Computer (`AGC`) was synthesized from a single monolithic integrated circuit (`IC`) building block: the **Fairchild Dual 3-Input Resistor-Transistor Logic (`RTL`) NOR gate**, packaged in a 10-lead flatpack (`4` power/ground/output pins + `6` input pins across two independent gates per die) ([[REF-HIST-002]], [[REF-NASA-002]]).

![[NASA-AGC-Block-II-NOR-Gate-Schematic.jpg|650]]
**Figure 3.3:** NASA/MIT schematic of a single Block II `AGC` 3-input RTL NOR gate showing input base resistors, three parallel common-emitter NPN transistors sharing a single collector pull-up resistor to `+4 V`, and ground reference. *Provenance:* NASA engineering schematic (`File:Agc_nor2a.jpg`), public domain, see [[REF-IMG-012]].

## Electrical Anatomy of the 3-Input RTL NOR Gate

As shown in Figure 3.3, each 3-input NOR gate contains only **four resistors and three NPN bipolar transistors** on a tiny planar silicon die ([[REF-IMG-012]], [[REF-HIST-002]]):
- Three inputs (`A`, `B`, `C`) each feed the base of one NPN transistor through an integrated base-current-limiting resistor ($R_B$).
- All three collectors tie together to a shared load resistor ($R_C$) connected to the `+4 V` logic supply rail (nominal `4.0 V`, sometimes cited ~`3.9–4.0 V` in power subsystem tolerances).
- All three emitters tie to `GND` (`0 V`).

Its Boolean behavior in positive-logic voltage convention (`HIGH` $\approx +2\text{ to }+4\text{ V}$ = logic `1`; `LOW` $= V_{CE(\text{sat})} \approx 0.1\text{–}0.3\text{ V}$ = logic `0`) follows directly from transistor physics:

$$Y = \overline{A + B + C}$$

- If **all three inputs are LOW (`0`)**, none of the NPN transistors conduct; no current drops across $R_C$, so output $Y$ is pulled **HIGH (`1`)** (loaded slightly by downstream base resistors).
- If **any one or more inputs are HIGH (`1`)**, base current saturates the corresponding NPN transistor(s), pulling output $Y$ down to saturation near `0 V` (**LOW (`0`)**).

> [!WARNING]
> **Epistemic Transparency (`evidence-supported` / `open-question`):** While the circuit topology in [[REF-IMG-012]] (`3` parallel NPN transistors + `4` diffused resistors sharing `+4 V` and `GND`) and nominal ~15–25 ns stage propagation delay / ~10–15 mW per gate dissipation are well documented across NASA/MIT histories ([[REF-HIST-002]], [[REF-NASA-002]]), exact Fairchild die mask dimensions, exact internal diffused resistor values ($R_B$, $R_C$) across Block II production revisions, and exact lot-screening electrical curves are **not present in our local `reference/` archive** (`open-question` for primary Fairchild/Raytheon procurement specs).

## Why RTL (and Not DTL or TTL) in 1963–1964?

When MIT locked in the Block II logic family, Diode-Transistor Logic (`DTL`—later used by TRW in the `AGS` `MARCO 4418`) and Transistor-Transistor Logic (`TTL`, popularized by the 7400 series in the late 1960s) were emerging. MIT stayed with **RTL** for four deliberate engineering reasons ([[REF-HIST-002]]):

1. **Process Maturity and Yield:** RTL required only simple diffused resistors and identical single-emitter NPN transistors on silicon, yielding far fewer manufacturing defects in 1963–1965 than multi-emitter TTL structures or dual-diffusion DTL diode arrays.
2. **Low Power Dissipation:** Operating at `+4 V` with modest collector currents kept each gate around **~10–15 mW** static power when conducting (zero or micro-watts when all inputs were low), allowing ~5,600 gates to dissipate well under ~40–50 W of total logic heat—essential for the LM's battery budget.
3. **Predictable Fan-In / Fan-Out Rules:** Because RTL is current-sourcing (`HIGH` output drives downstream $R_B$ resistors), voltage sag limits fan-out (typically max `3–5` standard gate loads per output without buffering, due to current hogging if transistors mismatched). MIT mitigated current hogging by specifying tight transistor $V_{BE}$ matching and enforcing strict automated CAD fan-out rules on wire-wrap netlists.
4. **Speed Sufficiency:** With a master clock of `2.048 MHz` (half-period ~`244 ns`) and `T1`–`T12` phase intervals of `976.6 ns` (`~1 µs`), a ~15–25 ns gate delay allowed **up to 10–15 levels of NOR logic** to settle comfortably within a single sub-microsecond pulse interval—without risking the RF noise and high power spikes of faster early TTL.

## Building Flip-Flops, Latches, and Adders from NOR Gates

Every stateful and arithmetic element in the Block II `AGC` reduced to patterns of dual 3-input NOR flatpacks:

```mermaid
flowchart LR
    subgraph Latch["Cross-Coupled SR Flip-Flop (2 NOR Gates = 1 Flatpack)"]
        S["Set (S)"] --> N1["NOR 1"]
        N1 --> QN["Q_bar"]
        QN --> N2["NOR 2"]
        R["Reset (R)"] --> N2
        N2 --> Q["Q"]
        Q --> N1
    end
```

- **1-Bit Register Cell:** A standard clocked D-style or pulse-triggered flip-flop bit required roughly **4 to 6 NOR gates** (2–3 flatpacks), meaning a 16-bit register like `A` or `B` consumed ~32–48 flatpacks for storage plus gating.
- **Bus Multiplexing (`Write Bus`):** Every register read gate (`RA`, `RL`, `RQ`, `RG`, etc.) fed onto a **16-bit shared active-low or wired-NOR/OR Write Bus (`W`)** controlled by timing and sequence pulses (`T1`–`T12`) so that only one source drove the bus during any given pulse window.
- **Full Adder Slice:** A single-bit full adder ($S = A \oplus B \oplus C_{\text{in}}$, $C_{\text{out}} = AB + C_{\text{in}}(A \oplus B)$) was synthesized in 3-input NOR trees, replicated across 16 bits with grouped carry-lookahead/ripple networks fast enough to settle inside one `~0.98 µs` timing slot ([[REF-HW-001]]).

![[AGC-Block-II-NOR-Flatpack-NASA.jpg|650]]
**Figure 3.4:** Close-up photograph of a Block II `AGC` dual 3-input RTL NOR flatpack integrated circuit showing the 10 external leads (5 per side) and ceramic-sealed die cavity. *Provenance:* NASA archival photograph, see [[REF-IMG-004]].

## Architectural Payoff

Standardizing on one tiny flatpack forced simplicity everywhere above it: the entire `AGC` processor core fit into **~2,800 packages** (`~5,600` gates)—roughly equivalent in gate count to a small modern CPLD or a fraction of a single 1970s 16-bit minicomputer—yet executed a full preemptive interrupt system, hardware multiply/divide, and real-time spacecraft guidance. Next, we examine the heartbeat that marched signals through those 5,600 gates: the `2.048 MHz` master clock and `T1`–`T12` timing phases.

## Knowledge Graph Links

- **Related Notes:** [[Physical Construction Trays and Wire-Wrap]] | [[Clock Generation Timing and T1-T12 Phases]] | [[MIT Instrumentation Laboratory and Integrated Circuits]]
- **Hardware:** [[Dual 3-Input NOR Flatpack]]
