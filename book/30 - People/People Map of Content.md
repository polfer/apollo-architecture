---
title: People Map of Content
aliases:
  - People MOC
  - Engineers and Crew MOC
tags:
  - apollo
  - people
  - moc
  - knowledge-graph
type: moc
chapter: null
section: 30 - People
systems:
  - AGC
  - AGS
  - DSKY
  - DEDA
  - PGNCS
  - Ground
status: verified
---

# People Map of Content

Apollo's computing systems were the product of thousands of hardware engineers, mathematicians, programmers, flight controllers, manufacturing specialists, and astronauts across the MIT Instrumentation Laboratory, Raytheon, AC Electronics, TRW Systems Group, IBM Federal Systems, Grumman, North American, and NASA Manned Spacecraft Center. These notes profile key documented contributors while avoiding single-individual mythmaking (see [[REF-DOC-008]], [[REF-BIO-002]], and [[Bibliography Index]]).

## MIT Instrumentation Laboratory Leadership & Hardware Architects

- [[Charles Stark Draper]] — Founder and Director of MIT Instrumentation Laboratory; championed inertial navigation and secured the Apollo PGNCS contract.
- [[David Hoag]] — Director of the Apollo Guidance and Navigation Program at MIT/IL; oversaw system integration and sign-off across CM and LM flights.
- [[Eldon Hall]] — Chief hardware architect of Block I and Block II AGC; led adoption of RTL integrated-circuit NOR flatpacks and core rope packaging.
- [[Edward Copps]] — AGC hardware and logic designer; engineered central CPU control sequences, timing, and memory/I/O logic.
- [[Ramon Alonso]] — AGC hardware co-architect (`R30` maintenance, memory/logic design, and early `PINBALL` verb/noun DSKY concept).

## MIT Instrumentation Laboratory Mathematics, OS, & Flight Software

- [[Hal Laning]] — Architect of the AGC real-time operating system (`Executive` priority scheduler and `Waitlist` timed-task dispatcher).
- [[Richard Battin]] — Director of Mission Development; designed the Mathematical Interpreter, Q-guidance, Lambert targeting, and recursive Kalman filter.
- [[Margaret Hamilton]] — Colossus Programming Leader (`Comanche055`) and Software Engineering Director; led flight software engineering, asynchronous restart/error discipline, and `SERVICER`.
- [[Hugh Blair-Smith]] — Co-designer of the Block II AGC instruction set (`EXTEND`, quarter-codes, `EDRUPT`) and the `YUL` cross-assembler.
- [[Allan Klumpp]] — Principal designer of the Lunar Module Powered Descent Guidance equations and `FINDCDUW` GUIDAP interface.
- [[Don Eyles]] — Programmer of the LM Master Ignition Routine (`BURN_BABY_BURN`), `THE_LUNAR_LANDING` (`P63`–`P66`), and Apollo 14 abort-switch bypass.

## TRW Systems Group (Abort Guidance System)

- [[Judith Love Cohen]] — Systems engineer at Space Technology Laboratories / TRW Systems Group who contributed to the Lunar Module Abort Guidance System (AGS).

## NASA Mission Control & Program Coordination

- [[Bill Tindall]] — NASA MSC Apollo Data Priority Coordination chief; authored the "Tindallgrams" aligning MIT software and MSC operations.
- [[Steve Bales]] — Apollo 11 Guidance Officer (GUIDO) in MOCR; made the real-time GO decision during the `1202` and `1201` computer alarms.
- [[Jack Garman]] — NASA MSC guidance computer specialist in the SPAN/backroom; diagnosed `1202`/`1201` Executive overflows and confirmed GO to Bales.

## Flight Crew

- [[Apollo 11 Crew - Armstrong Aldrin Collins]] — Neil A. Armstrong, Edwin E. "Buzz" Aldrin Jr., and Michael Collins: real-time DSKY/PGNCS/AGS operators during lunar landing and rendezvous.

---
**Book Chapters:** [[Chapter 01 - Historical Context]] | [[Chapter 15 - The Apollo 11 Computer Alarms]] | [[Chapter 17 - The Abort Guidance System]] | [[Chapter 18 - Software Engineering]]
**Related:** [[Missions Map of Content]] | [[Hardware Map of Content]] | [[Software Map of Content]] | [[The Architecture of Apollo]]
