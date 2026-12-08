import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { chromium } from "playwright-core";
import { startServer } from "../serve.mjs";

const CHROME_PATH = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

async function runE2E() {
  assert.equal(existsSync(CHROME_PATH), true, `Missing Chrome binary at ${CHROME_PATH}`);

  const { server, url } = await startServer({ port: 0 });
  const serverHttpErrors = [];
  server.on("request", (req, res) => {
    res.on("finish", () => {
      if (res.statusCode >= 400 && req.url !== "/favicon.ico") {
        serverHttpErrors.push(`${res.statusCode} ${req.url}`);
      }
    });
  });
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: [
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-webgl",
      "--ignore-gpu-blocklist",
      "--no-sandbox"
    ]
  });

  const pageErrors = [];
  const consoleErrors = [];
  const failedRequests = [];
  const httpErrors = [];

  try {
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 }
    });
    const page = await context.newPage();

    page.on("pageerror", (err) => {
      pageErrors.push(String(err));
    });
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        const locUrl = msg.location()?.url ?? "";
        if (locUrl.endsWith("/favicon.ico")) {
          return;
        }
        consoleErrors.push(`${msg.text()} (${locUrl || "unknown"})`);
      }
    });
    page.on("requestfailed", (req) => {
      failedRequests.push(`${req.url()} (${req.failure()?.errorText ?? "failed"})`);
    });
    page.on("response", (res) => {
      if (res.status() >= 400) {
        httpErrors.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.goto(url, { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => Boolean(window.__APOLLO_SIM__), { timeout: 10000 });
    // Let a few animation frames render onto the WebGL canvas
    await page.waitForTimeout(300);

    // 1. Verify WebGLRenderer initialized & non-blank canvas rendering
    const webglCheck = await page.evaluate(() => {
      const api = window.__APOLLO_SIM__;
      const isWebGL =
        typeof api.isWebGLActive === "function"
          ? api.isWebGLActive()
          : Boolean(api.scene?.isWebGLActive?.());
      const lunarCanvas = document.querySelector("#lunar-canvas-container canvas");
      const rect = lunarCanvas ? lunarCanvas.getBoundingClientRect() : null;
      const fdaiCanvas = document.getElementById("fdai-canvas");
      let fdaiNonZeroPixels = 0;
      if (fdaiCanvas instanceof HTMLCanvasElement) {
        const ctx = fdaiCanvas.getContext("2d");
        if (ctx) {
          const data = ctx.getImageData(0, 0, fdaiCanvas.width, fdaiCanvas.height).data;
          for (let i = 0; i < data.length; i += 16) {
            if (data[i] + data[i + 1] + data[i + 2] > 20) {
              fdaiNonZeroPixels += 1;
            }
          }
        }
      }
      return {
        isWebGL,
        hasCanvas: Boolean(lunarCanvas),
        width: rect ? rect.width : 0,
        height: rect ? rect.height : 0,
        fdaiNonZeroPixels
      };
    });

    assert.equal(webglCheck.isWebGL, true, "Expected Three.js WebGLRenderer to be active");
    assert.equal(webglCheck.hasCanvas, true, "Expected WebGL <canvas> inside #lunar-canvas-container");
    assert.ok(webglCheck.width > 300 && webglCheck.height > 200, "Expected sized WebGL viewport");
    assert.ok(webglCheck.fdaiNonZeroPixels > 50, "Expected non-blank FDAI 8-ball canvas");

    // Capture WebGL viewport screenshot and verify non-blank pixel content via browser 2D canvas decode
    const viewportPng = await page.locator("#lunar-canvas-container").screenshot({ type: "png" });
    assert.ok(viewportPng.byteLength > 2000, `Expected non-trivial PNG screenshot, got ${viewportPng.byteLength} bytes`);
    const pixelStats = await page.evaluate(async (b64) => {
      const img = new Image();
      img.src = `data:image/png;base64,${b64}`;
      await new Promise((res, rej) => {
        img.onload = res;
        img.onerror = rej;
      });
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext("2d");
      ctx.drawImage(img, 0, 0);
      const data = ctx.getImageData(0, 0, c.width, c.height).data;
      let litPixels = 0;
      let maxLuminance = 0;
      const distinct = new Set();
      for (let i = 0; i < data.length; i += 16) {
        const lum = data[i] + data[i + 1] + data[i + 2];
        if (lum > 18) litPixels += 1;
        if (lum > maxLuminance) maxLuminance = lum;
        distinct.add((data[i] >> 4) * 256 + (data[i + 1] >> 4) * 16 + (data[i + 2] >> 4));
      }
      return { litPixels, maxLuminance, distinctBuckets: distinct.size };
    }, viewportPng.toString("base64"));
    assert.ok(pixelStats.litPixels > 100, `Expected lit lunar surface pixels, got ${pixelStats.litPixels}`);
    assert.ok(pixelStats.distinctBuckets > 5, `Expected shaded scene variance, got ${pixelStats.distinctBuckets}`);

    // 2. Verify First-Person Cockpit Purity & Required Instruments
    const cockpitAudit = await page.evaluate(() => {
      const bodyText = document.body.innerText.toLowerCase();
      const hasThirdPerson =
        bodyText.includes("3rd person") ||
        bodyText.includes("chase camera") ||
        Boolean(document.getElementById("minimap"));
      const lpdTexts = Array.from(document.querySelectorAll("#lpd-scale-group text")).map((el) =>
        el.textContent?.trim()
      );
      const dskyKeys = document.querySelectorAll(".dsky-key[data-dsky-key]").length;
      const requiredIds = [
        "lpd-reticle-svg",
        "fdai-canvas",
        "xpointer-svg",
        "altrate-tape-svg",
        "val-dps-pct",
        "val-hover-sec",
        "lamp-low-level",
        "lamp-bingo",
        "lamp-contact-light",
        "btn-engine-stop",
        "comm-text"
      ];
      const missing = requiredIds.filter((id) => !document.getElementById(id));
      return { hasThirdPerson, lpdTexts, dskyKeys, missing };
    });
    assert.equal(cockpitAudit.hasThirdPerson, false, "Must strictly preserve first-person cockpit purity");
    assert.equal(cockpitAudit.dskyKeys, 19, "Expected 19 clickable DSKY keys");
    assert.deepEqual(cockpitAudit.missing, []);
    assert.ok(
      cockpitAudit.lpdTexts.some((t) => t?.includes("46")),
      `Expected 0-46 deg LPD reticle scale marks, got ${cockpitAudit.lpdTexts.join(",")}`
    );

    // 3. Training Stage 1 (T1): ROD +1/-1, ACA tilt, CONTACT LIGHT -> ENGINE STOP -> Debrief
    await page.click("#btn-rod-plus");
    await page.waitForFunction(() => document.getElementById("val-rod-fps")?.textContent === "-2 ft/s");
    await page.click("#btn-rod-minus");
    await page.click("#btn-rod-minus");
    await page.waitForFunction(() => document.getElementById("val-rod-fps")?.textContent === "-4 ft/s");

    await page.keyboard.down("KeyW");
    await page.waitForTimeout(220);
    await page.keyboard.up("KeyW");
    await page.waitForFunction(() => {
      const t = document.getElementById("val-pitch")?.textContent;
      return Boolean(t && t !== "+00.0°" && t !== "-00.0°");
    });

    // Step T1 down to CONTACT LIGHT, then click ENGINE STOP and verify Debrief modal
    await page.evaluate(() => {
      const api = window.__APOLLO_SIM__;
      api.loadScenario("t1-hover-touchdown", "ASTRONAUT");
      api.clickRod(-1);
      api.clickRod(-1); // -5 ft/s
      for (let i = 0; i < 500; i++) {
        const s = api.getSnapshot();
        const desiredP = Math.max(-0.15, Math.min(0.35, s.velDownrangeMs * 0.15));
        api.setControlInput({ acaPitch: Math.max(-1, Math.min(1, (desiredP - s.pitchRad) * 6)) });
        if (s.aglM <= 14 && s.targetVerticalVelFps < -2) api.clickRod(1);
        if (s.contactLight || s.outcome !== "ACTIVE") break;
        api.stepSeconds(s.aglM > 8 ? 0.5 : 0.1);
      }
    });
    await page.waitForTimeout(80);
    const contactLit = await page.evaluate(() =>
      document.getElementById("lamp-contact-light")?.classList.contains("is-lit")
    );
    assert.equal(contactLit, true, "Expected blue CONTACT LIGHT lamp lit on probe touchdown");

    await page.click("#btn-engine-stop");
    await page.evaluate(() => {
      window.__APOLLO_SIM__.stepSeconds(1.2);
    });
    await page.waitForSelector("#debrief-modal:not([hidden])", { timeout: 5000 });
    assert.equal((await page.textContent("#debrief-outcome-pill"))?.trim(), "LANDED SAFE");
    await page.click("#btn-debrief-retry");
    await page.waitForSelector("#debrief-modal[hidden]", { state: "attached", timeout: 3000 });

    // 4. Training Stage 2 (T2): P64 LPD Reticle Diamond + ACA Redesignation + P66 Takeover
    await page.click("#btn-missions");
    await page.waitForSelector("#mission-modal:not([hidden])");
    await page.click('[data-scenario-id="t2-lpd-approach"]');
    await page.waitForSelector("#mission-modal[hidden]", { state: "attached" });

    await page.evaluate(() => {
      window.__APOLLO_SIM__.stepSeconds(4.0);
    });
    await page.waitForTimeout(80);

    const t2Pre = await page.evaluate(() => {
      const snap = window.__APOLLO_SIM__.getSnapshot();
      const diamond = document.getElementById("lpd-aim-diamond");
      return {
        mode: snap.mode,
        inReticle: snap.lpdInReticle,
        lpdElev: snap.lpdElevationDeg,
        targetDr: snap.targetDownrangeM,
        r1: document.getElementById("dsky-r1")?.textContent,
        diamondVis: diamond?.getAttribute("visibility")
      };
    });
    assert.equal(t2Pre.mode, "P64");
    assert.equal(t2Pre.inReticle, true, `Expected T2 LPD inside 0-46 deg reticle, got ${t2Pre.lpdElev}`);
    assert.equal(t2Pre.diamondVis, "visible");

    // Discrete ACA click KeyS (pitch back / shallower LPD -> downrange farther toward (0, 0))
    await page.keyboard.press("KeyS");
    await page.waitForTimeout(80);
    const t2Post = await page.evaluate(() => {
      const snap = window.__APOLLO_SIM__.getSnapshot();
      return {
        targetDr: snap.targetDownrangeM,
        r1: document.getElementById("dsky-r1")?.textContent
      };
    });
    assert.ok(t2Post.targetDr > t2Pre.targetDr, "Expected KeyS in P64 to redesignate target downrange");

    await page.click("#btn-att-hold");
    assert.equal(await page.textContent("#dsky-prog"), "66");

    // 5. Training Stage 3 (T3): Dust Obscuration < 80 ft & Callout Captions
    await page.click("#btn-missions");
    await page.click('[data-scenario-id="t3-dust-landing"]');
    await page.evaluate(() => {
      const api = window.__APOLLO_SIM__;
      while (api.getSnapshot().aglM > 6.5 && api.getSnapshot().outcome === "ACTIVE") {
        api.stepSeconds(1.0);
      }
    });
    await page.waitForTimeout(80);
    const t3Check = await page.evaluate(() => {
      const snap = window.__APOLLO_SIM__.getSnapshot();
      const captions = window.__APOLLO_SIM__.getCaptionLog();
      return {
        aglM: snap.aglM,
        dustDensity: snap.dustDensity,
        commText: document.getElementById("comm-text")?.textContent ?? "",
        captionCount: captions.length
      };
    });
    assert.ok(t3Check.dustDensity > 0.7, `Expected heavy dustDensity below 25 ft, got ${t3Check.dustDensity}`);
    assert.ok(t3Check.captionCount >= 2, "Expected non-blocking captions during T3 dust descent");

    // 6. Difficulty Selector + Post-Training Scenarios (S2-S5) + Apollo 11 T4/H1 + DSKY V05N09/RSET/KEY REL + Time Warp
    await page.click("#btn-missions");
    await page.waitForSelector("#mission-modal:not([hidden])");

    // Verify Difficulty Scaling ROOKIE vs COMMANDER
    await page.click('[data-difficulty="ROOKIE"]');
    await page.click('[data-scenario-id="t4-apollo-11-tranquility"]');
    const rookieFuel = await page.evaluate(() => window.__APOLLO_SIM__.getSnapshot().fuelMassKg);

    await page.click("#btn-missions");
    await page.click('[data-difficulty="COMMANDER"]');
    await page.click('[data-scenario-id="t4-apollo-11-tranquility"]');
    const commanderFuel = await page.evaluate(() => window.__APOLLO_SIM__.getSnapshot().fuelMassKg);
    assert.ok(rookieFuel > commanderFuel, "Expected ROOKIE fuel > COMMANDER fuel");

    // Smoke-check post-training scenarios S2-S5 load cleanly
    for (const sId of ["s2-hadley-rille", "s3-fra-mauro", "s4-p67-manual-throttle", "s5-bingo-fuel"]) {
      await page.click("#btn-missions");
      await page.click('[data-difficulty="ASTRONAUT"]');
      await page.click(`[data-scenario-id="${sId}"]`);
      const loadedId = await page.evaluate(() => window.__APOLLO_SIM__.getSnapshot().missionId);
      assert.equal(loadedId, sId);
    }

    // Load T4 / H1 Apollo 11 Historical on ASTRONAUT
    await page.click("#btn-missions");
    await page.click('[data-difficulty="ASTRONAUT"]');
    await page.click('[data-scenario-id="h1-apollo-11-tranquility"]');

    // Engage 4x warp and step until 1202 alarm triggers -> verify warp resets to 1x and PROG/RESTART light
    await page.click("#btn-warp-4");
    assert.equal(await page.evaluate(() => window.__APOLLO_SIM__.getSnapshot().timeWarp), 4);

    await page.evaluate(() => {
      const api = window.__APOLLO_SIM__;
      for (let i = 0; i < 120; i++) {
        api.stepSeconds(1.0);
        if (api.getSnapshot().activeAlarmOctal === "01202") break;
      }
    });
    await page.waitForTimeout(80);
    const alarmState = await page.evaluate(() => ({
      alarm: window.__APOLLO_SIM__.getSnapshot().activeAlarmOctal,
      warp: window.__APOLLO_SIM__.getSnapshot().timeWarp,
      progLit: document.getElementById("dsky-lamp-prog")?.classList.contains("is-lit"),
      restartLit: document.getElementById("dsky-lamp-restart")?.classList.contains("is-lit"),
      commText: document.getElementById("comm-text")?.textContent ?? ""
    }));
    assert.equal(alarmState.alarm, "01202");
    assert.equal(alarmState.warp, 1, "Expected 4x time warp to auto-reset to 1x on 1202 alarm");
    assert.equal(alarmState.progLit, true);
    assert.equal(alarmState.restartLit, true);

    // Click DSKY V 0 5 N 0 9 ENTR -> RSET -> KEY REL
    for (const k of ["VERB", "0", "5", "NOUN", "0", "9", "ENTR"]) {
      await page.click(`.dsky-key[data-dsky-key="${k}"]`);
    }
    assert.equal(await page.textContent("#dsky-r1"), " 01202");
    assert.equal(
      await page.evaluate(() => document.getElementById("dsky-lamp-keyRel")?.classList.contains("is-lit")),
      true
    );

    // Step past 150ms bailout window, click RSET, then KEY REL
    await page.evaluate(() => window.__APOLLO_SIM__.stepSeconds(0.2));
    await page.click('.dsky-key[data-dsky-key="RSET"]');
    await page.click('.dsky-key[data-dsky-key="KEY REL"]');
    const clearedState = await page.evaluate(() => ({
      progLit: document.getElementById("dsky-lamp-prog")?.classList.contains("is-lit"),
      restartLit: document.getElementById("dsky-lamp-restart")?.classList.contains("is-lit"),
      keyRelLit: document.getElementById("dsky-lamp-keyRel")?.classList.contains("is-lit"),
      verb: document.getElementById("dsky-verb")?.textContent,
      noun: document.getElementById("dsky-noun")?.textContent
    }));
    assert.equal(clearedState.progLit, false);
    assert.equal(clearedState.restartLit, false);
    assert.equal(clearedState.keyRelLit, false);
    assert.equal(clearedState.verb, "16");
    assert.equal(clearedState.noun, "68");

    // Re-arm 4x warp and verify P64 pitchover also auto-resets warp to 1x
    await page.click("#btn-warp-4");
    await page.evaluate(() => {
      const api = window.__APOLLO_SIM__;
      for (let i = 0; i < 180; i++) {
        api.stepSeconds(1.0);
        if (api.getSnapshot().mode === "P64") break;
        if (api.getSnapshot().timeWarp === 1 && api.getSnapshot().mode === "P63") {
          api.setTimeWarp(4);
        }
      }
    });
    const p64WarpCheck = await page.evaluate(() => ({
      mode: window.__APOLLO_SIM__.getSnapshot().mode,
      warp: window.__APOLLO_SIM__.getSnapshot().timeWarp
    }));
    assert.equal(p64WarpCheck.mode, "P64");
    assert.equal(p64WarpCheck.warp, 1, "Expected 4x time warp to auto-reset to 1x on P64 pitchover");

    // 7. Book Reference Drawer: open, fetch real book/*.md, click a [[Wikilink]], verify navigation
    await page.click("#btn-book-drawer");
    await page.waitForSelector("#book-drawer:not([hidden])");
    await page.waitForFunction(
      () => {
        const el = document.getElementById("book-article-content");
        return Boolean(el && el.querySelectorAll(".book-wikilink").length > 0);
      },
      { timeout: 5000 }
    );
    const initialMeta = await page.textContent("#book-article-meta");
    const wikilinkCount = await page.locator("#book-article-content .book-wikilink").count();
    assert.ok(wikilinkCount > 0, "Expected resolved [[Wikilink]] anchors in rendered book article");

    // Click the first wikilink pointing to a different book path
    const clickedTarget = await page.evaluate(() => {
      const links = Array.from(document.querySelectorAll("#book-article-content .book-wikilink"));
      const currentMeta = document.getElementById("book-article-meta")?.textContent ?? "";
      const target = links.find((a) => {
        const p = a.getAttribute("data-book-path");
        return p && !currentMeta.includes(p);
      }) ?? links[0];
      const path = target?.getAttribute("data-book-path") ?? "";
      target?.click();
      return path;
    });
    await page.waitForFunction(
      (expectedPath) => {
        const meta = document.getElementById("book-article-meta")?.textContent ?? "";
        const content = document.getElementById("book-article-content")?.textContent ?? "";
        return meta.includes(expectedPath) && !content.includes("Loading chapter from book/");
      },
      clickedTarget,
      { timeout: 5000 }
    );
    const nextMeta = await page.textContent("#book-article-meta");
    assert.notEqual(nextMeta, initialMeta, "Expected wikilink navigation to load target book note");
    assert.equal(await page.isDisabled("#btn-book-back"), false, "Expected Back button enabled after wikilink navigation");

    assert.deepEqual(pageErrors, [], `Uncaught page errors: ${pageErrors.join(" | ")}`);
    assert.deepEqual(serverHttpErrors, [], `Server HTTP >= 400 responses: ${serverHttpErrors.join(" | ")}`);
    assert.deepEqual(httpErrors, [], `HTTP >= 400 responses: ${httpErrors.join(" | ")}`);
    assert.deepEqual(consoleErrors, [], `Console errors: ${consoleErrors.join(" | ")}`);
    assert.deepEqual(failedRequests, [], `Failed local requests: ${failedRequests.join(" | ")}`);

    console.log("E2E_BROWSER_OK", {
      url,
      webglActive: webglCheck.isWebGL,
      canvasSize: `${webglCheck.width}x${webglCheck.height}`,
      pixelBuckets: pixelStats.distinctBuckets,
      dskyKeys: cockpitAudit.dskyKeys,
      t3DustDensity: Number(t3Check.dustDensity.toFixed(2)),
      wikilinkCount,
      navigatedTo: clickedTarget
    });
  } finally {
    await browser.close();
    await new Promise((resolveClose) => server.close(() => resolveClose()));
  }
}

await runE2E();
