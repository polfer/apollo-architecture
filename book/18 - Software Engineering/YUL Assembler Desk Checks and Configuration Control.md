---
title: YUL Assembler Desk Checks and Configuration Control
aliases:
  - YUL Assembler and Configuration Control
  - Desk Checks and Punch Cards
  - Hugh Blair-Smith YUL
tags:
  - apollo
  - software-engineering
  - yul
  - configuration-control
  - punch-cards
type: technical-note
chapter: 18
section: 18 - Software Engineering
systems:
  - AGC
  - Ground
status: verified
order: 3
prev: "[[GSOP Requirements and Software Organization]]"
next: "[[Digital Hybrid and Hardware-in-the-Loop Verification]]"
sources:
  - REF-AGC-002
  - REF-NASA-002
  - REF-SWENG-001
  - REF-SWENG-002
---

# `YUL` Assembler, Desk Checks, and Configuration Control

---
**Navigation:** [[Table of Contents]] | [[Chapter 18 - Software Engineering]] | Prev: [[GSOP Requirements and Software Organization]] | Next: [[Digital Hybrid and Hardware-in-the-Loop Verification]]
**Related:** [[Hugh Blair-Smith]] | [[YUL Assembly Conventions and Directives]] | [[Memory Banking EB FB BB and Superbank]]
**Sources & Docs:** [[REF-AGC-002]] | [[REF-SWENG-001]] | [[REF-SWENG-002]] | [ASSEMBLY_AND_OPERATION_INFORMATION.agc](../../reference/source/agc/virtualagc-Luminary099/ASSEMBLY_AND_OPERATION_INFORMATION.agc) | [MAIN.agc](../../reference/source/agc/virtualagc-Luminary099/MAIN.agc)

---

In the 1960s, writing 40,000 lines of assembly code across dozens of programmers without automated IDE refactoring or Git merge tools required strict mechanical discipline from the assembler itself. Designed and built by [[Hugh Blair-Smith]] starting on MIT's Honeywell 1800 mainframe (and later ported as **`GAP`**—General Assembler Program—onto IBM System/360 mainframes), the **`YUL` assembler** served simultaneously as compiler, memory-map allocator, parity calculator, and configuration-control auditor [[REF-NASA-002]], [[REF-SWENG-001]].

## Punch-Card Log Sections and `YUL` Memory Discipline

Developers hand-wrote code onto 80-column green coding sheets, which keypunch operators punched onto physical Hollerith decks grouped into named **Log Sections** (`$MAIN.agc` included ~90 `$LOG_SECTION.agc` decks in `Luminary099`). Within each deck, `YUL` enforced several structural safeguards directly visible in `Luminary099`:
1. **Explicit Bank & Erasable Contracts**: Programmers had to declare `BANK NN`, `SETLOC symbol`, and `EBANK= symbol` (`THE_LUNAR_LANDING.agc` lines 35–39). `YUL` verified that every `CADR`/`2CADR` resolved inside the declared bank and flagged out-of-bank jumps or erasable-bank mismatches (`EBANK=`) at assembly time.
2. **Erasable Overlay Auditing**: Because `2,048` words of erasable core were far too small to give every mission program private variables, programs that never ran concurrently (`P32`–`P35` rendezvous vs. `P63`–`P66` landing) **shared** memory regions via explicit `EQUALS` overlays in `ERASABLE_ASSIGNMENTS.agc`. `YUL`'s symbol table and `ERASABLE_ASSIGNMENTS.agc` block comments (`OVERLAY P32-35, INITVEL`) were manually and programmatically audited so concurrent routines—like `SERVICER` and `P64`—never stomped on each other's temporaries.
3. **Automatic Parity and Bank Bugger Words**: Every 15-bit instruction or constant received its 16th odd-parity bit automatically, and `YUL` appended the terminating self-check checksum (**bugger word**) at the end of every populated 1,024-word fixed bank so `AGC_BLOCK_TWO_SELF-CHECK.agc` could detect core-rope corruption in flight.

## Peer Desk Checks, Change Tapes, and Revision Control

Before submitting a deck to the nightly mainframe batch run—which could have an hours-long turnaround—MIT engineers performed exhaustive **desk checks**: tracing instruction cycles, `EXTEND` flags, `INDEX` offsets, overflow paths, and fixed-point binary scaling (`B-7`, `B-28`) line by line on paper printouts [[REF-SWENG-002]].

Once assembled, `YUL` produced a full line-numbered hardcopy listing (like the 1,700+ page `LMY99` printout stamped `Assemble revision 001 of AGC program LMY99 by NASA 2021112-61 / 16:27 JULY 14, 1969`), a **Revision / Change History** showing every card inserted or deleted since the previous assembly via card sequence numbers, and magnetic output tapes. Changes could **only** enter the master assembly tape through numbered `PCN` / `PCR` batches signed by module owners, configuration managers, and testing leads—preventing the "untracked local edit" bugs that plague informal builds [[REF-SWENG-001]], [[REF-SWENG-002]].

---
**Navigation:** [[Table of Contents]] | [[Chapter 18 - Software Engineering]] | Prev: [[GSOP Requirements and Software Organization]] | Next: [[Digital Hybrid and Hardware-in-the-Loop Verification]]
**Related:** [[Hugh Blair-Smith]] | [[YUL Assembly Conventions and Directives]] | [[Assembling Comanche055 Luminary099 and AGS FP8]]
**Sources & Docs:** [[REF-AGC-002]] | [[REF-SWENG-001]] | [[REF-SWENG-002]] | [ASSEMBLY_AND_OPERATION_INFORMATION.agc](../../reference/source/agc/virtualagc-Luminary099/ASSEMBLY_AND_OPERATION_INFORMATION.agc)
