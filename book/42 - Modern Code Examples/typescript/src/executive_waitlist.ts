/**
 * Educational TypeScript model of the Block II AGC Executive, Waitlist,
 * and PHASE-table Restart Protection (`Luminary099` architecture).
 *
 * EPISTEMIC NOTICE (`explanatory-model`):
 * This module demonstrates the software architecture of `EXECUTIVE.agc`,
 * `WAITLIST.agc`, `PHASE_TABLE_MAINTENANCE.agc`, and `RESTARTS_ROUTINE.agc`
 * using strongly typed TypeScript interfaces compatible with Node v24 native
 * type-stripping (`erasableSyntaxOnly`). It is a conceptual simulation, not
 * cycle-accurate Block II emulation.
 */

export const MAX_CORE_SETS = 7; // NO.CORES DEC 7 in Luminary099 EXECUTIVE.agc
export const MAX_VAC_AREAS = 5; // VAC1USE..VAC5USE in Luminary099 EXECUTIVE.agc
export const MAX_WAITLIST_TASKS = 9; // 9 TASKS MAXIMUM in Luminary099 WAITLIST.agc

export type AlarmCodeOctal = "01201" | "01202" | "01203";

export interface JobDescriptor {
  readonly id: string;
  readonly name: string;
  readonly priority: number;
  readonly needsVac: boolean;
  readonly restartGroup: number | null;
  remainingMs: number;
  vacIndex: number | null;
  coreSetIndex: number;
  state: "READY" | "RUNNING" | "SLEEPING" | "COMPLETED";
}

export interface WaitlistTask {
  readonly name: string;
  deltaTicks10ms: number;
  readonly onExpire: (exec: AgcExecutiveWaitlist) => void;
}

export interface PhaseCheckpoint {
  readonly group: number;
  readonly phaseSpot: string;
  readonly jobName: string;
  readonly priority: number;
  readonly needsVac: boolean;
  readonly workMs: number;
}

export interface RestartEvent {
  readonly timeMs: number;
  readonly alarmCode: AlarmCodeOctal;
  readonly reason: string;
  readonly restartedJobs: readonly string[];
  readonly droppedJobs: readonly string[];
}

export class AgcExecutiveWaitlist {
  private timeMs = 0;
  private nextJobSeq = 1;
  private coreSets: Array<JobDescriptor | null> = Array.from(
    { length: MAX_CORE_SETS },
    () => null,
  );
  private vacInUse: boolean[] = Array.from({ length: MAX_VAC_AREAS }, () => false);
  private waitlist: WaitlistTask[] = [];
  private phaseTable = new Map<number, PhaseCheckpoint>();
  public readonly restartHistory: RestartEvent[] = [];
  public readonly completedJobNames: string[] = [];

  public getTimeMs(): number {
    return this.timeMs;
  }

  public activeCoreSets(): number {
    return this.coreSets.filter((slot) => slot !== null).length;
  }

  public activeVacAreas(): number {
    return this.vacInUse.filter(Boolean).length;
  }

  public getActiveJobs(): JobDescriptor[] {
    return this.coreSets.filter((slot): slot is JobDescriptor => slot !== null);
  }

  public getWaitlistSnapshot(): ReadonlyArray<{ name: string; deltaTicks10ms: number }> {
    return this.waitlist.map((t) => ({ name: t.name, deltaTicks10ms: t.deltaTicks10ms }));
  }

  /**
   * Register or update a Restart Group (`PHASCHNG`) checkpoint.
   * Passing `phaseSpot = "INACTIVE"` clears the group (analogous to `0.1SPOT` deactivation).
   */
  public phasChng(checkpoint: PhaseCheckpoint): void {
    if (checkpoint.group < 1 || checkpoint.group > 6) {
      throw new RangeError(`AGC Restart Group must be 1..6, got ${checkpoint.group}`);
    }
    this.phaseTable.set(checkpoint.group, checkpoint);
  }

  public clearPhaseGroup(group: number): void {
    this.phaseTable.delete(group);
  }

  /**
   * `NOVAC`: Allocate a Core Set without a VAC area (for native basic jobs).
   */
  public novac(
    name: string,
    priority: number,
    workMs: number,
    restartGroup: number | null = null,
  ): JobDescriptor | null {
    return this.enqueueJob(name, priority, false, workMs, restartGroup);
  }

  /**
   * `FINDVAC`: Allocate both a VAC area and a Core Set (for Interpretive jobs).
   */
  public findvac(
    name: string,
    priority: number,
    workMs: number,
    restartGroup: number | null = null,
  ): JobDescriptor | null {
    return this.enqueueJob(name, priority, true, workMs, restartGroup);
  }

  private enqueueJob(
    name: string,
    priority: number,
    needsVac: boolean,
    workMs: number,
    restartGroup: number | null,
  ): JobDescriptor | null {
    let vacIndex: number | null = null;
    if (needsVac) {
      vacIndex = this.vacInUse.findIndex((used) => !used);
      if (vacIndex === -1) {
        this.bailoutRestart("01201", `No VAC areas available for ${name}`);
        return null;
      }
      this.vacInUse[vacIndex] = true;
    }

    const coreSetIndex = this.coreSets.findIndex((slot) => slot === null);
    if (coreSetIndex === -1) {
      if (vacIndex !== null) {
        this.vacInUse[vacIndex] = false;
      }
      this.bailoutRestart("01202", `No Core Sets available for ${name}`);
      return null;
    }

    const job: JobDescriptor = {
      id: `JOB-${this.nextJobSeq++}`,
      name,
      priority,
      needsVac,
      restartGroup,
      remainingMs: workMs,
      vacIndex,
      coreSetIndex,
      state: "READY",
    };
    this.coreSets[coreSetIndex] = job;
    return job;
  }

  public endOfJob(job: JobDescriptor): void {
    if (job.vacIndex !== null) {
      this.vacInUse[job.vacIndex] = false;
    }
    this.coreSets[job.coreSetIndex] = null;
    job.state = "COMPLETED";
    this.completedJobNames.push(job.name);
  }

  /**
   * `WAITLIST`: Insert a timed task into the 10 ms centisecond delta-time queue.
   */
  public scheduleWaitlist(
    name: string,
    delayMs: number,
    onExpire: (exec: AgcExecutiveWaitlist) => void,
  ): boolean {
    if (this.waitlist.length >= MAX_WAITLIST_TASKS) {
      this.bailoutRestart("01203", `Waitlist overflow adding ${name}`);
      return false;
    }
    let remainingTicks = Math.max(1, Math.floor(delayMs / 10));
    const nextQueue: WaitlistTask[] = [];
    let inserted = false;

    for (const existing of this.waitlist) {
      if (!inserted && remainingTicks < existing.deltaTicks10ms) {
        nextQueue.push({ name, deltaTicks10ms: remainingTicks, onExpire });
        existing.deltaTicks10ms -= remainingTicks;
        inserted = true;
      } else {
        remainingTicks -= existing.deltaTicks10ms;
      }
      nextQueue.push(existing);
    }
    if (!inserted) {
      nextQueue.push({ name, deltaTicks10ms: remainingTicks, onExpire });
    }
    this.waitlist = nextQueue;
    return true;
  }

  /**
   * `BAILOUT` software restart: discard transient jobs, clear Core Sets/VACs,
   * and re-create checkpointed jobs from active `PHASE` table groups.
   */
  public bailoutRestart(alarmCode: AlarmCodeOctal, reason: string): void {
    const droppedJobs: string[] = [];
    for (const slot of this.coreSets) {
      if (slot !== null && slot.restartGroup === null) {
        droppedJobs.push(slot.name);
      }
    }

    this.coreSets = Array.from({ length: MAX_CORE_SETS }, () => null);
    this.vacInUse = Array.from({ length: MAX_VAC_AREAS }, () => false);

    const checkpoints = Array.from(this.phaseTable.values()).sort(
      (a, b) => b.priority - a.priority,
    );
    const restartedJobs: string[] = [];

    for (const cp of checkpoints) {
      const coreSetIndex = this.coreSets.findIndex((slot) => slot === null);
      if (coreSetIndex === -1) {
        break;
      }
      let vacIndex: number | null = null;
      if (cp.needsVac) {
        vacIndex = this.vacInUse.findIndex((used) => !used);
        if (vacIndex === -1) {
          continue;
        }
        this.vacInUse[vacIndex] = true;
      }
      this.coreSets[coreSetIndex] = {
        id: `JOB-${this.nextJobSeq++}`,
        name: cp.jobName,
        priority: cp.priority,
        needsVac: cp.needsVac,
        restartGroup: cp.group,
        remainingMs: cp.workMs,
        vacIndex,
        coreSetIndex,
        state: "READY",
      };
      restartedJobs.push(cp.jobName);
    }

    this.restartHistory.push({
      timeMs: this.timeMs,
      alarmCode,
      reason,
      restartedJobs,
      droppedJobs,
    });
  }

  /**
   * Advance the clock by one 10 ms Waitlist tick and dispatch the highest-priority job.
   */
  public tick10ms(availableCpuMs = 10): void {
    this.timeMs += 10;

    if (this.waitlist.length > 0) {
      this.waitlist[0].deltaTicks10ms -= 1;
      while (this.waitlist.length > 0 && this.waitlist[0].deltaTicks10ms <= 0) {
        const due = this.waitlist.shift();
        if (due !== undefined) {
          due.onExpire(this);
        }
      }
    }

    let budget = availableCpuMs;
    while (budget > 1e-9) {
      const candidates = this.getActiveJobs().filter(
        (j) => j.state === "READY" || j.state === "RUNNING",
      );
      if (candidates.length === 0) {
        break;
      }
      candidates.sort((a, b) => b.priority - a.priority);
      const top = candidates[0];
      for (const c of candidates) {
        c.state = c.id === top.id ? "RUNNING" : "READY";
      }
      if (top.remainingMs <= budget) {
        budget -= top.remainingMs;
        top.remainingMs = 0;
        this.endOfJob(top);
      } else {
        top.remainingMs -= budget;
        budget = 0;
      }
    }
  }
}
