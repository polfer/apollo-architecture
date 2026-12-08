---
title: Assembling Comanche055 Luminary099 and AGS FP8
aliases:
  - Assembling Apollo Software
  - yaYUL and yaLEMAP Assembly
  - Upstream Snapshot Discrepancy
tags:
  - apollo
  - emulation
  - yayul
  - yalemap
  - comanche055
  - luminary099
  - fp8
type: technical-note
chapter: 19
section: 19 - Emulation and Reconstruction
systems:
  - AGC
  - AGS
status: verified
order: 3
prev: "[[Building Virtual AGC on macOS and Linux]]"
next: "[[Running yaAGC yaAGS and Simulated DSKY]]"
sources:
  - REF-AGC-001
  - REF-AGC-002
  - REF-AGC-003
  - REF-AGC-004
  - REF-EMU-001
---

# Assembling `Comanche055`, `Luminary099`, and `AGS` `FP6`/`FP8`

---
**Navigation:** [[Table of Contents]] | [[Chapter 19 - Emulation and Reconstruction]] | Prev: [[Building Virtual AGC on macOS and Linux]] | Next: [[Running yaAGC yaAGS and Simulated DSKY]]
**Related:** [[Comanche055 Source Index]] | [[Luminary099 Source Index]] | [[AGS Source Index]] | [[DECISIONS]]
**Sources & Docs:** [[REF-AGC-001]] | [[REF-AGC-002]] | [[REF-AGC-004]] | [verify_virtualagc.sh](../../tools/docker/verify_virtualagc.sh) | [PROVENANCE.json](../../reference/PROVENANCE.json)

---

Assembling the Apollo 11 flight programs from `.agc` and `.aea` source code tests both the toolchain and the archival integrity of the transcripts. Every command in this note was **verified locally via Docker** (`tools/docker/verify_virtualagc.sh`) and isolated sandbox builds (`VALIDATION.md`) against our exact archived revisions.

## 1. Assembling `virtualagc-Comanche055` and `virtualagc-Luminary099` (**Verified Locally via Docker**)

Copy the maintained `virtualagc` source edition into a writable work directory and invoke `yaYUL --unpound-page MAIN.agc`:

```sh
# Comanche055 (Command Module Colossus 2A)
yaYUL --unpound-page MAIN.agc > MAIN.agc.lst

# Luminary099 (Lunar Module Luminary 1A)
yaYUL --unpound-page MAIN.agc > MAIN.agc.lst
```

The `--unpound-page` flag tells `yaYUL` (`yaYUL/yaYUL.c`) to ignore `## Page N` archival annotation markers while preserving normal `#` assembly comments. Both assemblies exit with code **`0`** and produce two critical artifacts:
- `MAIN.agc.bin`: Exactly `36` banks × `1,024` words × `2` bytes = **`73,728` bytes (`72 KiB`)** representing the complete Block II core rope image (including `yaYUL`-computed bank bugger checksums).
- `MAIN.agc.symtab`: Full binary symbol table mapping every label (`P63LM`, `LUNLAND`, `FINDVAC2`, `BAILOUT1`, etc.) and source line number to its physical bank and address.
- **Observed Warning (`verified`)**: `virtualagc-Luminary099` exits `0` with **1 benign warning** at `ERASABLE_ASSIGNMENTS.agc:1001` (bank overlap annotation), matching the upstream Virtual AGC reference build (`PROVENANCE.json`).

## 2. The `chrislgarry/Apollo-11` Upstream Discrepancy (**Verified Locally**)

Many readers first encounter Apollo 11 code via the widely starred GitHub repository `chrislgarry/Apollo-11` (preserved untouched in `reference/source/agc/Comanche055/` and `Luminary099/`, commit `e7576d50f7c279a707cfaa71be2020592dbf43a8`). Testing both snapshots locally revealed an important archival discrepancy (`DECISIONS.md` `DEC-002`, `VALIDATION.md`):

| Collection & Commit | Assembly Outcome (`yaYUL --unpound-page MAIN.agc`) | Verified Root Cause |
| :--- | :--- | :--- |
| **`virtualagc-Comanche055`** (`52654f19...`) | **Exit `0`** (`MAIN.agc.bin` + `.symtab`) | Maintained Virtual AGC edition with `ProoferComments` fixes & `Comanche055.binsource` |
| **`virtualagc-Luminary099`** (`52654f19...`) | **Exit `0`** (1 benign `ERASABLE_ASSIGNMENTS.agc:1001` warning) | Maintained Virtual AGC edition with 5-way diff fixes & `AP11ROPE.binsource` |
| **`chrislgarry/Apollo-11/Comanche055`** (`e7576d50...`) | **Exit `1`** (`Fatal errors: 1`) | Older pre-2017 snapshot (`FIXED_FIXED_CONSTANT_POOL.agc` naming & pre-proofing text) |
| **`chrislgarry/Apollo-11/Luminary099`** (`e7576d50...`) | **Exit `1`** (missing include files) | `MAIN.agc` includes `$LAMBERT_AIMPOINT_GUIDANCE.agc` & `$TRIM_GIMBAL_CNTROL_SYSTEM.agc`, whereas directory files are `GENERAL_LAMBERT_AIMPOINT_GUIDANCE.agc` & `TRIM_GIMBAL_CONTROL_SYSTEM.agc` |

Keeping both editions in `reference/source/agc/` lets us preserve the famous `chrislgarry` snapshot untouched while using `virtualagc-Comanche055` and `virtualagc-Luminary099` for bit-exact `yaYUL` assembly and emulation.

## 3. Assembling AGS `FP6` and `FP8` with `yaLEMAP` and `binLEMAP` (**Verified Locally via Docker**)

In [verify_virtualagc.sh](../../tools/docker/verify_virtualagc.sh) steps `[4/5]`, both TRW `FP6.aea` and `FP8.aea` are assembled and cross-checked against their scanned octal `.binsource` ground truth:

```sh
yaLEMAP --unpound-page FP8.aea
binLEMAP < FP8.binsource
diff -s yaLEMAP.bin binLEMAP.bin
```

**Observed output (`verified`):** Both `FP6.aea` and `FP8.aea` exit `0` (`No duplicate symbols. Successful!`), producing `16,384`-byte (`16 KiB` = `4,096` × 4-byte 32-bit-packed 18-bit words) `.bin` images and `~1.2 MB` `.symtab` files. Running `diff -s yaLEMAP.bin binLEMAP.bin` confirms **byte-for-byte identity** against the scanned octal binary dumps (`FP6.binsource`, `FP8.binsource`).

---
**Navigation:** [[Table of Contents]] | [[Chapter 19 - Emulation and Reconstruction]] | Prev: [[Building Virtual AGC on macOS and Linux]] | Next: [[Running yaAGC yaAGS and Simulated DSKY]]
**Related:** [[AGS LEMAP Software FP6 and FP8 Archival Status]] | [[YUL Assembler Desk Checks and Configuration Control]] | [[Lab 11 - Building and Running Apollo 11 Software]]
**Sources & Docs:** [[REF-AGC-001]] | [[REF-AGC-002]] | [[REF-AGC-004]] | [verify_virtualagc.sh](../../tools/docker/verify_virtualagc.sh) | [PROVENANCE.json](../../reference/PROVENANCE.json)
