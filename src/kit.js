import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export const FLOOR = 0.44;
export const shade = (hex, f) => new THREE.Color(hex).multiplyScalar(f).getHex();

export function rng(text) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507) + 0x6d2b79f5;
    return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
  };
}

const paint = new THREE.Color(), up = new THREE.Vector3(0, 1, 0);

// Collects coloured shapes and merges them, so a whole building is one draw call.
export class Kit {
  parts = [];
  // only: paint everything in this one colour (a closed building's windows)
  constructor(only = null) { this.only = only; }
  // flood(x, y, z) gives floodlight colour at a point, for monuments
  flood = null;
  add(geometry, color, matrix) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    if (!g.attributes.normal) g.computeVertexNormals();
    if (matrix) g.applyMatrix4(matrix);
    const n = g.attributes.position.count, data = new Float32Array(n * 3);
    paint.set(this.only ?? color);
    for (let i = 0; i < n; i++) paint.toArray(data, i * 3);
    g.setAttribute("color", new THREE.BufferAttribute(data, 3));
    const light = new Float32Array(n * 3), p = g.attributes.position;
    if (this.flood) for (let i = 0; i < n; i++) light.set(this.flood(p.getX(i), p.getY(i), p.getZ(i)), i * 3);
    g.setAttribute("flood", new THREE.BufferAttribute(light, 3));
    g.deleteAttribute("uv");
    this.parts.push(g);
    return this;
  }
  // x and z are the centre, y is the bottom
  box(x, y, z, w, h, d, color) {
    return this.add(new THREE.BoxGeometry(w, h, d).translate(x, y + h / 2, z), color);
  }
  tube(x, y, z, r1, r2, h, color, sides = 16) {
    return this.add(new THREE.CylinderGeometry(r2, r1, h, sides, Math.max(1, Math.round(h / 0.3))).translate(x, y + h / 2, z), color);
  }
  hip(x, y, z, w, d, rise, color) {
    const a = w / 2 + 0.09, b = d / 2 + 0.09, r = w >= d ? [a - b, 0] : [0, b - a];
    const A = [-a, 0, b], B = [a, 0, b], C = [a, 0, -b], D = [-a, 0, -b], P = [-r[0], rise, -r[1]], Q = [r[0], rise, r[1]];
    const faces = w >= d ? [A, B, Q, A, Q, P, C, D, P, C, P, Q, B, C, Q, D, A, P] : [B, C, P, B, P, Q, D, A, Q, D, Q, P, A, B, Q, C, D, P];
    const g = new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(faces.flat(), 3));
    return this.add(g.translate(x, y, z), color);
  }
  // A flat panel on one wall. side: 0 front (+z), 1 right (+x), 2 back, 3 left. u is measured from the wall's centre.
  panel(b, side, u, v, w, h, color, out = 0.012) {
    return this.add(new THREE.PlaneGeometry(w, h), color, onWall(b, side, u, v + h / 2, out));
  }
  mesh(material) {
    const m = new THREE.Mesh(mergeGeometries(this.parts), material);
    this.parts = [];
    return m;
  }
}

export function onWall(b, side, u, v, out) {
  const m = new THREE.Matrix4().makeTranslation(u, v, (side % 2 ? b.w : b.d) / 2 + out);
  return new THREE.Matrix4().makeRotationAxis(up, (side * Math.PI) / 2).multiply(m).premultiply(new THREE.Matrix4().makeTranslation(b.x ?? 0, b.y ?? 0, b.z ?? 0));
}

// Soft round dots (glows, smoke) drawn in one call, with their own size, colour and opacity.
export class Dots {
  constructor(count, blending) {
    const g = new THREE.BufferGeometry();
    this.position = new Float32Array(count * 3); this.tint = new Float32Array(count * 4); this.size = new Float32Array(count);
    g.setAttribute("position", new THREE.BufferAttribute(this.position, 3));
    g.setAttribute("tint", new THREE.BufferAttribute(this.tint, 4));
    g.setAttribute("size", new THREE.BufferAttribute(this.size, 1));
    this.scale = { value: 1 };
    this.points = new THREE.Points(g, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending, uniforms: { scale: this.scale },
      vertexShader: `attribute vec4 tint; attribute float size; uniform float scale; varying vec4 c;
        void main(){ c = tint; vec4 p = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * p; 
          // the flat camera that photographs the shore for the water has no perspective
          gl_PointSize = projectionMatrix[3][3] > .5 ? size * projectionMatrix[1][1] * 128. : size * scale / -p.z; }`,
      fragmentShader: `varying vec4 c; void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = pow(max(0., 1. - d), 2.); gl_FragColor = vec4(c.rgb, c.a * a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    }));
    this.points.frustumCulled = false;
  }
  set(i, x, y, z, size, color, alpha) {
    this.position.set([x, y, z], i * 3); this.size[i] = size;
    paint.set(color); this.tint.set([paint.r, paint.g, paint.b, alpha], i * 4);
  }
  clear() { this.tint.fill(0); }
  update() { for (const a of Object.values(this.points.geometry.attributes)) a.needsUpdate = true; }
}
