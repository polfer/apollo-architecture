import { VoiceAndAudioController } from "./audio/voiceAndAudio.ts";
import { createNeutralControlInput } from "./physics/constants.ts";
import { Simulation } from "./physics/simulation.ts";
import type {
  ControlInput,
  DifficultyLevel,
  DskyKey,
  SimSnapshot
} from "./physics/types.ts";
import { createLunarScene } from "./render/lunarScene.ts";
import { CockpitControls } from "./ui/controls.ts";
import { DskyPanel } from "./ui/dskyPanel.ts";
import { HudAndModals } from "./ui/hudAndModals.ts";
import { InstrumentsPanel } from "./ui/instruments.ts";

interface ApolloSimInspectHandle {
  getSnapshot: () => SimSnapshot;
  isWebGLActive: () => boolean;
  loadScenario: (scenarioId: string, difficulty?: DifficultyLevel) => void;
  reset: () => void;
  pressDskyKey: (key: DskyKey) => void;
  clickRod: (deltaFps: 1 | -1) => void;
  requestAttHold: () => void;
  triggerEngineStop: () => void;
  setControlInput: (partial: Partial<ControlInput>) => void;
  setTimeWarp: (warp: 1 | 2 | 4) => void;
  stepSeconds: (durationS: number) => void;
  openBookTopic: (topicId: string) => void;
  openMissionModal: () => void;
  getCaptionLog: () => ReturnType<VoiceAndAudioController["getCaptionLog"]>;
}

declare global {
  interface Window {
    __APOLLO_SIM__?: ApolloSimInspectHandle;
  }
}

function parseInitialParams(): { scenarioId: string; difficulty: DifficultyLevel } {
  const params = new URLSearchParams(window.location.search);
  const scenarioId = params.get("mission") || "t1-hover-touchdown";
  const rawDiff = (params.get("difficulty") || "ASTRONAUT").toUpperCase();
  const difficulty: DifficultyLevel =
    rawDiff === "ROOKIE" || rawDiff === "COMMANDER" ? rawDiff : "ASTRONAUT";
  return { scenarioId, difficulty };
}

function bootstrapSimulator(): void {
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

  let currentControl: ControlInput = createNeutralControlInput();

  const unlockAudio = (): void => {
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

  function syncVisuals(elapsedS: number): SimSnapshot {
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

  function loadScenario(nextId: string, nextDiff: DifficultyLevel = sim.getSnapshot().difficulty): void {
    currentControl = createNeutralControlInput();
    sim.loadScenario(nextId, nextDiff);
    voiceAudio.reset();
    lunarScene.setTerrain(sim.getTerrain());
    hud.setScenario(sim.getScenario(), nextDiff);
    syncVisuals(0);
  }

  function resetMission(): void {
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

  const tick = (nowMs: number): void => {
    const rawDtS = Math.max(0, (nowMs - lastTimestampMs) / 1000);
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
