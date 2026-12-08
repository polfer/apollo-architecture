---
title: The Mathematical Interpreter Virtual Machine
aliases:
  - AGC Mathematical Interpreter
  - Mathematical Interpreter VM
tags:
  - apollo
  - software-architecture
  - interpreter
  - virtual-machine
  - bytecode
type: technical-note
chapter: 7
section: 07 - Software Architecture
systems:
  - AGC
status: verified
order: 3
prev: "[[Programs Routines Jobs and Tasks Taxonomy]]"
next: "[[Interpreter Pushdown Stack and Vector Opcodes]]"
sources:
  - REF-ARCH-001
  - REF-AGC-007
  - REF-ISA-002
  - REF-MEM-001
---

# The Mathematical Interpreter Virtual Machine

**Navigation:** [[Table of Contents]] | [[Chapter 07 - Software Architecture]] | Prev: [[Programs Routines Jobs and Tasks Taxonomy]] | Next: [[Interpreter Pushdown Stack and Vector Opcodes]]
**Related:** [[Programs Routines Jobs and Tasks Taxonomy]] | [[Interpreter Pushdown Stack and Vector Opcodes]] | [[Native vs Interpretive Execution Tradeoffs]] | [[AGC Mathematical Interpreter]]
**Sources & Docs:** [[REF-ARCH-001]] | [[REF-AGC-007]] | [[REF-ISA-002]] | [[REF-MEM-001]] | [INTERPRETER.agc](../../reference/source/agc/Luminary099/INTERPRETER.agc)

---

In the mid-1960s, virtual machines and bytecode interpreters were almost unheard of in embedded real-time systems—yet the Apollo Guidance Computer (`AGC`) ran a full **stack-oriented, multi-precision, vector-matrix bytecode virtual machine** stored inside Core Rope ROM! Designed early in the Apollo program (building on [[Hal Laning]]'s pioneering algebraic ideas and documented for Block II by Charles A. Muntz in `R-489`, [[REF-AGC-007]]), the **Mathematical Interpreter (`INTERPRETER.agc`)** let guidance engineers write concise 3D orbital equations as if the `AGC` had native double-precision vector registers, trigonometry instructions, and a call stack ([[REF-ARCH-001]]).

## Entering and Leaving Interpretive Mode (`INTPRET` / `EXIT`)

Switching between native `AGC` assembly and Interpreter bytecode happened seamlessly inline inside the same Fixed ROM bank:
```text
        TC      INTPRET         # Native call into Fixed-Fixed Bank 03!
        VLOAD   UNIT    BVSU    # Packed 7-bit Interpreter opcodes!
                R_CSM           # Operand 1 (for VLOAD)
                R_LM            # Operand 2 (for BVSU; UNIT uses MPAC!)
        STOVL   R_REL           # Store Code: store MPAC into R_REL & load...
                V_CSM           # ...next vector!
        EXIT                    # Interpreter opcode 000: return to native mode!
        CA      FLAGWRD1        # Resumes native AGC execution immediately!
```
Look at what `INTPRET` (`INTERPRETER.agc` lines 43–55, [[REF-ARCH-001]]) does upon entry:
1. Executes `RELINT` (Interpreter jobs always run with interrupts enabled!).
2. `EXTEND; QXCH LOC` captures `Q` (the address immediately following `TC INTPRET`, i.e., the first interpretive word!) into the active Core Set's `LOC` register.
3. Saves `BBANK` into `BANKSET` and extracts `bit 15` of `FBANK` (`INTBIT15`, tracking whether the interpretive program lives in high banks `20..37₈` vs. low banks `00..17₈`!).
4. Clears `EDOP` (`0023₈`) and branches to `NEWOPS` to fetch the first interpretive word.

And when the Interpreter hits **`EXIT`** (opcode `000₈`), lines 755–758 restore `BBANK = BANKSET` and execute `INDEX LOC; TC 1`—jumping directly back into **native `AGC` instructions** at `LOC + 1`!

## Binary Encoding: Negative Opcode Pairs vs. Positive Store Codes

How did `NEWOPS` distinguish a packed pair of `7`-bit opcodes from a `1`-word Store instruction (`STORE`, `STODL`, `STOVL`, `STCALL`) without wasting an extra tag word? By exploiting **`bit 15` (the sign bit)** (`INTERPRETER.agc` lines 87–102, [[REF-ARCH-001]]):

1. **Opcode Pair Word (`bit 15 == 1`, negative in 1's complement):**
   - `YUL` encodes the **first** (left-hand) `7`-bit opcode (`Op1`) in **bits `7..1`** as `(Op1 + 1) & 0177₈` and the **second** (right-hand) `7`-bit opcode (`Op2`, if present) in **bits `14..8`** as `((Op2 + 1) << 7) & 037600₈`, then **1's-complement negates** the entire 15-bit word (`~word & 077777₈`) so `bit 15` is `1` (`yaYUL/Pass.c` lines 2276–2281, [[REF-ISA-002]]).
   - At runtime, `NEWOPS` executes `CA 0; CCS A` (`INTERPRETER.agc` lines 88–96). Because `word < 0`, `CCS A` skips to line 94 and computes `DABS(A) = |word| - 1`, which recovers `((Op2 + 1) << 7) | Op1`—simultaneously decrementing `Op1 + 1` to **`Op1` in bits `7..1`** while leaving **`Op2 + 1` in bits `14..8`**!
   - Writing that value into **`EDOP` (`0023₈`)** (`TS EDOP`) hardware-shifts bits `14..8` right by `7` bits, storing **`Op2 + 1` in `EDOP`**, while `MASK LOW7` (`0177₈`) isolates **`Op1` in `A`** to execute immediately (`OPJUMP`). When `Op1` finishes at `DANZIG`, `CCS EDOP` checks `EDOP`: if nonzero, `CCS` decrements `(Op2 + 1) - 1 = Op2` directly into `A` and dispatches `Op2` (`OPJUMP`)!
2. **Store-Code Word (`bit 15 == 0`, positive in 1's complement):**
   - A `STORE`/`STODL`/`STOVL`/`STCALL` word has **`bit 15 = 0`**, **3-bit store sub-opcode** in bits `14..12` (`0..7`), and **`11`-bit erasable address** in bits `11..1` (`LOW11`).
   - `CCS A` sees `> +0`, immediately branching to **`DOSTORE`** (`line 90`)!

## The `MPAC` Multi-Purpose Accumulator & `MODE`

Just as native `AGC` instructions center on the `A` accumulator, the Interpreter centers on **`MPAC`** (`7` contiguous words inside Core Set `0`, `ERASABLE_ASSIGNMENTS.agc` lines 376–377):
- **`MPAC, MPAC+1`:** Double-precision scalar (or vector $X$ component).
- **`MPAC+2`:** Triple-precision extension word (making `MPAC..MPAC+2` a `42`-bit TP scalar).
- **`MPAC+3,4` and `MPAC+5,6`:** Vector $Y$ and $Z$ DP components.
- **`MODE`:** Tracks `MPAC`'s active data type (`+0` = Double Precision scalar, `+1` = Triple Precision scalar, `-1` = 3D Double-Precision Vector), enabling **polymorphic opcodes** like `COMP` (negates scalar *or* all 3 vector components!) and `ABVAL` (computes $|x|$ on scalar or $\|\mathbf{v}\|$ on vector!).

## The `DANZIG` Dispatch Loop & Cooperative Preemption

```mermaid
flowchart TD
    ExecOp["Execute Interpretive Op -> Update MPAC / MODE"] --> Dan["DANZIG: Restore BBANK = BANKSET"]
    Dan --> CheckEdop{"CCS EDOP: Leftover Op in EDOP?"}
    CheckEdop -->|"Yes (>0)"| OpJump["OPJUMP: Decode & Dispatch Op from EDOP"]
    CheckEdop -->|"No (0)"| CheckJob{"CCS NEWJOB: Higher Prio Job?"}
    CheckJob -->|"Yes (>0)"| Chang2["CHANG2: Save Negative LOC, Swap Core Set!"]
    CheckJob -->|"No (<=0)"| NextW["INCR LOC -> NEWOPS: Fetch Next Word"]
    NextW --> Positive{"CCS A: Bit 15 == 0?"}
    Positive -->|"Positive (Store Code)"| DoStore["DOSTORE: Store MPAC -> Address"]
    Positive -->|"Negative (Opcode Pair)"| Split["TS EDOP (Op2+1), MASK LOW7 (Op1) -> OPJUMP"]
```

Look closely at lines 74–82 of `INTERPRETER.agc` (`DANZIG`, [[REF-ARCH-001]]):
**Every time `EDOP` finishes an opcode pair, the Interpreter runs `CCS NEWJOB`!** If a `Waitlist` task or `KEYRUPT` ISR spawned a higher-priority job, the Interpreter yields cleanly via `CHANG2`—storing **`-LOC` (negative!)** into the suspended Core Set's `LOC` field (`EXECUTIVE.agc` line 79) so when the `Executive` later swaps that job back in (`ENDPRCHG` line 271), it sees `LOC <= 0`, complements it back to positive, and jumps to **`INTRSM`** (`INTERPRETER.agc` line 56), restoring the full `VM` state mid-equation without losing a single intermediate value in `MPAC`, `MODE`, or the `VAC` pushdown stack!

## Knowledge Graph Links

- **Related Notes:** [[Interpreter Pushdown Stack and Vector Opcodes]] | [[Native vs Interpretive Execution Tradeoffs]] | [[Executive Priority Job Scheduler]]
- **Annotated Code:** [[Interpreter - Overview]] | [[Interpreter - Dispatch and Stack]]
