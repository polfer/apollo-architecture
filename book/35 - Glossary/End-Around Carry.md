---
title: End-Around Carry
aliases:
  - EAC
  - Ones Complement Carry
tags:
  - apollo
  - agc
  - glossary
  - arithmetic
  - ones-complement
type: glossary
chapter: null
section: 35 - Glossary
systems:
  - AGC
status: verified
---

# End-Around Carry

**Navigation:** [[Apollo Computing Glossary]] | [[Ones Complement Fixed-Point Arithmetic]] | [[Bibliography Index]]

**End-Around Carry (`EAC`)** is the hardware adder rule in signed **1's complement arithmetic** whereby a carry out of the most significant bit (`bit 16` in the AGC's 16-bit accumulator `A`) is fed back into the least significant bit (`bit 1`) of the sum ([[REF-DOC-001]], [[REF-AGC-003]]).

- **Why It Is Needed**: In $w$-bit 1's complement, $-x$ is represented as $(2^w - 1) - x$ (bitwise NOT). Adding $x + (-y)$ modulo $2^w$ gives $(2^w - 1) + (x - y)$; whenever $x > y$ (or signs cross zero), the raw sum produces a carry out of $2^w$, leaving $(x - y) - 1$. Wrapping that carry into `bit 1` (`+1`) yields the exact 1's complement difference $x - y$ (verified in `AddSP16` in [agc_engine.c](../../reference/source/virtualagc/yaAGC/agc_engine.c) lines 1142–1152) ([[REF-AGC-003]]).
- **Sign of Zero Subtlety**: Under end-around carry, `(-0) + (+0)` (`77777₈ + 00000₈`) produces `-0` (`77777₈`), and `x + (-x)` produces `-0` (`77777₈`), whereas `(+0) + (+0)` produces `+0` (`00000₈`). Hardware branches `BZF` and `CCS` therefore explicitly test for **both** `+0` and `-0` ([[REF-DOC-001]]).

## Related

- [[Ones Complement Fixed-Point Arithmetic]] | [[AGC Instruction - AD]] | [[AGC Instruction - SU]] | [[AGC Instruction - MSU]]
