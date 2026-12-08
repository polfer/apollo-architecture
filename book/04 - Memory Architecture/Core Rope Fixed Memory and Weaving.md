---
title: Core Rope Fixed Memory and Weaving
aliases:
  - Core Rope Memory
  - LOL Memory
tags:
  - apollo
  - memory
  - core-rope
  - rom
  - manufacturing
type: technical-note
chapter: 4
section: 04 - Memory Architecture
systems:
  - AGC
status: verified
order: 3
prev: "[[Erasable Ferrite Core Memory]]"
next: "[[Word Format and Parity Checking]]"
sources:
  - REF-HIST-002
  - REF-NASA-002
  - REF-MEM-001
  - REF-IMG-005
  - REF-IMG-021
---

# Core Rope Fixed Memory and Weaving

**Navigation:** [[Table of Contents]] | [[Chapter 04 - Memory Architecture]] | Prev: [[Erasable Ferrite Core Memory]] | Next: [[Word Format and Parity Checking]]
**Related:** [[Erasable Ferrite Core Memory]] | [[Word Format and Parity Checking]] | [[Core Rope Fixed Memory]] | [[Core Rope Weaving Factory Freeze and Flight Release]]
**Sources & Docs:** [[REF-HIST-002]] | [[REF-NASA-002]] | [[REF-MEM-001]] | [[REF-IMG-005]] | [[REF-IMG-021]]

---

If erasable core memory was standard 1960s aerospace practice, **Core Rope Fixed Memory**—originated at MIT Instrumentation Laboratory in the late 1950s and refined for `Polaris` and `Apollo`—was an extraordinary feat of physical information compression ([[REF-HIST-002]], [[REF-NASA-002]]). Where coincident-current RAM required **one ferrite core per bit** (`32,768` cores for `2,048` 16-bit words), core rope reversed the geometry: **each ferrite core acted as a multi-winding pulse transformer encoding *an entire 16-bit word* (and through inhibit-winding multiplexing, multiple words per core!), packing `36,864` 16-bit words (`589,824` bits) into six rugged potted modules in Tray B!**

![[AGC-Core-Rope-Memory-NASA.jpg|650]]
**Figure 4.1:** Block II `AGC` Core Rope Fixed Memory module (`6,144` words per module; six modules = `36,864` words total), showing the dense physical bundles of sense wires threaded around magnetic cores prior to potting. *Provenance:* NASA archival photograph, see [[REF-IMG-005]].

## How Core Rope Encodes Bits Physically

In conventional magnetic core RAM, the wire pattern is uniform (`X`/`Y` grid) and the *magnetic polarity* of each core stores `0` or `1`. In core rope ROM, **the magnetic cores themselves store no data at all**—the data is permanently encoded in the **physical topology of the sense wires**:

- Every **sense wire** corresponds to one **bit position** (`D15..D1` plus `P`, so `16` sense wires per word-group, or multiplexed strands across sub-ropes).
- Every **word address** (via X/Y selection + inhibit/strand windings) selectively switches **one specific ferrite transformer core** during a read cycle (`T1`–`T5`) and resets it afterward (`T8`–`T10`) ([[REF-HIST-002]], [[REF-NASA-002]]).
- As each sense wire weaves down the rope frame:
  - If bit $k$ of word $W$ is **`1`**, sense wire $k$ is threaded **through the center hole** of core $W$. When core $W$ switches magnetic flux, Faraday's law induces a voltage pulse on sense wire $k$ ($\mathcal{E} = -N\, d\Phi/dt$), latching a **`1`** into bit $k$ of register `G`!
  - If bit $k$ of word $W$ is **`0`**, sense wire $k$ **bypasses the outside** of core $W$. No flux links the wire, zero net pulse is induced, and `G` latches a **`0`**!

![[Core-Rope-Sense-Line-Principle.svg|650]]
**Figure 4.2:** Schematic principle of core rope bit encoding: passing a sense wire *through* a selected toroidal core induces a pulse (`1`), while routing the wire *outside* the core yields zero induced pulse (`0`), allowing a single core to encode many bits simultaneously. *Provenance:* Original vector diagram grounded in MIT/NASA core rope engineering documentation, see [[REF-IMG-021]].

## Inhibit Winding Multiplexing: Why So Few Cores?

Even with one core per word, `36,864` cores would have been bulky. MIT's core-rope architecture went a step further by combining **coincident core switching** with **strand-select (inhibit) windings**:
- In each Block II rope module (**`6,144` words** = `6` banks × `1,024` words), multiple distinct `16`-bit words shared a single physical ferrite transformer core, dramatically cutting core count compared to one-core-per-word designs ([[REF-HIST-002]], [[REF-NASA-002]]).
- **Verified architectural principle (`evidence-supported`):** Each ferrite core was threaded by multiple separate sets of `16` sense-wire strands (selected by dedicated diode/transistor strand-switching gates driven by the low address bits), while **inhibit lines** suppressed all unselected cores in the matrix so only the single addressed core switched flux! Because core switching energy came from a single shared driver and the read was non-destructive (the core was simply biased back to reset between cycles), core rope achieved **~1,500–2,000 bits per cubic inch**, consumed far less power than RAM, and was **completely immune to radiation bit-flips and power loss**.

> [!WARNING]
> **Archival Note (`evidence-supported`):** Notice how hard it is to visualize core rope without physical blueprints: Raytheon and MIT built several internal strand/matrix variations between Block I (`3` words/core / `512`-core sticks) and Block II (`6,144`-word modules). Exact winding-count numbers per sub-rope stick vary across secondary summaries; what is universally verified is the **Faraday-induction "through = `1`, bypass = `0`" sense-wire principle** paired with **matrix inhibit selection** and **hardware odd-parity strand** ([[REF-HIST-002]], [[REF-NASA-002]]).

## Weaving, Software Freeze, and Zero Field Patchability

Core rope's density came with an unforgiving operational price: **software literally became hardware**.
1. When MIT finalized a flight program (`Luminary 099` or `Comanche 055`), the `YUL` assembler output a verified octal/binary **rope-weaving tape** (`Comanche055.binsource` / `Luminary099.binsource` equivalents).
2. At Raytheon's Waltham facility, skilled textile/electronics operators (often colloquially remembered alongside the "Little Old Lady" / `LOL` memory nickname) fed the punched tape into semi-automated shuttle/needle positioning machines that guided a hollow needle carrying each sense wire *through* or *around* each ferrite core, step by step, across months of fabrication ([[REF-NASA-002]]).
3. Once woven, tested bit-for-bit against the master tape (verifying `BNKSUM` bank checksums and hardware odd parity), and potted in rigid epoxy, **not a single instruction in Fixed Memory could ever be changed** without building a new physical rope module!

```mermaid
flowchart LR
    Code["Verified AGC Assembly (YUL Pass)"] --> Tape["Master Rope-Weaving Tape (Binary + Odd Parity)"]
    Tape --> Weave["Raytheon Semi-Automated Needle Weaving"]
    Weave --> Test["Electrical Continuity & Bank Checksum Verification"]
    Test --> Pot["Epoxy Potting -> Sealed Tray B Flight Module"]
```

> [!TIP]
> Modern firmware engineers talk about "mask ROM" or "OTP fuses," yet even those today can usually be bypassed by bootloader patches in flash. On Apollo, the **8-to-12-week physical rope-weaving lead time** meant flight software underwent a rigid **factory freeze** months before launch (`Luminary 099` underwent intense simulator testing and final rope sign-off ahead of July 1969, with minor operational workarounds handled via Erasable RAM `PAD` loads rather than ROM edits!).

## Knowledge Graph Links

- **Related Notes:** [[Erasable Ferrite Core Memory]] | [[Word Format and Parity Checking]] | [[Core Rope Weaving Factory Freeze and Flight Release]]
- **Hardware:** [[Core Rope Fixed Memory]]
