import { Container, Graphics, Sprite, Texture } from "pixi.js";
import { P, box, hip, panel, rng, shade } from "./iso.js";
import { building, glow } from "./buildings.js";

const W = 17.4, SHORE = 10.3, END = 14.2;
const TOP = 46, MID = 16;

function softDot() {
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const q = c.getContext("2d"), r = q.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, "#fff"); r.addColorStop(0.35, "#ffffff80"); r.addColorStop(1, "#fff0");
  q.fillStyle = r; q.fillRect(0, 0, 64, 64);
  return Texture.from(c);
}

const quad = (g, x, y, w, d, z, color, alpha = 1) => g.poly([P(x, y, z), P(x + w, y, z), P(x + w, y + d, z), P(x, y + d, z)]).fill({ color, alpha });

function ground() {
  const g = new Graphics(), random = rng("street");
  // diorama base
  box(g, { x: 0, y: 0, w: W, d: END, z: -44, h: 36 }, 0x1d4553, 0x14505f);
  for (let i = 0; i < 3; i++) panel(g, { x: 0, y: 0, w: W, d: END, z: -44, h: 36 }, "left", 0, 7 + i * 10, W, 1.5, 0x3f8792, 0.35);
  box(g, { x: 0, y: 0, w: W, d: SHORE, z: -44, h: 44 }, 0x4b4a4a, 0x36454d);
  // street and pavements
  quad(g, 0, 6.35, W, 1.15, 0.5, 0x24333d);
  for (const y of [6.72, 6.95]) quad(g, 0, y, W, 0.035, 0.8, 0x8ba0a3, 0.75);
  quad(g, 0, 9.45, W, 0.85, 0.5, 0x6b6a62);
  for (let i = 0; i < 44; i++) quad(g, i * 0.4, 9.45, 0.02, 0.85, 0.8, 0x474a48);
  // terraces
  box(g, { x: 0, y: 0, w: W, d: 6.25, z: 0, h: MID }, 0x6a6258, 0x46525a);
  box(g, { x: 0, y: 0, w: W, d: 3.25, z: MID, h: TOP - MID }, 0x716657, 0x4b565b);
  for (const [z, h, y] of [[0, MID, 6.25], [MID, TOP - MID, 3.25]]) for (let i = 0; i < 90; i++) {
    const b = { x: 0, y: 0, w: W, d: y, z, h };
    panel(g, b, "left", random() * (W - 0.4), random() * (h - 4), 0.3, 3, random() < 0.5 ? 0x867a68 : 0x594f47, 0.65);
  }
  // stairs
  for (let i = 0; i < 6; i++) box(g, { x: 8.55, y: 3.25 + i * 0.13, w: 0.55, d: 0.13, z: MID, h: (6 - i) * 5 }, 0xa39882);
  for (let i = 0; i < 4; i++) box(g, { x: 4.55, y: 6.25 + i * 0.1, w: 0.5, d: 0.1, z: 0, h: (4 - i) * 4 }, 0xa39882);
  // puddles
  for (let i = 0; i < 15; i++) {
    const p = P(random() * W, 6.5 + random() * 0.85, 1);
    g.ellipse(p.x, p.y, 7 + random() * 15, 3 + random() * 3).fill({ color: 0x5f8d99, alpha: 0.35 });
  }
  return g;
}

function round(g, x, y, z, r, h, color) {
  const a = P(x, y, z), n = 6;
  for (let i = 0; i < n; i++) g.rect(a.x - r + (i * 2 * r) / n, a.y - h, (2 * r) / n + 0.5, h).fill(shade(color, 1.1 - i * 0.12));
  g.ellipse(a.x, a.y, r, r / 2).fill(shade(color, 0.75));
  for (let i = 0; i < n; i++) g.rect(a.x - r + (i * 2 * r) / n, a.y - h, (2 * r) / n + 0.5, h - 1).fill(shade(color, 1.1 - i * 0.12));
  g.ellipse(a.x, a.y - h, r, r / 2).fill(shade(color, 1.2));
  return { x: a.x, y: a.y - h };
}

function cone(g, at, r, h, color) {
  g.poly([{ x: at.x - r, y: at.y }, { x: at.x, y: at.y - h }, { x: at.x + r * 0.25, y: at.y + r / 2 }]).fill(color);
  g.poly([{ x: at.x + r * 0.25, y: at.y + r / 2 }, { x: at.x, y: at.y - h }, { x: at.x + r, y: at.y }]).fill(shade(color, 0.65));
}

function galata() {
  const g = new Graphics();
  round(g, 10.3, 1.6, TOP, 34, 122, 0xb39a78);
  const a = P(10.3, 1.6, TOP);
  for (const h of [30, 58, 84]) for (const x of [-20, 0, 18]) g.roundRect(a.x + x - 3, a.y - h + 12 - Math.abs(x) * 0.3, 6, 11, 3).fill(0xffd080);
  const top = round(g, 10.3, 1.6, TOP + 118, 38, 9, 0xd0b88f);
  round(g, 10.3, 1.6, TOP + 127, 29, 20, 0xb39a78);
  for (let i = -2; i <= 2; i++) g.roundRect(top.x + i * 11 - 3, top.y - 13 + (4 - i * i) * 1.6, 6, 11, 3).fill(0xffdf9c);
  const c = P(10.3, 1.6, TOP + 147);
  cone(g, c, 33, 62, 0x4d7480);
  g.moveTo(c.x, c.y - 62).lineTo(c.x, c.y - 76).stroke({ width: 2, color: 0xe5c37b });
  return g;
}

function maidenTower() {
  const g = new Graphics(), x = 13.4, y = 12.6, z = -8, a = P(x, y, z);
  g.ellipse(a.x, a.y + 5, 60, 27).fill(0x3b555a).ellipse(a.x, a.y + 1, 54, 23).fill(0x78796d);
  const base = { x: x - 0.8, y: y - 0.55, w: 1.3, d: 1.1, z: z + 2, h: 21 };
  box(g, base, 0xd8c9aa);
  for (let i = 0; i < 3; i++) panel(g, base, "left", 0.15 + i * 0.4, 6, 0.2, 9, 0xffc872);
  hip(g, base, 10, 0xa4482f);
  const t = { x: x - 0.3, y: y - 0.4, w: 0.62, d: 0.62, z: z + 23, h: 40 };
  box(g, t, 0xe5d8bb);
  panel(g, t, "left", 0.2, 22, 0.22, 11, 0xffd58c);
  hip(g, t, 20, 0x4d7480);
  return { g, light: P(x, y, z + 88) };
}

function tree(g, x, y, z, s = 1) {
  const a = P(x, y, z);
  g.rect(a.x - 1.5, a.y - 12 * s, 3, 12 * s).fill(0x4a3429);
  g.circle(a.x - 4 * s, a.y - 16 * s, 8 * s).circle(a.x + 5 * s, a.y - 15 * s, 7 * s).fill(0x285a4f);
  g.circle(a.x - 1 * s, a.y - 21 * s, 8 * s).fill(0x3a7560);
}

function ferry() {
  const view = new Container(), g = new Graphics();
  const hull = [P(-1.5, 0.35), P(1.15, 0.35), P(1.7, 0), P(1.15, -0.35), P(-1.5, -0.35)];
  g.poly(hull.map((p) => ({ x: p.x, y: p.y + 3 }))).fill({ color: 0x9fd0d2, alpha: 0.4 });
  box(g, { x: -1.5, y: -0.35, w: 2.65, d: 0.7, z: 0, h: 10 }, 0x2a3f4b);
  g.poly([P(1.15, 0.35), P(1.7, 0), P(1.7, 0, 10), P(1.15, 0.35, 10)]).fill(0x223540);
  g.poly([P(1.15, 0.35, 10), P(1.7, 0, 10), P(1.15, -0.35, 10)]).fill(0x8c7658);
  const a = { x: -1.35, y: -0.27, w: 2.3, d: 0.54, z: 10, h: 12 }, b = { x: -1.05, y: -0.22, w: 1.7, d: 0.44, z: 22, h: 10 };
  for (const [q, n] of [[a, 7], [b, 5]]) {
    box(g, q, 0xe9e0ca);
    for (let i = 0; i < n; i++) panel(g, q, "left", 0.1 + i * 0.32, 3, 0.2, 6, 0xffc463);
  }
  const f = P(-0.3, 0, 32);
  g.rect(f.x - 5, f.y - 17, 10, 17).fill(0xd99a32).rect(f.x - 5, f.y - 17, 10, 5).fill(0x1c2a32);
  view.addChild(g);
  return { view, stack: { x: f.x, y: f.y - 18 } };
}

function tram() {
  const g = new Graphics(), b = { x: -0.85, y: -0.22, w: 1.7, d: 0.44, z: 3, h: 22 };
  box(g, { ...b, z: 1, h: 3 }, 0x1b1b1f);
  box(g, b, 0xc53a35, 0xe4d9c0);
  for (let i = 0; i < 4; i++) panel(g, b, "left", 0.12 + i * 0.39, 9, 0.28, 9, 0xffdc92);
  panel(g, b, "right", 0.07, 9, 0.3, 9, 0xffdc92);
  panel(g, b, "left", 0, 6, b.w, 1.5, 0xf0dfc0);
  const p = P(0, 0, 25);
  g.moveTo(p.x, p.y).lineTo(p.x - 7, p.y - 15).stroke({ width: 1.4, color: 0x9aa9ab });
  return g;
}

// Fixed addresses: upper terrace, big buildings. Everything else is a shop by the shore.
const SLOTS = {
  explorer: { x: 14.9, y: 0.6, w: 2.1, d: 1.9, z: TOP }, windows: { x: 5.3, y: 0.5, w: 3.8, d: 2, z: TOP },
  whatsapp: { x: 12.2, y: 0.6, w: 2.1, d: 1.9, z: TOP },
  chrome: { x: 0.5, y: 3.75, w: 3.7, d: 2.1, z: MID }, code: { x: 5.4, y: 3.85, w: 2.8, d: 2, z: MID },
  steam: { x: 9.3, y: 3.9, w: 2.2, d: 1.95, z: MID }, spotify: { x: 11.9, y: 3.9, w: 2.1, d: 1.95, z: MID },
  discord: { x: 14.5, y: 3.9, w: 2.3, d: 1.95, z: MID },
};

export function createScene(programs, onPick) {
  const world = new Container(), dot = softDot(), random = rng("city");
  const wet = new Container(), back = new Container(), street = new Container(), front = new Container(), sea = new Container(), air = new Container();
  for (const c of [wet, sea, air]) c.eventMode = "none";
  world.addChild(ground(), wet, back, street, front, sea, air);

  let shopX = 0.45;
  const list = programs.map((p, i) => {
    const slot = SLOTS[p.id] ?? { x: shopX, y: 7.75, w: 1.6, d: 1.35, z: 0 };
    if (!SLOTS[p.id]) shopX += 2.1;
    return building(p, slot, dot, i);
  });
  const tower = galata(); tower.eventMode = "none";
  const order = (b) => (b.box.z === TOP ? 0 : b.box.z === MID ? 100 : 200) + b.box.x;
  const items = [...list.filter((b) => b.box.z).map((b) => [order(b), b.view]), [9.2, tower]];
  items.sort((a, b) => a[0] - b[0]).forEach(([, v]) => back.addChild(v));
  list.filter((b) => !b.box.z).forEach((b) => front.addChild(b.view));

  // trees and street lamps
  const green = new Graphics(); green.eventMode = "none";
  for (const [x, y, z] of [[3.4, 0.7, TOP], [4.4, 1.4, TOP], [4.1, 2.6, TOP], [11.8, 2.9, TOP]]) tree(green, x, y, z, 1.1);
  back.addChildAt(green, back.children.indexOf(list.find((b) => b.program.id === "chrome").view));
  const lamps = new Graphics(); lamps.eventMode = "none";
  for (let x = 1; x < W; x += 2.6) {
    const a = P(x, 10.05, 0);
    lamps.rect(a.x - 1, a.y - 30, 2, 30).fill(0x20303a).circle(a.x, a.y - 31, 3).fill(0xffe5ad);
    wet.addChild(glow(dot, a, 0xffb558, 90, 42, 0.45));
    air.addChild(glow(dot, { x: a.x, y: a.y - 31 }, 0xffc168, 56, 56, 0.6));
  }
  front.addChild(lamps);

  // neon reflections on the wet street
  for (const b of list) {
    const at = P(b.box.x + b.box.w / 2, b.box.y + b.box.d + (b.box.z === TOP ? 0.4 : 0.75), b.box.z === TOP ? TOP : 0);
    wet.addChild(glow(dot, at, b.neon, b.box.w * 74, 56, 0.36));
  }

  // sea, clipped to its own shape
  const mask = new Graphics();
  mask.poly([P(0, SHORE, -8), P(W, SHORE, -8), P(W, END, -8), P(0, END, -8)]).fill(0xffffff);
  const water = new Container(); water.mask = mask;
  const waves = [];
  for (let i = 0; i < 95; i++) {
    const x = random() * W, y = SHORE + 0.15 + random() * (END - SHORE - 0.3), a = P(x, y, -8), warm = random() < 0.42 && y < 12.6;
    const s = new Graphics(), len = 5 + random() * 16;
    s.moveTo(-len, 0).lineTo(len, 0).stroke({ width: 1.3, color: warm ? 0xffbd6b : 0x69aeb4 });
    s.position.set(a.x, a.y); waves.push({ s, x: a.x, t: random() * 6 }); water.addChild(s);
  }
  for (const b of list.filter((q) => !q.box.z)) water.addChild(glow(dot, P(b.box.x + 1.6, 11.3, -8), b.neon, 46, 120, 0.32));
  const boat = ferry(), maiden = maidenTower();
  sea.addChild(mask, water, boat.view, maiden.g);
  const beacon = glow(dot, maiden.light, 0xff6a55, 60, 60, 0.7);
  air.addChild(beacon);

  const car = tram(); car.eventMode = "none"; street.addChild(car);
  const carGlow = glow(dot, { x: 0, y: 0 }, 0xffb45a, 130, 60, 0.4); street.addChildAt(carGlow, 0);

  // smoke
  const puffs = [], smoke = new Container(); air.addChild(smoke);
  const sources = list.filter((b) => b.program.cpu >= 1).map((b) => ({ at: () => b.chimney, rate: 0.12 + b.program.cpu * 0.13, size: 13 + Math.min(15, b.program.cpu), wait: random() }));
  sources.push({ at: () => ({ x: boat.view.x + boat.stack.x, y: boat.view.y + boat.stack.y }), rate: 1.3, size: 13, wait: 0 });
  for (let i = 0; i < 150; i++) {
    const s = new Sprite(dot); s.anchor.set(0.5); s.tint = 0xb9c6c8; s.visible = false;
    smoke.addChild(s); puffs.push({ s, life: 0, span: 1, size: 1, drift: 0 });
  }

  // gulls
  const gulls = Array.from({ length: 6 }, (_, i) => {
    const g = new Graphics(); air.addChild(g);
    return { g, cx: i < 3 ? P(10.3, 1.6).x : P(12, 12).x, cy: i < 3 ? P(10.3, 1.6, 200).y : P(12, 12, 90).y, r: 45 + random() * 60, a: random() * 6.28, v: 0.25 + random() * 0.2 };
  });

  let picked = null;
  for (const b of list) {
    b.body.on("pointerover", () => { b.body.tint = 0xffe0b8; });
    b.body.on("pointerout", () => { b.body.tint = picked === b ? 0xffe0b8 : 0xffffff; });
    b.body.on("pointertap", (e) => { e.stopPropagation(); select(b); });
  }
  function select(b) {
    if (picked) picked.body.tint = 0xffffff;
    picked = b; if (b) b.body.tint = 0xffe0b8;
    onPick(b?.program ?? null);
  }

  let time = 0;
  function update(dt) {
    time += dt;
    const bx = 2 + ((Math.sin(time * 0.05) + 1) / 2) * 7.8, bp = P(bx, 12.3, -8 + Math.sin(time * 1.3));
    boat.view.position.set(bp.x, bp.y);
    const lap = (time * 0.75) % 24 - 3, x = Math.max(0.9, Math.min(W - 0.9, lap)), cp = P(x, 6.86, 0);
    car.position.set(cp.x, cp.y); carGlow.position.set(cp.x, cp.y);
    car.alpha = Math.max(0, Math.min(1, lap + 0.4, W + 0.4 - lap)); carGlow.alpha = car.alpha * 0.4;
    for (const w of waves) { w.s.x = w.x + Math.sin(time * 0.7 + w.t) * 5; w.s.alpha = 0.25 + 0.4 * Math.abs(Math.sin(time * 0.6 + w.t)); }
    beacon.alpha = 0.25 + 0.6 * Math.max(0, Math.sin(time * 1.6));
    for (const src of sources) {
      src.wait -= dt * src.rate;
      if (src.wait > 0) continue;
      src.wait = 0.8 + random() * 0.4;
      const p = puffs.find((q) => q.life <= 0); if (!p) break;
      const a = src.at(); p.s.position.set(a.x, a.y); p.span = p.life = 3.2 + random() * 1.5; p.size = src.size; p.drift = 5 + random() * 8; p.s.visible = true;
    }
    for (const p of puffs) if (p.life > 0) {
      p.life -= dt; const k = 1 - p.life / p.span;
      p.s.x += p.drift * dt; p.s.y -= 15 * dt; p.s.width = p.s.height = p.size * (0.8 + k * 2.2);
      p.s.alpha = 0.5 * Math.min(1, k * 7) * (1 - k); if (p.life <= 0) p.s.visible = false;
    }
    for (const b of list) {
      if (b.random() < dt * 0.25 && b.blinks.length) { const w = b.blinks[Math.floor(b.random() * b.blinks.length)]; w.visible = !w.visible; }
      if (b.program.id === "nvidia" || b.program.id === "steam") { const on = Math.sin(time * 2.1 + b.box.x) > -0.93; for (const n of b.neonParts) n.visible = on; }
    }
    for (const q of gulls) {
      q.a += q.v * dt; const flap = Math.sin(time * 6 + q.r) * 3;
      q.g.clear().moveTo(-7, flap).quadraticCurveTo(-3, -3, 0, 0).quadraticCurveTo(3, -3, 7, flap).stroke({ width: 1.6, color: 0xe8e4d8 });
      q.g.position.set(q.cx + Math.cos(q.a) * q.r, q.cy + Math.sin(q.a) * q.r * 0.4);
    }
  }
  update(0);
  return { world, update, select };
}
