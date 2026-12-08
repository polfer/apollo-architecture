---
title: VALIDATION
aliases:
  - Validation Log
  - QA Log
tags:
  - apollo
  - admin
  - validation
  - qa
type: admin
chapter: null
section: 99 - Project Administration
systems:
  - AGC
  - AGS
status: verified
---

# VALIDATION

Records executed commands, observed results, limitations, and remediation across milestones. For a research-note cross-reference summary, see [[Verification Log]].

## Milestone M1 Verification (2026-12-08)

### 1. Host Preservation (`prompt.md`)
- **Command:** `shasum -a 256 prompt.md`
- **Result:** `cd006b47a21f3aae47b263d1dd1287c56c61307a22b26c6d150a66d1ed2bef28` — matches baseline byte-for-byte.

### 2. Primary Source Checksums (`reference/CHECKSUMS.sha256`)
- **Command:** `cd reference && shasum -a 256 -c CHECKSUMS.sha256`
- **Result:** **1,060 / 1,060** files passed (`OK`).

### 3. Isolated Headless Virtual AGC Build & Assembly Smoke Check (Temp Sandbox)
Executed in an isolated `/tmp/test_vagc.*` copy (cleaned up after verification, zero build artifacts written inside `reference/`):
- **Compilers:** Apple clang 21.0.0 (`cc`), `make`
- **CLI Builds (`yaYUL`, `yaAGC`, `yaLEMAP`, `yaAGS`):** All 4 targets compiled with exit code 0 using `cc=cc` and `NOREADLINE=yes`.
- **AGS Assembly (`yaLEMAP --unpound-page`):** `FP6.aea` and `FP8.aea` both exited 0 (`No duplicate symbols. Successful!`).
- **AGC Assembly (`yaYUL --unpound-page`):** `virtualagc/Comanche055/MAIN.agc` and `virtualagc/Luminary099/MAIN.agc` exited 0; `chrislgarry/Apollo-11` snapshot errors documented in [[DECISIONS]], [[REF-AGC-002]], and [[Transcription Notes and Discrepancies]].

---

## Milestone M9 Final Verification & Gate 2 Repair Sync (`2026-12-08T05:27:19Z`)

### 1. Vault Validator (`tools/validate_vault.py`)
- **Command:** `python3 tools/validate_vault.py`
- **Observed Result:** **PASS** (exit code `0`), **Notes Scanned:** `397`, **Assets Scanned:** `33`, **Total Errors:** `0`, **Total Warnings:** `0` across all 16 checks (with Gate 2 validator blind spots closed in `tools/validate_vault.py`):
  - Check 1 (Host Preservation): `PASS` (0 errors, 0 warnings)
  - Check 2 (Broken Internal Wikilinks): `PASS` (0 errors, 0 warnings)
  - Check 3 (Ambiguous Note Names): `PASS` (0 errors, 0 warnings)
  - Check 4 (Missing Embedded Assets): `PASS` (0 errors, 0 warnings)
  - Check 5 (Broken Relative Links): `PASS` (0 errors, 0 warnings)
  - Check 6 (Invalid YAML Frontmatter): `PASS` (0 errors, 0 warnings; resolved 9 M5/M9 tag errors `1201`/`1202` -> `alarm-1201`/`alarm-1202`)
  - Check 7 (Malformed Markdown): `PASS` (0 errors, 0 warnings)
  - Check 8 (Mermaid Syntax Check): `PASS` (51 diagrams checked, 0 errors, 0 warnings)
  - Check 9 (Unresolved References): `PASS` (0 errors, 0 warnings)
  - Check 10 (Missing Source Attribution): `PASS` (0 errors, 0 warnings)
  - Check 11 (Orphan Notes): `PASS` (0 errors, 0 warnings)
  - Check 12 (Duplicate Assets): `PASS` (0 errors, 0 warnings)
  - Check 13 (Invalid Navigation Links): `PASS` (0 errors, 0 warnings)
  - Check 14 (Chapter Completeness & Word Count Targets): `PASS` (`148,567` prose words across `00`–`20`, `30`–`36`, `41`, `43`, exceeding `80,000` target; all 20 chapters `>= 2,500` words, `2,862`–`7,077` words per chapter)
  - Check 15 (Missing Source Provenance): `PASS` (0 errors, 0 warnings)
  - Check 16 (Source Code Checksum Verification): `PASS` (0 errors, 0 warnings)
- **External Links Check (`--check-external-links`):**
  - **Command:** `python3 tools/validate_vault.py --check-external-links`
  - **Observed Result:** `Checked: 0 | OK: 0 | Permanent Failures (404/410): 0 | Transient Issues: 0` (because `book/92 - References/REF-*.md` formats `Original URL` / `Archival URL` as bare URLs rather than Markdown `[label](https://...)` links).

### 2. Python 3 Modern Code Examples (`unittest`)
- **Command:** `python3 -m unittest discover -s "book/42 - Modern Code Examples/python/tests" -v`
- **Observed Result:** Exit code `0` — `Ran 13 tests in 0.003s` — `OK` (includes `test_lambert_fast_hyperbolic_transfer` hyperbolic Lambert regression test).

### 3. TypeScript Modern Code Examples (`tsc` + `node --test`)
- **Command:** `tsc -p "book/42 - Modern Code Examples/typescript/tsconfig.json" && node --test "book/42 - Modern Code Examples/typescript/tests/apollo_architecture.test.ts"`
- **Observed Result:** Exit code `0` — `tests 4`, `suites 3`, `pass 4`, `fail 0` (`duration_ms 52.635625`).

### 4. C11 Block II AGC CPU Model (`cc`)
- **Command:** `BIN="$(mktemp /tmp/test_agc_cpu.XXXXXX)" && cc -std=c11 -Wall -Wextra -Werror "book/42 - Modern Code Examples/c/agc_cpu.c" "book/42 - Modern Code Examples/c/test_agc_cpu.c" -o "$BIN" && "$BIN" && rm -f "$BIN"`
- **Observed Result:** Exit code `0` — `All C11 Block II AGC CPU model tests passed.` (includes `odabs` and overflow interrupt-inhibit regression tests).

### 5. Host Preservation & `reference/` Checksums
- **Commands:** `shasum -a 256 prompt.md` and `(cd reference && shasum -a 256 -c CHECKSUMS.sha256 --quiet && echo "ALL_CHECKSUMS_OK")`
- **Observed Result:** `prompt.md` matches `cd006b47a21f3aae47b263d1dd1287c56c61307a22b26c6d150a66d1ed2bef28`; `ALL_CHECKSUMS_OK` (**1,060 / 1,060** files).

### 6. Docker-Isolated Virtual AGC Verification (`tools/docker/verify_virtualagc.sh`)
- **Command:** `bash tools/docker/verify_virtualagc.sh`
- **Observed Result:** Exit code `0` — `==> Virtual AGC Docker verification PASSED.`
  - Built `/usr/local/bin/{yaYUL,yaAGC,yaLEMAP,binLEMAP,yaAGS}` inside `apollo-virtualagc-verify` (`debian:bookworm-slim`).
  - Assembled `virtualagc-Comanche055/MAIN.agc` (`72K .bin`, `7.3M .lst`, `12M .symtab`).
  - Assembled `virtualagc-Luminary099/MAIN.agc` (`72K .bin`, `7.3M .lst`, `12M .symtab`, 1 benign warning on `ERASABLE_ASSIGNMENTS.agc:1001`).
  - Assembled `FP6.aea` (`16K .bin`, `1.2M .symtab`) and `FP8.aea` (`16K .bin`, `1.2M .symtab`), `Files yaLEMAP.bin and binLEMAP.bin are identical`.
  - Bounded headless runs: `yaAGC exit code: 124`, `yaAGS exit code: 124` (clean `timeout` termination without fault).

### 7. Gate 2 Repair Verification Summary (`R1`–`R8`)
- **`R1`–`R5` Prose & Primary-Source Accuracy (`Ch 03`–`17`):** Resolved factual/source-alignment findings across Chapters `03`–`17` and synchronized prose word totals (`86,226` across Chapters `01`–`20`; `148,567` across `00`–`20`, `30`–`36`, `41`, `43`).
- **`R6` Visual Assets (`91 - Diagrams/`):** Completed `10/10` SVG & `.mmd` diagram updates with XML/Mermaid syntax validation.
- **`R7` Modern Code Models (`42 - Modern Code Examples/`):** Added hyperbolic Lambert transfer solver test (`13/13` Python tests) and C11 `odabs` + overflow interrupt-inhibit regression tests.
- **`R8` Validator Hardening (`tools/validate_vault.py`):** Closed validator blind spots across all 16 checks; re-run passes with `0` errors and `0` warnings.

### 8. Known Limitations & Epistemic Scope
- **`mmdc` Absent Locally:** Mermaid CLI (`mmdc`) is not installed on the macOS host; all 51 Mermaid blocks across `book/` passed the automated Mermaid syntax linter in `tools/validate_vault.py`, and Obsidian renders Mermaid natively without external plugins.
- **GUI `yaDSKY` / `yaDEDA`:** Headless CLI assembly and emulation (`yaYUL`, `yaAGC`, `yaLEMAP`, `yaAGS`) are container-verified; interactive GUI `yaDSKY` / `yaDEDA` operation and TCP peripheral `CDU` fault injection are **documentation-verified** against Virtual AGC source code (`yaAGC/agc_help.c`, `yaDSKY/`, `yaDEDA/`).

See [[Verification Log]], [[PROGRESS]], and [[CHANGELOG]].
