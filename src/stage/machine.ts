import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { createHatchUniforms, createHullMaterial, createQuartzMaterial, createSolidMaterial } from "./hatch";

export interface MachineState {
  time: number;
  turn: number;
  lever: number;
  dials: [number, number, number, number];
  light: THREE.Vector3;
  glow: number;
  paper: THREE.Color;
  ink: THREE.Color;
  dissolve: number;
  pixelRatio: number;
}
export interface Machine {
  object: THREE.Group;
  update(s: MachineState): void;
  dispose(): void;
}

const BRASS = 0;
const EBONY = 1;
const IVORY = 2;
const NICKEL = 3;
const LEATHER = 4;
const DIAL = 5;
const BLACK = 6;

type Lines = (p: THREE.Vector3, uv: THREE.Vector2) => [number, number];

const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const Y = v3(0, 1, 0);

// Cut lines follow the form: along a tube, or as rings stacked up a turned part.
const along = (radius: number, length: number): Lines => (_, uv) => [uv.x * Math.PI * 2 * radius, uv.y * length];
const rings: Lines = (p) => [p.y, Math.atan2(p.x, p.z) * Math.hypot(p.x, p.z)];
// Small round things take finer, slightly slanted cuts, or they read as striped.
const turned: Lines = (p) => [(p.y + p.x * 0.35) * 1.4, p.z - p.x];

/** Gives coincident vertices one shared normal, so the outline has no gaps at hard edges. */
function weldNormals(g: THREE.BufferGeometry) {
  const pos = g.getAttribute("position");
  const nor = g.getAttribute("normal");
  const sums = new Map<string, THREE.Vector3>();
  const keys: string[] = [];
  const n = v3(0, 0, 0);
  for (let i = 0; i < pos.count; i++) {
    const key = `${pos.getX(i).toFixed(4)},${pos.getY(i).toFixed(4)},${pos.getZ(i).toFixed(4)}`;
    keys.push(key);
    const sum = sums.get(key) ?? v3(0, 0, 0);
    sums.set(key, sum.add(n.fromBufferAttribute(nor, i)));
  }
  const out = new Float32Array(pos.count * 3);
  keys.forEach((key, i) => n.copy(sums.get(key) ?? Y).normalize().toArray(out, i * 3));
  g.setAttribute("hullNormal", new THREE.BufferAttribute(out, 3));
}

function tag(g: THREE.BufferGeometry, mat: number, lines: Lines, dialRadius = 0) {
  const pos = g.getAttribute("position");
  const uv = g.getAttribute("uv") as THREE.BufferAttribute | undefined;
  const lc = new Float32Array(pos.count * 2);
  const dial = new Float32Array(pos.count * 2);
  const p = v3(0, 0, 0);
  const t = new THREE.Vector2();
  for (let i = 0; i < pos.count; i++) {
    p.fromBufferAttribute(pos, i);
    if (uv) t.fromBufferAttribute(uv, i);
    lc.set(lines(p, t), i * 2);
    if (dialRadius) dial.set([p.x / dialRadius, p.y / dialRadius], i * 2);
  }
  g.setAttribute("lc", new THREE.BufferAttribute(lc, 2));
  g.setAttribute("dial", new THREE.BufferAttribute(dial, 2));
  g.setAttribute("mat", new THREE.BufferAttribute(new Float32Array(pos.count).fill(mat), 1));
  weldNormals(g);
  return g;
}

class Parts {
  private list: THREE.BufferGeometry[] = [];

  constructor(private detail: number) {}

  seg(n: number, min = 5) {
    return Math.max(min, Math.round(n * this.detail));
  }

  add(g: THREE.BufferGeometry, mat: number, lines: Lines, place?: THREE.Matrix4, dialRadius?: number) {
    tag(g, mat, lines, dialRadius);
    if (place) {
      g.applyMatrix4(place);
      const hull = g.getAttribute("hullNormal") as THREE.BufferAttribute;
      hull.applyNormalMatrix(new THREE.Matrix3().getNormalMatrix(place));
    }
    this.list.push(g);
  }

  /** A turned or square bar from a to b. */
  bar(a: THREE.Vector3, b: THREE.Vector3, r: number, mat: number, sides = 12, r2 = r) {
    const dir = b.clone().sub(a);
    const length = dir.length();
    const g = new THREE.CylinderGeometry(r2, r, length, this.seg(sides, sides === 4 ? 4 : 5), 1);
    const q = new THREE.Quaternion().setFromUnitVectors(Y, dir.normalize());
    this.add(g, mat, along(r, length), new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), q, v3(1, 1, 1)));
  }

  ball(at: THREE.Vector3, r: number, mat: number) {
    this.add(new THREE.SphereGeometry(r, this.seg(14, 8), this.seg(10, 6)), mat, turned, new THREE.Matrix4().setPosition(at));
  }

  /** A collar around a bar pointing along `dir`. */
  collar(at: THREE.Vector3, dir: THREE.Vector3, r: number, width: number, mat: number) {
    const d = dir.clone().normalize().multiplyScalar(width / 2);
    this.bar(at.clone().sub(d), at.clone().add(d), r, mat);
  }

  tube(points: THREE.Vector3[], r: number, mat: number, steps: number, sides = 10) {
    const curve = new THREE.CatmullRomCurve3(points);
    const length = curve.getLength();
    const g = new THREE.TubeGeometry(curve, this.seg(steps, 8), r, this.seg(sides, 5), false);
    this.add(g, mat, (_, uv) => [uv.y * Math.PI * 2 * r, uv.x * length]);
  }

  lathe(profile: [number, number][], at: THREE.Vector3, mat: number, sides = 20) {
    const g = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), this.seg(sides, 8));
    this.add(g, mat, rings, new THREE.Matrix4().setPosition(at));
  }

  merge() {
    const merged = mergeGeometries(this.list);
    this.list.forEach((g) => g.dispose());
    this.list = [];
    return merged;
  }
}

/** A sprung leather saddle, nose toward -x. */
function saddleGeometry(nu: number, nv: number) {
  const pos: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  for (let i = 0; i <= nu; i++) {
    const u = i / nu; // 0 nose, 1 cantle
    const x = -0.3 + 0.56 * u;
    const round = Math.pow(Math.max(0, Math.sin(Math.PI * (0.04 + 0.92 * u))), 0.45);
    const width = (0.032 + 0.145 * THREE.MathUtils.smoothstep(u, 0.3, 0.86)) * round;
    const top = 0.02 * Math.pow(1 - u, 3) + 0.055 * Math.pow(u, 3);
    const skirt = (0.045 + 0.05 * u) * round;
    for (let j = 0; j <= nv; j++) {
      const a = (j / nv) * Math.PI * 2;
      const s = Math.sin(a);
      const c = Math.cos(a);
      const y = c >= 0 ? top + 0.04 * Math.pow(c, 0.6) : top - skirt * Math.pow(-c, 0.35);
      pos.push(x, y, width * Math.sign(s) * Math.pow(Math.abs(s), 0.75));
      uv.push(j / nv, u);
    }
  }
  const row = nv + 1;
  for (let i = 0; i < nu; i++) {
    for (let j = 0; j < nv; j++) {
      const a = i * row + j;
      index.push(a, a + 1, a + row, a + 1, a + row + 1, a + row);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

function helix(at: THREE.Vector3, radius: number, height: number, turns: number) {
  const points: THREE.Vector3[] = [];
  const n = turns * 9;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * turns * Math.PI * 2;
    points.push(v3(at.x + Math.cos(a) * radius, at.y + (i / n) * height, at.z + Math.sin(a) * radius));
  }
  return points;
}

const RAIL_Y = 0.22;
const RAIL_Z = 0.53;
const DIAL_R = 0.122;

// The console runs across the reader's line of sight, so all four dials stay legible.
const dialPlaces = [-1.5, -0.5, 0.5, 1.5].map((k) => {
  const bow = 0.022 * (k * k - 1.25);
  const at = v3(-0.56 + k * 0.158 + bow, 1.14 - 0.008 * k * k, -k * 0.212 + bow);
  const normal = v3(0.66 - k * 0.04, 0.3, 0.68 + k * 0.04).normalize();
  const right = v3(0, 1, 0).cross(normal).normalize();
  const up = normal.clone().cross(right);
  return new THREE.Matrix4().makeBasis(right, up, normal).setPosition(at);
});

function buildFrame(parts: Parts) {
  // Rails: each a touch different, so the frame sits askew.
  for (const side of [-1, 1]) {
    const shift = side * 0.055;
    const z = side * RAIL_Z;
    const points = [
      v3(-1.27 + shift, RAIL_Y + 0.17, z * 0.9),
      v3(-1.17 + shift, RAIL_Y + 0.045, z * 0.94),
      v3(-0.92 + shift, RAIL_Y, z),
      v3(0 + shift, RAIL_Y - 0.004, z),
      v3(0.92 + shift, RAIL_Y, z),
      v3(1.17 + shift, RAIL_Y + 0.04, z * 0.95),
      v3(1.26 + shift, RAIL_Y + 0.14, z * 0.92),
    ];
    parts.tube(points, 0.044, BRASS, 56);
    parts.ball(points[0], 0.062, BRASS);
    parts.ball(points[points.length - 1], 0.062, BRASS);
    for (const x of [-0.93, 0.93]) {
      const foot = v3(x + shift, 0.062, z);
      parts.ball(foot, 0.062, BRASS);
      parts.bar(foot, v3(x + shift, RAIL_Y, z), 0.03, BRASS, 8);
      parts.collar(v3(x + shift, 0.135, z), Y, 0.045, 0.022, BRASS);
    }
  }

  const bars: [number, number][] = [[-0.77, -0.05], [0.04, 0.035], [0.75, -0.02]];
  bars.forEach(([x, skew]) => {
    const a = v3(x - skew - 0.03, RAIL_Y + 0.012, -0.62);
    const b = v3(x + skew + 0.03, RAIL_Y + 0.012, 0.62);
    const dir = b.clone().sub(a);
    parts.bar(a, b, 0.047, EBONY, 8);
    for (const t of [0.015, 0.075, 0.925, 0.985]) {
      parts.collar(a.clone().lerp(b, t), dir, 0.058, t < 0.05 || t > 0.95 ? 0.045 : 0.022, BRASS);
    }
    parts.ball(a, 0.038, IVORY);
    parts.ball(b, 0.038, IVORY);
  });

  // Ivory and nickel braces inside the frame.
  parts.bar(v3(-0.79, RAIL_Y, -0.45), v3(0.03, RAIL_Y, 0.45), 0.016, NICKEL, 8);
  parts.bar(v3(-0.75, RAIL_Y, 0.45), v3(0.01, RAIL_Y, -0.45), 0.016, NICKEL, 8);
  for (const z of [-0.24, 0.24]) {
    parts.bar(v3(0.05, RAIL_Y + 0.05, z), v3(0.8, RAIL_Y + 0.05, z * 1.05), 0.022, IVORY, 8);
  }
  for (let i = 0; i < 4; i++) {
    const x = 0.46 + i * 0.085;
    parts.bar(v3(x, RAIL_Y + 0.08, -0.27), v3(x + 0.012, RAIL_Y + 0.08, 0.27), 0.017, NICKEL, 8);
  }
}

function buildSaddle(parts: Parts) {
  const x = 0.2;
  parts.lathe([[0.001, 0], [0.13, 0], [0.135, 0.03], [0.09, 0.05], [0.075, 0.1], [0.05, 0.125], [0.001, 0.13]], v3(x, RAIL_Y + 0.02, 0), BRASS);
  parts.bar(v3(x, RAIL_Y + 0.1, 0), v3(x, 0.8, 0), 0.042, NICKEL, 14, 0.032);
  for (const y of [0.47, 0.5]) parts.collar(v3(x, y, 0), Y, 0.055, 0.018, BRASS);
  parts.ball(v3(x + 0.055, 0.485, 0), 0.022, BRASS);
  parts.collar(v3(x, 0.8, 0), Y, 0.06, 0.03, NICKEL);

  const seatY = 0.94;
  const seatX = x + 0.02;
  // Rolled toward the reader and nose up, as a tired saddle sits.
  const tilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.2, 0, -0.06));
  const g = saddleGeometry(parts.seg(30, 14), parts.seg(28, 12));
  parts.add(
    g,
    LEATHER,
    (_, uv) => [Math.abs(uv.x - 0.5) * 0.62, uv.y * 0.6],
    new THREE.Matrix4().compose(v3(seatX, seatY + 0.01, 0), tilt, v3(1.12, 1.25, 1.18)),
  );
  // Nickel cradle, coil springs and rivets.
  for (const side of [-1, 1]) {
    parts.tube(
      [v3(seatX - 0.25, seatY - 0.02, side * 0.02), v3(seatX - 0.05, 0.815, side * 0.035), v3(seatX + 0.13, 0.815, side * 0.1)],
      0.012,
      NICKEL,
      18,
      6,
    );
    parts.tube(helix(v3(seatX + 0.14, 0.815, side * 0.105), 0.033, 0.11, 4), 0.01, NICKEL, 72, 5);
  }
  for (let i = -3; i <= 3; i++) {
    const a = i * 0.36;
    parts.ball(v3(seatX + 0.2 + Math.cos(a) * 0.072, seatY + 0.064, Math.sin(a) * 0.178), 0.016, BRASS);
  }
}

function buildConsole(parts: Parts) {
  const spine: THREE.Vector3[] = [];
  const back = v3(0, 0, 0);
  dialPlaces.forEach((m) => {
    const at = v3(0, 0, -0.1).applyMatrix4(m);
    spine.push(at);
    back.add(at);
  });
  const first = spine[0].clone().multiplyScalar(2).sub(spine[1]).lerp(spine[0], 0.45);
  const last = spine[3].clone().multiplyScalar(2).sub(spine[2]).lerp(spine[3], 0.45);
  const path = [first, ...spine, last];
  parts.tube(path, 0.058, EBONY, 40, 10);
  for (const [dy, r] of [[0.132, 0.017], [-0.132, 0.017]]) {
    parts.tube(path.map((p) => p.clone().add(v3(0.005, dy, 0))), r, BRASS, 40, 7);
  }
  for (const end of [first, last]) {
    parts.bar(end.clone().add(v3(0.005, -0.145, 0)), end.clone().add(v3(0.005, 0.145, 0)), 0.024, BRASS, 10);
    parts.ball(end.clone().add(v3(0.005, 0.172, 0)), 0.036, IVORY);
    parts.ball(end.clone().add(v3(0.005, -0.16, 0)), 0.024, BRASS);
  }

  const bezel: [number, number][] = [
    [DIAL_R - 0.004, 0.0],
    [DIAL_R + 0.018, -0.004],
    [DIAL_R + 0.02, 0.014],
    [DIAL_R + 0.008, 0.024],
    [DIAL_R - 0.006, 0.012],
  ];
  const tip = new THREE.Matrix4().makeRotationX(Math.PI / 2);
  dialPlaces.forEach((m) => {
    const face = new THREE.CircleGeometry(DIAL_R, parts.seg(36, 18));
    parts.add(face, DIAL, (p) => [Math.hypot(p.x, p.y), Math.atan2(p.x, p.y) * DIAL_R], m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, 0.008)), DIAL_R);
    const rim = new THREE.LatheGeometry(bezel.map(([r, y]) => new THREE.Vector2(r, y)), parts.seg(32, 16));
    parts.add(rim, BRASS, (p) => [Math.hypot(p.x, p.z) + p.y, Math.atan2(p.x, p.z) * DIAL_R], m.clone().multiply(tip));
    const can = new THREE.CylinderGeometry(DIAL_R + 0.012, DIAL_R * 0.7, 0.045, parts.seg(24, 12), 1);
    parts.add(can, BRASS, rings, m.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, -0.022)).multiply(tip));
  });

  // Two curved nickel stems down to the front cross-bar.
  for (const i of [1, 2]) {
    const top = spine[i];
    const z = top.z * 0.8;
    parts.tube([v3(-0.76, RAIL_Y + 0.03, z), v3(-0.72, 0.62, z), v3(top.x, top.y - 0.05, top.z)], 0.027, NICKEL, 24, 8);
    parts.collar(v3(-0.758, RAIL_Y + 0.08, z), Y, 0.05, 0.05, BRASS);
  }
}

const LEVER_PIVOT = v3(-0.14, 0.34, 0);
// Side by side on the near rail, splayed so both ivory grips read.
const LEVER_STANCE = [
  { z: 0.47, lean: 0.1 },
  { z: 0.27, lean: -0.34 },
];

/** Built around the pivot, so the mesh only has to rotate. */
function buildLevers(parts: Parts) {
  for (const { z, lean } of LEVER_STANCE) {
    const at = (x: number, y: number) => v3(x, y, 0).applyAxisAngle(v3(0, 0, 1), lean).setZ(z);
    parts.tube([at(0, 0), at(-0.01, 0.24), at(-0.08, 0.46)], 0.027, NICKEL, 20, 8);
    parts.collar(at(-0.084, 0.47), at(-0.3, 1).setZ(0), 0.044, 0.035, BRASS);
    parts.bar(at(-0.09, 0.485), at(-0.15, 0.67), 0.04, IVORY, 14, 0.054);
    parts.ball(at(-0.152, 0.678), 0.055, IVORY);
  }
  parts.bar(v3(0, 0, 0.2), v3(0, 0, 0.53), 0.022, NICKEL, 10);
}

/** The brass quadrant the levers travel through. */
function buildQuadrant(parts: Parts) {
  const z = 0.54;
  const arc: THREE.Vector3[] = [];
  for (let i = 0; i <= 8; i++) {
    const a = -0.75 + (i / 8) * 1.5;
    arc.push(v3(LEVER_PIVOT.x - Math.sin(a) * 0.19, LEVER_PIVOT.y + Math.cos(a) * 0.19, z));
  }
  parts.tube(arc, 0.015, BRASS, 20, 6);
  for (const p of [arc[0], arc[8]]) parts.bar(v3(p.x, RAIL_Y, z), p, 0.013, BRASS, 8);
  parts.ball(v3(LEVER_PIVOT.x, LEVER_PIVOT.y, z), 0.04, BRASS);
  parts.bar(v3(LEVER_PIVOT.x, RAIL_Y, z), v3(LEVER_PIVOT.x, LEVER_PIVOT.y, z), 0.03, BRASS, 8);
}

function handGeometry() {
  const s = new THREE.Shape();
  s.moveTo(0, DIAL_R * 0.82);
  s.lineTo(0.019, 0);
  s.lineTo(0.012, -0.042);
  s.lineTo(-0.012, -0.042);
  s.lineTo(-0.019, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: false });
  return tag(g, BLACK, (p) => [p.x, p.y]);
}

const CENTRE = v3(0, 1.17, 0);
const HALF = v3(1.08, 0.69, 0.66);
const EYE_W = 3.3;

const corners = Array.from({ length: 16 }, (_, i) => [0, 1, 2, 3].map((bit) => (i & (1 << bit) ? 1 : -1)));
const edges: [number, number][] = [];
for (let i = 0; i < 16; i++) {
  for (let bit = 1; bit < 16; bit <<= 1) if (!(i & bit)) edges.push([i, i | bit]);
}
// The floor of the cell that starts innermost in w: its joints carry the struts.
const tied = [0, 1, 4, 5];
const feet = [v3(-0.62, RAIL_Y, -RAIL_Z), v3(0.66, RAIL_Y, -RAIL_Z), v3(-0.56, RAIL_Y, RAIL_Z), v3(0.62, RAIL_Y, RAIL_Z)];

/** Double rotation in XW and ZW, then perspective from w, fitted inside the footprint. */
function projectCage(turn: number, out: THREE.Vector3[], scale: number[]) {
  const c = Math.cos(turn);
  const s = Math.sin(turn);
  let mx = 0;
  let my = 0;
  let mz = 0;
  corners.forEach(([x, y, z, w], i) => {
    const x1 = x * c - w * s;
    const w1 = x * s + w * c;
    const z1 = z * c - w1 * s;
    const w2 = z * s + w1 * c;
    const f = EYE_W / (EYE_W - w2);
    out[i].set(x1 * f, y * f, z1 * f);
    scale[i] = f;
    mx = Math.max(mx, Math.abs(out[i].x));
    my = Math.max(my, Math.abs(out[i].y));
    mz = Math.max(mz, Math.abs(out[i].z));
  });
  // Each axis fills its own bound; the soft maximum keeps the change free of jerks.
  const fit = (half: number, m: number) => half / Math.max(m, 1.3);
  const k = v3(fit(HALF.x, mx), fit(HALF.y, my), fit(HALF.z, mz));
  for (const p of out) p.multiply(k).add(CENTRE);
}

export function createMachine(quality: "high" | "low"): Machine {
  const detail = quality === "high" ? 1 : 0.5;
  const uniforms = createHatchUniforms();
  const solid = createSolidMaterial(uniforms);
  const hull = createHullMaterial(uniforms);
  const quartz = createQuartzMaterial(uniforms);
  const object = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const size = new THREE.Vector4();
  const measure = (renderer: THREE.WebGLRenderer) => {
    uniforms.uHeight.value = renderer.getCurrentViewport(size).w;
    for (const m of [solid, hull, quartz]) m.uniformsNeedUpdate = true;
  };

  const place = <T extends THREE.Mesh>(mesh: T) => {
    mesh.frustumCulled = false;
    mesh.onBeforeRender = measure;
    geometries.push(mesh.geometry);
    object.add(mesh);
    return mesh;
  };
  const instanced = (g: THREE.BufferGeometry, m: THREE.Material, n: number) => {
    const mesh = place(new THREE.InstancedMesh(g, m, n));
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    return mesh;
  };

  const parts = new Parts(detail);
  buildFrame(parts);
  buildSaddle(parts);
  buildConsole(parts);
  buildQuadrant(parts);
  const body = parts.merge();
  place(new THREE.Mesh(body, solid));
  place(new THREE.Mesh(body, hull));

  buildLevers(parts);
  const leverGeometry = parts.merge();
  const levers = [solid, hull].map((m) => place(new THREE.Mesh(leverGeometry, m)));
  for (const mesh of levers) mesh.position.copy(LEVER_PIVOT);

  const hands = instanced(handGeometry(), solid, 4);

  const jointGeometry = tag(new THREE.SphereGeometry(1, parts.seg(16, 8), parts.seg(12, 6)), BRASS, turned);
  const joints = instanced(jointGeometry, solid, 16);
  const jointHulls = place(new THREE.InstancedMesh(jointGeometry, hull, 16));
  jointHulls.instanceMatrix = joints.instanceMatrix;

  const unit = (sides: number) => new THREE.CylinderGeometry(1, 1, 1, parts.seg(sides), 1).translate(0, 0.5, 0);
  const struts = instanced(tag(unit(10), NICKEL, along(1, 1)), solid, tied.length);
  const sleeves = instanced(tag(unit(12), IVORY, along(1, 1)), solid, tied.length);

  const strip = new THREE.PlaneGeometry(2, 1).translate(0, 0.5, 0);
  const rods = instanced(strip, quartz, edges.length);
  rods.renderOrder = 2;

  const points = corners.map(() => v3(0, 0, 0));
  const depth = corners.map(() => 1);
  const matrix = new THREE.Matrix4();
  const spin = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const dir = v3(0, 0, 0);
  const stretch = v3(1, 1, 1);
  const end = v3(0, 0, 0);

  const span = (mesh: THREE.InstancedMesh, i: number, a: THREE.Vector3, b: THREE.Vector3, r: number) => {
    dir.copy(b).sub(a);
    const length = dir.length();
    q.setFromUnitVectors(Y, dir.divideScalar(length || 1));
    mesh.setMatrixAt(i, matrix.compose(a, q, stretch.set(r, length, r)));
  };

  return {
    object,
    update(s) {
      uniforms.uPaper.value.copy(s.paper);
      uniforms.uInk.value.copy(s.ink);
      uniforms.uLight.value.copy(s.light);
      uniforms.uTime.value = s.time;
      uniforms.uGlow.value = s.glow;
      uniforms.uDissolve.value = s.dissolve;
      uniforms.uDpr.value = s.pixelRatio;

      for (const mesh of levers) mesh.rotation.z = s.lever * 0.42;

      dialPlaces.forEach((m, i) => {
        matrix.copy(m).multiply(spin.makeTranslation(0, 0, 0.012));
        hands.setMatrixAt(i, matrix.multiply(spin.makeRotationZ(-s.dials[i] * Math.PI * 2)));
      });

      projectCage(s.turn, points, depth);
      points.forEach((p, i) => {
        const r = 0.042 * Math.sqrt(depth[i]);
        joints.setMatrixAt(i, matrix.makeScale(r, r, r).setPosition(p));
      });
      edges.forEach(([a, b], i) => span(rods, i, points[a], points[b], 0.0165 * Math.sqrt((depth[a] + depth[b]) / 2)));
      tied.forEach((corner, i) => {
        const foot = feet[i];
        span(struts, i, foot, points[corner], 0.012);
        end.copy(points[corner]).sub(foot).setLength(0.17).add(foot);
        span(sleeves, i, foot, end, 0.027);
      });
      for (const mesh of [hands, joints, rods, struts, sleeves]) mesh.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      for (const g of new Set(geometries)) g.dispose();
      for (const m of [solid, hull, quartz]) m.dispose();
      object.traverse((o) => {
        if (o instanceof THREE.InstancedMesh) o.dispose();
      });
      object.clear();
    },
  };
}
