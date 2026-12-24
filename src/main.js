import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { programs } from "./data.js";
import { t } from "./i18n.js";
import { setupPage, show } from "./ui.js";
import { createCity, D, W } from "./city.js";

const host = document.querySelector("#city"), overview = document.querySelector("#overview");
setupPage(host);
overview.textContent = t("overview");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(1.5, devicePixelRatio));
renderer.shadowMap.enabled = true;
renderer.shadowMap.autoUpdate = false; // buildings stand still, one shadow pass is enough
renderer.shadowMap.needsUpdate = true;
host.append(renderer.domElement);

const { scene, list, update, scales } = createCity(programs);
const sky = document.createElement("canvas"); sky.width = 64; sky.height = 256;
const q = sky.getContext("2d"), fade = q.createLinearGradient(0, 0, 0, 256);
fade.addColorStop(0, "#07131d"); fade.addColorStop(0.55, "#143140"); fade.addColorStop(1, "#07131d");
q.fillStyle = fade; q.fillRect(0, 0, 64, 256);
scene.background = new THREE.CanvasTexture(sky); scene.background.colorSpace = THREE.SRGBColorSpace;

const camera = new THREE.PerspectiveCamera(21, 1, 1, 600), controls = new OrbitControls(camera, renderer.domElement);
Object.assign(controls, { enableDamping: !calm, dampingFactor: 0.07, minDistance: 6, maxDistance: 85, minPolarAngle: 0.25, maxPolarAngle: 1.45, zoomToCursor: true });
const home = new THREE.Vector3(W / 2, 0.7, D / 2 + 0.5), angle = new THREE.Vector3(1, 0.92, 1).normalize();
const homeDistance = () => 52 * Math.max(1, (camera.aspect < 1 ? 1.6 : 1.45) / camera.aspect);

let flight = null, picked = null, hovered = null;
function fly(target, distance, direction, seconds = 1.1) {
  const to = target.clone().addScaledVector(direction, distance);
  if (calm) { controls.target.copy(target); camera.position.copy(to); return wake(); }
  flight = { k: 0, seconds, a: controls.target.clone(), b: target.clone(), c: camera.position.clone(), d: to };
}
const goHome = (seconds) => { select(null); overview.hidden = true; fly(home, homeDistance(), angle, seconds); };

const tint = (b, on) => b?.solid.material.emissive.set(on ? 0x4a3010 : 0);
function select(b) { tint(picked, false); picked = b; tint(b, true); show(b?.program ?? null); wake(); }

const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(), solids = list.map((b) => b.solid);
function under(e) {
  const r = renderer.domElement.getBoundingClientRect();
  mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
  ray.setFromCamera(mouse, camera);
  return ray.intersectObjects(solids, false)[0]?.object.userData.building ?? null;
}
let down = null, active = 0;
const wake = () => { active = performance.now(); if (calm) requestAnimationFrame(draw); };
const el = renderer.domElement;
el.addEventListener("pointerdown", (e) => { down = [e.clientX, e.clientY]; flight = null; });
el.addEventListener("wheel", () => { flight = null; overview.hidden = false; }, { passive: true });
el.addEventListener("pointermove", (e) => {
  if (e.buttons) return;
  const b = under(e); if (b === hovered) return;
  if (hovered !== picked) tint(hovered, false);
  hovered = b; tint(b, true); el.style.cursor = b ? "pointer" : "grab"; wake();
});
el.addEventListener("pointerup", (e) => {
  const moved = !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6; down = null;
  if (moved) { overview.hidden = false; return; }
  if (e.button) return;
  const b = under(e); select(b);
  if (!b) return;
  const direction = camera.position.clone().sub(controls.target).normalize();
  fly(b.view.position.clone().setY(b.view.position.y + b.h / 2), 15 + b.h * 2.1, direction); overview.hidden = false;
});
overview.addEventListener("click", () => goHome());
addEventListener("keydown", (e) => { if (e.key === "Escape") goHome(); });
controls.addEventListener("change", () => { active = performance.now(); });
if (calm) controls.addEventListener("change", () => renderer.render(scene, camera));

function resize() {
  const w = host.clientWidth, h = host.clientHeight;
  renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
  for (const s of scales) s.value = (h * renderer.getPixelRatio()) / (2 * Math.tan((camera.fov * Math.PI) / 360));
  controls.maxDistance = Math.max(85, homeDistance() * 1.15);
  if (overview.hidden) { flight = null; controls.target.copy(home); camera.position.copy(home).addScaledVector(angle, homeDistance()); }
  wake();
}
new ResizeObserver(resize).observe(host);
resize();
if (!calm) { camera.position.copy(home).addScaledVector(new THREE.Vector3(0.55, 1.05, 1.3).normalize(), homeDistance() * 1.35); fly(home, homeDistance(), angle, 2.4); }

const low = new THREE.Vector3(0, 0, 0), high = new THREE.Vector3(W, 6, D);
let last = performance.now();
function draw(now) {
  if (!calm) {
    requestAnimationFrame(draw);
    // 30 fps while the city idles, full speed while the camera moves
    if (now - last < (flight || now - active < 400 ? 12 : 31)) return;
  }
  const dt = Math.min(0.1, Math.max(0, (now - last) / 1000)); last = now;
  if (flight) {
    flight.k = Math.min(1, flight.k + dt / flight.seconds);
    const k = 1 - (1 - flight.k) ** 3;
    controls.target.lerpVectors(flight.a, flight.b, k); camera.position.lerpVectors(flight.c, flight.d, k);
    if (flight.k === 1) flight = null;
  }
  controls.target.clamp(low, high);
  controls.update();
  if (!calm) update(dt);
  renderer.render(scene, camera);
}
requestAnimationFrame(draw);
