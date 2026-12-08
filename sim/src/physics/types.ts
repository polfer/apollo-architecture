export type GuidanceMode = "P00" | "P63" | "P64" | "P65" | "P66" | "P67" | "P68";
export type DifficultyLevel = "ROOKIE" | "ASTRONAUT" | "COMMANDER";
export type TerrainPresetId = "tranquility-base" | "flat-mare" | "hadley-rille" | "fra-mauro";
export type MissionOutcome = "ACTIVE" | "LANDED_SAFE" | "CRASHED" | "TIPPED_OVER" | "FUEL_EXHAUSTED";

export interface ControlInput {
  acaPitch: number;       // -1 (nose down/fwd) .. +1 (nose up/back)
  acaRoll: number;        // -1 (left) .. +1 (right)
  acaYaw: number;         // -1 (left) .. +1 (right)
  ttcaSurge: number;      // -1 .. +1 (fore/aft RCS translation)
  ttcaStrafe: number;     // -1 .. +1 (left/right RCS translation)
  manualThrottle: number | null; // 0..1 when in P67, else null
  attHoldRequested: boolean;
  engineStopRequested: boolean;
  levelAssistRequested: boolean;
}

export interface DskyLamps {
  compActy: boolean;
  uplinkActy: boolean;
  noAtt: boolean;
  stby: boolean;
  keyRel: boolean;
  oprErr: boolean;
  temp: boolean;
  gimbalLock: boolean;
  prog: boolean;
  restart: boolean;
  tracker: boolean;
  alt: boolean;
  vel: boolean;
  vnFlash: boolean;
}

export interface DskySnapshot {
  program: string;
  verb: string;
  noun: string;
  r1: string;
  r2: string;
  r3: string;
  lamps: DskyLamps;
}

export interface SimSnapshot {
  missionId: string;
  difficulty: DifficultyLevel;
  mode: GuidanceMode;
  outcome: MissionOutcome;
  missionTimeS: number;
  timeWarp: 1 | 2 | 4;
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
  pitchRateRadS: number;
  rollRateRadS: number;
  yawRateRadS: number;
  throttle: number;
  engineCutoff: boolean;
  fuelMassKg: number;
  fuelPercent: number;
  rcsFuelKg: number;
  hoverSecondsRemaining: number;
  lowLevelWarning: boolean;
  bingoWarning: boolean;
  targetDownrangeM: number;
  targetCrossrangeM: number;
  lpdElevationDeg: number;
  lpdAzimuthDeg: number;
  lpdInReticle: boolean;
  redesignationTimeS: number;
  targetVerticalVelFps: number;
  dustDensity: number;
  contactLight: boolean;
  lrLocked: boolean;
  lrUpdatesEnabled: boolean;
  activeAlarmOctal: string | null;
  bailoutResetTimerS: number;
  dsky: DskySnapshot;
  terrainSlopeDeg: number;
  nearestBoulderDistM: number;
  score: number | null;
  debriefReason: string | null;
}

export interface TerrainCrater {
  xDr: number;
  zCr: number;
  radiusM: number;
  depthM: number;
  rimHeightM: number;
}

export interface TerrainBoulder {
  xDr: number;
  zCr: number;
  radiusM: number;
  heightM: number;
}

export interface TerrainModel {
  presetId: TerrainPresetId;
  getHeightM(downrangeM: number, crossrangeM: number): number;
  getSlopeDeg(downrangeM: number, crossrangeM: number): number;
  getNearestBoulder(downrangeM: number, crossrangeM: number): { distM: number; radiusM: number };
  getCraters(): readonly TerrainCrater[];
  getBoulders(): readonly TerrainBoulder[];
}

export interface VoiceCalloutEvent {
  id: string;
  speaker: "ALDRIN" | "HOUSTON" | "ARMSTRONG";
  text: string;
  priority: "LOW" | "NORMAL" | "HIGH";
  timestampS: number;
  bookTopicId?: string;
}

export interface BookTopic {
  id: string;
  title: string;
  bookPath: string;
  summary: string;
  references: readonly string[];
}

export interface LunarSceneAPI {
  init(container: HTMLElement, terrain: TerrainModel): void;
  setTerrain(terrain: TerrainModel): void;
  update(snapshot: SimSnapshot): void;
  isWebGLActive(): boolean;
  dispose(): void;
}

export type DskyKey =
  | "VERB"
  | "NOUN"
  | "0"
  | "1"
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "7"
  | "8"
  | "9"
  | "+"
  | "-"
  | "CLR"
  | "PRO"
  | "KEY REL"
  | "ENTR"
  | "RSET";

export type ScenarioCategory = "TRAINING" | "HISTORICAL" | "CHALLENGE";

export interface ScenarioInitialState {
  downrangeM: number;
  altitudeM: number;
  crossrangeM: number;
  velDownrangeMs: number;
  velVerticalMs: number;
  velCrossrangeMs: number;
  pitchRad: number;
  rollRad: number;
  yawRad: number;
  fuelMassKg: number;
  rcsFuelKg: number;
  targetDownrangeM: number;
  targetCrossrangeM: number;
  lrLocked: boolean;
  lrUpdatesEnabled: boolean;
  deltaAltBiasM: number;
  targetVerticalVelFps: number;
  throttle: number;
  nominalBrakingBurnKg?: number;
}

export type ScenarioEventKind =
  | "ALARM_1202"
  | "ALARM_1201"
  | "LR_LOCK"
  | "AUTO_THROTTLE_FAULT"
  | "CALLOUT";

export interface ScenarioScriptedEvent {
  id: string;
  triggerType: "AGL_BELOW_M" | "TIME_AFTER_START_S";
  triggerValue: number;
  kind: ScenarioEventKind;
  speaker?: "ALDRIN" | "HOUSTON" | "ARMSTRONG";
  text?: string;
  bookTopicId?: string;
}

export interface MissionScenario {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  category: ScenarioCategory;
  order: number;
  description: string;
  objectives: readonly string[];
  recommendedBookTopics: readonly string[];
  terrainPreset: TerrainPresetId;
  initialMode: GuidanceMode;
  initialState: ScenarioInitialState;
  scriptedEvents: readonly ScenarioScriptedEvent[];
  parTimeS: number;
}

export interface DifficultyConfig {
  level: DifficultyLevel;
  label: string;
  description: string;
  fuelScale: number;
  maxSafeSinkMs: number;
  maxSafeHorizMs: number;
  maxSafeTiltDeg: number;
  maxSafeSlopeDeg: number;
  allowLevelAssist: boolean;
  transientLrDropout: boolean;
}

export interface ExecutivePoolState {
  vacUsed: number;
  maxVacAreas: number;
  coreSetsUsed: number;
  maxCoreSets: number;
  rrSlewActive: boolean;
  rrSlewCycleStealFraction: number;
  failReg: [string, string, string];
  lastAlarmOctal: string | null;
  bailoutResetTimerS: number;
  alarmCount: number;
}
