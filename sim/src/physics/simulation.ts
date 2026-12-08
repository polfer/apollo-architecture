import { ExecutiveAlarmController } from "./alarms.ts";
import {
  ACA_CMD_RATE_RAD_S,
  ATT_HOLD_DEADBAND_RAD,
  BINGO_SECONDS,
  BOULDER_CLEARANCE_MARGIN_M,
  DEG_PER_RAD,
  DIFFICULTY_CONFIGS,
  DPS_EXHAUST_VEL_MS,
  DPS_MAX_THRUST_N,
  DPS_TAU_THROTTLE_S,
  DT_S,
  FOOTPAD_CONTACT_AGL_M,
  FT_PER_M,
  G_LUNAR_HOVER_MS2,
  LM_DRY_MASS_KG,
  LOW_LEVEL_SECONDS,
  LPD_AZIM_STEP_DEG,
  LPD_ELEV_STEP_DEG,
  MAX_ACA_TILT_RAD,
  MAX_CONTACT_DELAY_S,
  MAX_FRAME_DT_S,
  M_PER_FT,
  OPTIMAL_CUTOFF_MAX_S,
  OPTIMAL_CUTOFF_MIN_S,
  PROBE_LENGTH_M,
  RAD_PER_DEG,
  RCS_BURN_RATE_KG_S,
  ROD_MAX_FPS,
  ROD_MIN_FPS,
  TTCA_TRANSLATION_THRUST_N,
  WARP_RESET_AGL_M,
  createNeutralControlInput
} from "./constants.ts";
import { DskyController } from "./dsky.ts";
import {
  applyLpdRedesignation,
  computeEffectiveGravityMs2,
  computeGuidanceStep,
  computeLpdAngles,
  computeThrustUnitVector
} from "./guidance.ts";
import { computeDustDensity, createTerrainModel } from "./terrain.ts";
import type {
  ControlInput,
  DifficultyLevel,
  DskyKey,
  ExecutivePoolState,
  GuidanceMode,
  MissionOutcome,
  MissionScenario,
  SimSnapshot,
  TerrainModel,
  VoiceCalloutEvent
} from "./types.ts";
import { getScenarioById } from "../scenarios/catalog.ts";

export class Simulation {
  private scenario: MissionScenario;
  private difficulty: DifficultyLevel;
  private terrain: TerrainModel;
  private readonly dsky = new DskyController();
  private readonly alarms = new ExecutiveAlarmController();

  private mode: GuidanceMode = "P63";
  private outcome: MissionOutcome = "ACTIVE";
  private missionTimeS = 0;
  private timeWarp: 1 | 2 | 4 = 1;
  private accumulatorS = 0;

  // Kinematics
  private downrangeM = 0;
  private altitudeM = 0;
  private crossrangeM = 0;
  private velDownrangeMs = 0;
  private velVerticalMs = 0;
  private velCrossrangeMs = 0;

  private pitchRad = 0;
  private rollRad = 0;
  private yawRad = 0;
  private pitchRateRadS = 0;
  private rollRateRadS = 0;
  private yawRateRadS = 0;

  // Attitude hold setpoints (used in P66/P67)
  private holdPitchRad = 0;
  private holdRollRad = 0;
  private holdYawRad = 0;

  // Propulsion & Fuel
  private throttle = 0;
  private throttleCmd = 0;
  private manualThrottleCmd = 0.25;
  private inFlatout = false;
  private engineCutoff = false;
  private fuelMassKg = 0;
  private initialScenarioFuelKg = 1;
  private rcsFuelKg = 287;

  // Targeting & LPD
  private targetDownrangeM = 0;
  private targetCrossrangeM = 0;
  private targetVerticalVelFps = -3;
  private lastTGoS = 0;
  private lastSlantRangeM = 0;
  private lastLpdElevDeg = 0;
  private lastLpdAzimDeg = 0;
  private lastLpdInReticle = false;
  private lastRedesignationTimeS = 0;
  private p64TgoS: number | null = null;

  // Sensors & Contact
  private lrLocked = true;
  private lrUpdatesEnabled = true;
  private deltaAltBiasM = 0;
  private contactLight = false;
  private contactLightTimeS: number | null = null;
  private engineStopTimeS: number | null = null;
  private footpadContacted = false;
  private footpadContactTimeS = 0;
  private wasEngineRunningAtFootpad = false;
  private impactSinkMs = 0;
  private impactHorizMs = 0;
  private impactTiltDeg = 0;
  private impactThrottle = 0;

  // Controls & edge tracking
  private control: ControlInput = createNeutralControlInput();
  private prevAcaPitch = 0;
  private prevAcaRoll = 0;

  // Events, callouts & scoring
  private firedEventIds = new Set<string>();
  private firedCalloutMilestones = new Set<string>();
  private calloutQueue: VoiceCalloutEvent[] = [];
  private calloutSeq = 0;
  private commanderDropoutTriggered = false;
  private commanderDropoutTimerS = 0;
  private score: number | null = null;
  private debriefReason: string | null = null;

  constructor(
    scenarioId = "t1-hover-touchdown",
    difficulty: DifficultyLevel = "ASTRONAUT"
  ) {
    this.difficulty = difficulty;
    this.scenario = getScenarioById(scenarioId);
    this.terrain = createTerrainModel(this.scenario.terrainPreset);
    this.loadScenario(scenarioId, difficulty);
  }

  loadScenario(scenarioId: string, difficulty: DifficultyLevel = this.difficulty): void {
    this.difficulty = difficulty;
    this.scenario = getScenarioById(scenarioId);
    this.terrain = createTerrainModel(this.scenario.terrainPreset);
    this.reset();
  }

  reset(): void {
    const init = this.scenario.initialState;
    const diffCfg = DIFFICULTY_CONFIGS[this.difficulty];

    this.mode = this.scenario.initialMode;
    this.outcome = "ACTIVE";
    this.missionTimeS = 0;
    this.timeWarp = 1;
    this.accumulatorS = 0;

    this.downrangeM = init.downrangeM;
    this.altitudeM = init.altitudeM;
    this.crossrangeM = init.crossrangeM;
    this.velDownrangeMs = init.velDownrangeMs;
    this.velVerticalMs = init.velVerticalMs;
    this.velCrossrangeMs = init.velCrossrangeMs;

    this.pitchRad = init.pitchRad;
    this.rollRad = init.rollRad;
    this.yawRad = init.yawRad;
    this.pitchRateRadS = 0;
    this.rollRateRadS = 0;
    this.yawRateRadS = 0;

    this.holdPitchRad = init.pitchRad;
    this.holdRollRad = init.rollRad;
    this.holdYawRad = init.yawRad;

    if (init.nominalBrakingBurnKg !== undefined && init.fuelMassKg > init.nominalBrakingBurnKg) {
      const reserveKg = init.fuelMassKg - init.nominalBrakingBurnKg;
      this.fuelMassKg = Math.max(
        10,
        Math.round(init.nominalBrakingBurnKg + reserveKg * diffCfg.fuelScale)
      );
    } else {
      this.fuelMassKg = Math.max(10, Math.round(init.fuelMassKg * diffCfg.fuelScale));
    }
    this.initialScenarioFuelKg = this.fuelMassKg;
    this.rcsFuelKg = init.rcsFuelKg;

    this.throttle = init.throttle;
    this.throttleCmd = init.throttle;
    this.manualThrottleCmd = init.throttle;
    this.inFlatout = init.throttle > 0.65;
    this.engineCutoff = false;

    this.targetDownrangeM = init.targetDownrangeM;
    this.targetCrossrangeM = init.targetCrossrangeM;
    this.targetVerticalVelFps = init.targetVerticalVelFps;

    this.lrLocked = init.lrLocked;
    this.lrUpdatesEnabled = init.lrUpdatesEnabled;
    this.deltaAltBiasM = init.deltaAltBiasM;

    this.contactLight = false;
    this.contactLightTimeS = null;
    this.engineStopTimeS = null;
    this.footpadContacted = false;
    this.footpadContactTimeS = 0;
    this.wasEngineRunningAtFootpad = false;
    this.impactSinkMs = 0;
    this.impactHorizMs = 0;
    this.impactTiltDeg = 0;
    this.impactThrottle = 0;

    this.control = createNeutralControlInput();
    this.prevAcaPitch = 0;
    this.prevAcaRoll = 0;

    this.firedEventIds.clear();
    this.firedCalloutMilestones.clear();
    this.calloutQueue = [];
    this.calloutSeq = 0;
    this.commanderDropoutTriggered = false;
    this.commanderDropoutTimerS = 0;
    this.score = null;
    this.debriefReason = null;

    this.dsky.reset(this.mode);
    this.alarms.reset();
    if (this.scenario.id === "t4-apollo-11-tranquility" || this.scenario.id === "h1-apollo-11-tranquility") {
      this.alarms.setRrSlewActive(true);
    }

    const lpd = computeLpdAngles(
      this.downrangeM,
      this.altitudeM,
      this.crossrangeM,
      this.pitchRad,
      this.rollRad,
      this.yawRad,
      this.targetDownrangeM,
      this.targetCrossrangeM,
      this.terrain
    );
    this.lastSlantRangeM = lpd.slantRangeM;
    this.lastLpdElevDeg = lpd.lpdElevationDeg;
    this.lastLpdAzimDeg = lpd.lpdAzimuthDeg;
    this.lastLpdInReticle = lpd.lpdInReticle;
    this.lastTGoS = 90;
    this.lastRedesignationTimeS = 60;
    this.p64TgoS = null;

    this.dsky.step(0, this.buildDskyTelemetry());
  }

  getScenario(): MissionScenario {
    return this.scenario;
  }

  getTerrain(): TerrainModel {
    return this.terrain;
  }

  getExecutivePoolState(): ExecutivePoolState {
    return this.alarms.getState();
  }

  setTimeWarp(warp: 1 | 2 | 4): void {
    const aglM = this.getAglM();
    if (warp > 1 && aglM < WARP_RESET_AGL_M) {
      this.timeWarp = 1;
      return;
    }
    this.timeWarp = warp;
  }

  private resetTimeWarp(): void {
    this.timeWarp = 1;
  }

  setControlInput(partial: Partial<ControlInput>): void {
    const prevManual = this.control.manualThrottle;
    this.control = { ...this.control, ...partial };

    const hasStickInput =
      Math.abs(this.control.acaPitch) > 0.05 ||
      Math.abs(this.control.acaRoll) > 0.05 ||
      Math.abs(this.control.acaYaw) > 0.05 ||
      Math.abs(this.control.ttcaSurge) > 0.05 ||
      Math.abs(this.control.ttcaStrafe) > 0.05 ||
      this.control.attHoldRequested ||
      this.control.engineStopRequested ||
      (this.control.manualThrottle !== null && this.control.manualThrottle !== prevManual);

    if (hasStickInput) {
      this.resetTimeWarp();
    }

    if (this.control.engineStopRequested && !this.engineCutoff) {
      this.triggerEngineStop();
    }

    if (this.control.attHoldRequested && (this.mode === "P64" || this.mode === "P65")) {
      this.requestAttHold();
    }

    if (
      this.control.manualThrottle !== null &&
      this.mode !== "P67" &&
      this.mode !== "P68" &&
      this.mode !== "P00" &&
      this.outcome === "ACTIVE"
    ) {
      this.enterManualThrottleP67(this.control.manualThrottle);
    }

    // Discrete ACA stick click -> P64 LPD redesignation (PITFALL / REDESIG)
    if (this.mode === "P64" && this.outcome === "ACTIVE") {
      const pitchEdge = Math.abs(this.control.acaPitch) > 0.3 && Math.abs(this.prevAcaPitch) <= 0.3;
      const rollEdge = Math.abs(this.control.acaRoll) > 0.3 && Math.abs(this.prevAcaRoll) <= 0.3;
      if (pitchEdge || rollEdge) {
        const deltaElev = pitchEdge
          ? this.control.acaPitch < 0
            ? LPD_ELEV_STEP_DEG
            : -LPD_ELEV_STEP_DEG
          : 0;
        const deltaAzim = rollEdge
          ? this.control.acaRoll > 0
            ? LPD_AZIM_STEP_DEG
            : -LPD_AZIM_STEP_DEG
          : 0;
        this.redesignateLpd(deltaElev, deltaAzim);
      }
    }

    this.prevAcaPitch = this.control.acaPitch;
    this.prevAcaRoll = this.control.acaRoll;
  }

  redesignateLpd(deltaElevDeg: number, deltaAzimDeg: number): void {
    if (this.mode !== "P64" || this.outcome !== "ACTIVE") {
      return;
    }
    this.resetTimeWarp();
    const updated = applyLpdRedesignation(
      this.downrangeM,
      this.altitudeM,
      this.crossrangeM,
      this.pitchRad,
      this.rollRad,
      this.yawRad,
      this.targetDownrangeM,
      this.targetCrossrangeM,
      deltaElevDeg,
      deltaAzimDeg,
      this.terrain
    );
    this.targetDownrangeM = updated.targetDownrangeM;
    this.targetCrossrangeM = updated.targetCrossrangeM;

    const lpd = computeLpdAngles(
      this.downrangeM,
      this.altitudeM,
      this.crossrangeM,
      this.pitchRad,
      this.rollRad,
      this.yawRad,
      this.targetDownrangeM,
      this.targetCrossrangeM,
      this.terrain
    );
    this.lastLpdElevDeg = lpd.lpdElevationDeg;
    this.lastLpdAzimDeg = lpd.lpdAzimuthDeg;
    this.lastLpdInReticle = lpd.lpdInReticle;
    this.lastSlantRangeM = lpd.slantRangeM;
  }

  clickRod(deltaFps: 1 | -1): void {
    if (this.outcome !== "ACTIVE") {
      return;
    }
    this.resetTimeWarp();
    if (this.mode === "P64" || this.mode === "P65" || this.mode === "P67") {
      // GUILDENSTERN (R13) transition to P66 — clear any manual TTCA latch
      this.control.manualThrottle = null;
      this.switchMode("P66");
      const currentFps = Math.round(this.velVerticalMs * FT_PER_M);
      this.targetVerticalVelFps = Math.max(
        ROD_MIN_FPS,
        Math.min(ROD_MAX_FPS, currentFps + deltaFps)
      );
      return;
    }
    if (this.mode === "P66") {
      this.targetVerticalVelFps = Math.max(
        ROD_MIN_FPS,
        Math.min(ROD_MAX_FPS, this.targetVerticalVelFps + deltaFps)
      );
    }
  }

  requestAttHold(): void {
    if (this.outcome !== "ACTIVE") {
      return;
    }
    this.resetTimeWarp();
    if (this.mode === "P64" || this.mode === "P65") {
      this.control.manualThrottle = null;
      this.switchMode("P66");
      const currentFps = Math.round(this.velVerticalMs * FT_PER_M);
      this.targetVerticalVelFps = Math.max(ROD_MIN_FPS, Math.min(ROD_MAX_FPS, currentFps));
    }
  }

  enterManualThrottleP67(initialThrottle?: number): void {
    if (this.outcome !== "ACTIVE") {
      return;
    }
    this.resetTimeWarp();
    // Bumpless handover
    this.manualThrottleCmd =
      initialThrottle !== undefined
        ? Math.max(0, Math.min(1, initialThrottle))
        : this.throttle;
    this.control.manualThrottle = this.manualThrottleCmd;
    this.switchMode("P67");
  }

  returnToAutoThrottleP66(): void {
    if (this.outcome !== "ACTIVE" || this.mode !== "P67") {
      return;
    }
    this.resetTimeWarp();
    this.control.manualThrottle = null;
    this.switchMode("P66");
    const currentFps = Math.round(this.velVerticalMs * FT_PER_M);
    this.targetVerticalVelFps = Math.max(ROD_MIN_FPS, Math.min(ROD_MAX_FPS, currentFps));
  }

  triggerEngineStop(): void {
    this.resetTimeWarp();
    if (!this.engineCutoff) {
      this.engineStopTimeS = this.missionTimeS;
    }
    this.engineCutoff = true;
    this.throttle = 0;
    this.throttleCmd = 0;

    if (this.footpadContacted && this.outcome === "ACTIVE") {
      this.evaluateTouchdown();
    }
  }

  pressDskyKey(key: DskyKey): void {
    const effect = this.dsky.pressKey(key, this.mode);
    if (effect.switchMode) {
      if (effect.switchMode === "P67") {
        this.enterManualThrottleP67(this.throttle);
      } else if (effect.switchMode === "P66") {
        this.control.manualThrottle = null;
        this.switchMode("P66");
        const currentFps = Math.round(this.velVerticalMs * FT_PER_M);
        this.targetVerticalVelFps = Math.max(ROD_MIN_FPS, Math.min(ROD_MAX_FPS, currentFps));
      } else {
        this.switchMode(effect.switchMode);
      }
    }
    if (effect.enableLrUpdates) {
      this.lrUpdatesEnabled = true;
      this.dsky.notifyUplink(0.4);
      this.emitCallout("ALDRIN", "V57 entered — Landing Radar updates incorporated.", "NORMAL", "pdi-radar");
    }
    if (effect.clearAlarms) {
      this.alarms.clearFailReg();
    }
    this.dsky.step(0, this.buildDskyTelemetry());
  }

  triggerExecutiveAlarm(code: "01201" | "01202"): void {
    this.alarms.triggerExecutiveOverload(code);
    this.dsky.notifyAlarm();
    this.resetTimeWarp();
  }

  private switchMode(nextMode: GuidanceMode): void {
    if (this.mode === nextMode) {
      return;
    }
    const prevMode = this.mode;
    this.mode = nextMode;
    this.dsky.onModeChanged(nextMode);

    if (nextMode === "P64") {
      this.resetTimeWarp();
      this.emitCallout(
        "ALDRIN",
        "P64 approach phase — pitchover. Watch the LPD window.",
        "HIGH",
        "p64-lpd"
      );
    } else if (nextMode === "P65") {
      this.emitCallout(
        "ALDRIN",
        "Entering P65 automatic terminal descent.",
        "NORMAL",
        "p66-rod"
      );
    } else if (nextMode === "P66") {
      this.holdPitchRad = this.pitchRad;
      this.holdRollRad = this.rollRad;
      this.holdYawRad = this.yawRad;
      if (prevMode === "P64" || prevMode === "P63") {
        this.emitCallout(
          "ARMSTRONG",
          "Going to P66 manual attitude, Rate of Descent.",
          "HIGH",
          "p66-rod"
        );
      }
    } else if (nextMode === "P67") {
      this.holdPitchRad = this.pitchRad;
      this.holdRollRad = this.rollRad;
      this.holdYawRad = this.yawRad;
      this.emitCallout(
        "ALDRIN",
        "P67 manual throttle active on TTCA.",
        "HIGH",
        "p66-rod"
      );
    } else if (nextMode === "P68") {
      this.engineCutoff = true;
      this.throttle = 0;
      this.throttleCmd = 0;
    }
  }

  advanceFrame(frameDtS: number): void {
    const clampedFrame = Math.max(0, Math.min(MAX_FRAME_DT_S, frameDtS));
    this.accumulatorS += clampedFrame * this.timeWarp;
    let steps = 0;
    const maxSteps = 20;
    while (this.accumulatorS >= DT_S - 1e-9 && steps < maxSteps) {
      this.step(DT_S);
      this.accumulatorS -= DT_S;
      steps += 1;
    }
  }

  stepSeconds(durationS: number): void {
    const steps = Math.max(1, Math.round(durationS / DT_S));
    for (let i = 0; i < steps; i++) {
      this.step(DT_S);
    }
  }

  step(dt: number = DT_S): void {
    if (this.outcome !== "ACTIVE") {
      this.dsky.step(dt, this.buildDskyTelemetry());
      return;
    }

    this.missionTimeS += dt;
    const aglM = this.getAglM();

    if (this.timeWarp > 1 && aglM < WARP_RESET_AGL_M) {
      this.resetTimeWarp();
    }

    // Commander transient LR dropout in P64
    if (
      DIFFICULTY_CONFIGS[this.difficulty].transientLrDropout &&
      this.mode === "P64" &&
      !this.commanderDropoutTriggered &&
      aglM < 1200
    ) {
      this.commanderDropoutTriggered = true;
      this.commanderDropoutTimerS = 2.5;
      this.lrLocked = false;
      this.emitCallout(
        "ALDRIN",
        "Transient Landing Radar dropout — ALT/VEL lights!",
        "HIGH",
        "pdi-radar"
      );
    }
    if (this.commanderDropoutTimerS > 0) {
      this.commanderDropoutTimerS -= dt;
      if (this.commanderDropoutTimerS <= 0) {
        this.lrLocked = true;
      }
    }

    // Scripted scenario events
    this.processScriptedEvents(aglM);

    // Executive pool nominal heartbeat
    const nominalVac = this.mode === "P64" ? 3 : 2;
    const nominalCore = this.mode === "P63" || this.mode === "P64" ? 4 : 3;
    this.alarms.step(dt, nominalVac, nominalCore);

    // LR delta-H convergence when V57E enabled
    if (this.lrLocked && this.lrUpdatesEnabled && Math.abs(this.deltaAltBiasM) > 0.1) {
      this.deltaAltBiasM *= Math.exp(-dt * 1.4);
    }

    // Guidance calculation
    const totalMassKg = LM_DRY_MASS_KG + this.fuelMassKg;
    const guidance = computeGuidanceStep(
      {
        mode: this.mode,
        downrangeM: this.downrangeM,
        altitudeM: this.altitudeM,
        aglM,
        crossrangeM: this.crossrangeM,
        velDownrangeMs: this.velDownrangeMs,
        velVerticalMs: this.velVerticalMs,
        velCrossrangeMs: this.velCrossrangeMs,
        pitchRad: this.pitchRad,
        rollRad: this.rollRad,
        yawRad: this.yawRad,
        totalMassKg,
        throttle: this.throttle,
        targetDownrangeM: this.targetDownrangeM,
        targetCrossrangeM: this.targetCrossrangeM,
        targetVerticalVelFps: this.targetVerticalVelFps,
        manualThrottleCmd:
          this.control.manualThrottle !== null
            ? this.control.manualThrottle
            : this.manualThrottleCmd,
        inFlatout: this.inFlatout,
        p64TgoS: this.p64TgoS
      },
      this.terrain,
      dt
    );

    this.p64TgoS = guidance.p64TgoS;

    if (guidance.nextMode !== this.mode) {
      this.switchMode(guidance.nextMode);
    }

    this.inFlatout = guidance.inFlatout;
    this.lastTGoS = guidance.tGoS;
    this.lastSlantRangeM = guidance.slantRangeM;
    this.lastLpdElevDeg = guidance.lpdElevationDeg;
    this.lastLpdAzimDeg = guidance.lpdAzimuthDeg;
    this.lastLpdInReticle = guidance.lpdInReticle;
    this.lastRedesignationTimeS = guidance.redesignationTimeS;

    // Attitude & RCS dynamics
    this.updateAttitude(dt, guidance.targetPitchRad, guidance.targetRollRad, guidance.targetYawRad);

    // Engine & Fuel dynamics
    if (this.engineCutoff || this.fuelMassKg <= 0) {
      this.throttleCmd = 0;
      this.throttle = 0;
    } else {
      this.throttleCmd = guidance.throttleCmd;
      const alpha = Math.min(1, dt / DPS_TAU_THROTTLE_S);
      this.throttle += (this.throttleCmd - this.throttle) * alpha;
    }

    const thrustN = this.engineCutoff || this.fuelMassKg <= 0 ? 0 : this.throttle * DPS_MAX_THRUST_N;
    if (thrustN > 0 && this.fuelMassKg > 0) {
      const mdot = thrustN / DPS_EXHAUST_VEL_MS;
      this.fuelMassKg = Math.max(0, this.fuelMassKg - mdot * dt);
    }

    // Forces & semi-implicit Euler integration
    const { tDr, tVert, tCr } = computeThrustUnitVector(this.pitchRad, this.rollRad, this.yawRad);
    const gEff = computeEffectiveGravityMs2(
      this.altitudeM,
      this.velDownrangeMs,
      this.velCrossrangeMs
    );

    let rcsAccelDr = 0;
    let rcsAccelCr = 0;
    if (
      (this.mode === "P66" || this.mode === "P67") &&
      this.rcsFuelKg > 0 &&
      (Math.abs(this.control.ttcaSurge) > 0.05 || Math.abs(this.control.ttcaStrafe) > 0.05)
    ) {
      const surge = Math.max(-1, Math.min(1, this.control.ttcaSurge));
      const strafe = Math.max(-1, Math.min(1, this.control.ttcaStrafe));
      const cosY = Math.cos(this.yawRad);
      const sinY = Math.sin(this.yawRad);
      const fSurge = (surge * TTCA_TRANSLATION_THRUST_N) / totalMassKg;
      const fStrafe = (strafe * TTCA_TRANSLATION_THRUST_N) / totalMassKg;
      rcsAccelDr = fSurge * cosY - fStrafe * sinY;
      rcsAccelCr = fSurge * sinY + fStrafe * cosY;

      const activeAxes =
        (Math.abs(surge) > 0.05 ? 1 : 0) + (Math.abs(strafe) > 0.05 ? 1 : 0);
      this.rcsFuelKg = Math.max(0, this.rcsFuelKg - activeAxes * RCS_BURN_RATE_KG_S * dt);
    }

    const aDr = (thrustN * tDr) / totalMassKg + rcsAccelDr;
    const aCr = (thrustN * tCr) / totalMassKg + rcsAccelCr;
    const aVert = (thrustN * tVert) / totalMassKg - gEff;

    if (!this.footpadContacted) {
      this.velDownrangeMs += aDr * dt;
      this.velCrossrangeMs += aCr * dt;
      this.velVerticalMs += aVert * dt;

      this.downrangeM += this.velDownrangeMs * dt;
      this.crossrangeM += this.velCrossrangeMs * dt;
      this.altitudeM += this.velVerticalMs * dt;
    }

    const postAglM = this.getAglM();

    // Check fuel exhaustion while high above surface
    if (this.fuelMassKg <= 0 && postAglM > 15 && !this.footpadContacted) {
      this.outcome = "FUEL_EXHAUSTED";
      this.score = 0;
      this.debriefReason = "DPS propellant exhausted at altitude prior to touchdown.";
      this.emitCallout("HOUSTON", "Propellant exhausted — abort! Tanks dry.", "HIGH", "apollo11-descent");
      this.dsky.step(dt, this.buildDskyTelemetry());
      return;
    }

    // Contact Light check (1.70 m probe)
    if (!this.contactLight && postAglM <= PROBE_LENGTH_M) {
      this.contactLight = true;
      this.contactLightTimeS = this.missionTimeS;
      this.emitCallout("ALDRIN", "Contact light!", "HIGH", "touchdown-p68");
    }

    // Footpad touchdown check
    if (!this.footpadContacted && postAglM <= FOOTPAD_CONTACT_AGL_M) {
      this.footpadContacted = true;
      this.footpadContactTimeS = this.missionTimeS;
      this.wasEngineRunningAtFootpad = !this.engineCutoff && this.fuelMassKg > 0;
      this.impactSinkMs = Math.max(0, -this.velVerticalMs);
      this.impactHorizMs = Math.hypot(this.velDownrangeMs, this.velCrossrangeMs);
      this.impactTiltDeg = Math.hypot(this.pitchRad, this.rollRad) * DEG_PER_RAD;
      this.impactThrottle = this.throttle;

      // Snap footpads cleanly onto surface
      const groundH = this.terrain.getHeightM(this.downrangeM, this.crossrangeM);
      this.altitudeM = groundH;
      this.velVerticalMs = 0;
      this.velDownrangeMs = 0;
      this.velCrossrangeMs = 0;

      if (
        this.engineCutoff ||
        this.fuelMassKg <= 0 ||
        (this.wasEngineRunningAtFootpad && this.impactThrottle > 0.50)
      ) {
        this.evaluateTouchdown();
      }
    } else if (this.footpadContacted && this.outcome === "ACTIVE") {
      const groundH = this.terrain.getHeightM(this.downrangeM, this.crossrangeM);
      this.altitudeM = groundH;
      if (this.engineCutoff || this.fuelMassKg <= 0) {
        this.evaluateTouchdown();
      } else if (this.missionTimeS - this.footpadContactTimeS > MAX_CONTACT_DELAY_S) {
        this.outcome = "TIPPED_OVER";
        this.score = 0;
        this.debriefReason =
          "DPS remained active >2.5 s after footpad contact, damaging engine skirt and tipping LM.";
        this.emitCallout("HOUSTON", "Engine left running after touchdown — tip-over!", "HIGH", "touchdown-p68");
      }
    }

    // Altitude, LPD & Fuel Callout Milestones
    this.emitDynamicCallouts(postAglM);

    // Update DSKY displays
    this.dsky.step(dt, this.buildDskyTelemetry());
  }

  private updateAttitude(
    dt: number,
    autoPitchRad: number,
    autoRollRad: number,
    autoYawRad: number
  ): void {
    const diffCfg = DIFFICULTY_CONFIGS[this.difficulty];

    if (this.mode === "P63" || this.mode === "P64" || this.mode === "P65") {
      const tauAtt = 0.45;
      const k = Math.min(1, dt / tauAtt);
      const nextPitch = this.pitchRad + (autoPitchRad - this.pitchRad) * k;
      const nextRoll = this.rollRad + (autoRollRad - this.rollRad) * k;
      const nextYaw = this.yawRad + (autoYawRad - this.yawRad) * k;
      this.pitchRateRadS = (nextPitch - this.pitchRad) / dt;
      this.rollRateRadS = (nextRoll - this.rollRad) / dt;
      this.yawRateRadS = (nextYaw - this.yawRad) / dt;
      this.pitchRad = nextPitch;
      this.rollRad = nextRoll;
      this.yawRad = nextYaw;
      this.holdPitchRad = this.pitchRad;
      this.holdRollRad = this.rollRad;
      this.holdYawRad = this.yawRad;
      return;
    }

    if (this.mode === "P66" || this.mode === "P67") {
      if (this.rcsFuelKg <= 0) {
        return;
      }
      const pCmd = Math.max(-1, Math.min(1, this.control.acaPitch));
      const rCmd = Math.max(-1, Math.min(1, this.control.acaRoll));
      const yCmd = Math.max(-1, Math.min(1, this.control.acaYaw));
      let rcsAxesActive = 0;

      if (this.control.levelAssistRequested && diffCfg.allowLevelAssist) {
        this.holdPitchRad = 0;
        this.holdRollRad = 0;
      }

      if (Math.abs(pCmd) > 0.05) {
        this.pitchRateRadS = pCmd * ACA_CMD_RATE_RAD_S;
        this.pitchRad = Math.max(
          -MAX_ACA_TILT_RAD,
          Math.min(MAX_ACA_TILT_RAD, this.pitchRad + this.pitchRateRadS * dt)
        );
        this.holdPitchRad = this.pitchRad;
        rcsAxesActive += 1;
      } else {
        const err = this.holdPitchRad - this.pitchRad;
        if (Math.abs(err) > ATT_HOLD_DEADBAND_RAD || Math.abs(this.pitchRateRadS) > 0.005) {
          this.pitchRateRadS = err * 6.0;
          this.pitchRad += this.pitchRateRadS * dt;
          if (Math.abs(err) > ATT_HOLD_DEADBAND_RAD * 2) {
            rcsAxesActive += 0.35;
          }
        } else {
          this.pitchRateRadS = 0;
        }
      }

      if (Math.abs(rCmd) > 0.05) {
        this.rollRateRadS = rCmd * ACA_CMD_RATE_RAD_S;
        this.rollRad = Math.max(
          -MAX_ACA_TILT_RAD,
          Math.min(MAX_ACA_TILT_RAD, this.rollRad + this.rollRateRadS * dt)
        );
        this.holdRollRad = this.rollRad;
        rcsAxesActive += 1;
      } else {
        const err = this.holdRollRad - this.rollRad;
        if (Math.abs(err) > ATT_HOLD_DEADBAND_RAD || Math.abs(this.rollRateRadS) > 0.005) {
          this.rollRateRadS = err * 6.0;
          this.rollRad += this.rollRateRadS * dt;
          if (Math.abs(err) > ATT_HOLD_DEADBAND_RAD * 2) {
            rcsAxesActive += 0.35;
          }
        } else {
          this.rollRateRadS = 0;
        }
      }

      if (Math.abs(yCmd) > 0.05) {
        this.yawRateRadS = yCmd * ACA_CMD_RATE_RAD_S;
        this.yawRad += this.yawRateRadS * dt;
        this.holdYawRad = this.yawRad;
        rcsAxesActive += 1;
      } else {
        const err = this.holdYawRad - this.yawRad;
        if (Math.abs(err) > ATT_HOLD_DEADBAND_RAD || Math.abs(this.yawRateRadS) > 0.005) {
          this.yawRateRadS = err * 6.0;
          this.yawRad += this.yawRateRadS * dt;
        } else {
          this.yawRateRadS = 0;
        }
      }

      if (rcsAxesActive > 0) {
        this.rcsFuelKg = Math.max(0, this.rcsFuelKg - rcsAxesActive * RCS_BURN_RATE_KG_S * dt);
      }
      return;
    }

    this.pitchRateRadS = 0;
    this.rollRateRadS = 0;
    this.yawRateRadS = 0;
  }

  private processScriptedEvents(aglM: number): void {
    for (const evt of this.scenario.scriptedEvents) {
      if (this.firedEventIds.has(evt.id)) continue;
      const triggered =
        evt.triggerType === "AGL_BELOW_M"
          ? aglM <= evt.triggerValue
          : this.missionTimeS >= evt.triggerValue;
      if (!triggered) continue;

      this.firedEventIds.add(evt.id);

      if (evt.kind === "LR_LOCK") {
        this.lrLocked = true;
      } else if (evt.kind === "ALARM_1202") {
        this.triggerExecutiveAlarm("01202");
      } else if (evt.kind === "ALARM_1201") {
        this.triggerExecutiveAlarm("01201");
      } else if (evt.kind === "AUTO_THROTTLE_FAULT") {
        this.enterManualThrottleP67(this.throttle);
      }

      if (evt.text) {
        this.emitCallout(
          evt.speaker ?? "ALDRIN",
          evt.text,
          evt.kind === "ALARM_1201" || evt.kind === "ALARM_1202" || evt.kind === "AUTO_THROTTLE_FAULT"
            ? "HIGH"
            : "NORMAL",
          evt.bookTopicId
        );
      }
    }
  }

  private emitDynamicCallouts(aglM: number): void {
    if (this.outcome !== "ACTIVE") return;

    const hoverSec = this.getHoverSecondsRemaining();
    if (hoverSec <= LOW_LEVEL_SECONDS && !this.firedCalloutMilestones.has("low-level")) {
      this.firedCalloutMilestones.add("low-level");
      this.emitCallout("HOUSTON", "Low level propellant.", "NORMAL", "apollo11-descent");
    }
    if (hoverSec <= BINGO_SECONDS && !this.firedCalloutMilestones.has("bingo-30")) {
      this.firedCalloutMilestones.add("bingo-30");
      this.emitCallout("HOUSTON", "30 seconds!", "HIGH", "apollo11-descent");
    }

    if (this.mode === "P64") {
      const lpdRounded = Math.round(this.lastLpdElevDeg);
      for (const mark of [47, 45, 42, 35, 30]) {
        const key = `lpd-${mark}`;
        if (!this.firedCalloutMilestones.has(key) && Math.abs(lpdRounded - mark) <= 0.5) {
          this.firedCalloutMilestones.add(key);
          this.emitCallout("ALDRIN", `LPD ${lpdRounded} degrees.`, "NORMAL", "p64-lpd");
        }
      }
    }

    const aglFt = aglM * FT_PER_M;
    const hdotFps = Math.round(this.velVerticalMs * FT_PER_M);
    const fwdFps = Math.round(this.velDownrangeMs * FT_PER_M);

    const altMilestones: Array<{ key: string; maxFt: number; text: string; topic?: string }> = [
      { key: "alt-500", maxFt: 500, text: `500 feet, down at ${Math.abs(hdotFps)}.`, topic: "p66-rod" },
      { key: "alt-300", maxFt: 300, text: `300 feet, down at ${Math.abs(hdotFps)}, ${fwdFps} forward.` },
      { key: "alt-100", maxFt: 100, text: `100 feet, ${Math.abs(hdotFps)} down.` },
      { key: "alt-75", maxFt: 75, text: "75 feet, things look good." },
      { key: "alt-40", maxFt: 40, text: "40 feet, picking up some dust.", topic: "touchdown-p68" },
      { key: "alt-20", maxFt: 20, text: "20 feet, kicking up some dust." }
    ];

    for (const m of altMilestones) {
      if (!this.firedCalloutMilestones.has(m.key) && aglFt <= m.maxFt && aglFt > m.maxFt - 45) {
        this.firedCalloutMilestones.add(m.key);
        this.emitCallout("ALDRIN", m.text, "NORMAL", m.topic);
      }
    }
  }

  private evaluateTouchdown(): void {
    const diffCfg = DIFFICULTY_CONFIGS[this.difficulty];
    const slopeDeg = this.terrain.getSlopeDeg(this.downrangeM, this.crossrangeM);
    const nearestBoulder = this.terrain.getNearestBoulder(this.downrangeM, this.crossrangeM);
    const boulderClear = nearestBoulder.distM > nearestBoulder.radiusM + BOULDER_CLEARANCE_MARGIN_M;
    const cutoffEndS = this.engineStopTimeS ?? this.missionTimeS;
    const cutoffDelayS =
      this.contactLightTimeS !== null
        ? Math.max(0, cutoffEndS - this.contactLightTimeS)
        : 0;

    if (!boulderClear) {
      this.outcome = "CRASHED";
      this.score = 0;
      this.debriefReason = `Struck boulder hazard (${nearestBoulder.distM.toFixed(1)} m from boulder of radius ${nearestBoulder.radiusM.toFixed(1)} m).`;
      this.emitCallout("HOUSTON", "Boulder impact on touchdown!", "HIGH", "touchdown-p68");
      return;
    }

    if (this.impactSinkMs > diffCfg.maxSafeSinkMs) {
      this.outcome = this.fuelMassKg <= 0 ? "FUEL_EXHAUSTED" : "CRASHED";
      this.score = 0;
      this.debriefReason = `Hard landing: sink rate ${(this.impactSinkMs * FT_PER_M).toFixed(1)} ft/s exceeded ${(diffCfg.maxSafeSinkMs * FT_PER_M).toFixed(1)} ft/s gear limit.`;
      this.emitCallout("HOUSTON", "Hard impact — landing gear exceeded!", "HIGH", "touchdown-p68");
      return;
    }

    if (this.impactHorizMs > diffCfg.maxSafeHorizMs) {
      this.outcome = "TIPPED_OVER";
      this.score = 0;
      this.debriefReason = `Excessive horizontal drift (${(this.impactHorizMs * FT_PER_M).toFixed(1)} ft/s) caused LM tip-over.`;
      this.emitCallout("HOUSTON", "Excessive lateral drift on touchdown — tip-over!", "HIGH", "touchdown-p68");
      return;
    }

    if (this.impactTiltDeg > diffCfg.maxSafeTiltDeg || slopeDeg > diffCfg.maxSafeSlopeDeg) {
      this.outcome = "TIPPED_OVER";
      this.score = 0;
      this.debriefReason = `Tilt (${this.impactTiltDeg.toFixed(1)} deg) or terrain slope (${slopeDeg.toFixed(1)} deg) exceeded stability envelope.`;
      this.emitCallout("HOUSTON", "Slope or tilt limit exceeded — tip-over!", "HIGH", "touchdown-p68");
      return;
    }

    if (this.impactThrottle > 0.50 && this.wasEngineRunningAtFootpad) {
      this.outcome = "TIPPED_OVER";
      this.score = 0;
      this.debriefReason = "Touchdown with >50% DPS thrust active caused skirt overpressure tip-over.";
      this.emitCallout("HOUSTON", "High-thrust skirt overpressure on touchdown — tip-over!", "HIGH", "touchdown-p68");
      return;
    }

    // Safe Touchdown! Enter P68
    this.outcome = "LANDED_SAFE";
    this.switchMode("P68");

    // Score 0..100
    const sinkPenalty = (this.impactSinkMs / diffCfg.maxSafeSinkMs) * 20;
    const horizPenalty = (this.impactHorizMs / diffCfg.maxSafeHorizMs) * 18;
    const tiltPenalty = (this.impactTiltDeg / diffCfg.maxSafeTiltDeg) * 12;
    const cutoffBonus =
      cutoffDelayS >= OPTIMAL_CUTOFF_MIN_S &&
      cutoffDelayS <= OPTIMAL_CUTOFF_MAX_S &&
      this.impactSinkMs <= 1.52
        ? 10
        : 0;
    const hoverBonus = Math.min(10, this.getHoverSecondsRemaining() * 0.25);
    const rawScore = 80 - sinkPenalty - horizPenalty - tiltPenalty + cutoffBonus + hoverBonus;
    this.score = Math.round(Math.max(50, Math.min(100, rawScore)));
    this.debriefReason = `Safe touchdown! Sink ${(this.impactSinkMs * FT_PER_M).toFixed(1)} ft/s, horiz ${(this.impactHorizMs * FT_PER_M).toFixed(1)} ft/s, slope ${slopeDeg.toFixed(1)} deg, ${this.getHoverSecondsRemaining().toFixed(0)} s hover margin.`;

    this.emitCallout(
      "ARMSTRONG",
      "Houston, Tranquility Base here. The Eagle has landed.",
      "HIGH",
      "touchdown-p68"
    );
  }

  private emitCallout(
    speaker: "ALDRIN" | "HOUSTON" | "ARMSTRONG",
    text: string,
    priority: "LOW" | "NORMAL" | "HIGH",
    bookTopicId?: string
  ): void {
    this.calloutSeq += 1;
    this.calloutQueue.push({
      id: `callout-${this.calloutSeq}`,
      speaker,
      text,
      priority,
      timestampS: this.missionTimeS,
      bookTopicId
    });
  }

  drainCallouts(): VoiceCalloutEvent[] {
    if (this.calloutQueue.length === 0) {
      return [];
    }
    const drained = this.calloutQueue;
    this.calloutQueue = [];
    return drained;
  }

  private getAglM(): number {
    return this.altitudeM - this.terrain.getHeightM(this.downrangeM, this.crossrangeM);
  }

  private getHoverSecondsRemaining(): number {
    const totalMassKg = LM_DRY_MASS_KG + this.fuelMassKg;
    const hoverBurnRateKgS = (totalMassKg * G_LUNAR_HOVER_MS2) / DPS_EXHAUST_VEL_MS;
    return this.fuelMassKg / hoverBurnRateKgS;
  }

  private buildDskyTelemetry() {
    const aglM = this.getAglM();
    const velHorizMs = Math.hypot(this.velDownrangeMs, this.velCrossrangeMs);
    const pool = this.alarms.getState();
    return {
      mode: this.mode,
      slantRangeM: this.lastSlantRangeM,
      tGoS: this.lastTGoS,
      deltaHM: this.deltaAltBiasM,
      redesignationTimeS: this.lastRedesignationTimeS,
      lpdElevationDeg: this.lastLpdElevDeg,
      velVerticalMs: this.velVerticalMs,
      velHorizMs,
      aglM,
      lrLocked: this.lrLocked,
      lrUpdatesEnabled: this.lrUpdatesEnabled,
      failReg: pool.failReg,
      downrangeM: this.downrangeM,
      crossrangeM: this.crossrangeM,
      missionTimeS: this.missionTimeS,
      bailoutResetTimerS: pool.bailoutResetTimerS
    };
  }

  getSnapshot(): SimSnapshot {
    const aglM = this.getAglM();
    const hoverSecondsRemaining = this.getHoverSecondsRemaining();
    const pool = this.alarms.getState();
    const telemetry = this.buildDskyTelemetry();
    const nearestBoulder = this.terrain.getNearestBoulder(this.downrangeM, this.crossrangeM);

    return {
      missionId: this.scenario.id,
      difficulty: this.difficulty,
      mode: this.mode,
      outcome: this.outcome,
      missionTimeS: this.missionTimeS,
      timeWarp: this.timeWarp,
      downrangeM: this.downrangeM,
      altitudeM: this.altitudeM,
      aglM,
      crossrangeM: this.crossrangeM,
      velDownrangeMs: this.velDownrangeMs,
      velVerticalMs: this.velVerticalMs,
      velCrossrangeMs: this.velCrossrangeMs,
      pitchRad: this.pitchRad,
      rollRad: this.rollRad,
      yawRad: this.yawRad,
      pitchRateRadS: this.pitchRateRadS,
      rollRateRadS: this.rollRateRadS,
      yawRateRadS: this.yawRateRadS,
      throttle: this.throttle,
      engineCutoff: this.engineCutoff,
      fuelMassKg: this.fuelMassKg,
      fuelPercent: Math.max(0, Math.min(100, (this.fuelMassKg / this.initialScenarioFuelKg) * 100)),
      rcsFuelKg: this.rcsFuelKg,
      hoverSecondsRemaining,
      lowLevelWarning: hoverSecondsRemaining <= LOW_LEVEL_SECONDS,
      bingoWarning: hoverSecondsRemaining <= BINGO_SECONDS,
      targetDownrangeM: this.targetDownrangeM,
      targetCrossrangeM: this.targetCrossrangeM,
      lpdElevationDeg: this.lastLpdElevDeg,
      lpdAzimuthDeg: this.lastLpdAzimDeg,
      lpdInReticle: this.lastLpdInReticle,
      redesignationTimeS: this.lastRedesignationTimeS,
      targetVerticalVelFps: this.targetVerticalVelFps,
      dustDensity: computeDustDensity(aglM, this.throttle),
      contactLight: this.contactLight,
      lrLocked: this.lrLocked,
      lrUpdatesEnabled: this.lrUpdatesEnabled,
      activeAlarmOctal: pool.lastAlarmOctal,
      bailoutResetTimerS: pool.bailoutResetTimerS,
      dsky: this.dsky.getSnapshot(telemetry),
      terrainSlopeDeg: this.terrain.getSlopeDeg(this.downrangeM, this.crossrangeM),
      nearestBoulderDistM: nearestBoulder.distM,
      score: this.score,
      debriefReason: this.debriefReason
    };
  }
}
