// English is the default. Turkish is opt-in and remembered.
const KEY = "city.lang";
let saved = null;
try { saved = localStorage.getItem(KEY); } catch { /* storage can be blocked */ }
export const lang = saved === "tr" ? "tr" : "en";

const text = {
  en: { title: "The City Inside", connecting: "Waking the city up", live: "Your computer, live", offline: "City is asleep. Start server.py to wake it.", closed: "Closed. The lights are off.", someShop: "A small shop working in the background.", someFlat: "A new neighbor. Nobody knows them well yet.", scene: "A rainy night city where each running program is a building", memory: "Memory", cpu: "CPU", uptime: "Open for", language: "Language", overview: "Whole city", level: "Level", time: "Time earned", next: "to the next level", top: "Top level", moved: "moved into the city", reached: "reached level" },
  tr: { title: "İçerideki Şehir", connecting: "Şehir uyanıyor", live: "Bilgisayarın, canlı", offline: "Şehir uykuda. Uyandırmak için server.py dosyasını çalıştır.", closed: "Kapalı. Işıklar sönük.", someShop: "Arka planda çalışan küçük bir dükkân.", someFlat: "Yeni komşu. Henüz kimse iyi tanımıyor.", scene: "Çalışan her programın bir bina olduğu yağmurlu gece şehri", memory: "Bellek", cpu: "İşlemci", uptime: "Açık kaldığı süre", language: "Dil", overview: "Tüm şehir", level: "Seviye", time: "Kazandığı süre", next: "sonraki seviyeye", top: "En üst seviye", moved: "şehre taşındı", reached: "yeni seviyeye ulaştı:" },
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
  if (m >= 1440) return `${Math.floor(m / 1440)} ${lang === "tr" ? "gün" : "d"} ${Math.floor((m % 1440) / 60)} ${h}`;
  return m < 60 ? `${m} ${min}` : `${Math.floor(m / 60)} ${h} ${m % 60} ${min}`;
}

export const hours = (h) => age(Math.max(0, Math.round(h * 60)));

export function setLanguage(next) {
  if (next === lang) return;
  try { localStorage.setItem(KEY, next); } catch { return; }
  location.reload(); // signs are painted into the scene, so rebuild it
}
