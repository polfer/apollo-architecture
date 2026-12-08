---
title: ASA Strapped-Down Sensors and DEDA Interface
aliases:
  - ASA and DEDA
  - Abort Sensor Assembly
  - Data Entry and Display Assembly
tags:
  - apollo
  - ags
  - asa
  - deda
  - strapped-down
  - direction-cosines
type: technical-note
chapter: 17
section: 17 - The Abort Guidance System
systems:
  - AGS
  - DEDA
  - Apollo-LM
  - AGC
status: verified
order: 4
prev: "[[AEA MARCO 4418 Architecture and Memory]]"
next: "[[AGS LEMAP Software FP6 and FP8 Archival Status]]"
sources:
  - REF-AGC-004
  - REF-NASA-003
  - REF-AGS-001
  - REF-AGS-003
---

# ASA Strapped-Down Sensors and DEDA Interface

---
**Navigation:** [[Table of Contents]] | [[Chapter 17 - The Abort Guidance System]] | Prev: [[AEA MARCO 4418 Architecture and Memory]] | Next: [[AGS LEMAP Software FP6 and FP8 Archival Status]]
**Related:** [[Abort Sensor Assembly]] | [[DEDA Hardware]] | [[Quaternion and REFSMMAT Rotations]] | [[IMU and CDU]]
**Sources & Docs:** [[REF-AGC-004]] | [[REF-NASA-003]] | [[REF-AGS-001]] | [AGS_INITIALIZATION.agc](../../reference/source/agc/virtualagc-Luminary099/AGS_INITIALIZATION.agc) | [FP8.aea](../../reference/source/ags/FP8/FP8.aea)

---

Every mechanical simplification inside the Abort Guidance System moved complexity into software mathematics. Nowhere is that clearer than in the **Abort Sensor Assembly (`ASA`)** and the **Data Entry and Display Assembly (`DEDA`)**.

## Strapped-Down Inertial Navigation (`ASA`)

In the primary PGNCS, the `IMU` mounted three gyroscopes and three accelerometers inside a stabilized three-axis gimbal sphere (`CDU`s) so the accelerometers always pointed along fixed inertial directions (`SM`). The TRW **Abort Sensor Assembly (`ASA`)**, built by Hamilton Standard, eliminated the heavy, power-hungry gimbal hardware altogether: three pulse-rebalanced rate-integrating gyroscopes and three pendulous accelerometers were **bolted directly ("strapped down") to the Lunar Module airframe** inside a thermally controlled aluminum block [[REF-NASA-003]], [[REF-AGS-001]].

Because the `ASA` rotated with the spacecraft, the `AEA` software (`FP8.aea` lines 165–192, `A11`–`A33` direction cosine matrix) had to maintain a **virtual inertial platform in memory** every 20 ms (`50 Hz`):
1. Every 20 ms minor cycle, the `AEA` polled the `ASA` incremental angle pulses (`DAX`, `DAY`, `DAZ`, representing small body rotations $\Delta \boldsymbol{\theta}$ scaled at `2^-6` / `2^-13` with remainders `DAXREM`–`DAZREM`) and body velocity increments (`DVX`, `DVY`, `DVZ`).
2. Using second-order / coning-compensated small-angle updates, the `AEA` rotated the $3 \times 3$ **Direction Cosine Matrix (`A11`–`A33`)** mapping body axes to inertial coordinates, periodically normalizing rows and checking orthogonality errors (`E1`, `E3`, `E13` in `FP8.aea` lines 181–183) so numerical round-off could not skew the virtual platform.
3. It then multiplied body velocity increments `DVX/Y/Z` through the updated direction cosine matrix to obtain inertial velocity increments `DVSX/Y/Z` and integrated them forward alongside lunar gravity `GXDT/Y/Z` (`FP8.aea` lines 153–159).

The great operational advantage of the strapped-down `ASA` was **zero gimbal lock**: unlike the three-gimbal PGNCS `IMU` (which triggered `GIMBAL LOCK` warning above $70^\circ$–$85^\circ$ middle-gimbal pitch), the `ASA` could tumble through any spacecraft attitude mathematically. Its disadvantage was higher gyro drift under rapid angular rates, requiring periodic inflight alignments—either from PGNCS via `V47E` or by lunar-horizon / sun-sighting checks.

## `DEDA` Cockpit Interface and `V47E` LGC Initialization

![[Apollo-11-LM5-Main-Panel-DEDA-AS11-36-5389.jpg|650]]

**Figure 17.2:** Main instrument panel inside LM-5 *Eagle* (`AS11-36-5389`) photographed during Apollo 11 translunar coast, showing the Commander/LMP flight director attitude indicators (`FDAI`) and the TRW `DEDA` keypad/display on the right-hand panel. *Provenance:* NASA photograph `AS11-36-5389`, see [[REF-IMG-015]].

To keep cockpit hardware minimal, the **Data Entry and Display Assembly (`DEDA`)** rejected the AGC's Verb/Noun grammar in favor of a direct **3-digit octal address + 5-digit signed decimal data** protocol (`+` / `-` sign, digits `0`–`9`, `HOLD`, `CLR`, `ENTER`, `READ OUT`, `OPR ERR` lamp) [[REF-NASA-003]], [[REF-AGS-001]]:

- **Direct Address Inspection (`READ OUT`)**: Keying a 3-digit octal address (for example `400` for AGS function selector `S0` or `377` for altitude `H`) and pressing `READ OUT` caused the `AEA` to scale and display that single telemetry/parameter word in decimal (or octal with `SF` / `OCTF` routines at `FP8.aea` lines 79–80).
- **Direct Parameter Entry (`ENTER`)**: Keying `address + sign + 5 digits` and pressing `ENTER` wrote directly into the `AEA`'s `0000`–`3777` memory table—allowing astronauts to command AGS modes (`400 +40000` = External $\Delta v$, `400 +10000` = Abort Ascent) or enter ground-read state vectors by hand.
- **LGC-to-AGS Initialization (`V47E` / `R47`)**: Normally, the crew synchronized the AGS from the primary computer via `Luminary099`'s [AGS_INITIALIZATION.agc](../../reference/source/agc/virtualagc-Luminary099/AGS_INITIALIZATION.agc) (`V47E`). `AGSINIT` verified `REFSMFLG` (raising alarm `220` if bad), zeroed the `ICDU`, `LGC`, and `AEA` attitude angle registers simultaneously, set the AEA clock epoch `AGSK`, and streamed a `140`-word `AGSBUFF` packet containing both LM and CSM position/velocity vectors over the LGC digital downlink directly into the AEA's input channel!

---
**Navigation:** [[Table of Contents]] | [[Chapter 17 - The Abort Guidance System]] | Prev: [[AEA MARCO 4418 Architecture and Memory]] | Next: [[AGS LEMAP Software FP6 and FP8 Archival Status]]
**Related:** [[Abort Sensor Assembly]] | [[DEDA Hardware]] | [[IMU and CDU]]
**Sources & Docs:** [[REF-AGC-004]] | [[REF-NASA-003]] | [[REF-AGS-001]] | [AGS_INITIALIZATION.agc](../../reference/source/agc/virtualagc-Luminary099/AGS_INITIALIZATION.agc) | [FP8.aea](../../reference/source/ags/FP8/FP8.aea)
