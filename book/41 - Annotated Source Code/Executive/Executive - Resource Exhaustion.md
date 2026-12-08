---
title: Executive - Resource Exhaustion
aliases:
  - Alarm 1201 and 1202 in Executive
  - Executive Exhaustion
tags:
  - apollo
  - agc
  - luminary099
  - executive
  - alarms
  - 1201-alarm
  - 1202-alarm
  - annotated-source
type: annotated-source
chapter: null
section: 41 - Annotated Source Code
systems:
  - AGC
  - PGNCS
  - Apollo-LM
status: verified
---

# Executive - Resource Exhaustion

**Navigation:** [[Annotated Source Code Index]] | Prev: [[Executive - Priority Handling]] | Next: [[Waitlist - Overview]]
**Related Chapters & KG:** [[Chapter 15 - The Apollo 11 Computer Alarms]] | [[Alarm 1201 VAC vs Alarm 1202 Core Set Exhaustion]] | [[BAILOUT and Alarm Codes]]
**References:** [[REF-LUM-001]] | [[REF-LUM-003]] | [[REF-AGC-002]] | [[REF-NASA-001]]

## Routine Metadata

| Field | Value |
| :--- | :--- |
| **Original Filename** | `EXECUTIVE.agc` |
| **Software Version** | `Luminary 1A` (Revision `099`, Apollo 11 LM; `2021112-061`) |
| **Routine / Symbol** | `FINDVAC2` (`OCT 1201` path), `NEXTCORE` (`OCT 1202` path) |
| **Source Line Range** | Lines `138`–`152` (`FINDVAC2` / `OCT 1201`), `206`–`213` (`NEXTCORE` / `OCT 1202`) |
| **Original Listing Page** | Pages `1106`–`1107` |
| **Upstream Permalink** | https://github.com/virtualagc/virtualagc/blob/master/Luminary099/EXECUTIVE.agc#L138 |
| **Local Original File** | [EXECUTIVE.agc](../../../reference/source/agc/virtualagc-Luminary099/EXECUTIVE.agc) |
| **Purpose** | Detects exhaustion of the 5 static `VAC` work areas (`1201`) or all 7 background Core Sets (`1202`) during job creation and invokes `BAILOUT1` to trigger a controlled software restart (`WHIMPER` -> `ENEMA`) rather than silently dropping jobs or corrupting memory. |
| **Inputs** | `EXECTEM1` = caller's `FBANK` saved at `FINDVAC2`/`NOVAC2` entry; `EXECTEM2` = Core Set loop counter; `NEWLOC` = `2CADR` of job that failed to allocate. |
| **Outputs** | Never returns to caller: sets `A = Q` (call-site return), `L = EXECTEM1` (caller's `FBANK`), and jumps to `BAILOUT1` with inline octal alarm code `1201` or `1202` (`ALMCADR`/`FAILREG` logged, `PROG` lamp lit, software restart executed). |
| **Registers Affected** | `A`, `L`, `Q`, `ALMCADR`, `FAILREG` (via `BAILOUT1`). |
| **Memory Effects** | Handed off to `BAILOUT1` -> `WHIMPER` -> `ENEMA` (`ALARM_AND_ABORT.agc`, `FRESH_START_AND_RESTART.agc`), which clears `LST1`/`LST2`, resets all Core Sets (`PRIORITY` = `-0`) and `VAC1USE`–`VAC5USE`, and restarts protected `PHASE` groups. |
| **Calling Conventions** | Reached only on fall-through when all `CCS VACnUSE` or `CCS PRIORITY` checks fail: `LXCH EXECTEM1; CA Q; TC BAILOUT1; OCT 1201` (or `OCT 1202`). |
| **Execution Constraints** | Runs under `INHINT`; `BAILOUT1` preserves the `2CADR` of the failing allocation call inside `ALMCADR` and logs the octal alarm code in `FAILREG` (`V05N09` readout). |
| **Callers / Callees** | **Callers:** `FINDVAC` / `SPVAC` (`FINDVAC2`), `NOVAC` (`NOVAC2`). **Callees:** `BAILOUT1` ([[Alarm Handling - BAILOUT and POODOO]]). |

---

## Verbatim Assembly Excerpt (`1201` and `1202` Failure Paths)

```agc
0138: FINDVAC2	TS	EXECTEM1	# (SAVE CALLER'S BANK FIRST.)
0139: 		CCS	VAC1USE
0140: 		TCF	VACFOUND
0141: 		CCS	VAC2USE
0142: 		TCF	VACFOUND
0143: 		CCS	VAC3USE
0144: 		TCF	VACFOUND
0145: 		CCS	VAC4USE
0146: 		TCF	VACFOUND
0147: 		CCS	VAC5USE
0148: 		TCF	VACFOUND
0149: 		LXCH	EXECTEM1
0150: 		CA	Q
0151: 		TC	BAILOUT1
0152: 		OCT	1201		# NO VAC AREAS.
...
0206: NEXTCORE	CAF	COREINC
0207: 		ADS	LOCCTR
0208: 		CCS	EXECTEM2
0209: 		TCF	NOVAC3
0210: 		LXCH	EXECTEM1
0211: 		CA	Q
0212: 		TC	BAILOUT1	# NO CORE SETS AVAILABLE.
0213: 		OCT	1202
```

## Architectural Commentary & Historical Verification

> [!IMPORTANT]
> **Primary-Source Clarification on `1201` vs. `1202`:** In `Luminary099/EXECUTIVE.agc`, **Alarm `1201`** is explicitly commented `# NO VAC AREAS.` (lines `151`–`152`: all 5 `VACnUSE` slots occupied), and **Alarm `1202`** is explicitly commented `# NO CORE SETS AVAILABLE.` (lines `212`–`213`: all Core Sets occupied). Secondary retellings sometimes invert these two definitions—always verify against lines `138`–`152` and `206`–`213` of `EXECUTIVE.agc` ([[REF-LUM-001]]).

1. **Why Apollo 11 Triggered Both `1202` and `1201`:** During Apollo 11's powered descent (`P63`/`P64`), spurious rendezvous radar `CDU` pulses stole roughly 15% of AGC CPU cycles via counter-increment memory cycles (`PINC`/`MINC`). Because `SERVICER` (`AVERAGEG`) and `LUNLAND` ran every 2 seconds while lower-priority jobs (`P64` displays, rendezvous radar monitors, etc.) were preempted and queued without finishing before the next 2-second cycle, the Executive's **5 VAC areas** (`1201`) and **7 background Core Sets** (`1202`) filled up ([[REF-NASA-001]]).
2. **Why `BAILOUT1` Was Used Instead of Returning an Error Code:** Both `FINDVAC` and `NOVAC` treat resource exhaustion as a fatal overload of the current workload rather than returning a status flag that every caller might ignore or mishandle. By calling `BAILOUT1` (which turns on the `PROG` alarm light, writes the code to `FAILREG`, and jumps to `WHIMPER` -> `ENEMA`), the AGC immediately jettisons all stale, low-priority queued jobs while preserving critical guidance, throttle, and `SERVICER` state via the `PHASE` restart tables ([[Restart Protection - Overview]]).
3. **Why `LXCH EXECTEM1; CA Q; TC BAILOUT1`:** Because `EXECUTIVE` switched `FBANK` to `BANK 01` in the `FINDVAC`/`NOVAC` stub, `Q` still holds the caller's address while `EXECTEM1` holds the caller's `FBANK`. Packing `Q` into `A` and `EXECTEM1` into `L` before `TC BAILOUT1` ensures `ALMCADR` records *who* tried to allocate the exhausted job, allowing postflight engineers to pinpoint the exact call site (`V05N09` / downlink `FAILREG`).

Proceed to [[Waitlist - Overview]] and [[Alarm Handling - BAILOUT and POODOO]].
