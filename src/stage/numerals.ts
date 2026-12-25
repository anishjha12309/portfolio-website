import * as THREE from "three";
import { flatMaterial } from "./common";

const ROW = 680;
const EM = 640;
const COLUMN = 512;
const DIGIT_WIDTH = 0.5;
const COMMA_WIDTH = 0.24;
const MAX_CELLS = 10;

export async function loadCaps() {
  const face = new FontFace("Imbue Caps", "url(/fonts/imbue-caps.woff2)", { weight: "700" });
  document.fonts.add(await face.load());
}

function sheet(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#fff";
  context.textAlign = "center";
  context.textBaseline = "alphabetic";
  return { canvas, context };
}

function asMask(canvas: HTMLCanvasElement) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.format = THREE.RedFormat;
  texture.colorSpace = THREE.NoColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/** The wheel's faces on a 4 by 3 sheet: 0 to 9, 0 again so 9 can roll over, then the comma. */
function digitSheet() {
  const { canvas, context } = sheet(COLUMN * 4, ROW * 3);
  context.font = `700 ${EM}px "Imbue Caps"`;
  [..."01234567890,"].forEach((glyph, i) => context.fillText(glyph, ((i % 4) + 0.5) * COLUMN, Math.floor(i / 4) * ROW + ROW * 0.82));
  const faces = asMask(canvas);
  // Lookups jump from cell to cell, which would pick blurred mipmaps along every edge.
  faces.generateMipmaps = false;
  faces.minFilter = THREE.LinearFilter;
  return faces;
}

/** An odometer: a wheel turns only while the wheel to its right passes from 9 to 0. */
function wheels(year: number, speed: number) {
  const cells: { width: number; value: number; blur: number }[] = [];
  const places = year >= 8e6 ? 8 : year >= 8e5 ? 7 : year >= 8e4 ? 6 : year >= 8e3 ? 5 : 4;
  for (let k = places - 1; k >= 0; k--) {
    const unit = 10 ** k;
    const grown = k < 4 ? 1 : THREE.MathUtils.clamp((year / unit - 0.8) / 0.2, 0, 1);
    const turn = year / unit;
    const part = turn - Math.floor(turn);
    const roll = k === 0 ? part : THREE.MathUtils.smoothstep(part, 1 - 1 / unit, 1);
    // A wheel that hasn't been reached yet stays blank instead of showing a leading zero.
    const blank = k > 3 && year < unit * 0.995;
    cells.push({ width: DIGIT_WIDTH * grown, value: blank ? -2 : (Math.floor(turn) % 10) + roll, blur: Math.min(3, (speed / unit) * 0.012) });
    if (k > 0 && k % 3 === 0 && year >= 8e3) {
      const next = 10 ** (k + 1);
      const comma = k === 3 ? THREE.MathUtils.clamp((year / 1e4 - 0.8) / 0.2, 0, 1) : THREE.MathUtils.clamp((year / (next / 10) - 0.8) / 0.2, 0, 1);
      cells.push({ width: COMMA_WIDTH * comma, value: -1, blur: 0 });
    }
  }
  return cells;
}

/**
 * The name and the year: huge letters standing in the sky behind the machine,
 * with an engraved shade thrown away from whatever lights them.
 */
export class Numerals {
  readonly mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private readonly target = new THREE.WebGLRenderTarget(8, 8, { format: THREE.RedFormat, depthBuffer: false });
  private readonly composer: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private readonly camera = new THREE.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, -1, 1);
  private name?: THREE.CanvasTexture;
  private key = "";
  private band = { y: 0.25, width: 1.6, height: 0.5, em: 0.4, max: 1.5, aside: 0 };

  constructor(order: number) {
    // The small mipmaps tell the shader where no letter is near.
    this.target.texture.generateMipmaps = true;
    this.target.texture.minFilter = THREE.LinearMipmapLinearFilter;
    this.composer = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.ShaderMaterial({
        uniforms: {
          uFaces: { value: digitSheet() },
          uName: { value: null },
          uSpell: { value: 1 },
          uCount: { value: 0 },
          uSize: { value: new THREE.Vector2(4, 1) },
          uCell: { value: Array.from({ length: MAX_CELLS }, () => new THREE.Vector4()) },
        },
        vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy * 2.0, 0.0, 1.0); }`,
        fragmentShader: /* glsl */ `
varying vec2 vUv;
uniform sampler2D uFaces, uName;
uniform float uSpell, uCount;
uniform vec2 uSize; // the band in ems
uniform vec4 uCell[${MAX_CELLS}]; // left edge, width, value, blur

float row(vec2 em, float centre, float value) {
  float x = 0.5 + (em.x - centre) * ${(EM / COLUMN).toFixed(4)};
  float y = 0.5 - em.y * ${(EM / ROW).toFixed(4)};
  if (x < 0.0 || x > 1.0 || y < 0.0 || y >= 1.0) return 0.0;
  float at = value + y;
  float face = floor(at);
  vec2 uv = (vec2(mod(face, 4.0), floor(face / 4.0)) + vec2(x, at - face)) / vec2(4.0, 3.0);
  return texture2D(uFaces, vec2(uv.x, 1.0 - uv.y)).r;
}
void main() {
  float c = 0.0;
  if (uSpell > 0.5) c = texture2D(uName, vUv).r;
  else {
    vec2 em = (vUv - 0.5) * uSize;
    for (int i = 0; i < ${MAX_CELLS}; i++) {
      if (float(i) >= uCount) break;
      vec4 cell = uCell[i];
      if (cell.z < -1.5 || cell.y < 0.02 || em.x < cell.x || em.x > cell.x + cell.y) continue;
      float centre = cell.x + cell.y * 0.5;
      if (cell.z < 0.0) c = max(c, row(em, centre, 11.0));
      else if (cell.w < 0.05) c = max(c, row(em, centre, cell.z));
      else {
        float sum = 0.0;
        for (int j = 0; j < 18; j++) sum += row(em, centre, mod(cell.z + (float(j) / 17.0 - 0.5) * cell.w, 10.0));
        c = max(c, smoothstep(0.06, 0.66, sum / 18.0) * 0.92);
      }
    }
  }
  gl_FragColor = vec4(c, 0.0, 0.0, 1.0);
}`,
        depthTest: false,
        depthWrite: false,
      }),
    );
    this.composer.frustumCulled = false;

    const material = flatMaterial(
      /* glsl */ `
uniform sampler2D uText;
uniform vec4 uBand;
uniform vec2 uLight;
uniform float uDepth, uShow, uOwn, uHaze, uFar;
uniform vec3 uOwnPaper, uOwnInk;

float cov(vec2 p) {
  vec2 uv = (p - uBand.xy) / uBand.zw + 0.5;
  if (uv.y <= 0.0 || uv.y >= 1.0 || uv.x <= 0.0 || uv.x >= 1.0) return 0.0;
  return textureLod(uText, uv, 0.0).r;
}
void main() {
  vec2 p = vP;
  vec2 at = (p - uBand.xy) / uBand.zw + 0.5;
  if (textureLod(uText, at, uFar).r < 0.0015) discard;
  float face = cov(p);
  float px = 1.0 / uHeight;
  float ring = max(max(cov(p + vec2(1.4 * px, 0.0)), cov(p - vec2(1.4 * px, 0.0))), max(cov(p + vec2(0.0, 1.4 * px)), cov(p - vec2(0.0, 1.4 * px))));

  // The shade: walk towards the light, and if a letter is in the way we are behind it.
  vec2 away = uLight - p;
  // Never past the light itself, or letters on its far side would shade this one.
  float reachable = min(uDepth, length(away));
  vec2 dir = away / max(length(away), 0.001);
  float shade = 0.0, near = 1.0;
  for (int i = 0; i < SHADE_STEPS; i++) {
    float t = (float(i) + 0.7) / float(SHADE_STEPS);
    float s = cov(p + dir * reachable * t);
    if (s > shade) { near = shade > 0.4 ? near : t; shade = s; }
    if (shade > 0.97) break;
  }

  vec3 paper, ink;
  era(p, paper, ink);
  paper = mix(paper, uOwnPaper, uOwn);
  ink = mix(ink, uOwnInk, uOwn);
  vec3 bright = mix(paper, vec3(1.0), mix(0.62, 0.16, uOwn));

  float reach = length((p - uLamp) * vec2(0.62, 1.0));
  float dim = smoothstep(0.22, 0.95, reach) * 0.86 * uLampOn;
  float lines = ruled(p.y * uHeight, 5.0, dim);
  vec3 front = mix(bright, ink, lines);

  float slope = (p.x + p.y) * uHeight * 0.7071;
  float back = ruled(slope, 4.0, mix(0.98, 0.62, near));
  vec3 behind = mix(paper, mix(ink, paper, uHaze), back);

  vec3 rgb = mix(behind, front, face);
  float line = ring * (1.0 - face);
  rgb = mix(rgb, mix(ink, paper, uHaze), line);
  float alpha = max(max(face, shade), line);
  // Clear a little wider than the text, so no loose serif is left standing beside it.
  vec4 wider = vec4(0.0, 0.0, 0.035, 0.0);
  float margin = max(cleared(p, uQuiet[0] + wider, uQuietTone[0].y), cleared(p, uQuiet[1] + wider, uQuietTone[1].y));
  alpha *= 1.0 - smoothstep(0.5 - uBar * 1.12 * px, 0.5 - uBar * 0.72 * px, p.y);
  gl_FragColor = vec4(rgb, alpha * reveal(p, uShow) * (1.0 - margin));
}`,
      {
        uText: { value: this.target.texture },
        uBand: { value: new THREE.Vector4() },
        uLight: { value: new THREE.Vector2() },
        uDepth: { value: 0.045 },
        uShow: { value: 1 },
        /** The mipmap whose texels are about as wide as the shade is long. */
        uFar: { value: 6 },
        uOwn: { value: 0 },
        uHaze: { value: 0.1 },
        uOwnPaper: { value: new THREE.Color() },
        uOwnInk: { value: new THREE.Color() },
      },
    );
    material.defines = { SHADE_STEPS: 26 };
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
    this.mesh.renderOrder = order;
    this.mesh.frustumCulled = false;
  }

  /**
   * `em` is the largest letter size and `max` the widest line, in screen units.
   * `aside` moves short years to the right, clear of the text column.
   */
  layout(band: { y: number; width: number; height: number; em: number; max: number; aside: number }, pixels: number, lines: string[]) {
    this.band = band;
    this.key = "";
    const width = Math.min(3072, Math.round(band.width * pixels * (pixels < 1400 ? 1.6 : 1)));
    const height = Math.round((width * band.height) / band.width);
    this.target.setSize(width, height);

    const { canvas, context } = sheet(width, height);
    context.font = '700 100px "Imbue Caps"';
    const widest = Math.max(...lines.map((l) => context.measureText(l).width)) / 100;
    const size = Math.min((band.max / band.width) * width / widest, (height * 0.94) / lines.length / 0.86);
    context.font = `700 ${size}px "Imbue Caps"`;
    const lead = size * 0.86;
    lines.forEach((l, i) => context.fillText(l, width / 2, height / 2 + size * 0.35 + (i - (lines.length - 1) / 2) * lead));
    this.name?.dispose();
    this.name = asMask(canvas);
    this.composer.material.uniforms.uName.value = this.name;

    const { uniforms } = this.mesh.material;
    uniforms.uFar.value = Math.log2((0.05 * width) / band.width);
    uniforms.uBand.value.set(0, band.y, band.width, band.height);
    const pad = 0.12;
    this.mesh.position.set(0, band.y, 0);
    this.mesh.scale.set(band.width, band.height + pad, 1);
  }

  compile(renderer: THREE.WebGLRenderer) {
    return renderer.compileAsync(this.composer, this.camera, new THREE.Scene());
  }

  /** Moves the letters up or down from their resting place. */
  lift(by: number) {
    this.uniforms.uBand.value.y = this.band.y + by;
    this.mesh.position.y = this.band.y + by;
  }

  /** Redraws the letters only when they changed. */
  compose(renderer: THREE.WebGLRenderer, spell: boolean, year: number, speed: number) {
    const key = spell ? "name" : `${year.toFixed(3)}|${speed > 4 ? speed.toFixed(0) : 0}`;
    if (key === this.key) return;
    this.key = key;
    const { uniforms } = this.composer.material;
    const cells = wheels(year, speed);
    const total = cells.reduce((sum, c) => sum + c.width, 0);
    const em = Math.min(this.band.em, this.band.max / total);
    const spare = (this.band.width - total * em) / 2 - 0.04;
    let x = -total / 2 + Math.max(0, Math.min(this.band.aside, spare)) / em;
    cells.forEach((c, i) => {
      uniforms.uCell.value[i].set(x, c.width, c.value, c.blur);
      x += c.width;
    });
    uniforms.uCount.value = cells.length;
    uniforms.uSpell.value = spell ? 1 : 0;
    uniforms.uSize.value.set(this.band.width / em, this.band.height / em);
    renderer.setRenderTarget(this.target);
    renderer.render(this.composer, this.camera);
    renderer.setRenderTarget(null);
  }

  get uniforms() {
    return this.mesh.material.uniforms;
  }

  dispose() {
    this.name?.dispose();
    (this.composer.material.uniforms.uFaces.value as THREE.Texture).dispose();
    this.composer.material.dispose();
    this.composer.geometry.dispose();
    this.mesh.material.dispose();
    this.mesh.geometry.dispose();
    this.target.dispose();
  }
}
