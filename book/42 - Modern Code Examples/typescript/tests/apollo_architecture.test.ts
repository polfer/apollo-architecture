import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { DskyController, type DskyKey } from "../src/dsky_controller.ts";
import { AgcExecutiveWaitlist } from "../src/executive_waitlist.ts";
import { AgcInterpreterVM } from "../src/interpreter_vm.ts";

describe("AGC Executive, Waitlist, and Restart Groups", () => {
  it("schedules Waitlist delta tasks and enforces Core Set / VAC limits", () => {
    const exec = new AgcExecutiveWaitlist();
    exec.phasChng({
      group: 4,
      phaseSpot: "4.2SPOT",
      jobName: "SERVICER_P63",
      priority: 0o26000,
      needsVac: true,
      workMs: 30,
    });
    exec.findvac("SERVICER_P63", 0o26000, 30, 4);

    let fired = false;
    exec.scheduleWaitlist("T3_SAMPLE", 20, (e) => {
      fired = true;
      e.novac("DAP_SAMPLE", 0o30000, 5, null);
    });

    exec.tick10ms(10);
    assert.equal(fired, false);
    exec.tick10ms(10);
    assert.equal(fired, true);
    assert.ok(exec.completedJobNames.includes("DAP_SAMPLE"));

    // Exhaust VACs (max 5; 1 already in use by SERVICER_P63) -> 01201 alarm
    for (let i = 0; i < 5; i++) {
      exec.findvac(`RADAR_VAC_${i}`, 0o10000, 20, null);
    }
    assert.equal(exec.restartHistory.length, 1);
    assert.equal(exec.restartHistory[0].alarmCode, "01201");
    assert.ok(exec.restartHistory[0].restartedJobs.includes("SERVICER_P63"));
    assert.ok(exec.restartHistory[0].droppedJobs.includes("RADAR_VAC_0"));
  });

  it("triggers 01202 on Core Set exhaustion and 01203 on Waitlist overflow", () => {
    const exec = new AgcExecutiveWaitlist();
    for (let i = 0; i < 8; i++) {
      exec.novac(`BASIC_${i}`, 0o10000 + i, 20, null);
    }
    assert.ok(exec.restartHistory.some((r) => r.alarmCode === "01202"));

    for (let i = 0; i < 10; i++) {
      exec.scheduleWaitlist(`WL_${i}`, 30 + i * 10, () => {});
    }
    assert.ok(exec.restartHistory.some((r) => r.alarmCode === "01203"));
  });
});

describe("AGC Mathematical Interpreter VM", () => {
  it("executes vector rotation, dot product, pushdown stack, and EXIT mode switch", () => {
    const vm = new AgcInterpreterVM();
    vm.setMemory("REFSMMAT", [
      [0, -1, 0],
      [1, 0, 0],
      [0, 0, 1],
    ]);
    vm.setMemory("V_REF", [3, 4, 0]);
    vm.setMemory("U_Z", [0, 0, 1]);

    vm.runInterpretiveBlock([
      { op: "VLOAD", addr: "V_REF" },
      { op: "MXV", addr: "REFSMMAT" },
      { op: "STOVL", addr: "V_SM" },
      { op: "UNIT" },
      { op: "PUSH" },
      { op: "DOT", addr: "U_Z" },
      { op: "STORE", addr: "COS_THETA" },
      { op: "EXIT" },
    ]);

    assert.equal(vm.mode, "NATIVE_BASIC");
    assert.deepEqual(vm.getMemory("V_SM"), [-4, 3, 0]);
    assert.equal(vm.getMemory("COS_THETA"), 0);
    const stackedUnit = vm.popVec3ForTest();
    assert.ok(Math.abs(stackedUnit[0] - -0.8) < 1e-12);
    assert.ok(Math.abs(stackedUnit[1] - 0.6) < 1e-12);
  });
});

describe("DSKY Controller Workflows", () => {
  it("handles V37E program transition, V16N68 monitoring, and V05N09 alarm recovery", () => {
    const dsky = new DskyController();
    const enterKeys = (keys: DskyKey[]): void => {
      for (const k of keys) {
        dsky.pressKey(k);
      }
    };

    // V37E -> 63E (enter P63 Lunar Landing Braking)
    enterKeys(["VERB", "3", "7", "ENTR"]);
    assert.equal(dsky.getDisplay().lamps.vnFlash, true);
    enterKeys(["6", "3", "ENTR"]);
    assert.equal(dsky.getDisplay().program, "63");
    assert.equal(dsky.getDisplay().lamps.compActy, true);

    // V16N68E (monitor range, altitude rate, velocity)
    enterKeys(["VERB", "1", "6", "NOUN", "6", "8", "ENTR"]);
    assert.equal(dsky.getDisplay().r1, "+00350");
    assert.equal(dsky.getDisplay().r2, "-00042");

    // Simulate 1202 alarm + V05N09 display + RSET + PRO
    dsky.raiseProgramAlarm("01202", true);
    let proceeded = false;
    dsky.requestOperatorDisplayControl("05", "09", () => {
      proceeded = true;
    });
    assert.equal(dsky.getDisplay().r1, "01202");
    assert.equal(dsky.getDisplay().lamps.progAlarm, true);
    assert.equal(dsky.getDisplay().lamps.keyRel, true);

    dsky.pressKey("RSET");
    assert.equal(dsky.getDisplay().lamps.progAlarm, false);
    assert.equal(dsky.getDisplay().lamps.restart, false);

    dsky.pressKey("PRO");
    assert.equal(proceeded, true);
    assert.equal(dsky.getDisplay().lamps.vnFlash, false);
  });
});
