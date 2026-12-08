---
title: Transcription Notes and Discrepancies
aliases:
  - Transcription Discrepancies
  - Source Discrepancy Log
tags:
  - apollo
  - research-note
  - transcription
  - provenance
  - discrepancies
type: research-note
chapter: null
section: 94 - Research Notes
systems:
  - AGC
  - AGS
  - DSKY
  - DEDA
  - Apollo-CM
  - Apollo-LM
status: verified
---

# Transcription Notes and Discrepancies

**Navigation:** [[Original Source Code Index]] | [[Annotated Source Code Index]] | [[Historical Documents Index]] | [[Source Provenance Summary]] | [[OPEN-QUESTIONS]]
**References:** [[REF-SRC-001]] | [[REF-SRC-002]] | [[REF-AGC-001]] | [[REF-AGC-002]] | [[REF-AGC-004]] | [[REF-COM-001]] | [[REF-LUM-005]]

This research note documents **empirically verified transcription, assembly, and archival discrepancies** observed directly across the primary source collections stored in `reference/source/`. Rather than hiding differences between popular GitHub mirrors and maintained Virtual AGC transcriptions, both are preserved side-by-side and reconciled below.

---

## 1. `chrislgarry/Apollo-11` vs. `virtualagc/virtualagc` (`Luminary099` & `Comanche055`)

In 2016, Chris Garry mirrored Virtual AGC's `Comanche055` and `Luminary099` directories (`commit e7576d50f7c279a707cfaa71be2020592dbf43a8`). After that snapshot was frozen, Virtual AGC (`commit 52654f19a5f13bf12a98fd840fd82508b5630d76`) executed extensive automated/manual proofing passes (`octopus/ProoferComments`), 4-way/5-way diff passes across Colossus and Luminary builds, filename normalizations, and bit-exact `.binsource` core-rope verification.

### 1.1 `Luminary099/MAIN.agc` Broken `$INCLUDE` Filenames (Resolves `OQ-002`)

Inspecting [Luminary099/MAIN.agc](../../reference/source/agc/Luminary099/MAIN.agc) (`91` lines) against the `91` files in its own directory reveals **two broken `$INCLUDE` directives** that cause modern `yaYUL` to fail immediately with exit code `1`:

| `MAIN.agc` Line | `$INCLUDE` Directive in `chrislgarry/Luminary099` | Actual File Present in `chrislgarry/Luminary099` | Corrected Filename in `virtualagc-Luminary099` |
| :---: | :--- | :--- | :--- |
| Line `34` | `$LAMBERT_AIMPOINT_GUIDANCE.agc` | `GENERAL_LAMBERT_AIMPOINT_GUIDANCE.agc` | `LAMBERT_AIMPOINT_GUIDANCE.agc` |
| Line `88` | `$TRIM_GIMBAL_CNTROL_SYSTEM.agc` *(typo `CNTROL`)* | `TRIM_GIMBAL_CONTROL_SYSTEM.agc` | `TRIM_GIMBAL_CONTROL_SYSTEM.agc` |

Additionally, `17` shared modules were renamed between the 2016 snapshot and current `virtualagc-Luminary099` (e.g., `PINBALL_GAME_BUTTONS_AND_LIGHTS.agc` -> `PINBALL_GAME__BUTTONS_AND_LIGHTS.agc` with a double underscore; `BURN_BABY_BURN--MASTER_IGNITION_ROUTINE.agc` -> `BURN,_BABY,_BURN_--_MASTER_IGNITION_ROUTINE.agc`; `FINDCDUW--GUIDAP_INTERFACE.agc` -> `FINDCDUW_-_GUIDAP_INTERFACE.agc`; `INTERPRETIVE_CONSTANT.agc` -> `INTERPRETIVE_CONSTANTS.agc`; `Q_R-AXIS_RCS_AUTOPILOT.agc` -> `Q,R-AXES_RCS_AUTOPILOT.agc`), and `chrislgarry/Luminary099` lacks `AP11ROPE.binsource` / `Luminary099.binsource`.

### 1.2 `Comanche055` Fatal `yaYUL` Error (`Symbol "-1"` Multiply-Defined, Resolves `OQ-002`)

Running `yaYUL --unpound-page MAIN.agc` on a clean temporary copy of [Comanche055/MAIN.agc](../../reference/source/agc/Comanche055/MAIN.agc) exits with code `1` and emits the exact diagnostic:

```text
Symbol "-1" (namespace 0) is multiply-defined.
Fatal errors:  1
Warnings:  0
Multiply-defined symbols:  1
```

Forensic inspection of all `86` files in `chrislgarry/Comanche055` vs. `virtualagc-Comanche055` pinpoints the exact two lines responsible:
1. [DISPLAY_INTERFACE_ROUTINES.agc](../../reference/source/agc/Comanche055/DISPLAY_INTERFACE_ROUTINES.agc) line `1308`: `'-1\t\tCAF\tTHREE\t\t# RETURN TO USERS IMMEDIATE RETURN LOC'`
2. [INTERPRETER.agc](../../reference/source/agc/Comanche055/INTERPRETER.agc) line `207`: `'-1\t\tADS\tADDRWD'`

Because both lines omit the mandatory leading space before the relative address offset `-1`, `yaYUL`'s column-1 label parser treats `-1` as a symbolic label defined twice! In `virtualagc-Comanche055`, both lines are properly indented (`' -1\t...'`), and the OCR filename misread `RT8_OP_CODES.agc` (`chrislgarry/Comanche055`) is corrected to `RTB_OP_CODES.agc` (`virtualagc-Comanche055`), yielding clean assembly (`exit code 0`, `0` warnings).

### 1.3 `virtualagc-Luminary099` Benign Bank Warning

Assembling [virtualagc-Luminary099/MAIN.agc](../../reference/source/agc/virtualagc-Luminary099/MAIN.agc) with `yaYUL --unpound-page` succeeds with `exit code 0` and emits 1 benign warning:
`E3,1463 ERASABLE_ASSIGNMENTS.agc:1001: Warning: May overflow memory bank.`

### 1.4 Comment OCR & `GOTOP00H` / `GOTOPOOH` Fixes

Across `73` shared files in `Comanche055` and `72` shared files in `Luminary099`, `virtualagc` fixes hundreds of OCR comment errors (e.g., `REQUIREING` -> `REQUIRING` in `EXECUTIVE.agc`, `WTIH` -> `WITH` in `WAITLIST.agc`, and restoring `GOTOP00H` / `1406P00` OCR zero-for-O misreads to `GOTOPOOH` / `1406POO` in `THE_LUNAR_LANDING.agc`, `LUNAR_LANDING_GUIDANCE_EQUATIONS.agc`, and `ALARM_AND_ABORT.agc`).

---

## 2. Internal Listing & Header Discrepancies in `Luminary099`

- **`EXECUTIVE.agc` Header vs. Page Markers:** Line `10` of [EXECUTIVE.agc](../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) reads `Pages: 1103-1114`, whereas the actual MIT hardcopy page markers inside the file span `## Page 1103` through `## Page 1116` (matching `MAIN.agc` line `504`: `pp. 1103-1116`).
- **`EXECUTIVE.agc` Core Set Size Comment:** Line `162` comments `NO.CORES` as `SEVEN SETS OF ELEVEN REGISTERS EACH`, whereas `COREINC` at line `323` is `DEC 12` (`12` registers per Core Set: `PRIORITY`, `PUSHLOC`, `LOC`, `BANKSET`, and `MPAC`..`MPAC+6` plus padding/alignment), and `NO.CORES DEC 7` with `CCS EXECTEM2` iterates `8` total slots (`0..7`: Core Set `0` active + `7` background sets).

---

## 3. AGS `FP6.aea` vs. `FP8.aea` Lower/Upper Octal Proofing Split (`OQ-001`)

Both [FP6.aea](../../reference/source/ags/FP6/FP6.aea) (`4,761` lines, Apollo 11) and [FP8.aea](../../reference/source/ags/FP8/FP8.aea) (`4,767` lines, Apollo 13+) assemble cleanly (`exit code 0`) with `yaLEMAP --unpound-page`. However, inspecting both files and their headers establishes an important provenance asymmetry:

1. **Lower Memory (`0000`–`3777` octal, `ORG 0000` & `ORG 1000`):** Ron Burkey independently code-proofed `0000`–`3777` octal in `FP6.aea` (`2005-01-24`) against John Pultorak's scan of Davis Peticolas's `FP6` hardcopy (`FP6_AGS_AssemblyListing.pdf`).
2. **Upper Memory (`4000`–`7777` octal, `ORG 4000`, lines `2392`–`4761` in `FP6.aea` vs. `2407`–`4767` in `FP8.aea`):** Because the binary checksum of `4000`–`7777` octal in `FP6` matched `FP8` identically, Burkey adapted `FP6.aea` from `FP8.aea` rather than re-keying `4000`–`7777` from scratch. Furthermore, **pages `90` and `96` were physically missing from the scanned `FP6` hardcopy** and are explicitly flagged inside `FP6.aea` as duplicated from `FP8`.
3. **Verified Diff of `ORG 4000` Onward:** Stripping blank lines and `## Page N` markers from `ORG 4000` onward across `FP6.aea` and `FP8.aea` confirms **zero executable instruction differences**—the only non-comment symbol changes are equivalent scratchpad alias renamings (`DLIF` vs. `DEL32`, `ID1` vs. `ID`, `IDRF` vs. `DEL31`). Mike Stewart completed a comment-proofing pass across `FP6.aea` and `FP8.aea` in October 2017 (`## 2017-10-09..19 MAS`).

---

## 4. Missing Materials & Open Archival Gaps

- **Original MIT `YUL` & `GAP` Assemblers:** Neither the original `YUL` assembler nor its replacement `GAP` survives in executable form; Virtual AGC's `yaYUL` reproduces their assembly output and `.binsource` octal ropes, though `GAP`-generated cross-reference tables (e.g., `Luminary099` pp. `1511`–`1743`, `Comanche055` pp. `1517`–`1751`) exist only in the digitized listing scans.
- **AGS Flight Program 7 (`FP7`):** Noted in TRW `17618-H110-RO-00` ([[REF-NASA-005]]), but complete `FP7` `.aea` source listings are absent from `virtualagc/virtualagc` (tracked as `OQ-003` in [[OPEN-QUESTIONS]]).
- **External-Only Documents (`R-489` & `17618-H110-RO-00`):** Omitted from local `reference/documents/` because explicit NTRS public-use redistribution clearance was not established ([[SOURCE-MANIFEST]]).
