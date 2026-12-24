// English is the default. Turkish is opt-in and remembered.
const KEY = "city.lang";
let saved = null;
try { saved = localStorage.getItem(KEY); } catch { /* storage can be blocked */ }
export const lang = saved === "tr" ? "tr" : "en";

const text = {
  en: { title: "The City Inside", sample: "Sample data", scene: "A rainy night city where each running program is a building", memory: "Memory", cpu: "CPU", uptime: "Open for", language: "Language", overview: "Whole city" },
  tr: { title: "İçerideki Şehir", sample: "Örnek veri", scene: "Çalışan her programın bir bina olduğu yağmurlu gece şehri", memory: "Bellek", cpu: "İşlemci", uptime: "Açık kaldığı süre", language: "Dil", overview: "Tüm şehir" },
};
export const t = (key) => text[lang][key];
// Program names and notes are either a plain string or { en, tr }.
export const pick = (value) => typeof value === "string" ? value : value[lang];

const locale = lang === "tr" ? "tr-TR" : "en-US";
const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
const ratio = new Intl.NumberFormat(locale, { style: "percent" });
export const memory = (mb) => mb >= 1024 ? `${number.format(mb / 1024)} GB` : `${number.format(mb)} MB`;
export const percent = (n) => ratio.format(n / 100);
export function age(m) {
  const [h, min] = lang === "tr" ? ["sa", "dk"] : ["h", "min"];
  return m < 60 ? `${m} ${min}` : `${Math.floor(m / 60)} ${h} ${m % 60} ${min}`;
}

export function setLanguage(next) {
  if (next === lang) return;
  try { localStorage.setItem(KEY, next); } catch { return; }
  location.reload(); // signs are painted into the scene, so rebuild it
}
