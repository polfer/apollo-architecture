import {
  BAILOUT_RESET_DURATION_S,
  MAX_CORE_SETS,
  MAX_VAC_AREAS,
  RR_SLEW_CYCLE_STEAL_FRACTION
} from "./constants.ts";
import type { ExecutivePoolState } from "./types.ts";

export interface JobAllocationResult {
  accepted: boolean;
  alarmOctal: "01201" | "01202" | null;
  reason: string | null;
}

export class ExecutiveAlarmController {
  private vacUsed = 1;
  private coreSetsUsed = 2;
  private rrSlewActive = false;
  private failReg: [string, string, string] = ["00000", "00000", "00000"];
  private lastAlarmOctal: string | null = null;
  private bailoutResetTimerS = 0;
  private alarmCount = 0;

  reset(): void {
    this.vacUsed = 1;
    this.coreSetsUsed = 2;
    this.rrSlewActive = false;
    this.failReg = ["00000", "00000", "00000"];
    this.lastAlarmOctal = null;
    this.bailoutResetTimerS = 0;
    this.alarmCount = 0;
  }

  setRrSlewActive(active: boolean): void {
    this.rrSlewActive = active;
  }

  setPoolUsage(vacUsed: number, coreSetsUsed: number): void {
    this.vacUsed = Math.max(0, Math.floor(vacUsed));
    this.coreSetsUsed = Math.max(0, Math.floor(coreSetsUsed));
  }

  /**
   * Simulates EXECUTIVE.agc FINDVAC2 -> NOVAC2 allocation.
   * Checks VAC1USE..VAC5USE first (raises 01201 if vacUsed >= MAX_VAC_AREAS),
   * then checks the 7 Core Sets (raises 01202 if coreSetsUsed >= MAX_CORE_SETS).
   */
  requestFindVacJob(): JobAllocationResult {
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
  requestNoVacJob(): JobAllocationResult {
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
  triggerExecutiveOverload(code: "01201" | "01202"): JobAllocationResult {
    if (code === "01201") {
      this.vacUsed = MAX_VAC_AREAS;
      return this.requestFindVacJob();
    }
    this.coreSetsUsed = MAX_CORE_SETS;
    return this.requestNoVacJob();
  }

  private triggerBailout(octalCode: "01201" | "01202"): void {
    // Shift FAILREG[0..2] (keeping latest alarm in FAILREG[0] or oldest-to-newest)
    this.failReg = [octalCode, this.failReg[0], this.failReg[1]];
    this.lastAlarmOctal = octalCode;
    this.alarmCount += 1;
    // BAILOUT drops non-essential display/downlink jobs and resets Executive pools
    // over 150 ms without interrupting SERVICER, DAP, or DPS throttle physics.
    this.bailoutResetTimerS = BAILOUT_RESET_DURATION_S;
    this.vacUsed = 1;
    this.coreSetsUsed = 2;
  }

  clearFailReg(): void {
    this.failReg = ["00000", "00000", "00000"];
    this.lastAlarmOctal = null;
  }

  step(dt: number, nominalVacUsed: number, nominalCoreSetsUsed: number): void {
    if (this.bailoutResetTimerS > 0) {
      this.bailoutResetTimerS = Math.max(0, this.bailoutResetTimerS - dt);
      return;
    }
    // Nominal steady-state pool occupancy increases slightly when RR slew steals ~15% CPU
    const rrPenalty = this.rrSlewActive ? 1 : 0;
    this.vacUsed = Math.min(MAX_VAC_AREAS - 1, Math.max(1, nominalVacUsed));
    this.coreSetsUsed = Math.min(MAX_CORE_SETS - 1, Math.max(1, nominalCoreSetsUsed + rrPenalty));
  }

  getState(): ExecutivePoolState {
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
}
