import {
  DEG_PER_RAD,
  DUST_HEAVY_AGL_M,
  DUST_MIN_THROTTLE,
  DUST_START_AGL_M
} from "./constants.ts";
import type {
  TerrainBoulder,
  TerrainCrater,
  TerrainModel,
  TerrainPresetId
} from "./types.ts";

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function evaluateCraterHeight(
  xDr: number,
  zCr: number,
  crater: TerrainCrater
): number {
  const dx = xDr - crater.xDr;
  const dz = zCr - crater.zCr;
  const distSq = dx * dx + dz * dz;
  const outerR = crater.radiusM * 1.45;
  if (distSq >= outerR * outerR) {
    return 0;
  }
  const rNorm = Math.sqrt(distSq) / crater.radiusM;
  if (rNorm <= 1.0) {
    // Parabolic bowl rising to +rimHeightM at r = R
    const bowl = -crater.depthM * (1 - rNorm * rNorm);
    const rimBlend = crater.rimHeightM * Math.pow(rNorm, 3);
    return bowl + rimBlend;
  }
  // Ejecta blanket outside rim (1.0 .. 1.45) decaying smoothly to 0
  const decay = 1 - smoothstep(1.0, 1.45, rNorm);
  return crater.rimHeightM * decay * decay;
}

function buildTranquilityData(): {
  craters: TerrainCrater[];
  boulders: TerrainBoulder[];
  baseHeight: (xDr: number, zCr: number) => number;
} {
  const rng = createSeededRng(19690720);
  const craters: TerrainCrater[] = [
    // West Crater uprange at (-420, 0)
    { xDr: -420, zCr: 0, radiusM: 90, depthM: 26, rimHeightM: 4.5 },
    // Little West Crater
    { xDr: 65, zCr: 75, radiusM: 19, depthM: 5.0, rimHeightM: 0.9 },
    // Double Crater
    { xDr: -140, zCr: -95, radiusM: 18, depthM: 4.6, rimHeightM: 0.8 },
    { xDr: -162, zCr: -112, radiusM: 14, depthM: 3.4, rimHeightM: 0.6 },
    // Surveyor / secondary craters outside smooth landing zone
    { xDr: -280, zCr: 155, radiusM: 28, depthM: 6.5, rimHeightM: 1.1 },
    { xDr: -590, zCr: -140, radiusM: 36, depthM: 8.5, rimHeightM: 1.4 },
    { xDr: -850, zCr: 220, radiusM: 48, depthM: 11.0, rimHeightM: 1.9 },
    { xDr: 185, zCr: -110, radiusM: 26, depthM: 6.0, rimHeightM: 1.0 },
    { xDr: 260, zCr: 140, radiusM: 34, depthM: 8.0, rimHeightM: 1.3 },
    { xDr: -120, zCr: 130, radiusM: 16, depthM: 3.8, rimHeightM: 0.6 }
  ];

  // Add deterministic secondary craterlets outside the 70m smooth landing patch
  for (let i = 0; i < 32; i++) {
    const xDr = -1200 + rng() * 1650;
    const zCr = -450 + rng() * 900;
    const distOrigin = Math.hypot(xDr, zCr);
    const distWest = Math.hypot(xDr + 420, zCr);
    if (distOrigin < 82 || distWest < 105) continue;
    const radiusM = 6 + rng() * 14;
    craters.push({
      xDr,
      zCr,
      radiusM,
      depthM: radiusM * (0.20 + rng() * 0.06),
      rimHeightM: radiusM * 0.045
    });
  }

  // ~45 deterministic angular boulders around West Crater ejecta field (0.8-3.5m)
  const boulders: TerrainBoulder[] = [];
  for (let i = 0; i < 45; i++) {
    const angle = (i / 45) * Math.PI * 2 + (rng() - 0.5) * 0.14;
    const radialDist = 92 + rng() * 95;
    const xDr = -420 + Math.cos(angle) * radialDist;
    const zCr = Math.sin(angle) * radialDist;
    // Keep clear of the (0,0) smooth patch
    if (Math.hypot(xDr, zCr) < 75) continue;
    const radiusM = 0.8 + rng() * 2.7;
    boulders.push({
      xDr,
      zCr,
      radiusM,
      heightM: radiusM * (0.65 + rng() * 0.45)
    });
  }

  // Scattered outer rocks away from the smooth (0,0) target pocket
  for (let i = 0; i < 18; i++) {
    const xDr = -650 + rng() * 950;
    const zCr = -280 + rng() * 560;
    if (Math.hypot(xDr, zCr) < 75) continue;
    const radiusM = 0.7 + rng() * 1.4;
    boulders.push({
      xDr,
      zCr,
      radiusM,
      heightM: radiusM * 0.75
    });
  }

  const baseHeight = (xDr: number, zCr: number): number => {
    const distFromOrigin = Math.hypot(xDr, zCr);
    // Smooth safe landing patch inside ~70m radius around (0,0)
    const patchFade = smoothstep(25, 85, distFromOrigin);
    const undulation =
      0.85 * Math.sin(xDr * 0.0085 + 0.4) * Math.cos(zCr * 0.009) +
      0.45 * Math.sin(xDr * 0.021 - zCr * 0.017);
    return undulation * (0.15 + 0.85 * patchFade);
  };

  return { craters, boulders, baseHeight };
}

function buildFlatMareData(): {
  craters: TerrainCrater[];
  boulders: TerrainBoulder[];
  baseHeight: (xDr: number, zCr: number) => number;
} {
  const rng = createSeededRng(19690411);
  const craters: TerrainCrater[] = [];
  // Zero major craters inside 300 m; gentle distant craters for horizon cueing
  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * Math.PI * 2 + rng() * 0.2;
    const dist = 340 + rng() * 650;
    const radiusM = 12 + rng() * 24;
    craters.push({
      xDr: Math.cos(angle) * dist,
      zCr: Math.sin(angle) * dist,
      radiusM,
      depthM: radiusM * 0.22,
      rimHeightM: radiusM * 0.04
    });
  }

  const boulders: TerrainBoulder[] = [];
  for (let i = 0; i < 14; i++) {
    const angle = rng() * Math.PI * 2;
    const dist = 320 + rng() * 450;
    const radiusM = 0.8 + rng() * 1.2;
    boulders.push({
      xDr: Math.cos(angle) * dist,
      zCr: Math.sin(angle) * dist,
      radiusM,
      heightM: radiusM * 0.7
    });
  }

  const baseHeight = (xDr: number, zCr: number): number => {
    const distFromOrigin = Math.hypot(xDr, zCr);
    const fade = smoothstep(30, 120, distFromOrigin);
    // < 1.5 deg gentle mare undulation
    const h =
      0.45 * Math.sin(xDr * 0.006) * Math.cos(zCr * 0.007) +
      0.22 * Math.sin((xDr + zCr) * 0.014);
    return h * fade;
  };

  return { craters, boulders, baseHeight };
}

function buildHadleyRilleData(): {
  craters: TerrainCrater[];
  boulders: TerrainBoulder[];
  baseHeight: (xDr: number, zCr: number) => number;
} {
  const rng = createSeededRng(19710730);
  const craters: TerrainCrater[] = [
    { xDr: -210, zCr: 110, radiusM: 22, depthM: 5.5, rimHeightM: 1.0 },
    { xDr: -320, zCr: -130, radiusM: 28, depthM: 7.0, rimHeightM: 1.2 },
    { xDr: 125, zCr: -115, radiusM: 18, depthM: 4.5, rimHeightM: 0.8 },
    { xDr: 140, zCr: 120, radiusM: 20, depthM: 5.0, rimHeightM: 0.9 }
  ];

  const boulders: TerrainBoulder[] = [];
  for (let i = 0; i < 24; i++) {
    const xDr = -450 + rng() * 680;
    const zCr = -240 + rng() * 480;
    if (Math.hypot(xDr, zCr) < 68) continue;
    const radiusM = 0.8 + rng() * 1.8;
    boulders.push({
      xDr,
      zCr,
      radiusM,
      heightM: radiusM * 0.75
    });
  }

  const baseHeight = (xDr: number, zCr: number): number => {
    // Uprange Apennine ridge (+180 m elevation for downrange < -650 m)
    let ridge = 0;
    if (xDr < -420) {
      const ridgeBlend = smoothstep(-420, -1050, xDr);
      const peakRipple = 1 + 0.14 * Math.sin(zCr * 0.012) + 0.08 * Math.cos(xDr * 0.008);
      ridge = 185 * ridgeBlend * peakRipple;
    }

    // Sinuous Hadley Rille canyon downrange beyond +240 m (-180 m deep)
    const rilleCenterDr = 350 + 55 * Math.sin(zCr * 0.007);
    const distFromRilleAxis = Math.abs(xDr - rilleCenterDr);
    const rilleHalfWidth = 110;
    let rille = 0;
    if (xDr > 240 - 30) {
      const canyonProfile = 1 - smoothstep(25, rilleHalfWidth, distFromRilleAxis);
      const entryRamp = smoothstep(210, 255, xDr);
      rille = -180 * canyonProfile * entryRamp;
    }

    // Smooth mare bench around (0, 0)
    const benchFade = smoothstep(35, 95, Math.hypot(xDr, zCr));
    const benchUndulation = 0.55 * Math.sin(xDr * 0.009) * Math.cos(zCr * 0.01) * benchFade;

    return ridge + rille + benchUndulation;
  };

  return { craters, boulders, baseHeight };
}

function buildFraMauroData(): {
  craters: TerrainCrater[];
  boulders: TerrainBoulder[];
  baseHeight: (xDr: number, zCr: number) => number;
} {
  const rng = createSeededRng(19710205);
  const craters: TerrainCrater[] = [
    { xDr: -180, zCr: 60, radiusM: 32, depthM: 8.5, rimHeightM: 1.6 },
    { xDr: -260, zCr: -80, radiusM: 38, depthM: 10.0, rimHeightM: 1.8 },
    { xDr: -115, zCr: -75, radiusM: 22, depthM: 5.8, rimHeightM: 1.1 },
    { xDr: 95, zCr: 80, radiusM: 24, depthM: 6.2, rimHeightM: 1.1 },
    { xDr: 120, zCr: -90, radiusM: 26, depthM: 6.8, rimHeightM: 1.3 }
  ];

  // Dense 12-45m craters surrounding a 60m clear target pocket at (0,0)
  for (let i = 0; i < 42; i++) {
    const xDr = -950 + rng() * 1400;
    const zCr = -420 + rng() * 840;
    const radiusM = 12 + rng() * 33;
    if (Math.hypot(xDr, zCr) < 62 + radiusM) continue;
    craters.push({
      xDr,
      zCr,
      radiusM,
      depthM: radiusM * 0.25,
      rimHeightM: radiusM * 0.055
    });
  }

  const boulders: TerrainBoulder[] = [];
  for (let i = 0; i < 55; i++) {
    const xDr = -520 + rng() * 820;
    const zCr = -280 + rng() * 560;
    if (Math.hypot(xDr, zCr) < 60) continue;
    const radiusM = 0.8 + rng() * 2.5;
    boulders.push({
      xDr,
      zCr,
      radiusM,
      heightM: radiusM * (0.7 + rng() * 0.4)
    });
  }

  const baseHeight = (xDr: number, zCr: number): number => {
    const distOrigin = Math.hypot(xDr, zCr);
    // Clear 60m pocket at (0,0), rolling 3-8 deg highlands outside
    const pocketFade = smoothstep(28, 70, distOrigin);
    const hills =
      3.8 * Math.sin(xDr * 0.012 + 0.6) * Math.cos(zCr * 0.011) +
      2.1 * Math.sin(xDr * 0.024 - zCr * 0.019) +
      1.2 * Math.cos((xDr + zCr) * 0.035);
    return hills * (0.08 + 0.92 * pocketFade);
  };

  return { craters, boulders, baseHeight };
}

export function createTerrainModel(presetId: TerrainPresetId): TerrainModel {
  let built: {
    craters: TerrainCrater[];
    boulders: TerrainBoulder[];
    baseHeight: (xDr: number, zCr: number) => number;
  };

  switch (presetId) {
    case "tranquility-base":
      built = buildTranquilityData();
      break;
    case "flat-mare":
      built = buildFlatMareData();
      break;
    case "hadley-rille":
      built = buildHadleyRilleData();
      break;
    case "fra-mauro":
      built = buildFraMauroData();
      break;
  }

  const { craters, boulders, baseHeight } = built;

  const getHeightM = (downrangeM: number, crossrangeM: number): number => {
    let h = baseHeight(downrangeM, crossrangeM);
    for (let i = 0; i < craters.length; i++) {
      h += evaluateCraterHeight(downrangeM, crossrangeM, craters[i]);
    }
    return h;
  };

  const getSlopeDeg = (downrangeM: number, crossrangeM: number): number => {
    const eps = 1.0;
    const dhDx = (getHeightM(downrangeM + eps, crossrangeM) - getHeightM(downrangeM - eps, crossrangeM)) / (2 * eps);
    const dhDz = (getHeightM(downrangeM, crossrangeM + eps) - getHeightM(downrangeM, crossrangeM - eps)) / (2 * eps);
    const grad = Math.hypot(dhDx, dhDz);
    return Math.atan(grad) * DEG_PER_RAD;
  };

  const getNearestBoulder = (
    downrangeM: number,
    crossrangeM: number
  ): { distM: number; radiusM: number } => {
    let minDist = Infinity;
    let nearestRadius = 0;
    for (let i = 0; i < boulders.length; i++) {
      const b = boulders[i];
      const d = Math.hypot(downrangeM - b.xDr, crossrangeM - b.zCr);
      if (d < minDist) {
        minDist = d;
        nearestRadius = b.radiusM;
      }
    }
    return {
      distM: Number.isFinite(minDist) ? minDist : 9999,
      radiusM: nearestRadius
    };
  };

  return {
    presetId,
    getHeightM,
    getSlopeDeg,
    getNearestBoulder,
    getCraters: () => craters,
    getBoulders: () => boulders
  };
}

export function computeDustDensity(aglM: number, throttle: number): number {
  if (aglM >= DUST_START_AGL_M || throttle < DUST_MIN_THROTTLE) {
    return 0;
  }
  const altFactor = 1 - smoothstep(DUST_HEAVY_AGL_M, DUST_START_AGL_M, aglM);
  const thrustFactor = Math.min(1, 0.72 + 0.28 * Math.min(1, throttle / 0.5));
  // Ramps smoothly below 80 ft (24.4 m) and reaches ~92% below 25 ft (7.6 m)
  const density = 0.92 * altFactor * thrustFactor;
  return Math.max(0, Math.min(0.95, density));
}
