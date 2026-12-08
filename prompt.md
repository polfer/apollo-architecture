# Project: The Architecture of Apollo

## Role

Act as a senior computer architect, embedded systems engineer, software historian, technical author, and research librarian.

Create a comprehensive, illustrated technical book about the computing systems that enabled the Apollo missions, with particular emphasis on Apollo 11, the Apollo Guidance Computer (AGC), and the Lunar Module Abort Guidance System (AGS).

The intended reader is an experienced software engineer and computer architect who understands modern programming languages, operating systems, virtual machines, concurrency, distributed systems, and software architecture, but does not necessarily understand 1960s computer engineering, assembly language, or spacecraft navigation.

The book should explain these systems from the physical electronics through the application software and actual mission execution.

## 1. Deliverable

Create a complete, self-contained Obsidian vault in the directory I designate.

**Book title:** The Architecture of Apollo

**Subtitle:** Hardware, Software, and the Engineering That Took Humanity to the Moon

The vault should constitute an original, professionally organized technical book and accompanying reference library.

Target the depth of a 250–350-page illustrated technical book, excluding original source code, historical documents, and reference materials. Treat this as a target for substantive coverage, not a reason to pad the content.

The vault must be readable immediately by opening its root directory in Obsidian. It must not require third-party Obsidian plugins, a web server, or a custom application.

If I have not supplied a destination directory, ask me for one. Inspect the destination before writing. Preserve any unrelated existing files.

## 2. Research and primary sources

Perform substantial research before and throughout the writing process.

Prioritize original engineering documents, source code, technical specifications, mission reports, historical photographs, and first-hand accounts.

Begin with these resources:

- Virtual AGC: https://www.ibiblio.org/apollo/
- Virtual AGC source repository: https://github.com/virtualagc/virtualagc
- Apollo 11 flight software: https://github.com/chrislgarry/Apollo-11
- Virtual AGC engineering document archive: https://www.ibiblio.org/apollo/links2.html
- AGC electrical and mechanical documentation: https://www.ibiblio.org/apollo/ElectroMechanical.html
- John Pultorak's AGC reconstruction: https://ibiblio.org/apollo/Pultorak.html
- NASA Technical Reports Server: https://ntrs.nasa.gov/
- NASA Apollo Lunar Surface Journal
- NASA Apollo Flight Journal
- MIT Museum archives
- MIT Instrumentation Laboratory historical publications
- Draper Laboratory historical archives
- Smithsonian National Air and Space Museum archives

Consult established secondary sources where useful, including:

- Frank O'Brien, *The Apollo Guidance Computer: Architecture and Operation*
- David A. Mindell, *Digital Apollo: Human and Machine in Spaceflight*
- James E. Tomayko, *Computers in Spaceflight: The NASA Experience*
- Don Eyles, *Sunburst and Luminary: An Apollo Memoir*

Discover additional authoritative sources as needed.

Verify that URLs are valid and that the referenced materials actually support the associated claims.

Do not assume that any particular software listing, hardware drawing, or historical document has survived. Identify missing materials, incomplete archives, transcription issues, and disagreements between sources.

The commercial book *Lunar Codex: The Code Behind Apollo 11* from Helios Publishing is thematic inspiration only. Do not reproduce its text, design, organization, or proprietary illustrations. Create an independent work based on primary sources.

## 3. Vault organization

Use a structure substantially similar to the following. Refine it where necessary to improve navigation and maintainability.

```text
The Architecture of Apollo/
├── 00 - Start Here/
│   ├── The Architecture of Apollo.md
│   ├── Table of Contents.md
│   ├── Reading Guide.md
│   ├── Architecture at a Glance.md
│   └── About This Book.md
│
├── 01 - Historical Context/
├── 02 - Spacecraft Systems/
├── 03 - Computer Hardware/
├── 04 - Memory Architecture/
├── 05 - Instruction Set/
├── 06 - Arithmetic and Mathematics/
├── 07 - Software Architecture/
├── 08 - Operating System/
├── 09 - Concurrency and Interrupts/
├── 10 - Fault Tolerance/
├── 11 - Human Computer Interface/
├── 12 - Navigation and Guidance/
├── 13 - Flight Control/
├── 14 - Landing on the Moon/
├── 15 - The Apollo 11 Computer Alarms/
├── 16 - Ascent and Rendezvous/
├── 17 - The Abort Guidance System/
├── 18 - Software Engineering/
├── 19 - Emulation and Reconstruction/
├── 20 - Lessons for Modern Engineers/
│
├── 30 - People/
├── 31 - Missions/
├── 32 - Hardware Components/
├── 33 - Software Components/
├── 34 - Instructions and Opcodes/
├── 35 - Glossary/
├── 36 - Technical Reference/
│
├── 40 - Original Source Code/
│   ├── README.md
│   ├── AGC/
│   │   ├── Comanche055/
│   │   └── Luminary099/
│   ├── AGS/
│   ├── Emulator/
│   └── Source Provenance/
│
├── 41 - Annotated Source Code/
├── 42 - Modern Code Examples/
├── 43 - Laboratory Exercises/
├── 44 - Historical Documents/
│
├── 90 - Images/
│   ├── Historical Photographs/
│   ├── Engineering Drawings/
│   ├── Schematics/
│   ├── Original Illustrations/
│   └── Mission Imagery/
│
├── 91 - Diagrams/
├── 92 - References/
├── 93 - Bibliography/
├── 94 - Research Notes/
├── 95 - Licenses and Attribution/
├── 99 - Project Administration/
└── .obsidian/
```

Use individual notes for substantial topics rather than forcing entire subject areas into enormous Markdown files.

Each chapter directory should contain an introductory chapter index that establishes the intended reading order and connects its constituent notes.

Maintain both a coherent linear book-reading experience and a richly interconnected technical knowledge base.

## 4. Obsidian compatibility

Use native Obsidian conventions throughout.

### Internal links

Use Obsidian wikilinks:

```markdown
[[Executive Scheduler]]
[[Core Rope Memory]]
[[Apollo Guidance Computer|AGC]]
[[Interrupt Handling#Priority]]
```

Use explicit relative vault paths when necessary to resolve ambiguous filenames.

Avoid duplicate note names unless there is a compelling reason.

Create meaningful cross-links between related concepts. Avoid indiscriminate linking of every occurrence of every technical term.

### Embedded images

Store images locally in the vault and embed them using Obsidian syntax:

```markdown
![[AGC Block II Internal Assembly.jpg|650]]
```

Place figure numbers, descriptive captions, provenance, and attribution beneath images.

Do not depend on remotely hosted images for normal reading.

### Frontmatter

Use consistent YAML frontmatter:

```yaml
---
title: Executive Scheduler
aliases:
  - AGC Executive
tags:
  - apollo
  - software-architecture
  - operating-systems
type: technical-note
chapter: 8
systems:
  - AGC
status: verified
---
```

Add additional properties when useful. Define the meaning of each property and verification status in the project documentation.

### Callouts

Use native Obsidian callouts selectively:

```markdown
> [!NOTE]
> Historical context or supplementary information.

> [!IMPORTANT]
> A critical architectural concept.

> [!WARNING]
> A common misconception or limitation.

> [!EXAMPLE]
> A worked technical example.

> [!TIP]
> A connection to modern software engineering.
```

### Navigation

Each chapter and substantive reading note should include appropriate navigation to:

- The main table of contents.
- The containing chapter.
- The preceding and following topics in the intended reading sequence.
- Related technical concepts.
- Associated source code and historical documents.

Configure minimal, portable Obsidian settings where useful. Do not depend on a specific machine, theme, absolute filesystem path, or third-party plugin.

## 5. Illustrations and diagrams

The book must be richly illustrated.

Include historically authentic photographs, original engineering drawings, circuit diagrams, spacecraft illustrations, memory assemblies, circuit boards, astronaut interfaces, and mission imagery.

Create original explanatory diagrams where historical illustrations are insufficient.

Use Mermaid extensively for:

- Hardware architecture.
- Register organization.
- Memory addressing.
- Instruction execution.
- Interrupt handling.
- Executive scheduling.
- Waitlist scheduling.
- Job lifecycle.
- Software component relationships.
- Interpreter execution.
- Navigation data flow.
- Guidance and control feedback loops.
- DSKY interaction.
- Restart protection.
- Alarm handling.
- Mission state transitions.
- AGC and AGS interaction.
- Powered descent.
- Lunar ascent.
- Orbital rendezvous.

Example:

```mermaid
flowchart TD
    A[Mission Programs]
    B[Mathematical Interpreter]
    C[Executive]
    D[Waitlist]
    E[Hardware Interrupts]
    F[Computer Hardware]

    A --> B
    A --> C
    A --> D
    B --> F
    C --> E
    D --> E
    E --> F
```

The example is illustrative. Verify the actual relationships before using it as a technical diagram.

### Diagram quality requirements

- Use Mermaid syntax supported by Obsidian.
- Prefer vertical layouts for diagrams with many components.
- Keep diagrams readable at ordinary desktop reading widths.
- Avoid excessively wide or tall diagrams.
- Break complex systems into multiple coordinated diagrams.
- Avoid long labels inside small nodes.
- Use consistent terminology across diagrams.
- Ensure adequate contrast in light and dark themes.
- Validate Mermaid syntax and render representative diagrams during quality assurance.
- Use locally stored SVG or PNG illustrations when Mermaid is unsuitable.
- Preserve editable source files for original diagrams.

Diagrams must explain real engineering relationships. They must not merely decorate the text.

Clearly distinguish original historical engineering drawings from modern explanatory illustrations.

## 6. Required technical coverage

### Part I: Historical and engineering context

Explain:

- The state of computing in the early 1960s.
- The Apollo mission requirements.
- Why onboard digital computing was necessary.
- The role of MIT's Instrumentation Laboratory.
- The development of integrated circuits.
- The engineering constraints imposed by mass, volume, power, reliability, and manufacturing.
- The evolution from Block I to Block II.
- Differences between the Command Module and Lunar Module computing environments.
- The relationship between onboard computers and ground-based computing systems.

Provide a mission and spacecraft overview before introducing detailed computer architecture.

### Part II: Hardware architecture

Explain the Block II AGC from first principles.

Cover:

- Physical construction.
- Integrated circuits and NOR logic.
- Clock generation and timing.
- CPU architecture.
- Registers.
- Arithmetic logic.
- Instruction decoding.
- Control circuitry.
- Memory buses.
- Memory banking.
- Input and output channels.
- Interrupt circuitry.
- Electrical interfaces.
- Power consumption.
- Physical reliability.
- Parity and hardware error detection.

Explain the major registers individually, including their functions, widths, interactions, and special behavior.

Trace representative instructions through the physical and logical architecture.

Include appropriate original schematics and annotated modern block diagrams.

Where complete documentation is unavailable, state precisely what is known and what remains uncertain.

### Part III: Memory and arithmetic

Explain:

- Magnetic core memory.
- Core rope memory.
- Erasable versus fixed memory.
- How core rope memory encodes information.
- Manufacturing and physical assembly.
- Memory addressing and banking.
- Fixed-point arithmetic.
- One's complement representation.
- Positive and negative zero.
- Overflow.
- Scaling.
- Double-precision arithmetic.
- Vector and matrix operations.
- Numerical accuracy and accumulated error.

Provide worked binary and octal examples.

Explain why these techniques were appropriate for this machine and how comparable computations would be implemented today.

### Part IV: Instruction set and programming

Provide a detailed reference to the AGC instruction set.

For each supported instruction, document where applicable:

- Mnemonic.
- Opcode and encoding.
- Instruction class.
- Operands.
- Addressing behavior.
- Registers affected.
- Execution timing.
- Side effects.
- Relevant architectural restrictions.
- Worked examples.
- Equivalent modern pseudocode.
- Links to related instructions.
- Links to actual Apollo software using the instruction.

Cover assembly conventions, assembler directives, extended instructions, indexing, subroutine calls, returns, branching, and bank switching.

Create a navigable instruction reference that can be used independently of the main book.

### Part V: Software architecture and operating system

Explain the structure of the original flight software in depth.

Cover:

- Executive.
- Waitlist.
- Jobs and tasks.
- Priority-based scheduling.
- Job allocation.
- Core sets.
- Vector accumulator areas.
- Interrupt processing.
- Timing.
- Resource constraints.
- Critical sections.
- Concurrency.
- Mathematical interpreter.
- Interpreter instruction representation.
- Software state machines.
- Program dispatch.
- Restart groups and recovery.
- Alarm handling.
- Interaction between application routines and hardware.

Determine precisely which modern operating-system concepts apply and where the comparison breaks down.

Compare the AGC with modern:

- Embedded real-time operating systems.
- Priority schedulers.
- Virtual machines.
- Bytecode interpreters.
- Cooperative and preemptive concurrency.
- Event loops.
- Watchdog mechanisms.
- Checkpoint and restart systems.
- Resource exhaustion handling.

Use actual source code to establish behavior before drawing modern analogies.

### Part VI: Human-computer interaction

Explain the Display and Keyboard (DSKY).

Cover:

- Physical construction.
- Display fields.
- Verbs and nouns.
- Program numbers.
- Keyboard input.
- Status indicators.
- Astronaut workflows.
- Communication with the AGC.
- Error conditions.
- Human factors and interface design.

Provide realistic examples of astronaut interactions and explain the resulting software execution.

If practical, create a lightweight local DSKY demonstration as an optional companion exercise. Do not make this necessary to read the book.

### Part VII: Navigation, guidance, and control

Explain the mathematics and engineering of:

- Inertial measurement.
- Reference coordinate systems.
- State vectors.
- Gyroscopes.
- Accelerometers.
- Kalman filtering where applicable.
- Radar measurements.
- Attitude estimation.
- Guidance calculations.
- Trajectory prediction.
- Engine control.
- Feedback loops.
- Orbital mechanics.
- Navigation corrections.
- Rendezvous.

Build the mathematical explanation progressively.

Provide derivations, worked numerical examples, diagrams, and corresponding original software where available.

Distinguish what the AGC actually implemented from simplified teaching models.

### Part VIII: Apollo 11 lunar landing

Trace the lunar landing through its operational phases and corresponding software.

Investigate and explain the relevant programs, including P63, P64, P65, and P66. Verify their exact purposes, applicability, and actual use during Apollo 11 rather than assuming that every available program was executed.

Cover:

- Powered descent initiation.
- Navigation updates.
- Landing radar.
- Guidance calculations.
- Approach phase.
- Landing site targeting.
- Astronaut intervention.
- Manual and semiautomatic control.
- Touchdown.
- Engine shutdown.

Correlate original flight software with mission transcripts, mission reports, and documented events.

Create a chronological mission walkthrough linked to relevant source files, hardware components, astronauts, and software routines.

### Part IX: The 1201 and 1202 alarms

Provide a particularly detailed engineering case study of the Apollo 11 computer alarms.

Explain:

- The actual triggering conditions.
- Rendezvous radar involvement.
- Electrical and timing interactions.
- Consumption of processing capacity.
- Executive resource exhaustion.
- The distinct meanings of alarms 1201 and 1202.
- Software restart behavior.
- Priority preservation and recovery.
- Which work was interrupted, abandoned, or restarted.
- Ground controller responses.
- Why the mission could continue.

Trace the original source code involved in detecting, reporting, and recovering from the alarms.

Distinguish documented facts from popular retellings.

Where practical, reproduce the relevant resource exhaustion or recovery behavior in an emulator or simplified executable demonstration.

Compare the incident with modern real-time scheduling failures, overload management, backpressure, and graceful degradation, while explaining the limits of those comparisons.

### Part X: Lunar ascent and rendezvous

Explain:

- Lunar Module ascent.
- Ascent guidance.
- Orbital insertion.
- Rendezvous navigation.
- Docking.
- Command Module interaction.
- Return-to-Earth computing.
- Reentry guidance.

Connect the engineering and mathematics to the actual flight software.

### Part XI: Abort Guidance System

Treat the Abort Guidance System as a substantial independent subject, not a footnote to the AGC.

Investigate:

- The reasons Apollo required an independent backup guidance system.
- TRW's role.
- Judith Love Cohen's documented engineering contributions.
- The Abort Electronics Assembly (AEA).
- The Abort Sensor Assembly (ASA).
- The Data Entry and Display Assembly (DEDA).
- The MARCO 4418 computer architecture.
- Memory organization.
- Instruction set.
- Arithmetic.
- Navigation algorithms.
- Software architecture.
- Crew interaction.
- Abort trajectories.
- Lunar ascent and rendezvous capabilities.
- Interactions with other spacecraft systems.
- The documented role of the AGS during Apollo 13.

Locate surviving AGS source code, program listings, engineering documents, specifications, and emulator implementations.

Distinguish genuine historical flight software from modern reconstructions.

Compare the AGC and AGS in terms of:

- Hardware architecture.
- Instruction set.
- Computational performance.
- Memory.
- Software design.
- Mission responsibilities.
- User interface.
- Reliability.
- Failure independence.
- Redundancy philosophy.

Explain why the backup system had a different architecture and more limited mission responsibilities.

### Part XII: The engineers

Create substantive biographical notes about the people who designed, implemented, tested, and operated these systems.

Include, where supported by the historical record:

- Margaret Hamilton.
- Judith Love Cohen.
- Charles Stark Draper.
- Eldon Hall.
- Hal Laning.
- Richard Battin.
- David Hoag.
- Don Eyles.
- Allan Klumpp.
- Hugh Blair-Smith.
- Jack Garman.
- Steve Bales.
- Other significant hardware engineers, programmers, mathematicians, astronauts, and mission controllers.

Describe their specific documented contributions.

Avoid attributing the entire Apollo software system to any single individual. Distinguish leadership, architectural design, hardware engineering, mathematical research, programming, testing, and operational responsibilities.

Verify biographical dates, quotations, and anecdotes before publication.

### Part XIII: Software engineering practices

Explain how Apollo software was designed, written, reviewed, assembled, tested, certified, manufactured, and deployed.

Investigate:

- Requirements development.
- Software organization.
- Assembly tooling.
- Code review.
- Version control practices of the period.
- Software configuration management.
- Simulation.
- Hardware-in-the-loop testing.
- Fault injection.
- Astronaut training.
- Verification and validation.
- Flight readiness.
- Conversion of software into physical core rope memory.
- The implications of deploying software that could not easily be updated.

Compare these practices with modern safety-critical software engineering.

### Part XIV: Running Apollo today

Provide reproducible instructions for:

- Obtaining the original flight software.
- Building the Virtual AGC tools.
- Assembling the original code.
- Running an AGC emulator.
- Running an AGS emulator where available.
- Interacting with a simulated DSKY.
- Inspecting memory and registers.
- Tracing instruction execution.
- Setting breakpoints.
- Observing scheduler behavior.
- Exploring representative mission routines.

Provide macOS and Linux instructions where supported.

Record exact tool versions, source revisions, dependencies, commands, and observed results.

Clearly label instructions that have been tested locally versus those verified only through documentation.

Do not invent successful test results.

### Part XV: Lessons for modern engineers

Conclude with a substantive architectural analysis of Apollo's relevance to modern computing.

Discuss:

- Reliability under resource constraints.
- Architectural simplicity.
- Hardware and software co-design.
- Deterministic execution.
- Real-time scheduling.
- Fault containment.
- Independent redundancy.
- Graceful degradation.
- Human-machine cooperation.
- Operational observability.
- Safety-critical software.
- Verification.
- Engineering tradeoffs.
- Abstraction without excessive overhead.

Explain where modern systems have improved upon Apollo's approaches and where Apollo's design remains instructive.

## 7. Original source code archive

Include genuine historical source code directly within the vault.

At minimum, obtain the Apollo 11 AGC flight software:

- Comanche055: Command Module.
- Luminary099: Lunar Module.

Investigate obtaining the corresponding AGS software.

Include the relevant emulator and assembler source code where practical.

For each imported source collection:

- Record the upstream repository.
- Record the exact Git commit or archival revision.
- Record the retrieval date.
- Preserve original filenames.
- Preserve original comments and formatting.
- Preserve copyright and license notices.
- Document transcription history.
- Document known discrepancies.
- Identify historical software revisions.
- Distinguish flown software from development versions and reconstructions.
- Generate a checksum manifest.

Do not silently modify original source files.

Exclude unnecessary Git metadata, generated build artifacts, dependency caches, and unrelated repository contents.

Do not indiscriminately clone large repositories into the vault. Include the material necessary for the book and document how to obtain the complete upstream repositories.

## 8. Source code as readable Obsidian notes

Obsidian does not necessarily display arbitrary source file extensions as native reading notes.

Therefore, maintain two representations of important source material:

1. The original, unchanged source files.
2. Obsidian-compatible Markdown reading editions containing selected routines, explanations, and links to the original files.

For important source files, create navigable Markdown source readers with fenced assembly code.

Split particularly large source files into logical routines or manageable sections.

For example:

```text
41 - Annotated Source Code/
├── Executive/
│   ├── Executive - Overview.md
│   ├── Executive - Job Allocation.md
│   ├── Executive - NOVAC.md
│   ├── Executive - Priority Handling.md
│   └── Executive - Resource Exhaustion.md
├── Waitlist/
├── Interpreter/
├── Alarm Handling/
├── Restart Protection/
├── Powered Descent/
├── Landing Guidance/
└── Abort Guidance/
```

Generate searchable Markdown indexes for the complete imported source collections.

Where appropriate, also generate browsable Markdown editions of complete source files, preserving the original line sequence and identifying the corresponding raw file.

Every annotated source note should identify:

- Original filename.
- Software version.
- Routine or symbol name.
- Source line range.
- Original listing page number, where available.
- Upstream permalink.
- Local original file.
- Purpose.
- Inputs.
- Outputs.
- Registers affected.
- Memory effects.
- Calling conventions.
- Execution constraints.
- Relevant callers and called routines.

Include original code excerpts, followed by detailed explanations.

Do not fabricate assembly listings, symbols, or historical comments.

## 9. Modern code examples

Create original modern implementations of selected Apollo computing concepts.

Prefer:

- Python for mathematical explanations, numerical demonstrations, and reference algorithms.
- TypeScript for readable software architecture demonstrations.
- C for low-level computing, arithmetic, memory, and embedded-system examples.

Use the most appropriate language for each example rather than implementing everything in all three.

Include examples of:

- One's complement arithmetic.
- Fixed-point arithmetic.
- Register representation.
- Instruction decoding.
- Memory banking.
- A simplified AGC processor.
- A priority-based job scheduler.
- Waitlist-style timed task execution.
- An interpretive virtual machine.
- Interrupt handling.
- Resource exhaustion.
- Restart protection.
- DSKY command processing.
- Navigation calculations.
- Orbital mechanics.
- Guidance feedback loops.

Modern examples must be executable where practical and accompanied by tests.

Explicitly distinguish simplified educational implementations from faithful emulations.

Do not suggest that a modern implementation is equivalent to the historical software without evidence.

## 10. Laboratory exercises

Provide a progressively structured set of hands-on exercises.

For example:

1. Represent numbers using one's complement.
2. Perform fixed-point arithmetic.
3. Decode an AGC machine instruction.
4. Execute a short original assembly program.
5. Explore memory banking.
6. Construct a simplified scheduler.
7. Simulate interrupt handling.
8. Exhaust scheduler resources.
9. Implement restart protection.
10. Interact with a simulated DSKY.
11. Build and run original Apollo 11 software.
12. Explore an original guidance routine.
13. Investigate the 1201 and 1202 alarm mechanisms.
14. Compare primary and abort guidance architectures.

Each laboratory should include prerequisites, objectives, instructions, expected observations, explanations, and solutions where appropriate.

## 11. Writing standards

Write like an excellent technical book for experienced engineers.

Use:

- Clear, direct English.
- Precise technical terminology.
- Progressive explanations.
- Concrete examples.
- Worked mathematical examples.
- Original illustrations.
- Carefully chosen historical context.
- Modern engineering comparisons.
- Consistent terminology.
- Substantive explanations of design decisions.

Explain not only what a system did but how it worked, why it was designed that way, what alternatives existed, and what tradeoffs were accepted.

Introduce unfamiliar concepts before relying on them.

Avoid filler, corporate language, exaggerated claims, superficial summaries, invented historical dialogue, and repetitive chapter content.

Use analogies when they improve understanding. Identify their limitations.

Use LaTeX-compatible Markdown mathematics supported by Obsidian.

Provide enough explanation that the reader can understand the major algorithms without already possessing an aerospace engineering degree.

## 12. References and intellectual integrity

Every substantive chapter must contain citations to its supporting sources.

Use a consistent citation system that links to dedicated reference notes inside the vault.

For example:

```markdown
The Executive allocated resources according to
the requirements of the requested job.
See [[REF-AGC-001]] and [[REF-AGC-014]].
```

Each reference note should contain, as applicable:

- Title.
- Author or organization.
- Publication date.
- Document identifier.
- Original URL.
- Archival URL.
- Retrieval date.
- Relevant page numbers.
- Local document location.
- Copyright or license status.
- Reliability or provenance notes.

Download important historical documents when redistribution rights permit it.

Preserve original PDFs rather than converting them destructively.

Check the rights associated with photographs, MIT and contractor documents, NASA imagery, software, and other materials individually.

Do not assume that everything related to NASA is in the public domain.

If redistribution rights cannot be established, provide an external reference instead of copying the material.

Use original explanatory prose. Do not reproduce commercial books.

Never invent citations, document identifiers, photographs, quotations, technical specifications, source code, or historical events.

Mark uncertain claims and unresolved research questions explicitly.

Distinguish:

- Verified historical facts.
- Interpretations supported by evidence.
- Modern explanatory models.
- Unverified historical accounts.
- Open research questions.

## 13. Knowledge graph

The vault should function as a navigable technical encyclopedia in addition to being a linear book.

Create dedicated reference notes for significant:

- People.
- Missions.
- Spacecraft.
- Hardware components.
- Registers.
- Instructions.
- Software routines.
- Algorithms.
- Mathematical concepts.
- Engineering documents.
- Historical events.

Build meaningful links between these notes and the corresponding chapters.

For example, a note about the Executive should connect to its original source code, relevant registers and instructions, the Waitlist, scheduler resources, restart protection, the 1202 alarm, associated engineers, and modern scheduling concepts.

Create maps of content for major technical domains.

Avoid orphan notes and meaningless link proliferation.

## 14. Project management

Maintain project administration files inside the vault:

```text
99 - Project Administration/
├── PROJECT.md
├── PLAN.md
├── PROGRESS.md
├── RESEARCH-QUEUE.md
├── SOURCE-MANIFEST.md
├── ASSET-MANIFEST.md
├── DECISIONS.md
├── OPEN-QUESTIONS.md
├── VALIDATION.md
└── CHANGELOG.md
```

These files should allow another agent to resume the project without relying on the previous conversation or hidden context.

Work incrementally:

1. Inspect the destination.
2. Establish the vault structure.
3. Research and inventory primary sources.
4. Obtain and verify historical source code.
5. Build the detailed chapter outline.
6. Write the chapters.
7. Create technical reference notes.
8. Add images and engineering illustrations.
9. Create and validate diagrams.
10. Annotate original source code.
11. Implement modern examples.
12. Create laboratory exercises.
13. Cross-link the vault.
14. Verify citations, technical claims, and historical accuracy.
15. Perform final quality assurance.

Use parallel research or writing agents if available, but maintain a shared terminology guide, source registry, and editorial standard.

Avoid conflicting edits to shared files.

Persist progress after every major work unit.

If the context window or execution budget is exhausted, leave the project in a coherent state and document exactly what remains. Do not reduce the intended scope or mark incomplete chapters as finished.

## 15. Automated quality assurance

Create a reusable validation script for the vault.

The validator should check:

- Broken internal wikilinks.
- Ambiguous note names.
- Missing embedded assets.
- Invalid YAML frontmatter.
- Malformed Markdown.
- Invalid Mermaid syntax where practical.
- Unresolved references.
- Missing source attribution.
- Orphan notes.
- Duplicate assets.
- Invalid navigation links.
- Incomplete chapters.
- Placeholder content.
- Missing source provenance.
- Source code checksum mismatches.

Where practical, validate external links and distinguish permanent failures from temporary network problems.

Run tests for executable modern code examples.

Validate representative technical explanations against original source files and documents.

Record the commands, results, failures, limitations, and remediation steps in `VALIDATION.md`.

## 16. Completion criteria

The project is complete when:

- The root directory can be opened directly as an Obsidian vault.
- The landing page provides a clear, attractive introduction.
- The complete book has a coherent reading order.
- All major required technical subjects are covered.
- Original Apollo 11 source code is present and properly attributed.
- Available AGS material is included and its limitations documented.
- Important source routines have readable, annotated Obsidian editions.
- Historical photographs and engineering drawings are stored locally where permitted.
- Diagrams are readable and compatible with Obsidian.
- Modern code examples and laboratory exercises are present.
- Technical and historical claims are traceable to reliable references.
- Internal links resolve.
- Validation checks have been run.
- Known limitations are documented.
- No substantive chapter consists merely of a placeholder or outline.

## 17. Execution instructions

Do not merely return a proposed outline, sample chapter, or description of what you would create.

Actually create and populate the project on the filesystem.

Make reasonable editorial and technical decisions independently. Document significant decisions instead of repeatedly asking for approval.

Prioritize technical accuracy, completeness, readability, provenance, and long-term maintainability over speed.

Do not declare the work complete until the completion criteria have been evaluated.

Begin by inspecting the destination directory, establishing the project administration files, researching the primary sources, and creating the vault structure. Then proceed through the project systematically.
