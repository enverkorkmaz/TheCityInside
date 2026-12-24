import * as THREE from "three";
import { Dots, Kit, rng, shade } from "./kit.js";
import { horizon } from "./horizon.js";
import { grain, haze, noise, ROWS, surface } from "./surface.js";
import { building, floors, litFor } from "./buildings.js";

// Europe is z 0 to SHORE, then the strait, then Asia from FAR to D. The bridge crosses at x = BX.
const W = 21.6, D = 28.4, SHORE = 10.3, FAR = 20.3, BX = 19.6, PIER = 11;
const TOP = 1.18, MID = 0.41, HILL = 0.3, SEA = -0.2, BASE = -1.13;

const HALL = { x: 5.3, z: 0.5, w: 3.8, d: 2, y: TOP };
// Europe fills first. When it is full, newcomers cross the bridge.
const BIG = [
  ...[0, 1, 2, 3, 4].map((i) => ({ x: 0.4 + i * 3.35, z: 3.8, room: 3.35, d: 2.05, y: MID })),
  ...[12.1, 14.8, 1.5].map((x) => ({ x, z: 0.6, room: 2.5, d: 1.9, y: TOP })),
  ...[10.7, 14.05].map((x) => ({ x, z: 21.25, room: 3.35, d: 2.05, y: 0, back: true })),
  ...[0, 1, 2, 3, 4].map((i) => ({ x: 0.4 + i * 3.35, z: 25.5, room: 3.35, d: 2.05, y: HILL, back: true })),
];
const shopLot = (i) => i < 8 ? { x: 0.45 + i * 2.1, z: 7.75, w: 1.6, d: 1.35, y: 0 } : { x: 1.2 + (i - 8) * 2.25, z: 21.6, w: 1.6, d: 1.35, y: 0, back: true };
const SHOP_LOTS = 12;
function bigLot(p) {
  const lot = BIG[p.lot], w = Math.min(lot.room - 0.3, { mall: 3.05, office: 2.8 }[p.kind] ?? 2.3);
  return { ...lot, w, x: lot.x + (lot.room - w) / 2 };
}
const slotOf = (p) => p.size === "hall" ? HALL : p.size === "shop" ? shopLot(p.lot) : bigLot(p);
const deck = (z) => 2.15 + 0.5 * Math.max(0, 1 - ((z - D / 2) / (D / 2)) ** 2);
const LAMPS = [], ROW = 2.6;
for (const [z, y] of ROWS) for (let x = 1; x < W; x += ROW) if (Math.abs(x - 10.3) > 1 || y < 1) LAMPS.push([x, z, y]);

const glass = () => { const m = new THREE.MeshBasicMaterial({ vertexColors: true }); m.color.setScalar(1.6); return m; };
const MAIDEN = [3.6, 17.2];
function land(random) {
  const k = new Kit(), slab = (x, y, z, w, h, d, c) => k.box(x + w / 2, y, z + d / 2, w, h, d, c);
  slab(0, BASE, 0, W, -BASE, SHORE, 0x3c3a37);
  slab(0, 0, 0, W, MID, 6.25, 0x6a6964); slab(0, MID, 0, W, TOP - MID, 3.25, 0x6f6e68);
  slab(0, 0, 6.35, W, 0.012, 1.15, 0x35383b); slab(0, 0, 9.45, W, 0.03, 0.85, 0x8b877a);
  slab(0, BASE, FAR, W, -BASE, D - FAR, 0x4a4640); slab(0, 0, FAR, W, 0.03, 0.8, 0x8b877a); slab(0, 0, 23.9, W, 0.012, 1, 0x35383b); slab(0, 0, 25.05, W, HILL, D - 25.05, 0x565a4c);
  for (let i = 0; i < 22; i++) slab(0.2 + i, 0.012, 24.38, 0.5, 0.012, 0.05, 0xc9c5a8);
  for (const z of [6.72, 6.95]) slab(0, 0.012, z, W, 0.012, 0.04, 0xa9b9ba);
  for (let i = 1; i < W / 0.4; i++) slab(i * 0.4, 0.03, 9.45, 0.02, 0.004, 0.85, 0x57564f);
  // stone blocks in the retaining walls
  for (const [y, h, z] of [[0, MID, 6.25], [MID, TOP - MID, 3.25]]) {
    slab(0, y + h - 0.05, z - 0.12, W, 0.06, 0.16, 0xa09783);
    for (let i = 0; i < W * 4.6; i++) slab(random() * (W - 0.4), y + random() * (h - 0.16), z, 0.32, 0.08, 0.012, random() < 0.5 ? 0x8d8371 : 0x5d5850);
  }
  for (let i = 0; i < 6; i++) slab(10.3, MID, 3.25 + i * 0.13, 0.65, ((6 - i) * (TOP - MID)) / 6, 0.13, 0xb0a58f);
  for (let i = 0; i < 4; i++) slab(6.8, 0, 6.25 + i * 0.1, 0.65, ((4 - i) * MID) / 4, 0.1, 0xb0a58f);
  // Galata Tower
  const [gx, gz] = [10.3, 1.6];
  // lit as it really is: amber from below, a golden crown, a cool white cone
  k.flood = (_, y) => { const v = 1.5 * Math.exp(-(y - TOP) * 0.55) + 0.12; return [v, v * 0.56, v * 0.17]; };
  k.tube(gx, TOP, gz, 0.84, 0.76, 3.1, 0xa8957a, 28);
  k.flood = () => [1.9, 1.05, 0.34];
  k.tube(gx, TOP + 3.1, gz, 0.95, 0.95, 0.16, 0xc4ae88, 28).tube(gx, TOP + 3.26, gz, 0.7, 0.7, 0.6, 0xa8957a, 28);
  for (let i = 0; i < 14; i++) { const q = (i / 14) * Math.PI * 2; k.box(gx + Math.sin(q) * 0.88, TOP + 3.26, gz + Math.cos(q) * 0.88, 0.035, 0.2, 0.035, 0xb9a888); }
  k.flood = (_, y) => { const v = 1.5 - (y - TOP - 3.86) * 0.55; return [v * 0.6, v * 0.9, v * 1.1]; };
  k.tube(gx, TOP + 3.86, gz, 0.82, 0.02, 1.6, 0x7f8d96, 28).tube(gx, TOP + 5.4, gz, 0.03, 0.02, 0.45, 0xe5c37b, 6);
  k.flood = null;
  // Maiden's Tower
  const [mx, mz] = MAIDEN;
  k.tube(mx, SEA - 0.2, mz, 1.35, 1.15, 0.34, 0x5d5c55, 14);
  k.flood = (_, y) => { const v = 0.85 - y * 0.27; return [v * 0.92, v * 1.02, v * 1.05]; }; // cool white, as after the restoration
  k.box(mx, 0.12, mz, 1.35, 0.46, 1.05, 0xcfc8b8).box(mx + 0.2, 0.55, mz, 0.6, 1, 0.6, 0xd8d2c4).box(mx + 0.2, 1.55, mz, 0.74, 0.06, 0.74, 0xd8d2c4).tube(mx + 0.2, 1.6, mz, 0.24, 0.22, 0.34, 0xd8d2c4, 12);
  k.flood = () => [0.25, 0.32, 0.36];
  k.hip(mx, 0.58, mz, 1.35, 1.05, 0.22, 0x7a4a3a).add(new THREE.SphereGeometry(0.27, 14, 8, 0, 6.2832, 0, 1.5708).translate(mx + 0.2, 1.94, mz), 0x59656c).tube(mx + 0.2, 2.2, mz, 0.015, 0.01, 0.75, 0xc8ced2, 6);
  k.flood = null;
  const grove = [];
  for (const [z0, z1, n] of [[0.5, 5.9, 9], [8, 9.2, 3], [21.4, 23.5, 7], [25.4, 28, 9]]) for (let i = 0; i < n; i++) grove.push([(i % 2 ? 17.95 : 20.75) + random() * 0.5, z0 + random() * (z1 - z0), 0.7 + random() * 0.6]);
  for (const [x, z, s] of [[0.7, 0.8, 1.2], [0.8, 2.3, 0.9], [4.6, 0.8, 1.3], [4.5, 2.2, 1], [11.6, 2.8, 0.9], ...grove]) {
    const y = z < 3.2 ? TOP : z < 6.2 ? MID : z < 25 ? 0 : HILL;
    k.tube(x, y, z, 0.05, 0.04, 0.4 * s, 0x4a3429, 6);
    for (const [a, h, c, r] of [[-0.12, 0.5, 0x26392b, 0.26], [0.13, 0.54, 0x2b4030, 0.24], [0, 0.72, 0x344b36, 0.25]]) k.add(new THREE.IcosahedronGeometry(r * s, 1).translate(x + a * s, y + h * s, z + a * 0.6 * s), c);
  }
  for (const [x, z, y] of LAMPS) k.tube(x, y - 0.8, z, 0.025, 0.015, 0.78, 0x2a2e31, 6);
  // ferry piers
  for (const z of [SHORE + 0.33, FAR - 0.33]) {
    k.box(PIER, SEA - 0.25, z, 3, 0.3, 0.66, 0x8a6a48);
    for (let i = -2; i <= 2; i++) k.tube(PIER + i * 0.68, SEA - 0.4, z + (z < 15 ? 0.36 : -0.36), 0.05, 0.05, 0.62, 0x4f3a2a, 6);
    k.box(PIER, SEA + 0.05, z, 1.3, 0.5, 0.36, 0xe8dcc2).hip(PIER, SEA + 0.55, z, 1.3, 0.36, 0.22, 0x3f6f78);
  }
  const mesh = k.mesh(surface());
  mesh.castShadow = mesh.receiveShadow = true;

  const g = new Kit();
  for (let i = 0; i < 12; i++) for (const y of i % 2 ? [1.5, 2.6] : [0.8, 2.1]) {
    const a = (i / 12) * Math.PI * 2, r = 0.845 - (y / 3.1) * 0.08;
    g.add(new THREE.PlaneGeometry(0.13, 0.28), 0xffd080, new THREE.Matrix4().makeRotationY(a).setPosition(gx + Math.sin(a) * r, TOP + y, gz + Math.cos(a) * r));
    const s = 0.705; g.add(new THREE.PlaneGeometry(0.17, 0.3), 0xffdf9c, new THREE.Matrix4().makeRotationY(a).setPosition(gx + Math.sin(a) * s, TOP + 3.6, gz + Math.cos(a) * s));
  }
  for (let side = 0; side < 4; side++) {
    for (const u of [-0.32, 0, 0.32]) g.panel({ x: mx, z: mz, w: 1.35, d: 1.05 }, side, u, 0.18, 0.18, 0.22, 0xffc872);
    g.panel({ x: mx + 0.2, z: mz, w: 0.6, d: 0.6 }, side, 0, 1.1, 0.14, 0.24, 0xffc878);
  }
  for (const [x, z, y] of LAMPS) g.add(new THREE.SphereGeometry(0.05, 8, 6).translate(x, y, z), y < 1 && (z === ROWS[0][0] || z === ROWS[1][0]) ? 0xffe2b8 : 0xffb35c);
  for (const z of [SHORE + 0.33, FAR - 0.33]) for (const side of [0, 2]) for (const u of [-0.4, 0, 0.4]) g.panel({ x: PIER, z, w: 1.3, d: 0.36 }, side, u, SEA + 0.17, 0.26, 0.24, 0xffd58c);
  return [mesh, g.mesh(glass())];
}

// Dark water that mirrors the real shoreline. Each shore is photographed flat into a small picture,
// and every point of the water looks up what its reflected ray would hit, shaken by the waves.
const MIRROR = { x0: -45, x1: 65, high: 9 };
function water(time) {
  const shots = [0, 1].map(() => new THREE.WebGLRenderTarget(2048, 256, { type: THREE.HalfFloatType }));
  const cameras = shots.map((_, i) => {
    const half = (MIRROR.x1 - MIRROR.x0) / 2, c = new THREE.OrthographicCamera(-half, half, MIRROR.high, 0, 0.1, 30);
    c.position.set((MIRROR.x0 + MIRROR.x1) / 2, 0, i ? FAR - 1 : SHORE + 1); if (i) c.rotation.y = Math.PI;
    c.updateMatrixWorld(); return c;
  });
  const top = new THREE.Mesh(new THREE.PlaneGeometry(230, 60).rotateX(-Math.PI / 2).translate(10.8, SEA, 15.3), new THREE.ShaderMaterial({
    uniforms: { time, grain, near: { value: shots[0].texture }, far: { value: shots[1].texture } },
    vertexShader: "varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `varying vec3 p; uniform float time; uniform sampler2D near, far; ${noise}${haze}
      vec2 wave(vec2 q){ return texture2D(grain, q / 256.).gb - .5; }
      vec2 slope(vec2 q){ return wave(q * 1.7 + vec2(time * .22, time * .13)) * .16 + wave(q * 5.3 - vec2(time * .4, time * .25)) * .18 + wave(q * 15. + vec2(time * .9, -time * .7)) * .1; }
      vec3 mirror(vec3 r){ bool back = r.z < 0.; float t = ((back ? 9.6 : 21.) - p.z) / r.z; vec3 h = p + r * t;
        vec2 uv = vec2((h.x - ${MIRROR.x0.toFixed(1)}) / ${(MIRROR.x1 - MIRROR.x0).toFixed(1)}, h.y / ${MIRROR.high.toFixed(1)});
        vec3 sky = vec3(.012, .014, .018); if (t < 0. || uv.y > 1. || uv.y < 0.) return sky;
        return mix(sky, back ? texture2D(near, uv).rgb : texture2D(far, vec2(1. - uv.x, uv.y)).rgb, smoothstep(0., .25, uv.x) * smoothstep(1., .75, uv.x)); }
      void main(){
        vec3 v = normalize(p - cameraPosition); vec2 s = slope(p.xz); vec3 r = reflect(v, normalize(vec3(-s.x * .5, 1., -s.y)));
        vec3 m = vec3(0.); for (int i = 0; i < 4; i++) { float k = .42 + float(i) * .3; m += min(mirror(normalize(vec3(r.x, max(r.y * k, .01), r.z))), vec3(3.)); }
        float f = .34 + .66 * pow(1. - max(-v.y, 0.), 3.);
        vec3 c = vec3(.0035, .0085, .0125) + m * .25 * f * 1.35 + vec3(.010, .015, .020) * smoothstep(.02, .1, abs(s.y));
        gl_FragColor = vec4(inHaze(c, p), 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  return { top, shots, cameras };
}

function ferry() {
  const k = new Kit(), g = new Kit(), view = new THREE.Group();
  k.flood = () => [0.3, 0.27, 0.22]; // deck lights
  const hull = new THREE.Shape([[-1.5, -0.38], [1.1, -0.38], [1.75, 0], [1.1, 0.38], [-1.5, 0.38]].map((p) => new THREE.Vector2(...p)));
  k.add(new THREE.ExtrudeGeometry(hull, { depth: 0.3, bevelEnabled: false }).rotateX(-Math.PI / 2), 0x2f4654);
  k.box(-0.2, 0.3, 0, 2.3, 0.32, 0.58, 0xd9d6cc).box(-0.2, 0.62, 0, 1.7, 0.27, 0.46, 0xd9d6cc).box(-0.2, 0.89, 0, 1.85, 0.03, 0.56, 0xc9bfa7).tube(-0.35, 0.92, 0, 0.13, 0.12, 0.34, 0xe0a033, 12).tube(-0.35, 1.26, 0, 0.12, 0.12, 0.12, 0x1c2a32, 12);
  for (const side of [0, 2]) {
    for (let i = 0; i < 7; i++) g.panel({ x: -0.2, w: 2.3, d: 0.58 }, side, (i - 3) * 0.31, 0.39, 0.2, 0.15, 0xffc463);
    for (let i = 0; i < 5; i++) g.panel({ x: -0.2, w: 1.7, d: 0.46 }, side, (i - 2) * 0.31, 0.69, 0.2, 0.13, 0xffd890);
  }
  view.add(k.mesh(surface()), g.mesh(glass()));
  return view;
}

// The Bosphorus Bridge
const ROAD0 = -24, ROAD1 = 52;
function bridge() {
  const k = new Kit(), wide = 1.4, edge = [], under = [];
  for (let i = 0; i <= 90; i++) { const z = ROAD0 + (i / 90) * (ROAD1 - ROAD0); edge.push(new THREE.Vector2(z, deck(z))); under.unshift(new THREE.Vector2(z, deck(z) - 0.14)); }
  const side = new THREE.Matrix4().makeRotationY(-Math.PI / 2).setPosition(BX + wide / 2, 0, 0);
  k.add(new THREE.ExtrudeGeometry(new THREE.Shape([...edge, ...under]), { depth: wide, bevelEnabled: false }), 0x3b3f43, side);
  for (let z = ROAD0 + 0.5; z < ROAD1; z += 1) k.box(BX, deck(z), z, 0.02, 0.012, 0.4, 0xa9a79c).box(BX - wide / 2, deck(z), z, 0.03, 0.07, 1, 0x8c9396).box(BX + wide / 2, deck(z), z, 0.03, 0.07, 1, 0x8c9396);
  for (let z = ROAD0 + 1; z < ROAD1; z += 2.6) if (z < 9.5 || z > 21) k.box(BX, -0.5, z, 0.4, deck(z) + 0.4, 0.2, 0x6f7376);
  const near = SHORE + 0.5, far = FAR - 0.5, top = 5.9, lights = [], mid = (near + far) / 2, half = (far - near) / 2;
  const height = (z) => z < near ? THREE.MathUtils.lerp(deck(1), top, (z - 1) / (near - 1)) : z > far ? THREE.MathUtils.lerp(top, deck(D - 1), (z - far) / (D - 1 - far)) : deck(mid) + 0.22 + (top - deck(mid) - 0.22) * ((z - mid) / half) ** 2;
  const rod = (x, a, b, w, c) => { const from = new THREE.Vector3(x, ...a), to = new THREE.Vector3(x, ...b), way = to.clone().sub(from);
    k.add(new THREE.BoxGeometry(w, way.length(), w), c, new THREE.Matrix4().compose(from.clone().add(to).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), way.normalize()), new THREE.Vector3(1, 1, 1))); };
  for (const x of [BX - wide / 2 - 0.12, BX + wide / 2 + 0.12]) {
    const points = [];
    for (let i = 0; i <= 60; i++) { const z = 1 + (i / 60) * (D - 2); points.push(new THREE.Vector3(x, height(z), z)); }
    k.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 90, 0.028, 5), 0x9aa0a3);
    // the first bridge has slanted, zigzag hangers with cool white lights along them
    const n = 11, step = (far - near - 0.5) / n;
    for (let i = 0; i < n; i++) {
      const z = near + 0.25 + i * step, tip = z + step / 2;
      for (const foot of [z, z + step]) { rod(x, [deck(foot), foot], [height(tip), tip], 0.012, 0x9aa0a3); for (let j = 1; j <= 5; j++) { const u = j / 5; lights.push([x, deck(foot) + (height(tip) - deck(foot)) * u, foot + (tip - foot) * u, 0.17]); } }
    }
    for (let z = ROAD0 + 1; z < ROAD1; z += 1.3) { k.box(x, deck(z), z, 0.02, 0.34, 0.02, 0x7d8488); lights.push([x, deck(z) + 0.36, z, 0.36]); }
  }
  k.flood = () => [0.95, 0.045, 0.03]; // towers washed in red
  for (const z of [near, far]) {
    for (const x of [BX - wide / 2 - 0.12, BX + wide / 2 + 0.12]) k.box(x, SEA - 0.4, z, 0.2, top + 0.6, 0.26, 0xa8564c);
    for (const y of [top - 0.1, 4.2, 1.9]) k.box(BX, y, z, wide + 0.44, 0.2, 0.22, 0xa8564c);
  }
  const mesh = k.mesh(surface());
  mesh.castShadow = mesh.receiveShadow = true;
  return { mesh, lights };
}

function traffic(random) {
  const n = 40, paint = [0x7d2a26, 0xc9c6bd, 0x2d3a44, 0xd9a01f, 0x55595c], m = new THREE.Matrix4();
  const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.17, 0.13, 0.34).translate(0, 0.09, 0), new THREE.MeshLambertMaterial(), n);
  const cars = Array.from({ length: n }, (_, i) => { mesh.setColorAt(i, new THREE.Color(paint[Math.floor(random() * 5)])); return { z: ROAD0 + ((i >> 1) / (n / 2)) * (ROAD1 - ROAD0) + random() * 2, way: i % 2 ? 1 : -1 }; });
  mesh.frustumCulled = false;
  return { mesh, cars, move(step) {
    cars.forEach((c, i) => { c.z += c.way * step; if (c.z > ROAD1) c.z = ROAD0; else if (c.z < ROAD0) c.z = ROAD1; mesh.setMatrixAt(i, m.makeTranslation(BX + c.way * 0.34, deck(c.z), c.z)); });
    mesh.instanceMatrix.needsUpdate = true;
  } };
}

// Stands beside a building while it is going up
function crane(b) {
  const k = new Kit(), yellow = 0xffc23d, tall = b.h + 1.3, reach = b.w * 0.75 + 0.6, view = new THREE.Group(), jib = new THREE.Group();
  k.box(0, 0, 0, 0.45, 0.1, 0.45, 0x8d8371);
  for (const x of [-0.08, 0.08]) for (const z of [-0.08, 0.08]) k.box(x, 0, z, 0.03, tall, 0.03, yellow);
  for (let y = 0.3; y < tall; y += 0.3) k.box(0, y, 0, 0.2, 0.025, 0.2, yellow);
  const mast = k.mesh(surface());
  k.box(reach / 2 - 0.3, 0, 0, reach + 0.6, 0.06, 0.1, yellow).box(-0.5, -0.12, 0, 0.3, 0.24, 0.2, 0x77807f).box(0, 0, 0, 0.2, 0.28, 0.2, 0xf0e2c4);
  k.box(reach * 0.8, -0.7, 0, 0.012, 0.7, 0.012, 0xd6dee0).box(reach * 0.8, -0.86, 0, 0.3, 0.16, 0.2, 0xb8604f);
  jib.add(k.mesh(surface())); jib.position.y = tall; view.add(mast, jib);
  view.position.set(b.view.position.x - b.w / 2 - 0.12, b.view.position.y, b.view.position.z - b.d / 2 + 0.1);
  return { view, jib, dispose() { view.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); }); } };
}

function tram() {
  const k = new Kit(), g = new Kit(), view = new THREE.Group(), b = { w: 1.7, d: 0.44 };
  k.box(0, 0.02, 0, 1.5, 0.08, 0.36, 0x1b1b1f).box(0, 0.09, 0, 1.7, 0.27, 0.44, 0xd2403a).box(0, 0.36, 0, 1.7, 0.2, 0.44, 0xf0e2c4).box(0, 0.56, 0, 1.6, 0.05, 0.38, 0xb03630);
  k.add(new THREE.BoxGeometry(0.02, 0.5, 0.02), 0x9aa9ab, new THREE.Matrix4().makeRotationZ(0.6).setPosition(0.12, 0.8, 0));
  for (const s of [0, 2]) for (let i = 0; i < 4; i++) g.panel(b, s, (i - 1.5) * 0.39, 0.37, 0.29, 0.16, 0xffdc92);
  for (const s of [1, 3]) g.panel(b, s, 0, 0.37, 0.32, 0.16, 0xffdc92).panel(b, s, 0, 0.16, 0.1, 0.1, 0xfff4d0);
  view.add(k.mesh(surface()), g.mesh(glass()));
  return view;
}

function rain(random, time) {
  const n = Math.round(24 * W), pos = new Float32Array(n * 6), end = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    const x = random() * (W + 13) - 6, y = random() * 14, z = random() * (D + 13) - 6;
    pos.set([x, y, z, x, y, z], i * 6); end.set([0, 1], i * 2);
  }
  const g = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(pos, 3)).setAttribute("end", new THREE.BufferAttribute(end, 1));
  const m = new THREE.LineSegments(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { time },
    vertexShader: "attribute float end; uniform float time; void main(){ vec3 p = position; p.y = mod(p.y - time * 9., 14.) - 1. + end * .38; p.x += end * .04; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }",
    fragmentShader: "void main(){ gl_FragColor = vec4(.42, .47, .52, .16); }",
  }));
  m.frustumCulled = false;
  return m;
}

function reflections(list) {
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const q = c.getContext("2d"), r = q.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "#fff"); r.addColorStop(0.25, "#777"); r.addColorStop(0.6, "#1c1c1c"); r.addColorStop(1, "#000");
  q.fillStyle = r; q.fillRect(0, 0, 64, 64);
  const spots = [];
  for (const b of list) {
    const { x, y, z } = b.view.position;
    spots.push([x, y + 0.035, z + b.d / 2 + (b.shop ? 0.6 : 0.22), b.w * 1.25, b.shop ? 1.7 : 1, b.neon, b.shop ? 0.2 : 0.16]);
    if (y === MID) spots.push([x, 0.04, 6.9, b.w * 1.2, 1.2, b.neon, 0.12]);
  }
  const pos = [], uv = [], col = [], color = new THREE.Color();
  for (const [x, y, z, w, d, hex, a] of spots) {
    color.set(hex).multiplyScalar(a);
    for (const [i, j] of [[0, 1], [1, 1], [1, 0], [0, 1], [1, 0], [0, 0]]) { pos.push(x + (i - 0.5) * w, y, z + (j - 0.5) * d); uv.push(i, j); col.push(color.r, color.g, color.b); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
}

// People with umbrellas on both promenades
function crowd(random) {
  const n = 34, umbrellas = [0x7a2430, 0x23262b, 0x30465a, 0x8d8677, 0x1f2f2a];
  const body = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.045, 0.13, 3, 6).translate(0, 0.12, 0), new THREE.MeshLambertMaterial({ color: 0x35424c }), n);
  const top = new THREE.InstancedMesh(new THREE.ConeGeometry(0.15, 0.09, 8).translate(0, 0.31, 0), new THREE.MeshLambertMaterial({ emissiveIntensity: 0.2 }), n);
  const people = Array.from({ length: n }, (_, i) => { top.setColorAt(i, new THREE.Color(umbrellas[i % 5])); return { x: random() * W, z: (i % 2 ? 9.55 : 20.72) + random() * 0.3, v: (0.18 + random() * 0.22) * (random() < 0.5 ? -1 : 1), t: random() * 6 }; });
  body.frustumCulled = top.frustumCulled = false;
  const m = new THREE.Matrix4();
  return { meshes: [body, top], update(time, dt) {
    people.forEach((p, i) => {
      p.x += p.v * dt; if (p.x < 0.15 || p.x > W - 0.15) { p.v *= -1; p.x = Math.min(W - 0.15, Math.max(0.15, p.x)); }
      m.makeTranslation(p.x, 0.03 + Math.abs(Math.sin(time * 7 + p.t)) * 0.015, p.z); body.setMatrixAt(i, m); top.setMatrixAt(i, m);
    });
    body.instanceMatrix.needsUpdate = top.instanceMatrix.needsUpdate = true;
  } };
}

// Free lots, marked out and waiting for a program
function freeLots(programs) {
  const k = new Kit(), taken = new Set(programs.map((p) => `${p.size}${p.lot}`));
  const plot = ({ x, y, z, w, d }) => {
    k.box(x + w / 2, y, z + d / 2, w, 0.03, d, 0x4f4a3f);
    for (const px of [x, x + w]) for (const pz of [z, z + d]) k.box(px, y, pz, 0.06, 0.3, 0.06, 0x7a6a4c);
    for (const pz of [z, z + d]) k.box(x + w / 2, y + 0.2, pz, w, 0.03, 0.02, 0x8f897c);
    for (const px of [x, x + w]) k.box(px, y + 0.2, z + d / 2, 0.02, 0.03, d, 0x8f897c);
  };
  BIG.forEach((_, i) => { if (!taken.has(`big${i}`)) plot(bigLot({ lot: i })); });
  for (let i = 0; i < SHOP_LOTS; i++) if (!taken.has(`shop${i}`)) plot(shopLot(i));
  if (!k.parts.length) return null;
  const m = k.mesh(surface());
  m.receiveShadow = true;
  return m;
}

export function createCity() {
  const scene = new THREE.Scene(), random = rng("city"), time = { value: 0 };
  scene.add(new THREE.HemisphereLight(0x8496b4, 0x4a3524, 0.62));
  const moon = new THREE.DirectionalLight(0xa9bddd, 0.62), half = Math.hypot(W, D) / 2 + 1;
  moon.position.set(W / 2 - 9, 30, D / 2 + 22); moon.target.position.set(W / 2, 0, D / 2); moon.castShadow = true;
  Object.assign(moon.shadow.camera, { left: -half, right: half, top: half, bottom: -half, near: 1, far: 80 });
  moon.shadow.mapSize.set(3072, 3072); moon.shadow.normalBias = 0.03;
  scene.add(moon, moon.target);

  const sea = water(time), far = horizon(random);
  const boats = [ferry(), ferry()], span = bridge(), cars = traffic(random), car = tram(), people = crowd(random), drops = rain(random, time);
  scene.add(...land(random), sea.top, ...far.objects, ...boats, span.mesh, cars.mesh, car, ...people.meshes, drops);

  const LIGHTS = 32, BEACON = LIGHTS + LAMPS.length, TRAM = BEACON + 1, CARS = TRAM + 1, SPARKS = CARS + cars.cars.length, SPARK_COUNT = 60;
  const glow = new Dots(SPARKS + SPARK_COUNT, THREE.AdditiveBlending), string = new Dots(span.lights.length, THREE.AdditiveBlending);
  LAMPS.forEach(([x, z, y], i) => glow.set(LIGHTS + i, x, y, z, 1.25, z === ROWS[0][0] || z === ROWS[1][0] ? 0xffc88a : 0xff9a3c, 0.6));
  span.lights.forEach(([x, y, z, size], i) => string.set(i, x, y, z, size, size > 0.3 ? 0xfff0dc : 0xd3e6ff, 0.95));
  const sparks = Array.from({ length: SPARK_COUNT }, () => ({ life: 0 }));
  const COUNT = 180, smoke = new Dots(COUNT, THREE.NormalBlending), puffs = Array.from({ length: COUNT }, () => ({ life: 0 }));
  const funnels = boats.map((boat) => ({ at: () => [boat.position.x - Math.cos(boat.rotation.y) * 0.35, boat.position.y + 1.4, boat.position.z + Math.sin(boat.rotation.y) * 0.35], cpu: 8, size: 0.4, wait: 0 }));
  scene.add(glow.points, string.points, smoke.points);

  let jam = 1;
  function celebrate(b) {
    const p = b.view.position; let n = 0;
    for (const s of sparks) if (s.life <= 0 && n++ < 28) { const a = random() * 6.28, v = 0.8 + random() * 1.4; Object.assign(s, { x: p.x, y: p.y + b.h + 0.8, z: p.z, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: 1.2 + random() * 1.8, life: 1.6, color: n % 3 ? b.neon : 0xffe08a }); }
  }

  let list = [], extras = [], sources = funnels, first = true;
  // Match the city to the latest reading. Only buildings that really changed are rebuilt. Returns true if the skyline changed.
  function setPrograms(programs, still) {
    let changed = false;
    const old = new Map(list.map((b) => [b.program.id, b]));
    list = programs.map((p) => {
      const was = old.get(p.id), count = floors(p), look = `${p.size}${p.lot}${p.kind}${p.level}${p.open}`;
      old.delete(p.id);
      if (was?.look === look) { was.program = p; was.setLit(litFor(p)); return was; }
      const b = building(p, slotOf(p), count); b.look = look; b.solid.userData.building = b; b.wait = was?.wait ?? random();
      b.setLit(litFor(p)); b.rise = 1;
      const same = was && was.program.size === p.size, higher = same && p.level > was.program.level;
      if (!first && !still && (!same || higher || was.site)) { // newcomers and new levels are built by a crane
        const site = crane(b); scene.add(site.view);
        b.site = Object.assign(site, { t: 0, from: same ? Math.min(0.95, (was.h * was.rise) / b.h) : 0.02 }); b.rise = b.site.from;
      }
      b.view.scale.y = b.rise; scene.add(b.view);
      if (was?.site) { scene.remove(was.site.view); was.site.dispose(); }
      if (was) { scene.remove(was.view); was.dispose(); }
      changed = true;
      return b;
    });
    for (const b of old.values()) { if (b.site) { scene.remove(b.site.view); b.site.dispose(); } scene.remove(b.view); b.dispose(); changed = true; }
    if (changed) {
      for (const m of extras) { scene.remove(m); m.geometry.dispose(); m.material.map?.dispose(); m.material.dispose(); }
      extras = [reflections(list.filter((b) => b.program.open)), freeLots(programs)].filter(Boolean);
      scene.add(...extras);
      glow.tint.fill(0, 0, LIGHTS * 4);
    }
    sources = [...funnels, ...list.filter((b) => b.program.open && b.program.cpu >= 0.3)];
    first = false;
    return changed;
  }

  const wing = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute([0, 0, -0.07, 0, 0, 0.07, 0.3, 0.02, 0], 3));
  const white = new THREE.MeshBasicMaterial({ color: 0xe8e4d8, side: THREE.DoubleSide });
  const gulls = Array.from({ length: 6 }, (_, i) => {
    const view = new THREE.Group(), a = new THREE.Mesh(wing, white), b = new THREE.Mesh(wing, white); b.rotation.y = Math.PI; view.add(a, b); scene.add(view);
    return { view, a, b, boat: i < 3 ? null : boats[i % 2], c: [10.3, 5.6, 1.6], r: 1.4 + random() * 1.5, t: random() * 6.28, v: 0.3 + random() * 0.25 };
  });

  // Returns true when a building has just finished moving and the shadows need a refresh.
  function update(dt) {
    let settled = false;
    const t = (time.value += dt);
    boats.forEach((boat, i) => { // each ferry waits at a pier, crosses, waits, and comes back
      const leg = ((t + i * 20) % 40) / 20, half = Math.floor(leg), k = THREE.MathUtils.smootherstep(leg - half, 0.25, 1);
      const a = -Math.PI / 2 + (half + k) * Math.PI;
      boat.position.set(PIER + Math.cos(a) * 2.6, SEA - 0.06 + Math.sin(t * 1.3 + i) * 0.025, (SHORE + FAR) / 2 + Math.sin(a) * 3.9);
      boat.rotation.set(0, Math.atan2(-Math.cos(a) * 3.9, -Math.sin(a) * 2.6), Math.sin(t * 0.9 + i) * 0.012);
    });
    cars.move(dt * 1.5 * jam);
    cars.cars.forEach((c, i) => glow.set(CARS + i, BX + c.way * 0.34, deck(c.z) + 0.12, c.z + c.way * 0.2, 0.5, c.way > 0 ? 0xfff0c0 : 0xff5044, 0.6));
    sparks.forEach((s, i) => {
      if (s.life > 0) { s.life -= dt; s.vy -= 2.2 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; }
      glow.set(SPARKS + i, s.x ?? 0, s.y ?? 0, s.z ?? 0, 0.5, s.color ?? 0xffffff, Math.max(0, s.life ?? 0) * 0.6);
    });
    const lap = (t * 0.75) % (W + 6.6) - 3, x = Math.max(0.9, Math.min(W - 0.9, lap)); car.position.set(x, 0.02, 6.86);
    car.visible = lap > 0.5 && lap < W - 0.5;
    glow.set(TRAM, x + 0.95, 0.25, 6.86, 1.3, 0xffd890, car.visible ? 0.5 : 0);
    glow.set(BEACON, MAIDEN[0] + 0.2, 2.95, MAIDEN[1], 1.2, 0xff4030, 0.1 + 0.6 * Math.max(0, Math.sin(t * 1.6)));
    list.forEach((b, i) => {
      if (b.site) {
        const c = b.site; c.t = Math.min(1, c.t + dt / 12); c.jib.rotation.y = Math.sin(c.t * 14) * 1.3 - 0.3;
        b.rise = c.from + (1 - c.from) * THREE.MathUtils.smoothstep(c.t, 0.08, 0.92); b.view.scale.y = b.rise;
        if (c.t === 1) { scene.remove(c.view); c.dispose(); b.site = null; settled = true; celebrate(b); }
      }
      if (!b.program.open || i >= LIGHTS) return;
      const p = b.view.position, on = b.program.id !== "steam" || Math.sin(t * 2.1 + i) > -0.93;
      glow.set(i, p.x, p.y + (b.shop ? 0.74 : b.h > 2.2 ? b.h - 0.36 : 0.46) * b.rise, p.z + b.d / 2 + 0.35, b.shop ? 1.9 : 2.6, b.neon, on ? 0.2 : 0);
      for (const s of b.signs) s.material.color.setScalar(on ? 1 : 0.25);
      if (Math.random() < dt * 0.25) b.flicker();
    });
    glow.update();
    for (const s of sources) {
      const cpu = s.cpu ?? s.program.cpu;
      s.wait -= dt * (0.15 + Math.min(30, cpu) * 0.13); if (s.wait > 0) continue;
      s.wait = 0.8 + random() * 0.4;
      const p = puffs.find((q) => q.life <= 0); if (!p) break;
      const [px, py, pz] = s.at ? s.at() : s.chimney; Object.assign(p, { x: px, y: py, z: pz, size: s.size ?? 0.42 + Math.min(0.4, cpu * 0.025), life: 3.2 + random() * 1.5, drift: 0.12 + random() * 0.18 }); p.span = p.life;
    }
    puffs.forEach((p, i) => {
      if (p.life <= 0) return;
      p.life -= dt; p.x += p.drift * dt; p.y += 0.42 * dt; const k = 1 - p.life / p.span;
      smoke.set(i, p.x, p.y, p.z, p.size * (0.8 + k * 2.4), 0x4a5058, p.life > 0 ? 0.6 * Math.min(1, k * 7) * (1 - k) : 0);
    });
    smoke.update(); people.update(t, dt);
    for (const g of gulls) {
      if (g.boat) g.c = [g.boat.position.x, 1.9, g.boat.position.z];
      g.t += g.v * dt; g.view.position.set(g.c[0] + Math.cos(g.t) * g.r, g.c[1] + Math.sin(g.t * 2) * 0.15, g.c[2] + Math.sin(g.t) * g.r);
      g.view.rotation.y = -g.t; const f = Math.sin(t * 6 + g.r * 9) * 0.45; g.a.rotation.z = f; g.b.rotation.z = f;
    }
    return settled;
  }
  // A busier computer gets heavier rain.
  const setLoad = (n) => drops.geometry.setDrawRange(0, 2 * Math.round((drops.geometry.attributes.end.count / 2) * Math.min(1, 0.15 + n * 0.0085)));
  // A full memory jams the bridge.
  const setMemory = (n) => { jam = Math.min(1, Math.max(0.08, (97 - n) / 25)); };
  // Take the two shoreline pictures the water reflects
  function mirror(renderer) {
    const hidden = [sea.top, drops, smoke.points, far.sky], was = scene.background; for (const o of hidden) o.visible = false;
    scene.background = null;
    sea.cameras.forEach((c, i) => { renderer.setRenderTarget(sea.shots[i]); renderer.clear(); renderer.render(scene, c); });
    renderer.setRenderTarget(null); for (const o of hidden) o.visible = true; scene.background = was;
  }
  return { scene, mirror, setPrograms, setLoad, setMemory, update, width: W, depth: D, get list() { return list; }, scales: [glow.scale, string.scale, smoke.scale, far.scale] };
}
