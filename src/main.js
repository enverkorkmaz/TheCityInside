import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { describe } from "./catalog.js";
import { createCity, widthFor } from "./city.js";
import { t } from "./i18n.js";
import { setStatus, setupPage, show } from "./ui.js";

const host = document.querySelector("#city"), overview = document.querySelector("#overview");
setupPage(host);
overview.textContent = t("overview");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(1.5, devicePixelRatio));
renderer.shadowMap.enabled = true;
renderer.shadowMap.autoUpdate = false; // refreshed only when the skyline changes
host.append(renderer.domElement);

const paper = document.createElement("canvas"); paper.width = 64; paper.height = 256;
const q = paper.getContext("2d"), fade = q.createLinearGradient(0, 0, 0, 256);
fade.addColorStop(0, "#07131d"); fade.addColorStop(0.55, "#143140"); fade.addColorStop(1, "#07131d");
q.fillStyle = fade; q.fillRect(0, 0, 64, 256);
const sky = new THREE.CanvasTexture(paper); sky.colorSpace = THREE.SRGBColorSpace;

const camera = new THREE.PerspectiveCamera(21, 1, 1, 900), controls = new OrbitControls(camera, renderer.domElement);
Object.assign(controls, { enableDamping: !calm, dampingFactor: 0.07, minDistance: 6, minPolarAngle: 0.25, maxPolarAngle: 1.45, zoomToCursor: true });
const home = new THREE.Vector3(), angle = new THREE.Vector3(1, 0.92, 1).normalize(), low = new THREE.Vector3(), high = new THREE.Vector3();
const homeDistance = () => ((52 * (city.width + city.depth)) / 31.6) * Math.max(1, (camera.aspect < 1 ? 1.6 : 1.45) / camera.aspect);

let city = null, flight = null, picked = null, hovered = null; // picked and hovered are program ids
const find = (id) => city?.list.find((b) => b.program.id === id);
function fly(target, distance, direction, seconds = 1.1) {
  const to = target.clone().addScaledVector(direction, distance);
  if (calm) { controls.target.copy(target); camera.position.copy(to); return wake(); }
  flight = { k: 0, seconds, a: controls.target.clone(), b: target.clone(), c: camera.position.clone(), d: to };
}
function goHome(seconds) { if (!city) return; select(null); overview.hidden = true; fly(home, homeDistance(), angle, seconds); }

function paint() { for (const b of city?.list ?? []) b.solid.material.emissive.set(b.program.id === picked || b.program.id === hovered ? 0x4a3010 : 0); }
function select(id) { picked = id; paint(); show(find(id)?.program ?? null); wake(); }

const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
function under(e) {
  const r = el.getBoundingClientRect();
  mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
  ray.setFromCamera(mouse, camera);
  return ray.intersectObjects((city?.list ?? []).map((b) => b.solid), false)[0]?.object.userData.building ?? null;
}
let down = null, active = 0;
const wake = () => { active = performance.now(); if (calm) requestAnimationFrame(draw); };
const el = renderer.domElement;
el.addEventListener("pointerdown", (e) => { down = [e.clientX, e.clientY]; flight = null; });
el.addEventListener("wheel", () => { flight = null; overview.hidden = false; }, { passive: true });
el.addEventListener("pointermove", (e) => {
  if (e.buttons) return;
  const id = under(e)?.program.id ?? null; if (id === hovered) return;
  hovered = id; paint(); el.style.cursor = id ? "pointer" : "grab"; wake();
});
el.addEventListener("pointerup", (e) => {
  const moved = !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6; down = null;
  if (moved) { overview.hidden = false; return; }
  if (e.button) return;
  const b = under(e); select(b?.program.id ?? null);
  if (!b) return;
  const direction = camera.position.clone().sub(controls.target).normalize();
  fly(b.view.position.clone().setY(b.view.position.y + b.h / 2), 15 + b.h * 2.1, direction); overview.hidden = false;
});
overview.addEventListener("click", () => goHome());
addEventListener("keydown", (e) => { if (e.key === "Escape") goHome(); });
controls.addEventListener("change", () => { active = performance.now(); if (calm && city) renderer.render(city.scene, camera); });

function resize() {
  const w = host.clientWidth, h = host.clientHeight;
  renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
  if (!city) return;
  for (const s of city.scales) s.value = (h * renderer.getPixelRatio()) / (2 * Math.tan((camera.fov * Math.PI) / 360));
  controls.maxDistance = Math.max(85, homeDistance() * 1.4);
  if (overview.hidden) { flight = null; controls.target.copy(home); camera.position.copy(home).addScaledVector(angle, homeDistance()); }
  wake();
}
new ResizeObserver(resize).observe(host);

function apply({ programs, memory, cpu }) {
  const next = programs.map(describe), width = widthFor(next), first = !city;
  if (city?.width !== width) { // a new district needs new land
    city?.dispose();
    city = createCity(width); city.scene.background = sky;
    home.set(width / 2, 0.7, city.depth / 2 + 0.5); high.set(width, 6, city.depth);
    resize();
    if (!calm && overview.hidden) {
      if (first) camera.position.copy(home).addScaledVector(new THREE.Vector3(0.55, 1.05, 1.3).normalize(), homeDistance() * 1.35);
      fly(home, homeDistance(), angle, 2.4);
    }
  }
  if (city.setPrograms(next, calm)) { renderer.shadowMap.needsUpdate = true; paint(); }
  city.setLoad(Math.max(memory, cpu));
  if (picked) show(find(picked)?.program ?? null);
  if (calm) { city.update(0); wake(); }
}

async function read() {
  try {
    const answer = await fetch("/api/city", { cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (!answer.ok) throw new Error(answer.status);
    apply(await answer.json()); setStatus("live");
  } catch (error) { console.warn("City reading failed:", error); setStatus("offline"); }
  setTimeout(read, document.hidden ? 10000 : 2000);
}

let last = performance.now();
function draw(now) {
  if (!calm) {
    requestAnimationFrame(draw);
    // 30 fps while the city idles, full speed while the camera moves
    if (now - last < (flight || now - active < 400 ? 12 : 31)) return;
  }
  const dt = Math.min(0.1, Math.max(0, (now - last) / 1000)); last = now;
  if (!city) return;
  if (flight) {
    flight.k = Math.min(1, flight.k + dt / flight.seconds);
    const k = 1 - (1 - flight.k) ** 3;
    controls.target.lerpVectors(flight.a, flight.b, k); camera.position.lerpVectors(flight.c, flight.d, k);
    if (flight.k === 1) flight = null;
  }
  controls.target.clamp(low, high);
  controls.update();
  if (city.update(calm ? 0 : dt)) renderer.shadowMap.needsUpdate = true;
  renderer.render(city.scene, camera);
}
requestAnimationFrame(draw);
read();
