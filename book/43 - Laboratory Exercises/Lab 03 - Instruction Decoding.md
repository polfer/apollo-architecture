---
title: Lab 03 - Instruction Decoding
aliases:
  - Lab 03
tags:
  - apollo
  - agc
  - lab
  - instruction-set
  - decoding
type: lab
chapter: null
section: 43 - Laboratory Exercises
systems:
  - AGC
status: explanatory-model
---

# Lab 03: Instruction Decoding

**Navigation:** [[Table of Contents]] | [[Laboratory Exercises Index]] | Prev: [[Lab 02 - Fixed-Point Scaling]] | Next: [[Lab 04 - Short AGC Assembly Program]]
**Related:** [[Opcode Encoding and Quarter-Code Instructions]] | [[The EXTEND Bit and Extended Instructions]] | [[C Block II CPU Model Guide]]
**Sources & Code:** [[REF-MOD-003]] | [[REF-AGC-003]] | [agc_cpu.h](../42%20-%20Modern%20Code%20Examples/c/agc_cpu.h) | [agc_cpu.c](../42%20-%20Modern%20Code%20Examples/c/agc_cpu.c)

## Prerequisites

- Completion of [[Lab 01 - Ones Complement Arithmetic]].
- A C11 compiler (`cc` / `clang` / `gcc`).

## Objectives

1. Decode 15-bit Block II machine words into 3-bit major opcode (`bits 15..13`), 2-bit quarter-code (`bits 12..11`), and 10-bit or 12-bit operand addresses.
2. Distinguish **standard** instructions from **extended** instructions gated by `EXTEND` (`TC 6` = `00006₈`).
3. Verify why `TCF` and `BZF` share major opcode `01₈` with `CCS` via quarter-code partitioning (`K >= 02000₈`).

## Instructions

1. Inspect the instruction decode logic in `agc_cpu_step()` inside [agc_cpu.c](../42%20-%20Modern%20Code%20Examples/c/agc_cpu.c).
2. Decode the following octal machine words by hand first, then verify with a short Python one-liner or by inspecting `test_agc_cpu.c`:
   - `000006₈` (`EXTEND`, i.e., `TC 0006`)
   - `030100₈` (`CA 0100`)
   - `010112₈` (`CCS 0112`)
   - `014012₈` (`TCF 04012` without `EXTEND`, or `BZF 04012` immediately after `EXTEND`)
   - `054110₈` (`TS 0110`)
   - `070101₈` (`MP 0101` after `EXTEND`, or `MASK 0101` without `EXTEND`)

```sh
python3 - <<'EOF'
words = [0o00006, 0o30100, 0o10112, 0o14012, 0o54110, 0o70101]
for w in words:
    op3 = (w >> 12) & 0o7
    qc = (w >> 10) & 0o3
    a12 = w & 0o7777
    a10 = w & 0o1777
    print(f"word={w:05o} | op3={op3} qcode={qc} addr12={a12:04o} addr10={a10:04o}")
EOF
```

3. Compile and run the C11 test suite to `/tmp` (removing the temporary binary afterwards):

```sh
BIN="$(mktemp /tmp/test_agc_cpu.XXXXXX)" && cc -std=c11 -Wall -Wextra -Werror "book/42 - Modern Code Examples/c/agc_cpu.c" "book/42 - Modern Code Examples/c/test_agc_cpu.c" -o "$BIN" && "$BIN" && rm -f "$BIN"
```

## Expected Observations

- `000006₈`: `op3=0, addr12=0006` -> `EXTEND` pseudo-instruction (`TC 6`).
- `010112₈`: `op3=1, qcode=0, addr10=0112` -> `CCS 0112` (erasable-only because `qcode=0` restricts `addr10` to `0000₈`–`1777₈`).
- `014012₈`: `op3=1, qcode=2, addr12=4012` -> `TCF 4012` (or `BZF 4012` when `extend == true`). Notice that any fixed-memory target $\ge 02000_8$ naturally makes `qcode != 0`, freeing `qcode=0` for `CCS` / `DV`!
- `054110₈`: `op3=5, qcode=2, addr10=0110` -> `TS 0110`.
- `070101₈`: `op3=7, addr12=0101` -> `MASK 0101` (standard) vs. `MP 0101` (extended).

## Explanation

Because the Block II AGC had only a 15-bit word and needed a 12-bit address field for full fixed-fixed/switched addressing, MIT engineers had only **3 bits** (`8` primary opcodes) left for instructions. They expanded the instruction set by:
1. Assigning **quarter-codes** (`bits 12..11`) to instructions that only ever address erasable memory (`0000₈`–`1777₈`, 10 bits), such as `CCS`, `TS`, `XCH`, `INDEX`, `DXCH`.
2. Reusing `TC 6` (`EXTEND`) as a one-instruction prefix flip-flop that switches the decoder into an alternate 3-bit opcode table (`SU`, `MP`, `DV`, `BZF`, `BZMF`, I/O instructions).
3. Encoding `RELINT` (`TC 3`), `INHINT` (`TC 4`), and `RESUME` (`INDEX 017`) as special operand addresses on existing opcodes.

## Solution / Reference Verification

Verify against [agc_engine.c](../../reference/source/virtualagc/yaAGC/agc_engine.c) (`switch (ExtendedOpcode)`) and [[AGC Instruction Set Reference]].
