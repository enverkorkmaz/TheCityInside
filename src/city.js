import * as THREE from "three";
import { Dots, Kit, rng, shade } from "./kit.js";
import { building, floors } from "./buildings.js";

const D = 14.2, SHORE = 10.3, TOP = 1.18, MID = 0.41, SEA = -0.2, BASE = -1.13;
const LAND = 17.4, DISTRICT = 8.4; // the first neighbourhood, and how much land each new one adds
let W = LAND;

const HALL = { x: 5.3, z: 0.5, w: 3.8, d: 2, y: TOP };
const shopLot = (i) => ({ x: 0.45 + i * 2.1, z: 7.75, w: 1.6, d: 1.35, y: 0 });
const midLots = (width) => Math.floor((width - 0.6) / 3.35);
// Big lots in the order they are handed out: the main street first, then the upper terrace, one district at a time.
const BIG = [];
for (let k = 0; k < 3; k++) {
  const from = k ? midLots(LAND + DISTRICT * (k - 1)) : 0;
  for (let i = from; i < midLots(LAND + DISTRICT * k); i++) BIG.push({ k, x: 0.4 + i * 3.35, z: 3.8, room: 3.35, d: 2.05, y: MID });
  for (const x of k ? [0.5, 3.3, 6.1].map((v) => v + LAND + DISTRICT * (k - 1)) : [12.1, 14.8, 1.5]) BIG.push({ k, x, z: 0.6, room: 2.5, d: 1.9, y: TOP });
}
function bigLot(p) {
  const lot = BIG[p.lot], w = Math.min(lot.room - 0.3, { mall: 3.05, office: 2.8 }[p.kind] ?? 2.3);
  return { ...lot, w, x: lot.x + (lot.room - w) / 2 };
}
const slotOf = (p) => p.size === "hall" ? HALL : p.size === "shop" ? shopLot(p.lot) : bigLot(p);
export function widthFor(programs) {
  let k = 0;
  for (const p of programs) k = Math.max(k, p.size === "big" ? BIG[p.lot].k : p.size === "shop" ? Math.max(0, Math.ceil((p.lot - 7) / 4)) : 0);
  return LAND + DISTRICT * k;
}

function land(random) {
  const k = new Kit(), slab = (x, y, z, w, h, d, c) => k.box(x + w / 2, y, z + d / 2, w, h, d, c);
  slab(0, BASE, 0, W, -BASE, SHORE, 0x565049);
  slab(0, 0, 0, W, MID, 6.25, 0x6f7a7c); slab(0, MID, 0, W, TOP - MID, 3.25, 0x747d7b);
  slab(0, 0, 6.35, W, 0.012, 1.15, 0x33444e); slab(0, 0, 9.45, W, 0.03, 0.85, 0x8b877a);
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
  k.tube(gx, TOP, gz, 0.84, 0.76, 3.1, 0xbda47f, 24).tube(gx, TOP + 3.1, gz, 0.95, 0.95, 0.2, 0xd8c196, 24).tube(gx, TOP + 3.3, gz, 0.7, 0.7, 0.55, 0xb39a78, 24).tube(gx, TOP + 3.85, gz, 0.84, 0.02, 1.55, 0x54808d, 24).tube(gx, TOP + 5.35, gz, 0.03, 0.02, 0.4, 0xe5c37b, 6);
  // Maiden's Tower
  const [mx, mz] = [W - 4, 12.55];
  k.tube(mx, SEA - 0.1, mz, 1.35, 1.15, 0.24, 0x7c7c70, 14).box(mx, 0.02, mz, 1.35, 0.52, 1.05, 0xe0d2b4).hip(mx, 0.54, mz, 1.35, 1.05, 0.26, 0xb04c33).box(mx + 0.2, 0.5, mz, 0.6, 1.1, 0.6, 0xeadfc4).hip(mx + 0.2, 1.6, mz, 0.6, 0.6, 0.55, 0x54808d);
  for (const [x, z, s] of [[0.7, 0.8, 1.2], [0.8, 2.3, 0.9], [4.6, 0.8, 1.3], [4.5, 2.2, 1], [11.6, 2.8, 0.9]]) {
    const y = TOP;
    k.tube(x, y, z, 0.05, 0.04, 0.4 * s, 0x4a3429, 6);
    for (const [a, h, c, r] of [[-0.12, 0.5, 0x2e6558, 0.26], [0.13, 0.54, 0x33705f, 0.24], [0, 0.72, 0x43876b, 0.25]]) k.add(new THREE.IcosahedronGeometry(r * s, 1).translate(x + a * s, y + h * s, z + a * 0.6 * s), c);
  }
  for (let x = 1; x < W; x += 2.6) k.tube(x, 0, 10.05, 0.03, 0.02, 0.78, 0x20303a, 6);
  const mesh = k.mesh(new THREE.MeshLambertMaterial({ vertexColors: true }));
  mesh.castShadow = mesh.receiveShadow = true;

  const g = new Kit();
  for (let i = 0; i < 12; i++) for (const y of i % 2 ? [1.5, 2.6] : [0.8, 2.1]) {
    const a = (i / 12) * Math.PI * 2, r = 0.845 - (y / 3.1) * 0.08;
    g.add(new THREE.PlaneGeometry(0.13, 0.28), 0xffd080, new THREE.Matrix4().makeRotationY(a).setPosition(gx + Math.sin(a) * r, TOP + y, gz + Math.cos(a) * r));
    const s = 0.705; g.add(new THREE.PlaneGeometry(0.17, 0.3), 0xffdf9c, new THREE.Matrix4().makeRotationY(a).setPosition(gx + Math.sin(a) * s, TOP + 3.6, gz + Math.cos(a) * s));
  }
  for (let side = 0; side < 4; side++) {
    for (const u of [-0.32, 0, 0.32]) g.panel({ x: mx, z: mz, w: 1.35, d: 1.05 }, side, u, 0.18, 0.18, 0.22, 0xffc872);
    g.panel({ x: mx + 0.2, z: mz, w: 0.6, d: 0.6 }, side, 0, 1.2, 0.2, 0.26, 0xffd58c);
  }
  for (let x = 1; x < W; x += 2.6) g.add(new THREE.SphereGeometry(0.075, 8, 6).translate(x, 0.8, 10.05), 0xfff0c8);
  return [mesh, g.mesh(new THREE.MeshBasicMaterial({ vertexColors: true }))];
}

function water(time) {
  const g = new Kit();
  const w = W, d = D - SHORE, h = SEA - BASE;
  g.box(w / 2, BASE, SHORE + d / 2, w, h - 0.002, d - 0.002, 0x1c5563);
  const block = g.mesh(new THREE.MeshLambertMaterial({ vertexColors: true }));
  const top = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2).translate(w / 2, SEA, SHORE + d / 2), new THREE.ShaderMaterial({
    uniforms: { time },
    vertexShader: "varying vec2 p; void main(){ p = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `varying vec2 p; uniform float time;
      float hash(vec2 q){ return fract(sin(dot(q, vec2(41.3, 289.1))) * 43758.5); }
      float dash(vec2 q, float s){ q.x += sin(time * .5 + q.y * 3.) * .12; vec2 c = floor(q * vec2(1.1, 7.) * s); vec2 f = fract(q * vec2(1.1, 7.) * s);
        float r = hash(c); float l = .15 + r * .32; return step(.8, hash(c + 7.)) * smoothstep(l, l - .1, abs(f.x - .5)) * smoothstep(.2, .05, abs(f.y - .5)) * (.35 + .65 * abs(sin(time * .7 + r * 20.))); }
      void main(){ float shore = smoothstep(${(SHORE + 3).toFixed(1)}, ${SHORE.toFixed(1)}, p.y);
        vec3 c = mix(vec3(.018, .105, .145), vec3(.03, .16, .19), shore);
        c += dash(p, 1.) * mix(vec3(.06, .19, .21), vec3(.75, .42, .16), shore * step(.45, hash(floor(p * vec2(.9, 3.))))) + dash(p + 3.7, 1.7) * vec3(.03, .10, .12);
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  }));
  return [block, top];
}

function ferry() {
  const k = new Kit(), g = new Kit(), view = new THREE.Group();
  const hull = new THREE.Shape([[-1.5, -0.38], [1.1, -0.38], [1.75, 0], [1.1, 0.38], [-1.5, 0.38]].map((p) => new THREE.Vector2(...p)));
  k.add(new THREE.ExtrudeGeometry(hull, { depth: 0.3, bevelEnabled: false }).rotateX(-Math.PI / 2), 0x2f4654);
  k.box(-0.2, 0.3, 0, 2.3, 0.32, 0.58, 0xf0e8d4).box(-0.2, 0.62, 0, 1.7, 0.27, 0.46, 0xf0e8d4).box(-0.2, 0.89, 0, 1.85, 0.03, 0.56, 0xc9bfa7).tube(-0.35, 0.92, 0, 0.13, 0.12, 0.34, 0xe0a033, 12).tube(-0.35, 1.26, 0, 0.12, 0.12, 0.12, 0x1c2a32, 12);
  for (const side of [0, 2]) {
    for (let i = 0; i < 7; i++) g.panel({ x: -0.2, w: 2.3, d: 0.58 }, side, (i - 3) * 0.31, 0.39, 0.2, 0.15, 0xffc463);
    for (let i = 0; i < 5; i++) g.panel({ x: -0.2, w: 1.7, d: 0.46 }, side, (i - 2) * 0.31, 0.69, 0.2, 0.13, 0xffd890);
  }
  view.add(k.mesh(new THREE.MeshLambertMaterial({ vertexColors: true })), g.mesh(new THREE.MeshBasicMaterial({ vertexColors: true })));
  return view;
}

function tram() {
  const k = new Kit(), g = new Kit(), view = new THREE.Group(), b = { w: 1.7, d: 0.44 };
  k.box(0, 0.02, 0, 1.5, 0.08, 0.36, 0x1b1b1f).box(0, 0.09, 0, 1.7, 0.27, 0.44, 0xd2403a).box(0, 0.36, 0, 1.7, 0.2, 0.44, 0xf0e2c4).box(0, 0.56, 0, 1.6, 0.05, 0.38, 0xb03630);
  k.add(new THREE.BoxGeometry(0.02, 0.5, 0.02), 0x9aa9ab, new THREE.Matrix4().makeRotationZ(0.6).setPosition(0.12, 0.8, 0));
  for (const s of [0, 2]) for (let i = 0; i < 4; i++) g.panel(b, s, (i - 1.5) * 0.39, 0.37, 0.29, 0.16, 0xffdc92);
  for (const s of [1, 3]) g.panel(b, s, 0, 0.37, 0.32, 0.16, 0xffdc92).panel(b, s, 0, 0.16, 0.1, 0.1, 0xfff4d0);
  view.add(k.mesh(new THREE.MeshLambertMaterial({ vertexColors: true })), g.mesh(new THREE.MeshBasicMaterial({ vertexColors: true })));
  return view;
}

function rain(random, time) {
  const n = Math.round(24 * W), pos = new Float32Array(n * 6), end = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    const x = random() * (W + 13) - 6, y = random() * 14, z = random() * 28 - 6;
    pos.set([x, y, z, x, y, z], i * 6); end.set([0, 1], i * 2);
  }
  const g = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(pos, 3)).setAttribute("end", new THREE.BufferAttribute(end, 1));
  const m = new THREE.LineSegments(g, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { time },
    vertexShader: "attribute float end; uniform float time; void main(){ vec3 p = position; p.y = mod(p.y - time * 9., 14.) - 1. + end * .38; p.x += end * .04; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }",
    fragmentShader: "void main(){ gl_FragColor = vec4(.72, .86, .9, .26); }",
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
    spots.push([x, y + 0.035, z + b.d / 2 + (b.shop ? 0.6 : 0.22), b.w * 1.25, b.shop ? 1.7 : 1, b.neon, b.shop ? 0.5 : 0.4]);
    if (b.shop) spots.push([x, SEA + 0.02, 11.5, 1.1, 2.6, b.neon, 0.3]);
    else if (y === MID) spots.push([x, 0.04, 6.9, b.w * 1.2, 1.2, b.neon, 0.34]);
  }
  for (let x = 1; x < W; x += 2.6) spots.push([x, 0.045, 9.95, 2.3, 1.1, 0xffb558, 0.5], [x, SEA + 0.02, 11, 0.8, 1.6, 0xffb558, 0.35]);
  const pos = [], uv = [], col = [], color = new THREE.Color();
  for (const [x, y, z, w, d, hex, a] of spots) {
    color.set(hex).multiplyScalar(a);
    for (const [i, j] of [[0, 1], [1, 1], [1, 0], [0, 1], [1, 0], [0, 0]]) { pos.push(x + (i - 0.5) * w, y, z + (j - 0.5) * d); uv.push(i, j); col.push(color.r, color.g, color.b); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), vertexColors: true, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false }));
}

// People with umbrellas on the promenade
function crowd(random) {
  const n = Math.round(W * 0.9), umbrellas = [0xff5a6e, 0x59b8c4, 0xffb347, 0xf0e2c4, 0x7bc48c];
  const body = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.045, 0.13, 3, 6).translate(0, 0.12, 0), new THREE.MeshLambertMaterial({ color: 0x35424c }), n);
  const top = new THREE.InstancedMesh(new THREE.ConeGeometry(0.15, 0.09, 8).translate(0, 0.31, 0), new THREE.MeshLambertMaterial({ emissiveIntensity: 0.2 }), n);
  const people = Array.from({ length: n }, (_, i) => { top.setColorAt(i, new THREE.Color(umbrellas[i % 5])); return { x: random() * W, z: 9.55 + random() * 0.35, v: (0.18 + random() * 0.22) * (random() < 0.5 ? -1 : 1), t: random() * 6 }; });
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
    k.box(x + w / 2, y, z + d / 2, w, 0.03, d, 0x5d6a50);
    for (const px of [x, x + w]) for (const pz of [z, z + d]) k.box(px, y, pz, 0.06, 0.3, 0.06, 0xd9b36c);
    for (const pz of [z, z + d]) k.box(x + w / 2, y + 0.2, pz, w, 0.03, 0.02, 0xe8dcc0);
    for (const px of [x, x + w]) k.box(px, y + 0.2, z + d / 2, 0.02, 0.03, d, 0xe8dcc0);
  };
  BIG.forEach((l, i) => { if (LAND + DISTRICT * l.k <= W + 0.01 && !taken.has(`big${i}`)) plot(bigLot({ lot: i })); });
  for (let i = 0; shopLot(i).x + 1.6 < W && i < 12; i++) if (!taken.has(`shop${i}`)) plot(shopLot(i));
  if (!k.parts.length) return null;
  const m = k.mesh(new THREE.MeshLambertMaterial({ vertexColors: true }));
  m.receiveShadow = true;
  return m;
}

export function createCity(width) {
  W = width;
  const scene = new THREE.Scene(), random = rng("city"), time = { value: 0 };
  scene.add(new THREE.HemisphereLight(0xc3cfd2, 0x7a5a4c, 2.0));
  const moon = new THREE.DirectionalLight(0xffe9d2, 2.0), half = Math.hypot(W, D) / 2 + 2;
  moon.position.set(W / 2 - 7.7, 20, 24); moon.target.position.set(W / 2, 0, D / 2); moon.castShadow = true;
  Object.assign(moon.shadow.camera, { left: -half, right: half, top: 13, bottom: -13, near: 1, far: 60 });
  moon.shadow.mapSize.set(2048, 2048); moon.shadow.normalBias = 0.03;
  scene.add(moon, moon.target);

  const boat = ferry(), car = tram(), people = crowd(random), drops = rain(random, time);
  scene.add(...land(random), ...water(time), boat, car, ...people.meshes, drops);

  const lamps = Math.ceil((W - 1) / 2.6), LIGHTS = 40, glow = new Dots(LIGHTS + lamps + 2, THREE.AdditiveBlending);
  for (let i = 0; i < lamps; i++) glow.set(LIGHTS + i, 1 + i * 2.6, 0.8, 10.05, 1.5, 0xffc168, 0.55);
  const BEACON = LIGHTS + lamps, TRAM = BEACON + 1;
  const COUNT = 180, smoke = new Dots(COUNT, THREE.NormalBlending), puffs = Array.from({ length: COUNT }, () => ({ life: 0 }));
  const funnel = { at: () => [boat.position.x - 0.35, boat.position.y + 1.4, boat.position.z], cpu: 9, size: 0.4, wait: 0 };
  scene.add(glow.points, smoke.points);

  let list = [], extras = [], sources = [funnel], first = true;
  // Match the city to the latest reading. Only buildings that really changed are rebuilt. Returns true if the skyline changed.
  function setPrograms(programs, still) {
    let changed = false;
    const old = new Map(list.map((b) => [b.program.id, b]));
    list = programs.map((p) => {
      const was = old.get(p.id), count = floors(p, was?.count), look = `${p.size}${p.lot}${p.kind}${count}${p.open}`;
      old.delete(p.id);
      if (was?.look === look) { was.program = p; return was; }
      const b = building(p, slotOf(p), count); b.look = look; b.solid.userData.building = b; b.wait = was?.wait ?? random();
      // grow or shrink from the old height; a newcomer rises from the ground
      b.rise = first || still ? 1 : was && was.look.startsWith(`${p.size}${p.lot}`) ? was.h / b.h : 0.02;
      b.view.scale.y = b.rise; scene.add(b.view);
      if (was) { scene.remove(was.view); was.dispose(); }
      changed = true;
      return b;
    });
    for (const b of old.values()) { scene.remove(b.view); b.dispose(); changed = true; }
    if (changed) {
      for (const m of extras) { scene.remove(m); m.geometry.dispose(); m.material.map?.dispose(); m.material.dispose(); }
      extras = [reflections(list.filter((b) => b.program.open)), freeLots(programs)].filter(Boolean);
      scene.add(...extras);
      glow.tint.fill(0, 0, LIGHTS * 4);
    }
    sources = [funnel, ...list.filter((b) => b.program.open && b.program.cpu >= 0.3)];
    first = false;
    return changed;
  }

  const wing = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute([0, 0, -0.07, 0, 0, 0.07, 0.3, 0.02, 0], 3));
  const white = new THREE.MeshBasicMaterial({ color: 0xe8e4d8, side: THREE.DoubleSide });
  const gulls = Array.from({ length: 6 }, (_, i) => {
    const view = new THREE.Group(), a = new THREE.Mesh(wing, white), b = new THREE.Mesh(wing, white); b.rotation.y = Math.PI; view.add(a, b); scene.add(view);
    return { view, a, b, c: i < 3 ? [10.3, 5.6, 1.6] : [W - 5, 2.6, 12], r: 1.4 + random() * 1.5, t: random() * 6.28, v: 0.3 + random() * 0.25 };
  });

  // Returns true when a building has just finished moving and the shadows need a refresh.
  function update(dt) {
    let settled = false;
    const t = (time.value += dt);
    boat.position.set(2.2 + (Math.sin(t * 0.05) + 1) * ((W - 9.4) / 2), SEA - 0.06 + Math.sin(t * 1.3) * 0.025, 12.4);
    boat.rotation.set(Math.sin(t * 0.9) * 0.02, Math.cos(t * 0.05) < 0 ? Math.PI : 0, 0);
    const lap = (t * 0.75) % (W + 6.6) - 3, x = Math.max(0.9, Math.min(W - 0.9, lap)); car.position.set(x, 0.02, 6.86);
    car.visible = lap > 0.5 && lap < W - 0.5;
    glow.set(TRAM, x + 0.95, 0.25, 6.86, 1.3, 0xffd890, car.visible ? 0.5 : 0);
    glow.set(BEACON, W - 3.8, 2.2, 12.55, 1.6, 0xff6a55, 0.15 + 0.6 * Math.max(0, Math.sin(t * 1.6)));
    list.forEach((b, i) => {
      if (b.rise !== 1) { b.rise += (1 - b.rise) * Math.min(1, dt * 2.5); if (Math.abs(1 - b.rise) < 0.004) { b.rise = 1; settled = true; } b.view.scale.y = b.rise; }
      if (!b.program.open || i >= LIGHTS) return;
      const p = b.view.position, on = b.program.id !== "steam" || Math.sin(t * 2.1 + i) > -0.93;
      glow.set(i, p.x, p.y + (b.shop ? 0.74 : b.h > 2.2 ? b.h - 0.36 : 0.46) * b.rise, p.z + b.d / 2 + 0.35, b.shop ? 1.9 : 2.6, b.neon, on ? 0.3 : 0);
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
      smoke.set(i, p.x, p.y, p.z, p.size * (0.8 + k * 2.4), 0xb4c4ca, p.life > 0 ? 0.6 * Math.min(1, k * 7) * (1 - k) : 0);
    });
    smoke.update(); people.update(t, dt);
    for (const g of gulls) {
      g.t += g.v * dt; g.view.position.set(g.c[0] + Math.cos(g.t) * g.r, g.c[1] + Math.sin(g.t * 2) * 0.15, g.c[2] + Math.sin(g.t) * g.r);
      g.view.rotation.y = -g.t; const f = Math.sin(t * 6 + g.r * 9) * 0.45; g.a.rotation.z = f; g.b.rotation.z = f;
    }
    return settled;
  }
  // A busier computer gets heavier rain.
  const setLoad = (n) => drops.geometry.setDrawRange(0, 2 * Math.round((drops.geometry.attributes.end.count / 2) * Math.min(1, 0.15 + n * 0.0085)));
  function dispose() {
    scene.traverse((o) => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose?.(); if (o.isInstancedMesh) o.dispose(); });
    moon.dispose(); scene.background = null;
  }
  return { scene, setPrograms, setLoad, update, dispose, width: W, depth: D, get list() { return list; }, scales: [glow.scale, smoke.scale] };
}
