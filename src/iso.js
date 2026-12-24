export const U = 32; // half the width of one tile
export const P = (x, y, z = 0) => ({ x: (x - y) * U, y: ((x + y) * U) / 2 - z });

export function shade(color, f) {
  const ch = (s) => Math.min(255, Math.round(((color >> s) & 255) * f));
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}

export function rng(text) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507) + 0x6d2b79f5;
    return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
  };
}

const poly = (g, pts, color, alpha = 1) => g.poly(pts).fill({ color, alpha });

// b: {x, y, w, d, z, h}. The "left" face looks at the sea, "right" looks right.
export function box(g, b, color, top = shade(color, 1.35)) {
  const { x, y, w, d, z, h } = b;
  poly(g, [P(x, y + d, z), P(x + w, y + d, z), P(x + w, y + d, z + h), P(x, y + d, z + h)], color);
  poly(g, [P(x + w, y + d, z), P(x + w, y, z), P(x + w, y, z + h), P(x + w, y + d, z + h)], shade(color, 0.66));
  poly(g, [P(x, y, z + h), P(x + w, y, z + h), P(x + w, y + d, z + h), P(x, y + d, z + h)], top);
}

// A rectangle on one face: u is horizontal (tiles), v is vertical (pixels)
export function panel(g, b, side, u, v, uw, vh, color, alpha = 1) {
  const at = (uu, vv) => side === "left" ? P(b.x + uu, b.y + b.d, b.z + vv) : P(b.x + b.w, b.y + b.d - uu, b.z + vv);
  poly(g, [at(u, v), at(u + uw, v), at(u + uw, v + vh), at(u, v + vh)], color, alpha);
}

export function hip(g, b, rise, color) {
  const { x, y, w, d } = b, z = b.z + b.h, o = 0.09;
  const L = P(x - o, y + d + o, z), T = P(x - o, y - o, z), R = P(x + w + o, y - o, z), B = P(x + w + o, y + d + o, z);
  const long = w >= d, r = Math.min(w, d) / 2;
  const a = long ? P(x + r, y + d / 2, z + rise) : P(x + w / 2, y + r, z + rise);
  const c = long ? P(x + w - r, y + d / 2, z + rise) : P(x + w / 2, y + d - r, z + rise);
  poly(g, [L, T, a, c], shade(color, 0.8));
  poly(g, [T, R, c, a], shade(color, 0.7));
  poly(g, long ? [L, B, c, a] : [L, B, c], color);
  poly(g, long ? [B, R, c] : [B, R, a, c], shade(color, 0.62));
}
