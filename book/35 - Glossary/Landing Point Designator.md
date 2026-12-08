---
title: Landing Point Designator
aliases:
  - LPD
tags:
  - apollo
  - agc
  - glossary
  - powered-descent
  - p64
  - hci
type: glossary
chapter: null
section: 35 - Glossary
systems:
  - AGC
  - DSKY
  - PGNCS
  - Apollo-LM
status: verified
---

# Landing Point Designator (`LPD`)

**Navigation:** [[Apollo Computing Glossary]] | [[Powered Descent Guidance P63-P66]] | [[Bibliography Index]]

The **Landing Point Designator (`LPD`)** was an etched angular elevation/azimuth scale on the Lunar Module Commander's forward triangular window paired with real-time `P64` DSKY readouts (`V16N64` `R1`, e.g., `413` = `41°`), allowing the pilot to look through the window and see the exact spot on the lunar surface toward which `Luminary 099` was guiding the spacecraft ([[REF-NASA-001]], [[REF-DOC-005]]).

- **Target Redesignation Loop (`REDESIG` in `LUNAR_LANDING_GUIDANCE_EQUATIONS.agc`)**: If the Commander saw boulders or a crater beneath the LPD sightline during `P64`, discrete clicks of the Rotational Hand Controller (`RHC`, `Channel 31` bits `1`–`6`) shifted the LGC's target aimpoint `±0.5°` in elevation or `±2°` in azimuth per click without leaving automatic guidance ([[REF-AGC-002]], [[REF-DOC-008]]).
- **Apollo 11 Use**: During [[Apollo 11 Powered Descent]], Buzz Aldrin read LPD angles (`"47 degrees"`, `"35 degrees"`) from `V16N64` while Neil Armstrong looked through the LPD and saw `Eagle` heading toward rocky West Crater—prompting Armstrong to switch to semiautomatic `P66` (`ROD`) control at `~400 ft` to fly past the hazard ([[REF-NASA-001]], [[REF-DOC-005]]).

## Related

- [[Powered Descent Guidance P63-P66]] | [[Apollo 11 Powered Descent]] | [[Allan Klumpp]]
