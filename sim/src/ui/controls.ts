import { DIFFICULTY_CONFIGS, FT_PER_M } from "../physics/constants.ts";
import type { ControlInput, SimSnapshot } from "../physics/types.ts";

export interface ControlsCallbacks {
  onControlChange: (partial: Partial<ControlInput>) => void;
  onRodClick: (deltaFps: 1 | -1) => void;
  onAttHold: () => void;
  onEngineStop: () => void;
  onEnterManualThrottle: (initialThrottle?: number) => void;
  onReturnAutoThrottle: () => void;
  onUserInteraction: () => void;
  isModalBlockingKeys: () => boolean;
}

export class CockpitControls {
  private readonly callbacks: ControlsCallbacks;
  private readonly pressedCodes = new Set<string>();
  private readonly pressedPads = new Set<string>();

  private readonly btnEngineStop: HTMLButtonElement;
  private readonly btnAttHold: HTMLButtonElement;
  private readonly btnLevelAssist: HTMLButtonElement;
  private readonly btnRodMinus: HTMLButtonElement;
  private readonly btnRodPlus: HTMLButtonElement;
  private readonly btnAutoThrottle: HTMLButtonElement;
  private readonly throttleSlider: HTMLInputElement;
  private readonly acaRoleTag: HTMLElement;
  private readonly ttcaModeTag: HTMLElement;
  private readonly valRodFps: HTMLElement;

  private manualThrottleValue: number | null = null;
  private lastSnapshot: SimSnapshot | null = null;
  private padHoldLevel = false;

  private readonly keyDownHandler: (e: KeyboardEvent) => void;
  private readonly keyUpHandler: (e: KeyboardEvent) => void;
  private readonly blurHandler: () => void;

  constructor(callbacks: ControlsCallbacks, root: Document = document) {
    this.callbacks = callbacks;

    this.btnEngineStop = this.mustEl(root, "btn-engine-stop") as HTMLButtonElement;
    this.btnAttHold = this.mustEl(root, "btn-att-hold") as HTMLButtonElement;
    this.btnLevelAssist = this.mustEl(root, "btn-level-assist") as HTMLButtonElement;
    this.btnRodMinus = this.mustEl(root, "btn-rod-minus") as HTMLButtonElement;
    this.btnRodPlus = this.mustEl(root, "btn-rod-plus") as HTMLButtonElement;
    this.btnAutoThrottle = this.mustEl(root, "btn-auto-throttle") as HTMLButtonElement;
    this.throttleSlider = this.mustEl(root, "slider-ttca-throttle") as HTMLInputElement;
    this.acaRoleTag = this.mustEl(root, "aca-role-tag");
    this.ttcaModeTag = this.mustEl(root, "ttca-mode-tag");
    this.valRodFps = this.mustEl(root, "val-rod-fps");

    this.bindButtons(root);

    this.keyDownHandler = (e: KeyboardEvent) => this.handleKeyDown(e);
    this.keyUpHandler = (e: KeyboardEvent) => this.handleKeyUp(e);
    this.blurHandler = () => this.releaseAllInputs();

    window.addEventListener("keydown", this.keyDownHandler);
    window.addEventListener("keyup", this.keyUpHandler);
    window.addEventListener("blur", this.blurHandler);
  }

  private mustEl(root: Document, id: string): HTMLElement {
    const el = root.getElementById(id);
    if (!el) {
      throw new Error(`Missing control DOM element #${id}`);
    }
    return el;
  }

  private bindButtons(root: Document): void {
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

    // Level assist button (Rookie only)
    const setLevelHold = (active: boolean) => {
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

    // TTCA manual throttle slider (bumpless handover on input)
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

    // ACA & TTCA directional pad buttons
    const bindHoldPad = (selector: string, attr: "aca" | "ttca") => {
      const buttons = root.querySelectorAll<HTMLButtonElement>(selector);
      buttons.forEach((btn) => {
        const action = btn.dataset[attr];
        if (!action) return;
        const id = `${attr}:${action}`;

        const press = (ev: Event) => {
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

  private handleKeyDown(e: KeyboardEvent): void {
    if (this.callbacks.isModalBlockingKeys()) {
      return;
    }

    const code = e.code;
    const key = e.key;

    // Prevent scrolling on arrow keys and spacebar while cockpit is active
    if (
      code === "ArrowUp" ||
      code === "ArrowDown" ||
      code === "ArrowLeft" ||
      code === "ArrowRight" ||
      code === "Space"
    ) {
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

  private handleKeyUp(e: KeyboardEvent): void {
    if (this.pressedCodes.delete(e.code)) {
      this.emitStickState();
    }
  }

  private releaseAllInputs(): void {
    this.pressedCodes.clear();
    this.pressedPads.clear();
    this.padHoldLevel = false;
    this.emitStickState();
  }

  private isPressed(codes: readonly string[], padId?: string): boolean {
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

  private emitStickState(): void {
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

  stepFrame(dtS: number, snapshot: SimSnapshot): void {
    this.lastSnapshot = snapshot;

    // Continuous R/F manual throttle adjustment in P67
    const rHeld = this.pressedCodes.has("KeyR");
    const fHeld = this.pressedCodes.has("KeyF");
    if ((rHeld || fHeld) && snapshot.outcome === "ACTIVE") {
      const base = this.manualThrottleValue ?? snapshot.throttle;
      const delta = ((rHeld ? 1 : 0) - (fHeld ? 1 : 0)) * 0.45 * dtS;
      const next = Math.max(0.1, Math.min(1.0, base + delta));
      this.manualThrottleValue = next;
      this.callbacks.onControlChange({ manualThrottle: next });
    } else if (snapshot.mode !== "P67") {
      this.manualThrottleValue = null;
    }

    this.updateUi(snapshot);
  }

  private updateUi(snapshot: SimSnapshot): void {
    const allowLevel = DIFFICULTY_CONFIGS[snapshot.difficulty].allowLevelAssist;
    this.btnLevelAssist.hidden = !allowLevel;
    this.btnAttHold.disabled = snapshot.mode !== "P64" && snapshot.mode !== "P65";

    if (snapshot.mode === "P64") {
      this.acaRoleTag.textContent = "REDESIG ±0.5°/±2°";
    } else if (snapshot.mode === "P66" || snapshot.mode === "P67") {
      this.acaRoleTag.textContent = "ATT HOLD / RATE";
    } else {
      this.acaRoleTag.textContent = "PGNS AUTO";
    }

    const rodDisplayFps =
      snapshot.mode === "P66"
        ? snapshot.targetVerticalVelFps
        : Math.round(snapshot.velVerticalMs * FT_PER_M);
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

  dispose(): void {
    window.removeEventListener("keydown", this.keyDownHandler);
    window.removeEventListener("keyup", this.keyUpHandler);
    window.removeEventListener("blur", this.blurHandler);
  }
}
