---
title: Superbank
aliases:
  - SUPERBNK
  - Channel 7 Superbank
tags:
  - apollo
  - agc
  - glossary
  - memory-banking
  - hardware
type: glossary
chapter: null
section: 35 - Glossary
systems:
  - AGC
status: verified
---

# Superbank

**Navigation:** [[Apollo Computing Glossary]] | [[AGC Memory Map and Superbank Table]] | [[Bibliography Index]]

The **Superbank** mechanism is the Block II AGC hardware bank-extension scheme enabling `FBANK` (`5` bits, encoding banks `00₈`–`37₈` = `32` banks) to address the **top `4` banks (`40₈`–`43₈`)** of the `36`-bank (`36,864`-word) [[Core Rope Fixed Memory]] ([[REF-DOC-001]], [[REF-AGC-003]]).

- **Hardware Rule (`agc_engine.c:721-724`)**: Whenever `12`-bit address `S` falls in fixed-switchable window `2000₈`–`3777₈` and `FB` (`FBANK`) has bits `15–14` both equal to `1` (`FB >= 30₈`, i.e., `(FB & 030₈) == 030₈`), the hardware checks output **I/O `Channel 7` (`SUPERBNK`)** bits `5`–`7` (`0160₈` mask, specifically bit `7` = `0100₈` for `SB = 1`, adding `+010₈` to `FB`, mapping `30₈`–`33₈` -> `40₈`–`43₈`) ([[REF-AGC-003]], [[REF-AGC-002]]).
- **Why Bit `7` Not Preserved Across `BB`?**: Unlike `EB` and `FB`, `Channel 7` (`SUPERBNK`) is **not** mirrored inside the `15`-bit `BB` (`BBANK`) register and is **not** cleared by `GOJAM` (`INPUT_OUTPUT_CHANNEL_BIT_DESCRIPTIONS.agc:46`). Consequently, cross-bank `2CADR`/`BBCON` calls (`BANKCALL`, `POSTJUMP`, `SUPERSW`) must explicitly update `Channel 7` via `WRITE SUPERBNK` or `ROR SUPERBNK` ([[REF-AGC-002]]).

## Related

- [[Core Rope Fixed Memory]] | [[AGC Memory Map and Superbank Table]] | [[AGC Instruction - ROR]] | [[AGC Instruction - WRITE]]
