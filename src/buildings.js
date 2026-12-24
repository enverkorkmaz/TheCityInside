import * as THREE from "three";
import { pick } from "./i18n.js";
import { surface } from "./surface.js";
import { FLOOR, Kit, onWall, rng, shade } from "./kit.js";

const WARM = [0xffb45e, 0xffa347, 0xffcf92, 0xffbf73, 0xffe0b8, 0xff9a3c, 0xc4d8f0], DARK = 0x0a0f15;
const WALLS = [0x9c7462, 0x8d8b80, 0xb29a72, 0x7f858c, 0xa38380, 0x8a8f7c, 0xb8aa92];
const NEON = [0xff4a52, 0x8fd4ff, 0xffa63d, 0xfff0d8];
const lightMaterial = new THREE.MeshBasicMaterial({ vertexColors: true });
lightMaterial.color.setScalar(1.5);

// Height comes from the level, so it is earned and never shrinks. Memory decides how many windows are lit.
export function floors(p) {
  const up = (p.level ?? 1) - 1;
  return p.kind === "shop" ? 1 + Math.floor(up / 2) : p.kind === "hall" ? 3 : (p.kind === "flat" ? 3 : 4) + up;
}
export const litFor = (p) => !p.open ? 0 : p.kind === "hall" ? 0.8 : Math.min(0.95, Math.max(0.12, Math.sqrt(p.mb) / 42));

function sign(label, w, h, neon) {
  const c = document.createElement("canvas"), q = c.getContext("2d"), color = `#${neon.toString(16).padStart(6, "0")}`;
  c.height = 128; c.width = Math.round((128 * w) / h);
  q.fillStyle = "#0b1721"; q.fillRect(0, 0, c.width, 128);
  let size = 108;
  do { q.font = `700 ${size}px "Segoe UI", sans-serif`; size -= 4; } while (q.measureText(label).width > c.width * 0.9 && size > 20);
  q.textAlign = "center"; q.textBaseline = "middle"; q.fillStyle = color; q.shadowColor = color;
  q.shadowBlur = 26; q.fillText(label, c.width / 2, 68); q.shadowBlur = 8; q.fillText(label, c.width / 2, 68);
  q.shadowBlur = 0; q.globalAlpha = 0.45; q.fillStyle = "#fff"; q.fillText(label, c.width / 2, 68);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map }));
}

export function building(p, slot, count) {
  const random = rng(p.id), index = Math.floor(random() * 60), { w, d } = slot, shop = p.kind === "shop";
  const h = shop ? 0.92 + (count - 1) * FLOOR : count * FLOOR + 0.08, b = { w, d }, neon = NEON[index % NEON.length];
  const wall = { mall: 0x56666c, office: 0x5a626e, hall: 0xb3a58a }[p.kind] ?? WALLS[index % WALLS.length];
  const body = new Kit(), light = new Kit(p.open ? null : DARK), blink = [], view = new THREE.Group(), signs = [];
  let chimney;

  if (p.kind === "hall") body.flood = (_, y) => { const v = Math.max(0, 0.85 - y * 0.2); return [v, v * 0.62, v * 0.3]; };
  const windows = (from, to, wide, gap, tall, base = 0) => {
    for (let side = 0; side < 4; side++) {
      const len = side % 2 ? d : w, n = Math.max(1, Math.floor((len - 0.2) / gap));
      for (let f = from; f < to; f++) for (let i = 0; i < n; i++) {
        const u = (i - (n - 1) / 2) * gap, v = base + f * FLOOR + 0.1;
        body.panel(b, side, u, v - 0.04, wide + 0.07, tall + 0.08, shade(wall, 0.45), 0.008);
        blink.push({ part: light.parts.length, need: random(), color: new THREE.Color(WARM[Math.floor(random() * WARM.length)]) });
        light.panel(b, side, u, v, wide, tall, DARK, 0.016);
      }
    }
  };
  const addSign = (width, height, v, side = 0, out = 0.03) => {
    const label = pick(p.name), s = sign(label.length > 18 ? `${label.slice(0, 17)}…` : label, width, height, neon);
    if (!p.open) s.material.color.setScalar(0.22);
    s.applyMatrix4(onWall(b, side, 0, v, out)); view.add(s); signs.push(s);
  };

  if (shop) {
    windows(0, count - 1, 0.25, 0.46, 0.25, 0.95);
    body.box(0, 0, 0, w, h, d, shade(wall, 0.85)).box(0, h, 0, w + 0.06, 0.05, d + 0.06, shade(wall, 0.55));
    light.panel(b, 0, -0.18, 0.06, w - 0.56, 0.38, 0xffd58c).panel(b, 1, 0, 0.2, d * 0.5, 0.26, 0xe8a85f).panel(b, 3, 0, 0.2, d * 0.5, 0.26, 0xe8a85f);
    body.panel(b, 0, w / 2 - 0.2, 0, 0.24, 0.42, 0x26414b).panel(b, 2, 0, 0, 0.3, 0.45, 0x26414b);
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Matrix4().makeRotationX(0.42).setPosition(-w / 2 + (i + 0.5) * (w / 6), 0.5, d / 2 + 0.19);
      body.add(new THREE.BoxGeometry(w / 6, 0.025, 0.42), i % 2 ? 0x6d675b : shade(neon, 0.2), m);
    }
    body.box(w * 0.2, h, -d * 0.2, 0.2, 0.32, 0.2, 0x6d7e84); chimney = [w * 0.2, h + 0.34, -d * 0.2];
    addSign(w - 0.04, 0.42, 0.79); if (slot.back) addSign(w - 0.04, 0.42, 0.7, 2);
  } else if (p.kind === "mall" || p.kind === "office") {
    const mall = p.kind === "mall";
    body.box(0, 0, 0, w, h, d, wall).box(0, h, 0, w - 0.6, 0.24, d - 0.6, shade(wall, 0.8)).box(0, h, 0, w + 0.04, 0.05, d + 0.04, shade(wall, 1.2));
    for (let side = 0; side < 4; side++) {
      const len = side % 2 ? d : w, n = Math.floor(len / 0.6);
      for (let i = 0; i < n; i++) light.panel(b, side, (i - (n - 1) / 2) * 0.6, 0.03, 0.53, 0.35, 0xffdc9a);
    }
    windows(1, count, mall ? 0.38 : 0.3, mall ? 0.5 : 0.42, 0.26);
    body.box(w * 0.18, h + 0.24, -d * 0.15, 0.42, 0.34, 0.42, 0x6d7578).box(-w * 0.25, h + 0.24, -d * 0.2, 0.3, 0.2, 0.5, 0x5c6467).box(-w * 0.05, h + 0.24, d * 0.1, 0.2, 0.16, 0.2, 0x7b8386).box(-w * 0.3, h + 0.24, 0.2, 0.02, 0.9, 0.02, 0x8d9698); chimney = [w * 0.18, h + 0.6, -d * 0.15];
    addSign(w - 0.1, 0.8, h - 0.44); addSign(w - 0.1, 0.8, h - 0.44, 2);
  } else if (p.kind === "hall") {
    body.box(0, 0, 0.05, w + 0.3, 0.12, d + 0.35, 0x8f8774).box(0, 0, 0, w, h, d, wall);
    windows(1, count, 0.2, 0.44, 0.28);
    for (const side of [0, 2]) for (let u = -w / 2 + 0.22; u < w / 2; u += 0.44) body.panel(b, side, u - 0.12, 0.12, 0.07, h - 0.22, 0xe0d4ba, 0.03);
    light.panel(b, 0, 0, 0.12, 0.4, 0.36, 0xffd38a, 0.04);
    body.hip(0, h, 0, w, d, 0.34, 0x4d5c5c).box(0, h, 0, 0.8, 1.25, 0.8, 0xcfc1a2).hip(0, h + 1.25, 0, 0.8, 0.8, 0.5, 0x4d5c5c);
    const t = { w: 0.8, d: 0.8 };
    for (let side = 0; side < 4; side++) {
      light.add(new THREE.CircleGeometry(0.23, 20), 0xfff0c4, onWall(t, side, 0, h + 0.88, 0.012));
      light.add(new THREE.PlaneGeometry(0.03, 0.17), 0x3a2a20, onWall(t, side, 0, h + 0.95, 0.02)).add(new THREE.PlaneGeometry(0.12, 0.03), 0x3a2a20, onWall(t, side, 0.05, h + 0.87, 0.02));
    }
    chimney = [w * 0.38, h + 0.25, -d * 0.2]; addSign(2.6, 0.56, h + 0.27, 0, 0.06);
  } else {
    body.box(0, 0, 0, w, h, d, wall).box(0, h - 0.07, 0, w + 0.06, 0.07, d + 0.06, shade(wall, 1.25));
    body.panel(b, 0, 0, 0, w - 0.2, 0.36, 0x15242f); light.panel(b, 0, -0.25, 0.05, w * 0.55, 0.27, 0xffc878, 0.02);
    body.panel(b, 0, w / 2 - 0.36, 0, 0.27, 0.33, 0x7a4030, 0.02);
    windows(1, count, 0.25, 0.5, 0.25);
    if (count > 2) { // bay window
      const bh = (count - 1) * FLOOR - 0.1, bay = { w: w * 0.36, d: 0.3, y: FLOOR + 0.14, z: d / 2 + 0.15 };
      body.box(0, bay.y, bay.z, bay.w, bh - 0.06, bay.d, shade(wall, 1.15));
      for (let f = 0; f < count - 1; f++) light.panel(bay, 0, 0, f * FLOOR + 0.06, bay.w - 0.16, 0.24, random() < 0.75 ? 0xffd38a : DARK);
    }
    body.hip(0, h, 0, w, d, 0.52, 0x8e4a35).box(w * 0.2, h, -d * 0.2, 0.22, 0.68, 0.22, 0x8b5a48);
    for (let f = 1; f < count; f++) { // balconies and air conditioners
      if (random() < 0.75) for (const s of [1, 3]) { const x = (s === 1 ? 1 : -1) * (w / 2 + 0.13); body.box(x, f * FLOOR + 0.04, 0.25, 0.26, 0.03, 0.62, 0x9a958a).box(x + Math.sign(x) * 0.12, f * FLOOR + 0.07, 0.25, 0.015, 0.14, 0.62, 0x3b4046); }
      if (random() < 0.6) body.box((random() - 0.5) * w * 0.8, f * FLOOR + 0.02, -d / 2 - 0.05, 0.16, 0.12, 0.1, 0xb9bcb8);
    }
    chimney = [w * 0.2, h + 0.7, -d * 0.2]; addSign(w - 0.06, 0.44, FLOOR + 0.04, 0, 0.32); if (slot.back) addSign(w - 0.06, 0.44, FLOOR + 0.04, 2);
  }

  // what a building earns on the way up
  const level = p.level ?? 0, big = level && !shop;
  if (big && level >= 3) for (let side = 0; side < 4; side++) light.panel(b, side, 0, h - 0.045, (side % 2 ? d : w) + 0.08, 0.05, neon, 0.05);
  if (big && level >= 5) {
    body.box(-w / 2 + 0.25, h, d / 2 - 0.25, 0.05, 1.3, 0.05, 0xd8dcd8);
    light.add(new THREE.BoxGeometry(0.5, 0.3, 0.02), 0xff4d4d, new THREE.Matrix4().makeTranslation(-w / 2 + 0.52, h + 1.13, d / 2 - 0.25));
  }
  if (level >= 8) { // a golden statue for a hundred hours
    const sx = w / 2 + 0.08, sz = d / 2 + 0.2;
    body.box(sx, 0, sz, 0.34, 0.22, 0.34, 0xcfc6b0);
    light.tube(sx, 0.22, sz, 0.1, 0.06, 0.34, 0xffc93c, 10).add(new THREE.SphereGeometry(0.08, 10, 8).translate(sx, 0.63, sz), 0xffdd70);
  }

  const solid = body.mesh(surface());
  solid.castShadow = solid.receiveShadow = true;
  const glass = light.mesh(lightMaterial);
  view.add(solid, glass);
  const cx = slot.x + w / 2, cz = slot.z + d / 2;
  view.position.set(cx, slot.y, cz);
  const dark = new THREE.Color(DARK), color = glass.geometry.attributes.color;
  const set = (part, c) => { for (let i = 0; i < 6; i++) color.setXYZ(part * 6 + i, c.r, c.g, c.b); };
  let shown = -1;
  return {
    program: p, count, view, solid, signs, neon, w, d, h, shop,
    chimney: [cx + chimney[0], slot.y + chimney[1], cz + chimney[2]],
    dispose() {
      solid.geometry.dispose(); solid.material.dispose(); glass.geometry.dispose();
      for (const s of signs) { s.geometry.dispose(); s.material.map.dispose(); s.material.dispose(); }
    },
    setLit(share) {
      if (Math.abs(share - shown) < 0.03 && (share > 0) === (shown > 0)) return;
      shown = share;
      for (const one of blink) set(one.part, one.need < share ? one.color : dark);
      color.needsUpdate = true;
    },
    // somebody turns a light on or off; panels are six vertices each
    flicker() {
      if (!blink.length || !p.open) return;
      const one = blink[Math.floor(Math.random() * blink.length)];
      set(one.part, color.getX(one.part * 6) > 0.2 ? dark : one.color); color.needsUpdate = true;
    },
  };
}
