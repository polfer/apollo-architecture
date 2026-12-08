---
title: Memory Banking EB FB BB and Superbank
aliases:
  - AGC Memory Banking
  - EB FB BB and Superbank
tags:
  - apollo
  - memory
  - banking
  - superbank
  - addressing
type: technical-note
chapter: 4
section: 04 - Memory Architecture
systems:
  - AGC
status: verified
order: 5
prev: "[[Word Format and Parity Checking]]"
next: "[[Chapter 05 - Instruction Set]]"
sources:
  - REF-MEM-001
  - REF-HW-002
  - REF-ISA-002
  - REF-IMG-021
---

# Memory Banking: `EB`, `FB`, `BB`, and Superbank

**Navigation:** [[Table of Contents]] | [[Chapter 04 - Memory Architecture]] | Prev: [[Word Format and Parity Checking]] | Next: [[Chapter 05 - Instruction Set]]
**Related:** [[Word Format and Parity Checking]] | [[Indexing Addressing and Bank Switching]] | [[AGC Memory Map and Superbank Table]] | [[Superbank]]
**Sources & Docs:** [[REF-MEM-001]] | [[REF-HW-002]] | [[REF-ISA-002]] | [[REF-IMG-021]] | [INTER-BANK_COMMUNICATION.agc](../../reference/source/agc/Luminary099/INTER-BANK_COMMUNICATION.agc) | [agc_engine.c](../../reference/source/virtualagc/yaAGC/agc_engine.c)

---

A 12-bit instruction address (`S` register, `0000`–`7777₈`) can directly address only **$2^{12} = 4{,}096$ words**. Yet the Block II `AGC` contained **$38{,}912$ words** of physical memory (`2,048` erasable + `36,864` fixed)—nearly **ten times** the 12-bit address space! MIT's solution was a classic **split common-plus-banked virtual window** managed by three coupled central registers (`EB`, `FB`, `BB`) and one I/O channel (`SUPERBNK` = Channel `07`).

![[Block-II-AGC-15bit-Word-and-Memory-Banking.svg|650]]
**Figure 4.3:** Block II `AGC` 15-bit word format (`+1` odd-parity bit) and the 12-bit `S`-address space partitioned into Unswitched Erasable (`0000`–`1377₈`), Switched Erasable (`1400`–`1777₈`), Switched Fixed (`2000`–`3777₈`), and Fixed-Fixed ROM (`4000`–`7777₈`) controlled by `EB`, `FB`, `BB`, and `SUPERBNK`. *Provenance:* Original high-contrast diagram derived from `Luminary099` and `yaAGC`, see [[REF-IMG-021]].

## Complete 12-Bit Address Space Map

Verified directly in `yaAGC/agc_engine.c` (`FindMemoryWord`, lines 684–753, [[REF-HW-002]]) and `Luminary099/INTER-BANK_COMMUNICATION.agc` (lines 139–171, [[REF-MEM-001]]):

| 12-Bit `S` Range (Octal) | Size (Words) | Memory Type | Bank Register Used | Physical Banks Mapped |
| :--- | :---: | :--- | :--- | :--- |
| **`0000` – `0377`** | `256` (`400₈`) | Unswitched Erasable (`E0`) | *(None — always mapped)* | Erasable Bank `0` (incl. registers `0000`–`0060₈`) |
| **`0400` – `0777`** | `256` (`400₈`) | Unswitched Erasable (`E1`) | *(None — always mapped)* | Erasable Bank `1` |
| **`1000` – `1377`** | `256` (`400₈`) | Unswitched Erasable (`E2`) | *(None — always mapped)* | Erasable Bank `2` |
| **`1400` – `1777`** | `256` (`400₈`) | **Switched Erasable** | **`EB`** (`bits 11..9` = `0..7`) | Erasable Banks `E0` – `E7` (`E0..E2` aliasable!) |
| **`2000` – `3777`** | `1,024` (`2000₈`) | **Switched Fixed** | **`FB`** (`bits 15..11`) + **`CH07`** (`bit 7`) | Fixed Banks `00` – `37₈` (if `FB < 30₈` or `CH07 bit7=0`) or `40` – `43₈` (`CH07 bit7=1`) |
| **`4000` – `5777`** | `1,024` (`2000₈`) | **Fixed-Fixed** (`F2`) | *(None — always mapped)* | Fixed Bank `02` (`4000₈` = `GOJAM` + `RUPT` vectors) |
| **`6000` – `7777`** | `1,024` (`2000₈`) | **Fixed-Fixed** (`F3`) | *(None — always mapped)* | Fixed Bank `03` |

Notice two crucial architectural properties visible in `FindMemoryWord`:

1. **Contiguity Across Unswitched Windows:**
   - Unswitched Erasable `E0` (`0000`–`0377₈`), `E1` (`0400`–`0777₈`), and `E2` (`1000`–`1377₈`) form one contiguous **768-word RAM block (`0000`–`1377₈`)** accessible without touching `EB`. Note that **10-bit instructions** (`CCS`, `TS`, `XCH`, `DXCH`, `INDEX`, `DAS`, `LXCH`, `INCR`, `ADS`, `DV`, `MSU`, `QXCH`, `AUG`, `DIM`, `SU`) can address **all** of `0000`–`1777₈` (`1,024` words = $2^{10}$) directly!
   - Fixed-Fixed `F2` (`4000`–`5777₈`) and `F3` (`6000`–`7777₈`) form a contiguous **2,048-word ROM block (`4000`–`7777₈`)** permanently visible to **12-bit instructions** (`TC`, `TCF`, `CA`, `CS`, `AD`, `MASK`, `BZF`, `BZMF`, `DCA`, `DCS`, `MP`) regardless of `FB`! Here lived `EXECUTIVE` lead-ins, `WAITLIST` lead-ins, `INTERPRETER` dispatcher, `BANKCALL`/`POSTJUMP`, and interrupt vectors (`04004`–`04050₈`).
2. **Double-Mapping of `E0..E2` and `F2..F3`:**
   - Setting `EB = 0`, `1`, or `2` maps `E0`, `E1`, or `E2` into `1400`–`1777₈` as well—an intentional feature so generic routines (like `PINBALL` or `INTERPRETER`) using **pseudo-addresses (`ECADR`)** can index into *any* erasable bank `E0..E7` uniformly via `1400`–`1777₈` without branching on whether a variable lives in unswitched or switched RAM!
   - Similarly, setting `FB = 02` or `03` maps Fixed Banks `02` or `03` into `2000`–`3777₈` (`FCADR`/`CADR` uniformity).

## `EB`, `FB`, and `BB` Bit Alignment

Why didn't `EB` sit in bits `3..1` of register `0003`? Because MIT designed `EB` and `FB` so **a single 15-bit address constant (`ECADR` or `CADR`) could be written straight into `EB` or `FB` without bit-shifting!**

Let us verify the bit positions (`yaAGC/agc_engine.c` lines 716, 721, 3492–3501, [[REF-HW-002]]):
- **`EB` (`0003₈`):** Active bits are **MIT bits `11..9`** (`03400₈` mask, `3` bits). Why bits `11..9`? Because a 12-bit erasable address (`0000`–`1777₈` + bank bits in bits `11..9`, i.e., `E0`–`E7` in bits `11..9` of an `ECADR` = `bank * 0400₈ + offset`!) already puts the 3-bit bank number in bits `11..9`! Writing an `ECADR` directly into `EB` (`CA addr; TS EB`) ignores bits `8..1` and selects the right erasable bank in one instruction!
- **`FB` (`0004₈`):** Active bits are **MIT bits `15..11`** (`076000₈` mask, `5` bits, values `00`–`37₈`). Why bits `15..11`? Because a full `15`-bit `CADR` (`bank * 02000₈ + offset`) already puts the 5-bit fixed bank number in bits `15..11`! Writing a `CADR` straight into `FB` (`TS FBANK`) ignores bits `10..1` and switches fixed banks in one instruction!
- **`BB` (`0006₈`):** Hardware-coupled "Both Banks" register (`076007₈` mask):
  - Bits `15..11` (`076000₈`) = `FB` (`5` bits).
  - Bits `3..1` (`00007₈`) = `EB` (`3` bits, shifted down by 8 bits!).
  - Writing `BB` simultaneously updates `FB` and `EB`; writing `EB` or `FB` automatically mirrors into `BB`. Thus a single **`BBCON`** word (`15` bits) captures both `FB` and `EB` for cross-bank subroutine calls (`DXCH Z` / `DTCB`) and interrupt restores (`BANKRUPT`)!

## The Superbank Extension (`Channel 07` / `SUPERBNK`)

Late in Block II development, `32` fixed banks (`00`–`37₈` = `32,768` words) proved insufficient for lunar landing and rendezvous software, so MIT added **4 more physical fixed banks (`40`–`43₈`)**, bringing total ROM to **`36,864` words** (`36` banks × `1,024` words). Because `FB` only had 5 bits (`00`–`37₈`), MIT routed bits **`7..5` (`0160₈`) of I/O Channel `07` (`SUPERBNK`)** as a bank-extension selector (`INTER-BANK_COMMUNICATION.agc` lines 139–176, [[REF-MEM-001]]; `agc_engine.c` lines 722–724, [[REF-HW-002]]):

```text
If FB in 00..27 octal (bits 15..14 != 11):
    Physical Fixed Bank = FB (00..27 octal)        [Superbank ignored!]

If FB in 30..37 octal (bits 15..14 == 11, i.e., (FB & 030) == 030):
    If Channel 07 bit 7 (0100 octal) == 0  -->  Physical Bank = FB      (30..37 octal, Superbank 3)
    If Channel 07 bit 7 (0100 octal) == 1  -->  Physical Bank = FB + 10 (40..47 octal, Superbank 4; only 40..43 exist!)
```

> [!EXAMPLE]
> **Worked Address Translation Example (`BB = 64003₈`, `CH07 = 0100₈`, `S = 2345₈`):**
> 1. `S = 2345₈` falls in `2000`–`3777₈` (**Switched Fixed**), with 10-bit within-bank offset `2345₈ & 01777₈ = 0345₈`.
> 2. From `BB = 64003₈`:
>    - `EB = BB & 00007₈ = 3` (Erasable Bank `E3`).
>    - `FB = (BB >> 10) & 037₈ = (64003₈ >> 10) = 32₈` (`11010₂`, which is `>= 30₈`!).
> 3. Since `FB = 32₈` has `(FB & 030₈) == 030₈` **and** `CH07 & 0100₈ != 0`:
>    - `Physical Bank = 32₈ + 10₈ = 42₈` (`34` decimal).
> 4. Physical location fetched: **Fixed Bank `42₈`, offset `0345₈`** (often written in YUL listings as `42,2345`).
>    Notice also that **`CH07` was NOT cleared by hardware `GOJAM` restarts** (`INPUT_OUTPUT_CHANNEL_BIT_DESCRIPTIONS.agc` line 46), so software had to track/restore `SUPERBNK` carefully across `SUPDACAL` and `EXEC` context switches (`CHANJOB`)!

With the hardware and memory map thoroughly established, we now examine the machine language that drove it in [[Chapter 05 - Instruction Set]].

## Knowledge Graph Links

- **Related Notes:** [[Word Format and Parity Checking]] | [[Indexing Addressing and Bank Switching]] | [[Chapter 05 - Instruction Set]]
- **Technical Reference:** [[AGC Memory Map and Superbank Table]] | [[Superbank]]
- **Next Chapter:** [[Chapter 05 - Instruction Set]]
