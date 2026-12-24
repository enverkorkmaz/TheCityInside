import { Application, Graphics } from "pixi.js";
import { programs } from "./data.js";
import { createScene } from "./scene.js";
import { age, lang, memory, percent, pick, setLanguage, t } from "./i18n.js";

const host = document.querySelector("#city"), card = document.querySelector("#card");
const app = new Application();
await app.init({ resizeTo: host, backgroundAlpha: 0, antialias: true, autoDensity: true, resolution: Math.min(2, devicePixelRatio), preference: "webgl" });
host.append(app.canvas);

document.documentElement.lang = lang;
document.title = document.querySelector("h1").textContent = t("title");
document.querySelector("header p").textContent = t("sample");
host.setAttribute("aria-label", t("scene"));
document.querySelector("nav").setAttribute("aria-label", t("language"));
for (const button of document.querySelectorAll("[data-lang]")) {
  button.setAttribute("aria-pressed", button.dataset.lang === lang);
  button.addEventListener("click", () => setLanguage(button.dataset.lang));
}

function show(p) {
  card.hidden = !p;
  if (!p) return;
  const el = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
  const rows = document.createElement("dl");
  for (const [k, v] of [[t("memory"), memory(p.mb)], [t("cpu"), percent(p.cpu)], [t("uptime"), age(p.minutes)]]) rows.append(el("dt", k), el("dd", v));
  card.replaceChildren(el("h2", pick(p.name)), el("p", pick(p.note)), rows);
}

const scene = createScene(programs, show);
const rain = new Graphics();
rain.eventMode = "none";
const drops = Array.from({ length: 170 }, () => ({ x: Math.random(), y: Math.random(), v: 0.75 + Math.random() * 0.5 }));
app.stage.addChild(scene.world, rain);
app.stage.eventMode = "static";
app.stage.on("pointertap", () => scene.select(null));
addEventListener("keydown", (e) => { if (e.key === "Escape") scene.select(null); });

// Fixed bounds of the diorama, so moving parts never change the scale.
const B = { left: -470, right: 575, top: -265, bottom: 560 };
function fit() {
  const { width, height } = app.screen;
  app.stage.hitArea = app.screen;
  const s = Math.min((width - 32) / (B.right - B.left), (height - 32) / (B.bottom - B.top));
  scene.world.scale.set(s);
  scene.world.position.set(width / 2 - ((B.left + B.right) / 2) * s, height / 2 - ((B.top + B.bottom) / 2) * s);
}
app.renderer.on("resize", fit);
fit();

function fall(dt) {
  const { width, height } = app.screen;
  rain.clear();
  for (const d of drops) {
    d.y += d.v * dt; d.x -= d.v * dt * 0.08;
    if (d.y > 1.05) { d.y = -0.05; d.x = Math.random() * 1.1; }
    rain.moveTo(d.x * width, d.y * height).lineTo(d.x * width - 2.5, d.y * height + 17 * d.v);
  }
  rain.stroke({ width: 1, color: 0xb9dbe2, alpha: 0.28 });
}

app.ticker.maxFPS = 30;
app.ticker.add((tick) => { const dt = Math.min(0.1, tick.deltaMS / 1000); scene.update(dt); fall(dt); });
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const motion = () => { if (calm.matches) { app.ticker.stop(); app.render(); } else app.ticker.start(); };
calm.addEventListener("change", motion);
fall(0); motion();
