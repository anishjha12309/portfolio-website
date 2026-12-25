import * as THREE from "three";
import { flatMaterial } from "./common";

export const skyUniforms = {
  uHorizon: { value: -0.25 },
  /** Sun position and radius. */
  uSun: { value: new THREE.Vector3(0, 0.2, 0.05) },
  uMoon: { value: new THREE.Vector3(0, -2, 0.05) },
  /** 1 turns the sun into the great arch of light seen at full speed. */
  uArch: { value: 0 },
  /** Height of the arch, which sways between the solstices. */
  uSway: { value: 0.5 },
  /** 0 the sky of an ordinary day, 1 the black sky of the last beach. */
  uEnd: { value: 0 },
  uSnow: { value: 0 },
};

export function createSky() {
  const material = flatMaterial(
    /* glsl */ `
uniform float uHorizon, uArch, uSway, uEnd, uSnow;
uniform vec3 uSun, uMoon;

void main() {
  vec2 p = vP;
  vec3 paper, ink;
  era(p, paper, ink);
  float day = mix(daylight(p), 0.55, uMerge);
  float up = clamp((p.y - uHorizon) / (0.5 - uHorizon), 0.0, 1.0);

  // How much light reaches this part of the sky.
  float light = mix(0.46 - 0.26 * up, 1.0 - 0.5 * smoothstep(0.1, 1.0, up), day);
  light -= (noise(vec2(p.x * 1.6 + uPhase * 0.6, p.y * 7.0)) - 0.5) * 0.16;
  light = mix(light, 0.02 + 0.16 * (1.0 - up), uEnd);

  vec2 toSun = p - uSun.xy;
  float sun = length(toSun);
  float glow = exp(-max(sun - uSun.z, 0.0) * mix(5.5, 3.4, uEnd));
  float single = (1.0 - uArch);
  light += glow * single * mix(0.55 * day, 0.62, uEnd);
  float moon = length(p - uMoon.xy);
  light += exp(-max(moon - uMoon.z, 0.0) * 9.0) * 0.35 * (1.0 - day) * single;

  // The jerking sun becomes a streak of fire, a brilliant arch in space.
  vec2 e = vec2(p.x / (0.47 * uAspect), (p.y - uHorizon) / uSway);
  float arch = abs(length(e) - 1.0) * uSway;
  light += uArch * (smoothstep(0.05, 0.0, arch) + 0.35 * exp(-arch * 9.0));
  vec2 m = vec2(p.x / (0.4 * uAspect), (p.y - uHorizon) / (uSway * 0.78));
  light += uArch * 0.16 * smoothstep(0.03, 0.0, abs(length(m) - 1.0) * uSway) * (0.6 + 0.4 * noise(p * 14.0));

  float wobble = (noise(p * vec2(2.2, 5.0)) - 0.5) * 3.0;
  float c = ruled(p.y * uHeight + wobble, 5.0, clamp(1.0 - light, 0.0, 1.0));

  // Rays cut around the sun by day.
  float angle = atan(toSun.y, toSun.x);
  float reach = (sun - uSun.z * 1.35) / (uSun.z * 2.6);
  float ray = ruled(angle * 72.0 / 6.28318 * 5.0, 5.0, 0.5 * (1.0 - reach)) * step(0.0, reach) * step(reach, 1.0);
  float rays = single * day * (1.0 - uEnd);
  c = mix(c, max(c * smoothstep(0.0, 1.0, reach), ray), rays * step(reach, 1.0));

  // The sun's disc: clean paper with a cut rim. At the end it is a dull, ruled dome.
  float px = 1.0 / uHeight;
  float disc = single * smoothstep(px, -px, sun - uSun.z) * mix(step(0.02, day), 1.0, uEnd);
  float ember = ruled(p.y * uHeight + wobble * 0.5, 6.0, 0.34 * smoothstep(-0.2, 1.0, -toSun.y / uSun.z + 0.35) + 0.05);
  c = mix(c, uEnd * ember, disc);
  float rim = smoothstep(1.8 * px, 0.6 * px, abs(sun - uSun.z)) * single;
  c = max(c, rim * day * (1.0 - uEnd));

  // Stars, and the last snow.
  vec2 cell = floor(p * 46.0), at = fract(p * 46.0) - 0.5;
  float h = hash(cell);
  vec2 jitter = (vec2(hash(cell + 7.0), hash(cell + 13.0)) - 0.5) * 0.7;
  float night = (1.0 - day) * (1.0 - uMerge) + uEnd * 0.8;
  float star = step(0.93, h) * smoothstep(0.075 * (0.5 + hash(cell + 3.0)), 0.0, length(at - jitter)) * up * night;
  star *= step(uSun.z, sun);
  vec2 fall = p * 24.0 + vec2(sin(uTime * 0.2 + p.y * 5.0) * 0.4, uTime * 0.5);
  vec2 fc = floor(fall);
  float flake = step(0.9, hash(fc)) * smoothstep(0.11, 0.03, length(fract(fall) - 0.5 - (vec2(hash(fc + 5.0), hash(fc + 9.0)) - 0.5) * 0.6));

  // A clear strip along the top, where the page's navigation sits.
  float strip = smoothstep(0.5 - 96.0 * px, 0.5 - 40.0 * px, p.y) * 0.9;
  c = mix(c, step(day * (1.0 - uMerge) * (1.0 - uEnd), 0.5), strip);
  c = hush(c, p);
  vec3 spark = mix(paper, vec3(1.0), 0.65);
  float white = max(star, flake * uSnow) * (1.0 - quiet(p)) * (1.0 - strip);
  gl_FragColor = vec4(mix(mix(paper, ink, c), spark, white), 1.0);
}`,
    skyUniforms,
  );
  material.transparent = false;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
  mesh.renderOrder = 0;
  mesh.frustumCulled = false;
  return mesh;
}
