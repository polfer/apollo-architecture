import {
  DEG_PER_RAD,
  FT_PER_M,
  RCS_INITIAL_FUEL_KG
} from "../physics/constants.ts";
import type { SimSnapshot } from "../physics/types.ts";
import { projectLpdAnglesToNdc } from "../render/lunarScene.ts";

const SVG_NS = "http://www.w3.org/2000/svg";
const LPD_TICK_DEGREES = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 46];

function createSvgEl(tag: string, attrs: Record<string, string>): SVGElement {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, v);
  }
  return el;
}

export class InstrumentsPanel {
  private readonly windowViewport: HTMLElement;
  private readonly lpdSvg: SVGSVGElement;
  private readonly lpdScaleGroup: SVGGElement;
  private readonly lpdDiamond: SVGGElement;
  private readonly lpdAimLabel: SVGTextElement;

  private readonly fdaiCanvas: HTMLCanvasElement;
  private readonly fdaiCtx: CanvasRenderingContext2D | null;
  private readonly fdaiModeTag: HTMLElement;
  private readonly valPitch: HTMLElement;
  private readonly valRoll: HTMLElement;
  private readonly valYaw: HTMLElement;

  private readonly xptrScaleTag: HTMLElement;
  private readonly xptrNeedleLat: SVGLineElement;
  private readonly xptrNeedleFwd: SVGLineElement;
  private readonly valFwdFps: HTMLElement;
  private readonly valLatFps: HTMLElement;

  private readonly tapeAltMarks: SVGGElement;
  private readonly tapeRateMarks: SVGGElement;
  private readonly valAglFt: HTMLElement;
  private readonly valHdotFps: HTMLElement;

  private readonly valThrustPct: HTMLElement;
  private readonly valDpsPct: HTMLElement;
  private readonly barDps: HTMLElement;
  private readonly valHoverSec: HTMLElement;
  private readonly lampLowLevel: HTMLElement;
  private readonly lampBingo: HTMLElement;
  private readonly valRcsPct: HTMLElement;
  private readonly barRcs: HTMLElement;
  private readonly lampLrAlt: HTMLElement;
  private readonly lampLrVel: HTMLElement;

  private readonly lampContactLight: HTMLElement;
  private readonly btnEngineStop: HTMLButtonElement;
  private readonly lampPgnsMode: HTMLElement;

  private lastReticleAspect = -1;

  constructor(root: Document = document) {
    this.windowViewport = this.mustEl(root, "window-viewport");
    this.lpdSvg = this.mustEl(root, "lpd-reticle-svg") as unknown as SVGSVGElement;
    this.lpdScaleGroup = this.mustEl(root, "lpd-scale-group") as unknown as SVGGElement;
    this.lpdDiamond = this.mustEl(root, "lpd-aim-diamond") as unknown as SVGGElement;
    this.lpdAimLabel = this.mustEl(root, "lpd-aim-label") as unknown as SVGTextElement;

    this.fdaiCanvas = this.mustEl(root, "fdai-canvas") as HTMLCanvasElement;
    this.fdaiCtx = this.fdaiCanvas.getContext("2d");
    this.fdaiModeTag = this.mustEl(root, "fdai-mode-tag");
    this.valPitch = this.mustEl(root, "val-pitch");
    this.valRoll = this.mustEl(root, "val-roll");
    this.valYaw = this.mustEl(root, "val-yaw");

    this.xptrScaleTag = this.mustEl(root, "xptr-scale-tag");
    this.xptrNeedleLat = this.mustEl(root, "xptr-needle-lat") as unknown as SVGLineElement;
    this.xptrNeedleFwd = this.mustEl(root, "xptr-needle-fwd") as unknown as SVGLineElement;
    this.valFwdFps = this.mustEl(root, "val-fwd-fps");
    this.valLatFps = this.mustEl(root, "val-lat-fps");

    this.tapeAltMarks = this.mustEl(root, "tape-alt-marks") as unknown as SVGGElement;
    this.tapeRateMarks = this.mustEl(root, "tape-rate-marks") as unknown as SVGGElement;
    this.valAglFt = this.mustEl(root, "val-agl-ft");
    this.valHdotFps = this.mustEl(root, "val-hdot-fps");

    this.valThrustPct = this.mustEl(root, "val-thrust-pct");
    this.valDpsPct = this.mustEl(root, "val-dps-pct");
    this.barDps = this.mustEl(root, "bar-dps");
    this.valHoverSec = this.mustEl(root, "val-hover-sec");
    this.lampLowLevel = this.mustEl(root, "lamp-low-level");
    this.lampBingo = this.mustEl(root, "lamp-bingo");
    this.valRcsPct = this.mustEl(root, "val-rcs-pct");
    this.barRcs = this.mustEl(root, "bar-rcs");
    this.lampLrAlt = this.mustEl(root, "lamp-lr-alt");
    this.lampLrVel = this.mustEl(root, "lamp-lr-vel");

    this.lampContactLight = this.mustEl(root, "lamp-contact-light");
    this.btnEngineStop = this.mustEl(root, "btn-engine-stop") as HTMLButtonElement;
    this.lampPgnsMode = this.mustEl(root, "lamp-pgns-mode");

    this.rebuildLpdScale(1.5);
  }

  private mustEl(root: Document, id: string): HTMLElement {
    const el = root.getElementById(id);
    if (!el) {
      throw new Error(`Missing cockpit DOM element #${id}`);
    }
    return el;
  }

  update(snapshot: SimSnapshot): void {
    this.updateLpdReticle(snapshot);
    this.updateFdai(snapshot);
    this.updateXPointer(snapshot);
    this.updateAltRateTape(snapshot);
    this.updatePropellantAndLamps(snapshot);
  }

  private getViewportAspect(): number {
    const w = Math.max(320, this.windowViewport.clientWidth || 720);
    const h = Math.max(200, this.windowViewport.clientHeight || 480);
    return w / h;
  }

  private rebuildLpdScale(aspect: number): void {
    this.lastReticleAspect = aspect;
    this.lpdScaleGroup.replaceChildren();

    const vbW = 1000;
    const vbH = 600;
    this.lpdSvg.setAttribute("viewBox", `0 0 ${vbW} ${vbH}`);

    const xCenter = vbW * 0.5;
    const yTop = (0.5 - projectLpdAnglesToNdc(0, 0, aspect).yNdc * 0.5) * vbH;
    const yBottom = (0.5 - projectLpdAnglesToNdc(46, 0, aspect).yNdc * 0.5) * vbH;

    // Dual etched vertical rails (parallax-free inner & outer glass tracks)
    this.lpdScaleGroup.appendChild(
      createSvgEl("line", {
        x1: String(xCenter - 10),
        y1: yTop.toFixed(1),
        x2: String(xCenter - 10),
        y2: yBottom.toFixed(1),
        class: "lpd-scale-line"
      })
    );
    this.lpdScaleGroup.appendChild(
      createSvgEl("line", {
        x1: String(xCenter + 10),
        y1: yTop.toFixed(1),
        x2: String(xCenter + 10),
        y2: yBottom.toFixed(1),
        class: "lpd-scale-line"
      })
    );

    // Subtle 0° horizon azimuth ticks
    const yHorizon = yTop;
    for (const azim of [-15, -10, -5, 5, 10, 15]) {
      const { xNdc } = projectLpdAnglesToNdc(0, azim, aspect);
      const xTick = (xNdc * 0.5 + 0.5) * vbW;
      this.lpdScaleGroup.appendChild(
        createSvgEl("line", {
          x1: xTick.toFixed(1),
          y1: (yHorizon - 5).toFixed(1),
          x2: xTick.toFixed(1),
          y2: (yHorizon + 5).toFixed(1),
          class: "lpd-tick"
        })
      );
    }

    for (const deg of LPD_TICK_DEGREES) {
      const { yNdc } = projectLpdAnglesToNdc(deg, 0, aspect);
      const yPx = (0.5 - yNdc * 0.5) * vbH;
      const is46 = deg === 46;
      const isMajor = deg % 10 === 0 || is46;
      const halfTick = is46 ? 26 : isMajor ? 22 : 15;

      this.lpdScaleGroup.appendChild(
        createSvgEl("line", {
          x1: (xCenter - halfTick).toFixed(1),
          y1: yPx.toFixed(1),
          x2: (xCenter - 10).toFixed(1),
          y2: yPx.toFixed(1),
          class: is46 ? "lpd-tick-46" : "lpd-tick"
        })
      );
      this.lpdScaleGroup.appendChild(
        createSvgEl("line", {
          x1: (xCenter + 10).toFixed(1),
          y1: yPx.toFixed(1),
          x2: (xCenter + halfTick).toFixed(1),
          y2: yPx.toFixed(1),
          class: is46 ? "lpd-tick-46" : "lpd-tick"
        })
      );

      if (isMajor || deg === 45) {
        const label = createSvgEl("text", {
          x: (xCenter + halfTick + 6).toFixed(1),
          y: (yPx + 4).toFixed(1),
          class: "lpd-deg-text"
        });
        label.textContent = `${deg}°`;
        this.lpdScaleGroup.appendChild(label);
      }
    }
  }

  private updateLpdReticle(snapshot: SimSnapshot): void {
    const aspect = this.getViewportAspect();
    if (Math.abs(aspect - this.lastReticleAspect) > 0.02) {
      this.rebuildLpdScale(aspect);
    }

    if (snapshot.mode === "P64") {
      const { xNdc, yNdc } = projectLpdAnglesToNdc(
        snapshot.lpdElevationDeg,
        snapshot.lpdAzimuthDeg,
        aspect
      );
      const xPx = Math.max(24, Math.min(976, (xNdc * 0.5 + 0.5) * 1000));
      const yPx = Math.max(20, Math.min(580, (0.5 - yNdc * 0.5) * 600));
      this.lpdDiamond.setAttribute("transform", `translate(${xPx.toFixed(1)}, ${yPx.toFixed(1)})`);
      this.lpdDiamond.setAttribute("visibility", "visible");
      this.lpdAimLabel.textContent = `LPD ${Math.round(snapshot.lpdElevationDeg)}°`;
    } else {
      this.lpdDiamond.setAttribute("visibility", "hidden");
    }
  }

  private updateFdai(snapshot: SimSnapshot): void {
    const pitchDeg = snapshot.pitchRad * DEG_PER_RAD;
    const rollDeg = snapshot.rollRad * DEG_PER_RAD;
    const yawDeg = (((snapshot.yawRad * DEG_PER_RAD) % 360) + 360) % 360;

    this.valPitch.textContent = `${pitchDeg >= 0 ? "+" : ""}${pitchDeg.toFixed(1)}°`;
    this.valRoll.textContent = `${rollDeg >= 0 ? "+" : ""}${rollDeg.toFixed(1)}°`;
    this.valYaw.textContent = `${yawDeg.toFixed(0).padStart(3, "0")}°`;
    this.fdaiModeTag.textContent =
      snapshot.mode === "P66"
        ? "ATT HOLD"
        : snapshot.mode === "P67"
          ? "MAN RATE"
          : snapshot.mode === "P68"
            ? "LANDED"
            : "PGNS";

    const ctx = this.fdaiCtx;
    if (!ctx) return;

    const w = this.fdaiCanvas.width;
    const h = this.fdaiCanvas.height;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const r = w * 0.41;

    ctx.clearRect(0, 0, w, h);

    // Outer degree bezel
    ctx.strokeStyle = "#3a485a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
    ctx.stroke();

    // Sphere clipped interior
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    ctx.translate(cx, cy);
    ctx.rotate(-snapshot.rollRad);

    // Pitch shift (pixels per radian)
    const pitchOffset = (pitchDeg / 60) * r;

    // Sky (upper dark hemisphere) and lunar ground (lower light gray hemisphere)
    ctx.fillStyle = "#18202b";
    ctx.fillRect(-r * 2, -r * 2 + pitchOffset, r * 4, r * 2);
    ctx.fillStyle = "#bcc5cf";
    ctx.fillRect(-r * 2, pitchOffset, r * 4, r * 2);

    // Horizon line
    ctx.strokeStyle = "#f4b942";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-r * 1.4, pitchOffset);
    ctx.lineTo(r * 1.4, pitchOffset);
    ctx.stroke();

    // Pitch ladder marks every 15 deg
    ctx.font = "9px monospace";
    ctx.textAlign = "center";
    for (const deg of [-45, -30, -15, 15, 30, 45, 60, 75]) {
      const y = pitchOffset - (deg / 60) * r;
      if (y < -r || y > r) continue;
      const halfLen = deg % 30 === 0 ? 22 : 12;
      ctx.strokeStyle = deg >= 0 ? "#8db3d9" : "#222933";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-halfLen, y);
      ctx.lineTo(halfLen, y);
      ctx.stroke();
      if (deg % 30 === 0) {
        ctx.fillStyle = deg >= 0 ? "#9cc3e8" : "#18202b";
        ctx.fillText(String(deg), halfLen + 12, y + 3);
      }
    }

    // Yaw meridian ticks along horizon
    const yawShiftPx = ((((snapshot.yawRad * DEG_PER_RAD) % 90) + 90) % 90) * (r / 45);
    ctx.strokeStyle = "#f4b942";
    ctx.lineWidth = 1.2;
    for (let x = -r * 1.2 + (yawShiftPx % 22); x <= r * 1.2; x += 22) {
      ctx.beginPath();
      ctx.moveTo(x, pitchOffset - 4);
      ctx.lineTo(x, pitchOffset + 4);
      ctx.stroke();
    }

    ctx.restore();

    // Fixed LM reference wings at center
    ctx.strokeStyle = "#ff9d2e";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx - 22, cy);
    ctx.lineTo(cx - 7, cy);
    ctx.lineTo(cx, cy + 6);
    ctx.lineTo(cx + 7, cy);
    ctx.lineTo(cx + 22, cy);
    ctx.stroke();
    ctx.fillStyle = "#ff9d2e";
    ctx.beginPath();
    ctx.arc(cx, cy, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Roll bank pointer at top
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-snapshot.rollRad);
    ctx.fillStyle = "#45f57f";
    ctx.beginPath();
    ctx.moveTo(0, -r + 1);
    ctx.lineTo(-5, -r + 9);
    ctx.lineTo(5, -r + 9);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 3-axis Rate Needles (top=yaw rate, right=pitch rate, bottom=roll rate)
    const maxRate = 0.35; // rad/s
    const drawRateBar = (
      x: number,
      y: number,
      len: number,
      horiz: boolean,
      rate: number
    ): void => {
      const norm = Math.max(-1, Math.min(1, rate / maxRate));
      ctx.strokeStyle = "#2c3644";
      ctx.lineWidth = 4;
      ctx.beginPath();
      if (horiz) {
        ctx.moveTo(x - len, y);
        ctx.lineTo(x + len, y);
      } else {
        ctx.moveTo(x, y - len);
        ctx.lineTo(x, y + len);
      }
      ctx.stroke();

      const offset = norm * len;
      ctx.fillStyle = "#f5b942";
      ctx.beginPath();
      if (horiz) {
        ctx.arc(x + offset, y, 3, 0, Math.PI * 2);
      } else {
        ctx.arc(x, y - offset, 3, 0, Math.PI * 2);
      }
      ctx.fill();
    };

    drawRateBar(cx, 7, 24, true, snapshot.yawRateRadS);
    drawRateBar(w - 7, cy, 24, false, snapshot.pitchRateRadS);
    drawRateBar(cx, h - 7, 24, true, snapshot.rollRateRadS);
  }

  private updateXPointer(snapshot: SimSnapshot): void {
    const cosY = Math.cos(snapshot.yawRad);
    const sinY = Math.sin(snapshot.yawRad);
    const velFwdMs = snapshot.velDownrangeMs * cosY + snapshot.velCrossrangeMs * sinY;
    const velLatMs = -snapshot.velDownrangeMs * sinY + snapshot.velCrossrangeMs * cosY;

    const fwdFps = velFwdMs * FT_PER_M;
    const latFps = velLatMs * FT_PER_M;

    const maxAbs = Math.max(Math.abs(fwdFps), Math.abs(latFps));
    const scaleMax = maxAbs <= 10.5 ? 10 : 100;
    this.xptrScaleTag.textContent = scaleMax === 10 ? "HI ±10" : "LO ±100";

    const maxDeflectionPx = 56;
    const latOffset = Math.max(-1, Math.min(1, latFps / scaleMax)) * maxDeflectionPx;
    const fwdOffset = Math.max(-1, Math.min(1, fwdFps / scaleMax)) * maxDeflectionPx;

    const x = 80 + latOffset;
    const y = 80 - fwdOffset;
    this.xptrNeedleLat.setAttribute("x1", x.toFixed(1));
    this.xptrNeedleLat.setAttribute("x2", x.toFixed(1));
    this.xptrNeedleFwd.setAttribute("y1", y.toFixed(1));
    this.xptrNeedleFwd.setAttribute("y2", y.toFixed(1));

    this.valFwdFps.textContent = `${fwdFps >= 0 ? "+" : ""}${fwdFps.toFixed(1)}`;
    this.valLatFps.textContent = `${latFps >= 0 ? "+" : ""}${latFps.toFixed(1)}`;
  }

  private updateAltRateTape(snapshot: SimSnapshot): void {
    const aglFt = Math.max(0, snapshot.aglM * FT_PER_M);
    const hdotFps = snapshot.velVerticalMs * FT_PER_M;

    this.valAglFt.textContent = Math.round(aglFt).toLocaleString("en-US");
    this.valHdotFps.textContent = `${hdotFps >= 0 ? "+" : ""}${hdotFps.toFixed(1)}`;

    // Altitude scrolling tape (center y = 80)
    const altStep = aglFt <= 200 ? 10 : aglFt <= 2000 ? 100 : 500;
    const pxPerAltStep = 22;
    const baseAlt = Math.floor(aglFt / altStep) * altStep;
    this.tapeAltMarks.replaceChildren();

    for (let k = -3; k <= 4; k++) {
      const val = baseAlt + k * altStep;
      if (val < 0) continue;
      const y = 80 - ((val - aglFt) / altStep) * pxPerAltStep;
      if (y < 22 || y > 152) continue;

      this.tapeAltMarks.appendChild(
        createSvgEl("line", {
          x1: "54",
          y1: y.toFixed(1),
          x2: "69",
          y2: y.toFixed(1),
          class: "tape-tick"
        })
      );
      const txt = createSvgEl("text", {
        x: "50",
        y: (y + 3).toFixed(1),
        class: "tape-text"
      });
      txt.textContent = val >= 1000 ? `${(val / 1000).toFixed(1)}k` : String(val);
      this.tapeAltMarks.appendChild(txt);
    }

    // Altitude-Rate scrolling tape (center y = 80)
    const rateStep = Math.abs(hdotFps) <= 18 ? 2 : 10;
    const pxPerRateStep = 22;
    const baseRate = Math.floor(hdotFps / rateStep) * rateStep;
    this.tapeRateMarks.replaceChildren();

    for (let k = -3; k <= 4; k++) {
      const val = baseRate + k * rateStep;
      const y = 80 - ((val - hdotFps) / rateStep) * pxPerRateStep;
      if (y < 22 || y > 152) continue;

      this.tapeRateMarks.appendChild(
        createSvgEl("line", {
          x1: "132",
          y1: y.toFixed(1),
          x2: "147",
          y2: y.toFixed(1),
          class: "tape-tick"
        })
      );
      const txt = createSvgEl("text", {
        x: "129",
        y: (y + 3).toFixed(1),
        class: "tape-text"
      });
      txt.textContent = `${val > 0 ? "+" : ""}${val}`;
      this.tapeRateMarks.appendChild(txt);
    }
  }

  private updatePropellantAndLamps(snapshot: SimSnapshot): void {
    const dpsPct = Math.max(0, Math.min(100, snapshot.fuelPercent));
    const thrustPct = snapshot.engineCutoff ? 0 : Math.round(snapshot.throttle * 100);
    const hoverSec = Math.max(0, Math.round(snapshot.hoverSecondsRemaining));
    const rcsPct = Math.max(0, Math.min(100, (snapshot.rcsFuelKg / RCS_INITIAL_FUEL_KG) * 100));

    this.valThrustPct.textContent = `THR ${thrustPct}%`;
    this.valDpsPct.textContent = `${dpsPct.toFixed(1)}%`;
    this.barDps.style.width = `${dpsPct.toFixed(1)}%`;
    this.barDps.classList.toggle("is-low", snapshot.lowLevelWarning && !snapshot.bingoWarning);
    this.barDps.classList.toggle("is-bingo", snapshot.bingoWarning);

    this.valHoverSec.textContent = `${hoverSec} s`;
    this.lampLowLevel.classList.toggle("is-lit", snapshot.lowLevelWarning);
    this.lampBingo.classList.toggle("is-lit", snapshot.bingoWarning);

    this.valRcsPct.textContent = `${rcsPct.toFixed(0)}%`;
    this.barRcs.style.width = `${rcsPct.toFixed(1)}%`;

    this.lampLrAlt.classList.toggle("is-lit", !snapshot.lrLocked);
    this.lampLrVel.classList.toggle("is-lit", !snapshot.lrLocked);

    this.lampContactLight.classList.toggle("is-lit", snapshot.contactLight);
    this.btnEngineStop.classList.toggle("is-cutoff", snapshot.engineCutoff);

    const isManualMode = snapshot.mode === "P66" || snapshot.mode === "P67";
    this.lampPgnsMode.classList.toggle("is-manual", isManualMode);
    if (snapshot.mode === "P66") {
      this.lampPgnsMode.textContent = "ATT HOLD · P66 ROD";
    } else if (snapshot.mode === "P67") {
      this.lampPgnsMode.textContent = "P67 MANUAL THROTTLE";
    } else if (snapshot.mode === "P68") {
      this.lampPgnsMode.textContent = "P68 LANDED";
    } else if (snapshot.mode === "P00") {
      this.lampPgnsMode.textContent = "P00 STANDBY";
    } else {
      this.lampPgnsMode.textContent = `PGNS AUTO · ${snapshot.mode}`;
    }
  }
}
