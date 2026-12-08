import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { ExecutiveAlarmController } from "../src/physics/alarms.ts";
import {
  BAILOUT_RESET_DURATION_S,
  DT_S,
  MAX_CORE_SETS,
  MAX_VAC_AREAS,
  RR_SLEW_CYCLE_STEAL_FRACTION
} from "../src/physics/constants.ts";
import {
  DskyController,
  defaultMonitorForMode,
  formatOctal6,
  formatSigned6,
  type DskyTelemetryInput
} from "../src/physics/dsky.ts";
import { Simulation } from "../src/physics/simulation.ts";
import type { DskyKey, GuidanceMode } from "../src/physics/types.ts";

function pressKeys(sim: Simulation, keys: readonly DskyKey[]): void {
  for (const key of keys) {
    sim.pressDskyKey(key);
  }
}

function makeTelemetry(overrides: Partial<DskyTelemetryInput> = {}): DskyTelemetryInput {
  return {
    mode: "P63",
    slantRangeM: 35966, // ~19.42 nmi
    tGoS: 95,
    deltaHM: -884,
    redesignationTimeS: 45,
    lpdElevationDeg: 42,
    velVerticalMs: -12.5,
    velHorizMs: 152,
    aglM: 2286,
    lrLocked: true,
    lrUpdatesEnabled: false,
    failReg: ["00000", "00000", "00000"],
    downrangeM: 0,
    crossrangeM: 0,
    missionTimeS: 10.25,
    bailoutResetTimerS: 0,
    ...overrides
  };
}

describe("Executive Pool & Alarms (alarms.ts)", () => {
  it("triggers 01201 (NO VAC AREAS) when vacUsed >= 5 on FINDVAC", () => {
    const exec = new ExecutiveAlarmController();
    exec.setPoolUsage(MAX_VAC_AREAS - 1, 2);

    // 4 -> 5 accepted
    const ok = exec.requestFindVacJob();
    assert.equal(ok.accepted, true);
    assert.equal(ok.alarmOctal, null);
    assert.equal(exec.getState().vacUsed, MAX_VAC_AREAS);

    // >= 5 triggers 01201 NO VAC
    const overload = exec.requestFindVacJob();
    assert.equal(overload.accepted, false);
    assert.equal(overload.alarmOctal, "01201");
    assert.ok(overload.reason?.includes("NO VAC"));

    const state = exec.getState();
    assert.equal(state.failReg[0], "01201");
    assert.equal(state.lastAlarmOctal, "01201");
    assert.equal(state.alarmCount, 1);
    assert.equal(state.bailoutResetTimerS, BAILOUT_RESET_DURATION_S);
    // Pool reset after BAILOUT
    assert.equal(state.vacUsed, 1);
    assert.equal(state.coreSetsUsed, 2);
  });

  it("triggers 01202 (NO CORE SETS) when coreSetsUsed >= 7 on FINDVAC or NOVAC", () => {
    const exec = new ExecutiveAlarmController();
    exec.setPoolUsage(2, MAX_CORE_SETS - 1);

    // 6 -> 7 accepted
    const ok = exec.requestNoVacJob();
    assert.equal(ok.accepted, true);
    assert.equal(exec.getState().coreSetsUsed, MAX_CORE_SETS);

    // NOVAC >= 7 triggers 01202
    const novacOverload = exec.requestNoVacJob();
    assert.equal(novacOverload.accepted, false);
    assert.equal(novacOverload.alarmOctal, "01202");
    assert.ok(novacOverload.reason?.includes("NO CORE SETS"));

    // FINDVAC with vacUsed < 5 and coreSetsUsed >= 7 also triggers 01202
    exec.step(0.2, 2, 3); // clear 150ms bailout timer
    exec.setPoolUsage(2, MAX_CORE_SETS);
    const findvacOverload = exec.requestFindVacJob();
    assert.equal(findvacOverload.accepted, false);
    assert.equal(findvacOverload.alarmOctal, "01202");
    assert.deepEqual(exec.getState().failReg, ["01202", "01202", "00000"]);
  });

  it("models RR slew 15% cycle stealing increasing coreSetsUsed load", () => {
    const exec = new ExecutiveAlarmController();
    exec.step(0.02, 2, 3);
    const idle = exec.getState();
    assert.equal(idle.rrSlewActive, false);
    assert.equal(idle.rrSlewCycleStealFraction, 0);
    assert.equal(idle.coreSetsUsed, 3);

    exec.setRrSlewActive(true);
    exec.step(0.02, 2, 3);
    const slewing = exec.getState();
    assert.equal(slewing.rrSlewActive, true);
    assert.equal(slewing.rrSlewCycleStealFraction, RR_SLEW_CYCLE_STEAL_FRACTION);
    assert.equal(slewing.coreSetsUsed, 4);
  });

  it("executes BAILOUT setting PROG + RESTART + FAILREG for 150 ms without pausing Simulation physics", () => {
    const sim = new Simulation("t4-apollo-11-tranquility", "ASTRONAUT");
    sim.stepSeconds(1.0);

    const before = sim.getSnapshot();
    sim.triggerExecutiveAlarm("01202");
    const atAlarm = sim.getSnapshot();

    assert.equal(atAlarm.activeAlarmOctal, "01202");
    assert.equal(atAlarm.dsky.lamps.prog, true);
    assert.equal(atAlarm.dsky.lamps.restart, true);
    assert.ok(Math.abs(atAlarm.bailoutResetTimerS - BAILOUT_RESET_DURATION_S) < 1e-6);
    assert.equal(sim.getExecutivePoolState().failReg[0], "01202");

    // Step 0.10 s (< 150 ms): RESTART stays lit via bailoutResetTimerS, physics MUST advance
    sim.stepSeconds(0.10);
    const midBailout = sim.getSnapshot();
    assert.ok(midBailout.bailoutResetTimerS > 0);
    assert.equal(midBailout.dsky.lamps.restart, true);
    assert.ok(midBailout.missionTimeS > before.missionTimeS + 0.09);
    assert.ok(midBailout.downrangeM > before.downrangeM, "Downrange integration must not pause during BAILOUT");
    assert.ok(midBailout.altitudeM < before.altitudeM, "Vertical integration must not pause during BAILOUT");
    assert.ok(midBailout.throttle > 0.9, "DPS thrust must remain active during BAILOUT");

    // Step another 0.08 s (total 0.18 s > 150 ms): bailoutResetTimerS finishes cleanly, PROG & RESTART remain latched until RSET
    sim.stepSeconds(0.08);
    const postBailout = sim.getSnapshot();
    assert.equal(postBailout.bailoutResetTimerS, 0);
    assert.equal(postBailout.dsky.lamps.prog, true);
    assert.equal(postBailout.dsky.lamps.restart, true);
  });
});

describe("DSKY State Machine (dsky.ts & Simulation)", () => {
  it("switches Major Modes P63..P68 and P00 via V37E NNE", () => {
    const sim = new Simulation("t1-hover-touchdown", "ASTRONAUT");
    const modes: Array<{ digits: [DskyKey, DskyKey]; expectedMode: GuidanceMode; noun: string }> = [
      { digits: ["6", "3"], expectedMode: "P63", noun: "68" },
      { digits: ["6", "4"], expectedMode: "P64", noun: "64" },
      { digits: ["6", "5"], expectedMode: "P65", noun: "60" },
      { digits: ["6", "6"], expectedMode: "P66", noun: "60" },
      { digits: ["6", "7"], expectedMode: "P67", noun: "60" },
      { digits: ["6", "8"], expectedMode: "P68", noun: "43" },
      { digits: ["0", "0"], expectedMode: "P00", noun: "68" }
    ];

    for (const tc of modes) {
      pressKeys(sim, ["VERB", "3", "7", "ENTR", tc.digits[0], tc.digits[1], "ENTR"]);
      const snap = sim.getSnapshot();
      assert.equal(snap.mode, tc.expectedMode);
      assert.equal(snap.dsky.program, tc.expectedMode.slice(1));
      assert.equal(snap.dsky.noun, tc.noun);
      assert.equal(snap.dsky.lamps.oprErr, false);
    }
  });

  it("handles V05N09E FAILREG display, KEY REL restoration of background monitors, and RSET clearing", () => {
    const sim = new Simulation("t4-apollo-11-tranquility", "ASTRONAUT");
    sim.triggerExecutiveAlarm("01202");
    sim.triggerExecutiveAlarm("01201");

    // V05N09E shows FAILREG in R1..R3 and lights KEY REL
    pressKeys(sim, ["VERB", "0", "5", "NOUN", "0", "9", "ENTR"]);
    const n09Snap = sim.getSnapshot();
    assert.equal(n09Snap.dsky.verb, "05");
    assert.equal(n09Snap.dsky.noun, "09");
    assert.equal(n09Snap.dsky.lamps.keyRel, true);
    assert.equal(n09Snap.dsky.lamps.prog, true);
    assert.equal(n09Snap.dsky.lamps.restart, true);
    assert.equal(n09Snap.dsky.r1, " 01201");
    assert.equal(n09Snap.dsky.r2, " 01202");
    assert.equal(n09Snap.dsky.r3, " 00000");

    // During the 150 ms BAILOUT reset window, RESTART stays active; after 0.2s, RSET clears PROG, RESTART, OPR ERR, and FAILREG
    sim.stepSeconds(0.2);
    sim.pressDskyKey("RSET");
    const afterRset = sim.getSnapshot();
    assert.equal(afterRset.dsky.lamps.prog, false);
    assert.equal(afterRset.dsky.lamps.restart, false);
    assert.equal(afterRset.dsky.lamps.oprErr, false);
    assert.equal(afterRset.activeAlarmOctal, null);
    assert.equal(afterRset.dsky.r1, " 00000");
    assert.equal(afterRset.dsky.r2, " 00000");
    assert.equal(afterRset.dsky.r3, " 00000");

    // KEY REL restores background monitor for each active mode: N68, N64, N60, N43
    const expectedBg: Array<{ mode: GuidanceMode; verb: string; noun: string }> = [
      { mode: "P63", verb: "16", noun: "68" },
      { mode: "P64", verb: "06", noun: "64" },
      { mode: "P66", verb: "06", noun: "60" },
      { mode: "P68", verb: "06", noun: "43" }
    ];
    for (const bg of expectedBg) {
      pressKeys(sim, ["VERB", "3", "7", "ENTR", bg.mode[1] as DskyKey, bg.mode[2] as DskyKey, "ENTR"]);
      pressKeys(sim, ["VERB", "0", "5", "NOUN", "0", "9", "ENTR"]);
      assert.equal(sim.getSnapshot().dsky.lamps.keyRel, true);
      sim.pressDskyKey("KEY REL");
      const restored = sim.getSnapshot();
      assert.equal(restored.dsky.lamps.keyRel, false);
      assert.equal(restored.dsky.verb, bg.verb);
      assert.equal(restored.dsky.noun, bg.noun);
    }
  });

  it("supports V57E LR updates, V35E 3-second lamp test, PRO confirmation, CLR, and invalid sequence OPR ERR", () => {
    const sim = new Simulation("t4-apollo-11-tranquility", "ASTRONAUT");
    assert.equal(sim.getSnapshot().lrUpdatesEnabled, false);

    // V57E enables LR updates & flashes UPLINK ACTY
    pressKeys(sim, ["VERB", "5", "7", "ENTR"]);
    const afterV57 = sim.getSnapshot();
    assert.equal(afterV57.lrUpdatesEnabled, true);
    assert.equal(afterV57.dsky.lamps.uplinkActy, true);

    // V35E triggers 3-second all-lamps/88888 test
    pressKeys(sim, ["VERB", "3", "5", "ENTR"]);
    const duringTest = sim.getSnapshot();
    assert.equal(duringTest.dsky.program, "88");
    assert.equal(duringTest.dsky.verb, "88");
    assert.equal(duringTest.dsky.noun, "88");
    assert.equal(duringTest.dsky.r1, "+88888");
    assert.equal(duringTest.dsky.r2, "+88888");
    assert.equal(duringTest.dsky.r3, "+88888");
    for (const lampVal of Object.values(duringTest.dsky.lamps)) {
      assert.equal(lampVal, true);
    }

    sim.stepSeconds(3.1);
    const afterTest = sim.getSnapshot();
    assert.equal(afterTest.dsky.program, "63");
    assert.equal(afterTest.dsky.verb, "16");
    assert.equal(afterTest.dsky.noun, "68");

    // PRO confirms P64 flashing V06N64 redesignation readiness
    pressKeys(sim, ["VERB", "3", "7", "ENTR", "6", "4", "ENTR"]);
    assert.equal(sim.getSnapshot().dsky.lamps.vnFlash, true);
    sim.pressDskyKey("PRO");
    assert.equal(sim.getSnapshot().dsky.lamps.vnFlash, false);

    // CLR aborts partial VERB/NOUN entry cleanly
    pressKeys(sim, ["VERB", "1", "CLR"]);
    assert.equal(sim.getSnapshot().dsky.verb, "06");
    assert.equal(sim.getSnapshot().dsky.noun, "64");
    assert.equal(sim.getSnapshot().dsky.lamps.oprErr, false);

    // Invalid sequences light OPR ERR:
    // 1. Numeric key without VERB/NOUN/PROGRAM target
    sim.pressDskyKey("5");
    assert.equal(sim.getSnapshot().dsky.lamps.oprErr, true);
    sim.pressDskyKey("RSET");
    assert.equal(sim.getSnapshot().dsky.lamps.oprErr, false);

    // 2. Unsupported Verb/Noun combination (V99N99E)
    pressKeys(sim, ["VERB", "9", "9", "NOUN", "9", "9", "ENTR"]);
    assert.equal(sim.getSnapshot().dsky.lamps.oprErr, true);
    sim.pressDskyKey("RSET");
    assert.equal(sim.getSnapshot().dsky.lamps.oprErr, false);

    // 3. Invalid program code (V37E 99E)
    pressKeys(sim, ["VERB", "3", "7", "ENTR", "9", "9", "ENTR"]);
    assert.equal(sim.getSnapshot().dsky.lamps.oprErr, true);
    assert.equal(sim.getSnapshot().mode, "P64");
  });

  it("formats signed/octal registers and N68/N64/N60/N43 telemetry displays accurately", () => {
    assert.equal(formatSigned6(7500), "+07500");
    assert.equal(formatSigned6(-410), "-00410");
    assert.equal(formatSigned6(123456), "+99999");
    assert.equal(formatOctal6("1202"), " 01202");

    const dsky = new DskyController();
    assert.deepEqual(defaultMonitorForMode("P63"), { verb: "16", noun: "68" });
    assert.deepEqual(defaultMonitorForMode("P64"), { verb: "06", noun: "64" });
    assert.deepEqual(defaultMonitorForMode("P66"), { verb: "06", noun: "60" });
    assert.deepEqual(defaultMonitorForMode("P68"), { verb: "06", noun: "43" });

    // N68
    const tel63 = makeTelemetry({ mode: "P63", slantRangeM: 1852 * 19.42, tGoS: 95, deltaHM: -884 });
    dsky.reset("P63");
    dsky.step(DT_S, tel63);
    const snap63 = dsky.getSnapshot(tel63);
    assert.equal(snap63.r1, "+01942");
    assert.equal(snap63.r2, "+00135"); // 95s => 01m 35s
    assert.equal(snap63.r3, "-02900");

    // N64
    const tel64 = makeTelemetry({ mode: "P64", redesignationTimeS: 45, lpdElevationDeg: 42, velVerticalMs: -12.4968, aglM: 2286 });
    dsky.onModeChanged("P64");
    dsky.step(DT_S, tel64);
    const snap64 = dsky.getSnapshot(tel64);
    assert.equal(snap64.r1, "+45420");
    assert.equal(snap64.r2, "-00410");
    assert.equal(snap64.r3, "+07500");

    // N60
    const tel66 = makeTelemetry({ mode: "P66", velHorizMs: 3.6576, velVerticalMs: -0.9144, aglM: 30.48 });
    dsky.onModeChanged("P66");
    dsky.step(DT_S, tel66);
    const snap66 = dsky.getSnapshot(tel66);
    assert.equal(snap66.r1, "+00120"); // 12.0 ft/s -> +00120 (0.1 ft/s)
    assert.equal(snap66.r2, "-00030"); // -3.0 ft/s -> -00030
    assert.equal(snap66.r3, "+00100"); // 100 ft

    // N43
    const tel68 = makeTelemetry({ mode: "P68", downrangeM: 0, crossrangeM: 0, aglM: 0 });
    dsky.onModeChanged("P68");
    dsky.step(DT_S, tel68);
    const snap68 = dsky.getSnapshot(tel68);
    assert.equal(snap68.r1, "+00067");
    assert.equal(snap68.r2, "+02347");
    assert.equal(snap68.r3, "+00000");
  });
});
