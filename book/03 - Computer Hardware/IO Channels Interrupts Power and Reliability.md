---
title: IO Channels Interrupts Power and Reliability
aliases:
  - IO Channels and Interrupts
  - AGC Hardware Reliability and Watchdogs
tags:
  - apollo
  - hardware
  - io-channels
  - interrupts
  - reliability
  - power
type: technical-note
chapter: 3
section: 03 - Computer Hardware
systems:
  - AGC
  - DSKY
  - IMU
  - PGNCS
status: verified
order: 7
prev: "[[Control Pulses and Micro-Sequences]]"
next: "[[Chapter 04 - Memory Architecture]]"
sources:
  - REF-HW-002
  - REF-HIST-002
  - REF-MEM-001
  - REF-NASA-001
---

# I/O Channels, Interrupts, Power, and Reliability

**Navigation:** [[Table of Contents]] | [[Chapter 03 - Computer Hardware]] | Prev: [[Control Pulses and Micro-Sequences]] | Next: [[Chapter 04 - Memory Architecture]]
**Related:** [[PGNCS Sensors and Engine Interfaces]] | [[Control Pulses and Micro-Sequences]] | [[Chapter 04 - Memory Architecture]] | [[Chapter 10 - Fault Tolerance]]
**Sources & Docs:** [[REF-HW-002]] | [[REF-HIST-002]] | [[REF-MEM-001]] | [[REF-NASA-001]] | [INPUT_OUTPUT_CHANNEL_BIT_DESCRIPTIONS.agc](../../reference/source/agc/Luminary099/INPUT_OUTPUT_CHANNEL_BIT_DESCRIPTIONS.agc) | [agc_engine.c](../../reference/source/virtualagc/yaAGC/agc_engine.c)

---

Completing our tour of the Block II `AGC` hardware requires looking at its periphery: how it communicated across `9`-bit I/O channels, prioritized `10` hardware interrupts (`RUPTs`), managed `55 W` of spacecraft power, and trapped hardware or software runaway conditions with dedicated silicon watchdogs before a fault could cascade into mission loss.

## The 9-Bit I/O Channel Bus

Block I had mapped I/O ports into low memory addresses (`0`–`077`), crowding erasable memory and complicating banking. Block II created a separate **9-bit I/O address space** (`000`–`777` octal) accessed exclusively by extended instructions (`READ`, `WRITE`, `RAND`, `WAND`, `ROR`, `WOR`, `RXOR`) ([[REF-HW-002]], [[REF-MEM-001]]):

| Channel (Octal) | Symbol | Direction | Primary Function (`Luminary099` / Block II Hardware) |
| :--- | :--- | :--- | :--- |
| `001` (`L`) / `002` (`Q`) | `LCHAN` / `QCHAN` | R/W | Aliased directly to CPU registers `L` and `Q` |
| `003` / `004` | `HISCALAR` / `LOSCALAR` | Read | 28 upper bits of the `33`-stage binary `SCALER` clock (`312.5 µs` LSB in `CHAN04`) |
| `005` / `006` | `PYJETS` / `ROLLJETS` | R/W | Pitch/Yaw (`CH5`) and Roll (`CH6`) RCS thruster drive bits (bits `1–8`) |
| `007` | `SUPERBNK` | R/W | Fixed memory Superbank selector (`bits 5–7`); **not reset by hardware `GOJAM` restart!** |
| `010` | `OUT0` | Write | `DSKY` 4-bit row address (`bits 15–12`) + 11-bit relay pattern (`bits 11–1`) |
| `011` | `DSALMOUT` | R/W | `DSKY` warning/status lamps (`ISS WARN`, `COMP ACTY`, `KEY REL`, `VN FLASH`, `OPR ERR`) + `ENGINE ON/OFF` |
| `012` | `CHAN12` | R/W | `IMU`/`RR` `CDU` zero/enable, `DPS` gimbal trims, `LR` position, `RR` auto-track |
| `013` | `CHAN13` | R/W | Radar `A/B/C` mux & activity, `RHC` enable, `STBY` enable, Trap resets, `T6RUPT` enable |
| `014` | `CHAN14` | R/W | Gyro torquing (`3200 pps`), `DPS` throttle drive, `CDU` coarse-align drive |
| `015` / `016` | `MNKEYIN` / `NAVKEYIN` | Read | Main `DSKY` keycode (`CH15` bits `5–1`); `AOT` marks / Descent `ROD ±` (`CH16` bits `3–7`) |
| `030`–`033` | `CHAN30`–`CHAN33` | Read (Inv.) | **Active-low** (`0` = signal active) discrete spacecraft inputs (`ABORT`, `IMU FAIL`, `RHC`/`THC`, `PRO` key, `AGC WARN`, `UPLINK TOO FAST`) |
| `034` / `035` | `DNTM1` / `DNTM2` | Write | `40`-bit downlink telemetry double-word (arms `20 ms` `DOWNRUPT`) |
| `077` | `CHAN77` | Read / Reset | Hardware Alarm Monitor latches (`Parity Fail`, `TC Trap`, `Rupt Lock`, `Night Watchman`) |

## Hardware Interrupts (`RUPT` 1–10)

The Block II `AGC` supported **10 prioritized hardware interrupt lines** (`RUPT` 1–10), vectored directly into fixed memory at 4-word spacing (`04004₈` through `04050₈`, with vector `04000₈` reserved for `GOJAM` hardware restart) (`INTERRUPT_LEAD_INS.agc`, `agc_engine.c` line 2510, [[REF-HW-002]]):

| Priority | Vector (Octal) | Interrupt Name | Hardware Trigger Source |
| :---: | :---: | :--- | :--- |
| **0 (Reset)** | `04000` | **`GOJAM`** | Power-on, Standby exit, or Hardware Watchdog Alarm (`Parity`, `TC Trap`, `Rupt Lock`, `Night Watchman`) |
| **1 (Highest)** | `04004` | **`T6RUPT`** | `TIME6` (`0031₈`) reaches zero (`ZOUT` from `DINC`) — sub-ms RCS jet cutoff |
| **2** | `04010` | **`T5RUPT`** | `TIME5` (`0030₈`) overflows (`100 Hz` timer, 5 ms out of phase) — Digital Autopilot (`DAP`) |
| **3** | `04014` | **`T3RUPT`** | `TIME3` (`0026₈`) overflows — `10 ms` `Waitlist` master scheduler tick |
| **4** | `04020` | **`T4RUPT`** | `TIME4` (`0027₈`) overflows — `20 ms`/`120 ms` `DSKY` display & hardware monitor |
| **5** | `04024` | **`KEYRUPT1`** | Main `DSKY` keystroke latched in Channel `015` |
| **6** | `04030` | **`KEYRUPT2` / `MARK`** | Second `DSKY` (`CM`) or `NAVKEYIN` `AOT` mark / `ROD` (`LM`) in Channel `016` |
| **7** | `04034` | **`UPRUPT`** | Ground uplink telemetry word shifted into `INLINK` (`0045₈`) |
| **8** | `04040` | **`DOWNRUPT`** | `20 ms` downlink transmission complete (`CHAN 034/035` ready for next pair) |
| **9** | `04044` | **`RADARUPT`** | Radar measurement cycle complete in `RNRAD` (`0046₈`) |
| **10 (Lowest)** | `04050` | **`HANDRUPT`** | LM hand-controller / crew thruster-switch trap in `CHAN 031`/`032` |

Crucially, `AGC` interrupts were **non-nested**: entering any ISR set the hardware `InIsr` flip-flop, masking all further interrupts until the ISR executed `RESUME` (`INDEX 017`), which fetched the saved next-instruction from `BRUPT`, restored `Z = ZRUPT - 1`, and cleared `InIsr` ([[REF-HW-002]]). Moreover, hardware deferred interrupts whenever `ExtraCode == 1` (`EXTEND`), `Accumulator` held overflow (`A16 != A15`), a multi-cycle instruction was pending, or the current instruction was `INHINT`, `RELINT`, or `EXTEND`—whereas after an `INDEX` instruction, interrupts were permitted once the indexed instruction word had been computed and latched into `BRUPT` (`agc_engine.c` lines 303, 2489–2491, 2530–2536).

## Power Supply and Standby Mode

Drawing **~55 watts** from the spacecraft `+28 V DC` bus during active operation, the `AGC` included two independent switching power regulators (`+4 V` for RTL logic and `+14 V` / `+28 V` for core/relay drivers) inside Tray A. To conserve LM battery energy during quiescent periods (or lunar surface rest), flipping `CHAN13` bit 11 (`ENABLE STANDBY`) and holding the `DSKY` `PRO` key for ~`0.64–1.28 s` entered **Standby Mode** (`agc_engine.c` lines 2028–2056, [[REF-HW-002]]):
- Main logic power (`+4 V` to CPU/ALU) and electroluminescent `DSKY` digit segments (`DSKY_EL_OFF`) powered down, dropping consumption to **~10–15 W**.
- Only the `2.048 MHz` oscillator, `SCALER` clock divider, `Standby` wake-up logic, and non-volatile ferrite core memory remained intact so mission time (`SCALER1`/`2`) survived without interruption.

## Hardware Fail-Detect Watchdogs (`CHAN 077` & `GOJAM`)

Even 5,600 heavily screened Fairchild flatpacks could suffer a transient radiation upset or software deadlock. Block II embedded **four hardware watchdog circuits** that latched diagnostic bits into Channel `077` and immediately forced a **`GOJAM` hardware restart** (`Z = 04000₈`, `Q = old Z`, clearing I/O output channels `005–014` and `034–035` while lighting `DSKY RESTART`) (`agc_engine.c` lines 2021–2304, [[REF-HW-002]]):

1. **Parity Fail (`CH77` bit 1):** Triggered on any memory read (`G` register) with even parity (e.g., bit flip in erasable RAM or jump into unpopulated fixed rope).
2. **TC Trap (`CH77` bit 3):** Watched instruction execution every **`5 ms`** (`32` ticks of `3200 Hz` scaler): if **no `TC`/`TCF`** executed in 5 ms (linear runaway) OR **only `TC`/`TCF`** executed for 5 ms (infinite branch loop like `HERE: TCF HERE`), hardware triggered `GOJAM`! (See `agc_engine.c` lines 2128–2145 for the subtle hardware transient bug simulated in `yaAGC`).
3. **Rupt Lock (`CH77` bit 4):** Watched interrupt state every **`160 ms`**: if the CPU stayed stuck inside an ISR (`No non-ISR instruction`) OR executed zero interrupts (`No ISR instruction`, e.g., `INHINT` left stuck on!) for `140 ms`, hardware forced `GOJAM`.
4. **Night Watchman (`CH77` bit 5):** Watched erasable address **`0067₈` (`NEWJOB`)** across a **`1.28 s`** full period (`4,096` ticks of the `3,200 Hz` scaler, armed at `SCALER1 & 07777₈ == 04000₈` and checked `0.64 s` later at `00000₈`): if software failed to access `0067₈` (checking the Executive scheduler queue) during that `0.64 s` window, Night Watchman triggered `GOJAM` and held bit 5 of `CHAN 077` asserted for `1.28 s` (`agc_engine.c` lines 2022–2081).

> [!TIP]
> Notice how **every hardware watchdog guarded a distinct failure class**: `Parity Fail` caught memory corruption, `TC Trap` caught `5 ms` infinite loops or runaway linear fetches, `Rupt Lock` caught `140 ms` deadlock in `INHINT` or ISR hang, and `Night Watchman` caught `0.64 s` scheduler starvation—a multi-timescale watchdog hierarchy rarely matched even in modern safety-critical RTOS designs!

With the physical trays, NOR gates, `T1`–`T12` phases, central registers, I/O channels, and hardware watchdogs in place, we turn in [[Chapter 04 - Memory Architecture]] to the two extraordinary magnetic memory technologies inside Tray B: erasable ferrite core and hand-woven core rope.

## Knowledge Graph Links

- **Related Notes:** [[Control Pulses and Micro-Sequences]] | [[Chapter 04 - Memory Architecture]] | [[Hardware Parity Watchdog and Fail-Detect Circuits]]
- **Technical Reference:** [[AGC IO Channels Reference]] | [[AGC Alarm Codes Reference]]
- **Next Chapter:** [[Chapter 04 - Memory Architecture]]
