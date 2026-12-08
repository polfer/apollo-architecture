---
title: Core Sets and Vector Accumulator Areas
aliases:
  - Core Sets
  - VAC Areas
  - Vector Accumulator Areas
tags:
  - apollo
  - agc
  - operating-system
  - memory
  - executive
type: technical-note
chapter: 8
section: 08 - Operating System
systems:
  - AGC
  - Apollo-CM
  - Apollo-LM
status: verified
order: 3
prev: "[[Executive Priority Job Scheduler]]"
next: "[[Waitlist Timer-Driven Tasks]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-OS-001
  - REF-OS-003
---

# Core Sets and Vector Accumulator Areas

**Navigation:** [[Table of Contents]] | [[Chapter 08 - Operating System]] | Prev: [[Executive Priority Job Scheduler]] | Next: [[Waitlist Timer-Driven Tasks]]
**Related:** [[Core Set]] | [[VAC Area]] | [[Alarm 1201 VAC vs Alarm 1202 Core Set Exhaustion]] | [[Erasable Ferrite Core Memory]]
**Sources & Docs:** [[REF-OS-001]] | [[REF-OS-003]] | [EXECUTIVE.agc](../../reference/source/agc/Luminary099/EXECUTIVE.agc) | [ERASABLE_ASSIGNMENTS.agc](../../reference/source/agc/Luminary099/ERASABLE_ASSIGNMENTS.agc)

---

## Why Static Resource Pools Replaced Dynamic Allocation

With only **2,048 words (`0000₈–3777₈`) of erasable core memory** shared across central registers, interrupt saves, I/O buffers, DAP state, navigation state vectors, and the operating system, dynamic memory allocation was out of the question. Fragmentation or a single unbounded allocation could exhaust RAM mid-burn. Instead, the Block II AGC pre-allocated two fixed-size pools in unswitched erasable memory (`ERASABLE_ASSIGNMENTS.agc`, lines 374–443) ([[REF-OS-001]]):

1. **Core Sets (`MPAC` .. `PRIORITY`):** **8 slots** of **12 registers** each (`96` words total): **1 active running slot (Core Set `0`)** plus **7 dynamic/queued slots** (`NO.CORES DEC 7` at offsets `+12D, +24D, ..., +84D`).
2. **Vector Accumulator (`VAC`) Areas (`VAC1USE` .. `VAC5USE`):** **5 areas** of **44 registers** each (`220` words total, `LTHVACA DEC 44` in `FRESH_START_AND_RESTART.agc`).

Together, the entire multitasking context pool for the Apollo Guidance Computer occupied just **316 words**—roughly 15.4% of erasable RAM.

> [!WARNING]
> **Clearing Up a Common Confusion About Core Set Counts (`7` vs. `8`) and Alarm Codes (`1201` vs. `1202`):**
> Secondary literature occasionally blurs the count of Core Sets or swaps the meanings of alarms `1201` and `1202`. Direct inspection of `Luminary099/EXECUTIVE.agc` and `ERASABLE_ASSIGNMENTS.agc` resolves both unambiguously:
> - `ERASABLE_ASSIGNMENTS.agc` line 383 explicitly comments: `EIGHT SETS OF 12 REGISTERS EACH` (`MPAC` at offset `0`, plus 7 queued slots at offsets `+12D` through `+84D`). `NOVAC2` initializes `LOCCTR = 0` and `EXECTEM2 = NO.CORES` (`7`), scanning indices `0, 12, 24, 36, 48, 60, 72, 84` (all 8 slots: if slot 0 is free during `SPECTEST`, it runs directly; otherwise slots 1–7 hold queued/sleeping jobs, and `EJSCAN` scans `+12D`..`+84D`).
> - In `Luminary099/EXECUTIVE.agc` line 147, `FINDVAC2` emits **`OCT 1201` = `NO VAC AREAS`**.
> - In `Luminary099/EXECUTIVE.agc` line 208, `NEXTCORE` emits **`OCT 1202` = `NO CORE SETS AVAILABLE`**.
> (In `Comanche055/EXECUTIVE.agc`, the exact same two pools and alarm codes `1201` and `1202` apply.)

## Anatomy of a 12-Word Core Set

Every Executive job—whether started with `NOVAC` or `FINDVAC`—requires a Core Set. Core Set `0` occupies fixed unswitched erasable addresses immediately following `PWRPTR`/`DERCOF` temporaries, so all Executive and Interpreter code can address the **currently running job's** registers directly without indexing (`CA MPAC`, `TS LOC`, etc.):

| Offset | Symbol | Width | Purpose |
| :--- | :--- | :--- | :--- |
| `+0` to `+6` | `MPAC` .. `MPAC +6` | 7 words | **Multi-Purpose Accumulator** (holds scalars, DP, TP, or 3D DP vectors `[X_hi, X_lo, Y_hi, Y_lo, Z_hi, Z_lo]` plus guard word) |
| `+7` | `MODE` | 1 word | Interpreter mode flag (`+1` = Triple Precision, `+0` = Double Precision, `-1` = Vector) |
| `+8` | `LOC` | 1 word | Saved program counter (`FCADR` if positive = basic job; `-LOC` if negative = interpretive job) |
| `+9` | `BANKSET` | 1 word | Saved `BBANK` combined with `SUPERBNK` bits via `ROR SUPERBNK` |
| `+10` | `PUSHLOC` | 1 word | Interpreter pushdown stack pointer (made negative if `OVFIND` overflow flag is set during swap) |
| `+11` | `PRIORITY` | 1 word | Bits `15–10`: job priority (`+NZ` active, `-NZ` sleeping, `-0` free); Bits `9–1`: `VAC` base address (`LOW9`) or `FAKEPRET` |

Look at the cleverness of `+10` (`PUSHLOC`) and `+11` (`PRIORITY`) in `CHANJOB` (`EXECUTIVE.agc`, lines 242–266): there is no separate 13th word in a Core Set to store `OVFIND` (the Interpreter's arithmetic overflow indicator). Before swapping Core Set `0` out, `CHANJOB` checks `OVFIND`; if non-zero, it stores `-PUSHLOC` (`CS PUSHLOC`). Upon swapping a new job into Core Set `0`, `CHANJOB` tests `CCS PUSHLOC`: if negative, it restores `OVFIND = 1` and complements `PUSHLOC` back to positive. A whole CPU status flag is packed into the sign bit of the stack pointer so each Core Set stays exactly 12 words!

## Anatomy of a 44-Word `VAC` Area

Basic jobs (`NOVAC`) only need those 12 Core Set words. Interpretive jobs (`FINDVAC`) invoke the [[The Mathematical Interpreter Virtual Machine|Mathematical Interpreter]] to perform 3D vector, matrix, and transcendental operations (`VLOAD`, `MXV`, `VAD`, `UNIT`, `ABVAL`), which require a pushdown stack and interpretive index registers.

Rather than bloating every Core Set to 56 words, the AGC keeps Core Sets small (12 words) and maintains only **5 separate `VAC` areas** (`VAC1`–`VAC5`), each structured as:

- **Word `0` (`VACnUSE`):** Availability lock word. During `STARTSUB` (`FRESH_START_AND_RESTART.agc`, lines 520–529), each `VACnUSE` is initialized to its own erasable address (`ADRES VAC1USE`, `ADRES VAC1USE + 44`, ..., positive non-zero). When `FINDVAC2` executes `CCS VACnUSE`, a positive value means **free**, and `FINDVAC2` writes `0` (`ZL`) into `VACnUSE` to mark it **in use** while packing the area's base address into the low 9 bits of `NEWPRIO`!
- **Words `1`–`43` (`VACn` + `0..42D`):** 43 words of private interpretive workspace, laid out identically relative to `FIXLOC`:
  - `FIXLOC + 0` .. `FIXLOC + 33D`: Pushdown stack (`PD` list, 34 words = up to 17 double-precision scalars or 5 full 3D vectors with spare room).
  - `FIXLOC + 34D`: `LVSQUARE` (2 words: `|v|^2` computed by `ABVAL`/`UNIT`).
  - `FIXLOC + 36D`: `LV` (2 words: `|v|`).
  - `FIXLOC + 38D`: `X1` (Interpreter index register 1).
  - `FIXLOC + 39D`: `X2` (Interpreter index register 2).
  - `FIXLOC + 40D`: `S1` (Step/shift register 1).
  - `FIXLOC + 41D`: `S2` (Step/shift register 2).
  - `FIXLOC + 42D`: `QPRET` (Interpretive subroutine return address).

```mermaid
flowchart LR
    subgraph CS0["Core Set 0 (Active Runner: 12 Words)"]
        MP0["MPAC..MPAC+6 (7w)"]
        MD0["MODE, LOC, BANKSET, PUSHLOC (4w)"]
        PR0["PRIORITY: PRIO[15:10] | VAC_PTR[9:1]"]
    end
    subgraph CS17["Core Sets 1..7 (Queued / Sleeping: 7 x 12 Words)"]
        CSN["PRIORITY = +NZ (Ready), -NZ (Sleep), -0 (Free)"]
    end
    subgraph VACS["5 VAC Areas (5 x 44 Words)"]
        V1["VAC1USE (0=Busy / Addr=Free) + 34w Stack + LVSQUARE..QPRET"]
        V2["VAC2USE..VAC5USE"]
    end
    PR0 -->|"LOW9 points to FIXLOC"| V1
    CSN <-->|"CHANJOB swaps 12 words with Core Set 0"| CS0
```

## Zero-Copy `VAC` Addressing vs. 12-Word Core Set Swapping

Notice the crucial architectural asymmetry between Core Sets and `VAC` areas during a context switch (`CHANJOB`, `EXECUTIVE.agc`, lines 214–268):

- The **43-word `VAC` area is never copied** during a context switch! `CHANJOB` simply masks the `LOW9` bits of the incoming job's `PRIORITY` word and writes them into `FIXLOC`. Because all Interpreter stack and index instructions index off `FIXLOC`, switching a 43-word interpretive stack costs **3 instructions** (`CAF LOW9; MASK PRIORITY; TS FIXLOC`).
- The **12-word Core Set IS swapped** between Core Set `0` and Core Set `k` (`INDEX NEWJOB; DXCH ...`) using pairs of `DXCH` instructions (`LOC`/`BANKSET`, `MPAC`/`MPAC+2`/`MPAC+4`/`MPAC+6`, `PUSHLOC`/`PRIORITY`). Swapping Core Set `0` with slot `NEWJOB` takes roughly ~30 instructions (~350 µs), keeping Core Set `0` fixed in unswitched RAM for fast direct access while preserving the preempted job's registers in slot `k`!

Why did Apollo 11 hit **1202 (`NO CORE SETS AVAILABLE`)** and **1201 (`NO VAC AREAS`)** during Powered Descent? As analyzed in [[Chapter 15 - The Apollo 11 Computer Alarms]], unplanned Rendezvous Radar `CDU` slewing stole ~15% of CPU cycles via hardware counter increments (`DINC`), slowing down background `SERVICER` and `12`–`14`-second periodic jobs until `NOVAC`/`FINDVAC` requests piled up faster than `ENDOFJOB` could retire them—exhausting the 5 `VAC` areas (`1201`) and 7 queued Core Sets (`1202`) ([[REF-OS-001]], [[REF-NASA-001]]).

---
**Navigation:** [[Table of Contents]] | [[Chapter 08 - Operating System]] | Prev: [[Executive Priority Job Scheduler]] | Next: [[Waitlist Timer-Driven Tasks]]
