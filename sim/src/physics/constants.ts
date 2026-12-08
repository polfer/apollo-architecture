import type { ControlInput, DifficultyConfig, DifficultyLevel } from "./types.ts";

// Time integration
export const DT_S = 0.02; // 50 Hz fixed step
export const MAX_FRAME_DT_S = 0.1;

// Unit conversions
export const M_PER_FT = 0.3048;
export const FT_PER_M = 1 / M_PER_FT;
export const M_PER_NMI = 1852;
export const NMI_PER_M = 1 / M_PER_NMI;
export const DEG_PER_RAD = 180 / Math.PI;
export const RAD_PER_DEG = Math.PI / 180;

// Lunar gravity constants (matching primary navigation examples)
export const MU_MOON = 4.902800066e12; // m^3 / s^2
export const R_MOON = 1_737_400; // m
export const G_LUNAR_HOVER_MS2 = 1.622; // m/s^2 nominal terminal hover gravity

// LM Mass & Descent Propulsion System (DPS)
export const LM_DRY_MASS_KG = 7200;
export const DPS_MAX_THRUST_N = 45040;
export const DPS_MIN_THROTTLE = 0.10;
export const DPS_THROTTLEABLE_MAX = 0.60;
export const DPS_LOWCRIT = 0.56;
export const DPS_HIGHCRIT = 0.68;
export const DPS_FLATOUT_THROTTLE = 1.00;
export const DPS_TAU_THROTTLE_S = 0.18;
export const DPS_ISP_S = 305;
export const DPS_EXHAUST_VEL_MS = 2991.0;

// Fuel warnings
export const LOW_LEVEL_SECONDS = 60;
export const BINGO_SECONDS = 30;

// RCS Propellant & Translation
export const RCS_INITIAL_FUEL_KG = 287;
export const RCS_BURN_RATE_KG_S = 0.15;
export const TTCA_TRANSLATION_THRUST_N = 445;

// Contact probe & touchdown envelope
export const PROBE_LENGTH_M = 1.70;
export const FOOTPAD_CONTACT_AGL_M = 0.05;
export const BOULDER_CLEARANCE_MARGIN_M = 2.2;
export const MAX_CONTACT_DELAY_S = 2.5;
export const OPTIMAL_CUTOFF_MIN_S = 0.1;
export const OPTIMAL_CUTOFF_MAX_S = 1.8;

// Dust obscuration thresholds
export const DUST_START_AGL_M = 24.4; // ~80 ft
export const DUST_HEAVY_AGL_M = 7.6;  // ~25 ft
export const DUST_MIN_THROTTLE = 0.12;

// Attitude & Two-stick controls
export const MAX_ACA_TILT_RAD = 45 * RAD_PER_DEG;
export const ACA_CMD_RATE_RAD_S = 14 * RAD_PER_DEG;
export const ATT_HOLD_DEADBAND_RAD = 0.5 * RAD_PER_DEG;
export const ROD_MIN_FPS = -60;
export const ROD_MAX_FPS = 15;
export const ROD_TAU_S = 1.2;

// Guidance & LPD constants
export const TGO_CLAMP_S = 6.0;
export const P63_TO_P64_AGL_M = 2350;
export const P64_HIGH_GATE_AGL_M = 2286; // 7500 ft
export const P64_HIGH_GATE_DR_OFFSET_M = -7500;
export const P64_TO_P65_AGL_M = 45.7; // 150 ft
export const P64_TO_P65_TGO_S = 12.0;

export const LPD_RETICLE_MIN_DEG = 0;
export const LPD_RETICLE_MAX_DEG = 46;
export const LPD_REDESIG_DEPR_MIN_DEG = 12;
export const LPD_REDESIG_DEPR_MAX_DEG = 45;
export const LPD_ELEV_STEP_DEG = 0.5;
export const LPD_AZIM_STEP_DEG = 2.0;
export const LPD_AZIM_CLAMP_DEG = 35;

// Time warp automatic reset threshold
export const WARP_RESET_AGL_M = 152.4; // 500 ft

// Executive pool constants (Luminary099 EXECUTIVE.agc)
export const MAX_CORE_SETS = 7;
export const MAX_VAC_AREAS = 5;
export const RR_SLEW_CYCLE_STEAL_FRACTION = 0.15;
export const BAILOUT_RESET_DURATION_S = 0.15;

export const DIFFICULTY_CONFIGS: Record<DifficultyLevel, DifficultyConfig> = {
  ROOKIE: {
    level: "ROOKIE",
    label: "Rookie",
    description: "+40% propellant margin, optional X level-assist, steady radar, generous touchdown tolerances.",
    fuelScale: 1.4,
    maxSafeSinkMs: 3.66,
    maxSafeHorizMs: 1.52,
    maxSafeTiltDeg: 15,
    maxSafeSlopeDeg: 15,
    allowLevelAssist: true,
    transientLrDropout: false
  },
  ASTRONAUT: {
    level: "ASTRONAUT",
    label: "Astronaut (Authentic)",
    description: "Historical Apollo 11 margins and LM landing gear limits (10 ft/s sink, 4 ft/s horizontal).",
    fuelScale: 1.0,
    maxSafeSinkMs: 3.05,
    maxSafeHorizMs: 1.22,
    maxSafeTiltDeg: 12,
    maxSafeSlopeDeg: 12,
    allowLevelAssist: false,
    transientLrDropout: false
  },
  COMMANDER: {
    level: "COMMANDER",
    label: "Commander",
    description: "-18% propellant margin, transient Landing Radar dropouts in P64, and strict touchdown limits.",
    fuelScale: 0.82,
    maxSafeSinkMs: 2.44,
    maxSafeHorizMs: 0.91,
    maxSafeTiltDeg: 8,
    maxSafeSlopeDeg: 8,
    allowLevelAssist: false,
    transientLrDropout: true
  }
};

export function createNeutralControlInput(): ControlInput {
  return {
    acaPitch: 0,
    acaRoll: 0,
    acaYaw: 0,
    ttcaSurge: 0,
    ttcaStrafe: 0,
    manualThrottle: null,
    attHoldRequested: false,
    engineStopRequested: false,
    levelAssistRequested: false
  };
}
