// sim/src/audio/voiceAndAudio.ts
var VOICE_PROFILES = {
  ALDRIN: { pitch: 1, rate: 1.06 },
  HOUSTON: { pitch: 1.08, rate: 1.12 },
  ARMSTRONG: { pitch: 0.88, rate: 0.96 }
};
var QUINDAR_INTRO_HZ = 2524;
var QUINDAR_OUTRO_HZ = 2475;
var MAX_CAPTION_LOG = 80;
var MAX_PENDING_QUEUE = 12;
function getAudioContextConstructor() {
  if (typeof window === "undefined") {
    return null;
  }
  const win = window;
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}
var VoiceAndAudioController = class {
  muted = false;
  unlocked = false;
  disposed = false;
  // Non-blocking caption queue state
  activeCaption = null;
  pendingCaptions = [];
  captionLog = [];
  seenCalloutIds = /* @__PURE__ */ new Set();
  // Web Audio nodes (created lazily on unlock)
  audioCtx = null;
  masterGain = null;
  engineGain = null;
  engineFilter = null;
  engineNoiseSource = null;
  engineSubOsc = null;
  engineSubGain = null;
  rcsGain = null;
  rcsNoiseSource = null;
  // Edge tracking for procedural event cues
  prevAlarmKey = null;
  prevContactLight = false;
  prevBingoWarning = false;
  prevRcsFiring = false;
  rcsBurstCooldownS = 0;
  setMuted(muted) {
    this.muted = muted;
    if (this.masterGain && this.audioCtx) {
      try {
        this.masterGain.gain.setTargetAtTime(
          muted ? 0 : 0.65,
          this.audioCtx.currentTime,
          0.02
        );
      } catch {
      }
    }
    if (muted) {
      this.cancelSpeech();
    }
  }
  isMuted() {
    return this.muted;
  }
  unlock() {
    if (this.disposed) {
      return;
    }
    this.unlocked = true;
    const Ctor = getAudioContextConstructor();
    if (!Ctor) {
      return;
    }
    try {
      if (!this.audioCtx) {
        this.audioCtx = new Ctor();
        this.initAudioGraph(this.audioCtx);
      }
      if (this.audioCtx.state === "suspended") {
        void this.audioCtx.resume().catch(() => {
        });
      }
    } catch {
      this.audioCtx = null;
    }
  }
  initAudioGraph(ctx) {
    const master = ctx.createGain();
    master.gain.value = this.muted ? 0 : 0.65;
    master.connect(ctx.destination);
    this.masterGain = master;
    const sampleRate = ctx.sampleRate || 44100;
    const bufferLen = sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferLen, sampleRate);
    const channelData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferLen; i++) {
      channelData[i] = Math.random() * 2 - 1;
    }
    const engineNoise = ctx.createBufferSource();
    engineNoise.buffer = noiseBuffer;
    engineNoise.loop = true;
    const engineFilter = ctx.createBiquadFilter();
    engineFilter.type = "lowpass";
    engineFilter.frequency.value = 130;
    engineFilter.Q.value = 1.4;
    const engineGain = ctx.createGain();
    engineGain.gain.value = 0;
    engineNoise.connect(engineFilter);
    engineFilter.connect(engineGain);
    engineGain.connect(master);
    engineNoise.start();
    const subOsc = ctx.createOscillator();
    subOsc.type = "triangle";
    subOsc.frequency.value = 55;
    const subGain = ctx.createGain();
    subGain.gain.value = 0;
    subOsc.connect(subGain);
    subGain.connect(master);
    subOsc.start();
    this.engineNoiseSource = engineNoise;
    this.engineFilter = engineFilter;
    this.engineGain = engineGain;
    this.engineSubOsc = subOsc;
    this.engineSubGain = subGain;
    const rcsNoise = ctx.createBufferSource();
    rcsNoise.buffer = noiseBuffer;
    rcsNoise.loop = true;
    const rcsFilter = ctx.createBiquadFilter();
    rcsFilter.type = "bandpass";
    rcsFilter.frequency.value = 1450;
    rcsFilter.Q.value = 1.1;
    const rcsGain = ctx.createGain();
    rcsGain.gain.value = 0;
    rcsNoise.connect(rcsFilter);
    rcsFilter.connect(rcsGain);
    rcsGain.connect(master);
    rcsNoise.start();
    this.rcsNoiseSource = rcsNoise;
    this.rcsGain = rcsGain;
  }
  enqueueCallouts(events) {
    if (this.disposed || events.length === 0) {
      return;
    }
    for (const evt of events) {
      if (this.seenCalloutIds.has(evt.id)) {
        continue;
      }
      this.seenCalloutIds.add(evt.id);
      if (this.seenCalloutIds.size > 240) {
        const oldest = this.seenCalloutIds.values().next().value;
        if (oldest !== void 0) {
          this.seenCalloutIds.delete(oldest);
        }
      }
      const durationS = Math.max(3, Math.min(8.5, 1.8 + evt.text.length * 0.055));
      const entry = {
        id: evt.id,
        speaker: evt.speaker,
        text: evt.text,
        priority: evt.priority,
        timestampS: evt.timestampS,
        bookTopicId: evt.bookTopicId,
        durationS,
        remainingS: durationS
      };
      this.captionLog.push(entry);
      if (this.captionLog.length > MAX_CAPTION_LOG) {
        this.captionLog.shift();
      }
      if (evt.priority === "HIGH") {
        if (!this.activeCaption || this.activeCaption.priority !== "HIGH") {
          this.activateCaption(entry);
        } else {
          this.pendingCaptions.unshift(entry);
        }
      } else {
        if (!this.activeCaption) {
          this.activateCaption(entry);
        } else {
          this.pendingCaptions.push(entry);
        }
      }
      if (this.pendingCaptions.length > MAX_PENDING_QUEUE) {
        this.pendingCaptions.splice(0, this.pendingCaptions.length - MAX_PENDING_QUEUE);
      }
    }
  }
  activateCaption(entry) {
    this.activeCaption = entry;
    if (entry.speaker === "HOUSTON") {
      const outroDelayS = Math.max(0.7, Math.min(3.5, entry.text.length * 0.042));
      this.playQuindarPair(outroDelayS);
    }
    this.speakBestEffort(entry);
  }
  speakBestEffort(entry) {
    if (this.muted || this.disposed) {
      return;
    }
    if (typeof window === "undefined" || !("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
      return;
    }
    try {
      const synth = window.speechSynthesis;
      if (!synth) return;
      if (entry.priority === "HIGH") {
        synth.cancel();
      }
      const utterance = new SpeechSynthesisUtterance(entry.text);
      const profile = VOICE_PROFILES[entry.speaker];
      utterance.pitch = profile.pitch;
      utterance.rate = profile.rate;
      utterance.volume = 0.85;
      const voices = synth.getVoices();
      if (voices.length > 0) {
        const enVoice = voices.find((v) => v.lang.toLowerCase().startsWith("en"));
        if (enVoice) {
          utterance.voice = enVoice;
        }
      }
      synth.speak(utterance);
    } catch {
    }
  }
  cancelSpeech() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
    } catch {
    }
  }
  playQuindarPair(outroDelayS) {
    if (this.muted || !this.unlocked || !this.audioCtx || !this.masterGain) {
      return;
    }
    const ctx = this.audioCtx;
    const master = this.masterGain;
    try {
      const now = ctx.currentTime;
      this.scheduleTone(ctx, master, QUINDAR_INTRO_HZ, now, 0.17, 0.08, "sine");
      this.scheduleTone(ctx, master, QUINDAR_OUTRO_HZ, now + outroDelayS, 0.14, 0.07, "sine");
    } catch {
    }
  }
  playAlarmChime() {
    if (this.muted || !this.unlocked || !this.audioCtx || !this.masterGain) {
      return;
    }
    const ctx = this.audioCtx;
    const master = this.masterGain;
    try {
      const now = ctx.currentTime;
      this.scheduleTone(ctx, master, 880, now, 0.12, 0.11, "triangle");
      this.scheduleTone(ctx, master, 1174.66, now + 0.14, 0.12, 0.11, "triangle");
      this.scheduleTone(ctx, master, 880, now + 0.28, 0.14, 0.1, "triangle");
    } catch {
    }
  }
  playContactLightCue() {
    if (this.muted || !this.unlocked || !this.audioCtx || !this.masterGain) {
      return;
    }
    const ctx = this.audioCtx;
    const master = this.masterGain;
    try {
      const now = ctx.currentTime;
      this.scheduleTone(ctx, master, 220, now, 0.03, 0.16, "square");
      this.scheduleTone(ctx, master, 1318.5, now + 0.02, 0.16, 0.09, "sine");
    } catch {
    }
  }
  playBingoCue() {
    if (this.muted || !this.unlocked || !this.audioCtx || !this.masterGain) {
      return;
    }
    const ctx = this.audioCtx;
    const master = this.masterGain;
    try {
      const now = ctx.currentTime;
      this.scheduleTone(ctx, master, 660, now, 0.14, 0.08, "sine");
      this.scheduleTone(ctx, master, 660, now + 0.2, 0.14, 0.08, "sine");
    } catch {
    }
  }
  scheduleTone(ctx, dest, freqHz, startTime, durationS, peakGain, type) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqHz, startTime);
    gain.gain.setValueAtTime(1e-4, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.012);
    gain.gain.setValueAtTime(peakGain, Math.max(startTime + 0.015, startTime + durationS - 0.025));
    gain.gain.exponentialRampToValueAtTime(1e-4, startTime + durationS);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + durationS + 0.01);
  }
  update(snapshot, control, dtS) {
    if (this.disposed) {
      return;
    }
    const clampedDt = Math.max(0, Math.min(60, dtS));
    if (this.activeCaption) {
      this.activeCaption.remainingS -= clampedDt;
      if (this.activeCaption.remainingS <= 0) {
        const next = this.pendingCaptions.shift() ?? null;
        if (next) {
          this.activateCaption(next);
        } else {
          this.activeCaption = null;
        }
      }
    } else if (this.pendingCaptions.length > 0) {
      const next = this.pendingCaptions.shift() ?? null;
      if (next) {
        this.activateCaption(next);
      }
    }
    const alarmKey = snapshot.dsky.lamps.prog && snapshot.activeAlarmOctal ? `${snapshot.activeAlarmOctal}:${snapshot.bailoutResetTimerS > 0 ? "1" : "0"}` : null;
    if (snapshot.dsky.lamps.prog && snapshot.activeAlarmOctal && alarmKey !== this.prevAlarmKey && snapshot.bailoutResetTimerS > 0) {
      this.playAlarmChime();
    }
    this.prevAlarmKey = alarmKey;
    if (snapshot.contactLight && !this.prevContactLight) {
      this.playContactLightCue();
    }
    this.prevContactLight = snapshot.contactLight;
    if (snapshot.bingoWarning && !this.prevBingoWarning) {
      this.playBingoCue();
    }
    this.prevBingoWarning = snapshot.bingoWarning;
    if (this.rcsBurstCooldownS > 0) {
      this.rcsBurstCooldownS = Math.max(0, this.rcsBurstCooldownS - clampedDt);
    }
    this.updateContinuousAudio(snapshot, control);
  }
  updateContinuousAudio(snapshot, control) {
    if (!this.audioCtx || !this.engineGain || !this.engineFilter || !this.engineSubGain || !this.rcsGain) {
      return;
    }
    const ctx = this.audioCtx;
    const now = ctx.currentTime;
    const engineActive = !this.muted && this.unlocked && snapshot.outcome === "ACTIVE" && !snapshot.engineCutoff && snapshot.fuelMassKg > 0 && snapshot.throttle > 0.01;
    const throttleNorm = engineActive ? Math.max(0, Math.min(1, snapshot.throttle)) : 0;
    const targetEngineGain = engineActive ? 0.03 + throttleNorm * 0.16 : 0;
    const targetSubGain = engineActive ? 0.015 + throttleNorm * 0.065 : 0;
    const targetFilterHz = 95 + throttleNorm * 240;
    try {
      this.engineGain.gain.setTargetAtTime(targetEngineGain, now, 0.05);
      this.engineSubGain.gain.setTargetAtTime(targetSubGain, now, 0.05);
      this.engineFilter.frequency.setTargetAtTime(targetFilterHz, now, 0.06);
      const manualControlMode = snapshot.mode === "P66" || snapshot.mode === "P67";
      const stickActive = manualControlMode && (Math.abs(control.acaPitch) > 0.08 || Math.abs(control.acaRoll) > 0.08 || Math.abs(control.acaYaw) > 0.08 || Math.abs(control.ttcaSurge) > 0.08 || Math.abs(control.ttcaStrafe) > 0.08);
      const autoDapSlew = (snapshot.mode === "P63" || snapshot.mode === "P64" || snapshot.mode === "P65") && (Math.abs(snapshot.pitchRateRadS) > 0.04 || Math.abs(snapshot.rollRateRadS) > 0.04 || Math.abs(snapshot.yawRateRadS) > 0.04);
      const rcsActive = !this.muted && this.unlocked && snapshot.outcome === "ACTIVE" && snapshot.rcsFuelKg > 0 && (stickActive || autoDapSlew);
      if (rcsActive && !this.prevRcsFiring && this.rcsBurstCooldownS <= 0) {
        this.rcsBurstCooldownS = 0.08;
      }
      this.prevRcsFiring = rcsActive;
      const targetRcsGain = rcsActive ? stickActive ? 0.075 : 0.035 : 0;
      this.rcsGain.gain.setTargetAtTime(targetRcsGain, now, 0.015);
    } catch {
    }
  }
  getActiveCaption() {
    return this.activeCaption;
  }
  getCaptionLog() {
    return this.captionLog;
  }
  reset() {
    this.activeCaption = null;
    this.pendingCaptions = [];
    this.captionLog = [];
    this.seenCalloutIds.clear();
    this.prevAlarmKey = null;
    this.prevContactLight = false;
    this.prevBingoWarning = false;
    this.prevRcsFiring = false;
    this.rcsBurstCooldownS = 0;
    this.cancelSpeech();
    if (this.audioCtx && this.engineGain && this.engineSubGain && this.rcsGain) {
      try {
        const now = this.audioCtx.currentTime;
        this.engineGain.gain.setTargetAtTime(0, now, 0.02);
        this.engineSubGain.gain.setTargetAtTime(0, now, 0.02);
        this.rcsGain.gain.setTargetAtTime(0, now, 0.02);
      } catch {
      }
    }
  }
  dispose() {
    if (this.disposed) {
      return;
    }
    this.disposed = true;
    this.reset();
    try {
      this.engineNoiseSource?.stop();
      this.engineSubOsc?.stop();
      this.rcsNoiseSource?.stop();
    } catch {
    }
    if (this.audioCtx) {
      void this.audioCtx.close().catch(() => {
      });
    }
    this.audioCtx = null;
    this.masterGain = null;
    this.engineGain = null;
    this.engineFilter = null;
    this.engineNoiseSource = null;
    this.engineSubOsc = null;
    this.engineSubGain = null;
    this.rcsGain = null;
    this.rcsNoiseSource = null;
  }
};

// sim/src/physics/constants.ts
var DT_S = 0.02;
var MAX_FRAME_DT_S = 0.1;
var M_PER_FT = 0.3048;
var FT_PER_M = 1 / M_PER_FT;
var M_PER_NMI = 1852;
var NMI_PER_M = 1 / M_PER_NMI;
var DEG_PER_RAD = 180 / Math.PI;
var RAD_PER_DEG = Math.PI / 180;
var MU_MOON = 4902800066e3;
var R_MOON = 1737400;
var G_LUNAR_HOVER_MS2 = 1.622;
var LM_DRY_MASS_KG = 7200;
var DPS_MAX_THRUST_N = 45040;
var DPS_MIN_THROTTLE = 0.1;
var DPS_THROTTLEABLE_MAX = 0.6;
var DPS_LOWCRIT = 0.56;
var DPS_HIGHCRIT = 0.68;
var DPS_FLATOUT_THROTTLE = 1;
var DPS_TAU_THROTTLE_S = 0.18;
var DPS_EXHAUST_VEL_MS = 2991;
var LOW_LEVEL_SECONDS = 60;
var BINGO_SECONDS = 30;
var RCS_INITIAL_FUEL_KG = 287;
var RCS_BURN_RATE_KG_S = 0.15;
var TTCA_TRANSLATION_THRUST_N = 445;
var PROBE_LENGTH_M = 1.7;
var FOOTPAD_CONTACT_AGL_M = 0.05;
var BOULDER_CLEARANCE_MARGIN_M = 2.2;
var MAX_CONTACT_DELAY_S = 2.5;
var OPTIMAL_CUTOFF_MIN_S = 0.1;
var OPTIMAL_CUTOFF_MAX_S = 1.8;
var DUST_START_AGL_M = 24.4;
var DUST_HEAVY_AGL_M = 7.6;
var DUST_MIN_THROTTLE = 0.12;
var MAX_ACA_TILT_RAD = 45 * RAD_PER_DEG;
var ACA_CMD_RATE_RAD_S = 14 * RAD_PER_DEG;
var ATT_HOLD_DEADBAND_RAD = 0.5 * RAD_PER_DEG;
var ROD_MIN_FPS = -60;
var ROD_MAX_FPS = 15;
var ROD_TAU_S = 1.2;
var TGO_CLAMP_S = 6;
var P63_TO_P64_AGL_M = 2350;
var P64_HIGH_GATE_AGL_M = 2286;
var P64_HIGH_GATE_DR_OFFSET_M = -7500;
var P64_TO_P65_AGL_M = 45.7;
var P64_TO_P65_TGO_S = 12;
var LPD_RETICLE_MIN_DEG = 0;
var LPD_RETICLE_MAX_DEG = 46;
var LPD_REDESIG_DEPR_MIN_DEG = 12;
var LPD_REDESIG_DEPR_MAX_DEG = 45;
var LPD_ELEV_STEP_DEG = 0.5;
var LPD_AZIM_STEP_DEG = 2;
var LPD_AZIM_CLAMP_DEG = 35;
var WARP_RESET_AGL_M = 152.4;
var MAX_CORE_SETS = 7;
var MAX_VAC_AREAS = 5;
var RR_SLEW_CYCLE_STEAL_FRACTION = 0.15;
var BAILOUT_RESET_DURATION_S = 0.15;
var DIFFICULTY_CONFIGS = {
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
    fuelScale: 1,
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
function createNeutralControlInput() {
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

// sim/src/physics/alarms.ts
var ExecutiveAlarmController = class {
  vacUsed = 1;
  coreSetsUsed = 2;
  rrSlewActive = false;
  failReg = ["00000", "00000", "00000"];
  lastAlarmOctal = null;
  bailoutResetTimerS = 0;
  alarmCount = 0;
  reset() {
    this.vacUsed = 1;
    this.coreSetsUsed = 2;
    this.rrSlewActive = false;
    this.failReg = ["00000", "00000", "00000"];
    this.lastAlarmOctal = null;
    this.bailoutResetTimerS = 0;
    this.alarmCount = 0;
  }
  setRrSlewActive(active) {
    this.rrSlewActive = active;
  }
  setPoolUsage(vacUsed, coreSetsUsed) {
    this.vacUsed = Math.max(0, Math.floor(vacUsed));
    this.coreSetsUsed = Math.max(0, Math.floor(coreSetsUsed));
  }
  /**
   * Simulates EXECUTIVE.agc FINDVAC2 -> NOVAC2 allocation.
   * Checks VAC1USE..VAC5USE first (raises 01201 if vacUsed >= MAX_VAC_AREAS),
   * then checks the 7 Core Sets (raises 01202 if coreSetsUsed >= MAX_CORE_SETS).
   */
  requestFindVacJob() {
    if (this.vacUsed >= MAX_VAC_AREAS) {
      this.triggerBailout("01201");
      return {
        accepted: false,
        alarmOctal: "01201",
        reason: "NO VAC AREAS (FINDVAC pool exhausted: 5/5 VAC areas in use)"
      };
    }
    if (this.coreSetsUsed >= MAX_CORE_SETS) {
      this.triggerBailout("01202");
      return {
        accepted: false,
        alarmOctal: "01202",
        reason: "NO CORE SETS AVAILABLE (7/7 Core Sets in use)"
      };
    }
    this.vacUsed += 1;
    this.coreSetsUsed += 1;
    return { accepted: true, alarmOctal: null, reason: null };
  }
  /**
   * Simulates EXECUTIVE.agc NOVAC2 allocation (non-interpretive job, Core Set only).
   * Raises 01202 if coreSetsUsed >= MAX_CORE_SETS.
   */
  requestNoVacJob() {
    if (this.coreSetsUsed >= MAX_CORE_SETS) {
      this.triggerBailout("01202");
      return {
        accepted: false,
        alarmOctal: "01202",
        reason: "NO CORE SETS AVAILABLE (NOVAC pool exhausted: 7/7 Core Sets in use)"
      };
    }
    this.coreSetsUsed += 1;
    return { accepted: true, alarmOctal: null, reason: null };
  }
  /**
   * Triggers a specific Executive overload (01201 or 01202) under realistic
   * pool saturation conditions and executes non-blocking BAILOUT recovery.
   */
  triggerExecutiveOverload(code) {
    if (code === "01201") {
      this.vacUsed = MAX_VAC_AREAS;
      return this.requestFindVacJob();
    }
    this.coreSetsUsed = MAX_CORE_SETS;
    return this.requestNoVacJob();
  }
  triggerBailout(octalCode) {
    this.failReg = [octalCode, this.failReg[0], this.failReg[1]];
    this.lastAlarmOctal = octalCode;
    this.alarmCount += 1;
    this.bailoutResetTimerS = BAILOUT_RESET_DURATION_S;
    this.vacUsed = 1;
    this.coreSetsUsed = 2;
  }
  clearFailReg() {
    this.failReg = ["00000", "00000", "00000"];
    this.lastAlarmOctal = null;
  }
  step(dt, nominalVacUsed, nominalCoreSetsUsed) {
    if (this.bailoutResetTimerS > 0) {
      this.bailoutResetTimerS = Math.max(0, this.bailoutResetTimerS - dt);
      return;
    }
    const rrPenalty = this.rrSlewActive ? 1 : 0;
    this.vacUsed = Math.min(MAX_VAC_AREAS - 1, Math.max(1, nominalVacUsed));
    this.coreSetsUsed = Math.min(MAX_CORE_SETS - 1, Math.max(1, nominalCoreSetsUsed + rrPenalty));
  }
  getState() {
    return {
      vacUsed: this.vacUsed,
      maxVacAreas: MAX_VAC_AREAS,
      coreSetsUsed: this.coreSetsUsed,
      maxCoreSets: MAX_CORE_SETS,
      rrSlewActive: this.rrSlewActive,
      rrSlewCycleStealFraction: this.rrSlewActive ? RR_SLEW_CYCLE_STEAL_FRACTION : 0,
      failReg: [this.failReg[0], this.failReg[1], this.failReg[2]],
      lastAlarmOctal: this.lastAlarmOctal,
      bailoutResetTimerS: this.bailoutResetTimerS,
      alarmCount: this.alarmCount
    };
  }
};

// sim/src/physics/dsky.ts
function formatSigned6(value) {
  const clamped = Math.max(-99999, Math.min(99999, Math.round(value)));
  const sign = clamped < 0 ? "-" : "+";
  const digits = Math.abs(clamped).toString().padStart(5, "0");
  return `${sign}${digits}`;
}
function formatOctal6(octal5) {
  const clean = octal5.replace(/[^0-7]/g, "").slice(-5).padStart(5, "0");
  return ` ${clean}`;
}
function defaultMonitorForMode(mode) {
  switch (mode) {
    case "P00":
      return { verb: "16", noun: "68" };
    case "P63":
      return { verb: "16", noun: "68" };
    case "P64":
      return { verb: "06", noun: "64" };
    case "P65":
    case "P66":
    case "P67":
      return { verb: "06", noun: "60" };
    case "P68":
      return { verb: "06", noun: "43" };
  }
}
var DskyController = class {
  program = "63";
  verb = "16";
  noun = "68";
  r1 = "+00000";
  r2 = "+00000";
  r3 = "+00000";
  entryTarget = "NONE";
  entryBuffer = "";
  awaitingProgram = false;
  dspLock = false;
  lockedVerb = "05";
  lockedNoun = "09";
  p64ProConfirmed = false;
  lampTestTimerS = 0;
  progLamp = false;
  restartLamp = false;
  oprErrLamp = false;
  uplinkFlashTimerS = 0;
  reset(initialMode) {
    this.program = initialMode.slice(1);
    const bg = defaultMonitorForMode(initialMode);
    this.verb = bg.verb;
    this.noun = bg.noun;
    this.r1 = "+00000";
    this.r2 = "+00000";
    this.r3 = "+00000";
    this.entryTarget = "NONE";
    this.entryBuffer = "";
    this.awaitingProgram = false;
    this.dspLock = false;
    this.p64ProConfirmed = false;
    this.lampTestTimerS = 0;
    this.progLamp = false;
    this.restartLamp = false;
    this.oprErrLamp = false;
    this.uplinkFlashTimerS = 0;
  }
  notifyAlarm() {
    this.progLamp = true;
    this.restartLamp = true;
  }
  notifyUplink(durationS = 0.6) {
    this.uplinkFlashTimerS = Math.max(this.uplinkFlashTimerS, durationS);
  }
  onModeChanged(mode) {
    this.program = mode.slice(1);
    if (mode === "P64") {
      this.p64ProConfirmed = false;
    }
    if (!this.dspLock) {
      const bg = defaultMonitorForMode(mode);
      this.verb = bg.verb;
      this.noun = bg.noun;
    }
  }
  pressKey(key, currentMode) {
    const effect = {};
    if (key === "RSET") {
      this.progLamp = false;
      this.restartLamp = false;
      this.oprErrLamp = false;
      effect.clearAlarms = true;
      return effect;
    }
    if (key === "CLR") {
      this.entryBuffer = "";
      if (this.entryTarget === "PROGRAM") {
        this.awaitingProgram = false;
      }
      this.entryTarget = "NONE";
      if (this.dspLock) {
        this.verb = this.lockedVerb;
        this.noun = this.lockedNoun;
      } else {
        const bg = defaultMonitorForMode(currentMode);
        this.verb = bg.verb;
        this.noun = bg.noun;
      }
      return effect;
    }
    if (key === "KEY REL") {
      this.dspLock = false;
      this.entryTarget = "NONE";
      this.entryBuffer = "";
      this.awaitingProgram = false;
      const bg = defaultMonitorForMode(currentMode);
      this.verb = bg.verb;
      this.noun = bg.noun;
      return effect;
    }
    if (key === "PRO") {
      if (currentMode === "P64") {
        this.p64ProConfirmed = true;
      }
      effect.confirmPro = true;
      return effect;
    }
    if (key === "VERB") {
      this.entryTarget = "VERB";
      this.entryBuffer = "";
      this.awaitingProgram = false;
      this.verb = "  ";
      this.oprErrLamp = false;
      return effect;
    }
    if (key === "NOUN") {
      this.entryTarget = "NOUN";
      this.entryBuffer = "";
      this.awaitingProgram = false;
      this.noun = "  ";
      this.oprErrLamp = false;
      return effect;
    }
    if (key >= "0" && key <= "9") {
      if (this.entryTarget === "NONE") {
        if (this.awaitingProgram) {
          this.entryTarget = "PROGRAM";
          this.entryBuffer = "";
        } else {
          this.oprErrLamp = true;
          return effect;
        }
      }
      if (this.entryBuffer.length < 2) {
        this.entryBuffer += key;
      } else {
        this.entryBuffer = this.entryBuffer.slice(1) + key;
      }
      const padded = this.entryBuffer.padStart(2, "0");
      if (this.entryTarget === "VERB") {
        this.verb = padded;
      } else if (this.entryTarget === "NOUN") {
        this.noun = padded;
      } else if (this.entryTarget === "PROGRAM") {
        this.noun = padded;
      }
      return effect;
    }
    if (key === "+" || key === "-") {
      return effect;
    }
    if (key === "ENTR") {
      if (this.awaitingProgram && this.entryTarget === "PROGRAM") {
        const targetCode = this.entryBuffer.padStart(2, "0");
        this.awaitingProgram = false;
        this.entryTarget = "NONE";
        this.entryBuffer = "";
        if (targetCode === "00" || targetCode === "63" || targetCode === "64" || targetCode === "65" || targetCode === "66" || targetCode === "67" || targetCode === "68") {
          const nextMode = `P${targetCode}`;
          this.program = targetCode;
          this.dspLock = false;
          const bg = defaultMonitorForMode(nextMode);
          this.verb = bg.verb;
          this.noun = bg.noun;
          effect.switchMode = nextMode;
        } else {
          this.oprErrLamp = true;
          const bg = defaultMonitorForMode(currentMode);
          this.verb = bg.verb;
          this.noun = bg.noun;
        }
        return effect;
      }
      const v = this.verb.trim().padStart(2, "0");
      const n = this.noun.trim().padStart(2, "0");
      this.entryTarget = "NONE";
      this.entryBuffer = "";
      if (v === "37") {
        this.awaitingProgram = true;
        this.entryTarget = "PROGRAM";
        this.entryBuffer = "";
        this.verb = "37";
        this.noun = "  ";
        return effect;
      }
      if (v === "35") {
        this.lampTestTimerS = 3;
        const bg = defaultMonitorForMode(currentMode);
        this.verb = bg.verb;
        this.noun = bg.noun;
        return effect;
      }
      if (v === "57") {
        effect.enableLrUpdates = true;
        const bg = defaultMonitorForMode(currentMode);
        this.verb = bg.verb;
        this.noun = bg.noun;
        return effect;
      }
      if (v === "05" && n === "09") {
        this.verb = "05";
        this.noun = "09";
        this.lockedVerb = "05";
        this.lockedNoun = "09";
        this.dspLock = true;
        return effect;
      }
      if ((v === "06" || v === "16") && (n === "68" || n === "64" || n === "60" || n === "43")) {
        this.verb = v;
        this.noun = n;
        this.lockedVerb = v;
        this.lockedNoun = n;
        this.dspLock = true;
        return effect;
      }
      this.oprErrLamp = true;
      return effect;
    }
    return effect;
  }
  step(dt, telemetry) {
    if (this.lampTestTimerS > 0) {
      this.lampTestTimerS = Math.max(0, this.lampTestTimerS - dt);
    }
    if (this.uplinkFlashTimerS > 0) {
      this.uplinkFlashTimerS = Math.max(0, this.uplinkFlashTimerS - dt);
    }
    this.program = telemetry.mode.slice(1);
    if (!this.dspLock && !this.awaitingProgram && this.entryTarget === "NONE") {
      const bg = defaultMonitorForMode(telemetry.mode);
      this.verb = bg.verb;
      this.noun = bg.noun;
    }
    const activeNoun = this.noun.trim().padStart(2, "0");
    if (this.verb === "05" && activeNoun === "09") {
      this.r1 = formatOctal6(telemetry.failReg[0]);
      this.r2 = formatOctal6(telemetry.failReg[1]);
      this.r3 = formatOctal6(telemetry.failReg[2]);
    } else if (activeNoun === "68") {
      const slantNmiHundredths = Math.round(telemetry.slantRangeM * NMI_PER_M * 100);
      const tGoClamped = Math.max(0, Math.round(telemetry.tGoS));
      const mm = Math.floor(tGoClamped / 60);
      const ss = tGoClamped % 60;
      const ttfPacked = mm * 100 + ss;
      const deltaHFt = telemetry.lrUpdatesEnabled ? Math.round(telemetry.deltaHM * FT_PER_M * 0.05) : Math.round(telemetry.deltaHM * FT_PER_M);
      this.r1 = formatSigned6(slantNmiHundredths);
      this.r2 = formatSigned6(ttfPacked);
      this.r3 = formatSigned6(deltaHFt);
    } else if (activeNoun === "64") {
      const tRed = Math.max(0, Math.min(99, Math.round(telemetry.redesignationTimeS)));
      const look = Math.max(0, Math.min(99, Math.round(telemetry.lpdElevationDeg)));
      const r1Packed = tRed * 1e3 + look * 10;
      const hdotTenthsFps = Math.round(telemetry.velVerticalMs * FT_PER_M * 10);
      const hCalcFt = Math.round(telemetry.aglM * FT_PER_M);
      this.r1 = formatSigned6(r1Packed);
      this.r2 = formatSigned6(hdotTenthsFps);
      this.r3 = formatSigned6(hCalcFt);
    } else if (activeNoun === "60") {
      const vHorizTenthsFps = Math.round(telemetry.velHorizMs * FT_PER_M * 10);
      const hdotTenthsFps = Math.round(telemetry.velVerticalMs * FT_PER_M * 10);
      const hCalcFt = Math.round(telemetry.aglM * FT_PER_M);
      this.r1 = formatSigned6(vHorizTenthsFps);
      this.r2 = formatSigned6(hdotTenthsFps);
      this.r3 = formatSigned6(hCalcFt);
    } else if (activeNoun === "43") {
      const latHundredths = Math.round((0.67408 + telemetry.crossrangeM / 30320) * 100);
      const lonHundredths = Math.round((23.47297 - telemetry.downrangeM / 30320) * 100);
      const hCalcFt = Math.round(telemetry.aglM * FT_PER_M);
      this.r1 = formatSigned6(latHundredths);
      this.r2 = formatSigned6(lonHundredths);
      this.r3 = formatSigned6(hCalcFt);
    }
  }
  isP64ProConfirmed() {
    return this.p64ProConfirmed;
  }
  getSnapshot(telemetry) {
    if (this.lampTestTimerS > 0) {
      return {
        program: "88",
        verb: "88",
        noun: "88",
        r1: "+88888",
        r2: "+88888",
        r3: "+88888",
        lamps: {
          compActy: true,
          uplinkActy: true,
          noAtt: true,
          stby: true,
          keyRel: true,
          oprErr: true,
          temp: true,
          gimbalLock: true,
          prog: true,
          restart: true,
          tracker: true,
          alt: true,
          vel: true,
          vnFlash: true
        }
      };
    }
    const lrInvalid = !telemetry.lrLocked;
    const compBlink = Math.floor(telemetry.missionTimeS * 4) % 4 !== 0 && telemetry.bailoutResetTimerS <= 0;
    const vnFlashing = this.awaitingProgram || telemetry.mode === "P64" && !this.p64ProConfirmed && !this.dspLock;
    const lamps = {
      compActy: telemetry.mode !== "P00" && compBlink,
      uplinkActy: this.uplinkFlashTimerS > 0,
      noAtt: false,
      stby: telemetry.mode === "P00",
      keyRel: this.dspLock,
      oprErr: this.oprErrLamp,
      temp: false,
      gimbalLock: false,
      prog: this.progLamp,
      restart: this.restartLamp || telemetry.bailoutResetTimerS > 0,
      tracker: false,
      alt: lrInvalid,
      vel: lrInvalid,
      vnFlash: vnFlashing
    };
    return {
      program: this.program,
      verb: this.verb,
      noun: this.noun,
      r1: this.r1,
      r2: this.r2,
      r3: this.r3,
      lamps
    };
  }
};

// sim/src/physics/guidance.ts
function computeEffectiveGravityMs2(altitudeM, velDownrangeMs, velCrossrangeMs) {
  const r = R_MOON + Math.max(0, altitudeM);
  const vHorizSq = velDownrangeMs * velDownrangeMs + velCrossrangeMs * velCrossrangeMs;
  return Math.max(0, MU_MOON / (r * r) - vHorizSq / r);
}
function computeThrustUnitVector(pitchRad, rollRad, yawRad) {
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
function computeLpdAngles(downrangeM, altitudeM, crossrangeM, pitchRad, rollRad, yawRad, targetDownrangeM, targetCrossrangeM, terrain) {
  const targetH = terrain.getHeightM(targetDownrangeM, targetCrossrangeM);
  const dDr = targetDownrangeM - downrangeM;
  const dVert = targetH - altitudeM;
  const dCr = targetCrossrangeM - crossrangeM;
  const slantRangeM = Math.hypot(dDr, dVert, dCr);
  const cosY = Math.cos(yawRad);
  const sinY = Math.sin(yawRad);
  const dFwdHoriz = dDr * cosY + dCr * sinY;
  const dRightHoriz = -dDr * sinY + dCr * cosY;
  const cosP = Math.cos(pitchRad);
  const sinP = Math.sin(pitchRad);
  const cosR = Math.cos(rollRad);
  const sinR = Math.sin(rollRad);
  const dFwdBody = dFwdHoriz * cosP + dVert * sinP;
  const dUpBody = (-dFwdHoriz * sinP + dVert * cosP) * cosR + dRightHoriz * sinR;
  const dRightBody = dRightHoriz * cosR - (-dFwdHoriz * sinP + dVert * cosP) * sinR;
  const lpdElevationDeg = Math.atan2(-dUpBody, Math.max(0.5, dFwdBody)) * DEG_PER_RAD;
  const lpdAzimuthDeg = Math.atan2(dRightBody, Math.max(0.5, dFwdBody)) * DEG_PER_RAD;
  const lpdInReticle = lpdElevationDeg >= LPD_RETICLE_MIN_DEG && lpdElevationDeg <= LPD_RETICLE_MAX_DEG && Math.abs(lpdAzimuthDeg) <= 22;
  return {
    lpdElevationDeg,
    lpdAzimuthDeg,
    lpdInReticle,
    slantRangeM
  };
}
function applyLpdRedesignation(downrangeM, altitudeM, crossrangeM, pitchRad, rollRad, yawRad, targetDownrangeM, targetCrossrangeM, deltaElevDeg, deltaAzimDeg, terrain) {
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
  const curHorizAzimDeg = Math.atan2(curRightHoriz, Math.max(1, curFwdHoriz)) * DEG_PER_RAD;
  const newHorizAzimRad = Math.max(-LPD_AZIM_CLAMP_DEG, Math.min(LPD_AZIM_CLAMP_DEG, curHorizAzimDeg + deltaAzimDeg)) * RAD_PER_DEG;
  if (deltaElevDeg === 0) {
    const horizDist = Math.max(20, Math.hypot(curFwdHoriz, curRightHoriz));
    const fwd = horizDist * Math.cos(newHorizAzimRad);
    const right = horizDist * Math.sin(newHorizAzimRad);
    return {
      targetDownrangeM: downrangeM + fwd * cosY - right * sinY,
      targetCrossrangeM: crossrangeM + fwd * sinY + right * cosY
    };
  }
  const maxElev = Math.max(LPD_REDESIG_DEPR_MAX_DEG, currentLpd.lpdElevationDeg);
  const clampedTargetElevDeg = Math.max(
    LPD_REDESIG_DEPR_MIN_DEG,
    Math.min(maxElev, currentLpd.lpdElevationDeg + deltaElevDeg)
  );
  const horizDeprRad = Math.max(
    4 * RAD_PER_DEG,
    Math.min(82 * RAD_PER_DEG, clampedTargetElevDeg * RAD_PER_DEG - pitchRad)
  );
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
function applyThrottleHysteresis(desiredThrottle, wasFlatout) {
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
function solveP63Tgo(dx, vCur, vTarget) {
  if (dx <= 0) {
    return 1;
  }
  const avgSpeed = Math.max(30, 0.5 * (Math.abs(vCur) + Math.abs(vTarget)));
  return Math.max(1, Math.min(260, dx / avgSpeed));
}
function estimateInitialP64Tgo(downrangeM, aglM, velDownrangeMs, velVerticalMs, targetDownrangeM) {
  const dDr = Math.max(50, targetDownrangeM - downrangeM);
  const tDr = 1.98 * dDr / Math.max(12, Math.abs(velDownrangeMs));
  const tVert = 1.85 * Math.max(20, aglM) / Math.max(4, Math.abs(velVerticalMs));
  return Math.max(15, Math.min(180, 0.75 * tDr + 0.25 * tVert));
}
function computeGuidanceStep(state, terrain, dt = 0.02) {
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
    const aCgDr = 6 * (hgDr - state.downrangeM) / (tGoEff * tGoEff) - (4 * state.velDownrangeMs + 2 * hgVelDr) / tGoEff;
    const aCgVert = 6 * (hgAlt - state.altitudeM) / (tGoEff * tGoEff) - (4 * state.velVerticalMs + 2 * hgVelVert) / tGoEff;
    const aCgCr = 6 * (hgCr - state.crossrangeM) / (tGoEff * tGoEff) - (4 * state.velCrossrangeMs + 2 * hgVelCr) / tGoEff;
    const aFcDr = aCgDr;
    const aFcVert = Math.max(0.55, aCgVert + gEff);
    const aFcCr = aCgCr;
    const targetPitchRad = Math.max(
      -20 * RAD_PER_DEG,
      Math.min(82 * RAD_PER_DEG, Math.atan2(-aFcDr, aFcVert))
    );
    const targetRollRad = Math.max(
      -25 * RAD_PER_DEG,
      Math.min(25 * RAD_PER_DEG, Math.atan2(aFcCr, Math.hypot(aFcDr, aFcVert)))
    );
    const aFcMag = aFcVert / Math.max(0.18, Math.cos(targetPitchRad) * Math.cos(targetRollRad));
    const desiredThrottle = aFcMag * state.totalMassKg / DPS_MAX_THRUST_N;
    const { throttleCmd, inFlatout } = applyThrottleHysteresis(desiredThrottle, state.inFlatout);
    const shouldEnterP64 = state.aglM <= P63_TO_P64_AGL_M && state.velDownrangeMs <= 165 || tGoRaw <= 2;
    const nextP64Tgo = shouldEnterP64 ? estimateInitialP64Tgo(
      state.downrangeM,
      state.aglM,
      state.velDownrangeMs,
      state.velVerticalMs,
      state.targetDownrangeM
    ) : null;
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
    const landH = terrain.getHeightM(state.targetDownrangeM, state.targetCrossrangeM);
    const landVelVert = -0.91;
    const dDr = state.targetDownrangeM - state.downrangeM;
    const dVert = landH - state.altitudeM;
    const dCr = state.targetCrossrangeM - state.crossrangeM;
    const baseTgo = state.p64TgoS !== null ? Math.max(1, state.p64TgoS - dt) : estimateInitialP64Tgo(
      state.downrangeM,
      state.aglM,
      state.velDownrangeMs,
      state.velVerticalMs,
      state.targetDownrangeM
    );
    const tGoRaw = baseTgo;
    const tGoEff = Math.max(tGoRaw, TGO_CLAMP_S);
    const adgWeight = Math.min(1, Math.max(0, (tGoEff - 18) / 35));
    const aDdr = -0.44 * adgWeight;
    const aDvert = 0.76 * adgWeight;
    const aCgDr = aDdr - 6 * state.velDownrangeMs / tGoEff + 12 * dDr / (tGoEff * tGoEff);
    const aCgVert = aDvert - 6 * (landVelVert + state.velVerticalMs) / tGoEff + 12 * dVert / (tGoEff * tGoEff);
    const aCgCr = -(6 * state.velCrossrangeMs) / tGoEff + 12 * dCr / (tGoEff * tGoEff);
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
    const aFcMag = aFcVert / Math.max(0.35, Math.cos(targetPitchRad) * Math.cos(targetRollRad));
    const desiredThrottle = aFcMag * state.totalMassKg / DPS_MAX_THRUST_N;
    const { throttleCmd, inFlatout } = applyThrottleHysteresis(desiredThrottle, state.inFlatout);
    const shouldEnterP65 = state.aglM <= P64_TO_P65_AGL_M || tGoRaw <= P64_TO_P65_TGO_S;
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
    const horizSpeed = Math.hypot(state.velDownrangeMs, state.velCrossrangeMs);
    const tauHoriz = 1.8;
    const tauVert = 1;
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
    const aFcMag = aFcVert / Math.max(0.5, Math.cos(targetPitchRad) * Math.cos(targetRollRad));
    const desiredThrottle = aFcMag * state.totalMassKg / DPS_MAX_THRUST_N;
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
    const hdotDesMs = state.targetVerticalVelFps * M_PER_FT;
    const { tVert } = computeThrustUnitVector(state.pitchRad, state.rollRad, state.yawRad);
    const aFc = ((hdotDesMs - state.velVerticalMs) / ROD_TAU_S + gEff) / Math.max(0.25, tVert);
    const desiredThrottle = Math.max(0, aFc * state.totalMassKg / DPS_MAX_THRUST_N);
    const { throttleCmd, inFlatout } = applyThrottleHysteresis(desiredThrottle, state.inFlatout);
    return {
      nextMode: "P66",
      throttleCmd,
      inFlatout,
      targetPitchRad: state.pitchRad,
      targetRollRad: state.rollRad,
      targetYawRad: state.yawRad,
      tGoS: state.velVerticalMs < -0.2 ? Math.max(0, state.aglM / -state.velVerticalMs) : 99,
      p64TgoS: null,
      slantRangeM: lpd.slantRangeM,
      lpdElevationDeg: lpd.lpdElevationDeg,
      lpdAzimuthDeg: lpd.lpdAzimuthDeg,
      lpdInReticle: false,
      redesignationTimeS: 0
    };
  }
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
    tGoS: state.velVerticalMs < -0.2 ? Math.max(0, state.aglM / -state.velVerticalMs) : 99,
    p64TgoS: null,
    slantRangeM: lpd.slantRangeM,
    lpdElevationDeg: lpd.lpdElevationDeg,
    lpdAzimuthDeg: lpd.lpdAzimuthDeg,
    lpdInReticle: false,
    redesignationTimeS: 0
  };
}

// sim/src/physics/terrain.ts
function createSeededRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = state + 1831565813 >>> 0;
    let t = Math.imul(state ^ state >>> 15, 1 | state);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}
function evaluateCraterHeight(xDr, zCr, crater) {
  const dx = xDr - crater.xDr;
  const dz = zCr - crater.zCr;
  const distSq = dx * dx + dz * dz;
  const outerR = crater.radiusM * 1.45;
  if (distSq >= outerR * outerR) {
    return 0;
  }
  const rNorm = Math.sqrt(distSq) / crater.radiusM;
  if (rNorm <= 1) {
    const bowl = -crater.depthM * (1 - rNorm * rNorm);
    const rimBlend = crater.rimHeightM * Math.pow(rNorm, 3);
    return bowl + rimBlend;
  }
  const decay = 1 - smoothstep(1, 1.45, rNorm);
  return crater.rimHeightM * decay * decay;
}
function buildTranquilityData() {
  const rng = createSeededRng(19690720);
  const craters = [
    // West Crater uprange at (-420, 0)
    { xDr: -420, zCr: 0, radiusM: 90, depthM: 26, rimHeightM: 4.5 },
    // Little West Crater
    { xDr: 65, zCr: 75, radiusM: 19, depthM: 5, rimHeightM: 0.9 },
    // Double Crater
    { xDr: -140, zCr: -95, radiusM: 18, depthM: 4.6, rimHeightM: 0.8 },
    { xDr: -162, zCr: -112, radiusM: 14, depthM: 3.4, rimHeightM: 0.6 },
    // Surveyor / secondary craters outside smooth landing zone
    { xDr: -280, zCr: 155, radiusM: 28, depthM: 6.5, rimHeightM: 1.1 },
    { xDr: -590, zCr: -140, radiusM: 36, depthM: 8.5, rimHeightM: 1.4 },
    { xDr: -850, zCr: 220, radiusM: 48, depthM: 11, rimHeightM: 1.9 },
    { xDr: 185, zCr: -110, radiusM: 26, depthM: 6, rimHeightM: 1 },
    { xDr: 260, zCr: 140, radiusM: 34, depthM: 8, rimHeightM: 1.3 },
    { xDr: -120, zCr: 130, radiusM: 16, depthM: 3.8, rimHeightM: 0.6 }
  ];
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
      depthM: radiusM * (0.2 + rng() * 0.06),
      rimHeightM: radiusM * 0.045
    });
  }
  const boulders = [];
  for (let i = 0; i < 45; i++) {
    const angle = i / 45 * Math.PI * 2 + (rng() - 0.5) * 0.14;
    const radialDist = 92 + rng() * 95;
    const xDr = -420 + Math.cos(angle) * radialDist;
    const zCr = Math.sin(angle) * radialDist;
    if (Math.hypot(xDr, zCr) < 75) continue;
    const radiusM = 0.8 + rng() * 2.7;
    boulders.push({
      xDr,
      zCr,
      radiusM,
      heightM: radiusM * (0.65 + rng() * 0.45)
    });
  }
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
  const baseHeight = (xDr, zCr) => {
    const distFromOrigin = Math.hypot(xDr, zCr);
    const patchFade = smoothstep(25, 85, distFromOrigin);
    const undulation = 0.85 * Math.sin(xDr * 85e-4 + 0.4) * Math.cos(zCr * 9e-3) + 0.45 * Math.sin(xDr * 0.021 - zCr * 0.017);
    return undulation * (0.15 + 0.85 * patchFade);
  };
  return { craters, boulders, baseHeight };
}
function buildFlatMareData() {
  const rng = createSeededRng(19690411);
  const craters = [];
  for (let i = 0; i < 18; i++) {
    const angle = i / 18 * Math.PI * 2 + rng() * 0.2;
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
  const boulders = [];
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
  const baseHeight = (xDr, zCr) => {
    const distFromOrigin = Math.hypot(xDr, zCr);
    const fade = smoothstep(30, 120, distFromOrigin);
    const h = 0.45 * Math.sin(xDr * 6e-3) * Math.cos(zCr * 7e-3) + 0.22 * Math.sin((xDr + zCr) * 0.014);
    return h * fade;
  };
  return { craters, boulders, baseHeight };
}
function buildHadleyRilleData() {
  const rng = createSeededRng(19710730);
  const craters = [
    { xDr: -210, zCr: 110, radiusM: 22, depthM: 5.5, rimHeightM: 1 },
    { xDr: -320, zCr: -130, radiusM: 28, depthM: 7, rimHeightM: 1.2 },
    { xDr: 125, zCr: -115, radiusM: 18, depthM: 4.5, rimHeightM: 0.8 },
    { xDr: 140, zCr: 120, radiusM: 20, depthM: 5, rimHeightM: 0.9 }
  ];
  const boulders = [];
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
  const baseHeight = (xDr, zCr) => {
    let ridge = 0;
    if (xDr < -420) {
      const ridgeBlend = smoothstep(-420, -1050, xDr);
      const peakRipple = 1 + 0.14 * Math.sin(zCr * 0.012) + 0.08 * Math.cos(xDr * 8e-3);
      ridge = 185 * ridgeBlend * peakRipple;
    }
    const rilleCenterDr = 350 + 55 * Math.sin(zCr * 7e-3);
    const distFromRilleAxis = Math.abs(xDr - rilleCenterDr);
    const rilleHalfWidth = 110;
    let rille = 0;
    if (xDr > 240 - 30) {
      const canyonProfile = 1 - smoothstep(25, rilleHalfWidth, distFromRilleAxis);
      const entryRamp = smoothstep(210, 255, xDr);
      rille = -180 * canyonProfile * entryRamp;
    }
    const benchFade = smoothstep(35, 95, Math.hypot(xDr, zCr));
    const benchUndulation = 0.55 * Math.sin(xDr * 9e-3) * Math.cos(zCr * 0.01) * benchFade;
    return ridge + rille + benchUndulation;
  };
  return { craters, boulders, baseHeight };
}
function buildFraMauroData() {
  const rng = createSeededRng(19710205);
  const craters = [
    { xDr: -180, zCr: 60, radiusM: 32, depthM: 8.5, rimHeightM: 1.6 },
    { xDr: -260, zCr: -80, radiusM: 38, depthM: 10, rimHeightM: 1.8 },
    { xDr: -115, zCr: -75, radiusM: 22, depthM: 5.8, rimHeightM: 1.1 },
    { xDr: 95, zCr: 80, radiusM: 24, depthM: 6.2, rimHeightM: 1.1 },
    { xDr: 120, zCr: -90, radiusM: 26, depthM: 6.8, rimHeightM: 1.3 }
  ];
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
  const boulders = [];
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
  const baseHeight = (xDr, zCr) => {
    const distOrigin = Math.hypot(xDr, zCr);
    const pocketFade = smoothstep(28, 70, distOrigin);
    const hills = 3.8 * Math.sin(xDr * 0.012 + 0.6) * Math.cos(zCr * 0.011) + 2.1 * Math.sin(xDr * 0.024 - zCr * 0.019) + 1.2 * Math.cos((xDr + zCr) * 0.035);
    return hills * (0.08 + 0.92 * pocketFade);
  };
  return { craters, boulders, baseHeight };
}
function createTerrainModel(presetId) {
  let built;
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
  const getHeightM = (downrangeM, crossrangeM) => {
    let h = baseHeight(downrangeM, crossrangeM);
    for (let i = 0; i < craters.length; i++) {
      h += evaluateCraterHeight(downrangeM, crossrangeM, craters[i]);
    }
    return h;
  };
  const getSlopeDeg = (downrangeM, crossrangeM) => {
    const eps = 1;
    const dhDx = (getHeightM(downrangeM + eps, crossrangeM) - getHeightM(downrangeM - eps, crossrangeM)) / (2 * eps);
    const dhDz = (getHeightM(downrangeM, crossrangeM + eps) - getHeightM(downrangeM, crossrangeM - eps)) / (2 * eps);
    const grad = Math.hypot(dhDx, dhDz);
    return Math.atan(grad) * DEG_PER_RAD;
  };
  const getNearestBoulder = (downrangeM, crossrangeM) => {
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
function computeDustDensity(aglM, throttle) {
  if (aglM >= DUST_START_AGL_M || throttle < DUST_MIN_THROTTLE) {
    return 0;
  }
  const altFactor = 1 - smoothstep(DUST_HEAVY_AGL_M, DUST_START_AGL_M, aglM);
  const thrustFactor = Math.min(1, 0.72 + 0.28 * Math.min(1, throttle / 0.5));
  const density = 0.92 * altFactor * thrustFactor;
  return Math.max(0, Math.min(0.95, density));
}

// sim/src/scenarios/catalog.ts
var APOLLO_11_EVENTS = [
  {
    id: "a11-lr-lock",
    triggerType: "AGL_BELOW_M",
    triggerValue: 7010,
    // ~23,000 ft
    kind: "LR_LOCK",
    speaker: "ALDRIN",
    text: "Landing Radar locked on. V57E to enable altitude updates.",
    bookTopicId: "pdi-radar"
  },
  {
    id: "a11-1202-1",
    triggerType: "AGL_BELOW_M",
    triggerValue: 6248,
    // ~20,500 ft
    kind: "ALARM_1202",
    speaker: "ARMSTRONG",
    text: "Program alarm. It's a 1202. Give us a reading on the 1202 program alarm.",
    bookTopicId: "alarm-1201-1202"
  },
  {
    id: "a11-1202-1-go",
    triggerType: "AGL_BELOW_M",
    triggerValue: 6e3,
    kind: "CALLOUT",
    speaker: "HOUSTON",
    text: "Roger, we got you. We're GO on that alarm. Press V05N09 then RSET and KEY REL.",
    bookTopicId: "ground-go"
  },
  {
    id: "a11-1202-2",
    triggerType: "AGL_BELOW_M",
    triggerValue: 4572,
    // ~15,000 ft
    kind: "ALARM_1202",
    speaker: "ALDRIN",
    text: "Same again \u2014 1202 executive overflow. Core sets saturated.",
    bookTopicId: "cycle-stealing"
  },
  {
    id: "a11-1201",
    triggerType: "AGL_BELOW_M",
    triggerValue: 1463,
    // ~4,800 ft
    kind: "ALARM_1201",
    speaker: "ALDRIN",
    text: "Program alarm 1201 \u2014 NO VAC AREAS. Houston, we're GO, continuing P64.",
    bookTopicId: "alarm-1201-1202"
  },
  {
    id: "a11-1202-3",
    triggerType: "AGL_BELOW_M",
    triggerValue: 792,
    // ~2,600 ft
    kind: "ALARM_1202",
    speaker: "HOUSTON",
    text: "Eagle, Houston. You are GO for landing. Ignore 1202 if not continuous.",
    bookTopicId: "bailout-restart"
  }
];
function createApollo11Scenario(id, code, category, order, subtitle) {
  return {
    id,
    code,
    title: "Apollo 11 \u2014 Tranquility Base",
    subtitle,
    category,
    order,
    description: "Historically grounded Eagle powered descent from P63 braking through 1202/1201 Executive alarms, P64 High Gate pitchover aimed at West Crater (-420 m), P66 flyover, and 30-second Bingo touchdown.",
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
      downrangeM: -48e3,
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
      deltaAltBiasM: -884,
      // ~-2900 ft initial DELTAH before V57E
      targetVerticalVelFps: -3,
      throttle: 1,
      nominalBrakingBurnKg: 2290
    },
    scriptedEvents: APOLLO_11_EVENTS,
    parTimeS: 220
  };
}
var MISSION_SCENARIOS = [
  // 4-Stage Training Progression
  {
    id: "t1-hover-touchdown",
    code: "T1",
    title: "Hover & Touchdown (P66)",
    subtitle: "Training Stage 1 \u2014 Semiautomatic ROD & X-Pointer",
    category: "TRAINING",
    order: 1,
    description: "Start at 300 ft over flat Mare terrain in P66 semiautomatic Rate-of-Descent mode. Null forward/lateral drift on the X-pointer with ACA tilt, adjust sink rate in +/-1 ft/s ROD clicks, and hit ENGINE STOP on CONTACT LIGHT.",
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
        triggerValue: 1,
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
    subtitle: "Training Stage 2 \u2014 Approach Pitchover & Redesignation",
    category: "TRAINING",
    order: 2,
    description: "Enter P64 High Gate at 7,500 ft aimed straight at West Crater (-420 m). Read V06N64 LPD angles on the etched 0-46 deg window reticle, redesignate onto smooth ground with ACA clicks, then take P66 to touchdown.",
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
        triggerValue: 1,
        kind: "CALLOUT",
        speaker: "ALDRIN",
        text: "P64 pitchover complete. West Crater ahead on the LPD \u2014 click S to redesignate downrange.",
        bookTopicId: "p64-lpd"
      }
    ],
    parTimeS: 125
  },
  {
    id: "t3-dust-landing",
    code: "T3",
    title: "Flying Through the Dust",
    subtitle: "Training Stage 3 \u2014 Instrument-Only Terminal Descent",
    category: "TRAINING",
    order: 3,
    description: "Begin at 180 ft AGL with 12 ft/s forward drift. Below 80 ft, DPS exhaust kicks up blinding lunar regolith dust (>90% whiteout below 25 ft). Fly the final seconds strictly on the X-pointer and Alt/Rate tape.",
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
        text: "180 feet, 12 forward. Expect heavy dust below 80 feet \u2014 trust your X-pointer.",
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
    "Training Stage 4 \u2014 Full Historical Powered Descent"
  ),
  // 5 Post-Training Scenarios (Historical Replay + 4 Challenging Landings)
  createApollo11Scenario(
    "h1-apollo-11-tranquility",
    "H1",
    "HISTORICAL",
    5,
    "Historical Mission \u2014 Apollo 11 Tranquility Base"
  ),
  {
    id: "s2-hadley-rille",
    code: "S2",
    title: "Hadley Rille Steep Approach",
    subtitle: "Challenge \u2014 Apennine Ridge & 180 m Canyon Margin",
    category: "CHALLENGE",
    order: 6,
    description: "Execute a steep 26-degree P64 approach clearing the Apennine ridge onto the smooth mare bench at (0, 0) while stopping short of the 180 m-deep Hadley Rille canyon beyond +240 m downrange.",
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
        triggerValue: 1,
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
    subtitle: "Challenge \u2014 Azimuth & Elevation Redesignation",
    category: "CHALLENGE",
    order: 7,
    description: "Approach rolling hummocky highlands with dense 12-45 m craters. Initial P64 target (-180, +60) sits in rough cratered terrain; use both elevation and azimuth LPD redesignation to reach the 60 m clear pocket at (0, 0).",
    objectives: [
      "Use S/W and A/D in P64 to shift both elevation and azimuth onto the smooth pocket at (0, 0).",
      "Avoid boulders (clearance > radius + 2.2 m) and steep crater walls.",
      "Touch down softly on level ground."
    ],
    recommendedBookTopics: ["p64-lpd", "lpd-glossary", "rcs-phase-plane"],
    terrainPreset: "fra-mauro",
    initialMode: "P64",
    initialState: {
      downrangeM: -7e3,
      altitudeM: 2286,
      crossrangeM: 80,
      velDownrangeMs: 148,
      velVerticalMs: -41,
      velCrossrangeMs: -2,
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
        triggerValue: 1,
        kind: "CALLOUT",
        speaker: "ALDRIN",
        text: "Fra Mauro target looks rough \u2014 click A and S to move LPD toward the clear pocket.",
        bookTopicId: "p64-lpd"
      }
    ],
    parTimeS: 125
  },
  {
    id: "s4-p67-manual-throttle",
    code: "S4",
    title: "Manual P67 Throttle Drill",
    subtitle: "Challenge \u2014 Auto-Throttle Fault & TTCA Control",
    category: "CHALLENGE",
    order: 8,
    description: "A simulated DPS auto-throttle servo fault forces transition to P67 (manual throttle). Modulate thrust manually via the left-hand TTCA lever (R/F or slider) while balancing horizontal drift with ACA.",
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
        text: "Auto-throttle fault! Switching to P67 manual throttle \u2014 fly the TTCA!",
        bookTopicId: "p66-rod"
      }
    ],
    parTimeS: 50
  },
  {
    id: "s5-bingo-fuel",
    code: "S5",
    title: "Bingo Fuel Emergency",
    subtitle: "Challenge \u2014 42 Seconds Propellant Remaining",
    category: "CHALLENGE",
    order: 9,
    description: "Begin at 300 ft with only 170 kg (~42 s) of DPS propellant remaining. LOW LEVEL illuminates immediately and the 30-second Bingo callout triggers mid-approach. Commit decisively and touch down before dry tanks.",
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
      velDownrangeMs: 6,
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
        text: "Low Level! Propellant critical \u2014 commit directly to landing.",
        bookTopicId: "apollo11-descent"
      }
    ],
    parTimeS: 38
  }
];
function getScenarioById(id) {
  const found = MISSION_SCENARIOS.find((s) => s.id === id);
  return found ?? MISSION_SCENARIOS[0];
}

// sim/src/physics/simulation.ts
var Simulation = class {
  scenario;
  difficulty;
  terrain;
  dsky = new DskyController();
  alarms = new ExecutiveAlarmController();
  mode = "P63";
  outcome = "ACTIVE";
  missionTimeS = 0;
  timeWarp = 1;
  accumulatorS = 0;
  // Kinematics
  downrangeM = 0;
  altitudeM = 0;
  crossrangeM = 0;
  velDownrangeMs = 0;
  velVerticalMs = 0;
  velCrossrangeMs = 0;
  pitchRad = 0;
  rollRad = 0;
  yawRad = 0;
  pitchRateRadS = 0;
  rollRateRadS = 0;
  yawRateRadS = 0;
  // Attitude hold setpoints (used in P66/P67)
  holdPitchRad = 0;
  holdRollRad = 0;
  holdYawRad = 0;
  // Propulsion & Fuel
  throttle = 0;
  throttleCmd = 0;
  manualThrottleCmd = 0.25;
  inFlatout = false;
  engineCutoff = false;
  fuelMassKg = 0;
  initialScenarioFuelKg = 1;
  rcsFuelKg = 287;
  // Targeting & LPD
  targetDownrangeM = 0;
  targetCrossrangeM = 0;
  targetVerticalVelFps = -3;
  lastTGoS = 0;
  lastSlantRangeM = 0;
  lastLpdElevDeg = 0;
  lastLpdAzimDeg = 0;
  lastLpdInReticle = false;
  lastRedesignationTimeS = 0;
  p64TgoS = null;
  // Sensors & Contact
  lrLocked = true;
  lrUpdatesEnabled = true;
  deltaAltBiasM = 0;
  contactLight = false;
  contactLightTimeS = null;
  engineStopTimeS = null;
  footpadContacted = false;
  footpadContactTimeS = 0;
  wasEngineRunningAtFootpad = false;
  impactSinkMs = 0;
  impactHorizMs = 0;
  impactTiltDeg = 0;
  impactThrottle = 0;
  // Controls & edge tracking
  control = createNeutralControlInput();
  prevAcaPitch = 0;
  prevAcaRoll = 0;
  // Events, callouts & scoring
  firedEventIds = /* @__PURE__ */ new Set();
  firedCalloutMilestones = /* @__PURE__ */ new Set();
  calloutQueue = [];
  calloutSeq = 0;
  commanderDropoutTriggered = false;
  commanderDropoutTimerS = 0;
  score = null;
  debriefReason = null;
  constructor(scenarioId = "t1-hover-touchdown", difficulty = "ASTRONAUT") {
    this.difficulty = difficulty;
    this.scenario = getScenarioById(scenarioId);
    this.terrain = createTerrainModel(this.scenario.terrainPreset);
    this.loadScenario(scenarioId, difficulty);
  }
  loadScenario(scenarioId, difficulty = this.difficulty) {
    this.difficulty = difficulty;
    this.scenario = getScenarioById(scenarioId);
    this.terrain = createTerrainModel(this.scenario.terrainPreset);
    this.reset();
  }
  reset() {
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
    if (init.nominalBrakingBurnKg !== void 0 && init.fuelMassKg > init.nominalBrakingBurnKg) {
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
  getScenario() {
    return this.scenario;
  }
  getTerrain() {
    return this.terrain;
  }
  getExecutivePoolState() {
    return this.alarms.getState();
  }
  setTimeWarp(warp) {
    const aglM = this.getAglM();
    if (warp > 1 && aglM < WARP_RESET_AGL_M) {
      this.timeWarp = 1;
      return;
    }
    this.timeWarp = warp;
  }
  resetTimeWarp() {
    this.timeWarp = 1;
  }
  setControlInput(partial) {
    const prevManual = this.control.manualThrottle;
    this.control = { ...this.control, ...partial };
    const hasStickInput = Math.abs(this.control.acaPitch) > 0.05 || Math.abs(this.control.acaRoll) > 0.05 || Math.abs(this.control.acaYaw) > 0.05 || Math.abs(this.control.ttcaSurge) > 0.05 || Math.abs(this.control.ttcaStrafe) > 0.05 || this.control.attHoldRequested || this.control.engineStopRequested || this.control.manualThrottle !== null && this.control.manualThrottle !== prevManual;
    if (hasStickInput) {
      this.resetTimeWarp();
    }
    if (this.control.engineStopRequested && !this.engineCutoff) {
      this.triggerEngineStop();
    }
    if (this.control.attHoldRequested && (this.mode === "P64" || this.mode === "P65")) {
      this.requestAttHold();
    }
    if (this.control.manualThrottle !== null && this.mode !== "P67" && this.mode !== "P68" && this.mode !== "P00" && this.outcome === "ACTIVE") {
      this.enterManualThrottleP67(this.control.manualThrottle);
    }
    if (this.mode === "P64" && this.outcome === "ACTIVE") {
      const pitchEdge = Math.abs(this.control.acaPitch) > 0.3 && Math.abs(this.prevAcaPitch) <= 0.3;
      const rollEdge = Math.abs(this.control.acaRoll) > 0.3 && Math.abs(this.prevAcaRoll) <= 0.3;
      if (pitchEdge || rollEdge) {
        const deltaElev = pitchEdge ? this.control.acaPitch < 0 ? LPD_ELEV_STEP_DEG : -LPD_ELEV_STEP_DEG : 0;
        const deltaAzim = rollEdge ? this.control.acaRoll > 0 ? LPD_AZIM_STEP_DEG : -LPD_AZIM_STEP_DEG : 0;
        this.redesignateLpd(deltaElev, deltaAzim);
      }
    }
    this.prevAcaPitch = this.control.acaPitch;
    this.prevAcaRoll = this.control.acaRoll;
  }
  redesignateLpd(deltaElevDeg, deltaAzimDeg) {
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
  clickRod(deltaFps) {
    if (this.outcome !== "ACTIVE") {
      return;
    }
    this.resetTimeWarp();
    if (this.mode === "P64" || this.mode === "P65" || this.mode === "P67") {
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
  requestAttHold() {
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
  enterManualThrottleP67(initialThrottle) {
    if (this.outcome !== "ACTIVE") {
      return;
    }
    this.resetTimeWarp();
    this.manualThrottleCmd = initialThrottle !== void 0 ? Math.max(0, Math.min(1, initialThrottle)) : this.throttle;
    this.control.manualThrottle = this.manualThrottleCmd;
    this.switchMode("P67");
  }
  returnToAutoThrottleP66() {
    if (this.outcome !== "ACTIVE" || this.mode !== "P67") {
      return;
    }
    this.resetTimeWarp();
    this.control.manualThrottle = null;
    this.switchMode("P66");
    const currentFps = Math.round(this.velVerticalMs * FT_PER_M);
    this.targetVerticalVelFps = Math.max(ROD_MIN_FPS, Math.min(ROD_MAX_FPS, currentFps));
  }
  triggerEngineStop() {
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
  pressDskyKey(key) {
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
      this.emitCallout("ALDRIN", "V57 entered \u2014 Landing Radar updates incorporated.", "NORMAL", "pdi-radar");
    }
    if (effect.clearAlarms) {
      this.alarms.clearFailReg();
    }
    this.dsky.step(0, this.buildDskyTelemetry());
  }
  triggerExecutiveAlarm(code) {
    this.alarms.triggerExecutiveOverload(code);
    this.dsky.notifyAlarm();
    this.resetTimeWarp();
  }
  switchMode(nextMode) {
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
        "P64 approach phase \u2014 pitchover. Watch the LPD window.",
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
  advanceFrame(frameDtS) {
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
  stepSeconds(durationS) {
    const steps = Math.max(1, Math.round(durationS / DT_S));
    for (let i = 0; i < steps; i++) {
      this.step(DT_S);
    }
  }
  step(dt = DT_S) {
    if (this.outcome !== "ACTIVE") {
      this.dsky.step(dt, this.buildDskyTelemetry());
      return;
    }
    this.missionTimeS += dt;
    const aglM = this.getAglM();
    if (this.timeWarp > 1 && aglM < WARP_RESET_AGL_M) {
      this.resetTimeWarp();
    }
    if (DIFFICULTY_CONFIGS[this.difficulty].transientLrDropout && this.mode === "P64" && !this.commanderDropoutTriggered && aglM < 1200) {
      this.commanderDropoutTriggered = true;
      this.commanderDropoutTimerS = 2.5;
      this.lrLocked = false;
      this.emitCallout(
        "ALDRIN",
        "Transient Landing Radar dropout \u2014 ALT/VEL lights!",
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
    this.processScriptedEvents(aglM);
    const nominalVac = this.mode === "P64" ? 3 : 2;
    const nominalCore = this.mode === "P63" || this.mode === "P64" ? 4 : 3;
    this.alarms.step(dt, nominalVac, nominalCore);
    if (this.lrLocked && this.lrUpdatesEnabled && Math.abs(this.deltaAltBiasM) > 0.1) {
      this.deltaAltBiasM *= Math.exp(-dt * 1.4);
    }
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
        manualThrottleCmd: this.control.manualThrottle !== null ? this.control.manualThrottle : this.manualThrottleCmd,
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
    this.updateAttitude(dt, guidance.targetPitchRad, guidance.targetRollRad, guidance.targetYawRad);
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
    const { tDr, tVert, tCr } = computeThrustUnitVector(this.pitchRad, this.rollRad, this.yawRad);
    const gEff = computeEffectiveGravityMs2(
      this.altitudeM,
      this.velDownrangeMs,
      this.velCrossrangeMs
    );
    let rcsAccelDr = 0;
    let rcsAccelCr = 0;
    if ((this.mode === "P66" || this.mode === "P67") && this.rcsFuelKg > 0 && (Math.abs(this.control.ttcaSurge) > 0.05 || Math.abs(this.control.ttcaStrafe) > 0.05)) {
      const surge = Math.max(-1, Math.min(1, this.control.ttcaSurge));
      const strafe = Math.max(-1, Math.min(1, this.control.ttcaStrafe));
      const cosY = Math.cos(this.yawRad);
      const sinY = Math.sin(this.yawRad);
      const fSurge = surge * TTCA_TRANSLATION_THRUST_N / totalMassKg;
      const fStrafe = strafe * TTCA_TRANSLATION_THRUST_N / totalMassKg;
      rcsAccelDr = fSurge * cosY - fStrafe * sinY;
      rcsAccelCr = fSurge * sinY + fStrafe * cosY;
      const activeAxes = (Math.abs(surge) > 0.05 ? 1 : 0) + (Math.abs(strafe) > 0.05 ? 1 : 0);
      this.rcsFuelKg = Math.max(0, this.rcsFuelKg - activeAxes * RCS_BURN_RATE_KG_S * dt);
    }
    const aDr = thrustN * tDr / totalMassKg + rcsAccelDr;
    const aCr = thrustN * tCr / totalMassKg + rcsAccelCr;
    const aVert = thrustN * tVert / totalMassKg - gEff;
    if (!this.footpadContacted) {
      this.velDownrangeMs += aDr * dt;
      this.velCrossrangeMs += aCr * dt;
      this.velVerticalMs += aVert * dt;
      this.downrangeM += this.velDownrangeMs * dt;
      this.crossrangeM += this.velCrossrangeMs * dt;
      this.altitudeM += this.velVerticalMs * dt;
    }
    const postAglM = this.getAglM();
    if (this.fuelMassKg <= 0 && postAglM > 15 && !this.footpadContacted) {
      this.outcome = "FUEL_EXHAUSTED";
      this.score = 0;
      this.debriefReason = "DPS propellant exhausted at altitude prior to touchdown.";
      this.emitCallout("HOUSTON", "Propellant exhausted \u2014 abort! Tanks dry.", "HIGH", "apollo11-descent");
      this.dsky.step(dt, this.buildDskyTelemetry());
      return;
    }
    if (!this.contactLight && postAglM <= PROBE_LENGTH_M) {
      this.contactLight = true;
      this.contactLightTimeS = this.missionTimeS;
      this.emitCallout("ALDRIN", "Contact light!", "HIGH", "touchdown-p68");
    }
    if (!this.footpadContacted && postAglM <= FOOTPAD_CONTACT_AGL_M) {
      this.footpadContacted = true;
      this.footpadContactTimeS = this.missionTimeS;
      this.wasEngineRunningAtFootpad = !this.engineCutoff && this.fuelMassKg > 0;
      this.impactSinkMs = Math.max(0, -this.velVerticalMs);
      this.impactHorizMs = Math.hypot(this.velDownrangeMs, this.velCrossrangeMs);
      this.impactTiltDeg = Math.hypot(this.pitchRad, this.rollRad) * DEG_PER_RAD;
      this.impactThrottle = this.throttle;
      const groundH = this.terrain.getHeightM(this.downrangeM, this.crossrangeM);
      this.altitudeM = groundH;
      this.velVerticalMs = 0;
      this.velDownrangeMs = 0;
      this.velCrossrangeMs = 0;
      if (this.engineCutoff || this.fuelMassKg <= 0 || this.wasEngineRunningAtFootpad && this.impactThrottle > 0.5) {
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
        this.debriefReason = "DPS remained active >2.5 s after footpad contact, damaging engine skirt and tipping LM.";
        this.emitCallout("HOUSTON", "Engine left running after touchdown \u2014 tip-over!", "HIGH", "touchdown-p68");
      }
    }
    this.emitDynamicCallouts(postAglM);
    this.dsky.step(dt, this.buildDskyTelemetry());
  }
  updateAttitude(dt, autoPitchRad, autoRollRad, autoYawRad) {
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
        if (Math.abs(err) > ATT_HOLD_DEADBAND_RAD || Math.abs(this.pitchRateRadS) > 5e-3) {
          this.pitchRateRadS = err * 6;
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
        if (Math.abs(err) > ATT_HOLD_DEADBAND_RAD || Math.abs(this.rollRateRadS) > 5e-3) {
          this.rollRateRadS = err * 6;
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
        if (Math.abs(err) > ATT_HOLD_DEADBAND_RAD || Math.abs(this.yawRateRadS) > 5e-3) {
          this.yawRateRadS = err * 6;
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
  processScriptedEvents(aglM) {
    for (const evt of this.scenario.scriptedEvents) {
      if (this.firedEventIds.has(evt.id)) continue;
      const triggered = evt.triggerType === "AGL_BELOW_M" ? aglM <= evt.triggerValue : this.missionTimeS >= evt.triggerValue;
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
          evt.kind === "ALARM_1201" || evt.kind === "ALARM_1202" || evt.kind === "AUTO_THROTTLE_FAULT" ? "HIGH" : "NORMAL",
          evt.bookTopicId
        );
      }
    }
  }
  emitDynamicCallouts(aglM) {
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
    const altMilestones = [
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
  evaluateTouchdown() {
    const diffCfg = DIFFICULTY_CONFIGS[this.difficulty];
    const slopeDeg = this.terrain.getSlopeDeg(this.downrangeM, this.crossrangeM);
    const nearestBoulder = this.terrain.getNearestBoulder(this.downrangeM, this.crossrangeM);
    const boulderClear = nearestBoulder.distM > nearestBoulder.radiusM + BOULDER_CLEARANCE_MARGIN_M;
    const cutoffEndS = this.engineStopTimeS ?? this.missionTimeS;
    const cutoffDelayS = this.contactLightTimeS !== null ? Math.max(0, cutoffEndS - this.contactLightTimeS) : 0;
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
      this.emitCallout("HOUSTON", "Hard impact \u2014 landing gear exceeded!", "HIGH", "touchdown-p68");
      return;
    }
    if (this.impactHorizMs > diffCfg.maxSafeHorizMs) {
      this.outcome = "TIPPED_OVER";
      this.score = 0;
      this.debriefReason = `Excessive horizontal drift (${(this.impactHorizMs * FT_PER_M).toFixed(1)} ft/s) caused LM tip-over.`;
      this.emitCallout("HOUSTON", "Excessive lateral drift on touchdown \u2014 tip-over!", "HIGH", "touchdown-p68");
      return;
    }
    if (this.impactTiltDeg > diffCfg.maxSafeTiltDeg || slopeDeg > diffCfg.maxSafeSlopeDeg) {
      this.outcome = "TIPPED_OVER";
      this.score = 0;
      this.debriefReason = `Tilt (${this.impactTiltDeg.toFixed(1)} deg) or terrain slope (${slopeDeg.toFixed(1)} deg) exceeded stability envelope.`;
      this.emitCallout("HOUSTON", "Slope or tilt limit exceeded \u2014 tip-over!", "HIGH", "touchdown-p68");
      return;
    }
    if (this.impactThrottle > 0.5 && this.wasEngineRunningAtFootpad) {
      this.outcome = "TIPPED_OVER";
      this.score = 0;
      this.debriefReason = "Touchdown with >50% DPS thrust active caused skirt overpressure tip-over.";
      this.emitCallout("HOUSTON", "High-thrust skirt overpressure on touchdown \u2014 tip-over!", "HIGH", "touchdown-p68");
      return;
    }
    this.outcome = "LANDED_SAFE";
    this.switchMode("P68");
    const sinkPenalty = this.impactSinkMs / diffCfg.maxSafeSinkMs * 20;
    const horizPenalty = this.impactHorizMs / diffCfg.maxSafeHorizMs * 18;
    const tiltPenalty = this.impactTiltDeg / diffCfg.maxSafeTiltDeg * 12;
    const cutoffBonus = cutoffDelayS >= OPTIMAL_CUTOFF_MIN_S && cutoffDelayS <= OPTIMAL_CUTOFF_MAX_S && this.impactSinkMs <= 1.52 ? 10 : 0;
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
  emitCallout(speaker, text, priority, bookTopicId) {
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
  drainCallouts() {
    if (this.calloutQueue.length === 0) {
      return [];
    }
    const drained = this.calloutQueue;
    this.calloutQueue = [];
    return drained;
  }
  getAglM() {
    return this.altitudeM - this.terrain.getHeightM(this.downrangeM, this.crossrangeM);
  }
  getHoverSecondsRemaining() {
    const totalMassKg = LM_DRY_MASS_KG + this.fuelMassKg;
    const hoverBurnRateKgS = totalMassKg * G_LUNAR_HOVER_MS2 / DPS_EXHAUST_VEL_MS;
    return this.fuelMassKg / hoverBurnRateKgS;
  }
  buildDskyTelemetry() {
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
  getSnapshot() {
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
      fuelPercent: Math.max(0, Math.min(100, this.fuelMassKg / this.initialScenarioFuelKg * 100)),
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
};

// sim/src/render/lunarScene.ts
import * as THREE from "three";
var LPD_CAMERA_CANT_DEG = 24;
var LPD_CAMERA_FOV_DEG = 60;
var WINDOW_CANT_RAD = LPD_CAMERA_CANT_DEG * RAD_PER_DEG;
var EYE_OFFSET_RIGHT_M = -0.42;
var EYE_OFFSET_UP_M = 3;
var EYE_OFFSET_FWD_M = 0.85;
var SUN_ELEV_DEG = 10.8;
var SUN_AZIM_DEG = 165;
var SUN_ELEV_RAD = SUN_ELEV_DEG * RAD_PER_DEG;
var SUN_AZIM_RAD = SUN_AZIM_DEG * RAD_PER_DEG;
var SUN_TAN_ELEV = Math.tan(SUN_ELEV_RAD);
var SUN_DIR = new THREE.Vector3(
  Math.cos(SUN_ELEV_RAD) * Math.cos(SUN_AZIM_RAD),
  Math.sin(SUN_ELEV_RAD),
  Math.cos(SUN_ELEV_RAD) * Math.sin(SUN_AZIM_RAD)
).normalize();
var DUST_PARTICLE_COUNT = 720;
var DUST_STREAK_COUNT = 40;
function projectLpdAnglesToNdc(lpdElevationDeg, lpdAzimuthDeg, aspect) {
  const elevRad = lpdElevationDeg * RAD_PER_DEG;
  const azimRad = lpdAzimuthDeg * RAD_PER_DEG;
  const tanHalfFov = Math.tan(LPD_CAMERA_FOV_DEG * 0.5 * RAD_PER_DEG);
  const yNdc = Math.tan(WINDOW_CANT_RAD - elevRad) / tanHalfFov;
  const denom = Math.cos(WINDOW_CANT_RAD) + Math.tan(elevRad) * Math.sin(WINDOW_CANT_RAD);
  const safeDenom = Math.abs(denom) < 0.05 ? denom >= 0 ? 0.05 : -0.05 : denom;
  const xNdc = Math.tan(azimRad) / (Math.max(0.25, aspect) * tanHalfFov * safeDenom);
  return { xNdc, yNdc };
}
function createSeededRng2(seed) {
  let state = seed >>> 0;
  return () => {
    state = state + 1831565813 >>> 0;
    let t = Math.imul(state ^ state >>> 15, 1 | state);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function hash2D(ix, iz) {
  let h = Math.imul(ix, 374761393) + Math.imul(iz, 668265263) | 0;
  h = Math.imul(h ^ h >>> 13, 1274126177);
  return ((h ^ h >>> 16) >>> 0) / 4294967296;
}
function createRegolithTexture() {
  if (typeof document === "undefined") {
    return null;
  }
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return null;
  }
  const rng = createSeededRng2(196907201);
  const img = ctx.createImageData(size, size);
  const data = img.data;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const coarse = Math.sin(x / size * Math.PI * 6) * Math.cos(y / size * Math.PI * 6) * 8 + Math.sin((x + y) / size * Math.PI * 10) * 5;
      const grain = (rng() - 0.5) * 32;
      const val = Math.max(150, Math.min(255, Math.round(216 + coarse + grain)));
      data[idx] = val;
      data[idx + 1] = Math.max(145, val - 2);
      data[idx + 2] = Math.max(140, val - 6);
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  for (let i = 0; i < 420; i++) {
    const cx = rng() * size;
    const cy = rng() * size;
    const r = 1.2 + rng() * 5.8;
    ctx.fillStyle = `rgba(115, 112, 108, ${0.14 + rng() * 0.16})`;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(248, 245, 238, ${0.14 + rng() * 0.14})`;
    ctx.lineWidth = Math.max(0.8, r * 0.25);
    ctx.beginPath();
    ctx.arc(cx + r * 0.2, cy, r * 0.95, -Math.PI * 0.55, Math.PI * 0.55);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(42, 42);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
function createSoftRadialTexture(innerRgba, midRgba, outerRgba, size = 128) {
  if (typeof document === "undefined") {
    return null;
  }
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return null;
  }
  const half = size * 0.5;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, innerRgba);
  grad.addColorStop(0.45, midRgba);
  grad.addColorStop(1, outerRgba);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
function createDustVeilTexture() {
  if (typeof document === "undefined") {
    return null;
  }
  const w = 256;
  const h = 256;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return null;
  }
  const vGrad = ctx.createLinearGradient(0, 0, 0, h);
  vGrad.addColorStop(0, "rgba(182, 176, 165, 0.72)");
  vGrad.addColorStop(0.45, "rgba(198, 192, 180, 0.92)");
  vGrad.addColorStop(1, "rgba(216, 210, 196, 1.0)");
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, w, h);
  const rng = createSeededRng2(771969);
  for (let i = 0; i < 90; i++) {
    const x0 = w * (0.1 + rng() * 0.8);
    const y0 = h * (0.35 + rng() * 0.65);
    const angle = (rng() - 0.5) * Math.PI * 0.9;
    const len = 30 + rng() * 90;
    ctx.strokeStyle = `rgba(235, 229, 218, ${0.06 + rng() * 0.08})`;
    ctx.lineWidth = 2 + rng() * 6;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x0 + Math.cos(angle) * len, y0 + Math.sin(angle) * len * 0.35);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
function getPresetBaseTint(presetId) {
  switch (presetId) {
    case "tranquility-base":
      return { baseR: 0.45, baseG: 0.44, baseB: 0.42 };
    case "flat-mare":
      return { baseR: 0.44, baseG: 0.43, baseB: 0.42 };
    case "hadley-rille":
      return { baseR: 0.48, baseG: 0.47, baseB: 0.44 };
    case "fra-mauro":
      return { baseR: 0.52, baseG: 0.5, baseB: 0.46 };
  }
}
function createAngularBoulderGeometry() {
  const base = new THREE.DodecahedronGeometry(1, 1);
  const pos = base.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const qx = Math.round(v.x * 100);
    const qy = Math.round(v.y * 100);
    const qz = Math.round(v.z * 100);
    const n = hash2D(qx + qy * 37, qz * 73 + qy * 19);
    const scale = 0.78 + n * 0.42;
    v.multiplyScalar(scale);
    if (v.y < -0.35) {
      v.y = -0.35 + (v.y + 0.35) * 0.4;
    }
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  base.computeVertexNormals();
  return base;
}
var LunarScene = class {
  container = null;
  renderer = null;
  fallbackEl = null;
  webglActive = false;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(LPD_CAMERA_FOV_DEG, 1.5, 0.3, 19e4);
  lmBodyGroup = new THREE.Group();
  cockpitFrameGroup = new THREE.Group();
  terrainGroup = new THREE.Group();
  sunLight = null;
  ambientBounceLight = null;
  cockpitFillLight = null;
  starPoints = null;
  starMaterial = null;
  regolithTexture = null;
  dustSpriteTexture = null;
  dustVeilTexture = null;
  plumeGlowTexture = null;
  terrainGeometries = [];
  terrainMaterials = [];
  boulderMesh = null;
  boulderGeometry = null;
  boulderMaterial = null;
  lmShadowProxy = null;
  plumeGlowDisc = null;
  plumeGlowMaterial = null;
  dustPoints = null;
  dustPointsMaterial = null;
  dustParticleStates = [];
  dustStreaksGroup = new THREE.Group();
  dustStreakMeshes = [];
  dustStreakMaterial = null;
  dustStreakStates = [];
  dustVeilMesh = null;
  dustVeilMaterial = null;
  dustFog = new THREE.FogExp2(12104358, 0);
  frameGeometries = [];
  frameMaterials = [];
  terrain = null;
  lastSnapshot = null;
  lastMissionTimeS = 0;
  resizeObserver = null;
  windowResizeHandler = null;
  currentAspect = 1.5;
  tmpF0 = new THREE.Vector3();
  tmpU0 = new THREE.Vector3(0, 1, 0);
  tmpR0 = new THREE.Vector3();
  tmpFBody = new THREE.Vector3();
  tmpU1 = new THREE.Vector3();
  tmpUBody = new THREE.Vector3();
  tmpRBody = new THREE.Vector3();
  tmpZCam = new THREE.Vector3();
  tmpRotMat = new THREE.Matrix4();
  init(container, terrain) {
    this.dispose();
    this.container = container;
    this.terrain = terrain;
    this.scene.background = new THREE.Color(0);
    this.scene.fog = null;
    const width = Math.max(320, container.clientWidth || 960);
    const height = Math.max(200, container.clientHeight || 640);
    this.currentAspect = width / height;
    this.camera.aspect = this.currentAspect;
    this.camera.updateProjectionMatrix();
    try {
      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance"
      });
      const gl = renderer.getContext();
      if (!gl) {
        renderer.dispose();
        throw new Error("WebGL context unavailable");
      }
      renderer.setPixelRatio(Math.min(2, typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1));
      renderer.setSize(width, height, false);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.display = "block";
      container.appendChild(renderer.domElement);
      this.renderer = renderer;
      this.webglActive = true;
    } catch {
      this.renderer = null;
      this.webglActive = false;
      if (typeof document !== "undefined") {
        const fallback = document.createElement("div");
        fallback.style.width = "100%";
        fallback.style.height = "100%";
        fallback.style.background = "#050608";
        fallback.dataset.webglFallback = "true";
        container.appendChild(fallback);
        this.fallbackEl = fallback;
      }
    }
    this.regolithTexture = createRegolithTexture();
    this.dustSpriteTexture = createSoftRadialTexture(
      "rgba(225, 220, 210, 0.9)",
      "rgba(195, 190, 180, 0.45)",
      "rgba(180, 175, 165, 0.0)"
    );
    this.dustVeilTexture = createDustVeilTexture();
    this.plumeGlowTexture = createSoftRadialTexture(
      "rgba(255, 210, 155, 0.55)",
      "rgba(235, 185, 130, 0.18)",
      "rgba(200, 160, 120, 0.0)"
    );
    this.setupLighting();
    this.setupStarfield();
    this.setupLmAndCockpit();
    this.setupDustAndPlume();
    this.scene.add(this.terrainGroup);
    this.setTerrain(terrain);
    this.observeResize(container);
    if (this.lastSnapshot) {
      this.update(this.lastSnapshot);
    } else {
      this.applyPose(0, 91.4, 0, 0, 0, 0);
      this.renderFrame();
    }
  }
  setTerrain(terrain) {
    this.terrain = terrain;
    this.disposeTerrainResources();
    this.buildTerrainMeshes(terrain);
    this.buildBoulderInstances(terrain);
    if (this.lastSnapshot) {
      this.update(this.lastSnapshot);
    } else {
      this.renderFrame();
    }
  }
  update(snapshot) {
    this.lastSnapshot = snapshot;
    if (!this.terrain) {
      return;
    }
    const dt = Math.max(4e-3, Math.min(0.1, snapshot.missionTimeS - this.lastMissionTimeS || 0.016));
    this.lastMissionTimeS = snapshot.missionTimeS;
    this.applyPose(
      snapshot.downrangeM,
      snapshot.altitudeM,
      snapshot.crossrangeM,
      snapshot.pitchRad,
      snapshot.rollRad,
      snapshot.yawRad
    );
    const groundH = this.terrain.getHeightM(snapshot.downrangeM, snapshot.crossrangeM);
    if (this.sunLight) {
      const shadowsOn = snapshot.aglM < 1200;
      this.sunLight.castShadow = shadowsOn;
      this.sunLight.target.position.set(snapshot.downrangeM, groundH, snapshot.crossrangeM);
      this.sunLight.position.copy(this.sunLight.target.position).addScaledVector(SUN_DIR, 480);
      this.sunLight.target.updateMatrixWorld();
    }
    if (this.lmShadowProxy) {
      this.lmShadowProxy.visible = snapshot.aglM < 90;
      this.lmShadowProxy.position.set(snapshot.downrangeM, snapshot.altitudeM + 2.4, snapshot.crossrangeM);
      this.lmShadowProxy.rotation.set(0, -snapshot.yawRad, 0);
    }
    if (this.starPoints && this.starMaterial) {
      this.starPoints.position.set(snapshot.downrangeM, snapshot.altitudeM, snapshot.crossrangeM);
      const glareDim = snapshot.dustDensity > 0.05 ? Math.max(0.05, 1 - snapshot.dustDensity) : 1;
      const pitchDim = snapshot.pitchRad < 0.25 ? 0.58 : 0.72;
      this.starMaterial.opacity = glareDim * pitchDim;
    }
    if (this.plumeGlowDisc && this.plumeGlowMaterial) {
      const activePlume = !snapshot.engineCutoff && snapshot.throttle > 0.08 && snapshot.aglM < 32;
      this.plumeGlowDisc.visible = activePlume;
      if (activePlume) {
        const altFade = Math.max(0, 1 - snapshot.aglM / 32);
        const radius = 5.5 + (1 - altFade) * 9;
        this.plumeGlowDisc.position.set(snapshot.downrangeM, groundH + 0.14, snapshot.crossrangeM);
        this.plumeGlowDisc.scale.set(radius, radius, 1);
        this.plumeGlowMaterial.opacity = Math.min(0.65, snapshot.throttle * 0.7 * altFade);
      }
    }
    this.updateDustEffects(snapshot, groundH, dt);
    this.renderFrame();
  }
  isWebGLActive() {
    return this.webglActive;
  }
  resize(width, height) {
    const w = Math.max(1, Math.floor(width));
    const h = Math.max(1, Math.floor(height));
    this.currentAspect = w / h;
    this.camera.aspect = this.currentAspect;
    this.camera.updateProjectionMatrix();
    if (this.renderer) {
      this.renderer.setSize(w, h, false);
    }
    this.updateWindowFrameAspect();
    this.renderFrame();
  }
  dispose() {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    if (this.windowResizeHandler && typeof window !== "undefined") {
      window.removeEventListener("resize", this.windowResizeHandler);
      this.windowResizeHandler = null;
    }
    this.disposeTerrainResources();
    for (const g of this.frameGeometries) {
      g.dispose();
    }
    this.frameGeometries = [];
    for (const m of this.frameMaterials) {
      m.dispose();
    }
    this.frameMaterials = [];
    if (this.starPoints) {
      this.starPoints.geometry.dispose();
      this.scene.remove(this.starPoints);
      this.starPoints = null;
    }
    if (this.starMaterial) {
      this.starMaterial.dispose();
      this.starMaterial = null;
    }
    if (this.lmShadowProxy) {
      this.lmShadowProxy.geometry.dispose();
      this.lmShadowProxy.material.dispose();
      this.scene.remove(this.lmShadowProxy);
      this.lmShadowProxy = null;
    }
    if (this.plumeGlowDisc) {
      this.plumeGlowDisc.geometry.dispose();
      this.scene.remove(this.plumeGlowDisc);
      this.plumeGlowDisc = null;
    }
    if (this.plumeGlowMaterial) {
      this.plumeGlowMaterial.dispose();
      this.plumeGlowMaterial = null;
    }
    if (this.dustPoints) {
      this.dustPoints.geometry.dispose();
      this.scene.remove(this.dustPoints);
      this.dustPoints = null;
    }
    if (this.dustPointsMaterial) {
      this.dustPointsMaterial.dispose();
      this.dustPointsMaterial = null;
    }
    for (const streak of this.dustStreakMeshes) {
      streak.geometry.dispose();
    }
    this.dustStreakMeshes = [];
    this.dustStreaksGroup.clear();
    this.scene.remove(this.dustStreaksGroup);
    if (this.dustStreakMaterial) {
      this.dustStreakMaterial.dispose();
      this.dustStreakMaterial = null;
    }
    if (this.dustVeilMesh) {
      this.dustVeilMesh.geometry.dispose();
      this.camera.remove(this.dustVeilMesh);
      this.dustVeilMesh = null;
    }
    if (this.dustVeilMaterial) {
      this.dustVeilMaterial.dispose();
      this.dustVeilMaterial = null;
    }
    if (this.regolithTexture) {
      this.regolithTexture.dispose();
      this.regolithTexture = null;
    }
    if (this.dustSpriteTexture) {
      this.dustSpriteTexture.dispose();
      this.dustSpriteTexture = null;
    }
    if (this.dustVeilTexture) {
      this.dustVeilTexture.dispose();
      this.dustVeilTexture = null;
    }
    if (this.plumeGlowTexture) {
      this.plumeGlowTexture.dispose();
      this.plumeGlowTexture = null;
    }
    if (this.sunLight) {
      this.scene.remove(this.sunLight.target);
      this.scene.remove(this.sunLight);
      this.sunLight.dispose();
      this.sunLight = null;
    }
    if (this.ambientBounceLight) {
      this.scene.remove(this.ambientBounceLight);
      this.ambientBounceLight.dispose();
      this.ambientBounceLight = null;
    }
    if (this.cockpitFillLight) {
      this.lmBodyGroup.remove(this.cockpitFillLight);
      this.cockpitFillLight.dispose();
      this.cockpitFillLight = null;
    }
    this.cockpitFrameGroup.clear();
    this.lmBodyGroup.clear();
    this.scene.remove(this.lmBodyGroup);
    this.scene.remove(this.terrainGroup);
    if (this.renderer) {
      const dom = this.renderer.domElement;
      if (dom.parentElement) {
        dom.parentElement.removeChild(dom);
      }
      this.renderer.dispose();
      this.renderer = null;
    }
    if (this.fallbackEl) {
      if (this.fallbackEl.parentElement) {
        this.fallbackEl.parentElement.removeChild(this.fallbackEl);
      }
      this.fallbackEl = null;
    }
    this.webglActive = false;
    this.container = null;
  }
  renderFrame() {
    if (this.renderer && this.webglActive) {
      this.renderer.render(this.scene, this.camera);
    }
  }
  observeResize(container) {
    if (typeof ResizeObserver !== "undefined") {
      this.resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const { width, height } = entry.contentRect;
          if (width > 0 && height > 0) {
            this.resize(width, height);
          }
        }
      });
      this.resizeObserver.observe(container);
    } else if (typeof window !== "undefined") {
      this.windowResizeHandler = () => {
        if (this.container) {
          this.resize(this.container.clientWidth || 960, this.container.clientHeight || 640);
        }
      };
      window.addEventListener("resize", this.windowResizeHandler);
    }
  }
  setupLighting() {
    const sun = new THREE.DirectionalLight(16775920, 3.05);
    sun.position.copy(SUN_DIR).multiplyScalar(500);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -160;
    sun.shadow.camera.right = 160;
    sun.shadow.camera.top = 160;
    sun.shadow.camera.bottom = -160;
    sun.shadow.camera.near = 40;
    sun.shadow.camera.far = 920;
    sun.shadow.bias = -8e-4;
    this.scene.add(sun);
    this.scene.add(sun.target);
    this.sunLight = sun;
    const hemi = new THREE.HemisphereLight(1448484, 3486511, 0.24);
    this.scene.add(hemi);
    this.ambientBounceLight = hemi;
  }
  setupStarfield() {
    const count = 950;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const rng = createSeededRng2(19690716);
    const radius = 155e3;
    for (let i = 0; i < count; i++) {
      const u = rng() * 2 - 1;
      const phi = rng() * Math.PI * 2;
      const sinTheta = Math.sqrt(Math.max(0, 1 - u * u));
      positions[i * 3] = radius * sinTheta * Math.cos(phi);
      positions[i * 3 + 1] = radius * u;
      positions[i * 3 + 2] = radius * sinTheta * Math.sin(phi);
      const brightness = 0.35 + Math.pow(rng(), 2.2) * 0.65;
      const tint = rng();
      colors[i * 3] = brightness * (tint > 0.8 ? 1 : 0.92);
      colors[i * 3 + 1] = brightness * 0.94;
      colors[i * 3 + 2] = brightness * (tint < 0.25 ? 1 : 0.9);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.PointsMaterial({
      size: 2.1,
      sizeAttenuation: false,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      fog: false
    });
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    this.scene.add(pts);
    this.starPoints = pts;
    this.starMaterial = mat;
  }
  setupLmAndCockpit() {
    this.lmBodyGroup.matrixAutoUpdate = false;
    this.scene.add(this.lmBodyGroup);
    this.camera.position.set(EYE_OFFSET_RIGHT_M, EYE_OFFSET_UP_M, -EYE_OFFSET_FWD_M);
    this.camera.rotation.order = "XYZ";
    this.camera.rotation.set(-WINDOW_CANT_RAD, 0, 0);
    this.lmBodyGroup.add(this.camera);
    const fill = new THREE.PointLight(7243161, 0.35, 6);
    fill.position.set(EYE_OFFSET_RIGHT_M + 0.15, EYE_OFFSET_UP_M - 0.15, -EYE_OFFSET_FWD_M + 0.25);
    this.lmBodyGroup.add(fill);
    this.cockpitFillLight = fill;
    this.camera.add(this.cockpitFrameGroup);
    this.buildCockpitWindowFrame();
    this.buildExteriorLmSilhouette();
    const proxyGeo = new THREE.CylinderGeometry(1.9, 2.2, 3.2, 8);
    const proxyMat = new THREE.MeshBasicMaterial({ color: 1118481 });
    proxyMat.colorWrite = false;
    proxyMat.depthWrite = false;
    const proxy = new THREE.Mesh(proxyGeo, proxyMat);
    proxy.castShadow = true;
    proxy.receiveShadow = false;
    proxy.visible = false;
    this.scene.add(proxy);
    this.lmShadowProxy = proxy;
  }
  buildCockpitWindowFrame() {
    const frameMat = new THREE.MeshStandardMaterial({
      color: 1513756,
      roughness: 0.78,
      metalness: 0.35,
      emissive: 329224,
      fog: false
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 2764083,
      roughness: 0.6,
      metalness: 0.5,
      emissive: 526861,
      fog: false
    });
    this.frameMaterials.push(frameMat, trimMat);
    const zPos = -0.68;
    const addBar = (width, height, depth, x, y, z, rotZ, mat) => {
      const geo = new THREE.BoxGeometry(width, height, depth);
      this.frameGeometries.push(geo);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      mesh.rotation.z = rotZ;
      mesh.renderOrder = 20;
      this.cockpitFrameGroup.add(mesh);
      return mesh;
    };
    addBar(1.65, 0.14, 0.06, 0, 0.415, zPos, 0, frameMat);
    addBar(1.55, 0.012, 0.07, 0, 0.346, zPos + 0.01, 0, trimMat);
    addBar(1.65, 0.16, 0.08, 0, -0.41, zPos, 0, frameMat);
    addBar(1.55, 0.014, 0.09, 0, -0.332, zPos + 0.01, 0, trimMat);
    addBar(0.22, 0.92, 0.06, 0.58, 0, zPos, -0.05, frameMat);
    addBar(0.014, 0.72, 0.07, 0.475, 0, zPos + 0.01, -0.05, trimMat);
    addBar(0.26, 1.05, 0.06, -0.52, -0.01, zPos, 0.24, frameMat);
    addBar(0.014, 0.85, 0.07, -0.395, -0.01, zPos + 0.01, 0.24, trimMat);
    addBar(0.24, 0.28, 0.05, -0.46, 0.33, zPos - 0.01, 0.65, frameMat);
    this.updateWindowFrameAspect();
  }
  updateWindowFrameAspect() {
    const scaleX = Math.max(0.88, Math.min(1.38, this.currentAspect / 1.45));
    this.cockpitFrameGroup.scale.set(scaleX, 1, 1);
  }
  buildExteriorLmSilhouette() {
    const foilMat = new THREE.MeshStandardMaterial({
      color: 2369067,
      roughness: 0.55,
      metalness: 0.65
    });
    const nozzleMat = new THREE.MeshStandardMaterial({
      color: 1447964,
      roughness: 0.7,
      metalness: 0.5
    });
    this.frameMaterials.push(foilMat, nozzleMat);
    const podGroup = new THREE.Group();
    podGroup.position.set(-1.58, 1.88, -2.35);
    const podGeo = new THREE.BoxGeometry(0.34, 0.34, 0.42);
    this.frameGeometries.push(podGeo);
    const pod = new THREE.Mesh(podGeo, foilMat);
    podGroup.add(pod);
    const coneGeo = new THREE.ConeGeometry(0.09, 0.24, 10, 1, true);
    this.frameGeometries.push(coneGeo);
    const fwdNozzle = new THREE.Mesh(coneGeo, nozzleMat);
    fwdNozzle.rotation.x = -Math.PI * 0.5;
    fwdNozzle.position.set(0, 0, -0.28);
    podGroup.add(fwdNozzle);
    const downNozzle = new THREE.Mesh(coneGeo, nozzleMat);
    downNozzle.rotation.x = Math.PI;
    downNozzle.position.set(0, -0.26, 0);
    podGroup.add(downNozzle);
    const sideNozzle = new THREE.Mesh(coneGeo, nozzleMat);
    sideNozzle.rotation.z = Math.PI * 0.5;
    sideNozzle.position.set(-0.26, 0, 0);
    podGroup.add(sideNozzle);
    this.lmBodyGroup.add(podGroup);
    const legGeo = new THREE.CylinderGeometry(0.04, 0.05, 1.4, 8);
    this.frameGeometries.push(legGeo);
    const leg = new THREE.Mesh(legGeo, foilMat);
    leg.position.set(-1.55, 0.95, -2.15);
    leg.rotation.z = 0.28;
    leg.rotation.x = 0.22;
    this.lmBodyGroup.add(leg);
  }
  setupDustAndPlume() {
    const glowGeo = new THREE.PlaneGeometry(1, 1);
    glowGeo.rotateX(-Math.PI * 0.5);
    const glowMat = new THREE.MeshBasicMaterial({
      map: this.plumeGlowTexture,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const glow = new THREE.Mesh(glowGeo, glowMat);
    glow.visible = false;
    this.scene.add(glow);
    this.plumeGlowDisc = glow;
    this.plumeGlowMaterial = glowMat;
    const rng = createSeededRng2(20071969);
    const positions = new Float32Array(DUST_PARTICLE_COUNT * 3);
    this.dustParticleStates = [];
    for (let i = 0; i < DUST_PARTICLE_COUNT; i++) {
      const state = {
        angle: rng() * Math.PI * 2,
        radiusM: 1.5 + rng() * 60,
        heightOffsetM: 0.15 + rng() * 3.8,
        speedScale: 0.65 + rng() * 0.85,
        maxRadiusM: 48 + rng() * 44
      };
      this.dustParticleStates.push(state);
      positions[i * 3] = Math.cos(state.angle) * state.radiusM;
      positions[i * 3 + 1] = state.heightOffsetM;
      positions[i * 3 + 2] = Math.sin(state.angle) * state.radiusM;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 13222838,
      map: this.dustSpriteTexture,
      size: 3.4,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      fog: false
    });
    const pMesh = new THREE.Points(pGeo, pMat);
    pMesh.frustumCulled = false;
    pMesh.visible = false;
    this.scene.add(pMesh);
    this.dustPoints = pMesh;
    this.dustPointsMaterial = pMat;
    const streakMat = new THREE.MeshBasicMaterial({
      color: 13617596,
      map: this.dustSpriteTexture,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false
    });
    this.dustStreakMaterial = streakMat;
    this.dustStreakStates = [];
    this.dustStreakMeshes = [];
    for (let i = 0; i < DUST_STREAK_COUNT; i++) {
      const state = {
        angle: i / DUST_STREAK_COUNT * Math.PI * 2 + (rng() - 0.5) * 0.15,
        radiusM: 3 + rng() * 45,
        speedScale: 0.8 + rng() * 0.65,
        maxRadiusM: 52 + rng() * 26,
        baseScale: 0.7 + rng() * 0.8
      };
      this.dustStreakStates.push(state);
      const sGeo = new THREE.PlaneGeometry(1, 1);
      sGeo.rotateX(-Math.PI * 0.5);
      const mesh = new THREE.Mesh(sGeo, streakMat);
      mesh.rotation.y = -state.angle;
      this.dustStreaksGroup.add(mesh);
      this.dustStreakMeshes.push(mesh);
    }
    this.dustStreaksGroup.visible = false;
    this.scene.add(this.dustStreaksGroup);
    const veilGeo = new THREE.PlaneGeometry(4.2, 2.8);
    const veilMat = new THREE.MeshBasicMaterial({
      color: 13091253,
      map: this.dustVeilTexture,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      depthTest: false,
      fog: false
    });
    const veil = new THREE.Mesh(veilGeo, veilMat);
    veil.position.set(0, 0, -1.35);
    veil.renderOrder = 10;
    veil.visible = false;
    this.camera.add(veil);
    this.dustVeilMesh = veil;
    this.dustVeilMaterial = veilMat;
  }
  updateDustEffects(snapshot, groundH, dt) {
    const density = snapshot.dustDensity;
    if (density <= 2e-3) {
      this.scene.fog = null;
      if (this.dustPoints) this.dustPoints.visible = false;
      this.dustStreaksGroup.visible = false;
      if (this.dustVeilMesh) this.dustVeilMesh.visible = false;
      return;
    }
    this.dustFog.density = 3e-3 + 0.072 * Math.pow(density, 1.5);
    this.scene.fog = this.dustFog;
    const radialSpeedBase = 16 + 34 * Math.min(1, snapshot.throttle);
    const heightScale = Math.max(0.35, Math.min(1.4, snapshot.aglM / 12));
    if (this.dustPoints && this.dustPointsMaterial) {
      this.dustPoints.visible = true;
      this.dustPointsMaterial.opacity = Math.min(0.85, density * 0.92);
      this.dustPointsMaterial.size = 2.6 + density * 3.4;
      const posAttr = this.dustPoints.geometry.attributes.position;
      for (let i = 0; i < this.dustParticleStates.length; i++) {
        const st = this.dustParticleStates[i];
        st.radiusM += radialSpeedBase * st.speedScale * dt;
        if (st.radiusM > st.maxRadiusM) {
          st.radiusM = 1.5 + (st.radiusM - st.maxRadiusM) * 0.25;
        }
        const px = snapshot.downrangeM + Math.cos(st.angle) * st.radiusM;
        const pz = snapshot.crossrangeM + Math.sin(st.angle) * st.radiusM;
        const flareLift = 0.25 + st.radiusM / st.maxRadiusM * (2.6 * heightScale);
        const py = groundH + st.heightOffsetM * flareLift;
        posAttr.setXYZ(i, px, py, pz);
      }
      posAttr.needsUpdate = true;
    }
    if (this.dustStreakMaterial) {
      this.dustStreaksGroup.visible = true;
      this.dustStreakMaterial.opacity = Math.min(0.62, density * 0.68);
      for (let i = 0; i < this.dustStreakStates.length; i++) {
        const st = this.dustStreakStates[i];
        const mesh = this.dustStreakMeshes[i];
        st.radiusM += radialSpeedBase * 1.15 * st.speedScale * dt;
        if (st.radiusM > st.maxRadiusM) {
          st.radiusM = 2 + (st.radiusM - st.maxRadiusM) * 0.2;
        }
        const sx = snapshot.downrangeM + Math.cos(st.angle) * st.radiusM;
        const sz = snapshot.crossrangeM + Math.sin(st.angle) * st.radiusM;
        const sy = groundH + 0.35 + st.radiusM / st.maxRadiusM * 1.9;
        mesh.position.set(sx, sy, sz);
        const streakLen = (6.5 + 10.5 * density) * st.baseScale;
        const streakWidth = (1.8 + 2.4 * density) * st.baseScale;
        mesh.scale.set(streakLen, 1, streakWidth);
      }
    }
    if (this.dustVeilMesh && this.dustVeilMaterial) {
      this.dustVeilMesh.visible = true;
      this.dustVeilMaterial.opacity = Math.min(0.9, Math.pow(density / 0.92, 1.35) * 0.86);
    }
  }
  applyPose(downrangeM, altitudeM, crossrangeM, pitchRad, rollRad, yawRad) {
    const cosY = Math.cos(yawRad);
    const sinY = Math.sin(yawRad);
    const cosP = Math.cos(pitchRad);
    const sinP = Math.sin(pitchRad);
    const cosR = Math.cos(rollRad);
    const sinR = Math.sin(rollRad);
    this.tmpF0.set(cosY, 0, sinY);
    this.tmpR0.set(-sinY, 0, cosY);
    this.tmpFBody.copy(this.tmpF0).multiplyScalar(cosP).addScaledVector(this.tmpU0, sinP);
    this.tmpU1.copy(this.tmpF0).multiplyScalar(-sinP).addScaledVector(this.tmpU0, cosP);
    this.tmpUBody.copy(this.tmpU1).multiplyScalar(cosR).addScaledVector(this.tmpR0, sinR);
    this.tmpRBody.copy(this.tmpR0).multiplyScalar(cosR).addScaledVector(this.tmpU1, -sinR);
    this.tmpZCam.copy(this.tmpFBody).negate();
    this.tmpRotMat.makeBasis(this.tmpRBody, this.tmpUBody, this.tmpZCam);
    this.tmpRotMat.setPosition(downrangeM, altitudeM, crossrangeM);
    this.lmBodyGroup.matrix.copy(this.tmpRotMat);
    this.lmBodyGroup.matrixWorldNeedsUpdate = true;
  }
  buildTerrainMeshes(terrain) {
    const tint = getPresetBaseTint(terrain.presetId);
    const craters = terrain.getCraters();
    const evaluateCraterShadeTint = (x, z) => {
      let delta = 0;
      for (let i = 0; i < craters.length; i++) {
        const c = craters[i];
        const d = Math.hypot(x - c.xDr, z - c.zCr);
        if (d > c.radiusM * 1.45) continue;
        const rn = d / c.radiusM;
        if (rn < 0.72) {
          delta -= 0.08 * (1 - rn / 0.72);
        } else if (rn <= 1.2) {
          delta += 0.14 * (1 - Math.abs(rn - 1) / 0.28);
        }
      }
      return delta;
    };
    const t1MinDr = -640;
    const t1MaxDr = 520;
    const t1MinCr = -400;
    const t1MaxCr = 400;
    const t1Step = 4;
    const t1Cols = Math.round((t1MaxDr - t1MinDr) / t1Step) + 1;
    const t1Rows = Math.round((t1MaxCr - t1MinCr) / t1Step) + 1;
    const t1Count = t1Cols * t1Rows;
    const t1Heights = new Float32Array(t1Count);
    for (let r = 0; r < t1Rows; r++) {
      const z = t1MinCr + r * t1Step;
      for (let c = 0; c < t1Cols; c++) {
        const x = t1MinDr + c * t1Step;
        t1Heights[r * t1Cols + c] = terrain.getHeightM(x, z);
      }
    }
    const t1Pos = new Float32Array(t1Count * 3);
    const t1Norm = new Float32Array(t1Count * 3);
    const t1Uv = new Float32Array(t1Count * 2);
    const t1Col = new Float32Array(t1Count * 3);
    const normalVec = new THREE.Vector3();
    const sunHorizLen = Math.hypot(SUN_DIR.x, SUN_DIR.z);
    const sunHx = SUN_DIR.x / sunHorizLen;
    const sunHz = SUN_DIR.z / sunHorizLen;
    const shadowStepDists = [8, 20, 42, 78, 130];
    const sampleT1Height = (x, z) => {
      if (x < t1MinDr || x > t1MaxDr || z < t1MinCr || z > t1MaxCr) {
        return terrain.getHeightM(x, z);
      }
      const fc = (x - t1MinDr) / t1Step;
      const fr = (z - t1MinCr) / t1Step;
      const c0 = Math.min(t1Cols - 1, Math.max(0, Math.round(fc)));
      const r0 = Math.min(t1Rows - 1, Math.max(0, Math.round(fr)));
      return t1Heights[r0 * t1Cols + c0];
    };
    for (let r = 0; r < t1Rows; r++) {
      const z = t1MinCr + r * t1Step;
      const rPrev = Math.max(0, r - 1);
      const rNext = Math.min(t1Rows - 1, r + 1);
      const dzSpan = (rNext - rPrev) * t1Step;
      for (let c = 0; c < t1Cols; c++) {
        const x = t1MinDr + c * t1Step;
        const idx = r * t1Cols + c;
        const h = t1Heights[idx];
        t1Pos[idx * 3] = x;
        t1Pos[idx * 3 + 1] = h;
        t1Pos[idx * 3 + 2] = z;
        const cPrev = Math.max(0, c - 1);
        const cNext = Math.min(t1Cols - 1, c + 1);
        const dxSpan = (cNext - cPrev) * t1Step;
        const dhDx = (t1Heights[r * t1Cols + cNext] - t1Heights[r * t1Cols + cPrev]) / dxSpan;
        const dhDz = (t1Heights[rNext * t1Cols + c] - t1Heights[rPrev * t1Cols + c]) / dzSpan;
        normalVec.set(-dhDx, 1, -dhDz).normalize();
        t1Norm[idx * 3] = normalVec.x;
        t1Norm[idx * 3 + 1] = normalVec.y;
        t1Norm[idx * 3 + 2] = normalVec.z;
        t1Uv[idx * 2] = (x - t1MinDr) / 140;
        t1Uv[idx * 2 + 1] = (z - t1MinCr) / 140;
        let shadowOcc = 0;
        for (let s = 0; s < shadowStepDists.length; s++) {
          const d = shadowStepDists[s];
          const rayH = sampleT1Height(x + sunHx * d, z + sunHz * d);
          const diff = rayH - (h + d * SUN_TAN_ELEV);
          if (diff > 0) {
            shadowOcc = Math.max(shadowOcc, Math.min(1, diff / 2.2));
          }
        }
        const shadeMult = 1 - shadowOcc * 0.78;
        const craterTint = evaluateCraterShadeTint(x, z);
        const microVar = (hash2D(c, r) - 0.5) * 0.045;
        const elevShade = terrain.presetId === "hadley-rille" ? Math.max(-0.1, Math.min(0.16, h * 8e-4)) : 0;
        t1Col[idx * 3] = Math.max(0.06, Math.min(0.95, (tint.baseR + craterTint + microVar + elevShade) * shadeMult));
        t1Col[idx * 3 + 1] = Math.max(0.06, Math.min(0.95, (tint.baseG + craterTint + microVar + elevShade) * shadeMult));
        t1Col[idx * 3 + 2] = Math.max(0.06, Math.min(0.95, (tint.baseB + craterTint + microVar + elevShade) * shadeMult));
      }
    }
    const t1Indices = new Uint32Array((t1Cols - 1) * (t1Rows - 1) * 6);
    let ptr = 0;
    for (let r = 0; r < t1Rows - 1; r++) {
      for (let c = 0; c < t1Cols - 1; c++) {
        const a = r * t1Cols + c;
        const b = a + 1;
        const d = (r + 1) * t1Cols + c;
        const e = d + 1;
        t1Indices[ptr++] = a;
        t1Indices[ptr++] = d;
        t1Indices[ptr++] = b;
        t1Indices[ptr++] = b;
        t1Indices[ptr++] = d;
        t1Indices[ptr++] = e;
      }
    }
    const t1Geo = new THREE.BufferGeometry();
    t1Geo.setAttribute("position", new THREE.BufferAttribute(t1Pos, 3));
    t1Geo.setAttribute("normal", new THREE.BufferAttribute(t1Norm, 3));
    t1Geo.setAttribute("uv", new THREE.BufferAttribute(t1Uv, 2));
    t1Geo.setAttribute("color", new THREE.BufferAttribute(t1Col, 3));
    t1Geo.setIndex(new THREE.BufferAttribute(t1Indices, 1));
    const t1Mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: this.regolithTexture,
      roughness: 0.97,
      metalness: 0
    });
    const t1Mesh = new THREE.Mesh(t1Geo, t1Mat);
    t1Mesh.receiveShadow = true;
    t1Mesh.castShadow = false;
    this.terrainGroup.add(t1Mesh);
    this.terrainGeometries.push(t1Geo);
    this.terrainMaterials.push(t1Mat);
    this.buildOuterTier(
      terrain,
      tint,
      -9e3,
      3e3,
      -4e3,
      4e3,
      80,
      { minDr: t1MinDr + 16, maxDr: t1MaxDr - 16, minCr: t1MinCr + 16, maxCr: t1MaxCr - 16 },
      { minDr: t1MinDr, maxDr: t1MaxDr, minCr: t1MinCr, maxCr: t1MaxCr },
      0.5,
      false
    );
    this.buildOuterTier(
      terrain,
      tint,
      -75e3,
      145e3,
      -11e4,
      11e4,
      2e3,
      { minDr: -8600, maxDr: 2600, minCr: -3600, maxCr: 3600 },
      { minDr: -9e3, maxDr: 3e3, minCr: -4e3, maxCr: 4e3 },
      3.5,
      true
    );
  }
  buildOuterTier(terrain, tint, minDr, maxDr, minCr, maxCr, step, holeBounds, collarBounds, collarDropM, applyCurvature) {
    const cols = Math.round((maxDr - minDr) / step) + 1;
    const rows = Math.round((maxCr - minCr) / step) + 1;
    const count = cols * rows;
    const heights = new Float32Array(count);
    for (let r = 0; r < rows; r++) {
      const z = minCr + r * step;
      for (let c = 0; c < cols; c++) {
        const x = minDr + c * step;
        let h = terrain.getHeightM(x, z);
        if (applyCurvature) {
          const dist = Math.hypot(x, z);
          if (dist > 4e3) {
            const dCurve = dist - 4e3;
            h -= dCurve * dCurve / (2 * R_MOON);
          }
          const macro = Math.sin(x * 28e-5 + 0.5) * Math.cos(z * 31e-5) * 14 + Math.sin((x - z) * 75e-5) * 6;
          h += macro;
        }
        if (x > collarBounds.minDr && x < collarBounds.maxDr && z > collarBounds.minCr && z < collarBounds.maxCr) {
          h -= collarDropM;
        }
        heights[r * cols + c] = h;
      }
    }
    const pos = new Float32Array(count * 3);
    const norm = new Float32Array(count * 3);
    const uv = new Float32Array(count * 2);
    const col = new Float32Array(count * 3);
    const normalVec = new THREE.Vector3();
    for (let r = 0; r < rows; r++) {
      const z = minCr + r * step;
      const rPrev = Math.max(0, r - 1);
      const rNext = Math.min(rows - 1, r + 1);
      const dzSpan = (rNext - rPrev) * step;
      for (let c = 0; c < cols; c++) {
        const x = minDr + c * step;
        const idx = r * cols + c;
        const h = heights[idx];
        pos[idx * 3] = x;
        pos[idx * 3 + 1] = h;
        pos[idx * 3 + 2] = z;
        const cPrev = Math.max(0, c - 1);
        const cNext = Math.min(cols - 1, c + 1);
        const dxSpan = (cNext - cPrev) * step;
        const dhDx = (heights[r * cols + cNext] - heights[r * cols + cPrev]) / dxSpan;
        const dhDz = (heights[rNext * cols + c] - heights[rPrev * cols + c]) / dzSpan;
        normalVec.set(-dhDx, 1, -dhDz).normalize();
        norm[idx * 3] = normalVec.x;
        norm[idx * 3 + 1] = normalVec.y;
        norm[idx * 3 + 2] = normalVec.z;
        uv[idx * 2] = (x - minDr) / (applyCurvature ? 2400 : 180);
        uv[idx * 2 + 1] = (z - minCr) / (applyCurvature ? 2400 : 180);
        const mareShade = (hash2D(c * 3 + 7, r * 3 + 11) - 0.5) * 0.055 + Math.sin(x * 18e-5) * Math.cos(z * 22e-5) * 0.04;
        col[idx * 3] = Math.max(0.08, Math.min(0.9, tint.baseR + mareShade));
        col[idx * 3 + 1] = Math.max(0.08, Math.min(0.9, tint.baseG + mareShade));
        col[idx * 3 + 2] = Math.max(0.08, Math.min(0.9, tint.baseB + mareShade));
      }
    }
    const indices = [];
    for (let r = 0; r < rows - 1; r++) {
      const zMid = minCr + (r + 0.5) * step;
      for (let c = 0; c < cols - 1; c++) {
        const xMid = minDr + (c + 0.5) * step;
        if (xMid > holeBounds.minDr && xMid < holeBounds.maxDr && zMid > holeBounds.minCr && zMid < holeBounds.maxCr) {
          continue;
        }
        const a = r * cols + c;
        const b = a + 1;
        const d = (r + 1) * cols + c;
        const e = d + 1;
        indices.push(a, d, b, b, d, e);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("normal", new THREE.BufferAttribute(norm, 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    geo.setIndex(indices);
    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: this.regolithTexture,
      roughness: 0.98,
      metalness: 0
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = !applyCurvature;
    mesh.castShadow = false;
    this.terrainGroup.add(mesh);
    this.terrainGeometries.push(geo);
    this.terrainMaterials.push(mat);
  }
  buildBoulderInstances(terrain) {
    const boulders = terrain.getBoulders();
    if (boulders.length === 0) {
      return;
    }
    const geo = createAngularBoulderGeometry();
    const mat = new THREE.MeshStandardMaterial({
      color: 16777215,
      map: this.regolithTexture,
      roughness: 0.94,
      metalness: 0.03
    });
    const mesh = new THREE.InstancedMesh(geo, mat, boulders.length);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    for (let i = 0; i < boulders.length; i++) {
      const b = boulders[i];
      const groundH = terrain.getHeightM(b.xDr, b.zCr);
      dummy.position.set(b.xDr, groundH + b.heightM * 0.28, b.zCr);
      const yaw = hash2D(i * 13, 7) * Math.PI * 2;
      const tiltX = (hash2D(i * 17, 19) - 0.5) * 0.45;
      const tiltZ = (hash2D(i * 23, 29) - 0.5) * 0.45;
      dummy.rotation.set(tiltX, yaw, tiltZ);
      const sx = b.radiusM * (0.85 + hash2D(i, 31) * 0.3);
      const sz = b.radiusM * (0.85 + hash2D(i, 41) * 0.3);
      dummy.scale.set(sx, b.heightM, sz);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      const tone = 0.48 + hash2D(i, 53) * 0.24;
      color.setRGB(tone, tone * 0.98, tone * 0.94);
      mesh.setColorAt(i, color);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
    this.terrainGroup.add(mesh);
    this.boulderMesh = mesh;
    this.boulderGeometry = geo;
    this.boulderMaterial = mat;
  }
  disposeTerrainResources() {
    if (this.boulderMesh) {
      this.terrainGroup.remove(this.boulderMesh);
      this.boulderMesh = null;
    }
    if (this.boulderGeometry) {
      this.boulderGeometry.dispose();
      this.boulderGeometry = null;
    }
    if (this.boulderMaterial) {
      this.boulderMaterial.dispose();
      this.boulderMaterial = null;
    }
    this.terrainGroup.clear();
    for (const g of this.terrainGeometries) {
      g.dispose();
    }
    this.terrainGeometries = [];
    for (const m of this.terrainMaterials) {
      m.dispose();
    }
    this.terrainMaterials = [];
  }
};
function createLunarScene() {
  return new LunarScene();
}

// sim/src/ui/controls.ts
var CockpitControls = class {
  callbacks;
  pressedCodes = /* @__PURE__ */ new Set();
  pressedPads = /* @__PURE__ */ new Set();
  btnEngineStop;
  btnAttHold;
  btnLevelAssist;
  btnRodMinus;
  btnRodPlus;
  btnAutoThrottle;
  throttleSlider;
  acaRoleTag;
  ttcaModeTag;
  valRodFps;
  manualThrottleValue = null;
  lastSnapshot = null;
  padHoldLevel = false;
  keyDownHandler;
  keyUpHandler;
  blurHandler;
  constructor(callbacks, root = document) {
    this.callbacks = callbacks;
    this.btnEngineStop = this.mustEl(root, "btn-engine-stop");
    this.btnAttHold = this.mustEl(root, "btn-att-hold");
    this.btnLevelAssist = this.mustEl(root, "btn-level-assist");
    this.btnRodMinus = this.mustEl(root, "btn-rod-minus");
    this.btnRodPlus = this.mustEl(root, "btn-rod-plus");
    this.btnAutoThrottle = this.mustEl(root, "btn-auto-throttle");
    this.throttleSlider = this.mustEl(root, "slider-ttca-throttle");
    this.acaRoleTag = this.mustEl(root, "aca-role-tag");
    this.ttcaModeTag = this.mustEl(root, "ttca-mode-tag");
    this.valRodFps = this.mustEl(root, "val-rod-fps");
    this.bindButtons(root);
    this.keyDownHandler = (e) => this.handleKeyDown(e);
    this.keyUpHandler = (e) => this.handleKeyUp(e);
    this.blurHandler = () => this.releaseAllInputs();
    window.addEventListener("keydown", this.keyDownHandler);
    window.addEventListener("keyup", this.keyUpHandler);
    window.addEventListener("blur", this.blurHandler);
  }
  mustEl(root, id) {
    const el = root.getElementById(id);
    if (!el) {
      throw new Error(`Missing control DOM element #${id}`);
    }
    return el;
  }
  bindButtons(root) {
    this.btnEngineStop.addEventListener("click", () => {
      this.callbacks.onUserInteraction();
      this.callbacks.onEngineStop();
    });
    this.btnAttHold.addEventListener("click", () => {
      this.callbacks.onUserInteraction();
      this.callbacks.onAttHold();
    });
    this.btnRodPlus.addEventListener("click", () => {
      this.callbacks.onUserInteraction();
      this.callbacks.onRodClick(1);
    });
    this.btnRodMinus.addEventListener("click", () => {
      this.callbacks.onUserInteraction();
      this.callbacks.onRodClick(-1);
    });
    this.btnAutoThrottle.addEventListener("click", () => {
      this.callbacks.onUserInteraction();
      this.manualThrottleValue = null;
      this.callbacks.onReturnAutoThrottle();
    });
    const setLevelHold = (active) => {
      this.padHoldLevel = active;
      this.emitStickState();
    };
    this.btnLevelAssist.addEventListener("pointerdown", () => {
      this.callbacks.onUserInteraction();
      setLevelHold(true);
    });
    this.btnLevelAssist.addEventListener("pointerup", () => setLevelHold(false));
    this.btnLevelAssist.addEventListener("pointerleave", () => setLevelHold(false));
    this.btnLevelAssist.addEventListener("pointercancel", () => setLevelHold(false));
    this.throttleSlider.addEventListener("pointerdown", () => {
      this.callbacks.onUserInteraction();
      if (this.lastSnapshot && this.lastSnapshot.mode !== "P67") {
        const bumpless = Math.max(0.1, Math.min(1, this.lastSnapshot.throttle));
        this.manualThrottleValue = bumpless;
        this.throttleSlider.value = String(Math.round(bumpless * 100));
        this.callbacks.onEnterManualThrottle(bumpless);
      }
    });
    this.throttleSlider.addEventListener("input", () => {
      this.callbacks.onUserInteraction();
      const val = Math.max(0.1, Math.min(1, Number(this.throttleSlider.value) / 100));
      this.manualThrottleValue = val;
      this.callbacks.onControlChange({ manualThrottle: val });
    });
    const bindHoldPad = (selector, attr) => {
      const buttons = root.querySelectorAll(selector);
      buttons.forEach((btn) => {
        const action = btn.dataset[attr];
        if (!action) return;
        const id = `${attr}:${action}`;
        const press = (ev) => {
          ev.preventDefault();
          this.callbacks.onUserInteraction();
          this.pressedPads.add(id);
          btn.classList.add("is-pressed");
          this.emitStickState();
        };
        const release = () => {
          if (this.pressedPads.delete(id)) {
            btn.classList.remove("is-pressed");
            this.emitStickState();
          }
        };
        btn.addEventListener("pointerdown", press);
        btn.addEventListener("pointerup", release);
        btn.addEventListener("pointerleave", release);
        btn.addEventListener("pointercancel", release);
      });
    };
    bindHoldPad("[data-aca]", "aca");
    bindHoldPad("[data-ttca]", "ttca");
  }
  handleKeyDown(e) {
    if (this.callbacks.isModalBlockingKeys()) {
      return;
    }
    const code = e.code;
    const key = e.key;
    if (code === "ArrowUp" || code === "ArrowDown" || code === "ArrowLeft" || code === "ArrowRight" || code === "Space") {
      e.preventDefault();
    }
    this.callbacks.onUserInteraction();
    if (e.repeat) {
      return;
    }
    if (code === "Space") {
      this.callbacks.onEngineStop();
      return;
    }
    if (code === "KeyH") {
      this.callbacks.onAttHold();
      return;
    }
    if (code === "BracketRight" || code === "Equal" || key === "+") {
      this.callbacks.onRodClick(1);
      return;
    }
    if (code === "BracketLeft" || code === "Minus" || key === "-") {
      this.callbacks.onRodClick(-1);
      return;
    }
    if (code === "KeyR" || code === "KeyF") {
      if (this.lastSnapshot && this.lastSnapshot.mode !== "P67") {
        const bumpless = Math.max(0.1, Math.min(1, this.lastSnapshot.throttle));
        this.manualThrottleValue = bumpless;
        this.callbacks.onEnterManualThrottle(bumpless);
      }
    }
    this.pressedCodes.add(code);
    this.emitStickState();
  }
  handleKeyUp(e) {
    if (this.pressedCodes.delete(e.code)) {
      this.emitStickState();
    }
  }
  releaseAllInputs() {
    this.pressedCodes.clear();
    this.pressedPads.clear();
    this.padHoldLevel = false;
    this.emitStickState();
  }
  isPressed(codes, padId) {
    if (padId && this.pressedPads.has(padId)) {
      return true;
    }
    for (const c of codes) {
      if (this.pressedCodes.has(c)) {
        return true;
      }
    }
    return false;
  }
  emitStickState() {
    let acaPitch = 0;
    if (this.isPressed(["KeyW", "ArrowUp"], "aca:pitch-fwd")) acaPitch -= 1;
    if (this.isPressed(["KeyS", "ArrowDown"], "aca:pitch-back")) acaPitch += 1;
    let acaRoll = 0;
    if (this.isPressed(["KeyA", "ArrowLeft"], "aca:roll-left")) acaRoll -= 1;
    if (this.isPressed(["KeyD", "ArrowRight"], "aca:roll-right")) acaRoll += 1;
    let acaYaw = 0;
    if (this.isPressed(["KeyQ"], "aca:yaw-left")) acaYaw -= 1;
    if (this.isPressed(["KeyE"], "aca:yaw-right")) acaYaw += 1;
    let ttcaSurge = 0;
    if (this.isPressed(["KeyI"], "ttca:surge-fwd")) ttcaSurge += 1;
    if (this.isPressed(["KeyK"], "ttca:surge-back")) ttcaSurge -= 1;
    let ttcaStrafe = 0;
    if (this.isPressed(["KeyJ"], "ttca:strafe-left")) ttcaStrafe -= 1;
    if (this.isPressed(["KeyL"], "ttca:strafe-right")) ttcaStrafe += 1;
    const levelAssistRequested = this.padHoldLevel || this.pressedCodes.has("KeyX");
    this.callbacks.onControlChange({
      acaPitch,
      acaRoll,
      acaYaw,
      ttcaSurge,
      ttcaStrafe,
      levelAssistRequested
    });
  }
  stepFrame(dtS, snapshot) {
    this.lastSnapshot = snapshot;
    const rHeld = this.pressedCodes.has("KeyR");
    const fHeld = this.pressedCodes.has("KeyF");
    if ((rHeld || fHeld) && snapshot.outcome === "ACTIVE") {
      const base = this.manualThrottleValue ?? snapshot.throttle;
      const delta = ((rHeld ? 1 : 0) - (fHeld ? 1 : 0)) * 0.45 * dtS;
      const next = Math.max(0.1, Math.min(1, base + delta));
      this.manualThrottleValue = next;
      this.callbacks.onControlChange({ manualThrottle: next });
    } else if (snapshot.mode !== "P67") {
      this.manualThrottleValue = null;
    }
    this.updateUi(snapshot);
  }
  updateUi(snapshot) {
    const allowLevel = DIFFICULTY_CONFIGS[snapshot.difficulty].allowLevelAssist;
    this.btnLevelAssist.hidden = !allowLevel;
    this.btnAttHold.disabled = snapshot.mode !== "P64" && snapshot.mode !== "P65";
    if (snapshot.mode === "P64") {
      this.acaRoleTag.textContent = "REDESIG \xB10.5\xB0/\xB12\xB0";
    } else if (snapshot.mode === "P66" || snapshot.mode === "P67") {
      this.acaRoleTag.textContent = "ATT HOLD / RATE";
    } else {
      this.acaRoleTag.textContent = "PGNS AUTO";
    }
    const rodDisplayFps = snapshot.mode === "P66" ? snapshot.targetVerticalVelFps : Math.round(snapshot.velVerticalMs * FT_PER_M);
    this.valRodFps.textContent = `${rodDisplayFps >= 0 ? "+" : ""}${rodDisplayFps.toFixed(0)} ft/s`;
    const isManualP67 = snapshot.mode === "P67";
    this.ttcaModeTag.textContent = isManualP67 ? "P67 MANUAL" : "AUTO THR";
    this.btnAutoThrottle.disabled = !isManualP67;
    if (!isManualP67) {
      this.throttleSlider.value = String(Math.round(Math.max(0.1, snapshot.throttle) * 100));
    } else if (this.manualThrottleValue !== null) {
      this.throttleSlider.value = String(Math.round(this.manualThrottleValue * 100));
    }
  }
  dispose() {
    window.removeEventListener("keydown", this.keyDownHandler);
    window.removeEventListener("keyup", this.keyUpHandler);
    window.removeEventListener("blur", this.blurHandler);
  }
};

// sim/src/ui/dskyPanel.ts
var LAMP_IDS = [
  "compActy",
  "uplinkActy",
  "noAtt",
  "stby",
  "keyRel",
  "oprErr",
  "temp",
  "gimbalLock",
  "prog",
  "restart",
  "tracker",
  "alt",
  "vel"
];
var DskyPanel = class {
  progEl;
  verbEl;
  nounEl;
  r1El;
  r2El;
  r3El;
  lampEls;
  helpBadgeEl;
  helpTextEl;
  helpBtnEl;
  activeHelpTopicId = null;
  constructor(callbacks, root = document) {
    this.progEl = this.mustEl(root, "dsky-prog");
    this.verbEl = this.mustEl(root, "dsky-verb");
    this.nounEl = this.mustEl(root, "dsky-noun");
    this.r1El = this.mustEl(root, "dsky-r1");
    this.r2El = this.mustEl(root, "dsky-r2");
    this.r3El = this.mustEl(root, "dsky-r3");
    this.lampEls = /* @__PURE__ */ new Map();
    for (const lampKey of LAMP_IDS) {
      this.lampEls.set(lampKey, this.mustEl(root, `dsky-lamp-${lampKey}`));
    }
    this.helpBadgeEl = this.mustEl(root, "dsky-help-badge");
    this.helpTextEl = this.mustEl(root, "dsky-help-text");
    this.helpBtnEl = this.mustEl(root, "dsky-help-btn");
    this.helpBtnEl.addEventListener("click", () => {
      if (this.activeHelpTopicId) {
        callbacks.onOpenBookTopic(this.activeHelpTopicId);
      }
    });
    const keyButtons = root.querySelectorAll("[data-dsky-key]");
    keyButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.dskyKey;
        if (key) {
          callbacks.onKeyPress(key);
        }
      });
    });
  }
  mustEl(root, id) {
    const el = root.getElementById(id);
    if (!el) {
      throw new Error(`Missing DSKY DOM element #${id}`);
    }
    return el;
  }
  update(snapshot) {
    const { dsky } = snapshot;
    this.progEl.textContent = dsky.program;
    this.verbEl.textContent = dsky.verb;
    this.nounEl.textContent = dsky.noun;
    this.r1El.textContent = dsky.r1;
    this.r2El.textContent = dsky.r2;
    this.r3El.textContent = dsky.r3;
    this.verbEl.classList.toggle("is-flashing", dsky.lamps.vnFlash);
    this.nounEl.classList.toggle("is-flashing", dsky.lamps.vnFlash);
    for (const lampKey of LAMP_IDS) {
      const el = this.lampEls.get(lampKey);
      if (el) {
        el.classList.toggle("is-lit", dsky.lamps[lampKey]);
      }
    }
    this.updateContextualHelp(snapshot);
  }
  updateContextualHelp(snapshot) {
    const { dsky, activeAlarmOctal, mode, lrLocked, lrUpdatesEnabled } = snapshot;
    if (dsky.lamps.prog && activeAlarmOctal) {
      this.activeHelpTopicId = "alarm-1201-1202";
      const label = activeAlarmOctal === "01201" ? "1201 NO VAC" : "1202 NO CORE SETS";
      this.helpTextEl.textContent = `ALARM ${label}: Key V 0 5 N 0 9 ENTR, then RSET and KEY REL.`;
      this.helpBtnEl.textContent = "Why 1201/1202? (book/)";
      this.helpBadgeEl.hidden = false;
      return;
    }
    if (dsky.verb === "05" && dsky.noun === "09") {
      this.activeHelpTopicId = "dsky-workflows";
      this.helpTextEl.textContent = "V05N09 FAILREG displayed \u2014 press RSET to clear lamps, KEY REL to resume.";
      this.helpBtnEl.textContent = "DSKY Workflows (book/)";
      this.helpBadgeEl.hidden = false;
      return;
    }
    if (lrLocked && !lrUpdatesEnabled && mode === "P63") {
      this.activeHelpTopicId = "pdi-radar";
      this.helpTextEl.textContent = "Landing Radar locked \u2014 key V 5 7 ENTR to blend DELTAH updates.";
      this.helpBtnEl.textContent = "V57 & SERVICER (book/)";
      this.helpBadgeEl.hidden = false;
      return;
    }
    if (mode === "P64" && dsky.noun === "64") {
      this.activeHelpTopicId = "p64-lpd";
      this.helpTextEl.textContent = "V06N64 active \u2014 match R1 LPD angle on reticle; PRO or W/A/S/D to redesignate.";
      this.helpBtnEl.textContent = "P64 & LPD (book/)";
      this.helpBadgeEl.hidden = false;
      return;
    }
    this.activeHelpTopicId = null;
    this.helpBadgeEl.hidden = true;
  }
};

// sim/src/references/bookLinks.ts
var BOOK_TOPICS = [
  {
    id: "descent-overview",
    title: "Powered Descent State Machine (P63\u2013P68)",
    bookPath: "book/14 - Landing on the Moon/Chapter 14 - Landing on the Moon.md",
    summary: "Luminary099 partitioned the 12-minute lunar landing into numbered mission programs (P63 braking, P64 approach/LPD, P65 auto terminal, P66 semiautomatic ROD, P67 manual throttle, and P68 landing confirmation) dispatched via WCHPHASE and WCHVERT. Apollo 11 flew P63 -> P64 -> P66 -> P68.",
    references: ["REF-AGC-002", "REF-NASA-001", "REF-A11-001", "REF-A11-002"]
  },
  {
    id: "p63-braking",
    title: "P63 Braking, QUADGUID & Throttle Servo",
    bookPath: "book/14 - Landing on the Moon/P63 Braking Phase Guidance.md",
    summary: "During P63 (WCHPHASE = 0, BRAKQUAD), Luminary099 solved a quartic trajectory polynomial via Newton-Raphson root finder ROOTPSRS (TTF/8) and quadratic guidance law QUADGUID, commanding DPS full throttle (FLATOUT) and tapering into the 10%\u201360% throttleable band with WHERETO hysteresis near High Gate.",
    references: ["REF-AGC-002", "REF-A11-002", "REF-NASA-001"]
  },
  {
    id: "pdi-radar",
    title: "PDI, SERVICER & Landing Radar (V57)",
    bookPath: "book/14 - Landing on the Moon/Powered Descent Initiation and Landing Radar.md",
    summary: "Every 2.0 seconds, SERVICER (AVERAGE G) integrated PIPA accelerometer pulses and lunar gravity. Once the 4-beam Landing Radar locked onto the surface below ~39,000 ft, V06N68 R3 displayed DELTAH (~-2,900 ft on Apollo 11) until the crew keyed V57E to blend radar altitude and Doppler velocity into the inertial state.",
    references: ["REF-AGC-002", "REF-NASA-001", "REF-A11-002"]
  },
  {
    id: "p64-lpd",
    title: "P64 Approach & Landing Point Designator (V06N64)",
    bookPath: "book/14 - Landing on the Moon/P64 Approach Phase and Landing Point Designator.md",
    summary: "At High Gate (~7,500 ft), EXTLOGIC switched to P64 (WCHPHASE = 1, APPRQUAD). EXNORM pointed the Commander's window toward the landing target, V06N64 R1 displayed the LPD depression angle (LOOKANGL) and redesignation time, and discrete ACA clicks fired RUPT10 (PITFALL/REDESIG) to shift the aimpoint.",
    references: ["REF-AGC-002", "REF-A11-002", "REF-NASA-001", "REF-A11-001"]
  },
  {
    id: "lpd-glossary",
    title: "Landing Point Designator (LPD) Reticle",
    bookPath: "book/35 - Glossary/Landing Point Designator.md",
    summary: "The LPD consisted of dual parallax-free angular reticle scales etched onto the Commander's triangular window (0 deg to 46 deg). Matching the V06N64/V16N64 angle on the reticle showed the exact surface spot targeted by Luminary099, letting Armstrong spot West Crater and fly clear in P66.",
    references: ["REF-NASA-001", "REF-AGC-002"]
  },
  {
    id: "p66-rod",
    title: "P65 vs P66 Semiautomatic ROD (GUILDENSTERN)",
    bookPath: "book/14 - Landing on the Moon/P65 Auto Terminal vs P66 Semiautomatic ROD on Apollo 11.md",
    summary: "Rather than flying hands-off P65 automatic vertical landing, Apollo 11 entered P66 via GUILDENSTERN (R13) when ATT HOLD or the ROD switch was clicked. P66 ran a 1 Hz throttle servo (RODCOMP) holding commanded vertical sink rate in +/-1 ft/s steps while the Commander tilted manually with the ACA.",
    references: ["REF-AGC-002", "REF-NASA-001", "REF-A11-001", "REF-A11-002"]
  },
  {
    id: "touchdown-p68",
    title: "CONTACT LIGHT, ENGINE STOP & P68",
    bookPath: "book/14 - Landing on the Moon/Touchdown Engine Shutdown and Transcript Correlation.md",
    summary: "LANDING_ANALOG_DISPLAYS (R10) drove the cockpit tape meter and X-pointer at 4 Hz. When a 67-inch lunar-contact probe touched regolith, the blue CONTACT LIGHT lit; Armstrong pressed ENGINE STOP ~1 s later and entered V37E 68E (P68 LANDJUNK) to lock a 5-degree RCS deadband and display V06N43 coordinates.",
    references: ["REF-AGC-002", "REF-NASA-001", "REF-A11-001"]
  },
  {
    id: "alarm-overview",
    title: "Apollo 11 1201/1202 Alarms Overview",
    bookPath: "book/15 - The Apollo 11 Computer Alarms/Chapter 15 - The Apollo 11 Computer Alarms.md",
    summary: "Five Executive overflow alarms (four 1202s, one 1201) struck Eagle during P63/P64. Contrary to myth, Buzz Aldrin left the Rendezvous Radar in SLEW intentionally per checklist, and the LGC did not crash: BAILOUT software restarts preserved guidance while shedding low-priority display work.",
    references: ["REF-AGC-002", "REF-NASA-001", "REF-NASA-002", "REF-A11-001", "REF-A11-003"]
  },
  {
    id: "cycle-stealing",
    title: "Rendezvous Radar CDU 800 Hz Cycle Stealing",
    bookPath: "book/15 - The Apollo 11 Computer Alarms/Rendezvous Radar CDU 800 Hz Cycle Stealing.md",
    summary: "An unlocked 800 Hz AC phase mismatch between the Rendezvous Radar power supply and the AGC reference caused RR Coupling Data Units (CDUT/CDUS) in SLEW mode to inject ~12,800 spurious PINC/MINC counter increments per second (~15% CPU cycle stealing), pushing peak 2 s SERVICER cycles past 100%.",
    references: ["REF-AGC-002", "REF-NASA-001", "REF-A11-003"]
  },
  {
    id: "alarm-1201-1202",
    title: "1201 (NO VAC) vs 1202 (NO CORE SETS)",
    bookPath: "book/15 - The Apollo 11 Computer Alarms/Alarm 1201 VAC vs Alarm 1202 Core Set Exhaustion.md",
    summary: "Luminary099 EXECUTIVE.agc allocated jobs from static pools in unswitched erasable core: 5 interpretive Vector Accumulator areas (VAC1USE\u2013VAC5USE) and 7 dynamic Core Sets (NO.CORES = 7). Exhausting VAC areas raised 01201 (FINDVAC2); exhausting Core Sets raised 01202 (NOVAC2/NEXTCORE).",
    references: ["REF-AGC-002", "REF-A11-003", "REF-NASA-001"]
  },
  {
    id: "bailout-restart",
    title: "BAILOUT Restart & PHASE Recovery",
    bookPath: "book/15 - The Apollo 11 Computer Alarms/BAILOUT Restart Preserved and Dropped Work.md",
    summary: "On 1201/1202 overflow, BAILOUT1 recorded the octal code in FAILREG, lit PROG and RESTART, cleared the Executive/Waitlist via WHIMPER -> ENEMA, and called GOPROG3 to re-spawn PHASE-checkpointed SERVICER, LUNLAND, and DAP loops within milliseconds while dropping non-essential display jobs.",
    references: ["REF-AGC-002", "REF-A11-003", "REF-NASA-001"]
  },
  {
    id: "ground-go",
    title: "MOCR GO Call (Bales, Garman, Kranz)",
    bookPath: "book/15 - The Apollo 11 Computer Alarms/Ground Call Bales Garman and Modern Backpressure.md",
    summary: "Informed by a July 5 simulation debrief and Jack Garman's pre-built alarm table, GUIDO Steve Bales verified from telemetry that SERVICER and guidance were still converging, allowing Flight Director Gene Kranz and CAPCOM to call GO as long as 1201/1202 restarts remained intermittent.",
    references: ["REF-NASA-001", "REF-NASA-002", "REF-A11-001", "REF-A11-003"]
  },
  {
    id: "dsky-workflows",
    title: "DSKY Workflows (V37, V05N09, RSET, KEY REL)",
    bookPath: "book/11 - Human Computer Interface/Astronaut DSKY Workflows and Human Factors.md",
    summary: "Canonical lunar landing DSKY sequences include V37E 63E to initiate braking, V16N68E to monitor slant range, TTF, and DELTAH, and V05N09E -> RSET -> KEY REL to inspect FAILREG, extinguish PROG/RESTART, and release DSPLOCK back to background guidance displays.",
    references: ["REF-AGC-002", "REF-HCI-001", "REF-HCI-002", "REF-NASA-001"]
  },
  {
    id: "dsky-verbs-nouns",
    title: "Verbs, Nouns, Programs & Status Lamps",
    bookPath: "book/11 - Human Computer Interface/Verbs Nouns Programs and Status Lamps.md",
    summary: "PINBALL uses an imperative Verb (action) + Noun (data) syntax: V05 displays octal triplets, V06/V16 display/monitor scaled decimal registers, V35 tests lamps, V37 dispatches Major Modes, and V57 permits Landing Radar updates. Fourteen lamps report hardware, interrupt, and alarm state.",
    references: ["REF-AGC-002", "REF-HCI-001", "REF-HCI-002"]
  },
  {
    id: "dsky-ref",
    title: "DSKY Verbs, Nouns & Programs Reference",
    bookPath: "book/36 - Technical Reference/DSKY Verbs Nouns and Programs Reference.md",
    summary: "Verified reference table of Luminary099 regular and extended Verbs (V05, V06, V16, V35, V37, V57), landing Nouns (N09 FAILREG, N43 lat/lon/alt, N60 P66 terminal, N64 P64 LPD, N68 P63 range/TTF/DELTAH), and Major Mode programs (P00, P63\u2013P68).",
    references: ["REF-AGC-001", "REF-AGC-002"]
  },
  {
    id: "alarm-codes-ref",
    title: "AGC Alarm Codes Reference",
    bookPath: "book/36 - Technical Reference/AGC Alarm Codes Reference.md",
    summary: "Complete Luminary099 and Comanche055 alarm taxonomy distinguishing non-abortive warnings, BAILOUT software restarts (01201 NO VAC, 01202 NO CORE SETS, 01203 WAITLIST, 02000 DAP), priority alarms, and POODOO aborts to P00.",
    references: ["REF-AGC-001", "REF-AGC-002"]
  },
  {
    id: "dap-overview",
    title: "LM Digital Autopilot (DAP) & T5RUPT",
    bookPath: "book/13 - Flight Control/Digital Autopilot Architecture Overview.md",
    summary: "Unlike 2 s Executive guidance loops, the LM Digital Autopilot executed inside high-priority T5RUPT (100 ms cadence) and T6RUPT (0.625 ms jet pulse timing), estimating body rates from IMU gimbal angles and known jet torques via a constant-gain Kalman-style observer without PGNCS rate gyros.",
    references: ["REF-AGC-002", "REF-GNC-002"]
  },
  {
    id: "rcs-phase-plane",
    title: "RCS Phase-Plane Attitude & Jet Selection",
    bookPath: "book/13 - Flight Control/RCS Phase-Plane Attitude and Jet Selection.md",
    summary: "TJETLAW controlled the LM's sixteen 100-lbf on-off RCS thrusters in the (e, edot) phase plane using parabolic switching boundaries and a +/-0.5 deg (tight) or +/-5 deg (wide) deadband coast corridor, preventing limit-cycle chatter and conserving hypergolic RCS propellant.",
    references: ["REF-AGC-002", "REF-GNC-002"]
  },
  {
    id: "apollo11-descent",
    title: "Apollo 11 Powered Descent Chronology",
    bookPath: "book/31 - Missions/Apollo 11 Powered Descent.md",
    summary: "Timeline of Eagle's July 20, 1969 descent: P63 PDI at 102:33:05 GET, Landing Radar lock and V57E, five 1202/1201 alarms, P64 pitchover showing West Crater in the LPD, Armstrong's P66 flyover, the 30-second low-fuel warning, and CONTACT LIGHT at 102:45:40 GET.",
    references: ["REF-NASA-001", "REF-DOC-005"]
  },
  {
    id: "apollo11-alarms",
    title: "Apollo 11 1201 & 1202 Historical Event",
    bookPath: "book/31 - Missions/Apollo 11 1201 and 1202 Alarms.md",
    summary: "Historical reconstruction of Apollo 11's four 1202 alarms and one 1201 alarm, correlating MSC-00171 telemetry timestamps with Luminary099 EXECUTIVE.agc and ALARM_AND_ABORT.agc to explain why neither memory capacity nor PGNCS navigation failed.",
    references: ["REF-AGC-002", "REF-NASA-001", "REF-DOC-005"]
  }
];
var TOPIC_BY_ID = new Map(
  BOOK_TOPICS.map((topic) => [topic.id, topic])
);
var STATIC_STEM_FALLBACK = (() => {
  const map = /* @__PURE__ */ new Map();
  for (const topic of BOOK_TOPICS) {
    const filename = topic.bookPath.split("/").pop() ?? "";
    const stem = filename.replace(/\.md$/i, "");
    if (stem) {
      map.set(stem.toLowerCase(), topic.bookPath);
    }
    map.set(topic.title.toLowerCase(), topic.bookPath);
    map.set(topic.id.toLowerCase(), topic.bookPath);
  }
  const aliases = [
    ["chapter 14", "book/14 - Landing on the Moon/Chapter 14 - Landing on the Moon.md"],
    ["chapter 15", "book/15 - The Apollo 11 Computer Alarms/Chapter 15 - The Apollo 11 Computer Alarms.md"],
    ["lpd", "book/35 - Glossary/Landing Point Designator.md"],
    ["p63 braking phase", "book/14 - Landing on the Moon/P63 Braking Phase Guidance.md"],
    ["p64 approach phase", "book/14 - Landing on the Moon/P64 Approach Phase and Landing Point Designator.md"],
    ["p65 vs p66 on apollo 11", "book/14 - Landing on the Moon/P65 Auto Terminal vs P66 Semiautomatic ROD on Apollo 11.md"],
    ["apollo 11 touchdown", "book/14 - Landing on the Moon/Touchdown Engine Shutdown and Transcript Correlation.md"],
    ["p68 landing confirmation", "book/14 - Landing on the Moon/Touchdown Engine Shutdown and Transcript Correlation.md"],
    ["800 hz cycle stealing", "book/15 - The Apollo 11 Computer Alarms/Rendezvous Radar CDU 800 Hz Cycle Stealing.md"],
    ["alarm 1201 vs 1202", "book/15 - The Apollo 11 Computer Alarms/Alarm 1201 VAC vs Alarm 1202 Core Set Exhaustion.md"],
    ["bailout restart behavior", "book/15 - The Apollo 11 Computer Alarms/BAILOUT Restart Preserved and Dropped Work.md"],
    ["bales and garman call", "book/15 - The Apollo 11 Computer Alarms/Ground Call Bales Garman and Modern Backpressure.md"],
    ["dsky workflows", "book/11 - Human Computer Interface/Astronaut DSKY Workflows and Human Factors.md"],
    ["agc verbs and nouns", "book/11 - Human Computer Interface/Verbs Nouns Programs and Status Lamps.md"],
    ["dsky verbs nouns programs", "book/36 - Technical Reference/DSKY Verbs Nouns and Programs Reference.md"],
    ["agc alarm codes", "book/36 - Technical Reference/AGC Alarm Codes Reference.md"],
    ["agc digital autopilot", "book/13 - Flight Control/Digital Autopilot Architecture Overview.md"],
    ["rcs phase plane", "book/13 - Flight Control/RCS Phase-Plane Attitude and Jet Selection.md"],
    ["eagle powered descent", "book/31 - Missions/Apollo 11 Powered Descent.md"],
    ["1201 and 1202 alarms", "book/31 - Missions/Apollo 11 1201 and 1202 Alarms.md"]
  ];
  for (const [alias, path] of aliases) {
    if (!map.has(alias)) {
      map.set(alias, path);
    }
  }
  return map;
})();
function getBookTopic(id) {
  return TOPIC_BY_ID.get(id);
}
function escapeHtml(text) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function stripYamlFrontmatter(rawMd) {
  const normalized = rawMd.replace(/\r\n?/g, "\n");
  if (!normalized.startsWith("---\n")) {
    return normalized;
  }
  const endIdx = normalized.indexOf("\n---\n", 4);
  if (endIdx !== -1) {
    return normalized.slice(endIdx + 5).replace(/^\n+/, "");
  }
  if (normalized.endsWith("\n---")) {
    return "";
  }
  return normalized;
}
function resolveBookWikilink(rawTarget, stemIndex) {
  const withoutHeading = rawTarget.split("#")[0].trim();
  if (!withoutHeading) return null;
  if (Object.prototype.hasOwnProperty.call(stemIndex, withoutHeading)) {
    return stemIndex[withoutHeading];
  }
  const normalizedStem = withoutHeading.replace(/\.md$/i, "");
  if (Object.prototype.hasOwnProperty.call(stemIndex, normalizedStem)) {
    return stemIndex[normalizedStem];
  }
  const lower = normalizedStem.toLowerCase();
  for (const [k, v] of Object.entries(stemIndex)) {
    if (k.toLowerCase() === lower) {
      return v;
    }
  }
  const fallback = STATIC_STEM_FALLBACK.get(lower);
  return fallback ?? null;
}
function resolveRelativeMarkdownPath(currentBookPath, relHref) {
  const cleanHref = relHref.split("#")[0].trim();
  if (!cleanHref.toLowerCase().endsWith(".md")) {
    return null;
  }
  const baseParts = currentBookPath.split("/").slice(0, -1);
  const relParts = cleanHref.split("/");
  const stack = [...baseParts];
  for (const part of relParts) {
    if (!part || part === ".") continue;
    if (part === "..") {
      if (stack.length === 0) return null;
      stack.pop();
    } else {
      stack.push(part);
    }
  }
  const resolved = stack.join("/");
  return resolved.startsWith("book/") ? resolved : null;
}
function isSafeExternalOrRepoHref(href) {
  if (/[\u0000-\u001f\u007f]/.test(href)) {
    return false;
  }
  const compact = href.replace(/[\u0000-\u0020\u007f]+/g, "").toLowerCase();
  const entityNormalized = compact.replace(
    /&#x([0-9a-f]+);?/gi,
    (_m, hex) => String.fromCharCode(parseInt(hex, 16) || 0)
  ).replace(
    /&#([0-9]+);?/g,
    (_m, dec) => String.fromCharCode(parseInt(dec, 10) || 0)
  ).replace(/[\u0000-\u0020\u007f]+/g, "").toLowerCase();
  for (const candidate of [compact, entityNormalized]) {
    if (candidate.startsWith("javascript:") || candidate.startsWith("vbscript:") || candidate.startsWith("data:") || candidate.startsWith("file:")) {
      return false;
    }
  }
  const beforePath = compact.split(/[/?#]/, 1)[0] ?? "";
  const schemeMatch = /^([a-z][a-z0-9+.-]*):/i.exec(beforePath);
  if (schemeMatch) {
    const scheme = schemeMatch[1].toLowerCase();
    return scheme === "http" || scheme === "https";
  }
  return true;
}
function renderInlineMarkdown(rawText, stemIndex, currentBookPath) {
  const sanitizedInput = rawText.replaceAll("\0", "");
  const codeSpans = [];
  let text = sanitizedInput.replace(/`([^`]+)`/g, (_match, code) => {
    const idx = codeSpans.length;
    codeSpans.push(`<code>${escapeHtml(code)}</code>`);
    return `\0CODE${idx}\0`;
  });
  const tokens = [];
  const stash = (html2) => {
    const idx = tokens.length;
    tokens.push(html2);
    return `\0TOK${idx}\0`;
  };
  text = text.replace(/!\[\[([^\]]+)\]\]/g, (_match, inner) => {
    const [targetRaw, specRaw] = inner.split("|");
    const target = (targetRaw ?? "").trim();
    const spec = (specRaw ?? "").trim();
    const resolved = resolveBookWikilink(target, stemIndex) ?? (target.toLowerCase().endsWith(".svg") ? `book/91 - Diagrams/${target}` : /\.(png|jpe?g|webp|gif)$/i.test(target) ? `book/90 - Images/${target}` : null);
    if (resolved && /\.(svg|png|jpe?g|webp|gif)$/i.test(resolved)) {
      const encodedSrc = "../" + resolved.split("/").map(encodeURIComponent).join("/");
      const widthAttr = /^\d+$/.test(spec) ? ` style="max-width:${spec}px"` : "";
      return stash(
        `<figure class="book-figure"><img class="book-img" src="${escapeHtml(encodedSrc)}" alt="${escapeHtml(target)}" loading="lazy"${widthAttr} /></figure>`
      );
    }
    return stash(`<span class="book-embed">[Embed: ${escapeHtml(target)}]</span>`);
  });
  text = text.replace(/\[\[([^\]]+)\]\]/g, (_match, inner) => {
    const pipeIdx = inner.indexOf("|");
    const rawTarget = (pipeIdx >= 0 ? inner.slice(0, pipeIdx) : inner).trim();
    const rawAlias = (pipeIdx >= 0 ? inner.slice(pipeIdx + 1) : rawTarget.split("#")[0]).trim();
    const label = escapeHtml(rawAlias || rawTarget);
    const resolved = resolveBookWikilink(rawTarget, stemIndex);
    if (resolved) {
      return stash(
        `<a href="#" class="book-wikilink" data-book-path="${escapeHtml(resolved)}">${label}</a>`
      );
    }
    return stash(`<span class="book-wikilink-unresolved">${label}</span>`);
  });
  text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_match, rawLabel, rawHref) => {
    const label = escapeHtml(rawLabel);
    if (!isSafeExternalOrRepoHref(rawHref)) {
      return stash(`<span>${label}</span>`);
    }
    const bookRel = resolveRelativeMarkdownPath(currentBookPath, rawHref);
    if (bookRel) {
      return stash(
        `<a href="#" class="book-wikilink" data-book-path="${escapeHtml(bookRel)}">${label}</a>`
      );
    }
    if (rawHref.startsWith("../") || rawHref.startsWith("./")) {
      return stash(
        `<span class="book-ref-file" title="${escapeHtml(rawHref)}">${label}</span>`
      );
    }
    return stash(
      `<a href="${escapeHtml(rawHref)}" class="book-ext-link" target="_blank" rel="noopener noreferrer">${label}</a>`
    );
  });
  let html = escapeHtml(text);
  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\*([^*\n]+)\*/g, "<em>$1</em>");
  html = html.replace(/~~([^~]+)~~/g, "<del>$1</del>");
  html = html.replace(/\u0000TOK(\d+)\u0000/g, (_m, i) => tokens[Number(i)] ?? "");
  html = html.replace(/\u0000CODE(\d+)\u0000/g, (_m, i) => codeSpans[Number(i)] ?? "");
  return html;
}
function splitTableRow(line) {
  const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  return trimmed.split("|").map((cell) => cell.trim());
}
function isTableSeparatorLine(line) {
  const trimmed = line.trim();
  if (!trimmed.includes("|") || !trimmed.includes("-")) return false;
  const cells = splitTableRow(trimmed);
  return cells.length > 0 && cells.every((c) => /^:?-{3,}:?$/.test(c));
}
function renderBookMarkdown(rawMd, stemIndex, currentBookPath) {
  const body = stripYamlFrontmatter(rawMd);
  const lines = body.split("\n");
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();
    if (!trimmed) {
      i += 1;
      continue;
    }
    const fenceMatch = /^```([^\s`]*)/.exec(trimmed);
    if (fenceMatch) {
      const lang = fenceMatch[1].toLowerCase();
      const codeLines = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      const cls = lang ? ` class="language-${escapeHtml(lang)}"` : "";
      out.push(`<pre class="book-code"><code${cls}>${escapeHtml(codeLines.join("\n"))}</code></pre>`);
      continue;
    }
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      out.push("<hr />");
      i += 1;
      continue;
    }
    const headingMatch = /^(#{1,6})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const content = renderInlineMarkdown(headingMatch[2], stemIndex, currentBookPath);
      out.push(`<h${level}>${content}</h${level}>`);
      i += 1;
      continue;
    }
    if (trimmed.startsWith(">")) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      let calloutBadge = "";
      if (quoteLines.length > 0) {
        const calloutMatch = /^\[!([A-Z]+)\]\s*(.*)$/.exec(quoteLines[0]);
        if (calloutMatch) {
          calloutBadge = `<div class="book-callout-title">${escapeHtml(calloutMatch[1])}</div>`;
          if (calloutMatch[2]) {
            quoteLines[0] = calloutMatch[2];
          } else {
            quoteLines.shift();
          }
        }
      }
      const innerHtml = quoteLines.map((ql) => renderInlineMarkdown(ql, stemIndex, currentBookPath)).join("<br />");
      out.push(`<blockquote class="book-quote">${calloutBadge}${innerHtml}</blockquote>`);
      continue;
    }
    if (trimmed.includes("|") && i + 1 < lines.length && isTableSeparatorLine(lines[i + 1])) {
      const headers = splitTableRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().includes("|") && lines[i].trim() !== "") {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      const thHtml = headers.map((h) => `<th>${renderInlineMarkdown(h, stemIndex, currentBookPath)}</th>`).join("");
      const bodyHtml = rows.map((row) => {
        const tds = headers.map((_, idx) => `<td>${renderInlineMarkdown(row[idx] ?? "", stemIndex, currentBookPath)}</td>`).join("");
        return `<tr>${tds}</tr>`;
      }).join("");
      out.push(
        `<table class="book-table"><thead><tr>${thHtml}</tr></thead><tbody>${bodyHtml}</tbody></table>`
      );
      continue;
    }
    const ulMatch = /^[-*+]\s+(.+)$/.exec(trimmed);
    const olMatch = /^\d+\.\s+(.+)$/.exec(trimmed);
    if (ulMatch || olMatch) {
      const isOrdered = Boolean(olMatch);
      const tag = isOrdered ? "ol" : "ul";
      const items = [];
      while (i < lines.length) {
        const cur = lines[i].trim();
        const m = isOrdered ? /^\d+\.\s+(.+)$/.exec(cur) : /^[-*+]\s+(.+)$/.exec(cur);
        if (!m) break;
        items.push(`<li>${renderInlineMarkdown(m[1], stemIndex, currentBookPath)}</li>`);
        i += 1;
      }
      out.push(`<${tag} class="book-list">${items.join("")}</${tag}>`);
      continue;
    }
    const paraLines = [];
    while (i < lines.length) {
      const curTrim = lines[i].trim();
      if (!curTrim || curTrim.startsWith("```") || curTrim.startsWith(">") || /^#{1,6}\s+/.test(curTrim) || /^(-{3,}|\*{3,}|_{3,})$/.test(curTrim) || /^[-*+]\s+/.test(curTrim) || /^\d+\.\s+/.test(curTrim) || curTrim.includes("|") && i + 1 < lines.length && isTableSeparatorLine(lines[i + 1])) {
        break;
      }
      paraLines.push(curTrim);
      i += 1;
    }
    const paraHtml = renderInlineMarkdown(paraLines.join(" "), stemIndex, currentBookPath);
    out.push(`<p>${paraHtml}</p>`);
  }
  return out.join("\n");
}

// sim/src/ui/hudAndModals.ts
function encodeRepoRelativePath(relPath) {
  return "../" + relPath.split("/").map(encodeURIComponent).join("/");
}
function escapeHtml2(text) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}
function formatClock(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const mm = Math.floor(s / 60).toString().padStart(2, "0");
  const ss = (s % 60).toString().padStart(2, "0");
  return `T+ ${mm}:${ss}`;
}
var HudAndModals = class {
  callbacks;
  metaMissionBadge;
  metaDifficultyBadge;
  metaClock;
  warpButtons;
  btnToggleObjectives;
  btnMute;
  btnMissions;
  btnBookDrawer;
  btnReset;
  objectiveStrip;
  objectiveTitle;
  objectiveList;
  objectiveTopics;
  commSpeaker;
  commText;
  commBookLink;
  btnCommLog;
  commLogDrawer;
  btnCloseCommLog;
  commLogList;
  missionModal;
  btnCloseMissionModal;
  diffButtons;
  trainingListEl;
  challengeListEl;
  debriefModal;
  debriefOutcomePill;
  debriefScoreBox;
  debriefReason;
  debriefTelemetryGrid;
  debriefBookLinks;
  btnDebriefRetry;
  btnDebriefMissions;
  bookDrawer;
  bookDrawerTitle;
  btnBookBack;
  btnCloseBookDrawer;
  bookTopicList;
  bookArticleMeta;
  bookArticleSummary;
  bookArticleContent;
  selectedDifficulty = "ASTRONAUT";
  currentScenario = MISSION_SCENARIOS[0];
  activeCaptionTopicId = null;
  lastCaptionLogLen = -1;
  lastOutcome = "ACTIVE";
  stemIndex = {};
  bookHistory = [];
  activeBookTopicId = null;
  fetchSeq = 0;
  constructor(callbacks, root = document) {
    this.callbacks = callbacks;
    this.metaMissionBadge = this.mustEl(root, "meta-mission-badge");
    this.metaDifficultyBadge = this.mustEl(root, "meta-difficulty-badge");
    this.metaClock = this.mustEl(root, "meta-clock");
    this.warpButtons = root.querySelectorAll("[data-warp]");
    this.btnToggleObjectives = this.mustEl(root, "btn-toggle-objectives");
    this.btnMute = this.mustEl(root, "btn-mute");
    this.btnMissions = this.mustEl(root, "btn-missions");
    this.btnBookDrawer = this.mustEl(root, "btn-book-drawer");
    this.btnReset = this.mustEl(root, "btn-reset");
    this.objectiveStrip = this.mustEl(root, "objective-strip");
    this.objectiveTitle = this.mustEl(root, "objective-title");
    this.objectiveList = this.mustEl(root, "objective-list");
    this.objectiveTopics = this.mustEl(root, "objective-topics");
    this.commSpeaker = this.mustEl(root, "comm-speaker");
    this.commText = this.mustEl(root, "comm-text");
    this.commBookLink = this.mustEl(root, "comm-book-link");
    this.btnCommLog = this.mustEl(root, "btn-comm-log");
    this.commLogDrawer = this.mustEl(root, "comm-log-drawer");
    this.btnCloseCommLog = this.mustEl(root, "btn-close-comm-log");
    this.commLogList = this.mustEl(root, "comm-log-list");
    this.missionModal = this.mustEl(root, "mission-modal");
    this.btnCloseMissionModal = this.mustEl(root, "btn-close-mission-modal");
    this.diffButtons = root.querySelectorAll("[data-difficulty]");
    this.trainingListEl = this.mustEl(root, "training-scenario-list");
    this.challengeListEl = this.mustEl(root, "challenge-scenario-list");
    this.debriefModal = this.mustEl(root, "debrief-modal");
    this.debriefOutcomePill = this.mustEl(root, "debrief-outcome-pill");
    this.debriefScoreBox = this.mustEl(root, "debrief-score-box");
    this.debriefReason = this.mustEl(root, "debrief-reason");
    this.debriefTelemetryGrid = this.mustEl(root, "debrief-telemetry-grid");
    this.debriefBookLinks = this.mustEl(root, "debrief-book-links");
    this.btnDebriefRetry = this.mustEl(root, "btn-debrief-retry");
    this.btnDebriefMissions = this.mustEl(root, "btn-debrief-missions");
    this.bookDrawer = this.mustEl(root, "book-drawer");
    this.bookDrawerTitle = this.mustEl(root, "book-drawer-title");
    this.btnBookBack = this.mustEl(root, "btn-book-back");
    this.btnCloseBookDrawer = this.mustEl(root, "btn-close-book-drawer");
    this.bookTopicList = this.mustEl(root, "book-topic-list");
    this.bookArticleMeta = this.mustEl(root, "book-article-meta");
    this.bookArticleSummary = this.mustEl(root, "book-article-summary");
    this.bookArticleContent = this.mustEl(root, "book-article-content");
    this.bindEvents();
    this.renderBookTopicList();
    void this.loadBookIndex();
  }
  mustEl(root, id) {
    const el = root.getElementById(id);
    if (!el) {
      throw new Error(`Missing HUD/modal DOM element #${id}`);
    }
    return el;
  }
  bindEvents() {
    this.warpButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const w = Number(btn.dataset.warp);
        if (w === 1 || w === 2 || w === 4) {
          this.callbacks.onSetTimeWarp(w);
        }
      });
    });
    this.btnToggleObjectives.addEventListener("click", () => {
      const nextHidden = !this.objectiveStrip.hidden;
      this.objectiveStrip.hidden = nextHidden;
      this.btnToggleObjectives.setAttribute("aria-expanded", String(!nextHidden));
    });
    this.btnMute.addEventListener("click", () => {
      const muted = this.callbacks.onToggleMute();
      this.btnMute.textContent = muted ? "Audio: OFF" : "Audio: ON";
      this.btnMute.setAttribute("aria-pressed", String(muted));
    });
    this.btnMissions.addEventListener("click", () => this.openMissionModal());
    this.btnCloseMissionModal.addEventListener("click", () => this.closeMissionModal());
    this.btnReset.addEventListener("click", () => {
      this.closeDebriefModal();
      this.callbacks.onResetMission();
    });
    this.btnBookDrawer.addEventListener("click", () => {
      if (this.bookDrawer.hidden) {
        const defaultTopic = this.currentScenario.recommendedBookTopics[0] ?? BOOK_TOPICS[0].id;
        this.openBookTopic(defaultTopic);
      } else {
        this.closeBookDrawer();
      }
    });
    this.btnCloseBookDrawer.addEventListener("click", () => this.closeBookDrawer());
    this.btnBookBack.addEventListener("click", () => this.navigateBookBack());
    this.commBookLink.addEventListener("click", () => {
      if (this.activeCaptionTopicId) {
        this.openBookTopic(this.activeCaptionTopicId);
      }
    });
    this.btnCommLog.addEventListener("click", () => {
      this.commLogDrawer.hidden = !this.commLogDrawer.hidden;
    });
    this.btnCloseCommLog.addEventListener("click", () => {
      this.commLogDrawer.hidden = true;
    });
    this.diffButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const diff = btn.dataset.difficulty;
        if (diff) {
          this.selectedDifficulty = diff;
          this.diffButtons.forEach(
            (b) => b.classList.toggle("is-selected", b.dataset.difficulty === diff)
          );
        }
      });
    });
    this.btnDebriefRetry.addEventListener("click", () => {
      this.closeDebriefModal();
      this.callbacks.onResetMission();
    });
    this.btnDebriefMissions.addEventListener("click", () => {
      this.closeDebriefModal();
      this.openMissionModal();
    });
    this.bookArticleContent.addEventListener("click", (e) => {
      const target = e.target;
      const link = target?.closest(".book-wikilink");
      if (!link) return;
      e.preventDefault();
      const bookPath = link.dataset.bookPath;
      if (bookPath) {
        const matchedTopic = BOOK_TOPICS.find((t) => t.bookPath === bookPath);
        const title = matchedTopic?.title ?? bookPath.split("/").pop()?.replace(/\.md$/i, "") ?? bookPath;
        this.openBookPath(bookPath, title, matchedTopic, true);
      }
    });
  }
  async loadBookIndex() {
    for (const endpoint of ["./dist/book-index.json", "/api/book-index"]) {
      try {
        const resp = await fetch(endpoint, { cache: "no-store" });
        if (resp.ok) {
          const data = await resp.json();
          if (data && typeof data === "object") {
            this.stemIndex = data;
            return;
          }
        }
      } catch {
      }
    }
  }
  setScenario(scenario, difficulty) {
    this.currentScenario = scenario;
    this.selectedDifficulty = difficulty;
    this.lastOutcome = "ACTIVE";
    this.lastCaptionLogLen = -1;
    this.closeDebriefModal();
    this.metaMissionBadge.textContent = `${scenario.code} \xB7 ${scenario.title}`;
    this.metaDifficultyBadge.textContent = difficulty;
    this.objectiveTitle.textContent = scenario.subtitle;
    this.objectiveList.replaceChildren();
    for (const obj of scenario.objectives) {
      const li = document.createElement("li");
      li.textContent = obj;
      this.objectiveList.appendChild(li);
    }
    this.objectiveTopics.replaceChildren();
    for (const topicId of scenario.recommendedBookTopics.slice(0, 3)) {
      const topic = getBookTopic(topicId);
      if (!topic) continue;
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "topic-chip";
      chip.textContent = topic.title;
      chip.addEventListener("click", () => this.openBookTopic(topic.id));
      this.objectiveTopics.appendChild(chip);
    }
    this.diffButtons.forEach(
      (b) => b.classList.toggle("is-selected", b.dataset.difficulty === difficulty)
    );
    this.renderScenarioCards();
  }
  update(snapshot, activeCaption, captionLog) {
    this.metaClock.textContent = formatClock(snapshot.missionTimeS);
    this.metaDifficultyBadge.textContent = snapshot.difficulty;
    this.warpButtons.forEach((btn) => {
      const w = Number(btn.dataset.warp);
      btn.classList.toggle("is-active", w === snapshot.timeWarp);
    });
    if (activeCaption) {
      this.commSpeaker.textContent = activeCaption.speaker;
      this.commSpeaker.dataset.speaker = activeCaption.speaker;
      this.commText.textContent = activeCaption.text;
      if (activeCaption.bookTopicId && getBookTopic(activeCaption.bookTopicId)) {
        const topic = getBookTopic(activeCaption.bookTopicId);
        this.activeCaptionTopicId = activeCaption.bookTopicId;
        this.commBookLink.textContent = `book/: ${topic?.title ?? activeCaption.bookTopicId}`;
        this.commBookLink.hidden = false;
      } else {
        this.activeCaptionTopicId = null;
        this.commBookLink.hidden = true;
      }
    } else {
      this.commSpeaker.textContent = "CAPCOM";
      this.commSpeaker.dataset.speaker = "ALDRIN";
      this.commText.textContent = "Flight loop nominal \u2014 monitor instruments.";
      this.activeCaptionTopicId = null;
      this.commBookLink.hidden = true;
    }
    if (captionLog.length !== this.lastCaptionLogLen) {
      this.lastCaptionLogLen = captionLog.length;
      this.renderCaptionLog(captionLog);
    }
    if (this.lastOutcome === "ACTIVE" && snapshot.outcome !== "ACTIVE") {
      this.openDebriefModal(snapshot);
    }
    this.lastOutcome = snapshot.outcome;
  }
  renderCaptionLog(captionLog) {
    this.commLogList.replaceChildren();
    const recent = captionLog.slice(-18).reverse();
    for (const entry of recent) {
      const li = document.createElement("li");
      li.textContent = `[${formatClock(entry.timestampS)}] ${entry.speaker}: ${entry.text}`;
      this.commLogList.appendChild(li);
    }
  }
  openMissionModal() {
    this.renderScenarioCards();
    this.missionModal.hidden = false;
  }
  closeMissionModal() {
    this.missionModal.hidden = true;
  }
  renderScenarioCards() {
    this.trainingListEl.replaceChildren();
    this.challengeListEl.replaceChildren();
    for (const scenario of MISSION_SCENARIOS) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "scenario-card";
      card.dataset.scenarioId = scenario.id;
      if (scenario.id === this.currentScenario.id) {
        card.classList.add("is-active");
      }
      const top = document.createElement("div");
      top.className = "scenario-card-top";
      top.innerHTML = `<span>${scenario.code} \xB7 ${scenario.initialMode}</span><span>${scenario.terrainPreset}</span>`;
      const title = document.createElement("div");
      title.className = "scenario-card-title";
      title.textContent = scenario.title;
      const desc = document.createElement("div");
      desc.className = "scenario-card-desc";
      desc.textContent = scenario.description;
      card.append(top, title, desc);
      card.addEventListener("click", () => {
        this.closeMissionModal();
        this.callbacks.onSelectScenario(scenario.id, this.selectedDifficulty);
      });
      if (scenario.category === "TRAINING") {
        this.trainingListEl.appendChild(card);
      } else {
        this.challengeListEl.appendChild(card);
      }
    }
  }
  openDebriefModal(snapshot) {
    const safe = snapshot.outcome === "LANDED_SAFE";
    this.debriefOutcomePill.textContent = snapshot.outcome.replaceAll("_", " ");
    this.debriefOutcomePill.classList.toggle("is-fail", !safe);
    this.debriefScoreBox.textContent = snapshot.score !== null ? `${snapshot.score}/100` : "0/100";
    this.debriefReason.textContent = snapshot.debriefReason ?? "Mission terminated.";
    const sinkFps = Math.abs(snapshot.velVerticalMs * FT_PER_M);
    const horizFps = Math.hypot(snapshot.velDownrangeMs, snapshot.velCrossrangeMs) * FT_PER_M;
    const tiltDeg = Math.hypot(snapshot.pitchRad, snapshot.rollRad) * DEG_PER_RAD;
    const stats = [
      ["Touchdown / Final Sink", `${sinkFps.toFixed(1)} ft/s`],
      ["Horizontal Velocity", `${horizFps.toFixed(1)} ft/s`],
      ["LM Tilt / Terrain Slope", `${tiltDeg.toFixed(1)}\xB0 / ${snapshot.terrainSlopeDeg.toFixed(1)}\xB0`],
      ["DPS Propellant Rem", `${snapshot.fuelPercent.toFixed(1)}% (${Math.round(snapshot.hoverSecondsRemaining)} s)`],
      ["Site Offset (DR / CR)", `${snapshot.downrangeM.toFixed(0)} m / ${snapshot.crossrangeM.toFixed(0)} m`],
      ["Elapsed Time", formatClock(snapshot.missionTimeS)]
    ];
    this.debriefTelemetryGrid.replaceChildren();
    for (const [label, value] of stats) {
      const box = document.createElement("div");
      box.className = "debrief-stat";
      const sp = document.createElement("span");
      sp.textContent = label;
      const st = document.createElement("strong");
      st.textContent = value;
      box.append(sp, st);
      this.debriefTelemetryGrid.appendChild(box);
    }
    this.debriefBookLinks.replaceChildren();
    const topicIds = /* @__PURE__ */ new Set([
      ...this.currentScenario.recommendedBookTopics,
      "touchdown-p68"
    ]);
    for (const id of topicIds) {
      const topic = getBookTopic(id);
      if (!topic) continue;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "topic-chip";
      btn.textContent = topic.title;
      btn.addEventListener("click", () => this.openBookTopic(topic.id));
      this.debriefBookLinks.appendChild(btn);
    }
    this.debriefModal.hidden = false;
  }
  closeDebriefModal() {
    this.debriefModal.hidden = true;
  }
  renderBookTopicList() {
    this.bookTopicList.replaceChildren();
    for (const topic of BOOK_TOPICS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "book-topic-btn";
      btn.dataset.topicId = topic.id;
      btn.textContent = topic.title;
      btn.addEventListener("click", () => this.openBookTopic(topic.id));
      this.bookTopicList.appendChild(btn);
    }
  }
  openBookTopic(topicId) {
    const topic = getBookTopic(topicId) ?? BOOK_TOPICS[0];
    this.openBookPath(topic.bookPath, topic.title, topic, true);
  }
  closeBookDrawer() {
    this.bookDrawer.hidden = true;
  }
  navigateBookBack() {
    if (this.bookHistory.length <= 1) return;
    this.bookHistory.pop();
    const prev = this.bookHistory[this.bookHistory.length - 1];
    if (prev) {
      this.openBookPath(prev.bookPath, prev.title, prev.topic, false);
    }
  }
  openBookPath(bookPath, title, topic, pushHistory) {
    this.bookDrawer.hidden = false;
    this.bookDrawerTitle.textContent = title;
    this.activeBookTopicId = topic?.id ?? null;
    if (pushHistory) {
      const top = this.bookHistory[this.bookHistory.length - 1];
      if (!top || top.bookPath !== bookPath) {
        this.bookHistory.push({ title, bookPath, topic });
      }
    }
    this.btnBookBack.disabled = this.bookHistory.length <= 1;
    const buttons = this.bookTopicList.querySelectorAll(".book-topic-btn");
    buttons.forEach(
      (b) => b.classList.toggle("is-active", b.dataset.topicId === this.activeBookTopicId)
    );
    this.bookArticleMeta.textContent = topic ? `${bookPath} \xB7 Refs: ${topic.references.join(", ")}` : bookPath;
    if (topic) {
      this.bookArticleSummary.textContent = topic.summary;
      this.bookArticleSummary.hidden = false;
    } else {
      this.bookArticleSummary.hidden = true;
    }
    this.bookArticleContent.innerHTML = "<p>Loading chapter from book/\u2026</p>";
    const seq = ++this.fetchSeq;
    void this.fetchAndRenderBookMarkdown(bookPath, seq);
  }
  async fetchAndRenderBookMarkdown(bookPath, seq) {
    try {
      const url = encodeRepoRelativePath(bookPath);
      const resp = await fetch(url, { cache: "no-store" });
      if (seq !== this.fetchSeq) return;
      if (!resp.ok) {
        this.bookArticleContent.innerHTML = `<p>Unable to load <code>${escapeHtml2(bookPath)}</code> (HTTP ${resp.status}). Summary above remains available offline.</p>`;
        return;
      }
      const md = await resp.text();
      if (seq !== this.fetchSeq) return;
      this.bookArticleContent.innerHTML = renderBookMarkdown(md, this.stemIndex, bookPath);
      this.bookArticleContent.parentElement?.scrollTo({ top: 0 });
    } catch {
      if (seq !== this.fetchSeq) return;
      this.bookArticleContent.innerHTML = `<p>Offline fetch unavailable for <code>${escapeHtml2(bookPath)}</code>. Start the simulator via <code>node sim/serve.mjs</code> to browse full Markdown chapters.</p>`;
    }
  }
  isBlockingKeyboard() {
    return !this.missionModal.hidden || !this.debriefModal.hidden;
  }
};

// sim/src/ui/instruments.ts
var SVG_NS = "http://www.w3.org/2000/svg";
var LPD_TICK_DEGREES = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 46];
function createSvgEl(tag, attrs) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, v);
  }
  return el;
}
var InstrumentsPanel = class {
  windowViewport;
  lpdSvg;
  lpdScaleGroup;
  lpdDiamond;
  lpdAimLabel;
  fdaiCanvas;
  fdaiCtx;
  fdaiModeTag;
  valPitch;
  valRoll;
  valYaw;
  xptrScaleTag;
  xptrNeedleLat;
  xptrNeedleFwd;
  valFwdFps;
  valLatFps;
  tapeAltMarks;
  tapeRateMarks;
  valAglFt;
  valHdotFps;
  valThrustPct;
  valDpsPct;
  barDps;
  valHoverSec;
  lampLowLevel;
  lampBingo;
  valRcsPct;
  barRcs;
  lampLrAlt;
  lampLrVel;
  lampContactLight;
  btnEngineStop;
  lampPgnsMode;
  lastReticleAspect = -1;
  constructor(root = document) {
    this.windowViewport = this.mustEl(root, "window-viewport");
    this.lpdSvg = this.mustEl(root, "lpd-reticle-svg");
    this.lpdScaleGroup = this.mustEl(root, "lpd-scale-group");
    this.lpdDiamond = this.mustEl(root, "lpd-aim-diamond");
    this.lpdAimLabel = this.mustEl(root, "lpd-aim-label");
    this.fdaiCanvas = this.mustEl(root, "fdai-canvas");
    this.fdaiCtx = this.fdaiCanvas.getContext("2d");
    this.fdaiModeTag = this.mustEl(root, "fdai-mode-tag");
    this.valPitch = this.mustEl(root, "val-pitch");
    this.valRoll = this.mustEl(root, "val-roll");
    this.valYaw = this.mustEl(root, "val-yaw");
    this.xptrScaleTag = this.mustEl(root, "xptr-scale-tag");
    this.xptrNeedleLat = this.mustEl(root, "xptr-needle-lat");
    this.xptrNeedleFwd = this.mustEl(root, "xptr-needle-fwd");
    this.valFwdFps = this.mustEl(root, "val-fwd-fps");
    this.valLatFps = this.mustEl(root, "val-lat-fps");
    this.tapeAltMarks = this.mustEl(root, "tape-alt-marks");
    this.tapeRateMarks = this.mustEl(root, "tape-rate-marks");
    this.valAglFt = this.mustEl(root, "val-agl-ft");
    this.valHdotFps = this.mustEl(root, "val-hdot-fps");
    this.valThrustPct = this.mustEl(root, "val-thrust-pct");
    this.valDpsPct = this.mustEl(root, "val-dps-pct");
    this.barDps = this.mustEl(root, "bar-dps");
    this.valHoverSec = this.mustEl(root, "val-hover-sec");
    this.lampLowLevel = this.mustEl(root, "lamp-low-level");
    this.lampBingo = this.mustEl(root, "lamp-bingo");
    this.valRcsPct = this.mustEl(root, "val-rcs-pct");
    this.barRcs = this.mustEl(root, "bar-rcs");
    this.lampLrAlt = this.mustEl(root, "lamp-lr-alt");
    this.lampLrVel = this.mustEl(root, "lamp-lr-vel");
    this.lampContactLight = this.mustEl(root, "lamp-contact-light");
    this.btnEngineStop = this.mustEl(root, "btn-engine-stop");
    this.lampPgnsMode = this.mustEl(root, "lamp-pgns-mode");
    this.rebuildLpdScale(1.5);
  }
  mustEl(root, id) {
    const el = root.getElementById(id);
    if (!el) {
      throw new Error(`Missing cockpit DOM element #${id}`);
    }
    return el;
  }
  update(snapshot) {
    this.updateLpdReticle(snapshot);
    this.updateFdai(snapshot);
    this.updateXPointer(snapshot);
    this.updateAltRateTape(snapshot);
    this.updatePropellantAndLamps(snapshot);
  }
  getViewportAspect() {
    const w = Math.max(320, this.windowViewport.clientWidth || 720);
    const h = Math.max(200, this.windowViewport.clientHeight || 480);
    return w / h;
  }
  rebuildLpdScale(aspect) {
    this.lastReticleAspect = aspect;
    this.lpdScaleGroup.replaceChildren();
    const vbW = 1e3;
    const vbH = 600;
    this.lpdSvg.setAttribute("viewBox", `0 0 ${vbW} ${vbH}`);
    const xCenter = vbW * 0.5;
    const yTop = (0.5 - projectLpdAnglesToNdc(0, 0, aspect).yNdc * 0.5) * vbH;
    const yBottom = (0.5 - projectLpdAnglesToNdc(46, 0, aspect).yNdc * 0.5) * vbH;
    this.lpdScaleGroup.appendChild(
      createSvgEl("line", {
        x1: String(xCenter - 10),
        y1: yTop.toFixed(1),
        x2: String(xCenter - 10),
        y2: yBottom.toFixed(1),
        class: "lpd-scale-line"
      })
    );
    this.lpdScaleGroup.appendChild(
      createSvgEl("line", {
        x1: String(xCenter + 10),
        y1: yTop.toFixed(1),
        x2: String(xCenter + 10),
        y2: yBottom.toFixed(1),
        class: "lpd-scale-line"
      })
    );
    const yHorizon = yTop;
    for (const azim of [-15, -10, -5, 5, 10, 15]) {
      const { xNdc } = projectLpdAnglesToNdc(0, azim, aspect);
      const xTick = (xNdc * 0.5 + 0.5) * vbW;
      this.lpdScaleGroup.appendChild(
        createSvgEl("line", {
          x1: xTick.toFixed(1),
          y1: (yHorizon - 5).toFixed(1),
          x2: xTick.toFixed(1),
          y2: (yHorizon + 5).toFixed(1),
          class: "lpd-tick"
        })
      );
    }
    for (const deg of LPD_TICK_DEGREES) {
      const { yNdc } = projectLpdAnglesToNdc(deg, 0, aspect);
      const yPx = (0.5 - yNdc * 0.5) * vbH;
      const is46 = deg === 46;
      const isMajor = deg % 10 === 0 || is46;
      const halfTick = is46 ? 26 : isMajor ? 22 : 15;
      this.lpdScaleGroup.appendChild(
        createSvgEl("line", {
          x1: (xCenter - halfTick).toFixed(1),
          y1: yPx.toFixed(1),
          x2: (xCenter - 10).toFixed(1),
          y2: yPx.toFixed(1),
          class: is46 ? "lpd-tick-46" : "lpd-tick"
        })
      );
      this.lpdScaleGroup.appendChild(
        createSvgEl("line", {
          x1: (xCenter + 10).toFixed(1),
          y1: yPx.toFixed(1),
          x2: (xCenter + halfTick).toFixed(1),
          y2: yPx.toFixed(1),
          class: is46 ? "lpd-tick-46" : "lpd-tick"
        })
      );
      if (isMajor || deg === 45) {
        const label = createSvgEl("text", {
          x: (xCenter + halfTick + 6).toFixed(1),
          y: (yPx + 4).toFixed(1),
          class: "lpd-deg-text"
        });
        label.textContent = `${deg}\xB0`;
        this.lpdScaleGroup.appendChild(label);
      }
    }
  }
  updateLpdReticle(snapshot) {
    const aspect = this.getViewportAspect();
    if (Math.abs(aspect - this.lastReticleAspect) > 0.02) {
      this.rebuildLpdScale(aspect);
    }
    if (snapshot.mode === "P64") {
      const { xNdc, yNdc } = projectLpdAnglesToNdc(
        snapshot.lpdElevationDeg,
        snapshot.lpdAzimuthDeg,
        aspect
      );
      const xPx = Math.max(24, Math.min(976, (xNdc * 0.5 + 0.5) * 1e3));
      const yPx = Math.max(20, Math.min(580, (0.5 - yNdc * 0.5) * 600));
      this.lpdDiamond.setAttribute("transform", `translate(${xPx.toFixed(1)}, ${yPx.toFixed(1)})`);
      this.lpdDiamond.setAttribute("visibility", "visible");
      this.lpdAimLabel.textContent = `LPD ${Math.round(snapshot.lpdElevationDeg)}\xB0`;
    } else {
      this.lpdDiamond.setAttribute("visibility", "hidden");
    }
  }
  updateFdai(snapshot) {
    const pitchDeg = snapshot.pitchRad * DEG_PER_RAD;
    const rollDeg = snapshot.rollRad * DEG_PER_RAD;
    const yawDeg = (snapshot.yawRad * DEG_PER_RAD % 360 + 360) % 360;
    this.valPitch.textContent = `${pitchDeg >= 0 ? "+" : ""}${pitchDeg.toFixed(1)}\xB0`;
    this.valRoll.textContent = `${rollDeg >= 0 ? "+" : ""}${rollDeg.toFixed(1)}\xB0`;
    this.valYaw.textContent = `${yawDeg.toFixed(0).padStart(3, "0")}\xB0`;
    this.fdaiModeTag.textContent = snapshot.mode === "P66" ? "ATT HOLD" : snapshot.mode === "P67" ? "MAN RATE" : snapshot.mode === "P68" ? "LANDED" : "PGNS";
    const ctx = this.fdaiCtx;
    if (!ctx) return;
    const w = this.fdaiCanvas.width;
    const h = this.fdaiCanvas.height;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const r = w * 0.41;
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = "#3a485a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    ctx.translate(cx, cy);
    ctx.rotate(-snapshot.rollRad);
    const pitchOffset = pitchDeg / 60 * r;
    ctx.fillStyle = "#18202b";
    ctx.fillRect(-r * 2, -r * 2 + pitchOffset, r * 4, r * 2);
    ctx.fillStyle = "#bcc5cf";
    ctx.fillRect(-r * 2, pitchOffset, r * 4, r * 2);
    ctx.strokeStyle = "#f4b942";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-r * 1.4, pitchOffset);
    ctx.lineTo(r * 1.4, pitchOffset);
    ctx.stroke();
    ctx.font = "9px monospace";
    ctx.textAlign = "center";
    for (const deg of [-45, -30, -15, 15, 30, 45, 60, 75]) {
      const y = pitchOffset - deg / 60 * r;
      if (y < -r || y > r) continue;
      const halfLen = deg % 30 === 0 ? 22 : 12;
      ctx.strokeStyle = deg >= 0 ? "#8db3d9" : "#222933";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-halfLen, y);
      ctx.lineTo(halfLen, y);
      ctx.stroke();
      if (deg % 30 === 0) {
        ctx.fillStyle = deg >= 0 ? "#9cc3e8" : "#18202b";
        ctx.fillText(String(deg), halfLen + 12, y + 3);
      }
    }
    const yawShiftPx = (snapshot.yawRad * DEG_PER_RAD % 90 + 90) % 90 * (r / 45);
    ctx.strokeStyle = "#f4b942";
    ctx.lineWidth = 1.2;
    for (let x = -r * 1.2 + yawShiftPx % 22; x <= r * 1.2; x += 22) {
      ctx.beginPath();
      ctx.moveTo(x, pitchOffset - 4);
      ctx.lineTo(x, pitchOffset + 4);
      ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = "#ff9d2e";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx - 22, cy);
    ctx.lineTo(cx - 7, cy);
    ctx.lineTo(cx, cy + 6);
    ctx.lineTo(cx + 7, cy);
    ctx.lineTo(cx + 22, cy);
    ctx.stroke();
    ctx.fillStyle = "#ff9d2e";
    ctx.beginPath();
    ctx.arc(cx, cy, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-snapshot.rollRad);
    ctx.fillStyle = "#45f57f";
    ctx.beginPath();
    ctx.moveTo(0, -r + 1);
    ctx.lineTo(-5, -r + 9);
    ctx.lineTo(5, -r + 9);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    const maxRate = 0.35;
    const drawRateBar = (x, y, len, horiz, rate) => {
      const norm = Math.max(-1, Math.min(1, rate / maxRate));
      ctx.strokeStyle = "#2c3644";
      ctx.lineWidth = 4;
      ctx.beginPath();
      if (horiz) {
        ctx.moveTo(x - len, y);
        ctx.lineTo(x + len, y);
      } else {
        ctx.moveTo(x, y - len);
        ctx.lineTo(x, y + len);
      }
      ctx.stroke();
      const offset = norm * len;
      ctx.fillStyle = "#f5b942";
      ctx.beginPath();
      if (horiz) {
        ctx.arc(x + offset, y, 3, 0, Math.PI * 2);
      } else {
        ctx.arc(x, y - offset, 3, 0, Math.PI * 2);
      }
      ctx.fill();
    };
    drawRateBar(cx, 7, 24, true, snapshot.yawRateRadS);
    drawRateBar(w - 7, cy, 24, false, snapshot.pitchRateRadS);
    drawRateBar(cx, h - 7, 24, true, snapshot.rollRateRadS);
  }
  updateXPointer(snapshot) {
    const cosY = Math.cos(snapshot.yawRad);
    const sinY = Math.sin(snapshot.yawRad);
    const velFwdMs = snapshot.velDownrangeMs * cosY + snapshot.velCrossrangeMs * sinY;
    const velLatMs = -snapshot.velDownrangeMs * sinY + snapshot.velCrossrangeMs * cosY;
    const fwdFps = velFwdMs * FT_PER_M;
    const latFps = velLatMs * FT_PER_M;
    const maxAbs = Math.max(Math.abs(fwdFps), Math.abs(latFps));
    const scaleMax = maxAbs <= 10.5 ? 10 : 100;
    this.xptrScaleTag.textContent = scaleMax === 10 ? "HI \xB110" : "LO \xB1100";
    const maxDeflectionPx = 56;
    const latOffset = Math.max(-1, Math.min(1, latFps / scaleMax)) * maxDeflectionPx;
    const fwdOffset = Math.max(-1, Math.min(1, fwdFps / scaleMax)) * maxDeflectionPx;
    const x = 80 + latOffset;
    const y = 80 - fwdOffset;
    this.xptrNeedleLat.setAttribute("x1", x.toFixed(1));
    this.xptrNeedleLat.setAttribute("x2", x.toFixed(1));
    this.xptrNeedleFwd.setAttribute("y1", y.toFixed(1));
    this.xptrNeedleFwd.setAttribute("y2", y.toFixed(1));
    this.valFwdFps.textContent = `${fwdFps >= 0 ? "+" : ""}${fwdFps.toFixed(1)}`;
    this.valLatFps.textContent = `${latFps >= 0 ? "+" : ""}${latFps.toFixed(1)}`;
  }
  updateAltRateTape(snapshot) {
    const aglFt = Math.max(0, snapshot.aglM * FT_PER_M);
    const hdotFps = snapshot.velVerticalMs * FT_PER_M;
    this.valAglFt.textContent = Math.round(aglFt).toLocaleString("en-US");
    this.valHdotFps.textContent = `${hdotFps >= 0 ? "+" : ""}${hdotFps.toFixed(1)}`;
    const altStep = aglFt <= 200 ? 10 : aglFt <= 2e3 ? 100 : 500;
    const pxPerAltStep = 22;
    const baseAlt = Math.floor(aglFt / altStep) * altStep;
    this.tapeAltMarks.replaceChildren();
    for (let k = -3; k <= 4; k++) {
      const val = baseAlt + k * altStep;
      if (val < 0) continue;
      const y = 80 - (val - aglFt) / altStep * pxPerAltStep;
      if (y < 22 || y > 152) continue;
      this.tapeAltMarks.appendChild(
        createSvgEl("line", {
          x1: "54",
          y1: y.toFixed(1),
          x2: "69",
          y2: y.toFixed(1),
          class: "tape-tick"
        })
      );
      const txt = createSvgEl("text", {
        x: "50",
        y: (y + 3).toFixed(1),
        class: "tape-text"
      });
      txt.textContent = val >= 1e3 ? `${(val / 1e3).toFixed(1)}k` : String(val);
      this.tapeAltMarks.appendChild(txt);
    }
    const rateStep = Math.abs(hdotFps) <= 18 ? 2 : 10;
    const pxPerRateStep = 22;
    const baseRate = Math.floor(hdotFps / rateStep) * rateStep;
    this.tapeRateMarks.replaceChildren();
    for (let k = -3; k <= 4; k++) {
      const val = baseRate + k * rateStep;
      const y = 80 - (val - hdotFps) / rateStep * pxPerRateStep;
      if (y < 22 || y > 152) continue;
      this.tapeRateMarks.appendChild(
        createSvgEl("line", {
          x1: "132",
          y1: y.toFixed(1),
          x2: "147",
          y2: y.toFixed(1),
          class: "tape-tick"
        })
      );
      const txt = createSvgEl("text", {
        x: "129",
        y: (y + 3).toFixed(1),
        class: "tape-text"
      });
      txt.textContent = `${val > 0 ? "+" : ""}${val}`;
      this.tapeRateMarks.appendChild(txt);
    }
  }
  updatePropellantAndLamps(snapshot) {
    const dpsPct = Math.max(0, Math.min(100, snapshot.fuelPercent));
    const thrustPct = snapshot.engineCutoff ? 0 : Math.round(snapshot.throttle * 100);
    const hoverSec = Math.max(0, Math.round(snapshot.hoverSecondsRemaining));
    const rcsPct = Math.max(0, Math.min(100, snapshot.rcsFuelKg / RCS_INITIAL_FUEL_KG * 100));
    this.valThrustPct.textContent = `THR ${thrustPct}%`;
    this.valDpsPct.textContent = `${dpsPct.toFixed(1)}%`;
    this.barDps.style.width = `${dpsPct.toFixed(1)}%`;
    this.barDps.classList.toggle("is-low", snapshot.lowLevelWarning && !snapshot.bingoWarning);
    this.barDps.classList.toggle("is-bingo", snapshot.bingoWarning);
    this.valHoverSec.textContent = `${hoverSec} s`;
    this.lampLowLevel.classList.toggle("is-lit", snapshot.lowLevelWarning);
    this.lampBingo.classList.toggle("is-lit", snapshot.bingoWarning);
    this.valRcsPct.textContent = `${rcsPct.toFixed(0)}%`;
    this.barRcs.style.width = `${rcsPct.toFixed(1)}%`;
    this.lampLrAlt.classList.toggle("is-lit", !snapshot.lrLocked);
    this.lampLrVel.classList.toggle("is-lit", !snapshot.lrLocked);
    this.lampContactLight.classList.toggle("is-lit", snapshot.contactLight);
    this.btnEngineStop.classList.toggle("is-cutoff", snapshot.engineCutoff);
    const isManualMode = snapshot.mode === "P66" || snapshot.mode === "P67";
    this.lampPgnsMode.classList.toggle("is-manual", isManualMode);
    if (snapshot.mode === "P66") {
      this.lampPgnsMode.textContent = "ATT HOLD \xB7 P66 ROD";
    } else if (snapshot.mode === "P67") {
      this.lampPgnsMode.textContent = "P67 MANUAL THROTTLE";
    } else if (snapshot.mode === "P68") {
      this.lampPgnsMode.textContent = "P68 LANDED";
    } else if (snapshot.mode === "P00") {
      this.lampPgnsMode.textContent = "P00 STANDBY";
    } else {
      this.lampPgnsMode.textContent = `PGNS AUTO \xB7 ${snapshot.mode}`;
    }
  }
};

// sim/src/main.ts
function parseInitialParams() {
  const params = new URLSearchParams(window.location.search);
  const scenarioId = params.get("mission") || "t1-hover-touchdown";
  const rawDiff = (params.get("difficulty") || "ASTRONAUT").toUpperCase();
  const difficulty = rawDiff === "ROOKIE" || rawDiff === "COMMANDER" ? rawDiff : "ASTRONAUT";
  return { scenarioId, difficulty };
}
function bootstrapSimulator() {
  const canvasContainer = document.getElementById("lunar-canvas-container");
  if (!canvasContainer) {
    throw new Error("Missing #lunar-canvas-container");
  }
  const { scenarioId, difficulty } = parseInitialParams();
  const sim = new Simulation(scenarioId, difficulty);
  const lunarScene = createLunarScene();
  lunarScene.init(canvasContainer, sim.getTerrain());
  const voiceAudio = new VoiceAndAudioController();
  const instruments = new InstrumentsPanel();
  let currentControl = createNeutralControlInput();
  const unlockAudio = () => {
    voiceAudio.unlock();
  };
  window.addEventListener("pointerdown", unlockAudio, { once: true });
  const hud = new HudAndModals({
    onSelectScenario: (nextScenarioId, nextDifficulty) => {
      unlockAudio();
      loadScenario(nextScenarioId, nextDifficulty);
    },
    onResetMission: () => {
      unlockAudio();
      resetMission();
    },
    onSetTimeWarp: (warp) => {
      unlockAudio();
      sim.setTimeWarp(warp);
      syncVisuals(0);
    },
    onToggleMute: () => {
      unlockAudio();
      const nextMuted = !voiceAudio.isMuted();
      voiceAudio.setMuted(nextMuted);
      return nextMuted;
    }
  });
  const dskyPanel = new DskyPanel({
    onKeyPress: (key) => {
      unlockAudio();
      sim.pressDskyKey(key);
      syncVisuals(0);
    },
    onOpenBookTopic: (topicId) => {
      hud.openBookTopic(topicId);
    }
  });
  const controls = new CockpitControls({
    onControlChange: (partial) => {
      currentControl = { ...currentControl, ...partial };
      sim.setControlInput(partial);
    },
    onRodClick: (deltaFps) => {
      sim.clickRod(deltaFps);
      syncVisuals(0);
    },
    onAttHold: () => {
      sim.requestAttHold();
      syncVisuals(0);
    },
    onEngineStop: () => {
      sim.triggerEngineStop();
      syncVisuals(0);
    },
    onEnterManualThrottle: (initialThrottle) => {
      sim.enterManualThrottleP67(initialThrottle);
      syncVisuals(0);
    },
    onReturnAutoThrottle: () => {
      sim.returnToAutoThrottleP66();
      syncVisuals(0);
    },
    onUserInteraction: unlockAudio,
    isModalBlockingKeys: () => hud.isBlockingKeyboard()
  });
  function syncVisuals(elapsedS) {
    const callouts = sim.drainCallouts();
    if (callouts.length > 0) {
      voiceAudio.enqueueCallouts(callouts);
    }
    const snapshot = sim.getSnapshot();
    voiceAudio.update(snapshot, currentControl, elapsedS);
    lunarScene.update(snapshot);
    instruments.update(snapshot);
    dskyPanel.update(snapshot);
    hud.update(snapshot, voiceAudio.getActiveCaption(), voiceAudio.getCaptionLog());
    return snapshot;
  }
  function loadScenario(nextId, nextDiff = sim.getSnapshot().difficulty) {
    currentControl = createNeutralControlInput();
    sim.loadScenario(nextId, nextDiff);
    voiceAudio.reset();
    lunarScene.setTerrain(sim.getTerrain());
    hud.setScenario(sim.getScenario(), nextDiff);
    syncVisuals(0);
  }
  function resetMission() {
    currentControl = createNeutralControlInput();
    sim.reset();
    voiceAudio.reset();
    hud.setScenario(sim.getScenario(), sim.getSnapshot().difficulty);
    syncVisuals(0);
  }
  hud.setScenario(sim.getScenario(), difficulty);
  syncVisuals(0);
  let lastTimestampMs = performance.now();
  let rafId = 0;
  const tick = (nowMs) => {
    const rawDtS = Math.max(0, (nowMs - lastTimestampMs) / 1e3);
    lastTimestampMs = nowMs;
    const preSnapshot = sim.getSnapshot();
    controls.stepFrame(Math.min(0.1, rawDtS), preSnapshot);
    sim.advanceFrame(rawDtS);
    syncVisuals(Math.min(0.1, rawDtS));
    rafId = window.requestAnimationFrame(tick);
  };
  rafId = window.requestAnimationFrame(tick);
  window.__APOLLO_SIM__ = {
    getSnapshot: () => sim.getSnapshot(),
    isWebGLActive: () => lunarScene.isWebGLActive(),
    loadScenario: (id, diff) => loadScenario(id, diff),
    reset: () => resetMission(),
    pressDskyKey: (key) => {
      sim.pressDskyKey(key);
      syncVisuals(0);
    },
    clickRod: (delta) => {
      sim.clickRod(delta);
      syncVisuals(0);
    },
    requestAttHold: () => {
      sim.requestAttHold();
      syncVisuals(0);
    },
    triggerEngineStop: () => {
      sim.triggerEngineStop();
      syncVisuals(0);
    },
    setControlInput: (partial) => {
      currentControl = { ...currentControl, ...partial };
      sim.setControlInput(partial);
      syncVisuals(0);
    },
    setTimeWarp: (warp) => {
      sim.setTimeWarp(warp);
      syncVisuals(0);
    },
    stepSeconds: (durationS) => {
      sim.stepSeconds(durationS);
      syncVisuals(durationS);
    },
    openBookTopic: (topicId) => hud.openBookTopic(topicId),
    openMissionModal: () => hud.openMissionModal(),
    getCaptionLog: () => voiceAudio.getCaptionLog()
  };
  window.addEventListener("beforeunload", () => {
    window.cancelAnimationFrame(rafId);
    controls.dispose();
    voiceAudio.dispose();
    lunarScene.dispose();
  });
}
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrapSimulator);
} else {
  bootstrapSimulator();
}
//# sourceMappingURL=main.js.map
