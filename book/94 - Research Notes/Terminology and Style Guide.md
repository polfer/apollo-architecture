---
title: Terminology and Style Guide
aliases:
  - Style Guide
  - Editorial Standards
tags:
  - apollo
  - research-note
  - style-guide
  - conventions
type: research-note
chapter: null
section: 94 - Research Notes
systems:
  - AGC
  - AGS
  - DSKY
  - DEDA
  - IMU
  - PGNCS
  - Apollo-CM
  - Apollo-LM
  - Ground
status: verified
---

# Terminology and Style Guide

This guide defines the mandatory formatting, YAML metadata, epistemic classification, citation, diagram, and technical terminology standards for *The Architecture of Apollo*.

## 1. Standalone Obsidian & Link Rules

1. **Vault Root**: `book/` must open directly in Obsidian with zero third-party plugins, web servers, or absolute filesystem paths.
2. **Unique Filename Stems**: Every `.md` file inside `book/` must have a globally unique filename stem (see [[Canonical Registry]]). Never create duplicate stems such as `README.md` or `Index.md`.
3. **Internal Vault Links**: Use Obsidian wikilinks (`[[Target]]`, `[[Target|Display]]`, `[[Target#Heading]]`) for note-to-note links inside `book/`.
4. **Embedded Visuals**: Store images and diagrams in `90 - Images/` or `91 - Diagrams/` and embed using `![[Filename.ext|650]]`. Never embed files outside `book/` with `![[...]]`.
5. **External Archive Links (`book/` to `reference/` and Code Files)**: Use standard Markdown relative links computed from directory depth (e.g., `[EXECUTIVE.agc](../../reference/source/agc/Luminary099/EXECUTIVE.agc)` at depth 2; `../../../reference/...` at depth 3; `../../../../reference/...` at depth 4).

## 2. Stdlib-Parseable YAML Frontmatter Schema

Every `.md` file in `book/` begins with LF-terminated YAML frontmatter (`---\n...\n---`) adhering strictly to the following stdlib-parseable subset (2-space list indent, single-line scalars, double-quote strings containing `:`, `#`, `[`, `]`, or `[[...]]`, and zero anchors, aliases, or multiline `|`/`>` scalars):

```yaml
---
title: Executive Scheduler
aliases:
  - AGC Executive
  - EXEC
tags:
  - apollo
  - agc
  - operating-system
type: technical-note
chapter: 8
section: 08 - Operating System
systems:
  - AGC
status: verified
order: 2
prev: "[[Chapter 08 - Operating System]]"
next: "[[Waitlist Timer-Driven Tasks]]"
sources:
  - REF-OS-001
  - REF-LUM-014
---
```

### Allowed Enum Values

- `type`: `landing`, `index`, `chapter-index`, `technical-note`, `person`, `mission`, `spacecraft`, `hardware`, `register`, `instruction`, `software-component`, `algorithm`, `math-concept`, `historical-event`, `glossary`, `technical-reference`, `annotated-source`, `source-index`, `code-example`, `lab`, `historical-document`, `reference`, `bibliography`, `research-note`, `license`, `admin`, `moc`.
- `chapter`: Integer `0`–`20` for notes in `00`–`20`; `null` for all other notes.
- `systems`: Subset of `["AGC", "AGS", "DSKY", "DEDA", "IMU", "PGNCS", "Apollo-CM", "Apollo-LM", "Ground"]` (`[]` allowed for meta/admin notes).
- `order`, `prev`, `next`, `sources`: Required on `chapter-index` and `technical-note` files in `01`–`20`. Chapter 01 index sets `prev: null`; Chapter 20's final note sets `next: null`.

## 3. Five Epistemic `status` Levels

Every claim and note must distinguish evidence quality honestly:

1. `verified` — Confirmed directly by surviving source code, hardware schematics, or official flight/engineering reports.
2. `evidence-supported` — Sound engineering inference corroborated by multiple primary or authoritative sources.
3. `explanatory-model` — Modern pedagogical simplification, analogy, or educational implementation (never conflated with historical hardware or software).
4. `unverified-account` — Memoir, oral history, or secondary claim lacking independent primary-record corroboration.
5. `open-question` — Surviving archival gap, missing listing/document, or unresolved technical discrepancy.

## 4. Callouts, Navigation, Citations, & Figures

### Callouts
Use standard Obsidian callouts selectively:
- `> [!NOTE]` — Historical context or supplementary information.
- `> [!IMPORTANT]` — Critical architectural concept.
- `> [!WARNING]` — Common misconception, hardware/software limitation, or epistemic caveat.
- `> [!EXAMPLE]` — Worked binary, octal, or mathematical example.
- `> [!TIP]` — Connection to modern systems engineering.

### Navigation Block
Required at the top or bottom of every `01`–`20` note and `43 - Laboratory Exercises/` lab:

```markdown
---
**Navigation:** [[Table of Contents]] | [[Chapter 08 - Operating System]] | Prev: [[...]] | Next: [[...]]
**Related:** [[...]]
**Sources & Docs:** [[REF-...]] | [Source File](../../reference/source/...)
```

### Citations & `REF-*` Notes
Cite supporting `92 - References/REF-*.md` notes inline as `[[REF-AGC-001]]`. Every `REF-*` note must contain:
`Title`, `Author / Organization`, `Publication Date`, `Document Identifier`, `Original URL`, `Archival URL`, `Retrieval Date`, `Relevant Pages`, `Local Location`, `Copyright / License Status`, and `Reliability / Provenance Notes`.

### Figures
Immediately beneath every `![[Asset.ext|650]]` embed (within 5 lines), provide a figure number, description, and provenance:

```markdown
**Figure 3.2:** Block II AGC tray A logic module layout showing dual-NOR flatpacks. *Provenance:* NASA/MIT Instrumentation Laboratory public domain archive, see [[REF-NASA-002]].
```

### Annotated Source Header Block
Every note in `41 - Annotated Source Code/` (excluding `Annotated Source Code Index.md` and `Full Listings/`) must include a structured metadata block with:
`Original Filename`, `Software Version`, `Routine / Symbol`, `Source Line Range`, `Original Listing Page`, `Upstream Permalink`, `Local Original File`, `Purpose`, `Inputs`, `Outputs`, `Registers Affected`, `Memory Effects`, `Calling Conventions`, `Execution Constraints`, and `Callers / Callees`.

## 5. Technical & Historical Terminology Conventions

- **Octal Notation**: AGC and AGS addresses, opcodes, and machine words are written in octal. Specify bit width explicitly (e.g., `15-bit + 1 odd-parity bit` for Block II AGC words; `18-bit 2's complement` for MARCO 4418 AEA). Prefix octal literals clearly (`01777` or `octal 1777`, or `77777₈`) so they are never confused with decimal.
- **One's Complement vs. Two's Complement**: Always note AGC's signed 1's complement representation (`+0` = `00000₈`, `-0` = `77777₈`, end-around carry) versus AGS MARCO 4418's 2's complement arithmetic.
- **PGNCS vs. AGC vs. LGC**: Use **PGNCS** (Primary Guidance, Navigation, and Control System) for the full MIT-designed system (IMU + optics/radar + computer); use **AGC** (Apollo Guidance Computer) for the Block II hardware or Command Module computer (`CMC`), and **LGC** (Lunar Module Guidance Computer) when referring specifically to the LM role or MIT documentation that uses `LGC`.
- **Comanche 055 vs. Luminary 099**: Refer to Apollo 11 CM flight software as `Comanche 055` (Colossus 2A) and LM flight software as `Luminary 099` (Luminary 1A).
- **AGS & TRW**: Spell out **Abort Guidance System (AGS)** on first mention, identifying its three subsystems: **Abort Electronics Assembly (AEA)** (`MARCO 4418` computer), **Abort Sensor Assembly (ASA)**, and **Data Entry and Display Assembly (DEDA)**.
- **Historical Neutrality**: Attribute specific documented contributions accurately across engineers, mathematicians, programmers, astronauts, and flight controllers without mythologizing any single person as sole author.
- **Mermaid Syntax**: Quote node labels containing parentheses, brackets, braces, colons, or semicolons (`A["Executive (NOVAC / FINDVAC)"]`). Keep diagrams compact and readable in both light and dark Obsidian themes.

See [[Canonical Registry]] and [[Licenses and Attribution Index]].
