import * as THREE from "three";

/** One set of values shared by every engraving material, so a frame is written once. */
export function createHatchUniforms() {
  return {
    uPaper: { value: new THREE.Color() },
    uInk: { value: new THREE.Color() },
    uLight: { value: new THREE.Vector3(2.5, 3, 3) },
    uTime: { value: 0 },
    uGlow: { value: 0 },
    uDissolve: { value: 0 },
    uDpr: { value: 1 },
    uHeight: { value: 1 },
  };
}
export type HatchUniforms = ReturnType<typeof createHatchUniforms>;

const common = /* glsl */ `
uniform vec3 uPaper, uInk, uLight;
uniform float uTime, uGlow, uDissolve, uDpr, uHeight;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y);
}
`;

// Dissolving eats ruled bands, so the plate comes apart as strokes instead of fading.
const dissolveGlsl = /* glsl */ `
bool gone(vec3 p, float inked) {
  if (uDissolve <= 0.0) return false;
  float n = noise(p.xz * 7.0 + p.y * 3.0);
  float band = abs(fract(p.y * 13.0 + n * 0.35) - 0.5) * 2.0;
  float eaten = uDissolve * 1.7 - n * 0.6;
  if (band < eaten) return true;
  return inked < 0.5 && uDissolve * 1.6 > 0.4 + n;
}
`;

const vertexHead = /* glsl */ `
uniform float uHeight, uDpr;
#ifdef HULL
attribute vec3 hullNormal;
#else
attribute vec2 lc;
attribute float mat;
attribute vec2 dial;
#endif
varying vec3 vWorld, vNormal, vObj;
varying vec2 vLc, vDial;
varying float vMat, vPx;
`;

const vertexBody = /* glsl */ `
void main() {
  vec3 p = position;
  #ifdef HULL
  vec3 n = hullNormal;
  #else
  vec3 n = normal;
  vec2 c = lc;
  #endif
  #ifdef USE_INSTANCING
  mat3 im = mat3(instanceMatrix);
  vec3 sq = vec3(dot(im[0], im[0]), dot(im[1], im[1]), dot(im[2], im[2]));
  n = im * (n / sq);
  p = (instanceMatrix * vec4(p, 1.0)).xyz;
  #ifndef HULL
  c *= sqrt(sq.xy);
  #endif
  #endif
  vec4 world = modelMatrix * vec4(p, 1.0);
  vec3 wn = normalize(mat3(modelMatrix) * n);
  vec4 clip = projectionMatrix * viewMatrix * world;
  float perPx = 2.0 * clip.w / (projectionMatrix[1][1] * uHeight);
  #ifdef HULL
  world.xyz += wn * perPx * uDpr * 1.25;
  clip = projectionMatrix * viewMatrix * world;
  #else
  vLc = c;
  vDial = dial;
  vMat = mat;
  #endif
  vWorld = world.xyz;
  vNormal = wn;
  vObj = p;
  vPx = perPx / length(modelMatrix[0].xyz);
  gl_Position = clip;
}
`;

const solidFragment = /* glsl */ `
varying vec3 vWorld, vNormal, vObj;
varying vec2 vLc, vDial;
varying float vMat, vPx;

float stroke(float d, float half_, float fw) {
  return clamp((half_ - d) / fw + 0.5, 0.0, 1.0) * smoothstep(0.0, fw * 0.6, half_);
}

// Parallel cuts whose width is the tone. Two octaves trade width so spacing holds on screen.
float ruled(float c, float cov, float px, float spacing) {
  float l = log2(max(px * spacing * uDpr, 1e-6));
  float p = exp2(floor(l));
  float t = smoothstep(0.0, 1.0, fract(l));
  float fw = max(fwidth(c), 1e-6);
  float u = c / (2.0 * p);
  float even = abs(fract(u + 0.5) - 0.5) * 2.0 * p;
  float odd = abs(fract(u) - 0.5) * 2.0 * p;
  float ink = max(stroke(even, cov * p * (1.0 + t) * 0.5, fw), stroke(odd, cov * p * (1.0 - t) * 0.5, fw));
  return mix(ink, cov, smoothstep(0.45, 0.95, fw / p));
}

void main() {
  vec3 n = normalize(vNormal);
  if (!gl_FrontFacing) n = -n;
  vec3 v = normalize(cameraPosition - vWorld);
  vec3 toL = uLight - vWorld;
  float dist = length(toL);
  vec3 l = toL / dist;
  float fall = 1.0 / (1.0 + 0.012 * dist * dist);
  float diff = clamp((dot(n, l) + 0.15) / 1.15, 0.0, 1.0) * fall;
  float ndv = clamp(dot(n, v), 0.0, 1.0);
  float hl = max(dot(n, normalize(l + v)), 0.0);
  vec3 r = reflect(-v, n);
  float fill = 0.5 + 0.5 * n.y;
  // Light from behind, so dark woods still part from a dark ground.
  float rim = pow(1.0 - ndv, 3.0) * clamp(0.6 + n.y, 0.0, 1.0);

  int m = int(vMat + 0.5);
  float tone;
  float spacing = 4.2;
  if (m == 0) { // brass
    tone = 0.03 + 0.8 * pow(diff, 1.7) + 0.08 * fill + 0.85 * pow(hl, 26.0) + 0.32 * smoothstep(0.45, 0.75, r.y) + 0.3 * rim;
  } else if (m == 1) { // ebony
    tone = 0.01 + 0.17 * diff * diff + 0.02 * fill + 0.85 * pow(hl, 40.0) + 0.55 * rim;
    spacing = 4.0;
  } else if (m == 2 || m == 5) { // ivory, dial face
    tone = 0.56 + 0.38 * diff + 0.12 * fill + 0.3 * pow(hl, 20.0);
  } else if (m == 3) { // nickel
    tone = 0.26 + 0.55 * diff + 0.1 * fill + 0.8 * pow(hl, 20.0) + 0.35 * smoothstep(0.35, 0.7, r.y) - 0.25 * (1.0 - smoothstep(0.0, 0.25, abs(r.y + 0.1)));
  } else { // leather
    tone = 0.01 + 0.3 * diff * diff + 0.04 * fill + 0.45 * pow(hl, 14.0) + 0.6 * rim;
    spacing = 3.6;
  }
  float cov = clamp(1.0 - tone, 0.0, 1.0);

  float along = vLc.y;
  float line = vLc.x;
  // A hand never rules perfectly straight or keeps even pressure.
  line += (noise(vec2(along * 8.0, line * 6.0)) - 0.5) * vPx * 0.7 * uDpr;
  float press = 1.0 + (noise(vec2(along / (vPx * 14.0 * uDpr), line / (vPx * spacing * uDpr))) - 0.5) * 0.55 * (1.0 - cov);
  float c1 = clamp(cov * press, 0.0, 0.96);
  float ink;
  if (m == 6) {
    ink = 1.0;
  } else if (m == 5) {
    float rad = length(vDial);
    float fw = max(fwidth(rad), 1e-5);
    float ang = atan(vDial.x, vDial.y) / 6.2831853;
    float shade = clamp(cov * 0.9 - 0.06 + smoothstep(0.62, 1.0, rad) * 0.3 + smoothstep(0.56, 0.2, rad) * 0.14, 0.0, 0.8);
    ink = ruled(line, shade * 0.75, vPx, 4.0);
    float ten = abs(fract(ang * 10.0 + 0.5) - 0.5) / 10.0 * 6.2831853 * rad;
    float ticks = stroke(ten, 0.04, fw) * step(0.6, rad) * step(rad, 0.86);
    float ring = max(stroke(abs(rad - 0.9), 0.035, fw), stroke(abs(rad - 0.56), 0.016, fw));
    ink = max(ink, max(max(ticks, ring), stroke(0.13 - rad, 0.0, fw)));
  } else {
    ink = ruled(line, c1, vPx, spacing);
    // Leather: short stipple breaks the lit cuts, as a graver flicks them.
    if (m == 4 && cov < 0.82) ink *= step(0.24, noise(vec2(along, line) / (vPx * 2.6 * uDpr)));
    float deep = smoothstep(0.68, 0.94, cov);
    if (m != 2) ink = max(ink, ruled(along + line * 0.6, deep * 0.6, vPx, spacing * 1.05));
    ink = mix(ink, 1.0, smoothstep(0.9, 1.0, cov) * 0.85);
  }

  float edge = ndv / max(fwidth(ndv), 1e-4);
  float contour = (1.0 - smoothstep(0.7 * uDpr, 1.3 * uDpr, edge)) * (1.0 - smoothstep(0.25, 0.45, ndv));
  if (m != 1 && m != 4) ink = max(ink, contour);

  if (gone(vObj, ink)) discard;
  gl_FragColor = vec4(mix(uPaper, uInk, ink), 1.0);
}
`;

const hullFragment = /* glsl */ `
varying vec3 vObj;
void main() {
  if (gone(vObj, 1.0)) discard;
  gl_FragColor = vec4(uInk, 1.0);
}
`;

/** Opaque engraved surfaces. Geometry carries `lc` (line and cross coordinate), `mat` and `dial`. */
export function createSolidMaterial(uniforms: HatchUniforms) {
  return new THREE.ShaderMaterial({
    uniforms,
    vertexShader: vertexHead + vertexBody,
    fragmentShader: common + dissolveGlsl + solidFragment,
  });
}

/** The inked outline: back faces pushed out by a constant width on screen. */
export function createHullMaterial(uniforms: HatchUniforms) {
  return new THREE.ShaderMaterial({
    uniforms,
    defines: { HULL: "" },
    side: THREE.BackSide,
    vertexShader: vertexHead + vertexBody,
    fragmentShader: common + dissolveGlsl + hullFragment,
  });
}

// Each rod is a strip turned to the camera, so its cut edges stay crisp however thin it gets.
const quartzVertex = /* glsl */ `
uniform float uHeight, uDpr;
uniform vec3 uLight;
varying vec3 vObj;
varying float vSide, vAlong, vHalf, vLit, vSeed;
void main() {
  vec3 a = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  vec3 b = (modelMatrix * instanceMatrix * vec4(0.0, 1.0, 0.0, 1.0)).xyz;
  float radius = length(instanceMatrix[0].xyz) * length(modelMatrix[0].xyz);
  vec3 at = mix(a, b, position.y);
  vec3 view = normalize(cameraPosition - at);
  vec3 side = normalize(cross(b - a, view));
  float perPx = 2.0 * (projectionMatrix * viewMatrix * vec4(at, 1.0)).w / (projectionMatrix[1][1] * uHeight);
  float r = max(radius, perPx * uDpr * 1.9);
  vec3 world = at + side * position.x * r;
  vSide = position.x;
  vAlong = position.y * length(b - a);
  vHalf = r / perPx;
  vLit = dot(side, normalize(uLight - at));
  vSeed = float(gl_InstanceID);
  vObj = mix(instanceMatrix[3].xyz, (instanceMatrix * vec4(0.0, 1.0, 0.0, 1.0)).xyz, position.y) + position.x * 0.02;
  gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.0);
}
`;

const quartzFragment = /* glsl */ `
varying vec3 vObj;
varying float vSide, vAlong, vHalf, vLit, vSeed;
void main() {
  float s = abs(vSide);
  float px = (1.0 - s) * vHalf;
  float cut = 1.0 - smoothstep(uDpr * 0.9 - 0.5, uDpr * 0.9 + 0.5, px);
  float bright = (1.0 - smoothstep(uDpr * 2.3 - 0.5, uDpr * 2.3 + 0.5, px)) * (1.0 - cut);
  if (vSide * vLit < 0.0) bright *= 0.72;

  // A facet edge inside the crystal, broken as an engraver would leave it.
  float facet = 1.0 - smoothstep(0.3 * uDpr, 0.9 * uDpr, abs(vSide - sign(vLit) * 0.18) * vHalf);
  facet *= smoothstep(0.35, 0.6, noise(vec2(vAlong * 9.0, vSeed)));

  float twinkle = pow(noise(vec2(vAlong * 5.0 - uTime * 0.7 + vSeed * 3.1, uTime * 0.9 + vSeed)), 7.0) * 2.4;
  float body = 0.08 + 0.3 * uGlow + twinkle;
  float light = max(bright, max(facet, twinkle));
  float alpha = max(cut, max(light, clamp(body, 0.0, 0.9)));
  vec3 color = mix(uPaper, uInk, cut);
  if (gone(vObj, cut)) discard;
  gl_FragColor = vec4(color, alpha);
}
`;

/** Clear quartz rods. Instance matrices map y 0..1 to the rod and x scale to its radius. */
export function createQuartzMaterial(uniforms: HatchUniforms) {
  return new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: quartzVertex,
    fragmentShader: common + dissolveGlsl + quartzFragment,
  });
}
