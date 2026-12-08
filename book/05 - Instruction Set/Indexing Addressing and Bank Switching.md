---
title: Indexing Addressing and Bank Switching
aliases:
  - AGC Indexing and Bank Switching
  - INDEX and BANKCALL
tags:
  - apollo
  - instruction-set
  - indexing
  - bank-switching
  - addressing
type: technical-note
chapter: 5
section: 05 - Instruction Set
systems:
  - AGC
status: verified
order: 4
prev: "[[The EXTEND Bit and Extended Instructions]]"
next: "[[Subroutine Calls Branching and Interrupt Control]]"
sources:
  - REF-ISA-001
  - REF-ISA-002
  - REF-MEM-001
  - REF-HW-002
---

# Indexing, Addressing, and Bank Switching

**Navigation:** [[Table of Contents]] | [[Chapter 05 - Instruction Set]] | Prev: [[The EXTEND Bit and Extended Instructions]] | Next: [[Subroutine Calls Branching and Interrupt Control]]
**Related:** [[Memory Banking EB FB BB and Superbank]] | [[The EXTEND Bit and Extended Instructions]] | [[Subroutine Calls Branching and Interrupt Control]] | [[AGC Instruction - INDEX]]
**Sources & Docs:** [[REF-ISA-001]] | [[REF-ISA-002]] | [[REF-MEM-001]] | [[REF-HW-002]] | [INTER-BANK_COMMUNICATION.agc](../../reference/source/agc/Luminary099/INTER-BANK_COMMUNICATION.agc) | [agc_engine.c](../../reference/source/virtualagc/yaAGC/agc_engine.c)

---

Look through `Luminary099` and you will find neither a dedicated `load indirect` (`LDR R0, [R1]`) instruction nor a `call far` (`CALL seg:off`) hardware opcode. Yet the `AGC` routinely traversed arrays, dereferenced `Core Set` job pointers, dispatched jump tables, and called subroutines across `36` Fixed ROM banks and `8` Erasable RAM banks. It accomplished all of this with two mechanisms: **the `INDEX` instruction** and **cooperative Fixed-Fixed trampoline routines (`BANKCALL`, `SWCALL`, `POSTJUMP`, `SUPDACAL`)**.

## How `INDEX` Works: Whole-Word Instruction Addition

The `AGC`'s **`INDEX K`** instruction (`50xxx₈` basic for `10`-bit erasable `K`; `EXTEND; 5xxxx₈` extended for `12`-bit any-memory `K`) is far more powerful—and more dangerous if misused—than a modern array-index register:

1. `INDEX K` reads the `15`-bit word at address `K` into the internal `IndexValue` register (`B`).
2. When the CPU fetches the **immediately following instruction word `W`** from memory, hardware computes the **1's-complement sum** (`agc_engine.c` lines 2472–2474, [[REF-HW-002]]):

$$W_{\text{effective}} = \text{OverflowCorrected}\big(\text{SignExtend}(\text{IndexValue}) +_{1\text{'s}} \text{SignExtend}(W)\big)$$

3. The CPU then **decodes and executes $W_{\text{effective}}$** instead of $W$, clearing `IndexValue` back to `0` afterward!

Because the index value adds to the **entire 15-bit instruction word** (not merely its 12-bit address field!), `INDEX` enabled three distinct idioms across `Luminary099`:

### Idiom 1: Classic Array Indexing (`INDEX i; CA TABLE`)
If `TABLE` is at `2100₈`, `CA TABLE` encodes `32100₈`. If `IDX` holds `+3` (`00003₈`):
$$\text{INDEX IDX} \implies W_{\text{eff}} = 32100_8 + 00003_8 = 32103_8 \implies \text{CA 2103}$$

### Idiom 2: Pointer Dereferencing (`INDEX PTR; CA 0`)
Because `CA 0` encodes `30000₈` (opcode `3`, address `0000`), adding any `12`-bit pointer stored in `PTR` (say `1425₈`) yields `31425₈` (**`CA 1425`**)! You see this pattern everywhere in `EXECUTIVE.agc` (`INDEX LOCCTR; CCS PRIORITY`) and `INTERPRETER.agc` (`INDEX ADDRWD; DCA 0`).

### Idiom 3: Opcode Modification!
Because `IndexValue` adds to **all 15 bits**, a constant in bits `15..13` can transform one opcode into another! Look at `INTERPRETER.agc` lines 774–780 (`[[REF-ARCH-001]]`):
- In `Luminary099/INTERPRETER.agc` (lines 774–781, [[REF-ARCH-001]]), `VSU` loads `BIT15` (`40000₈`) and adds it into `ADDRWD` (`base_addr`), while `VAD` loads `PRIO30` (`30000₈`) and adds it into `ADDRWD`. Both routines then execute `EXTEND; INDEX ADDRWD; READ HISCALAR` (`00003₈` under `EXTEND`, where `3₈ = 2 + 1`):
  - For `VSU`, `40000₈ + base_addr + 00003₈ = 40000₈ + (base_addr + 2) + 1`, which decodes under `EXTEND` as **`DCS (base_addr + 2)`** (accounting for `DCS`'s `K+1` operand encoding).
  - For `VAD`, `30000₈ + base_addr + 00003₈ = 30000₈ + (base_addr + 2) + 1`, which decodes under `EXTEND` as **`DCA (base_addr + 2)`**.
  That single instruction-synthesis trick saved dozens of ROM words across the `X`, `Y`, and `Z` vector component paths.

> [!WARNING]
> **Chaining `INDEX` Instructions:** Each `INDEX` clears `IndexValue` immediately after fetching the next instruction, *unless* that next instruction is itself another `INDEX`. Because `State->IndexValue` is added to the second `INDEX` word during its fetch (`*WhereWord + IndexValue`), **`INDEX A; INDEX B` indexes which address `B` reads** before replacing `IndexValue` with `Mem[B_eff]` (`agc_engine.c` lines 2472–2474, 2569, 2852–2894). Note also that basic `INDEX` clears `ExtraCode`; only `EXTEND; INDEX K` sets `KeepExtraCode = 1` so the target instruction runs extended.

## Cross-Bank Calls and `INTER-BANK_COMMUNICATION.agc`

Switching `EB` (`EBANK`), `FB` (`FBANK`), or `BB` (`BBANK`) directly is trivial (`CA NEWBANK; TS FBANK`), **except for one fatal catch**: the moment `CA` or `TS FBANK` executes inside Switched Fixed memory (`2000`–`3777₈`), the very next instruction fetch from `Z + 1` comes out of the **new** bank—so code in Bank A vanishes out from under the program counter mid-function!

MIT solved cross-bank calls by placing small **bank-switching trampolines** inside Fixed-Fixed ROM (`BLOCK 02`, addresses `4000`–`5777₈`, which remain mapped regardless of `FB`) (`INTER-BANK_COMMUNICATION.agc`, [[REF-MEM-001]]):

```mermaid
sequenceDiagram
    participant Caller as "Caller in Fixed Bank 12 (2000-3777)"
    participant Tramp as "BANKCALL in Fixed-Fixed (Bank 02)"
    participant Target as "Callee in Fixed Bank 24 (2000-3777)"

    Caller->>Tramp: "TC BANKCALL (Q = return_ptr); word at Q = CADR(Target)"
    Note over Tramp: "Save A,L in BUF2; fetch CADR via INDEX Q; INCR Q"
    Tramp->>Tramp: "TS L; LXCH FBANK (L now holds Caller FBANK!)"
    Tramp->>Tramp: "MASK LOW10 -> XCH Q (A,L = DP return addr+FBANK); DXCH BUF2"
    Tramp->>Target: "INDEX Q; TC 10000 (Sets Q = SWRETURN, jumps to Target)"
    Target-->>Tramp: "TC Q -> jumps to SWRETURN in Fixed-Fixed"
    Tramp->>Caller: "Restore Caller FBANK from BUF2+1; TC BUF2 (return!)"
```

Look closely at the elegance of `BANKCALL` (`INTER-BANK_COMMUNICATION.agc` lines 36–54, [[REF-MEM-001]]):
1. Caller writes:
   ```text
   TC    BANKCALL
   CADR  TARGET_SUB     # 15-bit pseudo-address: FB in bits 15..11, offset in bits 10..1
   # Return resumes here with A and L preserved!
   ```
2. `BANKCALL` saves incoming `(A, L)` in `BUF2`, reads the `CADR` via `INDEX Q; CA 0`, increments `Q` past the `CADR`, switches `FBANK` (`LXCH FBANK`), packs the caller's old `FBANK` + return offset into `BUF2`/`BUF2+1`, restores `(A, L)` via `DXCH BUF2`, and executes `INDEX Q; TC 10000`. In `YUL`, bare numeric constants without a `D` suffix are **octal** (`GetOctOrDec.c`, [[REF-ISA-002]]), and `10000₈` is the pseudo-address whose `S`-register field (`SReg`) is **`02000₈`** (`PseudoToStruct` in `PseudoToSegmented.c` lines 123, 131–132)—the base of Switched Fixed memory (`2000`–`3777₈`)! Adding the 10-bit offset `0000`–`1777₈` from `Q` via `INDEX Q` therefore forms `TC (2000 + offset)`, jumping directly into the newly selected Fixed bank while setting `Q` to `SWRETURN`.

Also note **`POSTJUMP`** / **`BANKJUMP`** (unconditional cross-bank tail jump without saving return) and **`SUPDACAL`** (reading a single data word across **Superbanks `30`–`43₈`** by saving `FBANK` + `SUPERBNK`, switching `CH07` under `INHINT`, reading via `INDEX L; CA 10000`, and restoring `CH07` + `RELINT`).

## Knowledge Graph Links

- **Related Notes:** [[Subroutine Calls Branching and Interrupt Control]] | [[Memory Banking EB FB BB and Superbank]] | [[YUL Assembly Conventions and Directives]]
- **Instructions:** [[AGC Instruction - INDEX]] | [[AGC Instruction - TC]] | [[AGC Instruction - TCF]]
