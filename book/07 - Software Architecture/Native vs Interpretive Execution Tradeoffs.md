---
title: Native vs Interpretive Execution Tradeoffs
aliases:
  - Native vs Interpretive Execution
  - AGC Interpreter Tradeoffs
tags:
  - apollo
  - software-architecture
  - interpreter
  - performance
  - tradeoffs
type: technical-note
chapter: 7
section: 07 - Software Architecture
systems:
  - AGC
status: verified
order: 5
prev: "[[Interpreter Pushdown Stack and Vector Opcodes]]"
next: "[[Chapter 08 - Operating System]]"
sources:
  - REF-ARCH-001
  - REF-AGC-007
  - REF-NASA-002
  - REF-HW-002
---

# Native vs. Interpretive Execution Tradeoffs

**Navigation:** [[Table of Contents]] | [[Chapter 07 - Software Architecture]] | Prev: [[Interpreter Pushdown Stack and Vector Opcodes]] | Next: [[Chapter 08 - Operating System]]
**Related:** [[The Mathematical Interpreter Virtual Machine]] | [[Interpreter Pushdown Stack and Vector Opcodes]] | [[Chapter 08 - Operating System]] | [[Hardware-Software Co-Design and Abstraction Overhead]]
**Sources & Docs:** [[REF-ARCH-001]] | [[REF-AGC-007]] | [[REF-NASA-002]] | [[REF-HW-002]] | [INTERPRETER.agc](../../reference/source/agc/Luminary099/INTERPRETER.agc)

---

Every abstraction layer in systems engineering trades **CPU cycles** for **code compactness and programmer productivity**. On the Block II `AGC`, that tradeoff was not subtle—it was measured directly in **microseconds per operation** and **words of hand-woven Core Rope ROM**. Why did MIT accept a roughly **10× execution speed penalty** on interpretive math while simultaneously fighting tooth-and-nail to shave single memory cycles (`11.72 µs`) inside the Digital Autopilot and interrupt handlers?

## Quantitative Cost Comparison: Native vs. Interpretive

Look at concrete cycle counts measured directly from `Luminary099/INTERPRETER.agc` and `yaAGC` instruction timings (`agc_engine.c`, [[REF-HW-002]], [[REF-ARCH-001]]):

| Operation | Native `AGC` Execution | Mathematical Interpreter Execution | Overhead Factor & ROM Savings |
| :--- | :--- | :--- | :--- |
| **Simple DP Load (`A,L ← Mem`)** | `EXTEND; DCA X` (`4 MCT` = `46.9 µs`, `2` words) | `DLOAD X` (~`35–45 MCT` = `~410–530 µs` via `DANZIG` → `NEWOPS` → `DIRADRES` → `DLOAD` → `DANZIG`; `1.5` words) | **~`9–11×` slower**; saves ~`0.5–1` word per op, plus automatic `EB`/`FB` switching! |
| **DP Multiply (`28`-bit × `28`-bit)** | Calling `TC DMPSUB` directly (`49 MCT` = `573 µs` + setup/bank call ~`650 µs`, ~`5–8` words per call site) | `DMP X` (`~90–100 MCT` = `~1.1 ms`, **`1.5` words** at call site!) | Only **~`1.7×` slower** than direct `TC DMPSUB` (because math dominates dispatch!), **`4×` smaller** |
| **3D Vector Cross Product (`VXV`)** | Hand-coded `6` calls to `DMPSUB` + `DAS` + bank setup (~`40–60` words inline) | `VXV B_VEC` (**`1.5` words** at call site; ~`4 ms` runtime) | **~`30×` ROM density gain** per call site! |
| **3×3 Matrix × Vector (`MXV`)** | ~`80–120` words inline | `MXV MAT` (**`1.5` words** at call site!) | **~`50×` ROM density gain**! |

Look closely at those numbers:
1. For **trivial operations** (`SLOAD`, `SSP`, `GOTO`), Interpreter dispatch (`DANZIG` + `NEWOPS` + `DIRADRES` + `INDJUMP` + bank restoration) costs ~`30–40 MCT` (`350–470 µs`) of pure VM overhead—making simple integer loops **~10× slower** than native assembly.
2. For **heavy multi-precision math** (`DMP`, `DDV`, `DOT`, `MXV`, `SIN`, `SQRT`), however, the underlying DP/TP subroutine (`DMPSUB` = `573 µs`, `DOTSUB` $\approx 1.8\text{ ms}$, `MXV` $\approx 5.5\text{ ms}$) dominates execution time, so VM dispatch adds only **~10%–40% overhead** while compressing `40–100` words of fragile native bank-switching boilerplate down to **1.5 words**!

## When MIT Chose Native vs. Interpretive

Examining `Luminary099` (`MAIN.agc`, [[REF-AGC-002]]) reveals a crystal-clear architectural boundary between the two worlds:

- **Strictly Native (`Basic` + `Extended` Instructions):**
  - All **Interrupt Service Routines** (`T6RUPT`, `T5RUPT`, `T3RUPT`, `T4RUPT`, `KEYRUPT`, `UPRUPT`, `DOWNRUPT`, `RADARUPT`, `HANDRUPT`)—because ISRs could not allocate `VAC` areas and needed microsecond-deterministic latency.
  - All **`Waitlist` Tasks** (`< 4 ms` ISR budget).
  - The **`Executive`**, **`Waitlist`**, **`PHASE` restart tables**, **`ALARM_AND_ABORT`**, and **`PINBALL_GAME_BUTTONS_AND_LIGHTS`** (DSKY keyboard/display state machine).
  - The entire **Digital Autopilot (`DAP`)** (`P-AXIS`, `Q,R-AXIS`, `TJET_LAW`, `KALMAN_FILTER`, `TRIM_GIMBAL_CONTROL_SYSTEM`)—running every `20–100 ms` with strict CPU budget limits!
- **Predominantly Interpretive (`INTERPRETER.agc`):**
  - **Conic & Keplerian orbital mechanics** (`CONIC_SUBROUTINES.agc`, `TIME_OF_FREE_FALL.agc`).
  - **Encke orbital integration** (`ORBITAL_INTEGRATION.agc`).
  - **Battin Kalman radar/optical measurement incorporation** (`MEASUREMENT_INCORPORATION.agc`).
  - **Lambert targeting & rendezvous burns** (`P30`–`P35`, `LAMBERT_AIMPOINT_GUIDANCE.agc`).
  - **Lunar landing & ascent guidance outer loops** (`LUNAR_LANDING_GUIDANCE_EQUATIONS.agc`, `ASCENT_GUIDANCE.agc`), running at `2.0`-second guidance cycles!

> [!IMPORTANT]
> Notice the **implicit hardware-software co-design**: the `AGC`'s native `MCT` (`11.72 µs`) was too slow to run complex 3D guidance at `100 Hz`, *and* its Core Rope (`36,864` words) was too small to inline 3D math in native instructions. By restricting `100 Hz` / `10 Hz` inner loops to native code and executing `0.5 Hz` outer guidance loops inside a dense bytecode VM (`INTERPRETER`), MIT stayed inside **both** the CPU time budget and the `36K` ROM budget simultaneously!

## Comparison with Modern Bytecode Virtual Machines

| Architectural Feature | AGC Mathematical Interpreter (`1965`) | Modern VMs (`JVM` / `WebAssembly` / `Lua` / `eBPF`) |
| :--- | :--- | :--- |
| **Primary Optimization Goal** | **ROM density** (`36K` Core Rope) + programmer reliability for 3D vector math | Cross-platform portability (`Wasm`/`JVM`), sandboxing (`eBPF`), or JIT throughput |
| **Instruction Format** | Packed `7`-bit opcode pairs + `15`-bit positive Store Codes | `8`-bit bytecodes + LEB128/varint immediates (`Wasm`) or `32`-bit register ops (`Lua`/`eBPF`) |
| **Operand Model** | Hybrid **accumulator (`MPAC`) + pushdown stack (`VAC`)** | Pure operand stack (`JVM`/`Wasm`) or virtual registers (`Lua`/`eBPF`) |
| **Preemption & Context Switch** | Built into **`DANZIG`** dispatch loop (`CCS NEWJOB` every opcode pair!) | Cooperative safepoints (`JVM`/`Go`) or OS thread preemption |
| **Memory Allocation** | Static pool of **`5` `VAC` areas (`44` words each)**; exhaustion raises **`1201` `BAILOUT`** | Heap / dynamic stack allocation with GC or linear memory (`Wasm`) |
| **Type Polymorphism** | Runtime **`MODE` register** (`DP`/`TP`/`Vector`) dispatches `COMP`, `ABS`, `STORE`, `PUSHUP` | Static bytecode verification (`JVM`/`Wasm`) or tagged dynamic values (`Lua`) |

> [!TIP]
> Look closely at **`DANZIG`'s cooperative preemption check (`CCS NEWJOB`)**: every modern developer who has worked on Go goroutine preemption safepoints, Erlang BEAM reduction counting, or async runtimes (`Tokio`) recognizes the exact pattern MIT invented in 1965—checking a single shared scheduler flag at the top of the VM dispatch loop so long-running bytecode yields deterministically to higher-priority work without corrupting multi-word VM state!

With the software architecture and Mathematical Interpreter complete, we hand the narrative baton directly to Part V's operating-system deep dive in [[Chapter 08 - Operating System]].

## Knowledge Graph Links

- **Related Notes:** [[The Mathematical Interpreter Virtual Machine]] | [[Interpreter Pushdown Stack and Vector Opcodes]] | [[Hardware-Software Co-Design and Abstraction Overhead]]
- **Next Chapter:** [[Chapter 08 - Operating System]]
