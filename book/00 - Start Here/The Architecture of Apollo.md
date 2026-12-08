---
title: The Architecture of Apollo
aliases:
  - Apollo Architecture Home
  - Start Here
tags:
  - apollo
  - landing
  - agc
  - ags
  - architecture
type: landing
chapter: 0
section: 00 - Start Here
systems:
  - AGC
  - AGS
  - DSKY
  - DEDA
  - IMU
  - PGNCS
  - Apollo-CM
  - Apollo-LM
  - Ground
status: verified
---

# The Architecture of Apollo

### Hardware, Software, and the Engineering That Took Humanity to the Moon

*The Architecture of Apollo* is a self-contained technical book and cross-linked engineering reference on the computing systems behind the Apollo program, with deep emphasis on **Apollo 11**, the **Block II Apollo Guidance Computer (AGC)**, and the Lunar Module **Abort Guidance System (AGS)**.

Written for experienced software engineers and computer architects, this vault traces the Apollo computing stack from RTL NOR-gate silicon and hand-woven magnetic core rope up through the priority Executive, Mathematical Interpreter, Digital Autopilot, powered lunar descent, the `1201`/`1202` overload recovery, and independent backup guidance on Apollo 13.

> [!IMPORTANT]
> **Standalone Obsidian Vault:** Open the `book/` directory directly in Obsidian. No third-party plugins, external web servers, or internet connections are required to read the text, inspect Mermaid diagrams, or browse the cross-referenced knowledge graph.

## Start Reading

- [[Table of Contents]] — Complete chapter-by-chapter roadmap across Parts I–XV (`01`–`20`) and Knowledge Graph / Source / Lab sections (`30`–`44`).
- [[Reading Guide]] — Tailored reading paths for systems engineers, hardware architects, GNC learners, and Apollo 11 historians.
- [[Architecture at a Glance]] — High-level technical synthesis comparing the AGC, AGS, DSKY/DEDA, and Ground RTCC systems.
- [[About This Book]] — Scope, epistemic verification standards, primary source archives, and editorial methodology.

## Primary Sources & Reference Foundations

Every technical claim in this book is grounded in verified primary artifacts archived alongside the vault in `reference/` (see [[SOURCE-MANIFEST]] and [[Licenses and Attribution Index]]):

- **Apollo 11 Flight Software:** Command Module `Comanche055` ([[REF-AGC-001]]) and Lunar Module `Luminary099` ([[REF-AGC-002]]).
- **Abort Guidance System Software:** TRW `MARCO 4418` Flight Programs `FP6` and `FP8` ([[REF-AGC-004]]).
- **Emulation & Cross-Assemblers:** Virtual AGC `yaAGC`, `yaYUL`, `yaAGS`, and `yaLEMAP` ([[REF-AGC-003]]).
- **Official NASA & MIT Engineering Reports:** *Apollo 11 Mission Report* `MSC-00171` ([[REF-NASA-001]]), *Computers in Spaceflight* `NASA SP-4214` ([[REF-NASA-002]]), *LM/AGS Design Survey* ([[REF-NASA-003]]), *Apollo 13 Review Board Report* ([[REF-NASA-004]]), and MIT GSOP documents ([[REF-AGC-005]], [[REF-AGC-006]]).

## Vault Standards & Administration

- [[Terminology and Style Guide]] — Five epistemic `status` levels, citation conventions, and octal/fixed-point notation rules.
- [[Canonical Registry]] — Pre-registered unique note stems and `REF-*` allocations across all book sections.
- [[PROJECT]] & [[PLAN]] — Project charter, milestone roadmap, and open research tracking ([[OPEN-QUESTIONS]]).
