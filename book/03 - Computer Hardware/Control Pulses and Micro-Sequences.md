---
title: Control Pulses and Micro-Sequences
aliases:
  - AGC Micro-Sequences
  - Control Pulses
tags:
  - apollo
  - hardware
  - control-unit
  - microcode
  - t1-t12
type: technical-note
chapter: 3
section: 03 - Computer Hardware
systems:
  - AGC
status: evidence-supported
order: 6
prev: "[[CPU Central Registers ALU and Parity]]"
next: "[[IO Channels Interrupts Power and Reliability]]"
sources:
  - REF-HW-001
  - REF-HW-002
  - REF-ISA-001
  - REF-ISA-002
---

# Control Pulses and Micro-Sequences

**Navigation:** [[Table of Contents]] | [[Chapter 03 - Computer Hardware]] | Prev: [[CPU Central Registers ALU and Parity]] | Next: [[IO Channels Interrupts Power and Reliability]]
**Related:** [[Clock Generation Timing and T1-T12 Phases]] | [[CPU Central Registers ALU and Parity]] | [[Opcode Encoding and Quarter-Code Instructions]]
**Sources & Docs:** [[REF-HW-001]] | [[REF-HW-002]] | [[REF-ISA-001]] | [[REF-ISA-002]] | [agc_engine.c](../../reference/source/virtualagc/yaAGC/agc_engine.c)

---

How did the `AGC` execute an instruction without a modern microcode ROM? Just like a hardwired control unit in classic RISC/CISC textbooks—except organized around **sub-sequences of 12-pulse memory cycles (`T1`–`T12`)** (`R-393`, [[REF-HW-001]], [[REF-HW-002]]). Instead of a control-store ROM, combinational NOR logic decoded four state inputs—the **`SQ` sequence register** (opcode + `EXTEND` bit + quarter-code), the **Stage Counter** (`STG`, tracking which `MCT` of a multi-cycle instruction was running), **Branch flip-flops (`BR1`, `BR2`)** (testing overflow, sign, or `EXTEND`), and the **`T1`–`T12` ring counter**—directly into **control pulses** (`RA`, `WA`, `RG`, `WG`, `RS`, `WS`, `WY`, `WX`, `RU`, `CI`, `RZ`, `WZ`, `RB`, `WB`, etc.).

> [!NOTE]
> **Epistemic Status (`evidence-supported`):** The architectural structure of `SQ`, `STG`, `BR`, `W`-bus read/write pulses (`Rx`/`Wx`), and exact instruction `MCT` counts are verified in `R-393` ([[REF-HW-001]]), `E-2052` ([[REF-ISA-001]]), and `yaAGC/agc_engine.c` ([[REF-HW-002]]). Note that specific sub-pulse names and exact pulse-to-`TP` phase assignments below follow the documented MIT AGC4/Block II pulse-naming conventions; complete factory Tray A backplane schematic sheets for every Block II sub-sequence are not stored in our local `reference/` folder.

## Naming Pattern of AGC Control Pulses

MIT's control-pulse nomenclature is remarkably transparent once decoded:
- **`R<reg>` (Read to Write Bus `W`):** Gates the contents of register `<reg>` onto the shared 16-bit `W` bus (e.g., `RA` = Read `A`, `RZ` = Read `Z`, `RG` = Read `G`, `RB` = Read `B`, `RU` = Read Adder Sum `U`).
- **`W<reg>` (Write from Write Bus `W`):** Strobes the current value on `W` into register `<reg>` (e.g., `WA` = Write `A`, `WZ` = Write `Z`, `WS` = Write `S`, `WX` = Write Adder input `X`, `WY` = Write Adder input `Y`, `WG` = Write `G`).
- **`CI` / `CLG` / `STAGE` / `NISQ`:** Special control pulses (`CI` = Carry-In `+1` to adder `U`; `NISQ` = Load Next Instruction into `SQ` at the end of an instruction's final `MCT`; `STAGE` = Increment multi-cycle stage counter).

## Tracing Two Instructions Through `T1`–`T12`

Because each `MCT` fetches one word (either the next instruction or an operand) during `T1`–`T6` and restores/writes core during `T8`–`T10`, **instruction fetch overlaps the tail end of the *previous* instruction**! Let us trace two real Block II instructions (`AD K` and `TS K`) across their `2 MCT` (`23.44 µs`) execution, assuming `Z` already points to the instruction address and `S` was loaded at `T12` of the preceding cycle.

### Trace 1: `AD K` (Add Memory `K` to Accumulator `A`, `2 MCT`)
Opcode `6` (`110₂` in bits `15..13`), 12-bit address `K` in bits `12..1`.

1. **MCT 1 (Instruction Fetch & Decode — `SQ = FETCH` / `STD`):**
   - **`T1`–`T3`:** Core read cycle starts at address `S` (`Z`). Meanwhile, `RZ` + `WY` + `CI` (increment `Z` by `+1` via the adder!) computes `Z + 1` in `U`, and `RU` + `WZ` stores `Z + 1` back into `Z` (`NextZ` in `agc_engine.c` line 2579).
   - **`T4`–`T5`:** Sense amps latch the instruction word `6xxxx₈` into `G` (and odd parity is verified).
   - **`T6`–`T7`:** `RG` + `WB` + `WS` (low 12 bits of `G` = operand address `K` → `S`; opcode `110₂` → `SQ` for `AD0` sub-sequence). Notice `S` is already set up with `K` before MCT 1 finishes!
   - **`T8`–`T10`:** If `Z` was in erasable memory, `G` restores the instruction word to core; if fixed rope, read completes cleanly.
   - **`T11`–`T12`:** `AD0` sub-sequence armed in `SQ` for MCT 2.

2. **MCT 2 (`AD0` Sub-Sequence — Fetch `K`, 1's-Complement Add, `EAC`):**
   - **`T1`–`T3`:** Core read starts at address `S = K` (if `K >= 0024₈`; if `K` is a central register `0000`–`0007`, register read bypasses core). Meanwhile, `RA` + `WY` latches the current 16-bit `A` accumulator into adder input `Y`.
   - **`T4`–`T6`:** Operand word from `K` arrives in `G` (parity checked). `RG` + `WX` latches the sign-extended 15-bit operand into adder input `X`. Combinational NOR carry logic computes `X + Y` inside `U`.
   - **`T7`:** **End-Around Carry (`EAC`) check:** If adding `X + Y` generated a carry-out from bit 16, hardware sets `CI` (`+1`) and re-latches to complete 1's-complement end-around carry!
   - **`T8`–`T10`:** Core restore writes unmodified `G` back to `K` (if erasable RAM). `RU` + `WA` writes the new 16-bit sum (including any `A16` overflow bit) from `U` into `A`.
   - **`T11`–`T12`:** `RZ` + `WS` loads the incremented program counter `Z` into `S`, and `NISQ` prepares to fetch the next instruction!

### Trace 2: `TS K` (Transfer to Storage with Overflow Skip, `2 MCT`)
Opcode `5` (`101₂`), quarter-code `2` (`10₂`), 10-bit erasable address `K` (`0000`–`1777₈`).

1. **MCT 1:** Identical instruction fetch: increments `Z` to `Z + 1`, extracts `K` into `S`, sets `SQ = TS0`.
2. **MCT 2 (`TS0` Sub-Sequence):**
   - **`T1`–`T3`:** Core read begins at `S = K` (because coincident-current core must clear the old word at `K` before writing the new word!). Hardware inspects bits `A16` and `A15` of `A` (`ValueOverflowed(A)`):
     - If `A16 == A15` (no overflow): `BR = 0`.
     - If `A16 != A15` (`01` positive overflow or `10` negative overflow): `BR = 1`.
   - **`T4`–`T6`:** Old contents of `K` arrive in `G` and are discarded (overwritten). `RA` + `WG` moves overflow-corrected `A` (`A16` moved into sign bit `15`, bits `14..1` preserved) into `G` (computing new odd parity!).
   - **`T7`:** If `BR == 1` (overflow occurred), `RZ` + `WY` + `CI` → `RU` + `WZ` increments `Z` a *second* time (`Z + 2` — skipping the next instruction!), and `A` is loaded with `+1` (`000001₈`) or `-1` (`177776₈` in 16-bit `A`)!
   - **`T8`–`T10`:** Core write phase writes the new `G` + parity into erasable memory `K`.
   - **`T11`–`T12`:** `RZ` + `WS` points `S` to `Z` (either `Z + 1` or `Z + 2`), and `NISQ` fetches the next instruction.

```mermaid
sequenceDiagram
    participant Ring as "T1-T12 Pulse Ring"
    participant Core as "Memory (S, G)"
    participant Bus as "16-bit Write Bus (W)"
    participant ALU as "Adder (X, Y, U, CI)"
    participant Regs as "Registers (A, Z, SQ)"

    Note over Ring,Regs: "MCT 1: Fetch AD K from Address Z"
    Ring->>Regs: "T1-T3: RZ -> WY, CI=1 -> RU -> WZ (Z = Z+1)"
    Ring->>Core: "T1-T5: Read Core(S) -> G (Verify Parity)"
    Ring->>Bus: "T6-T7: RG -> W -> WB, WS (S = K), SQ = AD0"
    Ring->>Core: "T8-T10: Restore Core(S) from G"

    Note over Ring,Regs: "MCT 2: Execute AD0 (A = A + Mem[K])"
    Ring->>ALU: "T1-T3: RA -> WY (Y = A); Read Core(K)"
    Ring->>ALU: "T4-T6: RG -> WX (X = SignExt(G))"
    Ring->>ALU: "T7: EAC Carry-Out -> CI -> Settle U"
    Ring->>Regs: "T8-T10: RU -> WA (A = U); Restore Core(K)"
    Ring->>Core: "T11-T12: RZ -> WS (S = Z), NISQ (Next Instr)"
```

## Why This Architecture Was So Deterministic

Notice there are **zero variable cache misses, zero branch-predictor flushes, and zero speculative pipelines**:
- Every instruction's latency is an exact, static integer multiple of `11.71875 µs`.
- Interrupts (`RUPT`) and unprogrammed counter increments (`PINC`, `MINC`, `DINC`, `PCDU`, `MCDU`) are serviced **only on clean `MCT` / instruction boundaries** (`T12`), never mid-sub-sequence, except that `EXTEND` and `INDEX` suppress interrupts for one instruction until the modified instruction completes (`agc_engine.c` lines 2489–2491, [[REF-HW-002]]).

## Knowledge Graph Links

- **Related Notes:** [[CPU Central Registers ALU and Parity]] | [[IO Channels Interrupts Power and Reliability]] | [[Opcode Encoding and Quarter-Code Instructions]]
- **Software & Reference:** [[AGC Instruction Set Reference]]
