---
title: Erasable Ferrite Core Memory
aliases:
  - Erasable Core Memory
  - AGC RAM
tags:
  - apollo
  - memory
  - ferrite-core
  - ram
type: technical-note
chapter: 4
section: 04 - Memory Architecture
systems:
  - AGC
status: verified
order: 2
prev: "[[Chapter 04 - Memory Architecture]]"
next: "[[Core Rope Fixed Memory and Weaving]]"
sources:
  - REF-MEM-001
  - REF-HW-001
  - REF-HW-002
  - REF-HIST-002
  - REF-NASA-002
---

# Erasable Ferrite Core Memory

**Navigation:** [[Table of Contents]] | [[Chapter 04 - Memory Architecture]] | Prev: [[Chapter 04 - Memory Architecture]] | Next: [[Core Rope Fixed Memory and Weaving]]
**Related:** [[Core Rope Fixed Memory and Weaving]] | [[Clock Generation Timing and T1-T12 Phases]] | [[Erasable Core Memory]]
**Sources & Docs:** [[REF-MEM-001]] | [[REF-HW-001]] | [[REF-HW-002]] | [[REF-HIST-002]] | [[REF-NASA-002]] | [ERASABLE_ASSIGNMENTS.agc](../../reference/source/agc/Luminary099/ERASABLE_ASSIGNMENTS.agc)

---

The read-write memory ("Erasable" memory) of the Block II Apollo Guidance Computer (`AGC`) held just **`2,048` words** of 16 bits (`15` data bits + `1` odd-parity bit)—a total of **`32,768` bits (`4` kilobytes in modern terms)** ([[REF-MEM-001]], [[REF-HIST-002]]). Yet out of those 2,048 words—actually fewer after subtracting central/interrupt/counter registers (`0000`–`0060₈`)—the flight software ran a multi-job preemptive-interrupt operating system, tracked `6` degree-of-freedom inertial state vectors, ran a recursive Kalman filter, steered a Digital Autopilot, and managed `DSKY` displays.

Understanding both the **electromagnetic physics** of coincident-current core and the **software allocation discipline** it enforced explains why `AGC` programmers treated every single RAM word like precious real estate.

## Coincident-Current Ferrite Core Physics

Each bit of erasable memory was stored as the **clockwise or counterclockwise remanent magnetic flux** of a microscopic toroidal ring of square-loop magnesium-manganese ferrite (~`0.030` inches / `0.76 mm` outer diameter in 1960s aerospace stacks). Because the ferrite exhibits a sharp **square B–H hysteresis loop**:
- Applying a single half-select current ($I/2$) along either an **X row wire** or a **Y column wire** is **below the coercivity threshold** ($H_c$); the core stays in its previous magnetic state.
- Only at the unique **intersection core** receiving **both** $+I_X/2$ and $+I_Y/2$ simultaneously does total magnetic field reach $I$, exceeding $H_c$ and flipping the core's polarity!

```mermaid
flowchart TD
    subgraph CorePlane["Single Bit Plane (64 x 32 = 2,048 Cores)"]
        X["X-Select Line (+I/2)"] --> Core(("Ferrite Core at Intersection (X,Y)"))
        Y["Y-Select Line (+I/2)"] --> Core
        Core -->|"Flux Flip Induces Pulse"| Sense["Diagonal Sense Line -> Sense Amp -> G Reg"]
        Inhibit["Inhibit Line (-I/2 during Write if Bit=0)"] -.->|"Cancels Write Coincidence"| Core
    end
```

In a 3D coincident-current stack (`16` planes stacked vertically, one plane per bit `D15..D1` + `P`), a `2,048`-word memory array requires `64 × 32` X/Y selection lines threading all 16 planes in series, plus one **Sense line** and one **Inhibit line** per bit plane (`16` sense amplifiers and `16` inhibit drivers total) ([[REF-HW-001]], [[REF-HIST-002]]):

1. **Read Phase (`T1`–`T5`, Destructive!):** X and Y drivers send negative half-currents ($-I/2$) to force the selected word's 16 cores into the `0` magnetic state.
   - If a core was previously storing a **`1`**, its magnetic flux reverses sharply (`1 → 0`), inducing a ~30–50 mV pulse on that plane's sense wire, which latches a `1` into the corresponding flip-flop of register **`G`**.
   - If a core was already **`0`**, flux barely moves ("shuttle" noise only), and `G` latches `0`.
   - **Critical side effect:** Reading has *erased* the word from ferrite core (every bit at that address is now `0`)!
2. **Write / Restore Phase (`T8`–`T10`):** X and Y drivers reverse polarity ($+I/2$) to write `1` into all 16 cores at that address—**unless** the bit's **Inhibit driver** injects $-I/2$ along that bit plane's inhibit wire!
   - If bit $k$ of `G` (or the incoming new data on a write instruction like `TS` or `XCH`) is `1`, Inhibit stays off: $+I/2 + I/2 = +I$ flips core $k$ to **`1`**.
   - If bit $k$ is `0`, Inhibit fires ($-I/2$): net current is $+I/2 + I/2 - I/2 = +I/2$, below switching threshold, so core $k$ stays **`0`**.

> [!IMPORTANT]
> Because ferrite core retains magnetic polarity with zero electrical power applied, **erasable memory was non-volatile across power interruptions and `Standby` mode**. When an astronaut switched the `AGC` off or entered `Standby`, state vectors, mission clocks, and pad-loaded constants stayed intact inside Tray B's core stack—provided power shut down cleanly between `MCT` cycles so no destructive read was interrupted before its `T8`–`T10` restore phase!

## Why Only 2,048 Words—and How Software Survived

Why didn't MIT build `8,192` or `16,384` words of erasable RAM? Each `2,048`-word core stack demanded temperature-compensated current drivers (because ferrite coercivity $H_c$ shifts with temperature!), sensitive differential sense amplifiers vulnerable to noise, and hundreds of hand-strung wires through 32,768 fragile ferrite rings—consuming significant volume, mass, and peak driver current ([[REF-HIST-002]]).

Software engineers bridged the `2,048`-word limit through disciplined **static overlay management** visible throughout `Luminary099/ERASABLE_ASSIGNMENTS.agc` ([[REF-MEM-001]]):
- **Shared Temporal Overlays (`EQUALS` / `=`):** Variables used only during powered descent (`P63`–`P66`) physically overlaid the exact same RAM addresses used during rendezvous (`P20`) or orbital alignment (`P52`), because those mission programs never ran concurrently!
- **Banked Scratch vs. Common Pool:** Time-critical interrupt temporaries (`0061`–`0077₈`), `Executive` Core Sets (`8` total sets—`1` active running slot plus `7` queued slots—of `12` words each = `96` words), `5` `VAC` work areas (`5 × 44 = 220` words), and `Waitlist` tables sat in unswitched banks (`E0`–`E2`), while mission-phase routines shared switched banks `E3`–`E7` (`ERASABLE_ASSIGNMENTS.agc` lines 374–443).

For the 95% of memory that never needed to change during flight—instructions, orbital constants, star catalogs, and trigonometric polynomials—MIT turned to an even denser magnetic marvel: **Core Rope Fixed Memory**.

## Knowledge Graph Links

- **Related Notes:** [[Core Rope Fixed Memory and Weaving]] | [[Clock Generation Timing and T1-T12 Phases]] | [[Memory Banking EB FB BB and Superbank]]
- **Hardware:** [[Erasable Core Memory]]
