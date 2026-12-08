import { RAD_PER_DEG, RCS_INITIAL_FUEL_KG } from "../physics/constants.ts";
import type { MissionScenario, ScenarioScriptedEvent } from "../physics/types.ts";

const APOLLO_11_EVENTS: readonly ScenarioScriptedEvent[] = [
  {
    id: "a11-lr-lock",
    triggerType: "AGL_BELOW_M",
    triggerValue: 7010, // ~23,000 ft
    kind: "LR_LOCK",
    speaker: "ALDRIN",
    text: "Landing Radar locked on. V57E to enable altitude updates.",
    bookTopicId: "pdi-radar"
  },
  {
    id: "a11-1202-1",
    triggerType: "AGL_BELOW_M",
    triggerValue: 6248, // ~20,500 ft
    kind: "ALARM_1202",
    speaker: "ARMSTRONG",
    text: "Program alarm. It's a 1202. Give us a reading on the 1202 program alarm.",
    bookTopicId: "alarm-1201-1202"
  },
  {
    id: "a11-1202-1-go",
    triggerType: "AGL_BELOW_M",
    triggerValue: 6000,
    kind: "CALLOUT",
    speaker: "HOUSTON",
    text: "Roger, we got you. We're GO on that alarm. Press V05N09 then RSET and KEY REL.",
    bookTopicId: "ground-go"
  },
  {
    id: "a11-1202-2",
    triggerType: "AGL_BELOW_M",
    triggerValue: 4572, // ~15,000 ft
    kind: "ALARM_1202",
    speaker: "ALDRIN",
    text: "Same again — 1202 executive overflow. Core sets saturated.",
    bookTopicId: "cycle-stealing"
  },
  {
    id: "a11-1201",
    triggerType: "AGL_BELOW_M",
    triggerValue: 1463, // ~4,800 ft
    kind: "ALARM_1201",
    speaker: "ALDRIN",
    text: "Program alarm 1201 — NO VAC AREAS. Houston, we're GO, continuing P64.",
    bookTopicId: "alarm-1201-1202"
  },
  {
    id: "a11-1202-3",
    triggerType: "AGL_BELOW_M",
    triggerValue: 792, // ~2,600 ft
    kind: "ALARM_1202",
    speaker: "HOUSTON",
    text: "Eagle, Houston. You are GO for landing. Ignore 1202 if not continuous.",
    bookTopicId: "bailout-restart"
  }
];

function createApollo11Scenario(
  id: string,
  code: string,
  category: "TRAINING" | "HISTORICAL",
  order: number,
  subtitle: string
): MissionScenario {
  return {
    id,
    code,
    title: "Apollo 11 — Tranquility Base",
    subtitle,
    category,
    order,
    description:
      "Historically grounded Eagle powered descent from P63 braking through 1202/1201 Executive alarms, P64 High Gate pitchover aimed at West Crater (-420 m), P66 flyover, and 30-second Bingo touchdown.",
    objectives: [
      "Enable Landing Radar updates (V57E) once LR locks below 23,000 ft.",
      "Inspect and clear 1202/1201 alarms via V05N09, RSET, and KEY REL without stopping descent.",
      "Spot West Crater through the P64 LPD window and switch to P66 (ROD or ATT HOLD) to fly past the boulder field.",
      "Cut DPS with ENGINE STOP on CONTACT LIGHT near smooth Tranquility Base (0, 0)."
    ],
    recommendedBookTopics: [
      "apollo11-descent",
      "alarm-overview",
      "alarm-1201-1202",
      "p64-lpd",
      "p66-rod",
      "touchdown-p68"
    ],
    terrainPreset: "tranquility-base",
    initialMode: "P63",
    initialState: {
      downrangeM: -48000,
      altitudeM: 7925,
      crossrangeM: 0,
      velDownrangeMs: 640,
      velVerticalMs: -52,
      velCrossrangeMs: 0,
      pitchRad: 68 * RAD_PER_DEG,
      rollRad: 0,
      yawRad: 0,
      fuelMassKg: 2420,
      rcsFuelKg: RCS_INITIAL_FUEL_KG,
      targetDownrangeM: -420,
      targetCrossrangeM: 0,
      lrLocked: false,
      lrUpdatesEnabled: false,
      deltaAltBiasM: -884, // ~-2900 ft initial DELTAH before V57E
      targetVerticalVelFps: -3,
      throttle: 1.0,
      nominalBrakingBurnKg: 2290
    },
    scriptedEvents: APOLLO_11_EVENTS,
    parTimeS: 220
  };
}

export const MISSION_SCENARIOS: readonly MissionScenario[] = [
  // 4-Stage Training Progression
  {
    id: "t1-hover-touchdown",
    code: "T1",
    title: "Hover & Touchdown (P66)",
    subtitle: "Training Stage 1 — Semiautomatic ROD & X-Pointer",
    category: "TRAINING",
    order: 1,
    description:
      "Start at 300 ft over flat Mare terrain in P66 semiautomatic Rate-of-Descent mode. Null forward/lateral drift on the X-pointer with ACA tilt, adjust sink rate in +/-1 ft/s ROD clicks, and hit ENGINE STOP on CONTACT LIGHT.",
    objectives: [
      "Tilt gently with ACA (W/A/S/D) to zero forward and lateral velocity on the X-pointer.",
      "Use [ / ] (+/-1 ft/s ROD) to establish a steady -2 to -3 ft/s descent.",
      "Press SPACE (ENGINE STOP) within 1.8 s of the blue CONTACT LIGHT."
    ],
    recommendedBookTopics: ["p66-rod", "touchdown-p68", "dap-overview"],
    terrainPreset: "flat-mare",
    initialMode: "P66",
    initialState: {
      downrangeM: -35,
      altitudeM: 91.4,
      crossrangeM: 10,
      velDownrangeMs: 2.44,
      velVerticalMs: -0.91,
      velCrossrangeMs: 0,
      pitchRad: 0,
      rollRad: 0,
      yawRad: 0,
      fuelMassKg: 360,
      rcsFuelKg: RCS_INITIAL_FUEL_KG,
      targetDownrangeM: 0,
      targetCrossrangeM: 0,
      lrLocked: true,
      lrUpdatesEnabled: true,
      deltaAltBiasM: 0,
      targetVerticalVelFps: -3,
      throttle: 0.27
    },
    scriptedEvents: [
      {
        id: "t1-brief",
        triggerType: "TIME_AFTER_START_S",
        triggerValue: 1.0,
        kind: "CALLOUT",
        speaker: "ALDRIN",
        text: "Training 1: P66 Rate of Descent active. Null the X-pointer and watch for Contact Light.",
        bookTopicId: "p66-rod"
      }
    ],
    parTimeS: 55
  },
  {
    id: "t2-lpd-approach",
    code: "T2",
    title: "Reading the LPD Window (P64 -> P66)",
    subtitle: "Training Stage 2 — Approach Pitchover & Redesignation",
    category: "TRAINING",
    order: 2,
    description:
      "Enter P64 High Gate at 7,500 ft aimed straight at West Crater (-420 m). Read V06N64 LPD angles on the etched 0-46 deg window reticle, redesignate onto smooth ground with ACA clicks, then take P66 to touchdown.",
    objectives: [
      "Press PRO on DSKY to confirm P64 redesignation readiness.",
      "Use W/S (+/-0.5 deg elev) and A/D (+/-2 deg azim) in P64 to shift the LPD diamond past West Crater toward (0, 0).",
      "Click ROD or ATT HOLD (H) below 500 ft to enter P66 and land cleanly."
    ],
    recommendedBookTopics: ["p64-lpd", "lpd-glossary", "p66-rod"],
    terrainPreset: "tranquility-base",
    initialMode: "P64",
    initialState: {
      downrangeM: -7500,
      altitudeM: 2286,
      crossrangeM: 0,
      velDownrangeMs: 152,
      velVerticalMs: -41,
      velCrossrangeMs: 0,
      pitchRad: 29 * RAD_PER_DEG,
      rollRad: 0,
      yawRad: 0,
      fuelMassKg: 950,
      rcsFuelKg: RCS_INITIAL_FUEL_KG,
      targetDownrangeM: -420,
      targetCrossrangeM: 0,
      lrLocked: true,
      lrUpdatesEnabled: true,
      deltaAltBiasM: 0,
      targetVerticalVelFps: -3,
      throttle: 0.45
    },
    scriptedEvents: [
      {
        id: "t2-pitchover",
        triggerType: "TIME_AFTER_START_S",
        triggerValue: 1.0,
        kind: "CALLOUT",
        speaker: "ALDRIN",
        text: "P64 pitchover complete. West Crater ahead on the LPD — click S to redesignate downrange.",
        bookTopicId: "p64-lpd"
      }
    ],
    parTimeS: 125
  },
  {
    id: "t3-dust-landing",
    code: "T3",
    title: "Flying Through the Dust",
    subtitle: "Training Stage 3 — Instrument-Only Terminal Descent",
    category: "TRAINING",
    order: 3,
    description:
      "Begin at 180 ft AGL with 12 ft/s forward drift. Below 80 ft, DPS exhaust kicks up blinding lunar regolith dust (>90% whiteout below 25 ft). Fly the final seconds strictly on the X-pointer and Alt/Rate tape.",
    objectives: [
      "Arrest +12 ft/s forward drift before dust obscures the surface below 80 ft.",
      "Monitor X-pointer crosshairs and sink-rate tape through the <25 ft brownout.",
      "Cut DPS immediately on CONTACT LIGHT."
    ],
    recommendedBookTopics: ["p66-rod", "touchdown-p68", "descent-overview"],
    terrainPreset: "flat-mare",
    initialMode: "P66",
    initialState: {
      downrangeM: -45,
      altitudeM: 54.9,
      crossrangeM: -12,
      velDownrangeMs: 3.66,
      velVerticalMs: -0.91,
      velCrossrangeMs: 0,
      pitchRad: 0,
      rollRad: 0,
      yawRad: 0,
      fuelMassKg: 280,
      rcsFuelKg: RCS_INITIAL_FUEL_KG,
      targetDownrangeM: 0,
      targetCrossrangeM: 0,
      lrLocked: true,
      lrUpdatesEnabled: true,
      deltaAltBiasM: 0,
      targetVerticalVelFps: -3,
      throttle: 0.27
    },
    scriptedEvents: [
      {
        id: "t3-brief",
        triggerType: "TIME_AFTER_START_S",
        triggerValue: 0.8,
        kind: "CALLOUT",
        speaker: "ALDRIN",
        text: "180 feet, 12 forward. Expect heavy dust below 80 feet — trust your X-pointer.",
        bookTopicId: "touchdown-p68"
      }
    ],
    parTimeS: 45
  },
  createApollo11Scenario(
    "t4-apollo-11-tranquility",
    "T4",
    "TRAINING",
    4,
    "Training Stage 4 — Full Historical Powered Descent"
  ),

  // 5 Post-Training Scenarios (Historical Replay + 4 Challenging Landings)
  createApollo11Scenario(
    "h1-apollo-11-tranquility",
    "H1",
    "HISTORICAL",
    5,
    "Historical Mission — Apollo 11 Tranquility Base"
  ),
  {
    id: "s2-hadley-rille",
    code: "S2",
    title: "Hadley Rille Steep Approach",
    subtitle: "Challenge — Apennine Ridge & 180 m Canyon Margin",
    category: "CHALLENGE",
    order: 6,
    description:
      "Execute a steep 26-degree P64 approach clearing the Apennine ridge onto the smooth mare bench at (0, 0) while stopping short of the 180 m-deep Hadley Rille canyon beyond +240 m downrange.",
    objectives: [
      "Track the steep P64 approach without overshooting past +240 m into Hadley Rille.",
      "Transition to P66 in time to arrest forward velocity over the smooth mare bench.",
      "Touch down safely within slope and sink-rate limits."
    ],
    recommendedBookTopics: ["p64-lpd", "p66-rod", "descent-overview"],
    terrainPreset: "hadley-rille",
    initialMode: "P64",
    initialState: {
      downrangeM: -6200,
      altitudeM: 2590,
      crossrangeM: 0,
      velDownrangeMs: 138,
      velVerticalMs: -46,
      velCrossrangeMs: 0,
      pitchRad: 26 * RAD_PER_DEG,
      rollRad: 0,
      yawRad: 0,
      fuelMassKg: 920,
      rcsFuelKg: RCS_INITIAL_FUEL_KG,
      targetDownrangeM: 0,
      targetCrossrangeM: 0,
      lrLocked: true,
      lrUpdatesEnabled: true,
      deltaAltBiasM: 0,
      targetVerticalVelFps: -3,
      throttle: 0.48
    },
    scriptedEvents: [
      {
        id: "s2-brief",
        triggerType: "TIME_AFTER_START_S",
        triggerValue: 1.0,
        kind: "CALLOUT",
        speaker: "HOUSTON",
        text: "Hadley approach: stay short of +240 meters downrange to clear the Rille.",
        bookTopicId: "p64-lpd"
      }
    ],
    parTimeS: 120
  },
  {
    id: "s3-fra-mauro",
    code: "S3",
    title: "Fra Mauro Boulder Field",
    subtitle: "Challenge — Azimuth & Elevation Redesignation",
    category: "CHALLENGE",
    order: 7,
    description:
      "Approach rolling hummocky highlands with dense 12-45 m craters. Initial P64 target (-180, +60) sits in rough cratered terrain; use both elevation and azimuth LPD redesignation to reach the 60 m clear pocket at (0, 0).",
    objectives: [
      "Use S/W and A/D in P64 to shift both elevation and azimuth onto the smooth pocket at (0, 0).",
      "Avoid boulders (clearance > radius + 2.2 m) and steep crater walls.",
      "Touch down softly on level ground."
    ],
    recommendedBookTopics: ["p64-lpd", "lpd-glossary", "rcs-phase-plane"],
    terrainPreset: "fra-mauro",
    initialMode: "P64",
    initialState: {
      downrangeM: -7000,
      altitudeM: 2286,
      crossrangeM: 80,
      velDownrangeMs: 148,
      velVerticalMs: -41,
      velCrossrangeMs: -2.0,
      pitchRad: 28 * RAD_PER_DEG,
      rollRad: 0,
      yawRad: 0,
      fuelMassKg: 900,
      rcsFuelKg: RCS_INITIAL_FUEL_KG,
      targetDownrangeM: -180,
      targetCrossrangeM: 60,
      lrLocked: true,
      lrUpdatesEnabled: true,
      deltaAltBiasM: 0,
      targetVerticalVelFps: -3,
      throttle: 0.45
    },
    scriptedEvents: [
      {
        id: "s3-brief",
        triggerType: "TIME_AFTER_START_S",
        triggerValue: 1.0,
        kind: "CALLOUT",
        speaker: "ALDRIN",
        text: "Fra Mauro target looks rough — click A and S to move LPD toward the clear pocket.",
        bookTopicId: "p64-lpd"
      }
    ],
    parTimeS: 125
  },
  {
    id: "s4-p67-manual-throttle",
    code: "S4",
    title: "Manual P67 Throttle Drill",
    subtitle: "Challenge — Auto-Throttle Fault & TTCA Control",
    category: "CHALLENGE",
    order: 8,
    description:
      "A simulated DPS auto-throttle servo fault forces transition to P67 (manual throttle). Modulate thrust manually via the left-hand TTCA lever (R/F or slider) while balancing horizontal drift with ACA.",
    objectives: [
      "Take manual TTCA throttle control smoothly after the P67 transition.",
      "Use R/F (or TTCA slider) to control sink rate without over-thrusting into ascent.",
      "Cut DPS immediately on CONTACT LIGHT."
    ],
    recommendedBookTopics: ["p66-rod", "dsky-workflows", "touchdown-p68"],
    terrainPreset: "flat-mare",
    initialMode: "P66",
    initialState: {
      downrangeM: -60,
      altitudeM: 76.2,
      crossrangeM: 0,
      velDownrangeMs: 4.5,
      velVerticalMs: -1.5,
      velCrossrangeMs: 0,
      pitchRad: 0,
      rollRad: 0,
      yawRad: 0,
      fuelMassKg: 300,
      rcsFuelKg: RCS_INITIAL_FUEL_KG,
      targetDownrangeM: 0,
      targetCrossrangeM: 0,
      lrLocked: true,
      lrUpdatesEnabled: true,
      deltaAltBiasM: 0,
      targetVerticalVelFps: -5,
      throttle: 0.27
    },
    scriptedEvents: [
      {
        id: "s4-fault",
        triggerType: "TIME_AFTER_START_S",
        triggerValue: 1.5,
        kind: "AUTO_THROTTLE_FAULT",
        speaker: "HOUSTON",
        text: "Auto-throttle fault! Switching to P67 manual throttle — fly the TTCA!",
        bookTopicId: "p66-rod"
      }
    ],
    parTimeS: 50
  },
  {
    id: "s5-bingo-fuel",
    code: "S5",
    title: "Bingo Fuel Emergency",
    subtitle: "Challenge — 42 Seconds Propellant Remaining",
    category: "CHALLENGE",
    order: 9,
    description:
      "Begin at 300 ft with only 170 kg (~42 s) of DPS propellant remaining. LOW LEVEL illuminates immediately and the 30-second Bingo callout triggers mid-approach. Commit decisively and touch down before dry tanks.",
    objectives: [
      "Maintain an assertive -5 to -6 ft/s sink rate early, flaring smoothly above 50 ft.",
      "Avoid wasting fuel hovering horizontally; steer straight onto safe mare.",
      "Hit ENGINE STOP on CONTACT LIGHT before DPS propellant reaches 0%."
    ],
    recommendedBookTopics: ["touchdown-p68", "p66-rod", "apollo11-descent"],
    terrainPreset: "tranquility-base",
    initialMode: "P66",
    initialState: {
      downrangeM: -90,
      altitudeM: 91.4,
      crossrangeM: 15,
      velDownrangeMs: 6.0,
      velVerticalMs: -2.5,
      velCrossrangeMs: 0,
      pitchRad: 0,
      rollRad: 0,
      yawRad: 0,
      fuelMassKg: 170,
      rcsFuelKg: RCS_INITIAL_FUEL_KG,
      targetDownrangeM: 0,
      targetCrossrangeM: 0,
      lrLocked: true,
      lrUpdatesEnabled: true,
      deltaAltBiasM: 0,
      targetVerticalVelFps: -8,
      throttle: 0.25
    },
    scriptedEvents: [
      {
        id: "s5-brief",
        triggerType: "TIME_AFTER_START_S",
        triggerValue: 0.5,
        kind: "CALLOUT",
        speaker: "HOUSTON",
        text: "Low Level! Propellant critical — commit directly to landing.",
        bookTopicId: "apollo11-descent"
      }
    ],
    parTimeS: 38
  }
];

export function getScenarioById(id: string): MissionScenario {
  const found = MISSION_SCENARIOS.find((s) => s.id === id);
  return found ?? MISSION_SCENARIOS[0];
}
