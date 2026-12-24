import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Dots, Kit } from "./kit.js";
import { grain, HAZE, haze, noise, surface } from "./surface.js";

const smooth = THREE.MathUtils.smoothstep;
// Shores curve away outside the living city, x 0 to 21.6
const outside = (x) => Math.max(0, -x, x - 21.6);
const europe = (x) => 10.3 + Math.sin(outside(x) * 0.09) * 2.2 - (x < 0 ? outside(x) * 0.05 : outside(x) * -0.06);
const asia = (x) => 20.3 + Math.sin(outside(x) * 0.07) * 2.6 + (x < 0 ? outside(x) * 0.1 : outside(x) * -0.02);
const hills = (x, z) => 0.5 + 0.3 * Math.sin(x * 0.11 + 1.3) + 0.3 * Math.cos(z * 0.13 + x * 0.05);
function height(x, z) {
  const e = europe(x) - z, a = z - asia(x);
  if (e > 0) return 0.41 * smooth(e, 3.9, 4.3) + 0.77 * smooth(e, 6.9, 7.3) + 5.5 * smooth(e, 10.5, 55) * hills(x, z);
  if (a > 0) return 0.3 * smooth(a, 4.5, 5) + 4.2 * smooth(a, 8.5, 55) * hills(x, z);
  return -0.6;
}

const MOSQUE = [4.5, -10];

function terrain() {
  const pos = [], index = [], color = [], tone = new THREE.Color();
  const patch = (x0, x1, near, away, nx, nz) => {
    const start = pos.length / 3;
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const x = x0 + ((x1 - x0) * i) / nx, v = j < 2 ? 0 : ((j - 1) / (nz - 1)) ** 1.6, z = near(x) + (away - near(x)) * v;
      pos.push(x, j ? height(x, z + Math.sign(away) * 0.001) : -0.6, z);
      tone.set(0x4a4a44).multiplyScalar(0.7 + 0.3 * hills(x, z)); color.push(tone.r, tone.g, tone.b);
    }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
      const a = start + j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1;
      index.push(...(away < 0 ? [a, b, c, b, d, c] : [a, c, b, b, c, d]));
    }
  };
  patch(-100, 0, europe, -100, 50, 46); patch(21.6, 122, europe, -100, 50, 46); patch(0, 21.6, () => 0, -100, 14, 40);
  patch(-100, 0, asia, 130, 50, 46); patch(21.6, 122, asia, 130, 50, 46); patch(0, 21.6, () => 28.4, 130, 14, 40);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(color, 3));
  g.setIndex(index); g.computeVertexNormals();
  return new THREE.Mesh(g, surface());
}

// The rest of the city: dark blocks with a few lit windows, one draw call per roof shape
function blocks(random, spots) {
  const list = [];
  for (let x = -78; x < 100; x += 1.4) for (let z = -72; z < 96; z += 1.4) {
    const px = x + random() * 0.4, pz = z + random() * 0.4, far = Math.hypot(px - 10.8, pz - 14.2);
    if (far > 82 || random() < 0.1 + far * 0.004 || Math.abs(px - 19.6) < 1.9) continue;
    if (px > -1.1 && px < 22.7 && pz > -0.9 && pz < 29.3) continue;
    const e = europe(px) - pz, a = pz - asia(px);
    if (Math.max(e, a) < 1.5 || Math.hypot(px - MOSQUE[0], pz - MOSQUE[1]) < 5) continue;
    const tall = e > 40 && random() < 0.16 ? 3 + random() * 4 : 0.55 + random() * (a > 0 ? 0.9 : 1.3);
    list.push([px, height(px, pz) - 0.25, pz, 0.7 + random() * 0.6, tall + 0.25, 0.7 + random() * 0.6, tall < 2 && random() < 0.6]);
    if (random() < 0.3) spots.push([px + 0.87, height(px + 0.87, pz) + 0.45, pz + (random() - 0.5), random()]);
  }
  const material = new THREE.ShaderMaterial({
    uniforms: { grain },
    vertexShader: `varying vec3 p, n, s; varying float id; void main(){
      s = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
      p = (instanceMatrix * vec4(position, 1.)).xyz; n = normal; id = fract(instanceMatrix[3].x * 7.31 + instanceMatrix[3].z * 3.17);
      gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader: `varying vec3 p, n, s; varying float id; ${noise}${haze} void main(){
      vec3 wall = mix(vec3(.030, .029, .030), vec3(.052, .043, .034), id), c;
      if (n.y > .2) c = (n.y < .97 ? vec3(.046, .024, .017) * (.8 + .5 * n.z) : mix(vec3(.030, .025, .022), vec3(.026, .028, .032), step(.6, id))) * (.7 + .6 * vnoise(p.xz * 6.));
      else {
        float u = abs(n.x) > .5 ? p.z : p.x; vec2 g = vec2(u * 4.6, p.y * 4.2), cell = floor(g), q = fract(g);
        float hit = step(.24, q.x) * step(q.x, .74) * step(.25, q.y) * step(q.y, .78), r = h21(cell + id * 91.);
        c = wall * (.75 + .5 * vnoise(vec2(u, p.y) * 5.)) * (n.z > .5 ? 1.25 : .85);
        vec3 lamp = mix(vec3(1., .52, .2), vec3(1., .78, .5), h21(cell + 3.)); if (h21(cell + 8.) > .9) lamp = vec3(.55, .75, 1.);
        c = mix(c, r < .04 + .3 * id * id ? lamp * (.35 + .75 * h21(cell + 5.)) : c * .45, hit);
      }
      gl_FragColor = vec4(inHaze(c, p), 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  });
  const flat = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), m = new THREE.Matrix4();
  const tiled = mergeGeometries([flat.toNonIndexed(), new THREE.ConeGeometry(0.78, 0.26, 4, 1, true).rotateY(Math.PI / 4).toNonIndexed().translate(0, 1.13, 0)]);
  tiled.computeVertexNormals();
  return [flat, tiled].map((shape, kind) => {
    const some = list.filter((b) => b[6] === Boolean(kind)), mesh = new THREE.InstancedMesh(shape, material, some.length);
    some.forEach(([x, y, z, w, h, d], i) => mesh.setMatrixAt(i, m.makeScale(w, h, d).setPosition(x, y, z)));
    mesh.frustumCulled = false;
    return mesh;
  });
}

// An imperial mosque on the European hill, floodlit in amber as in the real skyline
function mosque() {
  const k = new Kit(), stone = 0xbfae92, lead = 0x7f8a92, y = height(...MOSQUE) - 0.3;
  k.flood = (_, py) => { const v = 1.5 - (py - y) * 0.16; return [1.15 * v, 0.66 * v, 0.24 * v]; };
  k.box(0, 0, 0, 5, 1.7, 4.6, stone).box(0, 1.7, 0, 3.4, 0.8, 3.4, stone).tube(0, 2.5, 0, 1.4, 1.4, 0.4, stone, 24);
  const dome = (x, h, z, r) => k.add(new THREE.SphereGeometry(r, 24, 10, 0, 6.2832, 0, 1.5708).scale(1, 0.8, 1).translate(x, h, z), lead);
  dome(0, 2.9, 0, 1.42);
  for (const [a, b] of [[1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]]) dome(a, 1.75, b, 1.05);
  for (const a of [-2, 2]) for (const b of [-1.85, 1.85]) dome(a, 1.7, b, 0.45);
  for (const a of [-2.7, 2.7]) for (const b of [-2.5, 2.5]) {
    k.tube(a, 0, b, 0.17, 0.12, 5.4, stone, 10).tube(a, 5.4, b, 0.14, 0.01, 0.9, lead, 10);
    for (const h of [3.2, 4.4]) k.tube(a, h, b, 0.16, 0.22, 0.12, stone, 10);
  }
  const m = k.mesh(surface()); m.geometry.translate(MOSQUE[0], y, MOSQUE[1]);
  return m;
}

function sky() {
  return new THREE.Mesh(new THREE.SphereGeometry(400, 24, 16), new THREE.ShaderMaterial({
    uniforms: { grain },
    side: THREE.BackSide, depthWrite: false,
    vertexShader: "varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `varying vec3 d; ${noise} void main(){ vec3 v = normalize(d); float h = max(v.y, 0.);
      vec3 low = vec3(${HAZE.r.toFixed(4)}, ${HAZE.g.toFixed(4)}, ${HAZE.b.toFixed(4)});
      vec3 c = mix(low + vec3(.030, .017, .006) * smoothstep(.0, .08, h) * smoothstep(.35, .05, h), vec3(.0025, .0045, .010), smoothstep(.0, .55, h));
      c *= .75 + .5 * vnoise(v.xz / (h + .18) * 1.6); gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  }));
}

export function horizon(random) {
  const spots = [], far = blocks(random, spots), dots = new Dots(spots.length, THREE.AdditiveBlending);
  spots.forEach(([x, y, z, r], i) => {
    const fade = 1 - smooth(Math.hypot(x - 10.8, z - 14.2), 30, 88);
    dots.set(i, x, y, z, 0.55 + r * 0.5, r < 0.74 ? 0xff9a3c : r < 0.9 ? 0xffd9a8 : 0xd6e6ff, 0.75 * fade);
  });
  const heaven = sky();
  return { objects: [terrain(), ...far, mosque(), dots.points, heaven], scale: dots.scale, sky: heaven };
}
