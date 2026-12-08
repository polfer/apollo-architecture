---
title: Virtual AGC Source Index
aliases:
  - Virtual AGC Index
  - Emulator Source Index
tags:
  - apollo
  - virtualagc
  - emulator
  - source-index
type: source-index
chapter: null
section: 40 - Original Source Code
systems:
  - AGC
  - AGS
  - DSKY
  - DEDA
status: verified
---

# Virtual AGC Source Index (`yaAGC`, `yaYUL`, `yaAGS`, `yaLEMAP`, `yaDSKY`, `yaDEDA`)

**Navigation:** [[Original Source Code Index]] | [[Source Provenance Summary]] | [[Virtual AGC GPLv2 License Notice]]
**References:** [[REF-AGC-003]] | [[REF-SRC-001]]

This index catalogs the **Virtual AGC** emulator, cross-assembler, and interface source subset archived in `reference/source/virtualagc/` (commit `52654f19a5f13bf12a98fd840fd82508b5630d76`, GPLv2+; 677 total files including GUI pixmaps and source files).

## 1. Component Directory Summary

| Directory | Total Files | `.c`/`.h`/`.py` Files | Total Size (Bytes) |
| :--- | ---: | ---: | ---: |
| `yaAGC/` | 220 | 41 | 1,045,462 |
| `yaYUL/` | 37 | 34 | 397,317 |
| `yaAGS/` | 14 | 11 | 178,266 |
| `yaLEMAP/` | 6 | 2 | 64,234 |
| `yaDEDA/` | 162 | 10 | 569,627 |
| `yaDSKY/` | 230 | 10 | 851,394 |
| `Tools/` | 3 | 3 | 42,590 |

## 2. Core Source Files, Makefiles, & Utilities

| Component | File | Lines | Size (Bytes) | Role |
| :--- | :--- | ---: | ---: | :--- |
| `root` | [COPYING](../../../reference/source/virtualagc/COPYING) | 345 | 18,009 | License / top-level Makefile |
| `root` | [LICENSE.txt](../../../reference/source/virtualagc/LICENSE.txt) | 18 | 704 | License / top-level Makefile |
| `root` | [Makefile](../../../reference/source/virtualagc/Makefile) | 853 | 30,777 | License / top-level Makefile |
| `root` | [Makefile.inc](../../../reference/source/virtualagc/Makefile.inc) | 155 | 5,054 | License / top-level Makefile |
| `root` | [Makefile.yaAGC](../../../reference/source/virtualagc/Makefile.yaAGC) | 1 | 18 | License / top-level Makefile |
| `yaAGC` | [Backtrace.c](../../../reference/source/virtualagc/yaAGC/Backtrace.c) | 393 | 11,689 | C/H/Python source or Makefile |
| `yaAGC` | [DecodeDigitalDownlink.c](../../../reference/source/virtualagc/yaAGC/DecodeDigitalDownlink.c) | 1,633 | 47,673 | C/H/Python source or Makefile |
| `yaAGC` | [DecodeDigitalDownlinkHardcodes.c](../../../reference/source/virtualagc/yaAGC/DecodeDigitalDownlinkHardcodes.c) | 319 | 9,467 | C/H/Python source or Makefile |
| `yaAGC` | [EmbeddedDemo.c](../../../reference/source/virtualagc/yaAGC/EmbeddedDemo.c) | 175 | 6,729 | C/H/Python source or Makefile |
| `yaAGC` | [Makefile](../../../reference/source/virtualagc/yaAGC/Makefile) | 328 | 9,965 | C/H/Python source or Makefile |
| `yaAGC` | [NormalizeSourceName.c](../../../reference/source/virtualagc/yaAGC/NormalizeSourceName.c) | 74 | 3,011 | C/H/Python source or Makefile |
| `yaAGC` | [NullAPI.c](../../../reference/source/virtualagc/yaAGC/NullAPI.c) | 196 | 7,626 | C/H/Python source or Makefile |
| `yaAGC` | [SocketAPI.c](../../../reference/source/virtualagc/yaAGC/SocketAPI.c) | 516 | 16,698 | C/H/Python source or Makefile |
| `yaAGC` | [WinAGC.c](../../../reference/source/virtualagc/yaAGC/WinAGC.c) | 170 | 6,286 | C/H/Python source or Makefile |
| `yaAGC` | [agc_cli.c](../../../reference/source/virtualagc/yaAGC/agc_cli.c) | 336 | 13,668 | C/H/Python source or Makefile |
| `yaAGC` | [agc_cli.h](../../../reference/source/virtualagc/yaAGC/agc_cli.h) | 77 | 2,557 | C/H/Python source or Makefile |
| `yaAGC` | [agc_debug.h](../../../reference/source/virtualagc/yaAGC/agc_debug.h) | 48 | 1,579 | C/H/Python source or Makefile |
| `yaAGC` | [agc_debugger.c](../../../reference/source/virtualagc/yaAGC/agc_debugger.c) | 1,450 | 39,364 | C/H/Python source or Makefile |
| `yaAGC` | [agc_debugger.h](../../../reference/source/virtualagc/yaAGC/agc_debugger.h) | 102 | 3,626 | C/H/Python source or Makefile |
| `yaAGC` | [agc_disassembler.c](../../../reference/source/virtualagc/yaAGC/agc_disassembler.c) | 287 | 8,715 | C/H/Python source or Makefile |
| `yaAGC` | [agc_disassembler.h](../../../reference/source/virtualagc/yaAGC/agc_disassembler.h) | 44 | 1,788 | C/H/Python source or Makefile |
| `yaAGC` | [agc_engine.c](../../../reference/source/virtualagc/yaAGC/agc_engine.c) | 3,519 | 120,098 | Block II AGC CPU instruction & cycle simulator |
| `yaAGC` | [agc_engine.h](../../../reference/source/virtualagc/yaAGC/agc_engine.h) | 618 | 23,265 | C/H/Python source or Makefile |
| `yaAGC` | [agc_engine_init.c](../../../reference/source/virtualagc/yaAGC/agc_engine_init.c) | 505 | 15,422 | C/H/Python source or Makefile |
| `yaAGC` | [agc_gdbmi.c](../../../reference/source/virtualagc/yaAGC/agc_gdbmi.c) | 2,204 | 56,875 | C/H/Python source or Makefile |
| `yaAGC` | [agc_gdbmi.h](../../../reference/source/virtualagc/yaAGC/agc_gdbmi.h) | 61 | 1,521 | C/H/Python source or Makefile |
| `yaAGC` | [agc_help.c](../../../reference/source/virtualagc/yaAGC/agc_help.c) | 665 | 21,101 | C/H/Python source or Makefile |
| `yaAGC` | [agc_help.h](../../../reference/source/virtualagc/yaAGC/agc_help.h) | 7 | 110 | C/H/Python source or Makefile |
| `yaAGC` | [agc_simulator.c](../../../reference/source/virtualagc/yaAGC/agc_simulator.c) | 321 | 9,853 | C/H/Python source or Makefile |
| `yaAGC` | [agc_simulator.h](../../../reference/source/virtualagc/yaAGC/agc_simulator.h) | 98 | 2,929 | C/H/Python source or Makefile |
| `yaAGC` | [agc_symtab.c](../../../reference/source/virtualagc/yaAGC/agc_symtab.c) | 1,186 | 36,466 | C/H/Python source or Makefile |
| `yaAGC` | [agc_symtab.h](../../../reference/source/virtualagc/yaAGC/agc_symtab.h) | 233 | 11,354 | C/H/Python source or Makefile |
| `yaAGC` | [agc_utilities.c](../../../reference/source/virtualagc/yaAGC/agc_utilities.c) | 401 | 12,806 | C/H/Python source or Makefile |
| `yaAGC` | [dddScrape.py](../../../reference/source/virtualagc/yaAGC/dddScrape.py) | 129 | 4,144 | C/H/Python source or Makefile |
| `yaAGC` | [dddUnscrape.py](../../../reference/source/virtualagc/yaAGC/dddUnscrape.py) | 109 | 4,243 | C/H/Python source or Makefile |
| `yaAGC` | [main.c](../../../reference/source/virtualagc/yaAGC/main.c) | 80 | 2,956 | C/H/Python source or Makefile |
| `yaAGC` | [nbfgets.c](../../../reference/source/virtualagc/yaAGC/nbfgets.c) | 348 | 9,932 | C/H/Python source or Makefile |
| `yaAGC` | [random.c](../../../reference/source/virtualagc/yaAGC/random.c) | 416 | 14,894 | C/H/Python source or Makefile |
| `yaAGC` | [regex.c](../../../reference/source/virtualagc/yaAGC/regex.c) | 4,973 | 161,664 | C/H/Python source or Makefile |
| `yaAGC` | [regex.h](../../../reference/source/virtualagc/yaAGC/regex.h) | 496 | 18,702 | C/H/Python source or Makefile |
| `yaAGC` | [rfopen.c](../../../reference/source/virtualagc/yaAGC/rfopen.c) | 91 | 3,482 | C/H/Python source or Makefile |
| `yaAGC` | [ringbuffer.c](../../../reference/source/virtualagc/yaAGC/ringbuffer.c) | 68 | 2,176 | C/H/Python source or Makefile |
| `yaAGC` | [ringbuffer.h](../../../reference/source/virtualagc/yaAGC/ringbuffer.h) | 40 | 1,476 | C/H/Python source or Makefile |
| `yaAGC` | [ringbuffer_api.c](../../../reference/source/virtualagc/yaAGC/ringbuffer_api.c) | 196 | 6,578 | C/H/Python source or Makefile |
| `yaAGC` | [telemetryWordNumberConverter.py](../../../reference/source/virtualagc/yaAGC/telemetryWordNumberConverter.py) | 26 | 912 | C/H/Python source or Makefile |
| `yaAGC` | [wasm.c](../../../reference/source/virtualagc/yaAGC/wasm.c) | 187 | 5,292 | C/H/Python source or Makefile |
| `yaAGC` | [yaAGC.h](../../../reference/source/virtualagc/yaAGC/yaAGC.h) | 137 | 4,055 | C/H/Python source or Makefile |
| `yaYUL` | [GetOctOrDec.c](../../../reference/source/virtualagc/yaYUL/GetOctOrDec.c) | 84 | 2,343 | C/H/Python source or Makefile |
| `yaYUL` | [IncPc.c](../../../reference/source/virtualagc/yaYUL/IncPc.c) | 181 | 6,440 | C/H/Python source or Makefile |
| `yaYUL` | [Makefile](../../../reference/source/virtualagc/yaYUL/Makefile) | 90 | 2,520 | C/H/Python source or Makefile |
| `yaYUL` | [Parse2CADR.c](../../../reference/source/virtualagc/yaYUL/Parse2CADR.c) | 144 | 5,202 | C/H/Python source or Makefile |
| `yaYUL` | [Parse2DEC.c](../../../reference/source/virtualagc/yaYUL/Parse2DEC.c) | 462 | 15,129 | C/H/Python source or Makefile |
| `yaYUL` | [Parse2FCADR.c](../../../reference/source/virtualagc/yaYUL/Parse2FCADR.c) | 110 | 3,745 | C/H/Python source or Makefile |
| `yaYUL` | [ParseBANK.c](../../../reference/source/virtualagc/yaYUL/ParseBANK.c) | 320 | 10,956 | C/H/Python source or Makefile |
| `yaYUL` | [ParseBBCON.c](../../../reference/source/virtualagc/yaYUL/ParseBBCON.c) | 201 | 7,402 | C/H/Python source or Makefile |
| `yaYUL` | [ParseBLOCK.c](../../../reference/source/virtualagc/yaYUL/ParseBLOCK.c) | 101 | 3,297 | C/H/Python source or Makefile |
| `yaYUL` | [ParseCADR.c](../../../reference/source/virtualagc/yaYUL/ParseCADR.c) | 183 | 5,634 | C/H/Python source or Makefile |
| `yaYUL` | [ParseCHECKequals.c](../../../reference/source/virtualagc/yaYUL/ParseCHECKequals.c) | 136 | 3,968 | C/H/Python source or Makefile |
| `yaYUL` | [ParseEBANKEquals.c](../../../reference/source/virtualagc/yaYUL/ParseEBANKEquals.c) | 127 | 3,840 | C/H/Python source or Makefile |
| `yaYUL` | [ParseECADR.c](../../../reference/source/virtualagc/yaYUL/ParseECADR.c) | 138 | 4,000 | C/H/Python source or Makefile |
| `yaYUL` | [ParseEQUALS.c](../../../reference/source/virtualagc/yaYUL/ParseEQUALS.c) | 269 | 9,110 | C/H/Python source or Makefile |
| `yaYUL` | [ParseERASE.c](../../../reference/source/virtualagc/yaYUL/ParseERASE.c) | 185 | 6,644 | C/H/Python source or Makefile |
| `yaYUL` | [ParseEqMinus.c](../../../reference/source/virtualagc/yaYUL/ParseEqMinus.c) | 98 | 3,234 | C/H/Python source or Makefile |
| `yaYUL` | [ParseEqualsECADR.c](../../../reference/source/virtualagc/yaYUL/ParseEqualsECADR.c) | 40 | 1,324 | C/H/Python source or Makefile |
| `yaYUL` | [ParseGENADR.c](../../../reference/source/virtualagc/yaYUL/ParseGENADR.c) | 145 | 5,046 | C/H/Python source or Makefile |
| `yaYUL` | [ParseGeneral.c](../../../reference/source/virtualagc/yaYUL/ParseGeneral.c) | 473 | 16,061 | C/H/Python source or Makefile |
| `yaYUL` | [ParseINDEX.c](../../../reference/source/virtualagc/yaYUL/ParseINDEX.c) | 110 | 3,293 | C/H/Python source or Makefile |
| `yaYUL` | [ParseInterpretiveOperand.c](../../../reference/source/virtualagc/yaYUL/ParseInterpretiveOperand.c) | 305 | 7,589 | C/H/Python source or Makefile |
| `yaYUL` | [ParseOCT.c](../../../reference/source/virtualagc/yaYUL/ParseOCT.c) | 141 | 4,223 | C/H/Python source or Makefile |
| `yaYUL` | [ParseSBANKEquals.c](../../../reference/source/virtualagc/yaYUL/ParseSBANKEquals.c) | 136 | 4,735 | C/H/Python source or Makefile |
| `yaYUL` | [ParseSETLOC.c](../../../reference/source/virtualagc/yaYUL/ParseSETLOC.c) | 122 | 4,663 | C/H/Python source or Makefile |
| `yaYUL` | [ParseST.c](../../../reference/source/virtualagc/yaYUL/ParseST.c) | 304 | 9,917 | C/H/Python source or Makefile |
| `yaYUL` | [ParseXCADR.c](../../../reference/source/virtualagc/yaYUL/ParseXCADR.c) | 128 | 3,952 | C/H/Python source or Makefile |
| `yaYUL` | [Pass.c](../../../reference/source/virtualagc/yaYUL/Pass.c) | 2,877 | 109,252 | C/H/Python source or Makefile |
| `yaYUL` | [PseudoToSegmented.c](../../../reference/source/virtualagc/yaYUL/PseudoToSegmented.c) | 142 | 5,048 | C/H/Python source or Makefile |
| `yaYUL` | [SymbolPass.c](../../../reference/source/virtualagc/yaYUL/SymbolPass.c) | 231 | 6,988 | C/H/Python source or Makefile |
| `yaYUL` | [SymbolTable.c](../../../reference/source/virtualagc/yaYUL/SymbolTable.c) | 1,461 | 47,149 | C/H/Python source or Makefile |
| `yaYUL` | [Utilities.c](../../../reference/source/virtualagc/yaYUL/Utilities.c) | 162 | 4,430 | C/H/Python source or Makefile |
| `yaYUL` | [strcmpEBCDIC.c](../../../reference/source/virtualagc/yaYUL/strcmpEBCDIC.c) | 207 | 7,987 | C/H/Python source or Makefile |
| `yaYUL` | [yaYUL.c](../../../reference/source/virtualagc/yaYUL/yaYUL.c) | 788 | 32,007 | Block I/II AGC YUL/GAP cross-assembler main |
| `yaYUL` | [yaYUL.h](../../../reference/source/virtualagc/yaYUL/yaYUL.h) | 624 | 24,845 | C/H/Python source or Makefile |
| `yaYUL` | [yul2agc.c](../../../reference/source/virtualagc/yaYUL/yul2agc.c) | 123 | 4,021 | C/H/Python source or Makefile |
| `yaAGS` | [Backtrace.c](../../../reference/source/virtualagc/yaAGS/Backtrace.c) | 230 | 7,611 | C/H/Python source or Makefile |
| `yaAGS` | [DebuggerHookAGS.c](../../../reference/source/virtualagc/yaAGS/DebuggerHookAGS.c) | 1,110 | 33,320 | C/H/Python source or Makefile |
| `yaAGS` | [Makefile](../../../reference/source/virtualagc/yaAGS/Makefile) | 151 | 5,484 | C/H/Python source or Makefile |
| `yaAGS` | [ParseSocket.c](../../../reference/source/virtualagc/yaAGS/ParseSocket.c) | 210 | 6,330 | C/H/Python source or Makefile |
| `yaAGS` | [SocketAPI_AGS.c](../../../reference/source/virtualagc/yaAGS/SocketAPI_AGS.c) | 317 | 10,545 | C/H/Python source or Makefile |
| `yaAGS` | [aea_engine.c](../../../reference/source/virtualagc/yaAGS/aea_engine.c) | 1,095 | 38,138 | C/H/Python source or Makefile |
| `yaAGS` | [aea_engine.h](../../../reference/source/virtualagc/yaAGS/aea_engine.h) | 142 | 5,096 | C/H/Python source or Makefile |
| `yaAGS` | [aea_engine_init.c](../../../reference/source/virtualagc/yaAGS/aea_engine_init.c) | 238 | 6,652 | C/H/Python source or Makefile |
| `yaAGS` | [mainAGS.c](../../../reference/source/virtualagc/yaAGS/mainAGS.c) | 324 | 11,957 | C/H/Python source or Makefile |
| `yaAGS` | [nbfgets.c](../../../reference/source/virtualagc/yaAGS/nbfgets.c) | 267 | 8,075 | C/H/Python source or Makefile |
| `yaAGS` | [symbol_table.c](../../../reference/source/virtualagc/yaAGS/symbol_table.c) | 1,107 | 34,933 | C/H/Python source or Makefile |
| `yaAGS` | [yaAEA.h](../../../reference/source/virtualagc/yaAGS/yaAEA.h) | 80 | 2,207 | C/H/Python source or Makefile |
| `yaLEMAP` | [Makefile](../../../reference/source/virtualagc/yaLEMAP/Makefile) | 135 | 4,778 | C/H/Python source or Makefile |
| `yaLEMAP` | [binLEMAP.c](../../../reference/source/virtualagc/yaLEMAP/binLEMAP.c) | 268 | 7,830 | C/H/Python source or Makefile |
| `yaLEMAP` | [yaLEMAP.c](../../../reference/source/virtualagc/yaLEMAP/yaLEMAP.c) | 1,590 | 44,093 | TRW MARCO 4418 AGS LEMAP cross-assembler |
| `yaDEDA` | [README](../../../reference/source/virtualagc/yaDEDA/README) | 0 | 0 | C/H/Python source or Makefile |
| `yaDEDA` | [acconfig.h](../../../reference/source/virtualagc/yaDEDA/acconfig.h) | 7 | 142 | C/H/Python source or Makefile |
| `yaDEDA` | [src/Backtrace.c](../../../reference/source/virtualagc/yaDEDA/src/Backtrace.c) | 231 | 7,635 | C/H/Python source or Makefile |
| `yaDEDA` | [src/callbacks.c](../../../reference/source/virtualagc/yaDEDA/src/callbacks.c) | 757 | 21,757 | C/H/Python source or Makefile |
| `yaDEDA` | [src/callbacks.h](../../../reference/source/virtualagc/yaDEDA/src/callbacks.h) | 135 | 4,710 | C/H/Python source or Makefile |
| `yaDEDA` | [src/hCreateMainWindow.c](../../../reference/source/virtualagc/yaDEDA/src/hCreateMainWindow.c) | 80 | 2,520 | C/H/Python source or Makefile |
| `yaDEDA` | [src/interface.c](../../../reference/source/virtualagc/yaDEDA/src/interface.c) | 517 | 19,126 | C/H/Python source or Makefile |
| `yaDEDA` | [src/interface.h](../../../reference/source/virtualagc/yaDEDA/src/interface.h) | 5 | 98 | C/H/Python source or Makefile |
| `yaDEDA` | [src/main.c](../../../reference/source/virtualagc/yaDEDA/src/main.c) | 245 | 7,776 | C/H/Python source or Makefile |
| `yaDEDA` | [src/support.c](../../../reference/source/virtualagc/yaDEDA/src/support.c) | 144 | 3,671 | C/H/Python source or Makefile |
| `yaDEDA` | [src/support.h](../../../reference/source/virtualagc/yaDEDA/src/support.h) | 67 | 1,878 | C/H/Python source or Makefile |
| `yaDSKY` | [README](../../../reference/source/virtualagc/yaDSKY/README) | 0 | 0 | C/H/Python source or Makefile |
| `yaDSKY` | [acconfig.h](../../../reference/source/virtualagc/yaDSKY/acconfig.h) | 7 | 142 | C/H/Python source or Makefile |
| `yaDSKY` | [src/Backtrace.c](../../../reference/source/virtualagc/yaDSKY/src/Backtrace.c) | 230 | 7,610 | C/H/Python source or Makefile |
| `yaDSKY` | [src/callbacks.c](../../../reference/source/virtualagc/yaDSKY/src/callbacks.c) | 1,196 | 32,486 | C/H/Python source or Makefile |
| `yaDSKY` | [src/callbacks.h](../../../reference/source/virtualagc/yaDSKY/src/callbacks.h) | 400 | 15,522 | C/H/Python source or Makefile |
| `yaDSKY` | [src/hCreateMainWindow.c](../../../reference/source/virtualagc/yaDSKY/src/hCreateMainWindow.c) | 73 | 2,168 | C/H/Python source or Makefile |
| `yaDSKY` | [src/interface.c](../../../reference/source/virtualagc/yaDSKY/src/interface.c) | 814 | 33,462 | C/H/Python source or Makefile |
| `yaDSKY` | [src/interface.h](../../../reference/source/virtualagc/yaDSKY/src/interface.h) | 5 | 98 | C/H/Python source or Makefile |
| `yaDSKY` | [src/main.c](../../../reference/source/virtualagc/yaDSKY/src/main.c) | 383 | 14,028 | C/H/Python source or Makefile |
| `yaDSKY` | [src/support.c](../../../reference/source/virtualagc/yaDSKY/src/support.c) | 144 | 3,668 | C/H/Python source or Makefile |
| `yaDSKY` | [src/support.h](../../../reference/source/virtualagc/yaDSKY/src/support.h) | 67 | 1,878 | C/H/Python source or Makefile |
| `Tools` | [checkdec.c](../../../reference/source/virtualagc/Tools/checkdec.c) | 184 | 5,074 | C/H/Python source or Makefile |
| `Tools` | [oct2bin.c](../../../reference/source/virtualagc/Tools/oct2bin.c) | 519 | 18,463 | C/H/Python source or Makefile |
| `Tools` | [ropediff.py](../../../reference/source/virtualagc/Tools/ropediff.py) | 475 | 19,053 | Core-rope binary comparison utility |
