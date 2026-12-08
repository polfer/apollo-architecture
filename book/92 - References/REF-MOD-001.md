---
title: REF-MOD-001 - Python AGC Educational Models Suite
aliases:
  - REF-MOD-001
  - Python AGC Models Reference
tags:
  - apollo
  - agc
  - reference
  - python
  - code-example
type: reference
chapter: null
section: 92 - References
systems:
  - AGC
  - PGNCS
  - IMU
  - Apollo-LM
status: explanatory-model
---

# REF-MOD-001: Python AGC Educational Models Suite

- **Title:** *The Architecture of Apollo* — Python 3.9+ Educational Models (`agc_math.py`, `agc_navigation.py`, `agc_orbital.py`, `agc_control_loop.py`, `agc_scheduler_model.py`)
- **Author / Organization:** *The Architecture of Apollo* Project Authors
- **Publication Date:** 2026-12-08
- **Document Identifier:** `REF-MOD-001`
- **Original URL:** Local project deliverable (`book/42 - Modern Code Examples/python/`)
- **Archival URL:** N/A (authored locally within this vault)
- **Retrieval Date:** 2026-12-08
- **Relevant Pages:** Five Python stdlib-only educational modules plus `unittest` suite (`test_agc_examples.py`)
- **Local Location:** [Python AGC Models Guide](../42%20-%20Modern%20Code%20Examples/Python%20AGC%20Models%20Guide.md) and [test_agc_examples.py](../42%20-%20Modern%20Code%20Examples/python/tests/test_agc_examples.py)
- **Copyright / License Status:** Original educational code authored for *The Architecture of Apollo*, grounded in Public Domain MIT Instrumentation Laboratory / NASA Apollo 11 documentation (`Luminary099`, `Comanche055`).
- **Reliability / Provenance Notes:** Classified strictly as `explanatory-model`. Mathematical formulas and scheduler capacities (`7` Core Sets, `5` VACs, `9` Waitlist slots, `01201`/`01202`/`01203` alarms) are derived from primary listings in [[REF-AGC-002]] and [[REF-AGC-005]], while using modern Python floats and discrete ticks for pedagogical clarity rather than bit-exact 28-bit Interpretive emulation.

See also [[Modern Code Examples Index]] and [[REF-AGC-002]].
