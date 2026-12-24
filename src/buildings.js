import * as THREE from "three";
import { pick } from "./i18n.js";
import { FLOOR, Kit, onWall, rng, shade } from "./kit.js";

const WARM = [0xffcf7a, 0xffb85c, 0xffe2a8, 0x9fe0dc], DARK = 0x1d3441;
const WALLS = [0xb8604f, 0x55919a, 0xc59550, 0x7a8dab, 0xaf7480, 0x6a9a78];
const NEON = [0xff5a6e, 0x59e6e0, 0xffb347, 0x8df0a0];
const lightMaterial = new THREE.MeshBasicMaterial({ vertexColors: true });

// Height follows memory. A building keeps its height until the change is clear, so it does not jitter.
export function floors(p, current) {
  if (p.kind === "shop") return 1;
  if (p.kind === "hall") return 3;
  const want = Math.max(2, Math.min(11, Math.sqrt(p.mb) / 5.8));
  return current && Math.abs(want - current) < 0.8 ? current : Math.round(want);
}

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
  const h = shop ? 0.92 : count * FLOOR + 0.08, b = { w, d }, neon = NEON[index % NEON.length];
  const wall = { mall: 0x43808d, office: 0x62779c, hall: 0xc4b596 }[p.kind] ?? WALLS[index % WALLS.length];
  const body = new Kit(), light = new Kit(p.open ? null : DARK), blink = [], view = new THREE.Group(), signs = [];
  let chimney;

  const windows = (from, wide, gap, tall, lit) => {
    for (let side = 0; side < 4; side++) {
      const len = side % 2 ? d : w, n = Math.max(1, Math.floor((len - 0.2) / gap));
      for (let f = from; f < count; f++) for (let i = 0; i < n; i++) {
        const u = (i - (n - 1) / 2) * gap, v = f * FLOOR + 0.1, on = random() < lit;
        body.panel(b, side, u, v - 0.04, wide + 0.07, tall + 0.08, shade(wall, 0.45), 0.008);
        blink.push(light.parts.length);
        light.panel(b, side, u, v, wide, tall, on ? WARM[Math.floor(random() * 4)] : DARK, 0.016);
      }
    }
  };
  const addSign = (width, height, v, side = 0, out = 0.03) => {
    const label = pick(p.name), s = sign(label.length > 18 ? `${label.slice(0, 17)}…` : label, width, height, neon);
    if (!p.open) s.material.color.setScalar(0.22);
    s.applyMatrix4(onWall(b, side, 0, v, out)); view.add(s); signs.push(s);
  };

  if (shop) {
    body.box(0, 0, 0, w, h, d, shade(wall, 0.85)).box(0, h, 0, w + 0.06, 0.05, d + 0.06, shade(wall, 0.55));
    light.panel(b, 0, -0.18, 0.06, w - 0.56, 0.38, 0xffd58c).panel(b, 1, 0, 0.2, d * 0.5, 0.26, 0xe8a85f).panel(b, 3, 0, 0.2, d * 0.5, 0.26, 0xe8a85f);
    body.panel(b, 0, w / 2 - 0.2, 0, 0.24, 0.42, 0x26414b).panel(b, 2, 0, 0, 0.3, 0.45, 0x26414b);
    for (let i = 0; i < 6; i++) {
      const m = new THREE.Matrix4().makeRotationX(0.42).setPosition(-w / 2 + (i + 0.5) * (w / 6), 0.5, d / 2 + 0.19);
      body.add(new THREE.BoxGeometry(w / 6, 0.025, 0.42), i % 2 ? 0xf0dfc0 : neon, m);
    }
    body.box(w * 0.2, h, -d * 0.2, 0.2, 0.32, 0.2, 0x6d7e84); chimney = [w * 0.2, h + 0.34, -d * 0.2];
    addSign(w - 0.04, 0.42, 0.79);
  } else if (p.kind === "mall" || p.kind === "office") {
    const mall = p.kind === "mall";
    body.box(0, 0, 0, w, h, d, wall).box(0, h, 0, w - 0.6, 0.24, d - 0.6, shade(wall, 0.8)).box(0, h, 0, w + 0.04, 0.05, d + 0.04, shade(wall, 1.2));
    for (let side = 0; side < 4; side++) {
      const len = side % 2 ? d : w, n = Math.floor(len / 0.6);
      for (let i = 0; i < n; i++) light.panel(b, side, (i - (n - 1) / 2) * 0.6, 0.03, 0.53, 0.35, 0xffdc9a);
    }
    windows(1, mall ? 0.38 : 0.3, mall ? 0.5 : 0.42, 0.26, mall ? 0.74 : 0.6);
    body.box(w * 0.18, h + 0.24, -d * 0.15, 0.42, 0.34, 0.42, 0x7d8f94); chimney = [w * 0.18, h + 0.6, -d * 0.15];
    addSign(w - 0.1, 0.8, h - 0.44); addSign(w - 0.1, 0.8, h - 0.44, 2);
  } else if (p.kind === "hall") {
    body.box(0, 0, 0.05, w + 0.3, 0.12, d + 0.35, 0x8f8774).box(0, 0, 0, w, h, d, wall);
    windows(1, 0.2, 0.44, 0.28, 0.85);
    for (const side of [0, 2]) for (let u = -w / 2 + 0.22; u < w / 2; u += 0.44) body.panel(b, side, u - 0.12, 0.12, 0.07, h - 0.22, 0xe0d4ba, 0.03);
    light.panel(b, 0, 0, 0.12, 0.4, 0.36, 0xffd38a, 0.04);
    body.hip(0, h, 0, w, d, 0.34, 0x47706f).box(0, h, 0, 0.8, 1.25, 0.8, 0xcfc1a2).hip(0, h + 1.25, 0, 0.8, 0.8, 0.5, 0x47706f);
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
    windows(1, 0.25, 0.5, 0.25, 0.55);
    if (count > 2) { // bay window
      const bh = (count - 1) * FLOOR - 0.1, bay = { w: w * 0.36, d: 0.3, y: FLOOR + 0.14, z: d / 2 + 0.15 };
      body.box(0, bay.y, bay.z, bay.w, bh - 0.06, bay.d, shade(wall, 1.15));
      for (let f = 0; f < count - 1; f++) light.panel(bay, 0, 0, f * FLOOR + 0.06, bay.w - 0.16, 0.24, random() < 0.75 ? 0xffd38a : DARK);
    }
    body.hip(0, h, 0, w, d, 0.52, 0xb04c33).box(w * 0.2, h, -d * 0.2, 0.22, 0.68, 0.22, 0x8b5a48);
    chimney = [w * 0.2, h + 0.7, -d * 0.2]; addSign(w - 0.06, 0.44, FLOOR + 0.04, 0, 0.32);
  }

  const solid = body.mesh(new THREE.MeshLambertMaterial({ vertexColors: true }));
  solid.castShadow = solid.receiveShadow = true;
  const glass = light.mesh(lightMaterial);
  view.add(solid, glass);
  const cx = slot.x + w / 2, cz = slot.z + d / 2;
  view.position.set(cx, slot.y, cz);
  const warm = new THREE.Color(WARM[0]), dark = new THREE.Color(DARK);
  return {
    program: p, count, view, solid, signs, neon, w, d, h, shop,
    chimney: [cx + chimney[0], slot.y + chimney[1], cz + chimney[2]],
    dispose() {
      solid.geometry.dispose(); solid.material.dispose(); glass.geometry.dispose();
      for (const s of signs) { s.geometry.dispose(); s.material.map.dispose(); s.material.dispose(); }
    },
    // switch one window on or off; panels are six vertices each and windows sit after the ground-floor panels
    flicker() {
      if (!blink.length || !p.open) return;
      const part = blink[Math.floor(Math.random() * blink.length)], color = glass.geometry.attributes.color;
      const lit = color.getX(part * 6) > 0.2, c = lit ? dark : warm;
      for (let i = 0; i < 6; i++) color.setXYZ(part * 6 + i, c.r, c.g, c.b);
      color.needsUpdate = true;
    },
  };
}
