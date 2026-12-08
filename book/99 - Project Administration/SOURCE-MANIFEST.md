---
title: SOURCE-MANIFEST
aliases:
  - Source Manifest
tags:
  - apollo
  - admin
  - manifest
  - provenance
type: admin
chapter: null
section: 99 - Project Administration
systems:
  - AGC
  - AGS
  - DSKY
  - DEDA
status: verified
---

# SOURCE-MANIFEST

Human-readable manifest synchronized with [PROVENANCE.json](../../reference/PROVENANCE.json) and [CHECKSUMS.sha256](../../reference/CHECKSUMS.sha256) (1,060 verified files).

## 1. Local Source Code Archives (`reference/source/`)

| Collection | Local Path | Upstream & Commit | Files | License | Reference Note |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **Comanche055** (Apollo 11 CM) | [Comanche055](../../reference/source/agc/Comanche055/MAIN.agc) | `chrislgarry/Apollo-11` (`e7576d50f7c279a707cfaa71be2020592dbf43a8`) | 86 | Public Domain Mark 1.0 | [[REF-AGC-001]] |
| **Luminary099** (Apollo 11 LM) | [Luminary099](../../reference/source/agc/Luminary099/MAIN.agc) | `chrislgarry/Apollo-11` (`e7576d50f7c279a707cfaa71be2020592dbf43a8`) | 91 | Public Domain Mark 1.0 | [[REF-AGC-002]] |
| **virtualagc-Comanche055** (Proofed + `.binsource`) | [virtualagc-Comanche055](../../reference/source/agc/virtualagc-Comanche055/MAIN.agc) | `virtualagc/virtualagc` (`52654f19a5f13bf12a98fd840fd82508b5630d76`) | 90 | Public Domain | [[REF-AGC-001]] |
| **virtualagc-Luminary099** (Proofed + `.binsource`) | [virtualagc-Luminary099](../../reference/source/agc/virtualagc-Luminary099/MAIN.agc) | `virtualagc/virtualagc` (`52654f19a5f13bf12a98fd840fd82508b5630d76`) | 99 | Public Domain | [[REF-AGC-002]] |
| **AGS Flight Program 6 (`FP6`)** | [FP6.aea](../../reference/source/ags/FP6/FP6.aea) | `virtualagc/virtualagc` (`52654f19a5f13bf12a98fd840fd82508b5630d76`) | 5 | Public Domain | [[REF-AGC-004]] |
| **AGS Flight Program 8 (`FP8`)** | [FP8.aea](../../reference/source/ags/FP8/FP8.aea) | `virtualagc/virtualagc` (`52654f19a5f13bf12a98fd840fd82508b5630d76`) | 5 | Public Domain | [[REF-AGC-004]] |
| **Virtual AGC Tools** (`yaAGC`, `yaYUL`, `yaAGS`, `yaLEMAP`, `yaDEDA`, `yaDSKY`, `Tools/`) | [COPYING](../../reference/source/virtualagc/COPYING) | `virtualagc/virtualagc` (`52654f19a5f13bf12a98fd840fd82508b5630d76`) | 677 | GPLv2+ | [[REF-AGC-003]] |

## 2. Local Public-Domain Engineering Documents (`reference/documents/`)

| Local PDF | Document ID / NTRS | Size | Determination | Reference Note |
| :--- | :--- | :---: | :--- | :--- |
| [MSC-00171_Apollo_11_Mission_Report.pdf](../../reference/documents/MSC-00171_Apollo_11_Mission_Report.pdf) | `MSC-00171` / NTRS `19700008096` | 15 MB | `GOV_PUBLIC_USE_PERMITTED` | [[REF-NASA-001]] |
| [NASA-CR-182505_Computers_in_Spaceflight.pdf](../../reference/documents/NASA-CR-182505_Computers_in_Spaceflight.pdf) | `NASA SP-4214` / NTRS `19880069935` | 35 MB | `PUBLIC_USE_PERMITTED` | [[REF-NASA-002]] |
| [NASA-ERC_LM_AGS_Design_Survey_19690024052.pdf](../../reference/documents/NASA-ERC_LM_AGS_Design_Survey_19690024052.pdf) | NTRS `19690024052` | 16 MB | `GOV_PUBLIC_USE_PERMITTED` | [[REF-NASA-003]] |
| [Apollo_13_Review_Board_Report_19700076776.pdf](../../reference/documents/Apollo_13_Review_Board_Report_19700076776.pdf) | `TM X-65270` / NTRS `19700076776` | 8.6 MB | `GOV_PUBLIC_USE_PERMITTED` | [[REF-NASA-004]] |
| [MIT_R-567_Luminary_GSOP_Sec6_Control_Data.pdf](../../reference/documents/MIT_R-567_Luminary_GSOP_Sec6_Control_Data.pdf) | MIT `R-567` Sec. 6 (NARA RG 255) | 1.3 MB | NARA Public Record | [[REF-AGC-005]] |
| [MIT_Colossus3_GSOP_Sec3_Digital_Autopilots_19720025985.pdf](../../reference/documents/MIT_Colossus3_GSOP_Sec3_Digital_Autopilots_19720025985.pdf) | NTRS `19720025985` (Colossus 3 Sec. 3) | 8.9 MB | `GOV_PUBLIC_USE_PERMITTED` | [[REF-AGC-006]] |

## 3. External-Only References (Not Redistributed Locally)

| Document | Reason Excluded Locally | Reference Note |
| :--- | :--- | :--- |
| MIT `R-489` *Users Guide to the Block II AGC/LGC Interpreter* | MIT Museum scan (`hrst/archive/1687.pdf`); lacks explicit NTRS/PD redistribution determination | [[REF-AGC-007]] |
| TRW `17618-H110-RO-00` *LM/AGS Operating Manual, Flight Program 8* | TRW contractor manual hosted on ibiblio; lacks explicit NTRS `PUBLIC_USE_PERMITTED` stamp | [[REF-NASA-005]] |

See [[Public Domain and NASA Media Policy]] and [[OPEN-QUESTIONS]].
