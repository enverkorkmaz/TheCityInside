import { age, hours, lang, memory, percent, pick, setLanguage, t } from "./i18n.js";

const card = document.querySelector("#card");

export function setStatus(key) {
  const el = document.querySelector("#status");
  if (el.dataset.key !== key) { el.dataset.key = key; el.textContent = t(key); }
}

export function setupPage(host) {
  document.documentElement.lang = lang;
  document.title = document.querySelector("h1").textContent = t("title");
  setStatus("connecting");
  host.setAttribute("aria-label", t("scene"));
  document.querySelector("nav").setAttribute("aria-label", t("language"));
  for (const button of document.querySelectorAll("[data-lang]")) {
    button.setAttribute("aria-pressed", button.dataset.lang === lang);
    button.addEventListener("click", () => setLanguage(button.dataset.lang));
  }
}

export function show(p) {
  card.hidden = !p;
  if (!p) return;
  const el = (tag, text) => Object.assign(document.createElement(tag), { textContent: text });
  const parts = [el("h2", pick(p.name)), el("p", pick(p.note))];
  if (p.level) {
    const line = el("p", `${t("level")} ${p.level}`), bar = document.createElement("progress");
    line.className = "level"; bar.max = 1; bar.value = p.next ? (p.hours - p.base) / (p.next - p.base) : 1;
    bar.setAttribute("aria-label", t("level"));
    line.append(el("span", p.next ? `${hours(p.next - p.hours)} ${t("next")}` : t("top")));
    parts.push(line, bar);
  }
  if (!p.open) return card.replaceChildren(...parts, el("p", t("closed")));
  const rows = document.createElement("dl");
  for (const [k, v] of [[t("memory"), memory(p.mb)], [t("cpu"), percent(p.cpu)], [t("uptime"), age(p.minutes)], ...(p.level ? [[t("time"), hours(p.hours)]] : [])]) rows.append(el("dt", k), el("dd", v));
  card.replaceChildren(...parts, rows);
}

let hide = 0;
export function toast(text) {
  const el = document.querySelector("#toast");
  el.textContent = text; el.hidden = false;
  clearTimeout(hide); hide = setTimeout(() => { el.hidden = true; }, 6000);
}
