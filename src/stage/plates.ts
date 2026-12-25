import * as THREE from "three";
import { flatMaterial } from "./common";
import manifest from "./plates.json";

export type PlateName = keyof typeof manifest;
type Size = { w: number; ink: number; cover: number | null };
type Entry = { aspect: number; solid: boolean; sizes: Size[] };

const loader = new THREE.ImageBitmapLoader();
loader.setOptions({ premultiplyAlpha: "none", colorSpaceConversion: "none" });

const fragment = /* glsl */ `
uniform sampler2D uMap;
uniform float uInkV, uCoverV, uSolid, uShow, uHaze, uShade, uTone, uPrinted, uOwn, uRepeat, uBright;
uniform vec3 uOwnPaper, uOwnInk;

void main() {
  vec2 uv = vec2(vUv.x * uRepeat, 1.0 - vUv.y);
  // Below its bottom edge a ground plate repeats itself mirrored, sinking quickly into solid ink.
  float below = max(uv.y - 1.0, 0.0);
  if (uv.y > 1.0) uv.y = max(1.0 - below, 0.0);
  float cover = uSolid > 0.5 ? 1.0 : texture2D(uMap, vec2(uv.x, mix(uCoverV, 1.0, uv.y))).r;
  cover = below > 0.0 ? 1.0 : smoothstep(0.35, 0.65, cover);
  // Most of a cut-out plate is empty, so stop before the costly part.
  float alpha = cover * uPrinted;
  if (alpha > 0.0) alpha *= reveal(vP, uShow);
  if (alpha < 0.004) discard;
  float c = texture2D(uMap, vec2(uv.x, uv.y * uInkV)).r;
  c = max(c, smoothstep(-0.02, 0.06, below) * step(0.0001, below));

  vec3 paper, ink;
  era(vP, paper, ink);
  paper = mix(mix(paper, uOwnPaper, uOwn), vec3(1.0), uBright);
  ink = mix(mix(ink, uOwnInk, uOwn), paper, uHaze);
  c = 1.0 - (1.0 - c) * (1.0 - uShade);

  // Lamplight: the paper only shows where the lamp reaches.
  float reach = length((vP - uLamp) * vec2(0.8, 1.0));
  float lit = 0.1 + 1.15 * exp(-reach * reach * 5.5) + 0.22 * exp(-reach * 1.6);
  c = mix(c, 1.0 - (1.0 - c) * clamp(lit, 0.0, 1.0), uLampOn);

  c = hush(clamp(c * uTone, 0.0, 1.0), vP);
  gl_FragColor = vec4(mix(paper, ink, c), alpha);
}`;

/** One engraved layer. Place it with `set`, in screen units. */
export class Plate {
  readonly mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  readonly aspect: number;
  private readonly entry: Entry;
  private loading?: Promise<void>;

  constructor(readonly name: PlateName, order: number, options: { haze?: number; shade?: number; tone?: number; bright?: number; sinks?: boolean } = {}) {
    this.entry = manifest[name] as Entry;
    this.aspect = this.entry.aspect;
    const material = flatMaterial(fragment, {
      uMap: { value: null },
      uInkV: { value: 1 },
      uCoverV: { value: 1 },
      uSolid: { value: this.entry.solid ? 1 : 0 },
      uShow: { value: 0 },
      uHaze: { value: options.haze ?? 0 },
      uShade: { value: options.shade ?? 0 },
      uTone: { value: options.tone ?? 1 },
      uPrinted: { value: 0 },
      uOwn: { value: 0 },
      uRepeat: { value: 1 },
      uBright: { value: options.bright ?? 0 },
      uOwnPaper: { value: new THREE.Color() },
      uOwnInk: { value: new THREE.Color() },
    });
    const geometry = new THREE.PlaneGeometry(1, 1);
    if (options.sinks) {
      // Stretch the quad to two plate heights below the first; uv.y runs to -2.
      const position = geometry.getAttribute("position");
      const uv = geometry.getAttribute("uv");
      for (let i = 0; i < position.count; i++) {
        if (position.getY(i) < 0) {
          position.setY(i, -2.5);
          uv.setY(i, -2);
        }
      }
    }
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.renderOrder = order;
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
  }

  /** x is the centre and y the bottom edge. */
  set(x: number, y: number, height: number, show = 1, flip = false) {
    const { mesh } = this;
    mesh.visible = show > 0.001;
    mesh.position.set(x, y + height / 2, 0);
    mesh.scale.set(height * this.aspect * (flip ? -1 : 1), height, 1);
    mesh.material.uniforms.uShow.value = show;
  }

  /** Repeats the picture side by side, for things that run right across the view. */
  tile(times: number) {
    this.uniforms.uRepeat.value = times;
    this.mesh.scale.x *= times;
  }

  /** Prints in fixed colors instead of the current era's. */
  tint(paper: THREE.Color, ink: THREE.Color) {
    this.uniforms.uOwn.value = 1;
    this.uniforms.uOwnPaper.value.copy(paper);
    this.uniforms.uOwnInk.value.copy(ink);
  }

  hide() {
    this.mesh.visible = false;
  }

  get uniforms() {
    return this.mesh.material.uniforms;
  }

  /** Loads the smallest file that still covers `pixels` device pixels across. */
  load(pixels: number, renderer: THREE.WebGLRenderer) {
    this.loading ??= (async () => {
      const sizes = [...this.entry.sizes].sort((a, b) => a.w - b.w);
      const size = sizes.find((s) => s.w >= pixels * 0.72) ?? sizes[sizes.length - 1];
      const image = await loader.loadAsync(`/plates/${this.name}-${size.w}.webp`);
      const map = new THREE.Texture(image);
      map.flipY = false;
      map.format = THREE.RedFormat;
      map.colorSpace = THREE.NoColorSpace;
      map.minFilter = THREE.LinearMipmapLinearFilter;
      map.anisotropy = 4;
      map.wrapS = THREE.RepeatWrapping;
      map.needsUpdate = true;
      renderer.initTexture(map);
      this.uniforms.uMap.value = map;
      this.uniforms.uInkV.value = size.ink;
      this.uniforms.uCoverV.value = size.cover ?? 1;
      this.uniforms.uPrinted.value = 1;
    })();
    // A failed download may be tried again when the reader comes by next time.
    this.loading.catch(() => (this.loading = undefined));
    return this.loading;
  }

  dispose() {
    (this.uniforms.uMap.value as THREE.Texture | null)?.dispose();
    this.mesh.material.dispose();
    this.mesh.geometry.dispose();
  }
}
