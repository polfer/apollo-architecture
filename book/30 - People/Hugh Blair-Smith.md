---
title: Hugh Blair-Smith
aliases:
  - Hugh Blair Smith
tags:
  - apollo
  - people
  - agc
  - instruction-set
  - yul
type: person
chapter: null
section: 30 - People
systems:
  - AGC
  - PGNCS
status: verified
---

# Hugh Blair-Smith

**Navigation:** [[People Map of Content]] | [[AGC Instruction Set Reference]] | [[Bibliography Index]]

## Biographical Overview

Hugh Blair-Smith (born 1936) is an American computer architect and software engineer who joined the MIT Instrumentation Laboratory in 1959 and became a principal architect of the Block II AGC instruction set, the **YUL** assembler, and core flight software infrastructure ([[REF-BIO-002]], [[REF-DOC-008]]).

## Documented Contributions to Apollo Computing

1. **Block II AGC Instruction Set Architecture**: While Block I possessed only 11 basic instructions, Blair-Smith helped design the expanded Block II instruction set—introducing the [[AGC Instruction - EXTEND|EXTEND]] prefix mechanism (`TC 6`), quarter-code sub-opcodes (`CCS`, `DAS`, `LXCH`, `INCR`, `ADS`, `DXCH`, `TS`, `XCH`, `DV`, `MSU`, `QXCH`, `AUG`, `DIM`, `SU`), I/O channel instructions (`READ`–`RXOR`, `WOR`), and `EDRUPT`—greatly increasing code density inside the 36K-word core rope ([[REF-DOC-001]], [[REF-BIO-002]]).
2. **The `YUL` Cross-Assembler**: Blair-Smith authored and maintained MIT/IL's **YUL** assembler (running on Honeywell 800/1800 and later IBM 360 mainframes), inventing features such as `EBANK=`/`SBANK=` static bank-tracking, `2CADR`/`BBCON` address-pair generation, `COUNT*` card accounting, and core-rope octal/checksum verification ([[REF-AGC-003]], [[REF-DOC-008]]).
3. **Flight Software Contributions (`Luminary099`)**: Blair-Smith is credited directly in `Luminary099` comments—for example, in [P20-P25.agc](../../reference/source/agc/Luminary099/P20-P25.agc) (line 4420: `MOD NO. 2 BY H. BLAIR-SMITH JULY 2, 1968`), [FINDCDUW--GUIDAP_INTERFACE.agc](../../reference/source/agc/Luminary099/FINDCDUW--GUIDAP_INTERFACE.agc) (line 662), and hardware-subtlety warnings in [DOWN_TELEMETRY_PROGRAM.agc](../../reference/source/agc/Luminary099/DOWN_TELEMETRY_PROGRAM.agc) (line 150) ([[REF-AGC-002]]).

## Key Connections

- **Instructions & Reference:** [[AGC Instruction Set Reference]], [[AGC Instruction - EXTEND]], [[AGC Instruction - DXCH]], [[AGC Instruction - INDEX]]
- **Colleagues:** [[Eldon Hall]], [[Edward Copps]], [[Ramon Alonso]], [[Allan Klumpp]]
- **Hardware:** [[AGC Central Registers]], [[Core Rope Fixed Memory]]
