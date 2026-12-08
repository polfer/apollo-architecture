import * as THREE from "three";
import { R_MOON, RAD_PER_DEG } from "../physics/constants.ts";
import type {
  LunarSceneAPI,
  SimSnapshot,
  TerrainBoulder,
  TerrainModel,
  TerrainPresetId
} from "../physics/types.ts";

/**
 * Commander's canted window optical constants (matched to P64 0°-46° LPD reticle).
 * Camera looks along LM +Z_body depressed downward by LPD_CAMERA_CANT_DEG.
 */
export const LPD_CAMERA_CANT_DEG = 24;
export const LPD_CAMERA_FOV_DEG = 60;

const WINDOW_CANT_RAD = LPD_CAMERA_CANT_DEG * RAD_PER_DEG;
const EYE_OFFSET_RIGHT_M = -0.42;
const EYE_OFFSET_UP_M = 3.0;
const EYE_OFFSET_FWD_M = 0.85;

// Apollo 11 Tranquility Base morning sun (~10.8 deg elevation from uprange-right)
const SUN_ELEV_DEG = 10.8;
const SUN_AZIM_DEG = 165;
const SUN_ELEV_RAD = SUN_ELEV_DEG * RAD_PER_DEG;
const SUN_AZIM_RAD = SUN_AZIM_DEG * RAD_PER_DEG;
const SUN_TAN_ELEV = Math.tan(SUN_ELEV_RAD);
const SUN_DIR = new THREE.Vector3(
  Math.cos(SUN_ELEV_RAD) * Math.cos(SUN_AZIM_RAD),
  Math.sin(SUN_ELEV_RAD),
  Math.cos(SUN_ELEV_RAD) * Math.sin(SUN_AZIM_RAD)
).normalize();

const DUST_PARTICLE_COUNT = 720;
const DUST_STREAK_COUNT = 40;

interface DustParticleState {
  angle: number;
  radiusM: number;
  heightOffsetM: number;
  speedScale: number;
  maxRadiusM: number;
}

interface DustStreakState {
  angle: number;
  radiusM: number;
  speedScale: number;
  maxRadiusM: number;
  baseScale: number;
}

/**
 * Projects physics LPD elevation (depression below +Z_body, deg) and azimuth (deg)
 * into normalized device coordinates matching the LunarScene PerspectiveCamera.
 */
export function projectLpdAnglesToNdc(
  lpdElevationDeg: number,
  lpdAzimuthDeg: number,
  aspect: number
): { xNdc: number; yNdc: number } {
  const elevRad = lpdElevationDeg * RAD_PER_DEG;
  const azimRad = lpdAzimuthDeg * RAD_PER_DEG;
  const tanHalfFov = Math.tan((LPD_CAMERA_FOV_DEG * 0.5) * RAD_PER_DEG);
  const yNdc = Math.tan(WINDOW_CANT_RAD - elevRad) / tanHalfFov;
  const denom = Math.cos(WINDOW_CANT_RAD) + Math.tan(elevRad) * Math.sin(WINDOW_CANT_RAD);
  const safeDenom = Math.abs(denom) < 0.05 ? (denom >= 0 ? 0.05 : -0.05) : denom;
  const xNdc = Math.tan(azimRad) / (Math.max(0.25, aspect) * tanHalfFov * safeDenom);
  return { xNdc, yNdc };
}

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash2D(ix: number, iz: number): number {
  let h = (Math.imul(ix, 374761393) + Math.imul(iz, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function createRegolithTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") {
    return null;
  }
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return null;
  }

  const rng = createSeededRng(196907201);
  const img = ctx.createImageData(size, size);
  const data = img.data;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const coarse =
        Math.sin((x / size) * Math.PI * 6) * Math.cos((y / size) * Math.PI * 6) * 8 +
        Math.sin(((x + y) / size) * Math.PI * 10) * 5;
      const grain = (rng() - 0.5) * 32;
      const val = Math.max(150, Math.min(255, Math.round(216 + coarse + grain)));
      data[idx] = val;
      data[idx + 1] = Math.max(145, val - 2);
      data[idx + 2] = Math.max(140, val - 6);
      data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  // Add subtle micro-craters and regolith pebbles with low-sun directional shading
  for (let i = 0; i < 420; i++) {
    const cx = rng() * size;
    const cy = rng() * size;
    const r = 1.2 + rng() * 5.8;

    // Shadowed bowl side and sunlit rim highlight
    ctx.fillStyle = `rgba(115, 112, 108, ${0.14 + rng() * 0.16})`;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = `rgba(248, 245, 238, ${0.14 + rng() * 0.14})`;
    ctx.lineWidth = Math.max(0.8, r * 0.25);
    ctx.beginPath();
    ctx.arc(cx + r * 0.2, cy, r * 0.95, -Math.PI * 0.55, Math.PI * 0.55);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(42, 42);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createSoftRadialTexture(
  innerRgba: string,
  midRgba: string,
  outerRgba: string,
  size = 128
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") {
    return null;
  }
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return null;
  }
  const half = size * 0.5;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, innerRgba);
  grad.addColorStop(0.45, midRgba);
  grad.addColorStop(1.0, outerRgba);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createDustVeilTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") {
    return null;
  }
  const w = 256;
  const h = 256;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return null;
  }

  // Sunlit dusty haze stronger toward the ground (bottom of window)
  const vGrad = ctx.createLinearGradient(0, 0, 0, h);
  vGrad.addColorStop(0.0, "rgba(182, 176, 165, 0.72)");
  vGrad.addColorStop(0.45, "rgba(198, 192, 180, 0.92)");
  vGrad.addColorStop(1.0, "rgba(216, 210, 196, 1.0)");
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, w, h);

  // Radial streaks subtle modulation
  const rng = createSeededRng(771969);
  for (let i = 0; i < 90; i++) {
    const x0 = w * (0.1 + rng() * 0.8);
    const y0 = h * (0.35 + rng() * 0.65);
    const angle = (rng() - 0.5) * Math.PI * 0.9;
    const len = 30 + rng() * 90;
    ctx.strokeStyle = `rgba(235, 229, 218, ${0.06 + rng() * 0.08})`;
    ctx.lineWidth = 2 + rng() * 6;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x0 + Math.cos(angle) * len, y0 + Math.sin(angle) * len * 0.35);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function getPresetBaseTint(presetId: TerrainPresetId): {
  baseR: number;
  baseG: number;
  baseB: number;
} {
  switch (presetId) {
    case "tranquility-base":
      return { baseR: 0.45, baseG: 0.44, baseB: 0.42 };
    case "flat-mare":
      return { baseR: 0.44, baseG: 0.43, baseB: 0.42 };
    case "hadley-rille":
      return { baseR: 0.48, baseG: 0.47, baseB: 0.44 };
    case "fra-mauro":
      return { baseR: 0.52, baseG: 0.50, baseB: 0.46 };
  }
}

function createAngularBoulderGeometry(): THREE.BufferGeometry {
  const base = new THREE.DodecahedronGeometry(1.0, 1);
  const pos = base.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    // Deterministic perturbation based on quantized direction so shared vertices stay watertight
    const qx = Math.round(v.x * 100);
    const qy = Math.round(v.y * 100);
    const qz = Math.round(v.z * 100);
    const n = hash2D(qx + qy * 37, qz * 73 + qy * 19);
    const scale = 0.78 + n * 0.42;
    v.multiplyScalar(scale);
    // Flatten underside slightly
    if (v.y < -0.35) {
      v.y = -0.35 + (v.y + 0.35) * 0.4;
    }
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  base.computeVertexNormals();
  return base;
}

export class LunarScene implements LunarSceneAPI {
  private container: HTMLElement | null = null;
  private renderer: THREE.WebGLRenderer | null = null;
  private fallbackEl: HTMLElement | null = null;
  private webglActive = false;

  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(LPD_CAMERA_FOV_DEG, 1.5, 0.3, 190_000);
  private readonly lmBodyGroup = new THREE.Group();
  private readonly cockpitFrameGroup = new THREE.Group();
  private readonly terrainGroup = new THREE.Group();

  private sunLight: THREE.DirectionalLight | null = null;
  private ambientBounceLight: THREE.HemisphereLight | null = null;
  private cockpitFillLight: THREE.PointLight | null = null;
  private starPoints: THREE.Points | null = null;
  private starMaterial: THREE.PointsMaterial | null = null;

  private regolithTexture: THREE.CanvasTexture | null = null;
  private dustSpriteTexture: THREE.CanvasTexture | null = null;
  private dustVeilTexture: THREE.CanvasTexture | null = null;
  private plumeGlowTexture: THREE.CanvasTexture | null = null;

  private terrainGeometries: THREE.BufferGeometry[] = [];
  private terrainMaterials: THREE.Material[] = [];
  private boulderMesh: THREE.InstancedMesh | null = null;
  private boulderGeometry: THREE.BufferGeometry | null = null;
  private boulderMaterial: THREE.Material | null = null;

  private lmShadowProxy: THREE.Mesh | null = null;
  private plumeGlowDisc: THREE.Mesh | null = null;
  private plumeGlowMaterial: THREE.MeshBasicMaterial | null = null;

  private dustPoints: THREE.Points | null = null;
  private dustPointsMaterial: THREE.PointsMaterial | null = null;
  private dustParticleStates: DustParticleState[] = [];
  private dustStreaksGroup = new THREE.Group();
  private dustStreakMeshes: THREE.Mesh[] = [];
  private dustStreakMaterial: THREE.MeshBasicMaterial | null = null;
  private dustStreakStates: DustStreakState[] = [];

  private dustVeilMesh: THREE.Mesh | null = null;
  private dustVeilMaterial: THREE.MeshBasicMaterial | null = null;
  private dustFog = new THREE.FogExp2(0xb8b2a6, 0);

  private frameGeometries: THREE.BufferGeometry[] = [];
  private frameMaterials: THREE.Material[] = [];

  private terrain: TerrainModel | null = null;
  private lastSnapshot: SimSnapshot | null = null;
  private lastMissionTimeS = 0;
  private resizeObserver: ResizeObserver | null = null;
  private windowResizeHandler: (() => void) | null = null;
  private currentAspect = 1.5;

  private readonly tmpF0 = new THREE.Vector3();
  private readonly tmpU0 = new THREE.Vector3(0, 1, 0);
  private readonly tmpR0 = new THREE.Vector3();
  private readonly tmpFBody = new THREE.Vector3();
  private readonly tmpU1 = new THREE.Vector3();
  private readonly tmpUBody = new THREE.Vector3();
  private readonly tmpRBody = new THREE.Vector3();
  private readonly tmpZCam = new THREE.Vector3();
  private readonly tmpRotMat = new THREE.Matrix4();

  init(container: HTMLElement, terrain: TerrainModel): void {
    this.dispose();

    this.container = container;
    this.terrain = terrain;

    this.scene.background = new THREE.Color(0x000000);
    this.scene.fog = null;

    const width = Math.max(320, container.clientWidth || 960);
    const height = Math.max(200, container.clientHeight || 640);
    this.currentAspect = width / height;
    this.camera.aspect = this.currentAspect;
    this.camera.updateProjectionMatrix();

    try {
      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: "high-performance"
      });
      const gl = renderer.getContext();
      if (!gl) {
        renderer.dispose();
        throw new Error("WebGL context unavailable");
      }
      renderer.setPixelRatio(Math.min(2, typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1));
      renderer.setSize(width, height, false);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;

      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.display = "block";
      container.appendChild(renderer.domElement);

      this.renderer = renderer;
      this.webglActive = true;
    } catch {
      this.renderer = null;
      this.webglActive = false;
      if (typeof document !== "undefined") {
        const fallback = document.createElement("div");
        fallback.style.width = "100%";
        fallback.style.height = "100%";
        fallback.style.background = "#050608";
        fallback.dataset.webglFallback = "true";
        container.appendChild(fallback);
        this.fallbackEl = fallback;
      }
    }

    this.regolithTexture = createRegolithTexture();
    this.dustSpriteTexture = createSoftRadialTexture(
      "rgba(225, 220, 210, 0.9)",
      "rgba(195, 190, 180, 0.45)",
      "rgba(180, 175, 165, 0.0)"
    );
    this.dustVeilTexture = createDustVeilTexture();
    this.plumeGlowTexture = createSoftRadialTexture(
      "rgba(255, 210, 155, 0.55)",
      "rgba(235, 185, 130, 0.18)",
      "rgba(200, 160, 120, 0.0)"
    );

    this.setupLighting();
    this.setupStarfield();
    this.setupLmAndCockpit();
    this.setupDustAndPlume();

    this.scene.add(this.terrainGroup);
    this.setTerrain(terrain);
    this.observeResize(container);

    if (this.lastSnapshot) {
      this.update(this.lastSnapshot);
    } else {
      this.applyPose(0, 91.4, 0, 0, 0, 0);
      this.renderFrame();
    }
  }

  setTerrain(terrain: TerrainModel): void {
    this.terrain = terrain;
    this.disposeTerrainResources();
    this.buildTerrainMeshes(terrain);
    this.buildBoulderInstances(terrain);

    if (this.lastSnapshot) {
      this.update(this.lastSnapshot);
    } else {
      this.renderFrame();
    }
  }

  update(snapshot: SimSnapshot): void {
    this.lastSnapshot = snapshot;
    if (!this.terrain) {
      return;
    }

    const dt = Math.max(0.004, Math.min(0.1, snapshot.missionTimeS - this.lastMissionTimeS || 0.016));
    this.lastMissionTimeS = snapshot.missionTimeS;

    this.applyPose(
      snapshot.downrangeM,
      snapshot.altitudeM,
      snapshot.crossrangeM,
      snapshot.pitchRad,
      snapshot.rollRad,
      snapshot.yawRad
    );

    const groundH = this.terrain.getHeightM(snapshot.downrangeM, snapshot.crossrangeM);

    // Track directional sun shadow frustum around the LM below 1200 m AGL
    if (this.sunLight) {
      const shadowsOn = snapshot.aglM < 1200;
      this.sunLight.castShadow = shadowsOn;
      this.sunLight.target.position.set(snapshot.downrangeM, groundH, snapshot.crossrangeM);
      this.sunLight.position
        .copy(this.sunLight.target.position)
        .addScaledVector(SUN_DIR, 480);
      this.sunLight.target.updateMatrixWorld();
    }

    // LM shadow proxy near surface
    if (this.lmShadowProxy) {
      this.lmShadowProxy.visible = snapshot.aglM < 90;
      this.lmShadowProxy.position.set(snapshot.downrangeM, snapshot.altitudeM + 2.4, snapshot.crossrangeM);
      this.lmShadowProxy.rotation.set(0, -snapshot.yawRad, 0);
    }

    // Keep starfield centered around camera so parallax is infinite, and dim slightly at low sun glare
    if (this.starPoints && this.starMaterial) {
      this.starPoints.position.set(snapshot.downrangeM, snapshot.altitudeM, snapshot.crossrangeM);
      const glareDim = snapshot.dustDensity > 0.05 ? Math.max(0.05, 1 - snapshot.dustDensity) : 1;
      const pitchDim = snapshot.pitchRad < 0.25 ? 0.58 : 0.72;
      this.starMaterial.opacity = glareDim * pitchDim;
    }

    // DPS plume impingement glow near surface
    if (this.plumeGlowDisc && this.plumeGlowMaterial) {
      const activePlume = !snapshot.engineCutoff && snapshot.throttle > 0.08 && snapshot.aglM < 32;
      this.plumeGlowDisc.visible = activePlume;
      if (activePlume) {
        const altFade = Math.max(0, 1 - snapshot.aglM / 32);
        const radius = 5.5 + (1 - altFade) * 9.0;
        this.plumeGlowDisc.position.set(snapshot.downrangeM, groundH + 0.14, snapshot.crossrangeM);
        this.plumeGlowDisc.scale.set(radius, radius, 1);
        this.plumeGlowMaterial.opacity = Math.min(0.65, snapshot.throttle * 0.7 * altFade);
      }
    }

    this.updateDustEffects(snapshot, groundH, dt);
    this.renderFrame();
  }

  isWebGLActive(): boolean {
    return this.webglActive;
  }

  resize(width: number, height: number): void {
    const w = Math.max(1, Math.floor(width));
    const h = Math.max(1, Math.floor(height));
    this.currentAspect = w / h;
    this.camera.aspect = this.currentAspect;
    this.camera.updateProjectionMatrix();
    if (this.renderer) {
      this.renderer.setSize(w, h, false);
    }
    this.updateWindowFrameAspect();
    this.renderFrame();
  }

  dispose(): void {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    if (this.windowResizeHandler && typeof window !== "undefined") {
      window.removeEventListener("resize", this.windowResizeHandler);
      this.windowResizeHandler = null;
    }

    this.disposeTerrainResources();

    for (const g of this.frameGeometries) {
      g.dispose();
    }
    this.frameGeometries = [];
    for (const m of this.frameMaterials) {
      m.dispose();
    }
    this.frameMaterials = [];

    if (this.starPoints) {
      this.starPoints.geometry.dispose();
      this.scene.remove(this.starPoints);
      this.starPoints = null;
    }
    if (this.starMaterial) {
      this.starMaterial.dispose();
      this.starMaterial = null;
    }

    if (this.lmShadowProxy) {
      this.lmShadowProxy.geometry.dispose();
      (this.lmShadowProxy.material as THREE.Material).dispose();
      this.scene.remove(this.lmShadowProxy);
      this.lmShadowProxy = null;
    }

    if (this.plumeGlowDisc) {
      this.plumeGlowDisc.geometry.dispose();
      this.scene.remove(this.plumeGlowDisc);
      this.plumeGlowDisc = null;
    }
    if (this.plumeGlowMaterial) {
      this.plumeGlowMaterial.dispose();
      this.plumeGlowMaterial = null;
    }

    if (this.dustPoints) {
      this.dustPoints.geometry.dispose();
      this.scene.remove(this.dustPoints);
      this.dustPoints = null;
    }
    if (this.dustPointsMaterial) {
      this.dustPointsMaterial.dispose();
      this.dustPointsMaterial = null;
    }

    for (const streak of this.dustStreakMeshes) {
      streak.geometry.dispose();
    }
    this.dustStreakMeshes = [];
    this.dustStreaksGroup.clear();
    this.scene.remove(this.dustStreaksGroup);
    if (this.dustStreakMaterial) {
      this.dustStreakMaterial.dispose();
      this.dustStreakMaterial = null;
    }

    if (this.dustVeilMesh) {
      this.dustVeilMesh.geometry.dispose();
      this.camera.remove(this.dustVeilMesh);
      this.dustVeilMesh = null;
    }
    if (this.dustVeilMaterial) {
      this.dustVeilMaterial.dispose();
      this.dustVeilMaterial = null;
    }

    if (this.regolithTexture) {
      this.regolithTexture.dispose();
      this.regolithTexture = null;
    }
    if (this.dustSpriteTexture) {
      this.dustSpriteTexture.dispose();
      this.dustSpriteTexture = null;
    }
    if (this.dustVeilTexture) {
      this.dustVeilTexture.dispose();
      this.dustVeilTexture = null;
    }
    if (this.plumeGlowTexture) {
      this.plumeGlowTexture.dispose();
      this.plumeGlowTexture = null;
    }

    if (this.sunLight) {
      this.scene.remove(this.sunLight.target);
      this.scene.remove(this.sunLight);
      this.sunLight.dispose();
      this.sunLight = null;
    }
    if (this.ambientBounceLight) {
      this.scene.remove(this.ambientBounceLight);
      this.ambientBounceLight.dispose();
      this.ambientBounceLight = null;
    }
    if (this.cockpitFillLight) {
      this.lmBodyGroup.remove(this.cockpitFillLight);
      this.cockpitFillLight.dispose();
      this.cockpitFillLight = null;
    }

    this.cockpitFrameGroup.clear();
    this.lmBodyGroup.clear();
    this.scene.remove(this.lmBodyGroup);
    this.scene.remove(this.terrainGroup);

    if (this.renderer) {
      const dom = this.renderer.domElement;
      if (dom.parentElement) {
        dom.parentElement.removeChild(dom);
      }
      this.renderer.dispose();
      this.renderer = null;
    }
    if (this.fallbackEl) {
      if (this.fallbackEl.parentElement) {
        this.fallbackEl.parentElement.removeChild(this.fallbackEl);
      }
      this.fallbackEl = null;
    }

    this.webglActive = false;
    this.container = null;
  }

  private renderFrame(): void {
    if (this.renderer && this.webglActive) {
      this.renderer.render(this.scene, this.camera);
    }
  }

  private observeResize(container: HTMLElement): void {
    if (typeof ResizeObserver !== "undefined") {
      this.resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const { width, height } = entry.contentRect;
          if (width > 0 && height > 0) {
            this.resize(width, height);
          }
        }
      });
      this.resizeObserver.observe(container);
    } else if (typeof window !== "undefined") {
      this.windowResizeHandler = () => {
        if (this.container) {
          this.resize(this.container.clientWidth || 960, this.container.clientHeight || 640);
        }
      };
      window.addEventListener("resize", this.windowResizeHandler);
    }
  }

  private setupLighting(): void {
    const sun = new THREE.DirectionalLight(0xfffaf0, 3.05);
    sun.position.copy(SUN_DIR).multiplyScalar(500);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.left = -160;
    sun.shadow.camera.right = 160;
    sun.shadow.camera.top = 160;
    sun.shadow.camera.bottom = -160;
    sun.shadow.camera.near = 40;
    sun.shadow.camera.far = 920;
    sun.shadow.bias = -0.0008;
    this.scene.add(sun);
    this.scene.add(sun.target);
    this.sunLight = sun;

    // Subtle earthshine & lunar surface bounce fill so deep crater bowls remain faintly legible
    const hemi = new THREE.HemisphereLight(0x161a24, 0x35332f, 0.24);
    this.scene.add(hemi);
    this.ambientBounceLight = hemi;
  }

  private setupStarfield(): void {
    const count = 950;
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const rng = createSeededRng(19690716);
    const radius = 155_000;

    for (let i = 0; i < count; i++) {
      // Uniform distribution on sphere
      const u = rng() * 2 - 1;
      const phi = rng() * Math.PI * 2;
      const sinTheta = Math.sqrt(Math.max(0, 1 - u * u));
      positions[i * 3] = radius * sinTheta * Math.cos(phi);
      positions[i * 3 + 1] = radius * u;
      positions[i * 3 + 2] = radius * sinTheta * Math.sin(phi);

      const brightness = 0.35 + Math.pow(rng(), 2.2) * 0.65;
      const tint = rng();
      colors[i * 3] = brightness * (tint > 0.8 ? 1.0 : 0.92);
      colors[i * 3 + 1] = brightness * 0.94;
      colors[i * 3 + 2] = brightness * (tint < 0.25 ? 1.0 : 0.9);
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 2.1,
      sizeAttenuation: false,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      fog: false
    });

    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    this.scene.add(pts);
    this.starPoints = pts;
    this.starMaterial = mat;
  }

  private setupLmAndCockpit(): void {
    this.lmBodyGroup.matrixAutoUpdate = false;
    this.scene.add(this.lmBodyGroup);

    // Position Commander's eye at left cockpit station looking out canted window
    this.camera.position.set(EYE_OFFSET_RIGHT_M, EYE_OFFSET_UP_M, -EYE_OFFSET_FWD_M);
    this.camera.rotation.order = "XYZ";
    this.camera.rotation.set(-WINDOW_CANT_RAD, 0, 0);
    this.lmBodyGroup.add(this.camera);

    // Subtle interior instrument/cabin ambient glow on window sill
    const fill = new THREE.PointLight(0x6e8599, 0.35, 6);
    fill.position.set(EYE_OFFSET_RIGHT_M + 0.15, EYE_OFFSET_UP_M - 0.15, -EYE_OFFSET_FWD_M + 0.25);
    this.lmBodyGroup.add(fill);
    this.cockpitFillLight = fill;

    // Attach canted triangular cockpit window frame directly to camera space
    // so it frames the outer edges without obstructing the 0°-46° LPD reticle zone.
    this.camera.add(this.cockpitFrameGroup);
    this.buildCockpitWindowFrame();
    this.buildExteriorLmSilhouette();

    // Subtle LM descent-stage shadow caster for final <90 m touchdown cue
    const proxyGeo = new THREE.CylinderGeometry(1.9, 2.2, 3.2, 8);
    const proxyMat = new THREE.MeshBasicMaterial({ color: 0x111111 });
    proxyMat.colorWrite = false;
    proxyMat.depthWrite = false;
    const proxy = new THREE.Mesh(proxyGeo, proxyMat);
    proxy.castShadow = true;
    proxy.receiveShadow = false;
    proxy.visible = false;
    this.scene.add(proxy);
    this.lmShadowProxy = proxy;
  }

  private buildCockpitWindowFrame(): void {
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x17191c,
      roughness: 0.78,
      metalness: 0.35,
      emissive: 0x050608,
      fog: false
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0x2a2d33,
      roughness: 0.6,
      metalness: 0.5,
      emissive: 0x080a0d,
      fog: false
    });
    this.frameMaterials.push(frameMat, trimMat);

    // Placed at z = -0.68 in camera space (well clear of near=0.3 and central LPD zone)
    const zPos = -0.68;

    const addBar = (
      width: number,
      height: number,
      depth: number,
      x: number,
      y: number,
      z: number,
      rotZ: number,
      mat: THREE.Material
    ): THREE.Mesh => {
      const geo = new THREE.BoxGeometry(width, height, depth);
      this.frameGeometries.push(geo);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      mesh.rotation.z = rotZ;
      mesh.renderOrder = 20;
      this.cockpitFrameGroup.add(mesh);
      return mesh;
    };

    // Top structural header (above 0 deg LPD mark)
    addBar(1.65, 0.14, 0.06, 0.0, 0.415, zPos, 0, frameMat);
    addBar(1.55, 0.012, 0.07, 0.0, 0.346, zPos + 0.01, 0, trimMat);

    // Bottom window sill & instrument glare shield edge (below 46 deg LPD mark)
    addBar(1.65, 0.16, 0.08, 0.0, -0.41, zPos, 0, frameMat);
    addBar(1.55, 0.014, 0.09, 0.0, -0.332, zPos + 0.01, 0, trimMat);

    // Right center window post (keeps right edge past +22 deg LPD clear)
    addBar(0.22, 0.92, 0.06, 0.58, 0.0, zPos, -0.05, frameMat);
    addBar(0.014, 0.72, 0.07, 0.475, 0.0, zPos + 0.01, -0.05, trimMat);

    // Left canted diagonal strut forming the Commander's triangular window geometry
    addBar(0.26, 1.05, 0.06, -0.52, -0.01, zPos, 0.24, frameMat);
    addBar(0.014, 0.85, 0.07, -0.395, -0.01, zPos + 0.01, 0.24, trimMat);

    // Upper-left triangular corner gusset
    addBar(0.24, 0.28, 0.05, -0.46, 0.33, zPos - 0.01, 0.65, frameMat);

    this.updateWindowFrameAspect();
  }

  private updateWindowFrameAspect(): void {
    // Scale horizontal spread of side struts slightly with aspect so wide screens stay framed
    // without pinching narrow viewports into the +/-22 deg LPD zone.
    const scaleX = Math.max(0.88, Math.min(1.38, this.currentAspect / 1.45));
    this.cockpitFrameGroup.scale.set(scaleX, 1, 1);
  }

  private buildExteriorLmSilhouette(): void {
    // Subtle forward-left RCS thruster quad housing & nozzle cones visible in lower-left exterior
    const foilMat = new THREE.MeshStandardMaterial({
      color: 0x24262b,
      roughness: 0.55,
      metalness: 0.65
    });
    const nozzleMat = new THREE.MeshStandardMaterial({
      color: 0x16181c,
      roughness: 0.7,
      metalness: 0.5
    });
    this.frameMaterials.push(foilMat, nozzleMat);

    const podGroup = new THREE.Group();
    podGroup.position.set(-1.58, 1.88, -2.35);

    const podGeo = new THREE.BoxGeometry(0.34, 0.34, 0.42);
    this.frameGeometries.push(podGeo);
    const pod = new THREE.Mesh(podGeo, foilMat);
    podGroup.add(pod);

    const coneGeo = new THREE.ConeGeometry(0.09, 0.24, 10, 1, true);
    this.frameGeometries.push(coneGeo);

    const fwdNozzle = new THREE.Mesh(coneGeo, nozzleMat);
    fwdNozzle.rotation.x = -Math.PI * 0.5;
    fwdNozzle.position.set(0, 0, -0.28);
    podGroup.add(fwdNozzle);

    const downNozzle = new THREE.Mesh(coneGeo, nozzleMat);
    downNozzle.rotation.x = Math.PI;
    downNozzle.position.set(0, -0.26, 0);
    podGroup.add(downNozzle);

    const sideNozzle = new THREE.Mesh(coneGeo, nozzleMat);
    sideNozzle.rotation.z = Math.PI * 0.5;
    sideNozzle.position.set(-0.26, 0, 0);
    podGroup.add(sideNozzle);

    this.lmBodyGroup.add(podGroup);

    // Subtle forward-left landing gear outrigger strut tip far below
    const legGeo = new THREE.CylinderGeometry(0.04, 0.05, 1.4, 8);
    this.frameGeometries.push(legGeo);
    const leg = new THREE.Mesh(legGeo, foilMat);
    leg.position.set(-1.55, 0.95, -2.15);
    leg.rotation.z = 0.28;
    leg.rotation.x = 0.22;
    this.lmBodyGroup.add(leg);
  }

  private setupDustAndPlume(): void {
    // Ground DPS impingement glow disc
    const glowGeo = new THREE.PlaneGeometry(1, 1);
    glowGeo.rotateX(-Math.PI * 0.5);
    const glowMat = new THREE.MeshBasicMaterial({
      map: this.plumeGlowTexture,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const glow = new THREE.Mesh(glowGeo, glowMat);
    glow.visible = false;
    this.scene.add(glow);
    this.plumeGlowDisc = glow;
    this.plumeGlowMaterial = glowMat;

    // Radial dust puff particles sweeping outward under LM
    const rng = createSeededRng(20071969);
    const positions = new Float32Array(DUST_PARTICLE_COUNT * 3);
    this.dustParticleStates = [];

    for (let i = 0; i < DUST_PARTICLE_COUNT; i++) {
      const state: DustParticleState = {
        angle: rng() * Math.PI * 2,
        radiusM: 1.5 + rng() * 60,
        heightOffsetM: 0.15 + rng() * 3.8,
        speedScale: 0.65 + rng() * 0.85,
        maxRadiusM: 48 + rng() * 44
      };
      this.dustParticleStates.push(state);
      positions[i * 3] = Math.cos(state.angle) * state.radiusM;
      positions[i * 3 + 1] = state.heightOffsetM;
      positions[i * 3 + 2] = Math.sin(state.angle) * state.radiusM;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const pMat = new THREE.PointsMaterial({
      color: 0xc9c3b6,
      map: this.dustSpriteTexture,
      size: 3.4,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      fog: false
    });
    const pMesh = new THREE.Points(pGeo, pMat);
    pMesh.frustumCulled = false;
    pMesh.visible = false;
    this.scene.add(pMesh);
    this.dustPoints = pMesh;
    this.dustPointsMaterial = pMat;

    // Radial streaking sheet quads near ground for unmistakable directional optical flow
    const streakMat = new THREE.MeshBasicMaterial({
      color: 0xcfc9bc,
      map: this.dustSpriteTexture,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false
    });
    this.dustStreakMaterial = streakMat;
    this.dustStreakStates = [];
    this.dustStreakMeshes = [];

    for (let i = 0; i < DUST_STREAK_COUNT; i++) {
      const state: DustStreakState = {
        angle: (i / DUST_STREAK_COUNT) * Math.PI * 2 + (rng() - 0.5) * 0.15,
        radiusM: 3 + rng() * 45,
        speedScale: 0.8 + rng() * 0.65,
        maxRadiusM: 52 + rng() * 26,
        baseScale: 0.7 + rng() * 0.8
      };
      this.dustStreakStates.push(state);

      const sGeo = new THREE.PlaneGeometry(1, 1);
      sGeo.rotateX(-Math.PI * 0.5);
      const mesh = new THREE.Mesh(sGeo, streakMat);
      mesh.rotation.y = -state.angle;
      this.dustStreaksGroup.add(mesh);
      this.dustStreakMeshes.push(mesh);
    }
    this.dustStreaksGroup.visible = false;
    this.scene.add(this.dustStreaksGroup);

    // Camera-space whiteout veil behind cockpit frame (reaches ~92% obscuration <25 ft)
    const veilGeo = new THREE.PlaneGeometry(4.2, 2.8);
    const veilMat = new THREE.MeshBasicMaterial({
      color: 0xc7c1b5,
      map: this.dustVeilTexture,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      depthTest: false,
      fog: false
    });
    const veil = new THREE.Mesh(veilGeo, veilMat);
    veil.position.set(0, 0, -1.35);
    veil.renderOrder = 10;
    veil.visible = false;
    this.camera.add(veil);
    this.dustVeilMesh = veil;
    this.dustVeilMaterial = veilMat;
  }

  private updateDustEffects(snapshot: SimSnapshot, groundH: number, dt: number): void {
    const density = snapshot.dustDensity;
    if (density <= 0.002) {
      this.scene.fog = null;
      if (this.dustPoints) this.dustPoints.visible = false;
      this.dustStreaksGroup.visible = false;
      if (this.dustVeilMesh) this.dustVeilMesh.visible = false;
      return;
    }

    // Exponential atmospheric whiteout fog
    this.dustFog.density = 0.003 + 0.072 * Math.pow(density, 1.5);
    this.scene.fog = this.dustFog;

    const radialSpeedBase = 16 + 34 * Math.min(1, snapshot.throttle);
    const heightScale = Math.max(0.35, Math.min(1.4, snapshot.aglM / 12));

    if (this.dustPoints && this.dustPointsMaterial) {
      this.dustPoints.visible = true;
      this.dustPointsMaterial.opacity = Math.min(0.85, density * 0.92);
      this.dustPointsMaterial.size = 2.6 + density * 3.4;

      const posAttr = this.dustPoints.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < this.dustParticleStates.length; i++) {
        const st = this.dustParticleStates[i];
        st.radiusM += radialSpeedBase * st.speedScale * dt;
        if (st.radiusM > st.maxRadiusM) {
          st.radiusM = 1.5 + (st.radiusM - st.maxRadiusM) * 0.25;
        }
        const px = snapshot.downrangeM + Math.cos(st.angle) * st.radiusM;
        const pz = snapshot.crossrangeM + Math.sin(st.angle) * st.radiusM;
        const flareLift = 0.25 + (st.radiusM / st.maxRadiusM) * (2.6 * heightScale);
        const py = groundH + st.heightOffsetM * flareLift;
        posAttr.setXYZ(i, px, py, pz);
      }
      posAttr.needsUpdate = true;
    }

    if (this.dustStreakMaterial) {
      this.dustStreaksGroup.visible = true;
      this.dustStreakMaterial.opacity = Math.min(0.62, density * 0.68);
      for (let i = 0; i < this.dustStreakStates.length; i++) {
        const st = this.dustStreakStates[i];
        const mesh = this.dustStreakMeshes[i];
        st.radiusM += radialSpeedBase * 1.15 * st.speedScale * dt;
        if (st.radiusM > st.maxRadiusM) {
          st.radiusM = 2.0 + (st.radiusM - st.maxRadiusM) * 0.2;
        }
        const sx = snapshot.downrangeM + Math.cos(st.angle) * st.radiusM;
        const sz = snapshot.crossrangeM + Math.sin(st.angle) * st.radiusM;
        const sy = groundH + 0.35 + (st.radiusM / st.maxRadiusM) * 1.9;
        mesh.position.set(sx, sy, sz);
        const streakLen = (6.5 + 10.5 * density) * st.baseScale;
        const streakWidth = (1.8 + 2.4 * density) * st.baseScale;
        mesh.scale.set(streakLen, 1, streakWidth);
      }
    }

    if (this.dustVeilMesh && this.dustVeilMaterial) {
      this.dustVeilMesh.visible = true;
      // Smoothly reaches ~0.88 veil opacity at 0.92 dustDensity (~92% visual obscuration with fog)
      this.dustVeilMaterial.opacity = Math.min(0.90, Math.pow(density / 0.92, 1.35) * 0.86);
    }
  }

  private applyPose(
    downrangeM: number,
    altitudeM: number,
    crossrangeM: number,
    pitchRad: number,
    rollRad: number,
    yawRad: number
  ): void {
    // Exact basis matching guidance.ts computeLpdAngles / computeThrustUnitVector:
    // World X = downrangeM (+forward), Y = altitudeM (+up), Z = crossrangeM (+right)
    const cosY = Math.cos(yawRad);
    const sinY = Math.sin(yawRad);
    const cosP = Math.cos(pitchRad);
    const sinP = Math.sin(pitchRad);
    const cosR = Math.cos(rollRad);
    const sinR = Math.sin(rollRad);

    this.tmpF0.set(cosY, 0, sinY);
    this.tmpR0.set(-sinY, 0, cosY);

    this.tmpFBody.copy(this.tmpF0).multiplyScalar(cosP).addScaledVector(this.tmpU0, sinP);
    this.tmpU1.copy(this.tmpF0).multiplyScalar(-sinP).addScaledVector(this.tmpU0, cosP);

    this.tmpUBody.copy(this.tmpU1).multiplyScalar(cosR).addScaledVector(this.tmpR0, sinR);
    this.tmpRBody.copy(this.tmpR0).multiplyScalar(cosR).addScaledVector(this.tmpU1, -sinR);

    this.tmpZCam.copy(this.tmpFBody).negate();

    this.tmpRotMat.makeBasis(this.tmpRBody, this.tmpUBody, this.tmpZCam);
    this.tmpRotMat.setPosition(downrangeM, altitudeM, crossrangeM);

    this.lmBodyGroup.matrix.copy(this.tmpRotMat);
    this.lmBodyGroup.matrixWorldNeedsUpdate = true;
  }

  private buildTerrainMeshes(terrain: TerrainModel): void {
    const tint = getPresetBaseTint(terrain.presetId);
    const craters = terrain.getCraters();

    // Helper for subtle crater rim brightness & floor contrast
    const evaluateCraterShadeTint = (x: number, z: number): number => {
      let delta = 0;
      for (let i = 0; i < craters.length; i++) {
        const c = craters[i];
        const d = Math.hypot(x - c.xDr, z - c.zCr);
        if (d > c.radiusM * 1.45) continue;
        const rn = d / c.radiusM;
        if (rn < 0.72) {
          delta -= 0.08 * (1 - rn / 0.72);
        } else if (rn <= 1.2) {
          // Brighter freshly excavated crater rim ejecta
          delta += 0.14 * (1 - Math.abs(rn - 1.0) / 0.28);
        }
      }
      return delta;
    };

    // Tier 1: High-detail landing zone [-640, +520] x [-400, +400], 4 m grid spacing
    const t1MinDr = -640;
    const t1MaxDr = 520;
    const t1MinCr = -400;
    const t1MaxCr = 400;
    const t1Step = 4;
    const t1Cols = Math.round((t1MaxDr - t1MinDr) / t1Step) + 1; // 291
    const t1Rows = Math.round((t1MaxCr - t1MinCr) / t1Step) + 1; // 201
    const t1Count = t1Cols * t1Rows;
    const t1Heights = new Float32Array(t1Count);

    for (let r = 0; r < t1Rows; r++) {
      const z = t1MinCr + r * t1Step;
      for (let c = 0; c < t1Cols; c++) {
        const x = t1MinDr + c * t1Step;
        t1Heights[r * t1Cols + c] = terrain.getHeightM(x, z);
      }
    }

    const t1Pos = new Float32Array(t1Count * 3);
    const t1Norm = new Float32Array(t1Count * 3);
    const t1Uv = new Float32Array(t1Count * 2);
    const t1Col = new Float32Array(t1Count * 3);
    const normalVec = new THREE.Vector3();

    const sunHorizLen = Math.hypot(SUN_DIR.x, SUN_DIR.z);
    const sunHx = SUN_DIR.x / sunHorizLen;
    const sunHz = SUN_DIR.z / sunHorizLen;
    const shadowStepDists = [8, 20, 42, 78, 130];

    const sampleT1Height = (x: number, z: number): number => {
      if (x < t1MinDr || x > t1MaxDr || z < t1MinCr || z > t1MaxCr) {
        return terrain.getHeightM(x, z);
      }
      const fc = (x - t1MinDr) / t1Step;
      const fr = (z - t1MinCr) / t1Step;
      const c0 = Math.min(t1Cols - 1, Math.max(0, Math.round(fc)));
      const r0 = Math.min(t1Rows - 1, Math.max(0, Math.round(fr)));
      return t1Heights[r0 * t1Cols + c0];
    };

    for (let r = 0; r < t1Rows; r++) {
      const z = t1MinCr + r * t1Step;
      const rPrev = Math.max(0, r - 1);
      const rNext = Math.min(t1Rows - 1, r + 1);
      const dzSpan = (rNext - rPrev) * t1Step;

      for (let c = 0; c < t1Cols; c++) {
        const x = t1MinDr + c * t1Step;
        const idx = r * t1Cols + c;
        const h = t1Heights[idx];

        t1Pos[idx * 3] = x;
        t1Pos[idx * 3 + 1] = h;
        t1Pos[idx * 3 + 2] = z;

        const cPrev = Math.max(0, c - 1);
        const cNext = Math.min(t1Cols - 1, c + 1);
        const dxSpan = (cNext - cPrev) * t1Step;
        const dhDx = (t1Heights[r * t1Cols + cNext] - t1Heights[r * t1Cols + cPrev]) / dxSpan;
        const dhDz = (t1Heights[rNext * t1Cols + c] - t1Heights[rPrev * t1Cols + c]) / dzSpan;

        normalVec.set(-dhDx, 1, -dhDz).normalize();
        t1Norm[idx * 3] = normalVec.x;
        t1Norm[idx * 3 + 1] = normalVec.y;
        t1Norm[idx * 3 + 2] = normalVec.z;

        t1Uv[idx * 2] = (x - t1MinDr) / 140;
        t1Uv[idx * 2 + 1] = (z - t1MinCr) / 140;

        // 5-step lunar horizon shadow occlusion for razor-sharp crater bowls at 10.8 deg sun
        let shadowOcc = 0;
        for (let s = 0; s < shadowStepDists.length; s++) {
          const d = shadowStepDists[s];
          const rayH = sampleT1Height(x + sunHx * d, z + sunHz * d);
          const diff = rayH - (h + d * SUN_TAN_ELEV);
          if (diff > 0) {
            shadowOcc = Math.max(shadowOcc, Math.min(1, diff / 2.2));
          }
        }
        const shadeMult = 1 - shadowOcc * 0.78;
        const craterTint = evaluateCraterShadeTint(x, z);
        const microVar = (hash2D(c, r) - 0.5) * 0.045;
        const elevShade = terrain.presetId === "hadley-rille" ? Math.max(-0.1, Math.min(0.16, h * 0.0008)) : 0;

        t1Col[idx * 3] = Math.max(0.06, Math.min(0.95, (tint.baseR + craterTint + microVar + elevShade) * shadeMult));
        t1Col[idx * 3 + 1] = Math.max(0.06, Math.min(0.95, (tint.baseG + craterTint + microVar + elevShade) * shadeMult));
        t1Col[idx * 3 + 2] = Math.max(0.06, Math.min(0.95, (tint.baseB + craterTint + microVar + elevShade) * shadeMult));
      }
    }

    const t1Indices = new Uint32Array((t1Cols - 1) * (t1Rows - 1) * 6);
    let ptr = 0;
    for (let r = 0; r < t1Rows - 1; r++) {
      for (let c = 0; c < t1Cols - 1; c++) {
        const a = r * t1Cols + c;
        const b = a + 1;
        const d = (r + 1) * t1Cols + c;
        const e = d + 1;
        t1Indices[ptr++] = a;
        t1Indices[ptr++] = d;
        t1Indices[ptr++] = b;
        t1Indices[ptr++] = b;
        t1Indices[ptr++] = d;
        t1Indices[ptr++] = e;
      }
    }

    const t1Geo = new THREE.BufferGeometry();
    t1Geo.setAttribute("position", new THREE.BufferAttribute(t1Pos, 3));
    t1Geo.setAttribute("normal", new THREE.BufferAttribute(t1Norm, 3));
    t1Geo.setAttribute("uv", new THREE.BufferAttribute(t1Uv, 2));
    t1Geo.setAttribute("color", new THREE.BufferAttribute(t1Col, 3));
    t1Geo.setIndex(new THREE.BufferAttribute(t1Indices, 1));

    const t1Mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: this.regolithTexture,
      roughness: 0.97,
      metalness: 0.0
    });
    const t1Mesh = new THREE.Mesh(t1Geo, t1Mat);
    t1Mesh.receiveShadow = true;
    t1Mesh.castShadow = false;
    this.terrainGroup.add(t1Mesh);
    this.terrainGeometries.push(t1Geo);
    this.terrainMaterials.push(t1Mat);

    // Tier 2: Mid-range approach corridor [-9000, +3000] x [-4000, +4000], 80 m spacing
    this.buildOuterTier(
      terrain,
      tint,
      -9000,
      3000,
      -4000,
      4000,
      80,
      { minDr: t1MinDr + 16, maxDr: t1MaxDr - 16, minCr: t1MinCr + 16, maxCr: t1MaxCr - 16 },
      { minDr: t1MinDr, maxDr: t1MaxDr, minCr: t1MinCr, maxCr: t1MaxCr },
      0.5,
      false
    );

    // Tier 3: Distant curved lunar horizon apron [-75000, +145000] x [-110000, +110000], 2000 m spacing
    this.buildOuterTier(
      terrain,
      tint,
      -75000,
      145000,
      -110000,
      110000,
      2000,
      { minDr: -8600, maxDr: 2600, minCr: -3600, maxCr: 3600 },
      { minDr: -9000, maxDr: 3000, minCr: -4000, maxCr: 4000 },
      3.5,
      true
    );
  }

  private buildOuterTier(
    terrain: TerrainModel,
    tint: { baseR: number; baseG: number; baseB: number },
    minDr: number,
    maxDr: number,
    minCr: number,
    maxCr: number,
    step: number,
    holeBounds: { minDr: number; maxDr: number; minCr: number; maxCr: number },
    collarBounds: { minDr: number; maxDr: number; minCr: number; maxCr: number },
    collarDropM: number,
    applyCurvature: boolean
  ): void {
    const cols = Math.round((maxDr - minDr) / step) + 1;
    const rows = Math.round((maxCr - minCr) / step) + 1;
    const count = cols * rows;
    const heights = new Float32Array(count);

    for (let r = 0; r < rows; r++) {
      const z = minCr + r * step;
      for (let c = 0; c < cols; c++) {
        const x = minDr + c * step;
        let h = terrain.getHeightM(x, z);
        if (applyCurvature) {
          const dist = Math.hypot(x, z);
          if (dist > 4000) {
            const dCurve = dist - 4000;
            h -= (dCurve * dCurve) / (2 * R_MOON);
          }
          // Subtle distant mare topography & macro-craters beyond 4 km
          const macro =
            Math.sin(x * 0.00028 + 0.5) * Math.cos(z * 0.00031) * 14 +
            Math.sin((x - z) * 0.00075) * 6;
          h += macro;
        }
        if (
          x > collarBounds.minDr &&
          x < collarBounds.maxDr &&
          z > collarBounds.minCr &&
          z < collarBounds.maxCr
        ) {
          h -= collarDropM;
        }
        heights[r * cols + c] = h;
      }
    }

    const pos = new Float32Array(count * 3);
    const norm = new Float32Array(count * 3);
    const uv = new Float32Array(count * 2);
    const col = new Float32Array(count * 3);
    const normalVec = new THREE.Vector3();

    for (let r = 0; r < rows; r++) {
      const z = minCr + r * step;
      const rPrev = Math.max(0, r - 1);
      const rNext = Math.min(rows - 1, r + 1);
      const dzSpan = (rNext - rPrev) * step;

      for (let c = 0; c < cols; c++) {
        const x = minDr + c * step;
        const idx = r * cols + c;
        const h = heights[idx];

        pos[idx * 3] = x;
        pos[idx * 3 + 1] = h;
        pos[idx * 3 + 2] = z;

        const cPrev = Math.max(0, c - 1);
        const cNext = Math.min(cols - 1, c + 1);
        const dxSpan = (cNext - cPrev) * step;
        const dhDx = (heights[r * cols + cNext] - heights[r * cols + cPrev]) / dxSpan;
        const dhDz = (heights[rNext * cols + c] - heights[rPrev * cols + c]) / dzSpan;
        normalVec.set(-dhDx, 1, -dhDz).normalize();
        norm[idx * 3] = normalVec.x;
        norm[idx * 3 + 1] = normalVec.y;
        norm[idx * 3 + 2] = normalVec.z;

        uv[idx * 2] = (x - minDr) / (applyCurvature ? 2400 : 180);
        uv[idx * 2 + 1] = (z - minCr) / (applyCurvature ? 2400 : 180);

        const mareShade =
          (hash2D(c * 3 + 7, r * 3 + 11) - 0.5) * 0.055 +
          Math.sin(x * 0.00018) * Math.cos(z * 0.00022) * 0.04;
        col[idx * 3] = Math.max(0.08, Math.min(0.9, tint.baseR + mareShade));
        col[idx * 3 + 1] = Math.max(0.08, Math.min(0.9, tint.baseG + mareShade));
        col[idx * 3 + 2] = Math.max(0.08, Math.min(0.9, tint.baseB + mareShade));
      }
    }

    const indices: number[] = [];
    for (let r = 0; r < rows - 1; r++) {
      const zMid = minCr + (r + 0.5) * step;
      for (let c = 0; c < cols - 1; c++) {
        const xMid = minDr + (c + 0.5) * step;
        if (
          xMid > holeBounds.minDr &&
          xMid < holeBounds.maxDr &&
          zMid > holeBounds.minCr &&
          zMid < holeBounds.maxCr
        ) {
          continue;
        }
        const a = r * cols + c;
        const b = a + 1;
        const d = (r + 1) * cols + c;
        const e = d + 1;
        indices.push(a, d, b, b, d, e);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("normal", new THREE.BufferAttribute(norm, 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    geo.setIndex(indices);

    const mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: this.regolithTexture,
      roughness: 0.98,
      metalness: 0.0
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = !applyCurvature;
    mesh.castShadow = false;
    this.terrainGroup.add(mesh);
    this.terrainGeometries.push(geo);
    this.terrainMaterials.push(mat);
  }

  private buildBoulderInstances(terrain: TerrainModel): void {
    const boulders: readonly TerrainBoulder[] = terrain.getBoulders();
    if (boulders.length === 0) {
      return;
    }

    const geo = createAngularBoulderGeometry();
    const mat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: this.regolithTexture,
      roughness: 0.94,
      metalness: 0.03
    });
    const mesh = new THREE.InstancedMesh(geo, mat, boulders.length);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    for (let i = 0; i < boulders.length; i++) {
      const b = boulders[i];
      const groundH = terrain.getHeightM(b.xDr, b.zCr);
      // Embed bottom ~25% into regolith so boulders sit naturally
      dummy.position.set(b.xDr, groundH + b.heightM * 0.28, b.zCr);
      const yaw = hash2D(i * 13, 7) * Math.PI * 2;
      const tiltX = (hash2D(i * 17, 19) - 0.5) * 0.45;
      const tiltZ = (hash2D(i * 23, 29) - 0.5) * 0.45;
      dummy.rotation.set(tiltX, yaw, tiltZ);
      const sx = b.radiusM * (0.85 + hash2D(i, 31) * 0.3);
      const sz = b.radiusM * (0.85 + hash2D(i, 41) * 0.3);
      dummy.scale.set(sx, b.heightM, sz);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      const tone = 0.48 + hash2D(i, 53) * 0.24;
      color.setRGB(tone, tone * 0.98, tone * 0.94);
      mesh.setColorAt(i, color);
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }

    this.terrainGroup.add(mesh);
    this.boulderMesh = mesh;
    this.boulderGeometry = geo;
    this.boulderMaterial = mat;
  }

  private disposeTerrainResources(): void {
    if (this.boulderMesh) {
      this.terrainGroup.remove(this.boulderMesh);
      this.boulderMesh = null;
    }
    if (this.boulderGeometry) {
      this.boulderGeometry.dispose();
      this.boulderGeometry = null;
    }
    if (this.boulderMaterial) {
      this.boulderMaterial.dispose();
      this.boulderMaterial = null;
    }

    this.terrainGroup.clear();
    for (const g of this.terrainGeometries) {
      g.dispose();
    }
    this.terrainGeometries = [];
    for (const m of this.terrainMaterials) {
      m.dispose();
    }
    this.terrainMaterials = [];
  }
}

export function createLunarScene(): LunarSceneAPI {
  return new LunarScene();
}
