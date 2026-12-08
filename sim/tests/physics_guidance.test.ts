import { describe, it } from "node:test";
import assert from "node:assert/strict";

import {
  BINGO_SECONDS,
  BOULDER_CLEARANCE_MARGIN_M,
  DIFFICULTY_CONFIGS,
  DPS_EXHAUST_VEL_MS,
  DPS_MAX_THRUST_N,
  DT_S,
  FOOTPAD_CONTACT_AGL_M,
  FT_PER_M,
  G_LUNAR_HOVER_MS2,
  LM_DRY_MASS_KG,
  LOW_LEVEL_SECONDS,
  LPD_REDESIG_DEPR_MAX_DEG,
  LPD_REDESIG_DEPR_MIN_DEG,
  LPD_RETICLE_MAX_DEG,
  LPD_RETICLE_MIN_DEG,
  M_PER_FT,
  MU_MOON,
  PROBE_LENGTH_M,
  RAD_PER_DEG,
  RCS_INITIAL_FUEL_KG,
  ROD_MAX_FPS,
  ROD_MIN_FPS,
  R_MOON,
  WARP_RESET_AGL_M
} from "../src/physics/constants.ts";
import {
  computeEffectiveGravityMs2,
  computeGuidanceStep,
  computeLpdAngles,
  type GuidanceStateInput
} from "../src/physics/guidance.ts";
import { Simulation } from "../src/physics/simulation.ts";
import { computeDustDensity, createTerrainModel } from "../src/physics/terrain.ts";
import type { DskyKey, GuidanceMode } from "../src/physics/types.ts";

function pressKeys(sim: Simulation, keys: readonly DskyKey[]): void {
  for (const key of keys) {
    sim.pressDskyKey(key);
  }
}

function makeGuidanceInput(overrides: Partial<GuidanceStateInput> = {}): GuidanceStateInput {
  return {
    mode: "P66",
    downrangeM: 0,
    altitudeM: 100,
    aglM: 100,
    crossrangeM: 0,
    velDownrangeMs: 0,
    velVerticalMs: -0.9144,
    velCrossrangeMs: 0,
    pitchRad: 0,
    rollRad: 0,
    yawRad: 0,
    totalMassKg: 8000,
    throttle: 0.29,
    targetDownrangeM: 0,
    targetCrossrangeM: 0,
    targetVerticalVelFps: -3,
    manualThrottleCmd: 0.29,
    inFlatout: false,
    p64TgoS: null,
    ...overrides
  };
}

describe("Gravity & Propulsion", () => {
  it("computes spherical-Moon centrifugal relief: ~1.622 m/s^2 at hover and ~0 at orbital speed", () => {
    const gHover = computeEffectiveGravityMs2(50, 0, 0);
    assert.ok(
      Math.abs(gHover - G_LUNAR_HOVER_MS2) < 0.01,
      `Expected hover gravity near ${G_LUNAR_HOVER_MS2}, got ${gHover}`
    );

    const vOrbital = Math.sqrt(MU_MOON / (R_MOON + 15000));
    const gOrbital = computeEffectiveGravityMs2(15000, vOrbital, 0);
    assert.ok(gOrbital < 0.01, `Expected near-zero effective gravity at orbital velocity, got ${gOrbital}`);

    // Crossrange orbital speed also relieves gravity symmetrically
    const gOrbitalCr = computeEffectiveGravityMs2(15000, 0, vOrbital);
    assert.ok(gOrbitalCr < 0.01);
  });

  it("enforces DPS throttleable band [0.10, 0.60] and WHERETO hysteresis [LOWCRIT=0.56, HIGHCRIT=0.68]", () => {
    const flatMare = createTerrainModel("flat-mare");
    const totalMassKg = 10000;
    const gEff = computeEffectiveGravityMs2(100, 0, 0);

    // Helper to compute exact velVerticalMs that requests desiredThrottle in P66 (zero tilt, ROD_TAU_S = 1.2)
    const inputForDesiredThrottle = (desiredThrottle: number, inFlatout: boolean): GuidanceStateInput => {
      const aFc = (desiredThrottle * DPS_MAX_THRUST_N) / totalMassKg;
      const targetVerticalVelFps = -3;
      const hdotDesMs = targetVerticalVelFps * M_PER_FT;
      // aFc = (hdotDesMs - velVerticalMs) / 1.2 + gEff => velVerticalMs = hdotDesMs - 1.2 * (aFc - gEff)
      const velVerticalMs = hdotDesMs - 1.2 * (aFc - gEff);
      return makeGuidanceInput({
        mode: "P66",
        altitudeM: 100,
        aglM: 100,
        totalMassKg,
        velVerticalMs,
        targetVerticalVelFps,
        inFlatout
      });
    };

    // Below minimum throttle -> clamped to 0.10
    const lowOut = computeGuidanceStep(inputForDesiredThrottle(0.02, false), flatMare);
    assert.equal(lowOut.throttleCmd, 0.10);
    assert.equal(lowOut.inFlatout, false);

    // Inside forbidden gap (0.64) while NOT in flatout -> clamped to 0.60 (below HIGHCRIT 0.68)
    const midGapNoFlat = computeGuidanceStep(inputForDesiredThrottle(0.64, false), flatMare);
    assert.equal(midGapNoFlat.throttleCmd, 0.60);
    assert.equal(midGapNoFlat.inFlatout, false);

    // Above HIGHCRIT (0.70) -> jumps to FLATOUT (1.00)
    const enterFlat = computeGuidanceStep(inputForDesiredThrottle(0.70, false), flatMare);
    assert.equal(enterFlat.throttleCmd, 1.00);
    assert.equal(enterFlat.inFlatout, true);

    // Inside hysteresis band (0.60) while ALREADY in flatout -> stays at FLATOUT (1.00)
    const holdFlat = computeGuidanceStep(inputForDesiredThrottle(0.60, true), flatMare);
    assert.equal(holdFlat.throttleCmd, 1.00);
    assert.equal(holdFlat.inFlatout, true);

    // Below LOWCRIT (0.54) while in flatout -> exits FLATOUT back into throttleable band
    const exitFlat = computeGuidanceStep(inputForDesiredThrottle(0.54, true), flatMare);
    assert.ok(exitFlat.throttleCmd >= 0.50 && exitFlat.throttleCmd <= 0.60);
    assert.equal(exitFlat.inFlatout, false);
  });

  it("triggers LOW LEVEL (<= 60 s) and BINGO (<= 30 s) hover-time warnings and callouts", () => {
    const t1 = new Simulation("t1-hover-touchdown", "ASTRONAUT");
    const t1Snap = t1.getSnapshot();
    assert.equal(t1Snap.lowLevelWarning, false);
    assert.equal(t1Snap.bingoWarning, false);
    assert.ok(t1Snap.hoverSecondsRemaining > LOW_LEVEL_SECONDS);

    // S5 starts with 170 kg (~42 s hover remaining) -> immediate LOW LEVEL, not yet BINGO
    const s5 = new Simulation("s5-bingo-fuel", "ASTRONAUT");
    const s5Init = s5.getSnapshot();
    assert.equal(s5Init.lowLevelWarning, true);
    assert.equal(s5Init.bingoWarning, false);
    assert.ok(s5Init.hoverSecondsRemaining <= LOW_LEVEL_SECONDS);
    assert.ok(s5Init.hoverSecondsRemaining > BINGO_SECONDS);

    // Hold hover at 0 ft/s so we burn down past 30 s remaining without touching down
    s5.clickRod(1); // from -8 -> -7 ... let's set target to +1 ft/s gently or step until bingo
    for (let i = 0; i < 8; i++) {
      s5.clickRod(1); // raise targetVerticalVelFps to 0 ft/s
    }

    let bingoTriggered = false;
    let bingoCalloutText: string | null = null;
    for (let i = 0; i < 1200; i++) {
      s5.step(DT_S);
      for (const c of s5.drainCallouts()) {
        if (c.text.toLowerCase().includes("30 seconds")) {
          bingoCalloutText = c.text;
        }
      }
      const snap = s5.getSnapshot();
      if (snap.bingoWarning) {
        bingoTriggered = true;
        assert.ok(snap.hoverSecondsRemaining <= BINGO_SECONDS);
        assert.equal(snap.lowLevelWarning, true);
        break;
      }
    }
    assert.equal(bingoTriggered, true);
    assert.ok(bingoCalloutText !== null, "Expected 30-second Bingo callout");
  });

  it("isolates rcsFuelKg consumption from DPS fuelMassKg and hover timer", () => {
    const simBaseline = new Simulation("t1-hover-touchdown", "ASTRONAUT");
    const simRcs = new Simulation("t1-hover-touchdown", "ASTRONAUT");

    // Hover cleanly at 0 ft/s for 2 seconds in both; fire TTCA + yaw in simRcs (no pitch/roll tilt so DPS thrust is identical)
    for (let i = 0; i < 3; i++) {
      simBaseline.clickRod(1);
      simRcs.clickRod(1);
    }

    simRcs.setControlInput({
      acaYaw: 1,
      ttcaSurge: 1,
      ttcaStrafe: -1
    });

    simBaseline.stepSeconds(2.0);
    simRcs.stepSeconds(2.0);

    const baseSnap = simBaseline.getSnapshot();
    const rcsSnap = simRcs.getSnapshot();

    assert.equal(baseSnap.rcsFuelKg, RCS_INITIAL_FUEL_KG);
    assert.ok(rcsSnap.rcsFuelKg < RCS_INITIAL_FUEL_KG - 0.5, "Expected RCS fuel consumption from yaw + TTCA");
    assert.ok(
      Math.abs(baseSnap.fuelMassKg - rcsSnap.fuelMassKg) < 1e-6,
      "RCS maneuvers must not alter DPS fuelMassKg"
    );
    assert.ok(
      Math.abs(baseSnap.hoverSecondsRemaining - rcsSnap.hoverSecondsRemaining) < 1e-6,
      "RCS maneuvers must not distort DPS hoverSecondsRemaining"
    );

    // Check hover burn rate math matches specification
    const totalMass = LM_DRY_MASS_KG + rcsSnap.fuelMassKg;
    const expectedHoverBurn = (totalMass * G_LUNAR_HOVER_MS2) / DPS_EXHAUST_VEL_MS;
    assert.ok(
      Math.abs(rcsSnap.hoverSecondsRemaining - rcsSnap.fuelMassKg / expectedHoverBurn) < 1e-4
    );
  });
});

describe("P63 -> P64 -> P65 -> P68 Full Automated Run (T4 / H1)", () => {
  it("completes Apollo 11 T4 unassisted P63 -> P64 -> P65 -> P68 with LR lock, V57E DELTAH convergence, and 1202/1201 alarms", () => {
    const sim = new Simulation("t4-apollo-11-tranquility", "ASTRONAUT");
    const init = sim.getSnapshot();
    assert.equal(init.mode, "P63");
    assert.equal(init.lrLocked, false);
    assert.equal(init.lrUpdatesEnabled, false);
    assert.ok(init.dsky.r3.startsWith("-"), `Expected negative DELTAH before V57E, got ${init.dsky.r3}`);
    assert.equal(init.dsky.lamps.alt, true);
    assert.equal(init.dsky.lamps.vel, true);

    const seenModes = new Set<GuidanceMode>([init.mode]);
    const alarmSequence: string[] = [];
    let prevAlarmCount = 0;
    let v57Entered = false;
    let deltaHAfterV57 = "";
    let cutoffIssued = false;
    let sawLpdInReticleInP64 = false;

    for (let i = 0; i < 20000; i++) {
      const snap = sim.getSnapshot();
      const pool = sim.getExecutivePoolState();
      if (pool.alarmCount > prevAlarmCount) {
        assert.ok(snap.activeAlarmOctal !== null);
        alarmSequence.push(snap.activeAlarmOctal);
        prevAlarmCount = pool.alarmCount;
      }

      if (snap.lrLocked && !v57Entered) {
        assert.equal(snap.dsky.lamps.alt, false);
        assert.equal(snap.dsky.lamps.vel, false);
        pressKeys(sim, ["VERB", "5", "7", "ENTR"]);
        v57Entered = true;
      }

      if (v57Entered && snap.mode === "P63" && snap.missionTimeS > 60 && deltaHAfterV57 === "") {
        deltaHAfterV57 = snap.dsky.r3;
      }

      if (snap.mode === "P64" && snap.lpdInReticle) {
        sawLpdInReticleInP64 = true;
      }

      if (snap.contactLight && !cutoffIssued) {
        sim.stepSeconds(0.4);
        sim.triggerEngineStop();
        cutoffIssued = true;
      }

      sim.step(DT_S);
      seenModes.add(sim.getSnapshot().mode);
      if (sim.getSnapshot().outcome !== "ACTIVE") {
        break;
      }
    }

    const fin = sim.getSnapshot();
    assert.equal(v57Entered, true, "Expected LR lock to occur below 23,000 ft");
    assert.equal(fin.lrUpdatesEnabled, true);
    assert.ok(
      Math.abs(parseInt(deltaHAfterV57, 10)) < 50,
      `Expected DELTAH convergence after V57E, got ${deltaHAfterV57}`
    );
    assert.deepEqual(alarmSequence, ["01202", "01202", "01201", "01202"]);
    assert.equal(seenModes.has("P63"), true);
    assert.equal(seenModes.has("P64"), true);
    assert.equal(seenModes.has("P65"), true);
    assert.equal(seenModes.has("P68"), true);
    assert.equal(sawLpdInReticleInP64, true, "Expected LPD aimpoint inside 0-46 deg reticle during P64");
    assert.equal(fin.outcome, "LANDED_SAFE");
    assert.equal(fin.mode, "P68");
    assert.ok(fin.score !== null && fin.score >= 50 && fin.score <= 100);
  });

  it("supports H1 P64 -> P66 pilot takeover via ROD/ATT HOLD and lands cleanly", () => {
    const sim = new Simulation("h1-apollo-11-tranquility", "ASTRONAUT");
    let v57Entered = false;
    let enteredP66 = false;
    let cutoffIssued = false;

    for (let i = 0; i < 20000; i++) {
      const snap = sim.getSnapshot();
      if (snap.lrLocked && !v57Entered) {
        pressKeys(sim, ["VERB", "5", "7", "ENTR"]);
        v57Entered = true;
      }
      if (snap.mode === "P64" && snap.aglM <= 150 && !enteredP66) {
        sim.requestAttHold();
        enteredP66 = true;
        assert.equal(sim.getSnapshot().mode, "P66");
      }
      if (enteredP66 && snap.outcome === "ACTIVE") {
        const desiredFps = snap.aglM > 35 ? -8 : -2;
        if (snap.targetVerticalVelFps < desiredFps) sim.clickRod(1);
        else if (snap.targetVerticalVelFps > desiredFps) sim.clickRod(-1);

        const desiredPitch = Math.max(-0.2, Math.min(0.45, snap.velDownrangeMs * 0.08));
        sim.setControlInput({
          acaPitch: Math.max(-1, Math.min(1, (desiredPitch - snap.pitchRad) * 6))
        });
      }
      if (snap.contactLight && !cutoffIssued) {
        sim.stepSeconds(0.4);
        sim.triggerEngineStop();
        cutoffIssued = true;
      }
      sim.step(DT_S);
      if (sim.getSnapshot().outcome !== "ACTIVE") {
        break;
      }
    }

    const fin = sim.getSnapshot();
    assert.equal(enteredP66, true);
    assert.equal(fin.outcome, "LANDED_SAFE");
    assert.equal(fin.mode, "P68");
  });
});

describe("P64 LPD Geometry & REDESIG", () => {
  it("targets exact terrain surface height LAND without artificial +45 m sky offset", () => {
    const terrain = createTerrainModel("tranquility-base");
    // West Crater floor at (-420, 0) is ~ -26 m below datum (crater -26 m + local mare undulation)
    const westCraterH = terrain.getHeightM(-420, 0);
    assert.ok(westCraterH < -24 && westCraterH > -28, `Expected ~ -26 m crater floor, got ${westCraterH}`);

    const dr = -2420;
    const alt = 2000 + westCraterH; // exactly 2000 m above surface target height
    const pitchRad = 20 * RAD_PER_DEG;
    const lpd = computeLpdAngles(dr, alt, 0, pitchRad, 0, 0, -420, 0, terrain);

    // Exact LOS vector to (-420, westCraterH, 0): dDr = 2000, dVert = -2000 -> -45 deg world depression.
    // Body nose pitched up +20 deg => depression below body nose = 45 + 20 = 65 deg.
    // With an artificial +45 m sky offset, dVert would be -1955 => ~64.35 deg instead of 65.00 deg.
    assert.ok(
      Math.abs(lpd.lpdElevationDeg - 65.0) < 0.01,
      `Expected exact 65.00 deg surface depression, got ${lpd.lpdElevationDeg}`
    );
    assert.ok(Math.abs(lpd.lpdAzimuthDeg) < 1e-9);
  });

  it("clamps tGoEff at 6.0 s in P64 to prevent 1/tGo^2 acceleration divergence", () => {
    const flatMare = createTerrainModel("flat-mare");
    const outLowTgo = computeGuidanceStep(
      makeGuidanceInput({
        mode: "P64",
        downrangeM: -100,
        altitudeM: 60,
        aglM: 60,
        velDownrangeMs: 12,
        velVerticalMs: -3,
        p64TgoS: 1.5
      }),
      flatMare
    );
    const outAtClamp = computeGuidanceStep(
      makeGuidanceInput({
        mode: "P64",
        downrangeM: -100,
        altitudeM: 60,
        aglM: 60,
        velDownrangeMs: 12,
        velVerticalMs: -3,
        p64TgoS: 6.0
      }),
      flatMare
    );

    assert.equal(Number.isFinite(outLowTgo.throttleCmd), true);
    assert.equal(Number.isFinite(outLowTgo.targetPitchRad), true);
    // Because tGoEff = max(tGoRaw, 6.0), both inputs yield identical clamped guidance commands
    assert.equal(outLowTgo.throttleCmd, outAtClamp.throttleCmd);
    assert.equal(outLowTgo.targetPitchRad, outAtClamp.targetPitchRad);
  });

  it("places LOOKANGL inside [0, 46] deg reticle in T2 P64 and shifts elevation +/-0.5 deg and azimuth +/-2.0 deg on discrete ACA clicks", () => {
    const sim = new Simulation("t2-lpd-approach", "ASTRONAUT");
    // Step a couple seconds so pitch settles cleanly onto P64 approach trajectory
    sim.stepSeconds(4.0);
    const base = sim.getSnapshot();
    assert.equal(base.mode, "P64");
    assert.ok(
      base.lpdElevationDeg >= LPD_RETICLE_MIN_DEG && base.lpdElevationDeg <= LPD_RETICLE_MAX_DEG,
      `Expected LPD elevation in [0, 46] deg, got ${base.lpdElevationDeg}`
    );
    assert.equal(base.lpdInReticle, true);

    // Discrete pitch down/forward click (acaPitch = -1) -> +0.5 deg steeper (target moves closer)
    sim.setControlInput({ acaPitch: -1 });
    const afterUp = sim.getSnapshot();
    assert.ok(
      Math.abs(afterUp.lpdElevationDeg - (base.lpdElevationDeg + 0.5)) < 0.08,
      `Expected +0.5 deg shift from ${base.lpdElevationDeg}, got ${afterUp.lpdElevationDeg}`
    );
    assert.ok(afterUp.targetDownrangeM < base.targetDownrangeM);

    // Holding the same stick input does NOT re-trigger discrete click
    sim.setControlInput({ acaPitch: -1 });
    assert.equal(sim.getSnapshot().targetDownrangeM, afterUp.targetDownrangeM);

    // Release and click opposite direction (acaPitch = +1) -> -0.5 deg shallower (target moves farther)
    sim.setControlInput({ acaPitch: 0 });
    sim.setControlInput({ acaPitch: 1 });
    const afterDown = sim.getSnapshot();
    assert.ok(
      Math.abs(afterDown.lpdElevationDeg - base.lpdElevationDeg) < 0.1,
      `Expected return near ${base.lpdElevationDeg}, got ${afterDown.lpdElevationDeg}`
    );

    // Discrete azimuth click right (acaRoll = +1) -> +2.0 deg azimuth
    sim.setControlInput({ acaPitch: 0, acaRoll: 1 });
    const afterAzRight = sim.getSnapshot();
    assert.ok(afterAzRight.lpdAzimuthDeg > afterDown.lpdAzimuthDeg + 1.4);
    assert.ok(afterAzRight.targetCrossrangeM > 0);

    // Release and click left twice -> negative azimuth
    sim.setControlInput({ acaRoll: 0 });
    sim.setControlInput({ acaRoll: -1 });
    sim.setControlInput({ acaRoll: 0 });
    sim.setControlInput({ acaRoll: -1 });
    const afterAzLeft = sim.getSnapshot();
    assert.ok(afterAzLeft.lpdAzimuthDeg < 0);
    assert.ok(afterAzLeft.targetCrossrangeM < 0);

    // Verify elevation clamping at [12 deg, 45 deg]
    for (let i = 0; i < 80; i++) {
      sim.redesignateLpd(-0.5, 0);
    }
    const minClamped = sim.getSnapshot();
    assert.ok(
      minClamped.lpdElevationDeg >= LPD_REDESIG_DEPR_MIN_DEG - 0.1,
      `Expected >= ${LPD_REDESIG_DEPR_MIN_DEG} deg, got ${minClamped.lpdElevationDeg}`
    );

    for (let i = 0; i < 90; i++) {
      sim.redesignateLpd(0.5, 0);
    }
    const maxClamped = sim.getSnapshot();
    assert.ok(
      maxClamped.lpdElevationDeg <= LPD_REDESIG_DEPR_MAX_DEG + 0.1,
      `Expected <= ${LPD_REDESIG_DEPR_MAX_DEG} deg, got ${maxClamped.lpdElevationDeg}`
    );
  });
});

describe("P66 +/-1 ft/s ROD & Tilt Compensation", () => {
  it("steps targetVerticalVelFps by exact 1.0 ft/s increments within [-60, +15]", () => {
    const sim = new Simulation("t1-hover-touchdown", "ASTRONAUT");
    assert.equal(sim.getSnapshot().targetVerticalVelFps, -3);

    sim.clickRod(1);
    assert.equal(sim.getSnapshot().targetVerticalVelFps, -2);
    sim.clickRod(1);
    assert.equal(sim.getSnapshot().targetVerticalVelFps, -1);
    sim.clickRod(-1);
    assert.equal(sim.getSnapshot().targetVerticalVelFps, -2);

    // Upper clamp +15 ft/s
    for (let i = 0; i < 30; i++) sim.clickRod(1);
    assert.equal(sim.getSnapshot().targetVerticalVelFps, ROD_MAX_FPS);

    // Lower clamp -60 ft/s
    for (let i = 0; i < 90; i++) sim.clickRod(-1);
    assert.equal(sim.getSnapshot().targetVerticalVelFps, ROD_MIN_FPS);
  });

  it("executes GUILDENSTERN transition from P64 and P65 into P66 on ROD or ATT HOLD", () => {
    const simFromP64 = new Simulation("t2-lpd-approach", "ASTRONAUT");
    assert.equal(simFromP64.getSnapshot().mode, "P64");
    simFromP64.clickRod(1);
    const snap66a = simFromP64.getSnapshot();
    assert.equal(snap66a.mode, "P66");
    assert.equal(snap66a.dsky.program, "66");

    // Advance another P64 run into P65 auto terminal, then take over via ATT HOLD
    const simFromP65 = new Simulation("t2-lpd-approach", "ASTRONAUT");
    for (let i = 0; i < 6000; i++) {
      simFromP65.step(DT_S);
      if (simFromP65.getSnapshot().mode === "P65") break;
    }
    assert.equal(simFromP65.getSnapshot().mode, "P65");
    simFromP65.setControlInput({ attHoldRequested: true });
    assert.equal(simFromP65.getSnapshot().mode, "P66");
  });

  it("compensates thrust for a 20 deg tilted LM to hold desired vertical velocity", () => {
    const flatMare = createTerrainModel("flat-mare");
    const levelOut = computeGuidanceStep(
      makeGuidanceInput({
        mode: "P66",
        pitchRad: 0,
        velVerticalMs: -0.9144,
        targetVerticalVelFps: -3
      }),
      flatMare
    );
    const tiltedOut = computeGuidanceStep(
      makeGuidanceInput({
        mode: "P66",
        pitchRad: 20 * RAD_PER_DEG,
        velVerticalMs: -0.9144,
        targetVerticalVelFps: -3
      }),
      flatMare
    );

    const expectedRatio = 1 / Math.cos(20 * RAD_PER_DEG);
    const actualRatio = tiltedOut.throttleCmd / levelOut.throttleCmd;
    assert.ok(
      Math.abs(actualRatio - expectedRatio) < 0.01,
      `Expected throttle boost ratio ${expectedRatio.toFixed(3)}, got ${actualRatio.toFixed(3)}`
    );

    // Closed-loop simulation check: pitch LM to ~20 deg in P66 and verify vertical rate holds near -3 ft/s
    const sim = new Simulation("t1-hover-touchdown", "ASTRONAUT");
    sim.setControlInput({ acaPitch: 1 });
    while (sim.getSnapshot().pitchRad < 20 * RAD_PER_DEG) {
      sim.step(DT_S);
    }
    sim.setControlInput({ acaPitch: 0 });
    sim.stepSeconds(2.5);
    const settled = sim.getSnapshot();
    const actualFps = settled.velVerticalMs * FT_PER_M;
    assert.ok(
      Math.abs(actualFps - -3.0) < 0.5,
      `Expected tilted LM in P66 to hold ~ -3.0 ft/s, got ${actualFps.toFixed(2)} ft/s`
    );
  });
});

describe("P67 Manual Throttle & TTCA Translation", () => {
  it("performs bumpless handover on P67 entry and returns cleanly to P66 via ROD or V37E 66E", () => {
    const sim = new Simulation("s4-p67-manual-throttle", "ASTRONAUT");
    sim.stepSeconds(1.0);
    const preP67Throttle = sim.getSnapshot().throttle;

    // Scripted auto-throttle fault fires at t=1.5s
    sim.stepSeconds(0.6);
    const atP67 = sim.getSnapshot();
    assert.equal(atP67.mode, "P67");
    assert.ok(
      Math.abs(atP67.throttle - preP67Throttle) < 0.03,
      `Expected bumpless P67 handover from ${preP67Throttle}, got ${atP67.throttle}`
    );

    // Manual throttle changes thrust in P67
    sim.setControlInput({ manualThrottle: 0.45 });
    sim.stepSeconds(1.0);
    assert.ok(sim.getSnapshot().throttle > 0.42);

    // Return via ROD click
    sim.clickRod(-1);
    assert.equal(sim.getSnapshot().mode, "P66");

    // Re-enter P67 via manualThrottle, then return via V37E 66E
    sim.setControlInput({ manualThrottle: 0.30 });
    assert.equal(sim.getSnapshot().mode, "P67");
    pressKeys(sim, ["VERB", "3", "7", "ENTR", "6", "6", "ENTR"]);
    assert.equal(sim.getSnapshot().mode, "P66");
  });

  it("applies TTCA fore/aft/left/right translation in P66 and P67, but leaves it inactive in P63 and P64", () => {
    // P66: TTCA surge/strafe changes velocities along LM axes
    const sim66 = new Simulation("t1-hover-touchdown", "ASTRONAUT");
    const vDr0 = sim66.getSnapshot().velDownrangeMs;
    const vCr0 = sim66.getSnapshot().velCrossrangeMs;
    sim66.setControlInput({ ttcaSurge: 1, ttcaStrafe: 1 });
    sim66.stepSeconds(1.0);
    const snap66 = sim66.getSnapshot();
    assert.ok(snap66.velDownrangeMs > vDr0 + 0.04, "Expected positive surge acceleration in P66");
    assert.ok(snap66.velCrossrangeMs > vCr0 + 0.04, "Expected positive strafe acceleration in P66");

    // P67: TTCA also translates
    const sim67 = new Simulation("t1-hover-touchdown", "ASTRONAUT");
    sim67.enterManualThrottleP67(0.27);
    const vDr67 = sim67.getSnapshot().velDownrangeMs;
    const vCr67 = sim67.getSnapshot().velCrossrangeMs;
    sim67.setControlInput({ ttcaSurge: -1, ttcaStrafe: -1 });
    sim67.stepSeconds(1.0);
    const snap67 = sim67.getSnapshot();
    assert.ok(snap67.velDownrangeMs < vDr67 - 0.04, "Expected negative surge acceleration in P67");
    assert.ok(snap67.velCrossrangeMs < vCr67 - 0.04, "Expected negative strafe acceleration in P67");

    // P63: TTCA must be inactive (zero RCS burn & identical trajectory to neutral)
    const sim63Base = new Simulation("t4-apollo-11-tranquility", "ASTRONAUT");
    const sim63Ttca = new Simulation("t4-apollo-11-tranquility", "ASTRONAUT");
    sim63Ttca.setControlInput({ ttcaSurge: 1, ttcaStrafe: 1 });
    sim63Base.stepSeconds(1.0);
    sim63Ttca.stepSeconds(1.0);
    assert.equal(sim63Ttca.getSnapshot().rcsFuelKg, RCS_INITIAL_FUEL_KG);
    assert.equal(sim63Ttca.getSnapshot().velDownrangeMs, sim63Base.getSnapshot().velDownrangeMs);
    assert.equal(sim63Ttca.getSnapshot().velCrossrangeMs, sim63Base.getSnapshot().velCrossrangeMs);

    // P64: TTCA must also be inactive
    const sim64Base = new Simulation("t2-lpd-approach", "ASTRONAUT");
    const sim64Ttca = new Simulation("t2-lpd-approach", "ASTRONAUT");
    sim64Ttca.setControlInput({ ttcaSurge: 1, ttcaStrafe: 1 });
    sim64Base.stepSeconds(1.0);
    sim64Ttca.stepSeconds(1.0);
    assert.equal(sim64Ttca.getSnapshot().rcsFuelKg, RCS_INITIAL_FUEL_KG);
    assert.equal(sim64Ttca.getSnapshot().velDownrangeMs, sim64Base.getSnapshot().velDownrangeMs);
    assert.equal(sim64Ttca.getSnapshot().velCrossrangeMs, sim64Base.getSnapshot().velCrossrangeMs);
  });
});

describe("Terrain & Dust", () => {
  it("models Tranquility Base West Crater at (-420, 0) vs smooth landing patch at (0, 0)", () => {
    const tb = createTerrainModel("tranquility-base");
    const westFloor = tb.getHeightM(-420, 0);
    const westRim = tb.getHeightM(-420 + 90, 0);
    assert.ok(westFloor < -24, `Expected ~ -26 m West Crater depth, got ${westFloor}`);
    assert.ok(westRim > 3.5, `Expected ~ +4.5 m West Crater rim, got ${westRim}`);

    const originSlope = tb.getSlopeDeg(0, 0);
    const originBoulder = tb.getNearestBoulder(0, 0);
    assert.ok(originSlope < 3.0, `Expected smooth (<3 deg) landing patch at (0,0), got ${originSlope}`);
    assert.ok(originBoulder.distM > 70, `Expected boulders clear of 70 m landing patch, nearest=${originBoulder.distM}`);

    // Rim wall slope is steep
    assert.ok(tb.getSlopeDeg(-420 + 60, 0) > 10);
  });

  it("models Hadley Rille Apennine ridge, smooth bench, and 180 m canyon", () => {
    const hadley = createTerrainModel("hadley-rille");
    const ridgeH = hadley.getHeightM(-950, 0);
    const benchSlope = hadley.getSlopeDeg(0, 0);
    const rilleH = hadley.getHeightM(350, 0);

    assert.ok(ridgeH > 140, `Expected uprange Apennine ridge > 140 m, got ${ridgeH}`);
    assert.ok(benchSlope < 2.0, `Expected smooth mare bench at (0,0), got ${benchSlope}`);
    assert.ok(rilleH < -150, `Expected deep Hadley Rille canyon < -150 m, got ${rilleH}`);
  });

  it("models Fra Mauro rolling rough highlands around clear (0, 0) pocket", () => {
    const fm = createTerrainModel("fra-mauro");
    const clearSlope = fm.getSlopeDeg(0, 0);
    const clearBoulder = fm.getNearestBoulder(0, 0);
    assert.ok(clearSlope < 2.0, `Expected clear pocket at (0,0), got slope ${clearSlope}`);
    assert.ok(clearBoulder.distM >= 55);

    assert.ok(fm.getCraters().length >= 30);
    assert.ok(fm.getBoulders().length >= 40);
    const roughH = Math.abs(fm.getHeightM(-180, 60));
    assert.ok(roughH > 5, `Expected rough cratered terrain at (-180, 60), got ${roughH}`);
  });

  it("ramps dustDensity below 80 ft (24.4 m) to ~0.92 below 25 ft (7.6 m)", () => {
    assert.equal(computeDustDensity(25.0, 0.5), 0);
    assert.equal(computeDustDensity(24.4, 0.5), 0);
    assert.equal(computeDustDensity(5.0, 0.10), 0); // Below DUST_MIN_THROTTLE (0.12)

    const midDust = computeDustDensity(16.0, 0.5);
    assert.ok(midDust > 0.2 && midDust < 0.85, `Expected intermediate dust at 16 m, got ${midDust}`);

    const heavyDust = computeDustDensity(7.0, 0.5);
    assert.ok(Math.abs(heavyDust - 0.92) < 0.01, `Expected ~0.92 dust below 25 ft, got ${heavyDust}`);

    // Live simulation dustDensity check in T3
    const t3 = new Simulation("t3-dust-landing", "ASTRONAUT");
    assert.equal(t3.getSnapshot().dustDensity, 0);
    while (t3.getSnapshot().aglM > 7.0 && t3.getSnapshot().outcome === "ACTIVE") {
      t3.step(DT_S);
    }
    const lowSnap = t3.getSnapshot();
    assert.ok(lowSnap.dustDensity > 0.70, `Expected heavy live dust below 7 m, got ${lowSnap.dustDensity}`);
  });
});

describe("CONTACT LIGHT -> ENGINE STOP Scoring & Tolerances", () => {
  it("succeeds on ROOKIE, ASTRONAUT, and COMMANDER when cutting DPS 0.5 s after CONTACT LIGHT at -2 ft/s", () => {
    for (const diff of ["ROOKIE", "ASTRONAUT", "COMMANDER"] as const) {
      const sim = new Simulation("t1-hover-touchdown", diff);
      sim.clickRod(-1);
      sim.clickRod(-1); // -5 ft/s initial descent from 300 ft

      let cutoffIssued = false;
      for (let i = 0; i < 6000; i++) {
        const snap = sim.getSnapshot();
        const desiredPitch = Math.max(-0.15, Math.min(0.35, snap.velDownrangeMs * 0.15));
        sim.setControlInput({
          acaPitch: Math.max(-1, Math.min(1, (desiredPitch - snap.pitchRad) * 6))
        });
        const desiredFps = snap.aglM > 14 ? -6 : -2;
        if (snap.targetVerticalVelFps < desiredFps) sim.clickRod(1);
        else if (snap.targetVerticalVelFps > desiredFps) sim.clickRod(-1);

        if (snap.contactLight && !cutoffIssued) {
          assert.ok(snap.aglM <= PROBE_LENGTH_M);
          sim.stepSeconds(0.5);
          sim.triggerEngineStop();
          cutoffIssued = true;
        }
        sim.step(DT_S);
        if (sim.getSnapshot().outcome !== "ACTIVE") break;
      }

      const fin = sim.getSnapshot();
      assert.equal(fin.outcome, "LANDED_SAFE", `Expected safe landing on ${diff}: ${fin.debriefReason}`);
      assert.equal(fin.mode, "P68");
      assert.ok(fin.score !== null && fin.score >= 60, `Expected passing score on ${diff}, got ${fin.score}`);
    }
  });

  it("fails on excessive sink rate, boulder collision, and delayed engine cut", () => {
    // 1. High sink rate (> maxSafeSinkMs) -> CRASHED
    const highSink = new Simulation("t1-hover-touchdown", "ASTRONAUT");
    for (let i = 0; i < 15; i++) highSink.clickRod(-1); // -18 ft/s
    let highSinkCut = false;
    for (let i = 0; i < 3000; i++) {
      const s = highSink.getSnapshot();
      if (s.contactLight && !highSinkCut) {
        highSink.triggerEngineStop();
        highSinkCut = true;
      }
      highSink.step(DT_S);
      if (highSink.getSnapshot().outcome !== "ACTIVE") break;
    }
    assert.equal(highSink.getSnapshot().outcome, "CRASHED");
    assert.equal(highSink.getSnapshot().score, 0);

    // 2. Delayed engine cut (> 2.5 s after footpad contact) -> TIPPED_OVER
    const delayed = new Simulation("t1-hover-touchdown", "ASTRONAUT");
    delayed.clickRod(-1);
    delayed.clickRod(-1); // -5 ft/s so fuel remains after touchdown
    for (let i = 0; i < 6000; i++) {
      const s = delayed.getSnapshot();
      const desiredPitch = Math.max(-0.15, Math.min(0.35, s.velDownrangeMs * 0.15));
      delayed.setControlInput({
        acaPitch: Math.max(-1, Math.min(1, (desiredPitch - s.pitchRad) * 6))
      });
      delayed.step(DT_S);
      if (delayed.getSnapshot().outcome !== "ACTIVE") break;
    }
    assert.equal(delayed.getSnapshot().outcome, "TIPPED_OVER");
    assert.equal(delayed.getSnapshot().score, 0);

    // 3. Excessive horizontal drift (> maxSafeHorizMs) -> TIPPED_OVER
    const driftSim = new Simulation("t1-hover-touchdown", "ASTRONAUT");
    driftSim.clickRod(-1);
    driftSim.clickRod(-1); // -5 ft/s so it lands with fuel remaining while keeping +2.44 m/s horizontal drift
    let driftCut = false;
    for (let i = 0; i < 6000; i++) {
      const s = driftSim.getSnapshot();
      if (s.contactLight && !driftCut) {
        driftSim.stepSeconds(0.4);
        driftSim.triggerEngineStop();
        driftCut = true;
      }
      driftSim.step(DT_S);
      if (driftSim.getSnapshot().outcome !== "ACTIVE") break;
    }
    assert.equal(driftSim.getSnapshot().outcome, "TIPPED_OVER");
    assert.equal(driftSim.getSnapshot().score, 0);

    // 4. Boulder collision -> CRASHED
    const boulderSim = new Simulation("s5-bingo-fuel", "ROOKIE");
    const tb = boulderSim.getTerrain();
    const targetBoulder = [...tb.getBoulders()].sort(
      (a, b) => Math.hypot(a.xDr + 90, a.zCr - 15) - Math.hypot(b.xDr + 90, b.zCr - 15)
    )[0];
    assert.ok(targetBoulder !== undefined);
    let boulderCut = false;
    for (let i = 0; i < 8000; i++) {
      const s = boulderSim.getSnapshot();
      const dx = targetBoulder.xDr - s.downrangeM;
      const dz = targetBoulder.zCr - s.crossrangeM;
      const vDesDr = Math.max(-4, Math.min(4, dx * 0.45));
      const vDesCr = Math.max(-4, Math.min(4, dz * 0.45));
      const targetP = Math.max(-0.35, Math.min(0.35, -(vDesDr - s.velDownrangeMs) * 0.18));
      const targetR = Math.max(-0.35, Math.min(0.35, (vDesCr - s.velCrossrangeMs) * 0.18));
      boulderSim.setControlInput({
        acaPitch: Math.max(-1, Math.min(1, (targetP - s.pitchRad) * 6)),
        acaRoll: Math.max(-1, Math.min(1, (targetR - s.rollRad) * 6))
      });
      if (s.aglM < 18 && s.targetVerticalVelFps < -2) boulderSim.clickRod(1);
      else if (s.aglM > 25 && s.targetVerticalVelFps < -5) boulderSim.clickRod(1);
      if (s.contactLight && !boulderCut) {
        boulderSim.stepSeconds(0.4);
        boulderSim.triggerEngineStop();
        boulderCut = true;
      }
      boulderSim.step(DT_S);
      if (boulderSim.getSnapshot().outcome !== "ACTIVE") break;
    }
    const boulderFin = boulderSim.getSnapshot();
    assert.equal(boulderFin.outcome, "CRASHED");
    assert.equal(boulderFin.score, 0);
    assert.ok(boulderFin.nearestBoulderDistM <= targetBoulder.radiusM + BOULDER_CLEARANCE_MARGIN_M);
    assert.ok(boulderFin.debriefReason?.toLowerCase().includes("boulder"));

    // 5. Difficulty scaling & Commander LR dropout flags
    const rookie = new Simulation("t4-apollo-11-tranquility", "ROOKIE");
    const astronaut = new Simulation("t4-apollo-11-tranquility", "ASTRONAUT");
    const commander = new Simulation("t4-apollo-11-tranquility", "COMMANDER");
    assert.ok(rookie.getSnapshot().fuelMassKg > astronaut.getSnapshot().fuelMassKg);
    assert.ok(commander.getSnapshot().fuelMassKg < astronaut.getSnapshot().fuelMassKg);
    assert.equal(DIFFICULTY_CONFIGS.ROOKIE.allowLevelAssist, true);
    assert.equal(DIFFICULTY_CONFIGS.COMMANDER.transientLrDropout, true);
  });

  it("triggers TIPPED_OVER on >50% throttle skirt overpressure and preserves airborne ENGINE STOP cutoffDelayS bonus", () => {
    // 1. Footpad touchdown while DPS is still running at throttle > 0.50 -> TIPPED_OVER skirt overpressure
    const overpressure = new Simulation("t1-hover-touchdown", "ASTRONAUT");
    for (let i = 0; i < 5; i++) overpressure.clickRod(-1); // -8 ft/s (~ -2.44 m/s)
    let inP67 = false;
    for (let i = 0; i < 6000; i++) {
      const s = overpressure.getSnapshot();
      const desiredP = Math.max(-0.15, Math.min(0.35, s.velDownrangeMs * 0.15));
      overpressure.setControlInput({
        acaPitch: Math.max(-1, Math.min(1, (desiredP - s.pitchRad) * 6))
      });
      if (s.aglM <= 0.8 && !inP67) {
        overpressure.enterManualThrottleP67(0.85);
        inP67 = true;
      }
      overpressure.step(DT_S);
      if (overpressure.getSnapshot().outcome !== "ACTIVE") break;
    }
    const overFin = overpressure.getSnapshot();
    assert.equal(overFin.outcome, "TIPPED_OVER");
    assert.equal(overFin.score, 0);
    assert.ok(overFin.debriefReason?.toLowerCase().includes("overpressure"));

    // 2. Cutting DPS while airborne after CONTACT LIGHT preserves cutoffDelayS for the +10 landing bonus
    const runWithCutDelay = (delayS: number) => {
      const s = new Simulation("t1-hover-touchdown", "ROOKIE");
      s.clickRod(-1);
      s.clickRod(-1);
      let cut = false;
      let aglAtCut = -1;
      for (let i = 0; i < 6000; i++) {
        const snap = s.getSnapshot();
        const desiredP = Math.max(-0.15, Math.min(0.35, snap.velDownrangeMs * 0.15));
        s.setControlInput({
          acaPitch: Math.max(-1, Math.min(1, (desiredP - snap.pitchRad) * 6))
        });
        const targetFps = snap.aglM > 20 ? -6 : -3;
        if (snap.targetVerticalVelFps < targetFps) s.clickRod(1);
        else if (snap.targetVerticalVelFps > targetFps) s.clickRod(-1);
        if (snap.contactLight && !cut) {
          if (delayS > 0) s.stepSeconds(delayS);
          aglAtCut = s.getSnapshot().aglM;
          s.triggerEngineStop();
          cut = true;
        }
        s.step(DT_S);
        if (s.getSnapshot().outcome !== "ACTIVE") break;
      }
      return { aglAtCut, snap: s.getSnapshot() };
    };

    const immediate = runWithCutDelay(0.0);
    const halfSec = runWithCutDelay(0.5);
    const optimal = runWithCutDelay(1.4);

    assert.ok(halfSec.aglAtCut > FOOTPAD_CONTACT_AGL_M, "Expected 0.5 s cut to occur while still airborne");
    assert.equal(halfSec.snap.outcome, "LANDED_SAFE");
    assert.equal(halfSec.snap.mode, "P68");

    assert.ok(optimal.aglAtCut > FOOTPAD_CONTACT_AGL_M, "Expected 1.4 s cut to occur while still airborne");
    assert.equal(optimal.snap.outcome, "LANDED_SAFE");
    assert.ok(
      (optimal.snap.score ?? 0) >= (immediate.snap.score ?? 0) + 10,
      `Expected airborne cutoffDelayS bonus (~+10+) for 1.4 s cut (${optimal.snap.score}) vs 0.0 s cut (${immediate.snap.score})`
    );
  });
});

describe("Time Warp Auto-Reset Rules", () => {
  it("runs 2x/4x fixed steps and resets to 1x on P64 pitchover, alarms, <500 ft, and pilot input", () => {
    // 1. 4x advanceFrame steps 4 fixed 0.02s steps per 0.02s frame
    const sim = new Simulation("t4-apollo-11-tranquility", "ASTRONAUT");
    sim.setTimeWarp(4);
    assert.equal(sim.getSnapshot().timeWarp, 4);
    sim.advanceFrame(DT_S);
    assert.ok(Math.abs(sim.getSnapshot().missionTimeS - 4 * DT_S) < 1e-6);

    // 2. Resets to 1x on executive alarm
    sim.triggerExecutiveAlarm("01202");
    assert.equal(sim.getSnapshot().timeWarp, 1);

    // 3. Resets to 1x on pilot input (stick / ROD / engine stop)
    sim.setTimeWarp(2);
    assert.equal(sim.getSnapshot().timeWarp, 2);
    sim.setControlInput({ acaPitch: 0.5 });
    assert.equal(sim.getSnapshot().timeWarp, 1);
    sim.setControlInput({ acaPitch: 0 });

    // 4. Resets to 1x automatically on P63 -> P64 pitchover
    sim.setTimeWarp(4);
    while (sim.getSnapshot().mode === "P63") {
      sim.step(DT_S);
      if (sim.getSnapshot().activeAlarmOctal !== null) {
        // Re-arm warp after scripted P63 alarms so P64 pitchover specifically clears it
        if (sim.getSnapshot().timeWarp === 1 && sim.getSnapshot().mode === "P63") {
          sim.setTimeWarp(4);
        }
      }
    }
    assert.equal(sim.getSnapshot().mode, "P64");
    assert.equal(sim.getSnapshot().timeWarp, 1);

    // 5. Resets to 1x below 500 ft (152.4 m) AGL and prevents engaging warp below 500 ft
    const simLow = new Simulation("t2-lpd-approach", "ASTRONAUT");
    simLow.setTimeWarp(4);
    assert.equal(simLow.getSnapshot().timeWarp, 4);
    while (simLow.getSnapshot().aglM >= WARP_RESET_AGL_M) {
      simLow.step(DT_S);
    }
    simLow.step(DT_S);
    assert.equal(simLow.getSnapshot().timeWarp, 1);
    simLow.setTimeWarp(2);
    assert.equal(simLow.getSnapshot().timeWarp, 1);
  });
});
