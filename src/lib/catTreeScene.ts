/**
 * The cat tree's WebGL stage, shared by the hero and the measuring stage. Import it dynamically from an effect — it pulls in three.js, which has
 * no business in the first-load bundle.
 *
 * World units are metres, Y up. The GLB (public/product/cat-tree.glb) is
 * exported from design/cat-tree.blend with four animatable groups under the
 * root: Base, Pole, PlatformMid and PlatformTop.
 */
import {
  AgXToneMapping,
  BufferGeometry,
  DirectionalLight,
  Float32BufferAttribute,
  HemisphereLight,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  type MeshPhysicalMaterial,
  type Object3D,
  PCFShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Raycaster,
  Scene,
  ShadowMaterial,
  SRGBColorSpace,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export const PARTS = ["Base", "Pole", "PlatformMid", "PlatformTop"] as const;
export type PartName = (typeof PARTS)[number];

/** Subfolder the site is hosted under, if any (see next.config.ts). */
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const MODEL_URL = `${BASE}/product/cat-tree.glb`;

/**
 * The hero camera, lifted from Blender's Cam_Hero so the live view opens on
 * exactly the frame the poster image shows. Blender is Z-up; (x, y, z) there
 * is (x, z, -y) here.
 */
export const HERO_VIEW = {
  position: new Vector3(-2.3, 1.35, 3.2),
  target: new Vector3(0.05, 0.62, 0),
  /** 45 mm on a 36 mm sensor, fitted horizontally. */
  lensMm: 45,
  /** The aspect the poster was framed at: the 1376 × 782 media slot. */
  aspect: 1376 / 782,
};

/** One download and one parse, however many stages mount. */
let modelPromise: Promise<GLTF> | null = null;
function loadModel() {
  if (!modelPromise) {
    const draco = new DRACOLoader().setDecoderPath(`${BASE}/draco/`);
    const loader = new GLTFLoader().setDRACOLoader(draco);
    modelPromise = loader.loadAsync(MODEL_URL).catch((err) => {
      // Let a later mount retry rather than caching the failure forever.
      modelPromise = null;
      throw err;
    });
  }
  return modelPromise;
}

/**
 * The product spans roughly the middle half of the poster frame. Narrower
 * hosts may crop in from the sides until this much of the frame width is
 * left, and no further.
 */
const MIN_FRAME_WIDTH = 0.6;

/**
 * Frame the way `object-fit: cover` crops the poster: hold the vertical angle
 * the lens gives at the poster's aspect, and let narrower hosts lose the empty
 * sides first. Only once the product itself would be cut does the vertical
 * angle widen. That keeps the poster-to-canvas fade from visibly zooming on a
 * square phone slot.
 */
function fitFov(camera: PerspectiveCamera, lensMm: number, baseAspect: number) {
  const hHalf = Math.atan(18 / lensMm);
  const vBase = Math.atan(Math.tan(hHalf) / baseAspect);
  const vNeeded = Math.atan((MIN_FRAME_WIDTH * Math.tan(hHalf)) / camera.aspect);
  camera.fov = (2 * Math.max(vBase, vNeeded) * 180) / Math.PI;
  camera.updateProjectionMatrix();
}

/**
 * Blender exports sheen with its default white tint. three adds sheen on top of
 * the base colour, so a white tint at half weight lifts the charcoal fabric to
 * mid-grey. Tint it toward each material's own colour instead, which is what
 * the Blender renders show. Materials are shared through the model cache, so
 * this runs once per material, not once per stage.
 */
const SHEEN_TINT: Record<string, [number, number, number]> = {
  M_FabricCharcoal: [0.16, 0.16, 0.17],
  M_FabricTaupe: [0.32, 0.27, 0.23],
  M_Sisal: [0.36, 0.28, 0.17],
};
const tamed = new WeakSet<object>();
function tameSheen(gltf: GLTF) {
  gltf.scene.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh) return;
    const mat = mesh.material as MeshPhysicalMaterial;
    if (tamed.has(mat) || !mat.sheen) return;
    tamed.add(mat);
    const tint = SHEEN_TINT[mat.name];
    if (tint) mat.sheenColor.setRGB(...tint);
    mat.sheenRoughness = Math.max(mat.sheenRoughness, 0.5);
  });
}

export interface Stage {
  renderer: WebGLRenderer;
  scene: Scene;
  camera: PerspectiveCamera;
  parts: Record<PartName, Object3D>;
  /** Called every rendered frame, before the draw. Returns an unsubscribe. */
  onFrame(cb: (dt: number) => void): () => void;
  dispose(): void;
}

export async function createStage(host: HTMLElement): Promise<Stage> {
  const gltf = await loadModel();

  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  // AgX to match the Blender renders the rest of the page is built from.
  renderer.toneMapping = AgXToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.setClearColor(0x000000, 0);
  host.appendChild(renderer.domElement);

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env;
  // Kept low on purpose: this is fill, and a bright fill lifts every shadow the
  // key casts, which is exactly the flat look the key placement avoids.
  scene.environmentIntensity = 0.45;

  /*
   * Warm key placed *behind* the product as the hero camera sees it, and high.
   * A key beside the camera fills every shadow and flattens the form — the
   * wood goes pale and the charcoal grey. From behind, the tops and edges catch
   * the light, the faces towards the viewer sit in soft fill, and the colours
   * hold their depth. This is the relationship the back gallery render had by
   * accident, and the one every Blender still now uses.
   *
   * Steep rather than low: when the parts lift apart in the exploded view, a
   * low light throws their shadows far across the floor as detached slivers.
   * At this height they stay close underneath what casts them.
   */
  const key = new DirectionalLight(0xfff1e0, 3.4);
  key.position.set(1.35, 4.6, -1.77);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.left = -1.8;
  key.shadow.camera.right = 1.8;
  key.shadow.camera.top = 1.8;
  key.shadow.camera.bottom = -1.8;
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 8;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 6;
  scene.add(key);
  scene.add(new HemisphereLight(0xfff8ee, 0xd8c9b4, 0.3));

  // Shadow only — the card behind the canvas is the floor.
  const groundGeo = new PlaneGeometry(8, 8);
  const groundMat = new ShadowMaterial({ opacity: 0.16 });
  const ground = new Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const model = gltf.scene.clone(true);
  model.traverse((o) => {
    if ((o as Mesh).isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  tameSheen(gltf);
  scene.add(model);

  const parts = Object.fromEntries(
    PARTS.map((name) => {
      const part = model.getObjectByName(name);
      if (!part) throw new Error(`cat-tree.glb is missing the "${name}" group`);
      return [name, part];
    }),
  ) as Record<PartName, Object3D>;

  const camera = new PerspectiveCamera(30, HERO_VIEW.aspect, 0.05, 50);
  camera.position.copy(HERO_VIEW.position);
  camera.lookAt(HERO_VIEW.target);

  const resize = () => {
    const w = host.clientWidth;
    const h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    fitFov(camera, HERO_VIEW.lensMm, HERO_VIEW.aspect);
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  const frameCbs = new Set<(dt: number) => void>();
  let last = performance.now();
  const tick = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    frameCbs.forEach((cb) => cb(dt));
    renderer.render(scene, camera);
  };

  // Offscreen or in a background tab, stop drawing entirely.
  let onscreen = false;
  const sync = () => {
    const run = onscreen && !document.hidden;
    if (run) last = performance.now();
    renderer.setAnimationLoop(run ? tick : null);
  };
  const io = new IntersectionObserver(([entry]) => {
    onscreen = entry.isIntersecting;
    sync();
  });
  io.observe(host);
  document.addEventListener("visibilitychange", sync);

  return {
    renderer,
    scene,
    camera,
    parts,
    onFrame(cb) {
      frameCbs.add(cb);
      return () => frameCbs.delete(cb);
    },
    dispose() {
      renderer.setAnimationLoop(null);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", sync);
      frameCbs.clear();
      // The GLTF's geometry and textures are shared through the module cache,
      // so only what this stage created is released.
      env.dispose();
      pmrem.dispose();
      groundGeo.dispose();
      groundMat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export interface ShowroomControls {
  /** Turn the product by this many radians on top of the scroll angle. */
  rotateBy(radians: number): void;
  /** Drop any hand-applied turn and return to the scroll angle. */
  reset(): void;
  detach(): void;
}

/**
 * The hero stage. The camera orbits at the hero height, and the angle is
 * the sum of two things: how far the reader has scrolled through the pinned
 * chapters (`progress`, 0–1, swept across `sweep` radians), and whatever turn
 * they have added by dragging or with the rotate buttons. Both are eased per
 * frame, so scroll and hand never snap the model.
 *
 * Horizontal drags turn it; vertical swipes stay with the page (`pan-y`).
 */
export function attachShowroom(
  stage: Stage,
  { progress, sweep = Math.PI * 1.1 }: { progress: () => number; sweep?: number },
): ShowroomControls {
  const { camera, renderer } = stage;
  const target = HERO_VIEW.target;
  const offset = HERO_VIEW.position.clone().sub(target);
  const baseAz = Math.atan2(offset.x, offset.z);
  const radius = Math.hypot(offset.x, offset.z);
  const height = offset.y;

  let manual = 0;
  let manualTarget = 0;
  let az = baseAz + sweep * progress();

  const el = renderer.domElement;
  el.style.touchAction = "pan-y";
  el.style.cursor = "grab";
  let drag: { x: number; from: number; id: number } | null = null;

  const onDown = (e: PointerEvent) => {
    drag = { x: e.clientX, from: manualTarget, id: e.pointerId };
    el.setPointerCapture(e.pointerId);
    el.style.cursor = "grabbing";
  };
  const onMove = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    manualTarget = drag.from - (e.clientX - drag.x) * 0.009;
  };
  const onUp = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    drag = null;
    el.style.cursor = "grab";
  };
  el.addEventListener("pointerdown", onDown);
  el.addEventListener("pointermove", onMove);
  el.addEventListener("pointerup", onUp);
  el.addEventListener("pointercancel", onUp);

  const off = stage.onFrame((dt) => {
    manual += (manualTarget - manual) * (1 - Math.exp(-dt * 9));
    const want = baseAz + sweep * progress() + manual;
    az += (want - az) * (1 - Math.exp(-dt * 4.5));
    camera.position.set(target.x + Math.sin(az) * radius, target.y + height, target.z + Math.cos(az) * radius);
    camera.lookAt(target);
  });

  return {
    rotateBy(r) {
      manualTarget += r;
    },
    reset() {
      manualTarget = 0;
    },
    detach() {
      off();
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
    },
  };
}


/* ------------------------------------------------------- measuring --- */

type Vec3 = readonly [number, number, number];

export interface MeasureLine {
  from: Vec3;
  to: Vec3;
  /** Centimetres, shown on the label. Omit for a line that has no label. */
  cm?: number;
  prefix?: string;
  /** Pin the label to one side when "away from the product" would cover it. */
  side?: "below" | "left";
}

export interface MeasureView {
  id: string;
  /** Parts that stay lit; everything else dims. Empty lights the lot. */
  focus: readonly PartName[];
  lines: readonly MeasureLine[];
  /** Azimuth (radians), camera height above the target, distance, target. */
  view: { az: number; up: number; r: number; at: Vec3 };
}

export interface MeasureSlot {
  path: SVGPathElement;
  label: HTMLElement;
}

export interface DimensionControls {
  show(view: MeasureView): void;
  setFormat(format: (cm: number) => string): void;
  rotateBy(radians: number): void;
  detach(): void;
}

/** Side of one floor square, in metres. The page says "10 cm". */
const CELL = 0.1;

/** A 10 cm floor grid that thins out towards its edges. */
function makeFloorGrid() {
  const pos: number[] = [];
  const col: number[] = [];
  const nx = 14;
  const nz = 10;
  const alpha = (x: number, z: number) => Math.max(0, 1 - Math.hypot(x / (nx * CELL), z / (nz * CELL))) * 0.5;
  const seg = (x1: number, z1: number, x2: number, z2: number) => {
    pos.push(x1, 0.001, z1, x2, 0.001, z2);
    col.push(0.85, 0.72, 0.58, alpha(x1, z1), 0.85, 0.72, 0.58, alpha(x2, z2));
  };
  for (let i = -nx; i <= nx; i++)
    for (let k = -nz; k <= nz; k++) {
      if (i < nx) seg(i * CELL, k * CELL, (i + 1) * CELL, k * CELL);
      if (k < nz) seg(i * CELL, k * CELL, i * CELL, (k + 1) * CELL);
    }
  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new Float32BufferAttribute(col, 4));
  const mat = new LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false });
  return new LineSegments(geo, mat);
}

/**
 * The measuring stage: eases the camera to whichever part is being measured,
 * dims the others, and draws its dimension lines into an SVG overlay. The
 * lines live in SVG rather than WebGL so they stay hairline-crisp and always
 * read in front of the product.
 */
export function attachDimensions(
  stage: Stage,
  { slots, onPick }: { slots: MeasureSlot[]; onPick?: (part: PartName) => void },
): DimensionControls {
  const { camera, parts, renderer, scene } = stage;

  // Materials are shared with every other stage, so dimming needs its own.
  const lit = Object.fromEntries(PARTS.map((n) => [n, 1])) as Record<PartName, number>;
  const owned: { part: PartName; mat: MeshPhysicalMaterial; sheen: number; env: number }[] = [];
  for (const part of PARTS)
    parts[part].traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      const mat = (mesh.material as MeshPhysicalMaterial).clone();
      mesh.material = mat;
      owned.push({ part, mat, sheen: mat.sheen ?? 0, env: mat.envMapIntensity });
    });

  const grid = makeFloorGrid();
  scene.add(grid);

  let current: MeasureView | null = null;
  let format = (cm: number) => `${Math.round(cm)} cm`;
  let clock = 0;
  let manual = 0;
  let manualTarget = 0;
  let az = 0;
  let up = 0;
  let r = 0;
  const at = new Vector3();
  const wantAt = new Vector3();
  const a = new Vector3();
  const b = new Vector3();
  const mid = new Vector3();

  const el = renderer.domElement;
  el.style.touchAction = "pan-y";
  el.style.cursor = "grab";
  let drag: { x: number; y: number; from: number; id: number; moved: boolean } | null = null;
  const ray = new Raycaster();
  const ndc = new Vector2();

  const onDown = (e: PointerEvent) => {
    drag = { x: e.clientX, y: e.clientY, from: manualTarget, id: e.pointerId, moved: false };
    el.setPointerCapture(e.pointerId);
    el.style.cursor = "grabbing";
  };
  const onMove = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 5) drag.moved = true;
    if (drag.moved) manualTarget = drag.from - (e.clientX - drag.x) * 0.008;
  };
  const onUp = (e: PointerEvent) => {
    if (!drag || e.pointerId !== drag.id) return;
    const tap = !drag.moved && e.type === "pointerup";
    drag = null;
    el.style.cursor = "grab";
    if (!tap || !onPick) return;
    const box = el.getBoundingClientRect();
    ndc.set(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2);
    ray.setFromCamera(ndc, camera);
    let best: { part: PartName; d: number } | null = null;
    for (const part of PARTS) {
      const hit = ray.intersectObject(parts[part], true)[0];
      if (hit && (!best || hit.distance < best.d)) best = { part, d: hit.distance };
    }
    if (best) onPick(best.part);
  };
  el.addEventListener("pointerdown", onDown);
  el.addEventListener("pointermove", onMove);
  el.addEventListener("pointerup", onUp);
  el.addEventListener("pointercancel", onUp);

  const off = stage.onFrame((dt) => {
    if (!current) return;
    clock += dt;
    const { view, focus, lines } = current;

    manual += (manualTarget - manual) * (1 - Math.exp(-dt * 9));
    const k = 1 - Math.exp(-dt * 3.6);
    az += (view.az - az) * k;
    up += (view.up - up) * k;
    r += (view.r - r) * k;
    at.lerp(wantAt.set(...view.at), k);
    const turn = az + manual;
    camera.position.set(at.x + Math.sin(turn) * r, at.y + up, at.z + Math.cos(turn) * r);
    camera.lookAt(at);
    camera.updateMatrixWorld();

    for (const part of PARTS) {
      const want = !focus.length || focus.includes(part) ? 1 : 0.22;
      lit[part] += (want - lit[part]) * (1 - Math.exp(-dt * 6));
    }
    for (const o of owned) {
      const v = lit[o.part];
      o.mat.color.setScalar(v);
      o.mat.envMapIntensity = o.env * v;
      if (o.sheen) o.mat.sheen = o.sheen * v;
    }

    const w = el.clientWidth;
    const h = el.clientHeight;
    mid.copy(at).project(camera);
    const cx = ((mid.x + 1) / 2) * w;
    const cy = ((1 - mid.y) / 2) * h;
    slots.forEach((slot, i) => {
      const line = lines[i];
      if (!line) {
        slot.path.style.opacity = "0";
        slot.label.style.opacity = "0";
        return;
      }
      // Wait for the camera to be on its way, then draw one after another.
      const t = clamp01((clock - 0.35 - i * 0.16) / 0.85);
      const e = 1 - (1 - t) ** 4;
      a.set(...line.from).project(camera);
      b.set(...line.to).project(camera);
      const ax = ((a.x + 1) / 2) * w;
      const ay = ((1 - a.y) / 2) * h;
      const bx = ((b.x + 1) / 2) * w;
      const by = ((1 - b.y) / 2) * h;
      const mx = (ax + bx) / 2;
      const my = (ay + by) / 2;
      const x1 = mx + (ax - mx) * e;
      const y1 = my + (ay - my) * e;
      const x2 = mx + (bx - mx) * e;
      const y2 = my + (by - my) * e;
      const len = Math.hypot(bx - ax, by - ay) || 1;
      let nx = -(by - ay) / len;
      let ny = (bx - ax) / len;
      const tick = 5;
      const f = (n: number) => n.toFixed(1);
      slot.path.setAttribute(
        "d",
        `M${f(x1)} ${f(y1)}L${f(x2)} ${f(y2)}` +
          `M${f(x1 - nx * tick)} ${f(y1 - ny * tick)}L${f(x1 + nx * tick)} ${f(y1 + ny * tick)}` +
          `M${f(x2 - nx * tick)} ${f(y2 - ny * tick)}L${f(x2 + nx * tick)} ${f(y2 + ny * tick)}`,
      );
      slot.path.style.opacity = t > 0 ? "1" : "0";

      if (line.cm === undefined) {
        slot.label.style.opacity = "0";
        return;
      }
      // Labels sit on the side of the line that faces away from the product.
      const away = nx * (mx - cx) + ny * (my - cy) > 0;
      const keep = line.side === "below" ? ny > 0 : away;
      if (line.side === "left") {
        nx = -1;
        ny = 0;
      } else if (!keep) {
        nx = -nx;
        ny = -ny;
      }
      const text = (line.prefix ?? "") + format(line.cm * e);
      if (slot.label.textContent !== text) slot.label.textContent = text;
      const lw = slot.label.offsetWidth / 2;
      const lh = slot.label.offsetHeight / 2;
      const out = 10 + Math.abs(nx) * lw + Math.abs(ny) * lh + (line.side === "left" ? len / 2 : 0);
      const lx = Math.min(w - lw - 6, Math.max(lw + 6, mx + nx * out));
      const ly = Math.min(h - lh - 6, Math.max(lh + 6, my + ny * out));
      slot.label.style.transform = `translate3d(${f(lx - lw)}px, ${f(ly - lh)}px, 0)`;
      slot.label.style.opacity = String(clamp01(t * 3));
    });
  });

  return {
    show(next) {
      if (!current) {
        ({ az, up, r } = next.view);
        at.set(...next.view.at);
      }
      current = next;
      clock = 0;
      manualTarget = 0;
    },
    setFormat(next) {
      format = next;
    },
    rotateBy(radians) {
      manualTarget += radians;
    },
    detach() {
      off();
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      scene.remove(grid);
      grid.geometry.dispose();
      grid.material.dispose();
      owned.forEach((o) => o.mat.dispose());
    },
  };
}
