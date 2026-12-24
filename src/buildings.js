import { Container, Graphics, Sprite, Text, Matrix } from "pixi.js";
import { P, U, box, hip, panel, rng, shade } from "./iso.js";
import { pick } from "./i18n.js";

const WARM = [0xffcf7a, 0xffb85c, 0xffe2a8, 0x9fe0dc];
const WALLS = [0xa8574a, 0x4f8288, 0xb98a4b, 0x6f7f96, 0x9c6a72, 0x5f8a6c];
const NEON = [0xff5a6e, 0x59e6e0, 0xffb347, 0x8df0a0];
const FLOOR = 17;

export const floors = (p) => p.kind === "shop" ? 1 : p.kind === "hall" ? 3 : Math.max(2, Math.min(11, Math.round(Math.sqrt(p.mb) / 5.8)));

export function glow(texture, at, color, w, h, alpha) {
  const s = new Sprite(texture);
  s.anchor.set(0.5); s.position.set(at.x, at.y); s.width = w; s.height = h;
  s.tint = color; s.alpha = alpha; s.blendMode = "add"; s.eventMode = "none";
  return s;
}

function sign(label, b, v, color, size, side = "left") {
  const t = new Text({ text: label, resolution: 3, style: { fontFamily: "Segoe UI, sans-serif", fontWeight: "700", fontSize: size, fill: shade(color, 1.25), dropShadow: { color, blur: 6, distance: 0, alpha: 0.9 } } });
  t.anchor.set(0.5);
  const length = side === "left" ? b.w : b.d, fit = Math.min(1, (length * U * 0.86) / t.width);
  const at = side === "left" ? P(b.x + b.w / 2, b.y + b.d, b.z + v) : P(b.x + b.w, b.y + b.d / 2, b.z + v);
  t.setFromMatrix(new Matrix(fit, side === "left" ? fit / 2 : -fit / 2, 0, fit, at.x, at.y));
  t.eventMode = "none";
  return t;
}

function windows(g, b, random, { from = 0, count, wide = 0.26, gap = 0.5, tall = 9, lit = 0.55 }) {
  const spots = [];
  for (const side of ["left", "right"]) {
    const len = side === "left" ? b.w : b.d, n = Math.max(1, Math.floor((len - 0.2) / gap)), pad = (len - n * gap + gap - wide) / 2;
    for (let f = from; f < count; f++) for (let i = 0; i < n; i++) {
      const u = pad + i * gap, v = f * FLOOR + 4, on = random() < lit, color = WARM[Math.floor(random() * WARM.length)];
      panel(g, b, side, u - 0.03, v - 1.5, wide + 0.06, tall + 3, 0x14222e, 0.75);
      panel(g, b, side, u, v, wide, tall, on ? (side === "left" ? color : shade(color, 0.82)) : 0x274250);
      if (on) panel(g, b, side, u + wide * (random() < 0.5 ? 0 : 0.6), v, wide * 0.3, tall, 0x8a4b32, 0.5);
      spots.push([side, u, v, wide, tall]);
    }
  }
  return spots;
}

function apartment(g, b, wall, random, count) {
  box(g, b, wall);
  // ground floor
  panel(g, b, "left", 0.12, 0, b.w - 0.24, 14, 0x15242f);
  panel(g, b, "left", 0.2, 2, b.w * 0.55, 10, 0xffc878);
  panel(g, b, "left", b.w - 0.55, 0, 0.3, 12, 0x6e3a2c);
  const spots = windows(g, b, random, { from: 1, count });
  // bay window
  if (count > 2) {
    const c = { x: b.x + b.w * 0.33, y: b.y + b.d, w: b.w * 0.36, d: 0.24, z: b.z + FLOOR, h: (count - 1) * FLOOR - 3 };
    box(g, c, shade(wall, 1.16));
    for (let f = 0; f < count - 1; f++) panel(g, c, "left", 0.09, f * FLOOR + 4, c.w - 0.18, 9, random() < 0.7 ? 0xffd38a : 0x274250);
  }
  panel(g, b, "left", 0, b.h - 3, b.w, 3, shade(wall, 1.3));
  panel(g, b, "right", 0, b.h - 3, b.d, 3, shade(wall, 0.9));
  hip(g, b, 17, 0xa4482f);
  const ch = { x: b.x + b.w * 0.68, y: b.y + b.d * 0.3, w: 0.24, d: 0.24, z: b.z + b.h + 5, h: 20 };
  box(g, ch, 0x8b5a48);
  return { spots, chimney: P(ch.x + 0.12, ch.y + 0.12, ch.z + ch.h) };
}

function tower(g, b, wall, random, count, mall) {
  box(g, b, wall);
  panel(g, b, "left", 0.15, 1, b.w - 0.3, 14, 0xffdc9a);
  panel(g, b, "right", 0.15, 1, b.d - 0.3, 14, 0xd9a862);
  for (let u = 0.6; u < b.w - 0.2; u += 0.6) panel(g, b, "left", u, 0, 0.05, 16, wall);
  const spots = windows(g, b, random, { from: 1, count, wide: mall ? 0.4 : 0.32, gap: mall ? 0.5 : 0.42, tall: 10, lit: mall ? 0.74 : 0.6 });
  const roof = { x: b.x + 0.3, y: b.y + 0.3, w: b.w - 0.6, d: b.d - 0.6, z: b.z + b.h, h: 9 };
  box(g, roof, shade(wall, 0.9));
  const ch = { x: b.x + b.w * 0.62, y: b.y + b.d * 0.35, w: 0.42, d: 0.42, z: roof.z + 9, h: 13 };
  box(g, ch, 0x7d8f94);
  return { spots, chimney: P(ch.x + 0.2, ch.y + 0.2, ch.z + ch.h) };
}

function townHall(g, b, random) {
  const stone = 0xb7a98c;
  box(g, { ...b, x: b.x - 0.15, y: b.y - 0.1, w: b.w + 0.3, d: b.d + 0.3, h: 5 }, 0x8f8774);
  box(g, b, stone);
  const spots = windows(g, b, random, { from: 1, count: 3, wide: 0.22, gap: 0.44, tall: 11, lit: 0.8 });
  for (let u = 0.2; u < b.w - 0.1; u += 0.44) panel(g, b, "left", u, 5, 0.1, b.h - 9, 0xd8cbb0);
  panel(g, b, "left", b.w / 2 - 0.2, 5, 0.4, 17, 0xffd38a);
  panel(g, b, "left", 0, b.h - 4, b.w, 4, 0xd8cbb0);
  hip(g, b, 9, 0x47706f);
  // clock tower
  const t = { x: b.x + b.w / 2 - 0.4, y: b.y + b.d / 2 - 0.4, w: 0.8, d: 0.8, z: b.z + b.h + 2, h: 44 };
  box(g, t, 0xc7b999);
  const f = P(t.x + 0.4, t.y + 0.8, t.z + 31);
  g.ellipse(f.x, f.y, 8, 9).fill(0xfff0c4).moveTo(f.x, f.y).lineTo(f.x, f.y - 6).moveTo(f.x, f.y).lineTo(f.x + 4, f.y + 3).stroke({ width: 1.4, color: 0x3a2a20 });
  hip(g, t, 19, 0x47706f);
  return { spots, chimney: P(b.x + b.w * 0.88, b.y + 0.4, b.z + b.h + 8) };
}

function shop(g, b, wall, color) {
  box(g, b, wall, shade(wall, 0.72));
  panel(g, b, "left", 0.1, 2, b.w - 0.5, 14, 0xffd58c);
  panel(g, b, "left", 0.55, 2, 0.05, 14, wall);
  panel(g, b, "left", b.w - 0.34, 0, 0.24, 15, 0x26414b);
  panel(g, b, "right", 0.3, 5, b.d - 0.6, 9, 0xd89a58);
  panel(g, b, "left", 0.04, 21, b.w - 0.08, 13, 0x101c26);
  // striped awning
  const n = 6, sw = b.w / n;
  for (let i = 0; i < n; i++) {
    const x = b.x + i * sw, y = b.y + b.d;
    g.poly([P(x, y, b.z + 20), P(x + sw, y, b.z + 20), P(x + sw, y + 0.42, b.z + 14), P(x, y + 0.42, b.z + 14)]).fill(i % 2 ? 0xf0dfc0 : color);
  }
  const ch = { x: b.x + b.w * 0.6, y: b.y + 0.3, w: 0.2, d: 0.2, z: b.z + b.h, h: 11 };
  box(g, ch, 0x6d7e84);
  return { spots: [], chimney: P(ch.x + 0.1, ch.y + 0.1, ch.z + 11) };
}

export function building(p, slot, texture, index) {
  const random = rng(p.id), count = floors(p), view = new Container(), g = new Graphics();
  const b = { ...slot, h: p.kind === "shop" ? 36 : count * FLOOR + 3 };
  const wall = WALLS[index % WALLS.length], neon = NEON[index % NEON.length];
  let made;
  if (p.kind === "mall") made = tower(g, b, 0x3d7480, random, count, true);
  else if (p.kind === "office") made = tower(g, b, 0x586b8c, random, count, false);
  else if (p.kind === "hall") made = townHall(g, b, random);
  else if (p.kind === "shop") made = shop(g, b, shade(wall, 0.85), neon);
  else made = apartment(g, b, wall, random, count);
  view.addChild(g);

  const neonParts = [];
  const add = (v, size) => {
    const at = P(b.x + b.w / 2, b.y + b.d, b.z + v), halo = glow(texture, at, neon, b.w * 46, 50, 0.42), text = sign(pick(p.name), b, v, neon, size);
    view.addChild(halo, text); neonParts.push(halo, text);
  };
  if (p.kind === "shop") add(27.5, 11);
  else if (p.kind !== "hall") {
    const high = p.kind !== "flat", v = high ? b.h - 14 : 19, tall = high ? 22 : 13;
    const plate = new Graphics();
    panel(plate, b, "left", 0.06, v - tall / 2, b.w - 0.12, tall, 0x0e1a24, 0.94);
    view.addChild(plate); add(v, high ? 21 : 12);
  } else { // rooftop sign, the facade is hidden behind the front row
    const plate = new Graphics();
    panel(plate, b, "left", 0.7, b.h + 1, b.w - 1.4, 18, 0x0e1a24, 0.94);
    view.addChild(plate); add(b.h + 10, 15);
  }

  // a few windows that switch on and off
  const blinks = [];
  if (p.kind !== "flat") for (let i = 0; i < Math.min(5, made.spots.length); i++) {
    const [side, u, v, w, h] = made.spots[Math.floor(random() * made.spots.length)];
    if (p.kind !== "hall" && v > b.h - 32) continue;
    const w1 = new Graphics();
    panel(w1, b, side, u, v, w, h, random() < 0.5 ? 0x274250 : 0xffe2a8);
    w1.eventMode = "none"; blinks.push(w1); view.addChildAt(w1, 1);
  }
  g.eventMode = "static"; g.cursor = "pointer";
  return { program: p, view, body: g, chimney: made.chimney, neonParts, blinks, neon, box: b, random };
}
