import { FT_PER_M, NMI_PER_M } from "./constants.ts";
import type { DskyKey, DskyLamps, DskySnapshot, GuidanceMode } from "./types.ts";

export interface DskyTelemetryInput {
  mode: GuidanceMode;
  slantRangeM: number;
  tGoS: number;
  deltaHM: number;
  redesignationTimeS: number;
  lpdElevationDeg: number;
  velVerticalMs: number;
  velHorizMs: number;
  aglM: number;
  lrLocked: boolean;
  lrUpdatesEnabled: boolean;
  failReg: readonly [string, string, string];
  downrangeM: number;
  crossrangeM: number;
  missionTimeS: number;
  bailoutResetTimerS: number;
}

export interface DskyCommandEffect {
  switchMode?: GuidanceMode;
  enableLrUpdates?: boolean;
  clearAlarms?: boolean;
  confirmPro?: boolean;
}

export function formatSigned6(value: number): string {
  const clamped = Math.max(-99999, Math.min(99999, Math.round(value)));
  const sign = clamped < 0 ? "-" : "+";
  const digits = Math.abs(clamped).toString().padStart(5, "0");
  return `${sign}${digits}`;
}

export function formatOctal6(octal5: string): string {
  const clean = octal5.replace(/[^0-7]/g, "").slice(-5).padStart(5, "0");
  return ` ${clean}`;
}

export function defaultMonitorForMode(mode: GuidanceMode): { verb: string; noun: string } {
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

type EntryTarget = "NONE" | "VERB" | "NOUN" | "PROGRAM";

export class DskyController {
  private program = "63";
  private verb = "16";
  private noun = "68";
  private r1 = "+00000";
  private r2 = "+00000";
  private r3 = "+00000";

  private entryTarget: EntryTarget = "NONE";
  private entryBuffer = "";
  private awaitingProgram = false;
  private dspLock = false;
  private lockedVerb = "05";
  private lockedNoun = "09";
  private p64ProConfirmed = false;
  private lampTestTimerS = 0;
  private progLamp = false;
  private restartLamp = false;
  private oprErrLamp = false;
  private uplinkFlashTimerS = 0;

  reset(initialMode: GuidanceMode): void {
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

  notifyAlarm(): void {
    this.progLamp = true;
    this.restartLamp = true;
  }

  notifyUplink(durationS = 0.6): void {
    this.uplinkFlashTimerS = Math.max(this.uplinkFlashTimerS, durationS);
  }

  onModeChanged(mode: GuidanceMode): void {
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

  pressKey(key: DskyKey, currentMode: GuidanceMode): DskyCommandEffect {
    const effect: DskyCommandEffect = {};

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
      // Sign key outside numeric register load is ignored cleanly
      return effect;
    }

    if (key === "ENTR") {
      if (this.awaitingProgram && this.entryTarget === "PROGRAM") {
        const targetCode = this.entryBuffer.padStart(2, "0");
        this.awaitingProgram = false;
        this.entryTarget = "NONE";
        this.entryBuffer = "";
        if (
          targetCode === "00" ||
          targetCode === "63" ||
          targetCode === "64" ||
          targetCode === "65" ||
          targetCode === "66" ||
          targetCode === "67" ||
          targetCode === "68"
        ) {
          const nextMode = `P${targetCode}` as GuidanceMode;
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
        this.lampTestTimerS = 3.0;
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

      // Unsupported verb/noun combination lights OPR ERR without crashing
      this.oprErrLamp = true;
      return effect;
    }

    return effect;
  }

  step(dt: number, telemetry: DskyTelemetryInput): void {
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

    // Update display registers R1, R2, R3 according to active verb/noun
    const activeNoun = this.noun.trim().padStart(2, "0");
    if (this.verb === "05" && activeNoun === "09") {
      this.r1 = formatOctal6(telemetry.failReg[0]);
      this.r2 = formatOctal6(telemetry.failReg[1]);
      this.r3 = formatOctal6(telemetry.failReg[2]);
    } else if (activeNoun === "68") {
      // N68: R1 = slant range (+XX.XX nmi as +01942), R2 = TTF (+0MMSS), R3 = DELTAH (ft)
      const slantNmiHundredths = Math.round(telemetry.slantRangeM * NMI_PER_M * 100);
      const tGoClamped = Math.max(0, Math.round(telemetry.tGoS));
      const mm = Math.floor(tGoClamped / 60);
      const ss = tGoClamped % 60;
      const ttfPacked = mm * 100 + ss;
      const deltaHFt = telemetry.lrUpdatesEnabled
        ? Math.round(telemetry.deltaHM * FT_PER_M * 0.05)
        : Math.round(telemetry.deltaHM * FT_PER_M);
      this.r1 = formatSigned6(slantNmiHundredths);
      this.r2 = formatSigned6(ttfPacked);
      this.r3 = formatSigned6(deltaHFt);
    } else if (activeNoun === "64") {
      // N64: R1 = TREDES (2 digits s) + LOOKANGL (2 digits deg) + 0 (e.g. +04542)
      const tRed = Math.max(0, Math.min(99, Math.round(telemetry.redesignationTimeS)));
      const look = Math.max(0, Math.min(99, Math.round(telemetry.lpdElevationDeg)));
      const r1Packed = tRed * 1000 + look * 10;
      const hdotTenthsFps = Math.round(telemetry.velVerticalMs * FT_PER_M * 10);
      const hCalcFt = Math.round(telemetry.aglM * FT_PER_M);
      this.r1 = formatSigned6(r1Packed);
      this.r2 = formatSigned6(hdotTenthsFps);
      this.r3 = formatSigned6(hCalcFt);
    } else if (activeNoun === "60") {
      // N60: R1 = VHORIZ (0.1 ft/s), R2 = HDOT (0.1 ft/s), R3 = HCALC (ft)
      const vHorizTenthsFps = Math.round(telemetry.velHorizMs * FT_PER_M * 10);
      const hdotTenthsFps = Math.round(telemetry.velVerticalMs * FT_PER_M * 10);
      const hCalcFt = Math.round(telemetry.aglM * FT_PER_M);
      this.r1 = formatSigned6(vHorizTenthsFps);
      this.r2 = formatSigned6(hdotTenthsFps);
      this.r3 = formatSigned6(hCalcFt);
    } else if (activeNoun === "43") {
      // N43: Apollo 11 Tranquility Base coordinates adjusted by local offset
      // Nominal 0.67408 N -> +00067, 23.47297 E -> +02347, alt -> +00000
      const latHundredths = Math.round((0.67408 + telemetry.crossrangeM / 30320) * 100);
      const lonHundredths = Math.round((23.47297 - telemetry.downrangeM / 30320) * 100);
      const hCalcFt = Math.round(telemetry.aglM * FT_PER_M);
      this.r1 = formatSigned6(latHundredths);
      this.r2 = formatSigned6(lonHundredths);
      this.r3 = formatSigned6(hCalcFt);
    }
  }

  isP64ProConfirmed(): boolean {
    return this.p64ProConfirmed;
  }

  getSnapshot(telemetry: DskyTelemetryInput): DskySnapshot {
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
    const vnFlashing =
      this.awaitingProgram ||
      (telemetry.mode === "P64" && !this.p64ProConfirmed && !this.dspLock);

    const lamps: DskyLamps = {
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
}
