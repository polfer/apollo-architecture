---
title: Verification Log
aliases:
  - M9 Verification Log
  - Technical Verification Log
tags:
  - apollo
  - research-note
  - verification
  - qa
  - virtual-agc
type: research-note
chapter: null
section: 94 - Research Notes
systems:
  - AGC
  - AGS
  - DSKY
  - DEDA
  - PGNCS
status: verified
---

# Verification Log

**Navigation:** [[Table of Contents]] | [[Canonical Registry]] | [[Terminology and Style Guide]] | [[Transcription Notes and Discrepancies]] | [[VALIDATION]]

This log records the final **Milestone M9** and post-Gate-2 repair (`R1`–`R8`) technical verification runs executed on `2026-12-08` across the Obsidian vault (`book/`), primary source archive (`reference/`), runnable modern code examples (`42 - Modern Code Examples/`), and isolated Docker Virtual AGC builds (`tools/docker/`). Every command and result below reflects direct local or container execution; items verified only by primary-source inspection (such as GUI `yaDSKY`/`yaDEDA` rendering) are labeled explicitly.

---

## 1. Host Preservation & Primary Archive Integrity (**Locally Executed & Verified**)

- **`prompt.md` SHA-256 Check:**
  - Command: `shasum -a 256 prompt.md`
  - Observed Output: `cd006b47a21f3aae47b263d1dd1287c56c61307a22b26c6d150a66d1ed2bef28  prompt.md` (matches M1 baseline byte-for-byte).
- **`reference/` Checksums:**
  - Command: `(cd reference && shasum -a 256 -c CHECKSUMS.sha256 --quiet && echo "ALL_CHECKSUMS_OK")`
  - Observed Output: `ALL_CHECKSUMS_OK` (**1,060 / 1,060** files verified: 1,059 flight software, Virtual AGC, and PDF files plus `PROVENANCE.json`).

---

## 2. Docker-Isolated Virtual AGC Assembly & Emulation (**Container-Executed & Verified**)

- **Command:** `bash tools/docker/verify_virtualagc.sh` (image `apollo-virtualagc-verify` built from `debian:bookworm-slim`)
- **Built CLI Binaries:** `/usr/local/bin/yaYUL`, `/usr/local/bin/yaAGC`, `/usr/local/bin/yaLEMAP`, `/usr/local/bin/binLEMAP`, `/usr/local/bin/yaAGS`.
- **Headless Assembly Results:**
  1. `virtualagc-Comanche055/MAIN.agc` (`yaYUL`): Exit code `0`, produced `MAIN.agc.bin` (`72K`), `MAIN.agc.lst` (`7.3M`), `MAIN.agc.symtab` (`12M`).
  2. `virtualagc-Luminary099/MAIN.agc` (`yaYUL`): Exit code `0` (with 1 benign historical warning `ERASABLE_ASSIGNMENTS.agc:1001: Warning: May overflow memory bank.`), produced `MAIN.agc.bin` (`72K`), `MAIN.agc.lst` (`7.3M`), `MAIN.agc.symtab` (`12M`).
  3. `FP6/FP6.aea` (`yaLEMAP`): Exit code `0` (`No duplicate symbols. Successful!`, `Files yaLEMAP.bin and binLEMAP.bin are identical`), produced `FP6.bin` (`16K`), `FP6.symtab` (`1.2M`).
  4. `FP8/FP8.aea` (`yaLEMAP`): Exit code `0` (`No duplicate symbols. Successful!`, `Files yaLEMAP.bin and binLEMAP.bin are identical`), produced `FP8.bin` (`16K`), `FP8.symtab` (`1.2M`).
- **Headless Emulation Smoke Runs:**
  - `yaAGC` bounded run with assembled `Luminary099` `MAIN.agc.bin` exited cleanly on `timeout` (`exit code 124`, no crash or fault).
  - `yaAGS` bounded run with assembled `FP8.bin` exited cleanly on `timeout` (`exit code 124`, no crash or fault).
  - Overall script result: `==> Virtual AGC Docker verification PASSED.`

> [!NOTE]
> **Documentation-Verified Scope:** Interactive GUI front ends (`yaDSKY`, `yaDEDA`, `wxWidgets` builds) and live TCP peripheral `CDU` pulse-injection sessions are verified by reading Virtual AGC C source (`yaAGC/agc_help.c`, `yaAGC/agc_cli.c`, `yaDSKY/`, `yaDEDA/`) rather than launching an X11/wxWidgets GUI window inside headless Docker.

---

## 3. Modern Code Examples (`42 - Modern Code Examples/`) (**Locally Executed & Verified**)

All three educational implementations (`status: explanatory-model`) passed their test suites with zero warnings or failures:

1. **Python 3 (`unittest`, stdlib only):**
   - Command: `python3 -m unittest discover -s "book/42 - Modern Code Examples/python/tests" -v`
   - Observed Output: `Ran 13 tests in 0.003s` — `OK` (covering 1's complement `+0`/`-0`/EAC/overflow/parity, REFSMMAT orthogonality, Battin Kalman convergence, powered descent targeting, Kepler RK4 energy conservation, elliptical & fast hyperbolic Lambert transfer convergence, DAP phase-plane limit cycle, DPS TVC stabilization, and `1201`/`1202` scheduler recovery).
2. **TypeScript (`tsc` strict + Node v24 native `.ts` `node:test`):**
   - Command: `tsc -p "book/42 - Modern Code Examples/typescript/tsconfig.json" && node --test "book/42 - Modern Code Examples/typescript/tests/apollo_architecture.test.ts"`
   - Observed Output: `tests 4`, `suites 3`, `pass 4`, `fail 0` (`duration_ms 52.635625`), covering Executive/Waitlist/`01202`/`01203` alarms, Interpreter VM vector/stack execution, and DSKY `V37E`/`V16N68`/`V05N09` workflows.
3. **C11 (`cc -std=c11 -Wall -Wextra -Werror`):**
   - Command: `BIN="$(mktemp /tmp/test_agc_cpu.XXXXXX)" && cc -std=c11 -Wall -Wextra -Werror "book/42 - Modern Code Examples/c/agc_cpu.c" "book/42 - Modern Code Examples/c/test_agc_cpu.c" -o "$BIN" && "$BIN" && rm -f "$BIN"`
   - Observed Output: `All C11 Block II AGC CPU model tests passed.` (includes `odabs` and overflow interrupt-inhibit regression tests; temp binary cleaned up immediately).

---

## 4. Automated Vault Validation (`tools/validate_vault.py`) & Gate 2 Repair Sync

- **Standard Run:** `python3 tools/validate_vault.py` — **PASS** (`16 / 16` checks `PASS`, `0` errors, `0` warnings, `397` notes scanned, `33` assets scanned, `51` Mermaid diagrams linted, `148,567` prose words across `00`–`20`, `30`–`36`, `41`, `43`).
- **Gate 2 Repairs (`R1`–`R8`):** Primary-source fixes across Chapters `03`–`17`, `10/10` SVG & `.mmd` diagram updates in `91 - Diagrams/`, Python hyperbolic Lambert + C11 `odabs`/overflow-interrupt-inhibit regression tests, and closed blind spots in `tools/validate_vault.py`.
- **External Links Flag (`--check-external-links`):** Checked `0` Markdown-formatted external links (`[label](https://...)`) because `book/92 - References/REF-*.md` records `Original URL` and `Archival URL` as bare URLs (documented in [[VALIDATION]]).
- **Mermaid CLI (`mmdc`) Limitation:** `mmdc` is not installed locally on the host; all 51 Mermaid blocks across `book/` passed the automated Mermaid syntax linter in `tools/validate_vault.py`, and manual Obsidian preview renders Mermaid natively without external tools.

See [[VALIDATION]], [[PROGRESS]], and [[CHANGELOG]] for full milestone records.
