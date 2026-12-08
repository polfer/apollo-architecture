---
title: Running yaAGC yaAGS and Simulated DSKY
aliases:
  - Running yaAGC and yaAGS
  - Simulated DSKY and DEDA
  - Virtual AGC Peripherals
tags:
  - apollo
  - emulation
  - yaagc
  - yaags
  - yadsky
  - yadeda
type: technical-note
chapter: 19
section: 19 - Emulation and Reconstruction
systems:
  - AGC
  - AGS
  - DSKY
  - DEDA
status: verified
order: 4
prev: "[[Assembling Comanche055 Luminary099 and AGS FP8]]"
next: "[[Debugging Breakpoints Scheduler Traces and 1202 Reproduction]]"
sources:
  - REF-AGC-003
  - REF-EMU-001
---

# Running `yaAGC`, `yaAGS`, and Simulated `DSKY` / `DEDA`

---
**Navigation:** [[Table of Contents]] | [[Chapter 19 - Emulation and Reconstruction]] | Prev: [[Assembling Comanche055 Luminary099 and AGS FP8]] | Next: [[Debugging Breakpoints Scheduler Traces and 1202 Reproduction]]
**Related:** [[DSKY Hardware]] | [[DEDA Hardware]] | [[PINBALL GAME BUTTONS AND LIGHTS Internals]] | [[Lab 10 - Simulated DSKY Workflows]]
**Sources & Docs:** [[REF-AGC-003]] | [[REF-EMU-001]] | [agc_cli.c](../../reference/source/virtualagc/yaAGC/agc_cli.c) | [mainAGS.c](../../reference/source/virtualagc/yaAGS/mainAGS.c) | [yaDSKY main.c](../../reference/source/virtualagc/yaDSKY/src/main.c)

---

Virtual AGC separates the **CPU simulator** (`yaAGC` or `yaAGS`) from **cockpit and spacecraft peripherals** (`yaDSKY`, `yaDEDA`, `yaIMU`, or flight-sim bridges like Orbiter/NASSP) over local TCP sockets. This decoupled architecture lets us verify headless CPU execution inside Docker while documenting interactive GUI wiring transparently.

## 1. Headless `yaAGC` and `yaAGS` Execution (**Verified Locally via Docker**)

In `tools/docker/verify_virtualagc.sh` step `[5/5]`, both CPU emulators are launched headlessly against the freshly assembled `Luminary099` and `FP8` core images:

```sh
# Headless AGC smoke run (bounded 3s timeout; --core accepted for legacy CLI compatibility)
timeout 3s yaAGC --core=MAIN.agc.bin </dev/null

# Headless AGS smoke run (bounded 2s timeout)
timeout 2s yaAGS --core=FP8.bin </dev/null
```

*(Note from [agc_cli.c](../../reference/source/virtualagc/yaAGC/agc_cli.c) lines 58–71: current `yaAGC` prefers `--exec=EXECFILE` or a positional `exec-ropes-file` argument and `--symbols=SYMFILE`, while retaining `--core=` for backwards compatibility; `yaAGS` in [mainAGS.c](../../reference/source/virtualagc/yaAGS/mainAGS.c) lines 194–225 requires `--core=filename` and accepts `--symtab=filename`.)*

**Observed Docker execution results (`verified`):**
- `yaAGC` initializes all 36 fixed banks (`73,728` bytes), binds the TCP peripheral server on default port **`19697`**, and runs `Luminary099` cycles continuously until `timeout` (`exit 124` on bounded timeout, zero faults).
- `yaAGS` loads `FP8.bin` (`4,096` words), binds the AGS TCP server on default port **`19897`** (`mainAGS.c` line 181), and steps `FP8`'s 20 ms `DLY`-synchronized executive continuously until `timeout` (`exit 124`, zero faults).

## 2. Connecting `yaDSKY` and `yaDEDA` Over TCP (**Documentation-Verified**)

When compiled on a graphical desktop host (`GTK+` / `wxWidgets`), `yaDSKY` and `yaDEDA` connect as TCP clients to `yaAGC` (`localhost:19697`) and `yaAGS` (`localhost:19897`), respectively, exchanging 4-byte Virtual AGC I/O channel packets (`ChannelRoutineGeneric`) [[REF-AGC-003]], [[REF-EMU-001]]:

```sh
# Terminal 1: Start Lunar Module AGC with symbol table and no resume file (docs-verified)
yaAGC --exec=MAIN.agc.bin --symbols=MAIN.agc.symtab --no-resume --port=19697

# Terminal 2: Connect Lunar Module DSKY GUI (docs-verified from yaDSKY/src/main.c & LM.ini)
yaDSKY --cfg=LM.ini --port=19697

# Optional Terminal 3 & 4: Start AGS AEA + DEDA GUI (docs-verified from mainAGS.c & yaDEDA/src/main.c)
yaAGS --core=FP8.bin --symtab=FP8.symtab
yaDEDA --port=19897
```

Look at `yaAGC/agc_cli.c` lines 90–94 for a neat multi-computer integration detail: if you run `yaAGC` and `yaAGS` together alongside `yaDEDA`, passing `--debug-deda --deda-quiet` to `yaAGC` lets the AGC parse incoming DEDA telemetry messages without conflicting with `yaAGS`'s own responses on `yaDEDA`.

## 3. Sample `DSKY` Walkthrough on `Luminary099` (**Documentation-Verified**)

Once `yaAGC` and `yaDSKY --cfg=LM.ini` are connected (`documentation-verified` from `virtualagc-Luminary099/PINBALL_GAME__BUTTONS_AND_LIGHTS.agc`—double underscore in the maintained Virtual AGC tree vs. single underscore `PINBALL_GAME_BUTTONS_AND_LIGHTS.agc` in the `chrislgarry` snapshot—and Virtual AGC manuals):
1. At startup (`FRESH START` -> `P00`), the `NO ATT` and `STBY` or `OPR ERR` lamps may indicate uninitialized hardware discretes; keying `V35E` (`VERB 35 ENTR`, Lamp Test) illuminates every 7-segment electroluminescent digit (`+88888`) and status lamp for ~5 seconds via `T4RUPT`.
2. Keying **`V01N02E`** or **`V21N01E`** inspects octal erasable locations, while **`V16N36E`** monitors mission elapsed time (`TIME2`/`TIME1`, `HH:MM:SS.cs`) continuously.
3. Keying **`V37E 00E`** cleanly commands `P00` idle; **`V37E 63E`** enters `P63LM` (`THE_LUNAR_LANDING.agc`), where `Luminary099` executes `R02BOTH` (IMU status check) and awaits simulated `IMU`/`CDU` discretes or flashes `00500` (`P63SPOT3`) if the simulated Landing Radar Position 1 bit (`CHAN33` `BIT6`) is not set.

---
**Navigation:** [[Table of Contents]] | [[Chapter 19 - Emulation and Reconstruction]] | Prev: [[Assembling Comanche055 Luminary099 and AGS FP8]] | Next: [[Debugging Breakpoints Scheduler Traces and 1202 Reproduction]]
**Related:** [[DSKY Verbs Nouns and Programs Reference]] | [[PINBALL DSKY Monitor]] | [[Lab 10 - Simulated DSKY Workflows]]
**Sources & Docs:** [[REF-AGC-003]] | [[REF-EMU-001]] | [agc_cli.c](../../reference/source/virtualagc/yaAGC/agc_cli.c) | [mainAGS.c](../../reference/source/virtualagc/yaAGS/mainAGS.c)
