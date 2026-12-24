import * as THREE from "three";
import { rng } from "./kit.js";

// Street lamps stand every 2.6 units in long rows. Their light is computed in the shader, so hundreds of lamps cost one draw.
// Each row: z, height, and whether it is a warm white LED (the shore) or amber sodium (the back streets).
export const ROWS = [[10.05, 0.8, 1], [20.55, 0.8, 1], [7.6, 0.8, 0], [23.78, 0.8, 0], [2.95, 1.98, 0]];
export const HAZE = new THREE.Color(0x11151c);
const f = (n) => n.toFixed(3);

// Grain is drawn once into a small picture and only looked up afterwards; computing it per pixel cost most of the GPU time.
const dots = new Uint8Array(256 * 256 * 4), roll = rng("grain");
for (let i = 0; i < dots.length; i++) dots[i] = roll() * 255;
const picture = new THREE.DataTexture(dots, 256, 256);
Object.assign(picture, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, magFilter: THREE.LinearFilter, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, needsUpdate: true });
export const grain = { value: picture };
export const noise = `
uniform sampler2D grain;
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p){ return texture2D(grain, p / 256.).r; }
`;
export const haze = `
vec3 inHaze(vec3 c, vec3 p){ return mix(c, vec3(${f(HAZE.r)}, ${f(HAZE.g)}, ${f(HAZE.b)}), smoothstep(26., 92., length(p.xz - vec2(10.8, 14.2)))); }
`;
const lamps = `
vec3 lampLight(vec3 p, vec3 n){
  vec3 sum = vec3(0.); float x0 = 1. + 2.6 * floor((p.x - 1.) / 2.6);
  ${ROWS.map(([z, y, led]) => `if (abs(p.z - ${f(z)}) < 2.6) for (int k = 0; k < 2; k++) {
    vec3 l = vec3(x0 + 2.6 * float(k), ${f(y)}, ${f(z)}) - p; float d = dot(l, l);
    sum += ${led ? "vec3(1., .68, .38)" : "vec3(1., .47, .13)"} * max(dot(n, l) / sqrt(d) * .85 + .15, 0.) * smoothstep(6.8, 0., d) / (.22 + d * 1.5);
  }`).join("\n  ")}
  if (abs(p.x - 19.6) < 1.2 && p.y > 1.4) { // white lamps along both edges of the bridge
    float dz = fract((p.z + 23.) / 1.3 + .5) * 1.3 - .65;
    for (int k = 0; k < 2; k++) { vec3 l = vec3(18.95 + 1.3 * float(k) - p.x, .34, -dz); float d = dot(l, l); sum += vec3(.95, .82, .66) * max(n.y, .1) * .11 / (.12 + d * 2.); }
  }
  return sum;
}`;

// Every solid thing in the city shares this: plaster and stone grain, roof tiles, wet ground, lamp light and floodlights.
export function surface(options = {}) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, ...options });
  m.onBeforeCompile = (s) => {
    s.uniforms.grain = grain;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute vec3 flood; varying vec3 vFlood, vPlace, vFacing;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvFlood = flood; vPlace = (modelMatrix * vec4(position, 1.)).xyz; vFacing = normalize(mat3(modelMatrix) * normal);");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vFlood, vPlace, vFacing;${noise}${haze}${lamps}`)
      .replace("#include <color_fragment>", `#include <color_fragment>
        vec3 nn = normalize(vFacing); float side = abs(nn.x) > abs(nn.z) ? vPlace.z : vPlace.x;
        if (abs(nn.y) < .25) { // walls: patches, rain streaks, dirt near the ground
          float g = vnoise(vec2(side, vPlace.y) * 3.1) * .5 + vnoise(vec2(side, vPlace.y) * 11.) * .3 + vnoise(vec2(side * 15., vPlace.y * 1.3)) * .35;
          diffuseColor.rgb *= .58 + .62 * g;
        } else if (nn.y < .97) { // roof tiles
          float run = side * 13., row = vPlace.y * 22., soft = smoothstep(.7, .15, max(fwidth(run), fwidth(row)));
          diffuseColor.rgb *= (.72 + .4 * vnoise(vPlace.xz * 5.)) * mix(1., (.68 + .32 * abs(sin(run * 3.1416))) * (.8 + .2 * fract(row)), soft);
        } else diffuseColor.rgb *= .6 + .55 * vnoise(vPlace.xz * 2.3) * (.6 + .6 * vnoise(vPlace.xz * 17.));`)
      .replace("#include <opaque_fragment>", `outgoingLight += diffuseColor.rgb * (lampLight(vPlace, nn) * 2.3 + vFlood);
        outgoingLight = inHaze(outgoingLight, vPlace);
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => "city-surface";
  return m;
}
