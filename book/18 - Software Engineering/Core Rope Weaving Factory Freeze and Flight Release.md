---
title: Core Rope Weaving Factory Freeze and Flight Release
aliases:
  - Core Rope Weaving and Freeze
  - Factory Release and Pad Loads
  - Apollo Software Release Process
tags:
  - apollo
  - software-engineering
  - core-rope
  - raytheon
  - flight-release
type: technical-note
chapter: 18
section: 18 - Software Engineering
systems:
  - AGC
  - PGNCS
  - Ground
  - Apollo-CM
  - Apollo-LM
status: verified
order: 5
prev: "[[Digital Hybrid and Hardware-in-the-Loop Verification]]"
next: "[[Chapter 19 - Emulation and Reconstruction]]"
sources:
  - REF-NASA-002
  - REF-SWENG-001
  - REF-SWENG-002
---

# Core Rope Weaving, Factory Freeze, and Flight Release

---
**Navigation:** [[Table of Contents]] | [[Chapter 18 - Software Engineering]] | Prev: [[Digital Hybrid and Hardware-in-the-Loop Verification]] | Next: [[Chapter 19 - Emulation and Reconstruction]]
**Related:** [[Core Rope Fixed Memory and Weaving]] | [[Core Rope Fixed Memory]] | [[Memory Banking EB FB BB and Superbank]]
**Sources & Docs:** [[REF-NASA-002]] | [[REF-SWENG-001]] | [[REF-SWENG-002]] | [NASA-CR-182505_Computers_in_Spaceflight.pdf](../../reference/documents/NASA-CR-182505_Computers_in_Spaceflight.pdf)

---

In modern DevOps, a critical software fix can be compiled, tested, and deployed in minutes. In Apollo, deploying `Comanche055` or `Luminary099` meant **manufacturing an immutable copper-and-ferrite physical artifact**. Once MIT Instrumentation Laboratory and NASA's Software Control Board declared a flight release frozen, the binary bit pattern was woven permanently into six core-rope modules (`B1`–`B6`) at Raytheon's Waltham, Massachusetts factory—an eight-to-twelve-week hardware manufacturing cycle that dominated Apollo's entire software schedule [[REF-NASA-002]], [[REF-SWENG-002]].

![[AGC-Core-Rope-Memory-NASA.jpg|650]]

**Figure 18.2:** A Block II AGC core rope fixed-memory module manufactured by Raytheon. Each module stored `6,144` 16-bit words (`6` banks of `1,024` words) by routing sense wires either through or around magnetic ferrite cores. *Provenance:* NASA / Raytheon / MIT Instrumentation Laboratory public domain archive, see [[REF-IMG-005]].

## From `YUL` Rope Tape to Raytheon's Loom

1. **Flight Release Freeze**: For Apollo 11, `Comanche 055` (`Colossus 2A`, part `2021113-051`) was assembled on April 1, 1969, and `Luminary 099` (`Luminary 1A`, part `2021112-061`) was released for manufacture in spring 1969 (with the final `LMY99` verification listing dated July 14, 1969, two days before launch).
2. **Automated Core-Rope Weaving**: `YUL` converted the assembled 36,864-word binary into punched paper/magnetic factory control tapes (`binsource` equivalents) that drove Raytheon's semi-automated weaving frames. For each bit position across 16 sense lines, an operator guided a needle through (`1`) or around (`0`) tiny magnetic cores held in a matrix, permanently encoding up to 4 words per core (`6,144` words per module, 6 modules per AGC) [[REF-NASA-002]].
3. **Bit-by-Bit Physical Verification**: Because a single misrouted wire could alter an opcode or guidance constant, Raytheon and MIT ran automated continuity and current-pulse testers comparing every single word read out of the potted rope module against the master `YUL` binary tape—followed by full hardware-in-the-loop qualification of the actual flight-bound ropes inside the Block II chassis.

## Living Without Hot-Patches: Erasable Pad Loads and `P27`

What if NASA changed Apollo 11's launch date, landing-site coordinates, or spacecraft inertia *after* the ropes were potted? MIT solved this immutability problem through two disciplined mechanisms:
- **Erasable Pad Loads**: Roughly 100+ constants—landing site `RLS`, target phase times `TCGFBRAK`/`TCGFAPPR`, mass/throttle thresholds `LOWCRIT`/`HIGHCRIT`, and DAP filter gains—resided in `2,048`-word erasable core rather than fixed core rope (`CONTROLLED_CONSTANTS.agc` vs `ERASABLE_ASSIGNMENTS.agc`). Ground engineers verified and loaded these **Pad Loads** directly into erasable RAM shortly before liftoff and could update them in flight via `P27` digital uplink (`UPRUPT`) [[REF-SWENG-001]].
- **Software-Implemented Patches in Erasable (Last Resort)**: Although the AGC could execute instructions out of erasable memory (`0000`–`1777₈`), MIT avoided emergency erasable code patches whenever possible because every erasable word was precious and un-protected against `FRESH START`.

![[Apollo-11-Saturn-V-Launch-S69-39526.jpg|650]]

**Figure 18.3:** Apollo 11 Saturn V liftoff from Kennedy Space Center Pad 39A on July 16, 1969 (`13:32` UTC), carrying *Columbia* (`Comanche055`) and *Eagle* (`Luminary099` and `AGS FP6`) with immutable core-rope programs verified and sealed inside both Block II AGCs. *Provenance:* NASA photograph `S69-39526`, see [[REF-IMG-014]].

## Comparison with Modern Safety-Critical Standards (`DO-178C`)

| Practice | Apollo I-Lab (`1967`–`1969`) | Modern Aerospace (`DO-178C DAL-A` / `NASA-STD-8739.8`) |
| :--- | :--- | :--- |
| **Traceability** | `GSOP` section -> `PCR`/`PCN` -> `YUL` Log Section & listing lines | Bidirectional requirements -> design -> code -> MC/DC structural coverage |
| **Build Determinism** | `YUL` fixed-bank allocation + per-bank bugger checksums + rope verification | Reproducible builds, deterministic tool qualification, signed artifacts |
| **Runtime Constraints** | Static erasable overlays, zero heap, hardware parity & `BAILOUT` | Static allocation (`MISRA-C`/`SPARK`), MMU/partitioning (`ARINC 653`), watchdogs |
| **Deployability** | 8–12 week physical rope weave; erasable Pad Loads for late constants | Flash/EEPROM reprogramming; still requires full regression & FAA/NASA CCB sign-off |

Notice how physical core-rope immutability acted as a forcing function for quality: because MIT knew a bug discovered after rope release could delay a lunar launch window by months, verification rigor shifted upstream into mathematics, peer desk checks, and relentless simulation [[REF-NASA-002]], [[REF-SWENG-002]].

---
**Navigation:** [[Table of Contents]] | [[Chapter 18 - Software Engineering]] | Prev: [[Digital Hybrid and Hardware-in-the-Loop Verification]] | Next: [[Chapter 19 - Emulation and Reconstruction]]
**Related:** [[Chapter 19 - Emulation and Reconstruction]] | [[Core Rope Fixed Memory and Weaving]] | [[Reliability Determinism and Static Allocation]]
**Sources & Docs:** [[REF-NASA-002]] | [[REF-SWENG-001]] | [[REF-SWENG-002]] | [NASA-CR-182505_Computers_in_Spaceflight.pdf](../../reference/documents/NASA-CR-182505_Computers_in_Spaceflight.pdf)
