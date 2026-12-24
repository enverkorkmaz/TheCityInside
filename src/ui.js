import { age, lang, memory, percent, pick, setLanguage, t } from "./i18n.js";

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
  if (!p.open) return card.replaceChildren(el("h2", pick(p.name)), el("p", pick(p.note)), el("p", t("closed")));
  const rows = document.createElement("dl");
  for (const [k, v] of [[t("memory"), memory(p.mb)], [t("cpu"), percent(p.cpu)], [t("uptime"), age(p.minutes)]]) rows.append(el("dt", k), el("dd", v));
  card.replaceChildren(el("h2", pick(p.name)), el("p", pick(p.note)), rows);
}
