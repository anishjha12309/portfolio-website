import * as THREE from "three";
import { direct, ramp } from "@/journey/director";
import { color, shared } from "./common";
import { createMachine, type Machine } from "./machine";
import { loadCaps, Numerals } from "./numerals";
import { Plate, type PlateName } from "./plates";
import { createSky, skyUniforms } from "./sky";

THREE.ColorManagement.enabled = false;

/** `ink` marks light text, which needs a dark ground. `strength` fades the clearing with its text. */
export type Box = { x: number; y: number; halfWidth: number; halfHeight: number; ink: boolean; strength: number };
export type Input = {
  t: number;
  /** Pointer in screen units, or null when there is none. */
  pointer: { x: number; y: number } | null;
  quiet: Box[];
  today: number;
};

const mix = THREE.MathUtils.lerp;
const damp = THREE.MathUtils.damp;

/** What the page asks of the scene, in CSS px: the bar at the top and where the opening words begin. */
export type Frame = { bar: number; words: number };

/** Where things stand. Portrait and landscape differ, and shapes in between blend. */
function arrange(aspect: number, height = 900, frame: Frame = { bar: 64, words: Infinity }) {
  const wide = THREE.MathUtils.smoothstep(aspect, 0.62, 1.35);
  const p = (portrait: number, landscape: number) => mix(portrait, landscape, wide);
  return {
    wide,
    /** On small upright screens the machine moves up until it stands clear of the opening words. */
    ground: p(THREE.MathUtils.clamp(0.5 - (frame.words - 14) / height, -0.1, 0.03), -0.34),
    /** Kept narrow enough to leave a column of text beside it. */
    machine: p(Math.min(0.3, aspect * 0.587), Math.min(0.44, aspect * 0.268)),
    shift: p(0, 0.035),
    letters: {
      y: Math.min(p(0.3, 0.262), 0.5 - (frame.bar + 8) / height - p(0.13, 0.105)),
      height: p(0.32, 0.46),
      em: p(0.27, Math.min(0.44, aspect * 0.275)),
      max: aspect * p(0.92, 0.9),
      aside: p(0, 0.2),
    },
    p,
  };
}

const PLATES = {
  room: [3, { sinks: true }],
  "cloud-low": [2, { haze: 0.35 }],
  "cloud-tall": [2, { haze: 0.35 }],
  moon: [1, { tone: 0.75, bright: 0.72 }],
  city: [6, { haze: 0.1 }],
  scaffold: [6, { haze: 0.3 }],
  office: [6, { haze: 0.3 }],
  housing: [6.1, { haze: 0.24 }],
  crane: [6, { haze: 0.3 }],
  highrise: [5.9, { haze: 0.36 }],
  delhi: [7, { haze: 0.12, sinks: true }],
  metro: [7.5, { haze: 0.05 }],
  valley: [7, { haze: 0.16, sinks: true }],
  sphinx: [8, { haze: 0.04 }],
  sapling: [9, {}],
  neem: [9, {}],
  banyan: [9, {}],
  mound: [10, { sinks: true }],
  garden: [10, { sinks: true }],
  beach: [10, { sinks: true }],
  soil: [10.5, { sinks: true }],
  watchett: [11, {}],
  guests: [30, { sinks: true }],
  snail: [31, {}],
} as const satisfies Partial<Record<PlateName, readonly [number, ConstructorParameters<typeof Plate>[2]]>>;
type Name = keyof typeof PLATES;

/** Which plates to fetch by the time the reader reaches T. */
const WAVES: readonly (readonly [number, readonly Name[]])[] = [
  [0, ["room", "guests"]],
  [0.001, ["watchett", "delhi", "mound", "soil", "sapling", "moon", "cloud-low", "cloud-tall"]],
  [0.5, ["scaffold", "crane", "neem"]],
  [1.2, ["office", "housing", "metro", "highrise", "banyan"]],
  [2.4, ["city", "valley", "garden", "sphinx", "snail"]],
  [4.6, ["beach"]],
];

export class Stage {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly back = new THREE.Scene();
  private readonly middle = new THREE.Scene();
  private readonly front = new THREE.Scene();
  private readonly flat = new THREE.OrthographicCamera(-1, 1, 0.5, -0.5, -10, 10);
  private readonly lens = new THREE.PerspectiveCamera(22, 1, 1, 60);
  private readonly plates = {} as Record<Name, Plate>;
  private readonly sky = createSky();
  private machine!: Machine;
  private readonly shadow;
  private numerals!: Numerals;
  private place = arrange(1.6);
  private width = 1;
  private height = 1;
  private dpr = 1;
  private clock = 0;
  private days = NaN;
  private merge = 0;
  private rushing = false;
  private snail = -12;
  private year = NaN;
  private lever = 0;
  private turn = 0;
  private readonly lamp = new THREE.Vector2(0.12, 0.02);
  private readonly light = new THREE.Vector3();
  private readonly paper = new THREE.Color();
  private readonly ink = new THREE.Color();
  private readonly tones = {
    gaslight: [color("gaslight", "paper"), color("gaslight", "ink")],
    day: [color("day", "paper"), color("day", "ink")],
    night: [color("night", "paper"), color("night", "ink")],
    twilight: [color("twilight", "paper"), color("twilight", "ink")],
    golden: [color("golden", "paper"), color("golden", "ink")],
    red: [color("red", "paper"), color("red", "ink")],
  } as const;

  static async create(canvas: HTMLCanvasElement, options: { low: boolean; still: boolean; name: string[]; nameTall: string[] }) {
    // Built in steps with pauses between them, so the page keeps answering while the scene starts.
    const pause = () => new Promise<void>((done) => setTimeout(done));
    await loadCaps();
    const stage = new Stage(canvas, options);
    await pause();
    stage.machine = createMachine(options.low ? "low" : "high");
    stage.middle.add(stage.machine.object);
    await pause();
    stage.numerals = new Numerals(4);
    stage.back.add(stage.numerals.mesh);
    await pause();
    await Promise.all([
      stage.renderer.compileAsync(stage.back, stage.flat),
      stage.renderer.compileAsync(stage.middle, stage.lens),
      stage.renderer.compileAsync(stage.front, stage.flat),
      stage.numerals.compile(stage.renderer),
    ]);
    return stage;
  }

  private constructor(canvas: HTMLCanvasElement, private readonly options: { low: boolean; still: boolean; name: string[]; nameTall: string[] }) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.renderer.autoClear = false;
    this.back.add(this.sky);

    for (const name of Object.keys(PLATES) as Name[]) {
      const [order, settings] = PLATES[name];
      const plate = new Plate(name, order, settings);
      this.plates[name] = plate;
      (order >= 20 ? this.front : this.back).add(plate.mesh);
    }
    for (const name of ["room", "guests", "watchett"] as const) this.plates[name].tint(this.tones.gaslight[0], this.tones.gaslight[1]);

    this.shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.7, 2.5).rotateX(-Math.PI / 2),
      new THREE.ShaderMaterial({
        uniforms: { uInk: { value: this.ink }, uStrength: { value: 1 }, uDpr: shared.uDpr },
        vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        // The rails lie near z = 0.6, so the shade is darkest under them and thins out around the footprint.
        fragmentShader: /* glsl */ `
varying vec2 vUv;
uniform vec3 uInk;
uniform float uStrength, uDpr;
void main() {
  vec2 p = (vUv - 0.5) * vec2(3.7, 2.5);
  vec2 d = abs(p) - vec2(1.05, 0.45);
  float s = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
  float dark = (1.0 - smoothstep(-0.35, 0.72, s)) * uStrength;
  float pitch = 4.0 * uDpr;
  float tri = abs(fract(gl_FragCoord.y / pitch) - 0.5) * 2.0, aa = 2.0 / pitch;
  gl_FragColor = vec4(uInk, smoothstep(tri - aa, tri + aa, dark * (1.0 + 2.0 * aa) - aa));
}`,
        transparent: true,
        depthWrite: false,
      }),
    );
    this.shadow.renderOrder = -1;
    this.middle.add(this.shadow);
  }

  resize(width: number, height: number, dpr: number, frame: Frame) {
    this.width = width;
    this.height = height;
    this.dpr = dpr;
    const aspect = width / height;
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(width, height, false);
    this.place = arrange(aspect, height, frame);
    shared.uBar.value = frame.bar;
    this.flat.left = -aspect / 2;
    this.flat.right = aspect / 2;
    this.flat.updateProjectionMatrix();
    shared.uAspect.value = aspect;
    shared.uHeight.value = height;
    shared.uDpr.value = dpr;

    const { machine, shift, ground, letters, wide } = this.place;
    const tall = 1.95 / machine;
    const distance = tall / (2 * Math.tan(THREE.MathUtils.degToRad(this.lens.fov / 2)));
    this.lens.aspect = aspect;
    this.lens.position.set(Math.sin(0.5) * distance, 0.95 + distance * 0.1, Math.cos(0.5) * distance);
    this.lens.lookAt(0, 0.95, 0);
    // Shift the picture, not the camera, so the machine keeps its perspective wherever it stands.
    this.lens.setViewOffset(width, height, -shift * height, (ground + machine / 2) * height, width, height);

    this.numerals.layout(
      { ...letters, width: aspect },
      height * dpr,
      wide > 0.35 ? this.options.name : this.options.nameTall,
    );
  }

  /** Fetches the plates needed by T. A plate that fails is left out of the picture. */
  prepare(t: number) {
    const jobs = WAVES.filter(([from]) => t >= from).flatMap(([, names]) =>
      names.map((name) => this.plates[name].load(this.plates[name].mesh.scale.x * this.height * this.dpr || this.width * this.dpr, this.renderer)),
    );
    return Promise.allSettled(jobs);
  }

  render({ t, pointer, quiet, today }: Input, elapsed: number) {
    const dt = THREE.MathUtils.clamp(elapsed, 0, 0.05);
    const now = direct(t, today);
    const { place, plates, options } = this;
    const { ground, p } = place;
    const aspect = this.width / this.height;
    const still = options.still;
    this.clock += still ? 0 : dt;
    shared.uTime.value = this.clock;

    // The sky keeps turning for a moment after the lever stops. Days pass one a second at most;
    // any faster and they merge into twilight, so the picture never flashes.
    if (Number.isNaN(this.days)) this.days = now.days;
    const lag = now.days - this.days;
    if (still) {
      this.days = now.days;
      this.merge = 0;
    } else {
      // Once merged, stay merged until the sky has caught up, so arriving doesn't replay the days.
      if (Math.abs(lag) > 1.5) this.rushing = true;
      else if (Math.abs(lag) < 0.2) this.rushing = false;
      this.merge = damp(this.merge, this.rushing ? 1 : now.great, 5, dt);
      const [pace, limit] = this.merge > 0.97 ? [5, 40] : [2.4, 0.75];
      this.days += THREE.MathUtils.clamp(lag * pace, -limit, limit) * dt;
    }
    const merge = still ? 0 : this.merge;
    const phase = still ? 0.25 : this.days;
    shared.uMerge.value = merge;
    shared.uPhase.value = phase;
    if (Number.isNaN(this.year)) this.year = now.year;
    const before = this.year;
    this.year = still || Math.abs(now.year - this.year) < 0.002 ? now.year : damp(this.year, now.year, 9, dt);
    const speed = dt > 0 && !still ? Math.abs(this.year - before) / dt : 0;

    this.colors(now, phase, merge);
    const hour = phase * Math.PI * 2;
    const horizon = ground + p(0.06, 0.09);
    const sun = skyUniforms.uSun.value;
    const reach = p(0.42, 0.43) * aspect;
    sun.set(-Math.cos(hour) * reach, horizon + Math.sin(hour) * p(0.46, 0.66), p(0.03, 0.042));
    const moonAt = { x: Math.cos(hour) * reach, y: horizon - Math.sin(hour) * p(0.46, 0.62) };
    skyUniforms.uMoon.value.set(moonAt.x, moonAt.y, 0.05);
    skyUniforms.uHorizon.value = horizon;
    skyUniforms.uArch.value = merge * (1 - now.end);
    skyUniforms.uSway.value = p(0.46, 0.6) + Math.sin(this.clock * 1.7) * 0.05;
    skyUniforms.uEnd.value = now.end;
    skyUniforms.uSnow.value = still ? 0 : now.ember * 0.9;
    if (now.end > 0) {
      const size = mix(0.06, p(0.2, 0.33), now.ember);
      sun.set(0, mix(horizon + 0.3, ground + p(0.115, 0.13), now.ember), size);
    }

    // The lamp follows the pointer around the dark room.
    const rest = still ? 0 : Math.sin(this.clock * 0.5) * 0.05;
    this.lamp.x = damp(this.lamp.x, pointer ? pointer.x : 0.1 + rest, 4, dt);
    this.lamp.y = damp(this.lamp.y, pointer ? pointer.y : ground + p(0.16, 0.34) + rest * 0.4, 4, dt);
    shared.uLamp.value.copy(this.lamp);
    shared.uLampOn.value = 1 - ramp(t, 0.1, 0.4);

    for (let i = 0; i < 2; i++) {
      const box = quiet[i];
      if (box) shared.uQuiet.value[i].set(box.x, box.y, box.halfWidth, box.halfHeight);
      else shared.uQuiet.value[i].set(0, 9, 0, 0);
      shared.uQuietTone.value[i].set(box?.ink ? 1 : 0, box?.strength ?? 0);
    }

    // Draw the sky only where it shows: not behind the closed room, nor under solid ground.
    this.sky.visible = now.room < 1;
    const floor = Math.max(now.mound, now.garden, now.beach) >= 1 ? ground - 0.03 : -0.5;
    this.sky.scale.set(aspect, 0.5 - floor, 1);
    this.sky.position.y = (0.5 + floor) / 2;
    this.layers(now, aspect, still ? 0 : this.lamp.x * 0.02);
    if (!still && now.room < 0.5 && moonAt.y > horizon - 0.1 && now.end < 0.5) plates.moon.set(moonAt.x, moonAt.y - 0.06, 0.12, 1 - merge);
    else plates.moon.hide();

    const numerals = this.numerals.uniforms;
    numerals.uOwn.value = 1 - ramp(t, 0.12, 0.42);
    numerals.uOwnPaper.value.copy(this.tones.gaslight[0]);
    numerals.uOwnInk.value.copy(this.tones.gaslight[1]);
    numerals.uDepth.value = p(0.022, 0.042);
    const sunlit = Math.sin(hour) > 0 ? sun : moonAt;
    if (shared.uLampOn.value > 0.5) numerals.uLight.value.set(this.lamp.x, Math.min(this.lamp.y, 0.05));
    else if (merge > 0.5 || now.end > 0) numerals.uLight.value.set(0, now.end > 0 ? sun.y : 1.2);
    else numerals.uLight.value.set(sunlit.x * 1.4, sunlit.y + 0.12);
    const spell = now.yearUp <= 0;
    this.numerals.lift(spell ? now.nameUp * 0.55 : (now.yearUp - 1) * p(0.42, 0.56));
    this.numerals.compose(this.renderer, spell, this.year, speed);

    this.drive(now, aspect, pointer, dt);
    this.renderer.clear();
    this.renderer.render(this.back, this.flat);
    this.renderer.clearDepth();
    if (now.stolen < 1) this.renderer.render(this.middle, this.lens);
    this.renderer.render(this.front, this.flat);
  }

  private colors(now: ReturnType<typeof direct>, phase: number, merge: number) {
    const { day, night, twilight, golden, red } = this.tones;
    const set = (target: THREE.Color, base: THREE.Color, part: 0 | 1) => target.copy(base).lerp(golden[part], now.gold).lerp(red[part], now.end);
    set(shared.uDayPaper.value, day[0], 0);
    set(shared.uDayInk.value, day[1], 1);
    shared.uNightPaper.value.copy(night[0]).lerp(red[0], now.end);
    shared.uNightInk.value.copy(night[1]).lerp(red[1], now.end);
    shared.uTwiPaper.value.copy(twilight[0]).lerp(red[0], now.end);
    shared.uTwiInk.value.copy(twilight[1]).lerp(red[1], now.end);

    // The machine is lit by the hour at the centre of the picture.
    const daylight = THREE.MathUtils.smoothstep(Math.sin(phase * Math.PI * 2), -0.2, 0.2);
    const indoors = now.room;
    this.paper.copy(shared.uNightPaper.value).lerp(shared.uDayPaper.value, daylight).lerp(shared.uTwiPaper.value, merge).lerp(this.tones.gaslight[0], indoors);
    this.ink.copy(shared.uNightInk.value).lerp(shared.uDayInk.value, daylight).lerp(shared.uTwiInk.value, merge).lerp(this.tones.gaslight[1], indoors);
  }

  private layers(now: ReturnType<typeof direct>, aspect: number, sway: number) {
    const { plates, place } = this;
    const { ground, p } = place;
    const drift = this.clock;

    const roomHeight = Math.max(1.03, (aspect * 1.03) / plates.room.aspect);
    plates.room.set(-sway * 0.6, p(ground - 0.235, -0.515), roomHeight, now.room);
    const guests = Math.max(p(0.32, 0), aspect * p(0, 0.345));
    plates.guests.set(sway * 1.6, p(-0.42, -0.5) - (1 - now.guests) * 0.25, guests, now.guests > 0 ? 1 : 0);
    const cross = now.watchett;
    if (cross > 0 && cross < 1 && !this.options.still) plates.watchett.set(mix(aspect / 2 + 0.2, -aspect / 2 - 0.2, cross), ground - 0.03, p(0.34, 0.6), 1);
    else plates.watchett.hide();

    const span = Math.max(aspect * 1.12, p(1.05, 1.86));
    const land = span / 3;
    const far = ground + p(0.005, -0.015);
    plates.delhi.set(p(-0.15, 0) - sway * 0.4, far, land, now.delhi);
    const base = far + land * 0.2;
    const rise = (name: "scaffold" | "office" | "housing" | "crane" | "highrise", x: number, height: number, show: number) =>
      plates[name].set(p(x * 0.42 + 0.02, x) - sway * 0.3, base - height * (1 - show) - 0.01, height * p(0.62, 1), show > 0.01 ? 1 : 0);
    rise("scaffold", -0.3, 0.2, now.scaffold);
    rise("crane", -0.19, 0.31, now.crane);
    rise("housing", -0.32, 0.18, now.housing);
    rise("office", 0.36, 0.27, now.office);
    rise("highrise", 0.63, 0.36, now.highrise);
    plates.metro.set(-sway * 0.6, far - land * 0.02 - (1 - now.metro) * 0.12, (span * 1.05) / 6, now.metro);
    plates.metro.tile(2);

    const treeX = p(0.17, Math.min(0.62, aspect * 0.39));
    plates.sapling.set(treeX, ground - 0.02, p(0.09, 0.17) * mix(0.6, 1, now.sapling), now.sapling);
    plates.neem.set(treeX, ground - 0.03, p(0.17, 0.36) * mix(0.5, 1, now.neem), now.neem);
    plates.banyan.set(treeX, ground - 0.04, p(0.2, 0.43) * mix(0.7, 1, now.banyan), now.banyan);

    const near = Math.max(aspect * 1.08, p(0.95, 1.72)) / 3;
    plates.mound.set(sway * 0.8, ground + 0.02 - near * 0.245, near, now.mound);
    plates.city.set(0, ground - 0.04 - (1 - now.city) * 0.06, (span * 1.02) / 3, now.city);
    plates.valley.set(p(-0.12, 0) - sway * 0.4, far, land, now.valley);
    plates.garden.set(sway * 0.8, ground + 0.02 - near * 0.16, near, now.garden);
    plates.sphinx.set(p(0.06, Math.min(0.5, aspect * 0.31)), ground + p(0.015, 0.005), p(0.26, 0.5), now.sphinx);

    // Upright screens show more ground than the plates have, so there the earth is cut open.
    const depth = Math.max(aspect, 0.5) / plates.soil.aspect;
    const buried = Math.max(now.mound, now.garden) * (1 - place.wide);
    plates.soil.set(0, ground - 0.085 - depth, depth, buried);

    const shore = Math.max(aspect * 1.06, p(1.05, 1.82)) / 3;
    plates.beach.set(0, ground - shore * 0.37, shore, now.beach);

    const cloud = (name: "cloud-low" | "cloud-tall", x: number, y: number, height: number, pace: number) => {
      const width = height * plates[name].aspect;
      const range = aspect + width * 1.2;
      const at = ((((x + drift * pace + this.days * 0.35) / range) % 1) + 1) % 1;
      plates[name].set((at - 0.5) * range, y, height, now.clouds * (1 - this.merge));
    };
    cloud("cloud-low", 0.25, ground + p(0.2, 0.3), p(0.09, 0.15), 0.0022);
    cloud("cloud-tall", 1.35, ground + p(0.12, 0.16), p(0.18, 0.32), 0.0035);

    // "The slowest snail that ever crawled dashed by too fast for me."
    const hurry = this.merge > 0.9 && !this.options.still;
    if (hurry && this.clock > this.snail + 16) this.snail = this.clock;
    const run = (this.clock - this.snail) / 1.1;
    if (run > 0 && run < 1) plates.snail.set(mix(-aspect / 2 - 0.15, aspect / 2 + 0.15, run), -0.495, p(0.055, 0.1), 1);
    else plates.snail.hide();
  }

  private drive(now: ReturnType<typeof direct>, aspect: number, pointer: Input["pointer"], dt: number) {
    const { place } = this;
    const still = this.options.still;
    const lag = still ? 0 : THREE.MathUtils.clamp((now.days - this.days) * 0.8 + now.great * 1.2, -1, 1);
    this.lever = damp(this.lever, lag, 6, dt);
    this.turn += still ? 0 : dt * (0.09 + this.lever * 1.5);
    const glow = 0.45 + Math.abs(this.lever) * 0.55;

    // From screen units to the machine's world, about its own centre.
    const scale = 1.95 / place.machine;
    const sun = skyUniforms.uSun.value;
    if (shared.uLampOn.value > 0.5) this.light.set(this.lamp.x * scale * 1.5 + 1.5, Math.max(1.1, (this.lamp.y - place.ground) * scale + 1.1), 2);
    else if (now.end > 0) this.light.set(-1.2, 1.6, mix(2.5, -2.2, now.ember));
    else this.light.set(sun.x * scale * 1.1 + 0.4, Math.max(1.6, (sun.y - place.ground) * scale), 2.2);

    const tilt = pointer && !still ? pointer.x / aspect : 0;
    this.machine.object.rotation.y = damp(this.machine.object.rotation.y, tilt * 0.35, 4, dt);
    const day = this.year * 365.2425;
    this.machine.update({
      time: this.clock,
      turn: this.turn,
      lever: this.lever * now.heading,
      dials: [(day / 1e3) % 1, (day / 1e6) % 1, (day / 1e9) % 1, (day / 1e12) % 1],
      light: this.light,
      glow,
      paper: this.paper,
      ink: this.ink,
      dissolve: now.stolen,
      pixelRatio: this.dpr,
    });
    this.shadow.material.uniforms.uStrength.value = 0.92 * (1 - now.stolen);
  }

  /** Whether the top of the picture is light or dark right now, for the navigation. */
  tone(t: number) {
    if (t < 0.2 || t > 5.95 || shared.uMerge.value > 0.5) return "dark";
    return Math.sin((shared.uPhase.value + 0.02) * Math.PI * 2) > 0 ? "light" : "dark";
  }

  dispose() {
    Object.values(this.plates).forEach((plate) => plate.dispose());
    this.numerals.dispose();
    this.machine.dispose();
    this.sky.material.dispose();
    this.sky.geometry.dispose();
    this.shadow.material.dispose();
    this.shadow.geometry.dispose();
    this.renderer.dispose();
  }
}
