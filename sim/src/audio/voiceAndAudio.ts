import type { ControlInput, SimSnapshot, VoiceCalloutEvent } from "../physics/types.ts";

export interface CaptionEntry {
  id: string;
  speaker: "ALDRIN" | "HOUSTON" | "ARMSTRONG";
  text: string;
  priority: "LOW" | "NORMAL" | "HIGH";
  timestampS: number;
  bookTopicId?: string;
  durationS: number;
  remainingS: number;
}

interface VoiceProfile {
  pitch: number;
  rate: number;
}

const VOICE_PROFILES: Record<VoiceCalloutEvent["speaker"], VoiceProfile> = {
  ALDRIN: { pitch: 1.0, rate: 1.06 },
  HOUSTON: { pitch: 1.08, rate: 1.12 },
  ARMSTRONG: { pitch: 0.88, rate: 0.96 }
};

const QUINDAR_INTRO_HZ = 2524;
const QUINDAR_OUTRO_HZ = 2475;
const MAX_CAPTION_LOG = 80;
const MAX_PENDING_QUEUE = 12;

type AudioContextCtor = typeof AudioContext;

function getAudioContextConstructor(): AudioContextCtor | null {
  if (typeof window === "undefined") {
    return null;
  }
  const win = window as unknown as {
    AudioContext?: AudioContextCtor;
    webkitAudioContext?: AudioContextCtor;
  };
  return win.AudioContext ?? win.webkitAudioContext ?? null;
}

export class VoiceAndAudioController {
  private muted = false;
  private unlocked = false;
  private disposed = false;

  // Non-blocking caption queue state
  private activeCaption: CaptionEntry | null = null;
  private pendingCaptions: CaptionEntry[] = [];
  private captionLog: CaptionEntry[] = [];
  private seenCalloutIds = new Set<string>();

  // Web Audio nodes (created lazily on unlock)
  private audioCtx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private engineGain: GainNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private engineNoiseSource: AudioBufferSourceNode | null = null;
  private engineSubOsc: OscillatorNode | null = null;
  private engineSubGain: GainNode | null = null;
  private rcsGain: GainNode | null = null;
  private rcsNoiseSource: AudioBufferSourceNode | null = null;

  // Edge tracking for procedural event cues
  private prevAlarmKey: string | null = null;
  private prevContactLight = false;
  private prevBingoWarning = false;
  private prevRcsFiring = false;
  private rcsBurstCooldownS = 0;

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.audioCtx) {
      try {
        this.masterGain.gain.setTargetAtTime(
          muted ? 0 : 0.65,
          this.audioCtx.currentTime,
          0.02
        );
      } catch {
        // Ignore audio state errors in restricted contexts
      }
    }
    if (muted) {
      this.cancelSpeech();
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  unlock(): void {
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
          // Ignore autoplay restriction errors
        });
      }
    } catch {
      this.audioCtx = null;
    }
  }

  private initAudioGraph(ctx: AudioContext): void {
    const master = ctx.createGain();
    master.gain.value = this.muted ? 0 : 0.65;
    master.connect(ctx.destination);
    this.masterGain = master;

    // Shared white-noise buffer (2 s seamless loop)
    const sampleRate = ctx.sampleRate || 44100;
    const bufferLen = sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferLen, sampleRate);
    const channelData = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferLen; i++) {
      channelData[i] = Math.random() * 2 - 1;
    }

    // DPS engine rumble chain: noise -> lowpass -> engineGain -> master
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

    // Subtle 55 Hz DPS combustion sub-harmonic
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

    // RCS thruster hiss chain: noise -> bandpass -> rcsGain -> master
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

  enqueueCallouts(events: readonly VoiceCalloutEvent[]): void {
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
        if (oldest !== undefined) {
          this.seenCalloutIds.delete(oldest);
        }
      }

      const durationS = Math.max(3.0, Math.min(8.5, 1.8 + evt.text.length * 0.055));
      const entry: CaptionEntry = {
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
        // High-priority callouts preempt active non-high captions or clear stale backlog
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

  private activateCaption(entry: CaptionEntry): void {
    this.activeCaption = entry;

    if (entry.speaker === "HOUSTON") {
      const outroDelayS = Math.max(0.7, Math.min(3.5, entry.text.length * 0.042));
      this.playQuindarPair(outroDelayS);
    }

    this.speakBestEffort(entry);
  }

  private speakBestEffort(entry: CaptionEntry): void {
    if (this.muted || this.disposed) {
      return;
    }
    if (
      typeof window === "undefined" ||
      !("speechSynthesis" in window) ||
      typeof SpeechSynthesisUtterance === "undefined"
    ) {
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

      // Fire-and-forget: never await onend/onerror
      synth.speak(utterance);
    } catch {
      // Headless / sandboxed environments may throw or lack voices; captions still proceed
    }
  }

  private cancelSpeech(): void {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore speechSynthesis errors
    }
  }

  private playQuindarPair(outroDelayS: number): void {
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
      // Ignore Web Audio errors
    }
  }

  private playAlarmChime(): void {
    if (this.muted || !this.unlocked || !this.audioCtx || !this.masterGain) {
      return;
    }
    const ctx = this.audioCtx;
    const master = this.masterGain;
    try {
      const now = ctx.currentTime;
      // Master Alarm / Caution dual-pulse alert chime
      this.scheduleTone(ctx, master, 880, now, 0.12, 0.11, "triangle");
      this.scheduleTone(ctx, master, 1174.66, now + 0.14, 0.12, 0.11, "triangle");
      this.scheduleTone(ctx, master, 880, now + 0.28, 0.14, 0.10, "triangle");
    } catch {
      // Ignore Web Audio errors
    }
  }

  private playContactLightCue(): void {
    if (this.muted || !this.unlocked || !this.audioCtx || !this.masterGain) {
      return;
    }
    const ctx = this.audioCtx;
    const master = this.masterGain;
    try {
      const now = ctx.currentTime;
      // Crisp microswitch relay click + indicator chime
      this.scheduleTone(ctx, master, 220, now, 0.03, 0.16, "square");
      this.scheduleTone(ctx, master, 1318.5, now + 0.02, 0.16, 0.09, "sine");
    } catch {
      // Ignore Web Audio errors
    }
  }

  private playBingoCue(): void {
    if (this.muted || !this.unlocked || !this.audioCtx || !this.masterGain) {
      return;
    }
    const ctx = this.audioCtx;
    const master = this.masterGain;
    try {
      const now = ctx.currentTime;
      this.scheduleTone(ctx, master, 660, now, 0.14, 0.08, "sine");
      this.scheduleTone(ctx, master, 660, now + 0.20, 0.14, 0.08, "sine");
    } catch {
      // Ignore Web Audio errors
    }
  }

  private scheduleTone(
    ctx: AudioContext,
    dest: AudioNode,
    freqHz: number,
    startTime: number,
    durationS: number,
    peakGain: number,
    type: OscillatorType
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqHz, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.012);
    gain.gain.setValueAtTime(peakGain, Math.max(startTime + 0.015, startTime + durationS - 0.025));
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationS);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + durationS + 0.01);
  }

  update(snapshot: SimSnapshot, control: ControlInput, dtS: number): void {
    if (this.disposed) {
      return;
    }

    const clampedDt = Math.max(0, Math.min(60, dtS));

    // Advance active non-blocking caption purely by elapsed time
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

    // Edge-triggered cockpit audio cues
    const alarmKey =
      snapshot.dsky.lamps.prog && snapshot.activeAlarmOctal
        ? `${snapshot.activeAlarmOctal}:${snapshot.bailoutResetTimerS > 0 ? "1" : "0"}`
        : null;
    if (
      snapshot.dsky.lamps.prog &&
      snapshot.activeAlarmOctal &&
      alarmKey !== this.prevAlarmKey &&
      snapshot.bailoutResetTimerS > 0
    ) {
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

  private updateContinuousAudio(snapshot: SimSnapshot, control: ControlInput): void {
    if (!this.audioCtx || !this.engineGain || !this.engineFilter || !this.engineSubGain || !this.rcsGain) {
      return;
    }
    const ctx = this.audioCtx;
    const now = ctx.currentTime;

    const engineActive =
      !this.muted &&
      this.unlocked &&
      snapshot.outcome === "ACTIVE" &&
      !snapshot.engineCutoff &&
      snapshot.fuelMassKg > 0 &&
      snapshot.throttle > 0.01;

    const throttleNorm = engineActive ? Math.max(0, Math.min(1, snapshot.throttle)) : 0;
    const targetEngineGain = engineActive ? 0.03 + throttleNorm * 0.16 : 0;
    const targetSubGain = engineActive ? 0.015 + throttleNorm * 0.065 : 0;
    const targetFilterHz = 95 + throttleNorm * 240;

    try {
      this.engineGain.gain.setTargetAtTime(targetEngineGain, now, 0.05);
      this.engineSubGain.gain.setTargetAtTime(targetSubGain, now, 0.05);
      this.engineFilter.frequency.setTargetAtTime(targetFilterHz, now, 0.06);

      const manualControlMode = snapshot.mode === "P66" || snapshot.mode === "P67";
      const stickActive =
        manualControlMode &&
        (Math.abs(control.acaPitch) > 0.08 ||
          Math.abs(control.acaRoll) > 0.08 ||
          Math.abs(control.acaYaw) > 0.08 ||
          Math.abs(control.ttcaSurge) > 0.08 ||
          Math.abs(control.ttcaStrafe) > 0.08);
      const autoDapSlew =
        (snapshot.mode === "P63" || snapshot.mode === "P64" || snapshot.mode === "P65") &&
        (Math.abs(snapshot.pitchRateRadS) > 0.04 ||
          Math.abs(snapshot.rollRateRadS) > 0.04 ||
          Math.abs(snapshot.yawRateRadS) > 0.04);

      const rcsActive =
        !this.muted &&
        this.unlocked &&
        snapshot.outcome === "ACTIVE" &&
        snapshot.rcsFuelKg > 0 &&
        (stickActive || autoDapSlew);

      if (rcsActive && !this.prevRcsFiring && this.rcsBurstCooldownS <= 0) {
        this.rcsBurstCooldownS = 0.08;
      }
      this.prevRcsFiring = rcsActive;

      const targetRcsGain = rcsActive ? (stickActive ? 0.075 : 0.035) : 0;
      this.rcsGain.gain.setTargetAtTime(targetRcsGain, now, 0.015);
    } catch {
      // Ignore audio node errors
    }
  }

  getActiveCaption(): CaptionEntry | null {
    return this.activeCaption;
  }

  getCaptionLog(): readonly CaptionEntry[] {
    return this.captionLog;
  }

  reset(): void {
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
        // Ignore audio errors
      }
    }
  }

  dispose(): void {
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
      // Already stopped
    }

    if (this.audioCtx) {
      void this.audioCtx.close().catch(() => {
        // Ignore close error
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
}
