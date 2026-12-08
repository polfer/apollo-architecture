---
title: Clock Generation Timing and T1-T12 Phases
aliases:
  - AGC Clock and Timing
  - T1-T12 Phases
  - Memory Cycle Time
tags:
  - apollo
  - hardware
  - clock
  - timing
  - scaler
type: technical-note
chapter: 3
section: 03 - Computer Hardware
systems:
  - AGC
status: verified
order: 4
prev: "[[RTL Dual 3-Input NOR Flatpacks]]"
next: "[[CPU Central Registers ALU and Parity]]"
sources:
  - REF-HW-001
  - REF-HW-002
  - REF-HIST-002
---

# Clock Generation, Timing, and `T1`–`T12` Phases

**Navigation:** [[Table of Contents]] | [[Chapter 03 - Computer Hardware]] | Prev: [[RTL Dual 3-Input NOR Flatpacks]] | Next: [[CPU Central Registers ALU and Parity]]
**Related:** [[RTL Dual 3-Input NOR Flatpacks]] | [[CPU Central Registers ALU and Parity]] | [[Control Pulses and Micro-Sequences]]
**Sources & Docs:** [[REF-HW-001]] | [[REF-HW-002]] | [[REF-HIST-002]] | [agc_engine.h](../../reference/source/virtualagc/yaAGC/agc_engine.h) | [agc_engine.c](../../reference/source/virtualagc/yaAGC/agc_engine.c)

---

Modern out-of-order CPUs decouple instruction fetch, decode, execution, and memory access across deep variable-latency pipelines clocked at gigahertz rates. The Block II `AGC` sat at the opposite extreme of synchronous simplicity: **every instruction executed as an integer number of fixed-length Memory Cycle Times (`MCT`), and every `MCT` was driven by a rigid 12-phase timing ring (`T1`–`T12`) synced directly to the slow magnetic core memory cycle** ([[REF-HW-001]], [[REF-HW-002]]).

## From `2.048 MHz` Oscillator to `11.72 µs` Machine Cycle

At the base of the `AGC` timing tree sat a temperature-stabilized **`2.048 MHz` ($2^{21}\text{ Hz} = 2{,}048{,}000\text{ Hz}$)** quartz crystal oscillator ([[REF-HIST-002]], [[REF-HW-002]]):

1. Dividing by 2 yielded the fundamental **`1.024 MHz`** clock (`period` $\approx 976.5625\text{ ns} \approx 0.977\ \mu\text{s}$), split into non-overlapping two-phase timing pulses so flip-flop transfers never raced.
2. A **12-stage ring counter** (`TP1` through `TP12`, commonly written `T1` through `T12` or `T01`–`T12`) stepped once per `1.024 MHz` pulse, making **1 Memory Cycle Time (`MCT`)** equal to:

$$\text{MCT} = \frac{12}{1{,}024{,}000\text{ Hz}} = \frac{3}{256{,}000}\text{ s} \approx 11.71875\ \mu\text{s}$$

3. Conversely, the machine executed exactly:

$$f_{\text{MCT}} = \frac{1{,}024{,}000}{12} = 85{,}333.\overline{3}\text{ memory cycles per second}$$

Notice that `AGC_PER_SECOND` in `yaAGC` (`agc_engine.h` line 207) encodes this exact ratio: `((1024000 + 6) / 12)` (`85333`). Why `2.048 MHz`? Because **all powers of two divide cleanly into real-time decimal/binary telemetry rates**!

## The `SCALER` Timing Hierarchy

Dividing `1.024 MHz` down through a multi-stage binary ripple counter—the **Scaler**—produced every real-time mission clock and peripheral pulse rate in the spacecraft without needing separate crystals (`INPUT_OUTPUT_CHANNEL_BIT_DESCRIPTIONS.agc`, [[REF-HW-002]]):

| Division Stage | Frequency | Period | Primary Consumers |
| :--- | :--- | :--- | :--- |
| Crystal Master | `2,048,000 Hz` | `488.3 ns` | Clock generator / phase splitting |
| `/2` Main Logic | `1,024,000 Hz` | `976.6 ns` | `T1`–`T12` time-pulse ring |
| `/12` Machine Cycle (`MCT`) | `85,333.3 Hz` | `11.72 µs` | Core read/restore cycle & 1-MCT instructions (`TC`, `TCF`) |
| `/320` (`3200 pps`) | `3,200 Hz` | `312.5 µs` | `SCALER1` LSB (`CHAN 04`), gyro torquing pulses, `TIME6` phase |
| `/640` (`1600 pps`) | `1,600 Hz` | `625.0 µs` | `TIME6` (`DINC` countdown when enabled by `CH13` bit 15) |
| `/10240` (`100 Hz`) | `100 Hz` | `10.0 ms` | `TIME1` (`PINC` → overflows to `TIME2`), `TIME3` (`T3RUPT`), `TIME4` (`T4RUPT`), `TIME5` (`T5RUPT`, offset 5 ms) |
| `SCALER1` (`14` bits) + `SCALER2` (`14` bits) | `5.12 s` / `23.3 hr` | `312.5 µs` LSB | Read-only Channels `04` (`LOSCALAR`) & `03` (`HISCALAR`); survives `Standby` |

> [!TIP]
> Look at `agc_engine.c` lines 2010–2198 ([[REF-HW-002]]): `TIME1`, `TIME3`, `TIME4`, and `TIME5` all ticked at `100 Hz` (`10 ms`), but hardware staggered them in **phase** (`TIME1`/`TIME3` at phase `020₈`, `TIME5` 5 ms later at `000₈`, `TIME4` 7.5 ms out of phase at `010₈`) so their `11.7 µs` unprogrammed counter cycles and interrupt bursts wouldn't collide on the exact same millisecond!

## Why 12 Phases (`T1`–`T12`) Inside One Memory Cycle?

In modern SRAM, a read completes in one clock edge. In 1960s **coincident-current ferrite core memory (`ERASABLE`)**, reading a word is **destructive**: flipping magnetized ferrite cores to `0` induces a voltage pulse on sense wires, wiping the word out of core so it *must* be rewritten (restored) immediately afterward in the second half of the cycle!

The `T1`–`T12` ring counter choreographed both CPU register transfers and the analog physics of core read/write inside one `11.72 µs` `MCT` (`R-393` lineage / Block II timing, [[REF-HW-001]], [[REF-HW-002]]):

```mermaid
flowchart LR
    T1["T1-T2: Address Setup (Z/B -> S), Start Core Read"] --> T3["T3-T5: Core Read Strobe & Sense Amp Latch -> G Reg"]
    T3 --> T6["T6-T7: Decode Next / Operand ALU Ops (A, X, Y, U)"]
    T6 --> T8["T8-T10: Core Write / Restore (G -> Core, Parity Check)"]
    T8 --> T11["T11-T12: Write-Back Registers (W Bus), Advance Z, End MCT"]
```

Specifically across the 12 time pulses (`~0.98 µs` each):
- **`T1`–`T2`:** The 12-bit Memory Address Register (`S`) is loaded (e.g., from `Z` for instruction fetch or operand address bits), bank registers (`EB`/`FB`/`SUPERBNK`) select the physical plane/module, and core **Read** current pulses begin (~`2–3 µs` switching time).
- **`T3`–`T5`:** At ~`T4`/`T5`, the sense amplifiers strobe the weak millivolt core signal into the 16-bit Memory Buffer Register (`G`), while fixed core-rope words are likewise sensed into `G`. Meanwhile, the CPU can already execute register-to-register transfers on the Write Bus (`W`) that don't require `G` yet!
- **`T6`–`T7`:** `G` holds the valid fetched memory word (and hardware checks odd parity across all 16 bits!). For arithmetic or register ops, operand values move into the adder inputs (`X`, `Y`) and carry-propagate (`CI`) settles.
- **`T8`–`T10`:** Core **Write/Restore** phase for erasable RAM: either the original unmodified `G` is rewritten back into the ferrite cores (if a read instruction like `CA` or `AD`), or a newly modified word placed into `G` by the CPU (e.g., `TS`, `XCH`, `ADS`, `INCR`, `PINC`) is written into core.
- **`T11`–`T12`:** Final register write-backs (`WG`, `WA`, `WL`, `WZ`), instruction sequence stage advancement (`SQ` / stage flip-flops), interrupt sampling at `T12` between complete instructions, and preparation for the next `T1`.

Because CPU gate propagation (`~20 ns`) was **50 times faster** than core memory cycle time (`11.72 µs`), the `AGC` never needed an instruction pipeline or cache: the ALU sat idle for most of the core restore window, performing multiple micro-steps inside a single `11.72 µs` memory cycle (`1 MCT`)! Simple instructions (`TC`, `TCF`) completed in **`1 MCT` (`11.72 µs`)**; most memory-operand instructions (`CA`, `CS`, `AD`, `TS`, `XCH`, `MASK`, `CCS`) required **`2 MCT` (`23.44 µs`)** (1 MCT to fetch the instruction, 1 MCT to fetch/store the operand); and multi-word or iterative instructions (`DAS`, `DXCH`, `DCA`, `DCS`, `MP` = **`3 MCT` (`35.16 µs`)**; `DV` = **`6 MCT` (`70.31 µs`)**) chained additional memory cycles cleanly (`agc_engine.c` lines 495–518, [[REF-HW-002]]).

## Knowledge Graph Links

- **Related Notes:** [[CPU Central Registers ALU and Parity]] | [[Control Pulses and Micro-Sequences]] | [[Erasable Ferrite Core Memory]]
- **Hardware:** [[AGC Central Registers]] | [[Erasable Core Memory]]
