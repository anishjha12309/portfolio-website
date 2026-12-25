import * as THREE from "three";
import { eras, type Era } from "@/journey/palette";

/**
 * Screen space used by every flat layer: the viewport is 1 unit tall, centred on 0,
 * and `aspect` units wide. y points up.
 */
export const shared = {
  uAspect: { value: 1.6 },
  /** Viewport height in CSS px and device pixels per CSS px. */
  uHeight: { value: 900 },
  uDpr: { value: 1 },
  uTime: { value: 0 },
  /** Height of the navigation bar in CSS px. */
  uBar: { value: 64 },
  /** Day count. The fraction is the time of day: 0 sunrise, 0.25 noon, 0.5 sunset. */
  uPhase: { value: 0.25 },
  /** 0 separate days and nights, 1 days so fast they merge into twilight. */
  uMerge: { value: 0 },
  uDayPaper: { value: color("day", "paper") },
  uDayInk: { value: color("day", "ink") },
  uNightPaper: { value: color("night", "paper") },
  uNightInk: { value: color("night", "ink") },
  uTwiPaper: { value: color("twilight", "paper") },
  uTwiInk: { value: color("twilight", "ink") },
  /** Boxes cleared for text: centre x, centre y, half width, half height. */
  uQuiet: { value: [new THREE.Vector4(0, 9, 0, 0), new THREE.Vector4(0, 9, 0, 0)] },
  /** For each box: 0 clears to paper and 1 to ink, then how strongly it clears. */
  uQuietTone: { value: [new THREE.Vector2(), new THREE.Vector2()] },
  uLamp: { value: new THREE.Vector2(0, 0) },
  /** 0 the lamp has no effect, 1 only the lamp lights the scene. */
  uLampOn: { value: 0 },
};

export type Shared = typeof shared;

export function color(era: Era, part: "paper" | "ink") {
  return new THREE.Color(eras[era][part]);
}

/** GLSL shared by the flat layers. Expects `varying vec2 vP`, the screen position. */
export const glsl = /* glsl */ `
uniform float uAspect, uHeight, uDpr, uTime, uBar, uPhase, uMerge, uLampOn;
uniform vec3 uDayPaper, uDayInk, uNightPaper, uNightInk, uTwiPaper, uTwiInk;
uniform vec4 uQuiet[2];
uniform vec2 uLamp, uQuietTone[2];
varying vec2 vP;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

/** Night crosses the picture from left to right as a curved edge, the "black wing". */
float daylight(vec2 p) {
  float wing = uPhase - p.x / uAspect * 0.16 + p.y * p.y * 0.1;
  return smoothstep(-0.2, 0.2, sin(6.28318 * wing));
}
void era(vec2 p, out vec3 paper, out vec3 ink) {
  float d = daylight(p);
  paper = mix(mix(uNightPaper, uDayPaper, d), uTwiPaper, uMerge);
  ink = mix(mix(uNightInk, uDayInk, d), uTwiInk, uMerge);
}

/** Engraved lines: x runs across the lines in CSS px, c is how much of the paper they cover. */
float ruled(float x, float pitch, float c) {
  float v = x / pitch;
  float tri = abs(fract(v) - 0.5) * 2.0;
  float aa = 2.0 / (pitch * uDpr);
  return smoothstep(tri - aa, tri + aa, c * (1.0 + 2.0 * aa) - aa);
}

/** 1 inside an area cleared for text. It ends in ruled lines, like the edge of an engraver's vignette. */
float cleared(vec2 p, vec4 box, float strength) {
  vec2 d = abs(p - box.xy) - box.zw;
  float s = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
  float q = (1.0 - smoothstep(0.004, 0.07, s)) * strength;
  return q <= 0.0 ? 0.0 : ruled(p.y * uHeight + 2.5, 5.0, q);
}
float quiet(vec2 p) {
  return max(cleared(p, uQuiet[0], uQuietTone[0].y), cleared(p, uQuiet[1], uQuietTone[1].y));
}
/** Thins the ink under text, or thickens it to solid where the text is light. */
float hush(float c, vec2 p) {
  c = mix(c, uQuietTone[0].x, cleared(p, uQuiet[0], uQuietTone[0].y));
  return mix(c, uQuietTone[1].x, cleared(p, uQuiet[1], uQuietTone[1].y));
}

/** Reveals a layer line by line, spreading outwards from the machine. */
float reveal(vec2 p, float show) {
  if (show >= 1.0) return 1.0;
  float far = length(vec2(p.x / uAspect, p.y + 0.12)) * 1.15 + noise(p * 9.0) * 0.12;
  float local = clamp(show * 2.1 - far, 0.0, 1.0);
  return ruled(p.y * uHeight, 5.0, local);
}
`;

export const flatVertex = /* glsl */ `
varying vec2 vUv;
varying vec2 vP;
void main() {
  vUv = uv;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vP = w.xy;
  gl_Position = projectionMatrix * viewMatrix * w;
}
`;

export function flatMaterial(fragment: string, uniforms: Record<string, THREE.IUniform>) {
  return new THREE.ShaderMaterial({
    uniforms: { ...shared, ...uniforms },
    vertexShader: flatVertex,
    fragmentShader: `varying vec2 vUv;\n${glsl}\n${fragment}`,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
}
