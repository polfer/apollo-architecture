---
title: CPU Central Registers ALU and Parity
aliases:
  - Central Registers ALU and Parity
  - AGC Registers and ALU
tags:
  - apollo
  - hardware
  - registers
  - alu
  - parity
type: technical-note
chapter: 3
section: 03 - Computer Hardware
systems:
  - AGC
status: verified
order: 5
prev: "[[Clock Generation Timing and T1-T12 Phases]]"
next: "[[Control Pulses and Micro-Sequences]]"
sources:
  - REF-HW-001
  - REF-HW-002
  - REF-MEM-001
  - REF-ISA-002
  - REF-IMG-021
---

# CPU: Central Registers, ALU, and Parity

**Navigation:** [[Table of Contents]] | [[Chapter 03 - Computer Hardware]] | Prev: [[Clock Generation Timing and T1-T12 Phases]] | Next: [[Control Pulses and Micro-Sequences]]
**Related:** [[Clock Generation Timing and T1-T12 Phases]] | [[Control Pulses and Micro-Sequences]] | [[Word Format and Parity Checking]] | [[AGC Central Registers]]
**Sources & Docs:** [[REF-HW-001]] | [[REF-HW-002]] | [[REF-MEM-001]] | [[REF-ISA-002]] | [[REF-IMG-021]] | [agc_engine.h](../../reference/source/virtualagc/yaAGC/agc_engine.h) | [ERASABLE_ASSIGNMENTS.agc](../../reference/source/agc/Luminary099/ERASABLE_ASSIGNMENTS.agc)

---

Unlike modern load-store RISC architectures with 32 general-purpose registers isolated from memory addresses, the Block II `AGC` is an **accumulator-centered, memory-mapped register machine**. Its programmer-visible central registers occupy the lowest octal addresses of Erasable Bank `0` (`0000`–`0023`), meaning almost every instruction that takes an erasable memory address can operate directly on registers `A`, `L`, `Q`, `Z`, or `BB` as if they were RAM cells!

![[Block-II-AGC-Central-Registers-and-Bus.svg|650]]
**Figure 3.5:** Block II `AGC` central register organization, 16-bit write bus (`W`), adder inputs (`X`, `Y`, `U`), 16-bit overflow-capable registers (`A`, `L`, `Q`), bank registers (`EB`, `FB`, `BB`), and internal unaddressable registers (`S`, `B`, `G`, `SQ`). *Provenance:* Original high-contrast architectural diagram derived from `Luminary099` and `yaAGC`, see [[REF-IMG-021]].

## Programmer-Visible Central Registers (`0000`–`0007` Octal)

Verified directly in `Luminary099/ERASABLE_ASSIGNMENTS.agc` (lines 89–96, [[REF-MEM-001]]) and `yaAGC/agc_engine.h` (lines 216–223, [[REF-HW-002]]):

| Octal Addr | Symbol | Width (Data Bits) | Architectural Role & Special Hardware Behavior |
| :--- | :--- | :--- | :--- |
| **`0000`** | **`A`** | **16 bits** (`A16..A1`, incl. overflow bit 16) | **Accumulator.** Primary arithmetic & logic operand/result register. Bits `16` and `15` are dual sign/overflow bits: `+0`–`+16383` has `A16=A15=0`; positive overflow (`01` in `A16:A15`), negative overflow (`10` in `A16:A15`). Interrupts are hardware-inhibited while `A` holds overflow! |
| **`0001`** | **`L`** | **16 bits** (`15` stored on memory write / `REG16`) | **Lower Accumulator / Low Product / I/O Channel `01`.** Holds lower 14 magnitude bits + sign in `MP` (multiply), `DV` (divide dividend/remainder), `DCA`/`DCS`/`DXCH`/`DAS` double-precision operations. Also mapped simultaneously to I/O Channel `001` (`LCHAN`). |
| **`0002`** | **`Q`** | **16 bits** (mirrors return / I/O Channel `02`) | **Return Address Register.** Loaded automatically with `Z` (next address) by `TC K` (when `K != Q`). `RETURN` is literally `TC Q`! Also mapped to I/O Channel `002` (`QCHAN`). |
| **`0003`** | **`EB`** (`EBANK`) | **3 active bits** (bits `11..9`, octal mask `03400`) | **Erasable Bank Register.** Selects which `256`-word erasable bank (`E0`–`E7`) maps into switched erasable addresses `1400`–`1777`. Mirrors low 3 bits of `BB`. |
| **`0004`** | **`FB`** (`FBANK`) | **5 active bits** (bits `15..11`, octal mask `076000`) | **Fixed Bank Register.** Selects which `1,024`-word fixed rope bank (`00`–`37` octal, extended by `SUPERBNK` to `40`–`43`) maps into switched fixed addresses `2000`–`3777`. Mirrors upper 5 bits of `BB`. |
| **`0005`** | **`Z`** | **12 active bits** (stored in 16-bit internal path) | **Program Counter.** Holds the 12-bit address (`0000`–`7777`) of the *next* instruction to fetch. Upper 4 bits are cleared between normal instructions (`NextZ & 07777`). Adjacent to `FB` and `BB` so `DXCH Z` (`DTCB`) saves/switches both `Z` and `BB` atomically! |
| **`0006`** | **`BB`** (`BBANK`) | **8 active bits** (`FB` in bits `15..11`, `EB` in bits `3..1`) | **Both Banks Register.** Hardware-coupled composite of `FB` and `EB` (`076007₈` mask). Writing `BB` updates `FB` and `EB` simultaneously; writing `EB` or `FB` updates `BB` automatically (`agc_engine.c` lines 3492–3501). |
| **`0007`** | **`ZERO`** | **Read-only `00000`** | **Hardwired Zero Source.** Reading returns `+0` (`00000₈`); writes are discarded. Used by pseudo-ops `ZL` (`LXCH 7`) and `ZQ` (`QXCH 7`) to zero `L` or `Q` without touching `A`. |

> [!IMPORTANT]
> Notice why **`A`, `L`, and `Q` are 16 bits wide** inside the CPU (`REG16 = 3` in `agc_engine.h` line 212) while ordinary erasable memory cells are **15 bits + 1 parity bit**: keeping an extra sign/guard bit (`bit 16`) inside `A` lets an addition like `037777₈ + 000001₈` (`16383 + 1`) stay mathematically exact (`040000₈`, `A16=0, A15=1`) without silently wrapping negative until a `TS` (Transfer to Storage) instruction writes `A` out to 15-bit memory and triggers `OVSK` / skip-on-overflow!

## Interrupt Save & Self-Modifying Editing Registers (`0010`–`0023`)

Immediately above `0007` sit two specialized register banks inside unswitched Erasable Bank `0`:

1. **Interrupt Save Area (`0010`–`0017`):**
   - `0010` (`ARUPT`), `0011` (`LRUPT`), `0012` (`QRUPT`), `0015` (`ZRUPT`), `0016` (`BBRUPT` / `BANKRUPT`), `0017` (`BRUPT`).
   - Hardware automatically latches **`Z + 1` into `ZRUPT`** and the **preempted (possibly `INDEX`-modified) instruction word into `BRUPT`** on interrupt entry (`agc_engine.c` lines 2529–2530). Saving `A`, `L`, `Q`, and `BB` into `ARUPT`/`LRUPT`/`QRUPT`/`BBRUPT` was the *software ISR's* responsibility (`DXCH ARUPT`, etc.)—saving precious gate count!
2. **Hardware Editing Registers (`0020`–`0023`):**
   - Writing any 15-bit value to one of these four erasable RAM addresses causes hardware to **shift or mask the word in transit** (`agc_engine.c` lines 846–870, [[REF-HW-002]]):
     - **`0020` (`CYR`):** Cycle Right 1 bit (circular right shift: bit `1` rotates into bit `15`).
     - **`0021` (`SR`):** Arithmetic Shift Right 1 bit (sign bit `15` is duplicated into bit `14` and preserved at `15`; bit `1` is dropped).
     - **`0022` (`CYL`):** Cycle Left 1 bit (circular left shift: bit `15` rotates into bit `1`).
     - **`0023` (`EDOP`):** Shift Right 7 bits and mask low 7 bits (`(val >> 7) & 0177₈`), extracting the left-hand 7-bit opcode from a packed two-opcode Mathematical Interpreter word!

Mapping bit-shifts into erasable memory addresses eliminated dedicated variable-barrel-shifter instructions from the native ISA! Software simply wrote a word to `CYR`, `SR`, `CYL`, or `EDOP` (e.g., `TS SR` or `XCH CYR`) and read back the shifted result on the next instruction.

## Internal (Non-Addressable) Hardware Registers

Inside the control unit and datapath, five key registers were invisible to `S`-addresses but essential to every `T1`–`T12` cycle ([[REF-HW-001]], [[REF-IMG-011]]):
- **`S` (12 bits):** Memory Address Register holding the lower 12 bits (`0000`–`7777`) of the current memory reference.
- **`G` (16 bits, 15 data + parity):** Memory Buffer Register interfacing directly to core sense amps and inhibit/write drivers (with bit-editing hardware attached on write-back for `0020`–`0023`).
- **`B` (16 bits):** Buffer / Next-Instruction / Temporary Operand register (e.g., buffering the fetched opcode/operand or holding the `INDEX` sum).
- **`X` and `Y` (16 bits each) + `U` (Adder Sum Output):** The **16-bit 1's-complement parallel adder**. `X` and `Y` latch the two 16-bit addends; a **Carry-In (`CI`)** flip-flop injects `+1` (used for subtraction via 1's complement or end-around carry `EAC` from bit 16 back to bit 1!); and `U` places the resulting sum onto the Write Bus `W`.
- **`SQ` (Sequence Register, ~6 bits) + Stage Counter (`STG`):** Holds the active 3-bit opcode + `EXTEND` flag + quarter-code bits and multi-MCT stage counter driving the control-pulse matrix.

## Hardware Odd-Parity Checking

Every 15-bit data word stored in **both** Erasable Core RAM and Core Rope Fixed ROM carried a **16th hardware parity bit** (`bit P`, stored alongside bits `15..1`, verified in `yaAGC` `agc_engine.c` lines 733–751 and `ERASABLE` parity circuits, [[REF-HW-002]]). The hardware enforced **odd parity**: across all 16 bits (`P` + `D15..D1`), the total count of `1` bits must be **odd** ($P \oplus D_{15} \oplus \dots \oplus D_1 = 1$).
- **Why odd parity instead of even?** An all-zero fault (`00000` data + `0` parity, caused by a dead sense amplifier, open power wire, or unpopulated fixed-memory address) has `0` (even) ones and is immediately caught as a parity error!
- **Parity Generation & Trap:** Whenever a word was written into Erasable RAM, hardware parity logic computed the odd parity bit automatically (`PE`). Whenever `G` read a word from Fixed ROM or Erasable RAM during `T4`–`T6`, the parity tree checked odd parity; any even count set the **`PARITY FAIL` alarm (`CHAN 077` bit 1)** and triggered an immediate hardware **`GOJAM` restart** to address `4000₈` ([[REF-HW-002]]).

## Knowledge Graph Links

- **Related Notes:** [[Control Pulses and Micro-Sequences]] | [[Word Format and Parity Checking]] | [[Ones Complement Arithmetic and End-Around Carry]]
- **Hardware:** [[AGC Central Registers]] | [[Dual 3-Input NOR Flatpack]]
