---
title: Interpreter Pushdown Stack and Vector Opcodes
aliases:
  - Interpreter Pushdown Stack
  - Interpreter Vector Opcodes
tags:
  - apollo
  - software-architecture
  - interpreter
  - stack
  - opcodes
type: technical-note
chapter: 7
section: 07 - Software Architecture
systems:
  - AGC
status: verified
order: 4
prev: "[[The Mathematical Interpreter Virtual Machine]]"
next: "[[Native vs Interpretive Execution Tradeoffs]]"
sources:
  - REF-ARCH-001
  - REF-AGC-007
  - REF-ISA-002
  - REF-MEM-001
---

# Interpreter Pushdown Stack and Vector Opcodes

**Navigation:** [[Table of Contents]] | [[Chapter 07 - Software Architecture]] | Prev: [[The Mathematical Interpreter Virtual Machine]] | Next: [[Native vs Interpretive Execution Tradeoffs]]
**Related:** [[The Mathematical Interpreter Virtual Machine]] | [[Native vs Interpretive Execution Tradeoffs]] | [[Vector Matrix Math and Numerical Error]] | [[VAC Area]]
**Sources & Docs:** [[REF-ARCH-001]] | [[REF-AGC-007]] | [[REF-ISA-002]] | [[REF-MEM-001]] | [INTERPRETER.agc](../../reference/source/agc/Luminary099/INTERPRETER.agc) | [Pass.c](../../reference/source/virtualagc/yaYUL/Pass.c)

---

If `MPAC` was the Mathematical Interpreter's accumulator, the **`44`-word `VAC` (Vector Accumulator) area** was its private stack frame and register file. Without a stack, evaluating a nested vector expression like $(\mathbf{a} \times \mathbf{b}) \cdot (\mathbf{c} - \mathbf{d})$ would force the programmer to allocate named temporary RAM variables for every intermediate vector—quickly exhausting the `AGC`'s `2,048` words of Erasable memory. Instead, the Interpreter gave each interpretive job a private **pushdown list (`PUSHLOC`)**, **two 15-bit index registers (`X1`, `X2`)**, **two shift registers (`S1`, `S2`)**, and a **subroutine return address (`QPRET`)** inside its `VAC` area (`ERASABLE_ASSIGNMENTS.agc` lines 144–150, 434–443, [[REF-MEM-001]]).

## Anatomy of a `44`-Word `VAC` Work Area

Each of the `5` statically allocated `VAC` areas (`VAC1`–`VAC5`) consists of `1` allocation flag (`VACnUSE`, `+1` = free, `+0` = in use) followed by **`43` working words (`0`–`42D` relative to `FIXLOC`)**:

| Offset from `FIXLOC` (Dec) | Symbol | Width | Role in Interpretive Execution |
| :---: | :--- | :---: | :--- |
| **`0` – `33`** | *(Pushdown List)* | `34` words | Upward-growing stack addressed by `PUSHLOC` (`2` words per DP scalar, `3` per TP scalar, `6` per 3D vector!) |
| **`34` – `35`** | `LVSQUARE` | `2` words | Intermediate $\|\mathbf{v}\|^2$ workspace for `ABVAL` and `UNIT` |
| **`36` – `37`** | `LV` | `2` words | Intermediate $\|\mathbf{v}\|$ workspace for `UNIT` |
| **`38`** | `X1` | `1` word | Interpreter index register `1` (modified by `AXT,1`, `LXA,1`, `INCR,1`, `TIX,1`, `*,1`) |
| **`39`** | `X2` | `1` word | Interpreter index register `2` |
| **`40` – `41`** | `S1`, `S2` | `2` words | Step / auxiliary count registers |
| **`42`** | `QPRET` | `1` word | Interpreter subroutine return address (saved by `CALL`, returned via `RVQ`!) |

Notice the clever placement of **`QPRET` at offset `42D`**: when a basic `NOVAC` job didn't have a `VAC` area, `NOVAC` set `FAKEPRET = MPAC+6 - QPRET` (`EXECUTIVE.agc` line 126) so its Core Set's `MPAC+6` word doubled as a pseudo-`QPRET` if needed! Meanwhile, for a normal `FINDVAC` job, `PUSHLOC` started at `FIXLOC` (offset `0`) and grew upward by `+2` (DP), `+3` (TP), or `+6` (Vector) whenever **`PUSH`**, **`PDDL`** (Push Down & Double Load), or **`PDVL`** (Push Down & Vector Load) executed (`INTERPRETER.agc` lines 248–253, 550–628, [[REF-ARCH-001]]).

## Implicit Push-Up (Pop) Mechanics

How did an instruction know whether to read its operand from memory or pop it from the pushdown stack? Look at `DIRADRES` and `PUSHUP` (`INTERPRETER.agc` lines 110–113, 209–254, [[REF-ARCH-001]]):
- Every address-taking Interpreter opcode checks the **next word after the opcode pair** (`CS 1; CCS A`):
  - If the word has **`bit 15 == 0`** (positive), it is an **explicit operand address** (which may be a `VAC`-relative offset `< 45D`, a banked erasable `ECADR`, or a fixed `CADR`). `LOC` advances past it and sets `ADDRWD`.
  - If the word has **`bit 15 == 1`** (negative—meaning the *next* packed opcode pair has already arrived!), **no address was supplied**, so the Interpreter branches to **`PUSHUP`**, which decrements `PUSHLOC` by `2` (DP), `3` (TP), or `6` (Vector) according to `MODE` and points `ADDRWD` straight at the popped stack top!
- Look closely at `VXSC` (Vector × Scalar) and `V/SC` (Vector ÷ Scalar) (`lines 214–216, 237–239`): if `MPAC` currently holds a **Vector** (`MODE = -1`), `VXSC` with no operand knows it needs a **Scalar** from the stack (`REVCNT` decrements `PUSHLOC` by `2` words instead of `6`!), whereas if `MPAC` holds a **Scalar** (`MODE = 0`), `VXSC` pops a **Vector** (`6` words)!

> [!EXAMPLE]
> **Worked Stack Evaluation of $(\mathbf{a} \times \mathbf{b}) \cdot (\mathbf{c} - \mathbf{d})$ in Interpreter Assembly:**
> ```text
>         VLOAD   A_VEC           # MPAC = A (Vector, 6 words)
>         VXV     B_VEC           # MPAC = A x B (Vector)
>         PDVL    C_VEC           # Push (A x B) onto stack (+6 words); MPAC = C
>         VSU     D_VEC           # MPAC = C - D (Vector)
>         DOT                     # No operand -> PUSHUP pops (A x B) (-6 words)!
>                                 # Computes (C - D) . (A x B) -> TP scalar in MPAC!
> ```
> In just **7 words of Core Rope** (3 opcode words + 4 address words), the `AGC` evaluated a 3D triple scalar product across 28-bit double-precision vectors with zero named temporary variables!

## Summary of Major Interpreter Opcode Families

Verified directly against `INTERPRETER.agc` jump tables (`INDJUMP`, `MISCJUMP`, `UNAJUMP`, `STORJUMP`, lines 298–441, [[REF-ARCH-001]]) and `yaYUL/Pass.c` (lines 546–760, [[REF-ISA-002]]):

| Class | Representative Opcodes | Key Operations |
| :--- | :--- | :--- |
| **Load & Push** | `SLOAD`, `DLOAD`, `TLOAD`, `VLOAD`, `PDDL`, `PDVL`, `PUSH`, `SSP`, `SETPD` | Load SP/DP/TP/Vector into `MPAC`; push `MPAC` onto stack (`PUSHLOC`) |
| **Store Codes** (`bit 15 = 0`) | `STORE`, `STODL`, `STOVL`, `STCALL` (with `,1` / `,2` index forms) | Store `MPAC` (DP, TP, or Vector per `MODE`) and optionally reload DP/Vector or call sub |
| **DP / TP Scalar Math** | `DAD`, `DSU`, `BDSU`, `TAD`, `DMP`, `DMPR`, `DDV`, `BDDV`, `DSQ`, `ROUND`, `SIGN`, `NORM`, `SL`/`SR` | `42`-bit TP products (`DMP`), rounded DP (`DMPR`), DP divide (`DDV`), shifts `1..4` |
| **Vector & Matrix** | `VAD`, `VSU`, `BVSU`, `VXSC`, `V/SC`, `DOT`, `VXV`, `VPROJ`, `MXV`, `VXM`, `ABVAL`, `VSQ`, `UNIT`, `VDEF` | 3D DP vectors & `3×3` matrix-vector multiplies (`MXV`, `VXM`), `UNIT` normalization |
| **Trig & Transcendental** | `SIN`, `COS`, `ASIN`, `ACOS`, `SQRT`, `COMP`, `ABS` | Unary `MPAC` transforms (`SIN`/`COS` in revolutions!) |
| **Control, Index & Flags** | `GOTO`, `CALL`, `RTB`, `RVQ`, `EXIT`, `BPL`, `BMN`, `BZE`, `BHIZ`, `BOV`, `BOVB`, `CGOTO`, `CCALL`, `AXT,1/2`, `TIX,1/2`, `SET`/`CLR`/`BON`/`BOF` | Subroutines via `QPRET`, `RTB` ("Return to Basic" helper!), `15`-bit `FLAGWORD` bit-tests & branches |

Notice **`RTB`** (`Return to Basic`): whenever an interpretive sequence needed a specialized native subroutine (like `POLY` polynomial evaluation or `LOADTIME` reading `TIME2/TIME1`), `RTB` jumped out to native assembly and returned cleanly into the Interpreter stream afterward (`RTB_OP_CODES.agc`, [[REF-AGC-002]]).

## Knowledge Graph Links

- **Related Notes:** [[The Mathematical Interpreter Virtual Machine]] | [[Native vs Interpretive Execution Tradeoffs]] | [[Vector Matrix Math and Numerical Error]]
- **Annotated Code:** [[Interpreter - Dispatch and Stack]]
