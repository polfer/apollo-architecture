---
title: Interpreter - Dispatch and Stack
aliases:
  - DANZIG and NEWOPS
  - Interpretive Pushdown Stack
tags:
  - apollo
  - agc
  - luminary099
  - interpreter
  - stack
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

# Interpreter - Dispatch and Stack

**Navigation:** [[Annotated Source Code Index]] | Prev: [[Interpreter - Overview]] | Next: [[Alarm Handling - Overview]]
**Related Chapters & KG:** [[Chapter 07 - Software Architecture]] | [[Interpreter Pushdown Stack and Vector Opcodes]] | [[Native vs Interpretive Execution Tradeoffs]]
**References:** [[REF-LUM-002]] | [[REF-AGC-007]] | [[REF-AGC-002]]

## Routine Metadata

| Field | Value |
| :--- | :--- |
| **Original Filename** | `INTERPRETER.agc` |
| **Software Version** | `Luminary 1A` (Revision `099`, Apollo 11 LM; `2021112-061`) |
| **Routine / Symbol** | `DANZIG`, `NOIBNKSW`, `NEWOPS`, `OPJUMP`, `DIRADRES`, `PUSHUP`, `DOSTORE`, `PDDL`, `PDVL`, `PUSH` |
| **Source Line Range** | Lines `83`–`162` (`DANZIG`–`ITR10`), `234`–`264` (`PUSHUP`), `408`–`451` (`STADR`/`DOSTORE`), `561`–`640` (`PDDL`/`PDVL`), `2426`–`2450` (`PUSH`) |
| **Original Listing Page** | Pages `1003`–`1005`, `1008`, `1014`–`1015`, `1020`–`1021`, `1075` |
| **Upstream Permalink** | https://github.com/virtualagc/virtualagc/blob/master/Luminary099/INTERPRETER.agc#L85 |
| **Local Original File** | [INTERPRETER.agc](../../../reference/source/agc/virtualagc-Luminary099/INTERPRETER.agc) |
| **Purpose** | Fetches and unpacks paired 7-bit interpretive opcodes or 1-word store instructions (`DANZIG`/`NEWOPS`), resolves direct/indexed/stack operands (`DIRADRES`/`INDEX`/`PUSHUP`), and manages the VAC-resident pushdown stack (`PDDL`, `PDVL`, `PUSH`, `STADR`). |
| **Inputs** | Instruction stream at `LOC`, pending right-hand opcode in `EDOP`, pushdown pointer `PUSHLOC`, VAC base `FIXLOC`, and `MODE`. |
| **Outputs** | Decoded `ADDRWD` + switched `EBANK`/`FBANK` before jumping to micro-handler, or updated `PUSHLOC` and stack words on push/pop operations. |
| **Registers Affected** | `A`, `L`, `Q`, `CYR` (hardware right-shift register), `EBANK`, `FBANK`, `BBANK`. |
| **Memory Effects** | Mutates `LOC`, `EDOP`, `ADDRWD`, `PUSHLOC`, `MPAC`–`MPAC+6`, `MODE`, and VAC stack words `[FIXLOC..FIXLOC+35D]`. |
| **Calling Conventions** | Nearly every interpretive opcode ends with `TCF DANZIG` (restoring `BANKSET` -> `BBANK` and checking `EDOP`/`NEWJOB`) or `TCF NOIBNKSW` when `BBANK` was undisturbed. |
| **Execution Constraints** | Cooperative preemption (`CCS NEWJOB; TCF CHANG2`) occurs **only between opcode pairs** (`EDOP == 0`), never mid-pair, avoiding saving `EDOP` across job swaps! |
| **Callers / Callees** | **Callers:** `INTPRET`, `INTRSM`, all arithmetic/vector interpretive ops. **Callees:** `CHANG2` ([[Executive - Priority Handling]]), `INDJUMP`, `MISCJUMP`, `UNAJUMP`, `STORJUMP`. |

---

## Verbatim Assembly Excerpt (`DANZIG`, `NEWOPS`, `PUSHUP`, & `PUSH`)

```agc
0085: DANZIG		CA	BANKSET			# SET BBANK BEFORE TESTING NEWJOB SO THAT
0086: 		TS 	BBANK			# IT MAY BE SAVED DIRECTLY BY CHANJOB.
0087: 
0088: NOIBNKSW	CCS	EDOP			# SEE IF AN ORDER CODE IS LEFT OVER FROM
0089: 		TCF	OPJUMP			# THE LAST PAIR RETRIEVED.  IF SO, EXECUTE.
0090: 						# EDOP IS SET TO ZERO ON ITS RE-EDITING.
0091: 
0092: 		CCS	NEWJOB			# SEE IF A JOB OF HIGHER PRIORITY IS
0093: 		TCF	CHANG2			# PRESENT, AND IF SO, CHANGE JOBS.
0094: 
0095: 		INCR	LOC			# ADVANCE THE LOCATION COUNTER.
0096: 
0097: # ITRACE (1) REFERS TO "NEWOPS".
0098: NEWOPS		INDEX	LOC			# ENTRY TO BEGIN BY PICKING OP CODE PAIR.
0099: 		CA	0			# MAY BE AN OPCODE PAIR OR A STORE CODE.
0100: 		CCS	A			# TEST SIGN AND GET DABS(A).
0101: 		TCF	DOSTORE			# PROCESS STORE CODE.
0102: 
0103: LOW7		OCT	177
0104: 
0105: 		TS	EDOP			# OP CODE PAIR.  LEAVE THE OTHER IN EDOP
0106: 		MASK	LOW7			# WHERE CCS EDOP WILL HONOR IT NEXT.
0107: 
0108: OPJUMP		TS	CYR			# LOWWD ENTERS HERE IF A RIGHT-HAND OP
0109: 		CCS	CYR			# CODE IS TO BE PROCESSED.  TEST PREFICES.
0110: 		TCF	OPJUMP2			# TEST SECOND PREFIX BIT.
0111: 
0112: 		TCF	EXIT			# +0 OP CODE IS EXIT.
```

And the stack-popping `PUSHUP` (`lines 234`–`264`) and `PUSH` (`lines 2426`–`2450`):

```agc
0234: PUSHUP		CAF	OCT23		# IF THE LOW 5 BITS OF CYR ARE LESS THAN
0235: 		MASK	CYR		# 20, THIS OP REQUIRES SPECIAL ATTENTION.
0236: 		AD	-OCT10		# (NO -0).
0237: 		CCS	A
0238: 		TCF	REGUP		# FOR ALL CODES GREATER THAN OCT 7.
...
0248: 		INDEX	MODE		# FOR VXSC AND V/SC WE WANT THE REQUIRED
0249: 		CS	REVCNT		# PUSHLOC DECREMENT WITHOUT CHANGING THE
0250: 		TCF	REGUP 	+2	# MODE AT THIS TIME.
0251: 
0252: REGUP		INDEX	MODE		# MOST ALL OP CODES PUSHUP HERE.
0253: 		CS	NO.WDS
0254:  +2		ADS	PUSHLOC
0255: 		TS	ADDRWD
0256: ITR14		INDEX	CYR
0257: 		7	INDJUMP -1	# (THE INDEX MAKES THIS A TCF.)
...
0259: 		OCT	2		# REVERSE PUSHUP DECREMENT. VECTOR TAKES 2
0260: REVCNT		OCT	6		# WORDS, SCALAR TAKES 6.
0261: 		OCT	6
0262: NO.WDS		OCT	2		# CONVENTIONAL DECREMENT IS 6 WORDS VECTOR
0263: OCTAL3		OCT	3		# 2 IN DP, AND 3 IN TP.
0264: 		OCT	6
```

## Architectural Commentary

1. **Negative Words = Opcode Pairs, Positive Words = Store Codes (`lines 98`–`106`):** Every interpretive opcode pair is stored in core rope **ones-complemented** (negative!), whereas store instructions (`STORE`, `STODL`, `STOVL`, `STCALL`) are positive! `CCS A` at line `100` separates them in one instruction:
   - If `A > 0` -> `TCF DOSTORE` (`lines 415`–`422`), dispatching via `STORJUMP` on bits `12`–`14`.
   - If `A < 0`, `CCS A` computes the diminished absolute value `DABS(A) = |A| - 1` in `A` and skips to line `105` (`TS EDOP`; `LOW7 OCT 177` at line `103` occupies the unreachable `+0` branch slot).
   - `EDOP` (`0023₈` in `ERASABLE_ASSIGNMENTS.agc`) is a **hardware editing register**: writing a 15-bit word to `EDOP` (`TS EDOP`) automatically right-shifts the stored value by **7 bits** (`(val >> 7) & 0177₈`), placing the second 7-bit opcode into `EDOP` while `A` retains the full word. `MASK LOW7` (`line 106`) extracts the first 7-bit opcode (`bits 1`–`7`) and dispatches it via `OPJUMP` (`TS CYR`, rotating bit 0 into bit 14 to test the prefix bit with `CCS CYR`).
   - When the first operation finishes and branches to `DANZIG` -> `NOIBNKSW` (`line 88`), `CCS EDOP` detects the pending second opcode (`> 0`), reads and **re-edits `EDOP`** back to `0` (`EDOP >> 7 == 0`, per line `90`: `# EDOP IS SET TO ZERO ON ITS RE-EDITING`), and dispatches that second opcode through `OPJUMP`. Separately, `STADR` (`lines 408`–`413`) handles store codes preceded by push-up (`STADR`), which are stored complemented so `NEWOPS` dispatches them as opcodes first.
2. **Implicit Stack Pop (`DIRADRES` -> `PUSHUP`):** Notice how interpretive assembly avoids explicit `POP` instructions. When an instruction needs an operand, `DIRADRES` (`lines 121`–`124`) peeks at the next word in `LOC + 1`:
   - If the next word is an address (`< 0` complemented by `CS 1` -> `CCS A` skips `TCF PUSHUP`), `DIRADRES` consumes it into `ADDRWD` and advances `LOC`.
   - If the next word is *another opcode* (`> 0` after `CS 1`), `LOC` is **not** incremented and control branches to `PUSHUP`, which pops `2` (DP), `3` (TP), or `6` (vector) words from `PUSHLOC` and hands that stack slot as `ADDRWD` to `INDJUMP`!
   - Even subtler: `VXSC` (vector × scalar) and `V/SC` (vector ÷ scalar) pop the *opposite* size (`REVCNT`: if `MODE == -1` vector, pop `2` words for scalar; if `MODE == 0` DP scalar, pop `6` words for vector)!
3. **Indexed Jump-Table Dispatch (`ITR14`, line `257`):** Lines `144`, `155`, `162`, and `257` execute `INDEX CYR; 7 INDJUMP -1`. Because `CYR` holds the shifted opcode index in its lower bits, `INDEX CYR` adds that index to the `7 INDJUMP -1` word to synthesize the exact `TCF INDJUMP + op` jump directly in two instructions without a branch chain or lookup loop.

Proceed to [[Alarm Handling - Overview]].
