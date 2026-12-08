# License and Third-Party Notices

This repository contains **original work** created for *The Architecture of Apollo* alongside **unmodified third-party and public-domain archival materials** stored in separate directories.

- **All original project work** (listed under [Scope of the MIT License](#scope-of-the-mit-license) below) is licensed under the **MIT License**.
- **Third-party and archival components** (listed under [Third-Party and Archival Licenses](#third-party-and-archival-licenses) below) retain their own upstream licenses and public-domain statuses and are **not** relicensed under the MIT License.

---

## MIT License (Original Project Work)

```text
MIT License

Copyright (c) 2026 Daniel Polfer

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### Scope of the MIT License

The MIT License above applies to all original text, diagrams, code, and configuration authored for this project:

- Original book chapters, knowledge-graph notes, annotated source commentary, laboratory exercises, study guides, research notes, and project administration documents under `book/` (excluding third-party photographs under `book/90 - Images/` and verbatim historical source excerpts quoted from public-domain Apollo listings).
- Original architectural diagrams under `book/91 - Diagrams/` and inline Mermaid diagrams across `book/`.
- Original standalone modern educational code models and test suites under `book/42 - Modern Code Examples/` (`python/`, `typescript/`, `c/`). These models do **not** incorporate or link against GPL code from `reference/source/virtualagc/`.
- Original validation scripts and Docker verification scripts under `tools/` (`tools/validate_vault.py`, `tools/docker/virtualagc.Dockerfile`, `tools/docker/verify_virtualagc.sh`).
- Original Apollo Lunar Module final-landing simulator under `sim/` (`sim/index.html`, `sim/serve.mjs`, `sim/scripts/`, `sim/src/`, `sim/styles/`, `sim/tests/`). Like `book/42 - Modern Code Examples/`, `sim/` is authored independently from primary Apollo equations and does **not** incorporate or link against GPL code from `reference/source/virtualagc/`.
- Root project files (`README.md`, `CHANGELOG.md`, `LICENSE.md`, `AGENTS.md`).

---

## Third-Party and Archival Licenses

The following brought-in materials are preserved alongside the original work as clearly separated archival/reference components. If you redistribute them, you must comply with their respective terms:

| Component / Path | License / Legal Status | Attribution & Notes |
| :--- | :--- | :--- |
| **`reference/source/virtualagc/`** (`yaAGC`, `yaYUL`, `yaAGS`, `yaLEMAP`, `yaDEDA`, `yaDSKY`, `Tools/`) | **GNU General Public License v2 or later (GPLv2+)** (with upstream Orbiter simulator exception) | Original modern emulator and cross-assembler software by **Ronald S. Burkey** and Virtual AGC contributors (`virtualagc/virtualagc` commit `52654f19a5f13bf12a98fd840fd82508b5630d76`). Full upstream license texts are preserved unmodified in [`reference/source/virtualagc/COPYING`](reference/source/virtualagc/COPYING) and [`reference/source/virtualagc/LICENSE.txt`](reference/source/virtualagc/LICENSE.txt). |
| **`book/90 - Images/Historical Photographs/AGC-Block-II-LM2-Assembly-Jurvetson.jpg`** | **[CC BY 2.0](https://creativecommons.org/licenses/by/2.0/)** (Creative Commons Attribution 2.0 Generic) | Photograph *"Apollo Guidance Computer (AGC) and Navigation System from LM-2"* by **Steve Jurvetson** (2019-07-18; [Flickr](https://www.flickr.com/photos/jurvetson/48877874981/) / [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Apollo_Guidance_Computer_(AGC).jpg)). Attribution must be preserved when redistributing `book/90 - Images/`. |
| **`reference/source/agc/`** (`Comanche055`, `Luminary099`, `virtualagc-Comanche055`, `virtualagc-Luminary099`) | **Public Domain** (Public Domain Mark 1.0) | Original flight software by **MIT Instrumentation Laboratory** under NASA Contract NAS 9-4065. Digitized from MIT Museum hardcopy listings by **Paul Fjeld** (arranged by **Deborah Douglas**); transcribed and proofed by **Ronald S. Burkey**, **Mike Stewart**, **John Pultorak**, and Virtual AGC contributors. |
| **`reference/source/ags/`** (`FP6`, `FP8`) | **Public Domain** | Original LM Abort Guidance System software by **TRW Systems Group** under NASA/Grumman subcontract. Preserved by **Davis Peticolas**, scanned by **John Pultorak**, transcribed by **Ronald S. Burkey**, and proofed by **Mike Stewart**. |
| **`reference/documents/`** (6 PDFs) | **Public Domain / U.S. Government Work / NTRS Public Use Permitted / NARA RG 255** | Official NASA Technical Reports Server (NTRS) and National Archives (NARA Record Group 255) historical engineering reports. See [`reference/PROVENANCE.json`](reference/PROVENANCE.json). |
| **Remaining 19 files in `book/90 - Images/`** | **Public Domain** (U.S. Government Work, 17 U.S.C. § 105 / NASA) | NASA photographs, schematics, and mission imagery. Individual provenance and archive identifiers are recorded in [`book/99 - Project Administration/ASSET-MANIFEST.md`](book/99%20-%20Project%20Administration/ASSET-MANIFEST.md) and `book/92 - References/REF-IMG-002.md` through `REF-IMG-020.md`. |
| **`sim/vendor/`** (`three.module.min.js`, `three.core.min.js`) | **MIT License** | Three.js 3D WebGL library by Three.js authors; upstream MIT license text is preserved in [`sim/vendor/THREE_LICENSE.txt`](sim/vendor/THREE_LICENSE.txt). |

### Boundary Note on GPLv2+ Separation

`reference/source/virtualagc/` is included unmodified as a standalone reference archive and is **never** linked into, compiled with, or embedded inside the MIT-licensed prose, diagrams, modern code examples (`book/42 - Modern Code Examples/`), or Python/shell tooling (`tools/`). `tools/docker/verify_virtualagc.sh` builds `reference/source/virtualagc/` inside an isolated ephemeral container solely for independent verification.

- **If you redistribute the entire repository (including `reference/source/virtualagc/`):** preserve [`reference/source/virtualagc/COPYING`](reference/source/virtualagc/COPYING), [`reference/source/virtualagc/LICENSE.txt`](reference/source/virtualagc/LICENSE.txt), and GPLv2+ compliance for `reference/source/virtualagc/`.
- **If you redistribute only `book/` and `tools/` (excluding `reference/source/virtualagc/`):** no GPLv2+ code is included; only the MIT License (original work), CC BY 2.0 attribution (for `AGC-Block-II-LM2-Assembly-Jurvetson.jpg`), and Public Domain historical materials apply.

For full archival governance, citation records, and excluded external-only documents, see:
- [`book/95 - Licenses and Attribution/Licenses and Attribution Index.md`](book/95%20-%20Licenses%20and%20Attribution/Licenses%20and%20Attribution%20Index.md)
- [`book/99 - Project Administration/SOURCE-MANIFEST.md`](book/99%20-%20Project%20Administration/SOURCE-MANIFEST.md)
- [`book/99 - Project Administration/ASSET-MANIFEST.md`](book/99%20-%20Project%20Administration/ASSET-MANIFEST.md)
- [`reference/PROVENANCE.json`](reference/PROVENANCE.json)
