---
title: AGC Central Registers
aliases:
  - Central Registers
  - AGC Registers
  - Editing Registers
tags:
  - apollo
  - agc
  - hardware
  - registers
  - architecture
type: register
chapter: null
section: 32 - Hardware Components
systems:
  - AGC
status: verified
---

# AGC Central Registers

**Navigation:** [[Hardware Map of Content]] | [[AGC Instruction Set Reference]] | [[Bibliography Index]]

![[Block-II-AGC-Central-Registers-and-Bus.svg|650]]

**Figure 32.7:** Block II AGC central registers (`A`, `L`, `Q`, `Z`, `EB`, `FB`, `BB`, `S`, `G`, `B`) and write-bus data paths. *Provenance:* Original technical diagram grounded in `E-2052` and `yaAGC`, see [[REF-IMG-021]] and [[REF-DOC-001]].

## Memory-Mapped Register Architecture

A defining elegance of the Block II AGC is that its CPU registers occupy the lowest octal addresses (`0000₈`–`0060₈`) of Unswitched Erasable Memory (`Bank E0`), allowing instructions like `CA`, `XCH`, `DXCH`, `INDEX`, and `TC` to address registers directly as operands (verified in [Luminary099 ERASABLE_ASSIGNMENTS.agc](../../reference/source/agc/Luminary099/ERASABLE_ASSIGNMENTS.agc) lines 89–140 and [agc_engine.h](../../reference/source/virtualagc/yaAGC/agc_engine.h) lines 216–265) ([[REF-DOC-001]], [[REF-AGC-003]]).

## Central & Special Registers (`0000₈`–`0023₈`)

| Octal Addr | Symbol | Width (Data) | Function & Special Hardware Behavior |
| :--- | :--- | :--- | :--- |
| `0000` | **`A`** | **16-bit** (`14` mag + `2` sign/overflow) | Primary accumulator. Bit `16` (`C`/`O`) detects positive (`01`) or negative (`10`) overflow; interrupts are inhibited while `A` holds overflow. |
| `0001` | **`L`** | **15-bit** (16-bit alias in I/O ch `01`) | Lower product/quotient register (`MP`/`DV`), double-precision LSW (`DCA`/`DCS`/`DAS`/`DXCH`), and `XLQ` (`TC L`) execution target. Overflow-corrected on read. |
| `0002` | **`Q`** | **16-bit** (I/O ch `02`) | Return address register written by `TC` (`Z+1`) and `GOJAM`; read by `RETURN` (`TC Q`) and `QXCH`. |
| `0003` | **`EB`** (`EBANK`) | 15-bit (`bits 9–11`) | Selects switched erasable bank `E0`–`E7` at `1400₈`–`1777₈`. Linked to low `3` bits of `BB`. |
| `0004` | **`FB`** (`FBANK`) | 15-bit (`bits 11–15`) | Selects fixed-switchable bank `00`–`37₈` at `2000₈`–`3777₈`. Linked to high `5` bits of `BB`. |
| `0005` | **`Z`** | 15-bit (`12` active PC bits) | Program counter holding address of **next** instruction to execute. |
| `0006` | **`BB`** (`BBANK`) | 15-bit | Composite bank register mirroring `FB` (bits `15`–`11`) and `EB` (bits `3`–`1`); enables single-instruction `DTCB` (`DXCH Z`) bank-switch returns. |
| `0007` | **`ZERO`** | Hardwired `+0` | Always reads `00000₈`; used by `ZL` (`LXCH 7`) and `ZQ` (`QXCH 7`) to clear `L` or `Q`. |
| `0010`–`0012` | **`ARUPT`**, **`LRUPT`**, **`QRUPT`** | 16/15-bit | Software-managed interrupt save slots for `A`, `L`, `Q` (saved by ISR prologue, not automatically by hardware). |
| `0013`–`0014` | Spares (`SAMPTIME`) | 15-bit | Used in Luminary/Colossus software as `SAMPTIME` DP clock snapshot. |
| `0015` | **`ZRUPT`** | 15-bit | Hardware automatically latches `Z + 1` here on interrupt entry (`RESUME` restores `ZRUPT - 1`). |
| `0016` | **`BBRUPT`** (`BANKRUPT`) | 15-bit | Software save slot for `BB` during interrupts. |
| `0017` | **`BRUPT`** | 15-bit | Hardware automatically latches the interrupted instruction word (after `INDEX`ing) here on interrupt entry; `RESUME` (`INDEX 0017`) re-executes it. |
| `0020` | **`CYR`** | 15-bit | **Cycle Right**: every write/restore rotates bits right 1 bit (`bit 1 -> bit 15`). |
| `0021` | **`SR`** | 15-bit | **Shift Right**: every write/restore shifts right arithmetically (preserving sign `bit 15`). |
| `0022` | **`CYL`** | 15-bit | **Cycle Left**: every write/restore rotates bits left 1 bit (`bit 15 -> bit 1`). |
| `0023` | **`EDOP`** | 15-bit | **Edit Opcode**: extracts bits `14`–`8` shifted right 7 bits (`(val >> 7) & 0177₈`) for unpacking Interpreter opcode pairs. |

*(Internal non-memory-mapped registers `S` [12-bit address register], `G` [16-bit memory buffer], `B` [16-bit instruction buffer], `X`/`Y`/`U` [adder inputs/output], and `SQ` [sequence/opcode register] operate inside the CPU datapath each `T1`–`T12` MCT; see [[REF-DOC-001]].)*

## Hardware Counter Registers (`0024₈`–`0060₈`)

Addresses `0024₈`–`0060₈` are memory locations updated asynchronously by single-MCT [[Cycle Stealing|unprogrammed counter sequences]] (`PINC`, `MINC`, `DINC`, `PCDU`, `MCDU`):
- **Timers**: `TIME2` (`0024`), `TIME1` (`0025`, `10 ms` tick), `TIME3` (`0026`, triggers `T3RUPT`/Waitlist), `TIME4` (`0027`, `T4RUPT`), `TIME5` (`0030`, `T5RUPT`/DAP), `TIME6` (`0031`, `T6RUPT` fine RCS jet timer).
- **Inertial & Optics**: `CDUX`/`CDUY`/`CDUZ` (`0032`–`0034`), `CDUT`/`CDUS` (`0035`–`0036` LM RR or `OPTY`/`OPTX` CM optics), `PIPAX`/`PIPAY`/`PIPAZ` (`0037`–`0041` accelerometer pulses).
- **Hand Controller, Telemetry, Radar, & Commands**: `0042`–`0044` (`Q/P/R-RHCCTR` in LM), `INLINK` (`0045`), `RNRAD` (`0046`), `GYROCMD` (`0047`), `CDUX/Y/Z/T/S CMD` (`0050`–`0054`), `THRUST` (`0055`), `LEMONM` (`0056`), `OUTLINK` (`0057`), `ALTM` (`0060`) ([[REF-AGC-002]], [[REF-AGC-003]]).

## Key Connections

- **Instructions:** [[AGC Instruction Set Reference]], [[AGC Instruction - DXCH]], [[AGC Instruction - RESUME]], [[AGC Instruction - XLQ]]
- **Memory & Channels:** [[Erasable Core Memory]], [[AGC IO Channels Reference]]
