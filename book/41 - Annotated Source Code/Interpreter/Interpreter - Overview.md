---
title: Interpreter - Overview
aliases:
  - Luminary099 INTERPRETER Overview
  - AGC Mathematical Interpreter Overview
tags:
  - apollo
  - agc
  - luminary099
  - interpreter
  - virtual-machine
  - annotated-source
type: annotated-source
chapter: null
section: 41 - Annotated Source Code
systems:
  - AGC
  - PGNCS
  - Apollo-LM
status: verified
---

# Interpreter - Overview

**Navigation:** [[Annotated Source Code Index]] | Prev: [[Waitlist - Task Registration and Timing]] | Next: [[Interpreter - Dispatch and Stack]]
**Related Chapters & KG:** [[Chapter 07 - Software Architecture]] | [[The Mathematical Interpreter Virtual Machine]] | [[AGC Mathematical Interpreter]]
**References:** [[REF-LUM-002]] | [[REF-AGC-007]] | [[REF-AGC-002]]

## Routine Metadata

| Field | Value |
| :--- | :--- |
| **Original Filename** | `INTERPRETER.agc` |
| **Software Version** | `Luminary 1A` (Revision `099`, Apollo 11 LM; `2021112-061`) |
| **Routine / Symbol** | `INTPRET`, `INTRSM`, `DLOAD`, `SLOAD2`, `NEWMODE`, `EXIT`, `INDJUMP`, `MISCJUMP`, `UNAJUMP` |
| **Source Line Range** | Lines `54`–`86` (`INTPRET`–`DANZIG`), `309`–`388` (jump tables), `766`–`769` (`EXIT`) |
| **Original Listing Page** | Pages `1002`–`1003`, `1011`–`1013`, `1025` |
| **Upstream Permalink** | https://github.com/virtualagc/virtualagc/blob/master/Luminary099/INTERPRETER.agc#L54 |
| **Local Original File** | [INTERPRETER.agc](../../../reference/source/agc/virtualagc-Luminary099/INTERPRETER.agc) ([chrislgarry mirror](../../../reference/source/agc/Luminary099/INTERPRETER.agc)) |
| **Purpose** | Provides a compact bytecode-style virtual machine for double-precision (`28-bit + sign`), triple-precision (`42-bit + sign`), and 3D vector/matrix arithmetic on top of the 15-bit native Block II AGC hardware. |
| **Inputs** | Inline stream of packed interpretive opcodes, store codes, and operand addresses immediately following `TC INTPRET` (or resumed at `LOC` via `INTRSM`). |
| **Outputs** | Arithmetic results in `MPAC` (`MPAC`..`MPAC+6`), stack values in VAC work area (`FIXLOC`..`PUSHLOC`), and `EXIT` returning to native AGC instructions at `LOC + 1` with caller's `BBANK` restored. |
| **Registers Affected** | `A`, `L`, `Q`, `FBANK`, `EBANK`, `BBANK`, `CYR`, `Z` (does **not** switch `SUPERBNK`). |
| **Memory Effects** | Mutates `LOC`, `BANKSET`, `INTBIT15`, `EDOP`, `ADDRWD`, `POLISH`, `INDEXLOC`, `MODE` (`-1` = vector, `0` = DP, `+1` = TP), `MPAC`–`MPAC+6`, `PUSHLOC`, `OVFIND`, `QPRET`, and target erasable operands. |
| **Calling Conventions** | Entered from any `FINDVAC` job via `TC INTPRET` followed immediately by interpretive opcodes (`VLOAD`, `MXV`, `DLOAD`, `STORE`, etc.) and terminated by `EXIT` (or `RVQ` for interpretive subroutines). |
| **Execution Constraints** | Must run in a job holding a valid `VAC` area (`FIXLOC` set); cannot switch superbanks (`INTBIT15` restricts cross-bank references to the same `BIT15` half of fixed memory); yields cooperatively to higher-priority jobs at `DANZIG` (`CCS NEWJOB; TCF CHANG2`). |
| **Callers / Callees** | **Callers:** `P63LM`, `IGNALG`, `LUNLAND`, `QUADGUID`, `SERVICER`, `P20`–`P40`. **Callees:** `CHANG2` ([[Executive - Priority Handling]]), `MATRXJOB`/`VXM`/`MXV`, `SQRT`/`SINE`/`COSINE`. |

---

## Architecture & Source Excerpt (`INTPRET`, `INTRSM`, & `EXIT`)

Native Block II AGC instructions operate on 15-bit single-precision integers/fractions. Implementing 3D orbital mechanics, Kalman filters, and powered-descent guidance purely in native assembly would exhaust fixed core rope memory. Hal Laning's **Mathematical Interpreter** (`INTERPRETER.agc`, pp. `1002`–`1094`) solves this by packing **two 7-bit interpretive opcodes per 15-bit AGC word** and exposing a 7-word Multi-Purpose Accumulator (`MPAC`) with hardware-transparent `EBANK`/`FBANK` switching and a pushdown stack inside the job's `VAC` area:

```agc
0051: 		BLOCK	03
0052: 		
0053: 		COUNT*	$$/INTER
0054: INTPRET		RELINT
0055: 		EXTEND				# SET LOC TO THE WORD FOLLOWING THE TC.
0056: 		QXCH	LOC
0057: 		
0058:  +2		CA	BBANK			# INTERPRETIVE BRANCHES FINISH HERE.
0059: 		TS	BANKSET
0060: 		MASK	BIT15			# GET 15TH BIT FOR INDEXABLE ADDRESSES.
0061: 		TS	INTBIT15
0062: 
0063: 		TS	EDOP			# MAKE SURE NO INSTRUCTIONS LEFT OVER
0064: 
0065: 		TCF	NEWOPS			# PICK UP OP CODE PAIR AND BEGIN.
0066: 
0067: INTRSM		LXCH	BBANK			# RESUME SUSPENDED INTERPRETIVE JOB
0068: 		TCF	INTPRET +3
...
0766: EXIT		CA	BANKSET		# RESTORE USER'S BANK SETTING, AND LEAVE
0767: 		TS	BBANK		# INTERPRETIVE MODE.
0768: 		INDEX	LOC
0769: 		TC	1
```

## Architectural Commentary

1. **Zero-Overhead Mode Switch (`TC INTPRET` / `EXIT`):** Entering the VM takes only 7 native instructions (`lines 54–65`): `QXCH LOC` captures the address of the first interpretive word right after `TC INTPRET`, `BANKSET` records the caller's `EBANK`/`FBANK` pair, `INTBIT15` captures bit 15 of `FBANK` (fixing the 16K half-bank window), and `EDOP` is cleared. Returning to native assembly (`EXIT`, lines `766`–`769`) restores `BBANK` from `BANKSET` and executes `INDEX LOC; TC 1` — branching directly to the native instruction immediately following the `EXIT` opcode!
2. **Three-Word `MPAC` Layout (`MODE` = `-1`, `0`, `+1`):**
   - `MODE = 0` (**Double Precision**): `MPAC, MPAC+1` (`28` magnitude bits + sign); `MPAC+2` zeroed (`line 76`).
   - `MODE = +1` (**Triple Precision**): `MPAC, MPAC+1, MPAC+2` (`42` magnitude bits + sign).
   - `MODE = -1` (**3D Vector**): Three double-precision components at `MPAC,+1` (`X`), `MPAC+3,+4` (`Y`), and `MPAC+5,+6` (`Z`) — leaving `MPAC+2` unused between `X` and `Y`.
3. **Three Instruction Classes (`INDJUMP`, `MISCJUMP`, `UNAJUMP`):**
   - `INDJUMP` (`lines 309`–`343`, 32 slots): Addressable/stackable operations (`VLOAD`, `TAD`, `VXSC`, `DLOAD`, `V/SC`, `PDDL`, `MXV`, `PDVL`, `VXM`, `DMPR`, `DDV`, `VAD`, `VSU`, `DOT`, `VXV`, `DAD`, `DSU`, `SETPD`, etc.).
   - `MISCJUMP` (`lines 350`–`366`, 16 slots): 15-bit-address index/branch/call ops (`AXT`, `AXC`, `LXA`, `SXA`, `INCR`, `TIX`, `BZE/GOTO`, `BPL/BMN`, `CALL/ITA`, `BOV(B)`).
   - `UNAJUMP` (`lines 373`–`388`, 16 slots): Zero-address unary/stack ops (`EXIT` = `00`, `SQRT`, `SINE`, `COSINE`, `ARCSIN`, `ARCCOS`, `DSQ`, `ROUND`, `COMP`, `VDEF`, `UNIT`, `ABVALABS`, `VSQ`, `STADR`, `RVQ`, `PUSH`), plus short shifts (`SHORTT`, `SHORTV`).
4. **Superbank Limitation (`line 48`):** Because `BBANK` only carries `EBANK` and `FBANK` (not `SUPERBNK`), the Interpreter cannot switch superbanks on its own; interpretive code in high banks (`FBANK` bit 15 = `1`) and low banks (`BIT15 = 0`) cannot call across that boundary.

Proceed to [[Interpreter - Dispatch and Stack]].
