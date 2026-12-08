---
title: Jack Garman
aliases:
  - John R. Garman
tags:
  - apollo
  - people
  - nasa
  - mocr
  - 1202-alarm
type: person
chapter: null
section: 30 - People
systems:
  - AGC
  - PGNCS
  - Ground
status: verified
---

# Jack Garman

**Navigation:** [[People Map of Content]] | [[Missions Map of Content]] | [[Bibliography Index]]

## Biographical Overview

John R. "Jack" Garman (1944–2016) was a NASA Manned Spacecraft Center computer engineer who served in the Apollo 11 Mission Operations Control Room (MOCR) Guidance Support Room (SPAN backroom) and later rose to Chief Information Officer at NASA Johnson Space Center ([[REF-BIO-001]]).

## Documented Contributions to Apollo Computing

1. **Pre-Flight Alarm Contingency Matrix**: Just weeks before Apollo 11, Flight Director Gene Kranz conducted an Apollo 11 descent simulation (`Sim 12`) in which an unexpected `1201`/`1202` Executive overflow alarm triggered a crew abort during training. Recognizing that Executive overflows caused software restarts that recovered gracefully unless sustained continuously, Garman compiled a concise handwritten/typed reference list of every AGC alarm code (`1201`, `1202`, etc.) and its GO/NO-GO recovery criteria ([[REF-BIO-001]], [[REF-DOC-008]]).
2. **Real-Time Diagnosis During Apollo 11 PDI**: On July 20, 1969, when Neil Armstrong reported `"Program Alarm... It's a 1202"` at `102:42:18` GET during `P63` braking, Guidance Officer [[Steve Bales]] called Garman on the backroom loop. Garman checked his alarm list, identified `1202` (`EXECUTIVE OVERFLOW - NO CORE SETS`) and subsequently `1201` (`EXECUTIVE OVERFLOW - NO VAC AREAS`), and immediately advised Bales: **"If it doesn't recur continuously, we're GO"** ([[REF-BIO-001]], [[REF-NASA-001]]).

## Key Connections

- **Events & Alarms:** [[Apollo 11 1201 and 1202 Alarms]], [[Apollo 11 Powered Descent]], [[BAILOUT and Alarm Codes]]
- **Colleagues:** [[Steve Bales]], [[Bill Tindall]], [[Hal Laning]]
- **Software:** [[Executive]], [[Restart Protection and PHASE Tables]]
