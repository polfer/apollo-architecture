import {
  DEG_PER_RAD,
  DPS_FLATOUT_THROTTLE,
  DPS_HIGHCRIT,
  DPS_LOWCRIT,
  DPS_MAX_THRUST_N,
  DPS_MIN_THROTTLE,
  DPS_THROTTLEABLE_MAX,
  FT_PER_M,
  LPD_AZIM_CLAMP_DEG,
  LPD_REDESIG_DEPR_MAX_DEG,
  LPD_REDESIG_DEPR_MIN_DEG,
  LPD_RETICLE_MAX_DEG,
  LPD_RETICLE_MIN_DEG,
  M_PER_FT,
  MU_MOON,
  P63_TO_P64_AGL_M,
  P64_HIGH_GATE_AGL_M,
  P64_HIGH_GATE_DR_OFFSET_M,
  P64_TO_P65_AGL_M,
  P64_TO_P65_TGO_S,
  R_MOON,
  RAD_PER_DEG,
  ROD_TAU_S,
  TGO_CLAMP_S
} from "./constants.ts";
import type { GuidanceMode, TerrainModel } from "./types.ts";

export interface GuidanceStateInput {
  mode: GuidanceMode;
  downrangeM: number;
  altitudeM: number;
  aglM: number;
  crossrangeM: number;
  velDownrangeMs: number;
  velVerticalMs: number;
  velCrossrangeMs: number;
  pitchRad: number;
  rollRad: number;
  yawRad: number;
  totalMassKg: number;
  throttle: number;
  targetDownrangeM: number;
  targetCrossrangeM: number;
  targetVerticalVelFps: number;
  manualThrottleCmd: number;
  inFlatout: boolean;
  p64TgoS: number | null;
}

export interface GuidanceOutput {
  nextMode: GuidanceMode;
  throttleCmd: number;
  inFlatout: boolean;
  targetPitchRad: number;
  targetRollRad: number;
  targetYawRad: number;
  tGoS: number;
  p64TgoS: number | null;
  slantRangeM: number;
  lpdElevationDeg: number;
  lpdAzimuthDeg: number;
  lpdInReticle: boolean;
  redesignationTimeS: number;
}

export function computeEffectiveGravityMs2(
  altitudeM: number,
  velDownrangeMs: number,
  velCrossrangeMs: number
): number {
  const r = R_MOON + Math.max(0, altitudeM);
  const vHorizSq = velDownrangeMs * velDownrangeMs + velCrossrangeMs * velCrossrangeMs;
  return Math.max(0, MU_MOON / (r * r) - vHorizSq / r);
}

export function computeThrustUnitVector(
  pitchRad: number,
  rollRad: number,
  yawRad: number
): { tDr: number; tVert: number; tCr: number } {
  const cosP = Math.cos(pitchRad);
  const sinP = Math.sin(pitchRad);
  const cosR = Math.cos(rollRad);
  const sinR = Math.sin(rollRad);
  const cosY = Math.cos(yawRad);
  const sinY = Math.sin(yawRad);

  const tDr0 = -sinP * cosR;
  const tVert = cosP * cosR;
  const tCr0 = sinR;

  return {
    tDr: tDr0 * cosY - tCr0 * sinY,
    tVert,
    tCr: tDr0 * sinY + tCr0 * cosY
  };
}

export function computeLpdAngles(
  downrangeM: number,
  altitudeM: number,
  crossrangeM: number,
  pitchRad: number,
  rollRad: number,
  yawRad: number,
  targetDownrangeM: number,
  targetCrossrangeM: number,
  terrain: TerrainModel
): {
  lpdElevationDeg: number;
  lpdAzimuthDeg: number;
  lpdInReticle: boolean;
  slantRangeM: number;
} {
  const targetH = terrain.getHeightM(targetDownrangeM, targetCrossrangeM);
  const dDr = targetDownrangeM - downrangeM;
  const dVert = targetH - altitudeM;
  const dCr = targetCrossrangeM - crossrangeM;
  const slantRangeM = Math.hypot(dDr, dVert, dCr);

  // Transform world LOS vector into yaw-aligned local horizon frame
  const cosY = Math.cos(yawRad);
  const sinY = Math.sin(yawRad);
  const dFwdHoriz = dDr * cosY + dCr * sinY;
  const dRightHoriz = -dDr * sinY + dCr * cosY;

  // Body axes in yaw-aligned frame:
  // +Z_body (forward nose axis, pitched up by pitchRad): (cos(pitch), sin(pitch), 0)
  // +X_body (thrust/up axis): (-sin(pitch)*cos(roll), cos(pitch)*cos(roll), sin(roll))
  // +Y_body (right axis): (-sin(pitch)*sin(roll), cos(pitch)*sin(roll) ... wait: orthogonal right)
  const cosP = Math.cos(pitchRad);
  const sinP = Math.sin(pitchRad);
  const cosR = Math.cos(rollRad);
  const sinR = Math.sin(rollRad);

  const dFwdBody = dFwdHoriz * cosP + dVert * sinP;
  const dUpBody = (-dFwdHoriz * sinP + dVert * cosP) * cosR + dRightHoriz * sinR;
  const dRightBody = dRightHoriz * cosR - (-dFwdHoriz * sinP + dVert * cosP) * sinR;

  const lpdElevationDeg = Math.atan2(-dUpBody, Math.max(0.5, dFwdBody)) * DEG_PER_RAD;
  const lpdAzimuthDeg = Math.atan2(dRightBody, Math.max(0.5, dFwdBody)) * DEG_PER_RAD;
  const lpdInReticle =
    lpdElevationDeg >= LPD_RETICLE_MIN_DEG &&
    lpdElevationDeg <= LPD_RETICLE_MAX_DEG &&
    Math.abs(lpdAzimuthDeg) <= 22;

  return {
    lpdElevationDeg,
    lpdAzimuthDeg,
    lpdInReticle,
    slantRangeM
  };
}

export function applyLpdRedesignation(
  downrangeM: number,
  altitudeM: number,
  crossrangeM: number,
  pitchRad: number,
  rollRad: number,
  yawRad: number,
  targetDownrangeM: number,
  targetCrossrangeM: number,
  deltaElevDeg: number,
  deltaAzimDeg: number,
  terrain: TerrainModel
): { targetDownrangeM: number; targetCrossrangeM: number } {
  const currentLpd = computeLpdAngles(
    downrangeM,
    altitudeM,
    crossrangeM,
    pitchRad,
    rollRad,
    yawRad,
    targetDownrangeM,
    targetCrossrangeM,
    terrain
  );

  const cosY = Math.cos(yawRad);
  const sinY = Math.sin(yawRad);
  const curDDr = targetDownrangeM - downrangeM;
  const curDCr = targetCrossrangeM - crossrangeM;
  const curFwdHoriz = curDDr * cosY + curDCr * sinY;
  const curRightHoriz = -curDDr * sinY + curDCr * cosY;

  const curHorizAzimDeg = Math.atan2(curRightHoriz, Math.max(1.0, curFwdHoriz)) * DEG_PER_RAD;
  const newHorizAzimRad =
    Math.max(-LPD_AZIM_CLAMP_DEG, Math.min(LPD_AZIM_CLAMP_DEG, curHorizAzimDeg + deltaAzimDeg)) *
    RAD_PER_DEG;

  // Pure azimuth click (deltaElevDeg === 0) preserves current horizontal range/elevation
  // without snapping down if current lpdElevationDeg > 45 deg.
  if (deltaElevDeg === 0) {
    const horizDist = Math.max(20, Math.hypot(curFwdHoriz, curRightHoriz));
    const fwd = horizDist * Math.cos(newHorizAzimRad);
    const right = horizDist * Math.sin(newHorizAzimRad);
    return {
      targetDownrangeM: downrangeM + fwd * cosY - right * sinY,
      targetCrossrangeM: crossrangeM + fwd * sinY + right * cosY
    };
  }

  // Clamp depression angle against DEPRCRIT [12 deg, 45 deg]; if already > 45 deg,
  // avoid snapping downward on steeper clicks or jumping >0.5 deg on shallower clicks.
  const maxElev = Math.max(LPD_REDESIG_DEPR_MAX_DEG, currentLpd.lpdElevationDeg);
  const clampedTargetElevDeg = Math.max(
    LPD_REDESIG_DEPR_MIN_DEG,
    Math.min(maxElev, currentLpd.lpdElevationDeg + deltaElevDeg)
  );

  // Convert body depression back to horizontal depression (compensating current pitch)
  const horizDeprRad = Math.max(
    4 * RAD_PER_DEG,
    Math.min(82 * RAD_PER_DEG, clampedTargetElevDeg * RAD_PER_DEG - pitchRad)
  );

  // Intersect ray with terrain height via 2 fixed-point iterations
  let estGroundH = terrain.getHeightM(targetDownrangeM, targetCrossrangeM);
  let newDr = targetDownrangeM;
  let newCr = targetCrossrangeM;

  for (let i = 0; i < 2; i++) {
    const heightAboveTarget = Math.max(5, altitudeM - estGroundH);
    const fwd = heightAboveTarget / Math.tan(horizDeprRad);
    const right = fwd * Math.tan(newHorizAzimRad);
    newDr = downrangeM + fwd * cosY - right * sinY;
    newCr = crossrangeM + fwd * sinY + right * cosY;
    estGroundH = terrain.getHeightM(newDr, newCr);
  }

  return {
    targetDownrangeM: newDr,
    targetCrossrangeM: newCr
  };
}

function applyThrottleHysteresis(
  desiredThrottle: number,
  wasFlatout: boolean
): { throttleCmd: number; inFlatout: boolean } {
  if (wasFlatout) {
    if (desiredThrottle < DPS_LOWCRIT) {
      return {
        throttleCmd: Math.max(DPS_MIN_THROTTLE, Math.min(DPS_THROTTLEABLE_MAX, desiredThrottle)),
        inFlatout: false
      };
    }
    return { throttleCmd: DPS_FLATOUT_THROTTLE, inFlatout: true };
  }

  if (desiredThrottle > DPS_HIGHCRIT) {
    return { throttleCmd: DPS_FLATOUT_THROTTLE, inFlatout: true };
  }

  return {
    throttleCmd: Math.max(DPS_MIN_THROTTLE, Math.min(DPS_THROTTLEABLE_MAX, desiredThrottle)),
    inFlatout: false
  };
}

function solveP63Tgo(
  dx: number,
  vCur: number,
  vTarget: number
): number {
  if (dx <= 0) {
    return 1.0;
  }
  const avgSpeed = Math.max(30, 0.5 * (Math.abs(vCur) + Math.abs(vTarget)));
  return Math.max(1.0, Math.min(260, dx / avgSpeed));
}

export function estimateInitialP64Tgo(
  downrangeM: number,
  aglM: number,
  velDownrangeMs: number,
  velVerticalMs: number,
  targetDownrangeM: number
): number {
  const dDr = Math.max(50, targetDownrangeM - downrangeM);
  const tDr = (1.98 * dDr) / Math.max(12, Math.abs(velDownrangeMs));
  const tVert = (1.85 * Math.max(20, aglM)) / Math.max(4, Math.abs(velVerticalMs));
  return Math.max(15, Math.min(180, 0.75 * tDr + 0.25 * tVert));
}

export function computeGuidanceStep(
  state: GuidanceStateInput,
  terrain: TerrainModel,
  dt = 0.02
): GuidanceOutput {
  const gEff = computeEffectiveGravityMs2(
    state.altitudeM,
    state.velDownrangeMs,
    state.velCrossrangeMs
  );
  const lpd = computeLpdAngles(
    state.downrangeM,
    state.altitudeM,
    state.crossrangeM,
    state.pitchRad,
    state.rollRad,
    state.yawRad,
    state.targetDownrangeM,
    state.targetCrossrangeM,
    terrain
  );

  if (state.mode === "P00" || state.mode === "P68") {
    return {
      nextMode: state.mode,
      throttleCmd: 0,
      inFlatout: false,
      targetPitchRad: 0,
      targetRollRad: 0,
      targetYawRad: state.yawRad,
      tGoS: 0,
      p64TgoS: null,
      slantRangeM: lpd.slantRangeM,
      lpdElevationDeg: lpd.lpdElevationDeg,
      lpdAzimuthDeg: lpd.lpdAzimuthDeg,
      lpdInReticle: lpd.lpdInReticle,
      redesignationTimeS: 0
    };
  }

  if (state.mode === "P63") {
    // Target High Gate relative to initial target
    const targetGroundH = terrain.getHeightM(state.targetDownrangeM, state.targetCrossrangeM);
    const hgDr = state.targetDownrangeM + P64_HIGH_GATE_DR_OFFSET_M;
    const hgAlt = targetGroundH + P64_HIGH_GATE_AGL_M;
    const hgCr = state.targetCrossrangeM;
    const hgVelDr = 152;
    const hgVelVert = -41;
    const hgVelCr = 0;

    const dxDr = hgDr - state.downrangeM;
    const tGoRaw = solveP63Tgo(dxDr, state.velDownrangeMs, hgVelDr);
    const tGoEff = Math.max(tGoRaw, TGO_CLAMP_S);

    // Linear-tangent ZEM/ZEV braking guidance toward High Gate
    const aCgDr =
      (6 * (hgDr - state.downrangeM)) / (tGoEff * tGoEff) -
      (4 * state.velDownrangeMs + 2 * hgVelDr) / tGoEff;
    const aCgVert =
      (6 * (hgAlt - state.altitudeM)) / (tGoEff * tGoEff) -
      (4 * state.velVerticalMs + 2 * hgVelVert) / tGoEff;
    const aCgCr =
      (6 * (hgCr - state.crossrangeM)) / (tGoEff * tGoEff) -
      (4 * state.velCrossrangeMs + 2 * hgVelCr) / tGoEff;

    const aFcDr = aCgDr;
    const aFcVert = Math.max(0.55, aCgVert + gEff);
    const aFcCr = aCgCr;

    // Attitude aligned to thrust vector (note: +pitch nose-up yields -downrange thrust)
    const targetPitchRad = Math.max(
      -20 * RAD_PER_DEG,
      Math.min(82 * RAD_PER_DEG, Math.atan2(-aFcDr, aFcVert))
    );
    const targetRollRad = Math.max(
      -25 * RAD_PER_DEG,
      Math.min(25 * RAD_PER_DEG, Math.atan2(aFcCr, Math.hypot(aFcDr, aFcVert)))
    );

    const aFcMag =
      aFcVert / Math.max(0.18, Math.cos(targetPitchRad) * Math.cos(targetRollRad));
    const desiredThrottle = (aFcMag * state.totalMassKg) / DPS_MAX_THRUST_N;
    const { throttleCmd, inFlatout } = applyThrottleHysteresis(desiredThrottle, state.inFlatout);

    const shouldEnterP64 =
      (state.aglM <= P63_TO_P64_AGL_M && state.velDownrangeMs <= 165) ||
      tGoRaw <= 2.0;
    const nextP64Tgo = shouldEnterP64
      ? estimateInitialP64Tgo(
          state.downrangeM,
          state.aglM,
          state.velDownrangeMs,
          state.velVerticalMs,
          state.targetDownrangeM
        )
      : null;

    return {
      nextMode: shouldEnterP64 ? "P64" : "P63",
      throttleCmd,
      inFlatout,
      targetPitchRad,
      targetRollRad,
      targetYawRad: 0,
      tGoS: tGoRaw,
      p64TgoS: nextP64Tgo,
      slantRangeM: lpd.slantRangeM,
      lpdElevationDeg: lpd.lpdElevationDeg,
      lpdAzimuthDeg: lpd.lpdAzimuthDeg,
      lpdInReticle: lpd.lpdInReticle,
      redesignationTimeS: 0
    };
  }

  if (state.mode === "P64") {
    // Exact surface targeting at LAND = (targetDr, terrainHeight(targetDr, targetCr), targetCr)
    const landH = terrain.getHeightM(state.targetDownrangeM, state.targetCrossrangeM);
    const landVelVert = -0.91; // -3 ft/s terminal target sink rate
    const dDr = state.targetDownrangeM - state.downrangeM;
    const dVert = landH - state.altitudeM;
    const dCr = state.targetCrossrangeM - state.crossrangeM;

    const baseTgo =
      state.p64TgoS !== null
        ? Math.max(1.0, state.p64TgoS - dt)
        : estimateInitialP64Tgo(
            state.downrangeM,
            state.aglM,
            state.velDownrangeMs,
            state.velVerticalMs,
            state.targetDownrangeM
          );
    const tGoRaw = baseTgo;
    const tGoEff = Math.max(tGoRaw, TGO_CLAMP_S);

    // Authentic Luminary099 APPRQUAD (QUADGUID):
    // a_CG = a_D - 6 * (v_D + v) / t_go + 12 * (r_D - r) / t_go^2
    // Terminal approach flare bias (ADG) eases smoothly to 0 in final 25 s so pitch
    // settles cleanly into [22, 27] deg at High Gate (keeping LPD inside 0-46 deg reticle)
    // and converges precisely onto target without overshooting.
    const adgWeight = Math.min(1, Math.max(0, (tGoEff - 18) / 35));
    const aDdr = -0.44 * adgWeight;
    const aDvert = 0.76 * adgWeight;

    const aCgDr =
      aDdr -
      (6 * state.velDownrangeMs) / tGoEff +
      (12 * dDr) / (tGoEff * tGoEff);
    const aCgVert =
      aDvert -
      (6 * (landVelVert + state.velVerticalMs)) / tGoEff +
      (12 * dVert) / (tGoEff * tGoEff);
    const aCgCr =
      -(6 * state.velCrossrangeMs) / tGoEff + (12 * dCr) / (tGoEff * tGoEff);

    const aFcDr = aCgDr;
    const aFcVert = Math.max(0.55, aCgVert + gEff);
    const aFcCr = aCgCr;

    const minP64PitchDeg = dDr > 0 ? 0 : -20;
    const targetPitchRad = Math.max(
      minP64PitchDeg * RAD_PER_DEG,
      Math.min(44 * RAD_PER_DEG, Math.atan2(-aFcDr, aFcVert))
    );
    const targetRollRad = Math.max(
      -25 * RAD_PER_DEG,
      Math.min(25 * RAD_PER_DEG, Math.atan2(aFcCr, Math.hypot(aFcDr, aFcVert)))
    );

    // Scale thrust magnitude by clamped attitude so vertical descent rate tracks cleanly
    const aFcMag =
      aFcVert / Math.max(0.35, Math.cos(targetPitchRad) * Math.cos(targetRollRad));
    const desiredThrottle = (aFcMag * state.totalMassKg) / DPS_MAX_THRUST_N;
    const { throttleCmd, inFlatout } = applyThrottleHysteresis(desiredThrottle, state.inFlatout);

    // EXLOGIC auto-terminal handover P64 -> P65 at ~150 ft AGL or T_go <= 12 s
    const shouldEnterP65 =
      state.aglM <= P64_TO_P65_AGL_M || tGoRaw <= P64_TO_P65_TGO_S;
    const redesignationTimeS = Math.max(0, tGoRaw - P64_TO_P65_TGO_S);

    return {
      nextMode: shouldEnterP65 ? "P65" : "P64",
      throttleCmd,
      inFlatout,
      targetPitchRad,
      targetRollRad,
      targetYawRad: 0,
      tGoS: tGoRaw,
      p64TgoS: shouldEnterP65 ? null : tGoRaw,
      slantRangeM: lpd.slantRangeM,
      lpdElevationDeg: lpd.lpdElevationDeg,
      lpdAzimuthDeg: lpd.lpdAzimuthDeg,
      lpdInReticle: lpd.lpdInReticle,
      redesignationTimeS
    };
  }

  if (state.mode === "P65") {
    // Auto terminal velocity nulling: null horizontal velocity before final -3 ft/s letdown
    const horizSpeed = Math.hypot(state.velDownrangeMs, state.velCrossrangeMs);
    const tauHoriz = 1.8;
    const tauVert = 1.0;
    const desiredSinkMs = horizSpeed > 2.2 ? -0.35 : state.aglM > 20 ? -1.4 : -0.91;
    const aCgDr = (0 - state.velDownrangeMs) / tauHoriz;
    const aCgCr = (0 - state.velCrossrangeMs) / tauHoriz;
    const aCgVert = (desiredSinkMs - state.velVerticalMs) / tauVert;

    const aFcDr = Math.max(-1.4, Math.min(1.4, aCgDr));
    const aFcCr = Math.max(-1.4, Math.min(1.4, aCgCr));
    const aFcVert = Math.max(0.4, aCgVert + gEff);

    const targetPitchRad = Math.max(
      -24 * RAD_PER_DEG,
      Math.min(24 * RAD_PER_DEG, Math.atan2(-aFcDr, aFcVert))
    );
    const targetRollRad = Math.max(
      -24 * RAD_PER_DEG,
      Math.min(24 * RAD_PER_DEG, Math.atan2(aFcCr, Math.hypot(aFcDr, aFcVert)))
    );
    const aFcMag =
      aFcVert / Math.max(0.5, Math.cos(targetPitchRad) * Math.cos(targetRollRad));

    const desiredThrottle = (aFcMag * state.totalMassKg) / DPS_MAX_THRUST_N;
    const { throttleCmd, inFlatout } = applyThrottleHysteresis(desiredThrottle, state.inFlatout);

    return {
      nextMode: "P65",
      throttleCmd,
      inFlatout,
      targetPitchRad,
      targetRollRad,
      targetYawRad: state.yawRad,
      tGoS: Math.max(0, state.aglM / Math.max(0.5, -state.velVerticalMs)),
      p64TgoS: null,
      slantRangeM: lpd.slantRangeM,
      lpdElevationDeg: lpd.lpdElevationDeg,
      lpdAzimuthDeg: lpd.lpdAzimuthDeg,
      lpdInReticle: false,
      redesignationTimeS: 0
    };
  }

  if (state.mode === "P66") {
    // RODCOMP closed-loop vertical throttle control holding targetVerticalVelFps
    const hdotDesMs = state.targetVerticalVelFps * M_PER_FT;
    const { tVert } = computeThrustUnitVector(state.pitchRad, state.rollRad, state.yawRad);
    const aFc = ((hdotDesMs - state.velVerticalMs) / ROD_TAU_S + gEff) / Math.max(0.25, tVert);
    const desiredThrottle = Math.max(0, (aFc * state.totalMassKg) / DPS_MAX_THRUST_N);
    const { throttleCmd, inFlatout } = applyThrottleHysteresis(desiredThrottle, state.inFlatout);

    return {
      nextMode: "P66",
      throttleCmd,
      inFlatout,
      targetPitchRad: state.pitchRad,
      targetRollRad: state.rollRad,
      targetYawRad: state.yawRad,
      tGoS:
        state.velVerticalMs < -0.2
          ? Math.max(0, state.aglM / -state.velVerticalMs)
          : 99,
      p64TgoS: null,
      slantRangeM: lpd.slantRangeM,
      lpdElevationDeg: lpd.lpdElevationDeg,
      lpdAzimuthDeg: lpd.lpdAzimuthDeg,
      lpdInReticle: false,
      redesignationTimeS: 0
    };
  }

  // P67: Manual TTCA throttle + manual ACA attitude
  const manualCmd = Math.max(
    DPS_MIN_THROTTLE,
    Math.min(DPS_FLATOUT_THROTTLE, state.manualThrottleCmd)
  );
  return {
    nextMode: "P67",
    throttleCmd: manualCmd,
    inFlatout: manualCmd > DPS_THROTTLEABLE_MAX,
    targetPitchRad: state.pitchRad,
    targetRollRad: state.rollRad,
    targetYawRad: state.yawRad,
    tGoS:
      state.velVerticalMs < -0.2
        ? Math.max(0, state.aglM / -state.velVerticalMs)
        : 99,
    p64TgoS: null,
    slantRangeM: lpd.slantRangeM,
    lpdElevationDeg: lpd.lpdElevationDeg,
    lpdAzimuthDeg: lpd.lpdAzimuthDeg,
    lpdInReticle: false,
    redesignationTimeS: 0
  };
}

export function velocityToFps(velMs: number): number {
  return velMs * FT_PER_M;
}
