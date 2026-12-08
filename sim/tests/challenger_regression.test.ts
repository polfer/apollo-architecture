import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { DT_S } from "../src/physics/constants.ts";
import { Simulation } from "../src/physics/simulation.ts";
import { renderBookMarkdown } from "../src/references/bookLinks.ts";

describe("Gate 2 Challenger Regression Tests", () => {
  it("T4/H1 Apollo 11 runs must be winnable on ROOKIE and COMMANDER without P63 mass-bloat overshoot or impossible delta-V", () => {
    for (const diff of ["ROOKIE", "COMMANDER"] as const) {
      const sim = new Simulation("t4-apollo-11-tranquility", diff);
      let v57Entered = false;
      let cutoffIssued = false;

      for (let i = 0; i < 20000; i++) {
        const snap = sim.getSnapshot();
        if (snap.lrLocked && !snap.lrUpdatesEnabled && !v57Entered) {
          sim.pressDskyKey("VERB");
          sim.pressDskyKey("5");
          sim.pressDskyKey("7");
          sim.pressDskyKey("ENTR");
          v57Entered = true;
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
      assert.equal(
        fin.outcome,
        "LANDED_SAFE",
        `Expected T4 on ${diff} to reach LANDED_SAFE, got ${fin.outcome} (${fin.debriefReason})`
      );
    }
  });

  it("returning from P67 to P66 via clickRod must clear manualThrottle so subsequent stick inputs stay in P66", () => {
    const sim = new Simulation("t1-hover-touchdown", "ASTRONAUT");
    sim.enterManualThrottleP67(0.30);
    assert.equal(sim.getSnapshot().mode, "P67");

    sim.clickRod(1);
    assert.equal(sim.getSnapshot().mode, "P66");

    // Any ACA or TTCA stick input in P66 must keep the LM in P66, not bounce back to P67
    sim.setControlInput({ acaPitch: -1 });
    assert.equal(sim.getSnapshot().mode, "P66");
  });

  it("P64 azimuth-only redesignation must not snap target kilometers downrange when lpdElevationDeg > 45 deg", () => {
    const sim = new Simulation("s3-fra-mauro", "ASTRONAUT");
    sim.stepSeconds(45.0);

    const before = sim.getSnapshot();
    assert.equal(before.mode, "P64");
    assert.ok(before.lpdElevationDeg > 45, `Expected lpdElevationDeg > 45, got ${before.lpdElevationDeg}`);

    // Pure azimuth click (deltaElevDeg = 0, deltaAzimDeg = -2.0) should shift crossrange, not throw downrange +4 km
    sim.redesignateLpd(0, -2.0);
    const after = sim.getSnapshot();
    assert.ok(
      Math.abs(after.targetDownrangeM - before.targetDownrangeM) < 400,
      `Azimuth click threw targetDownrangeM from ${before.targetDownrangeM.toFixed(1)} to ${after.targetDownrangeM.toFixed(1)}`
    );
  });

  it("DSKY CLR during partial VERB/NOUN entry while dspLock is active (V05N09) must restore locked monitor instead of blanking VERB", () => {
    const sim = new Simulation("t4-apollo-11-tranquility", "ASTRONAUT");
    sim.triggerExecutiveAlarm("01202");
    for (const k of ["VERB", "0", "5", "NOUN", "0", "9", "ENTR"] as const) {
      sim.pressDskyKey(k);
    }
    assert.equal(sim.getSnapshot().dsky.lamps.keyRel, true);
    assert.equal(sim.getSnapshot().dsky.verb, "05");
    assert.equal(sim.getSnapshot().dsky.noun, "09");

    // Start typing a new VERB then cancel with CLR -> should restore 05/09, not leave verb blank "  "
    sim.pressDskyKey("VERB");
    sim.pressDskyKey("CLR");
    const afterClr = sim.getSnapshot().dsky;
    assert.equal(afterClr.verb, "05");
    assert.equal(afterClr.noun, "09");
  });

  it("renderBookMarkdown must strip/block javascript:, vbscript:, and data: URIs prefixed with C0 control characters", () => {
    const html = renderBookMarkdown(
      "[xss](\u0001javascript:location='//example.com') [vb](\u0002vbscript:msgbox) [dt](\u0003data:text/html,hi)",
      {},
      "book/test.md"
    );
    assert.equal(
      html.includes("javascript:"),
      false,
      `Unsafe javascript: href survived sanitization: ${html}`
    );
    assert.equal(
      html.includes("vbscript:"),
      false,
      `Unsafe vbscript: href survived sanitization: ${html}`
    );
    assert.equal(
      html.includes("data:text/html"),
      false,
      `Unsafe data: href survived sanitization: ${html}`
    );
  });
});
