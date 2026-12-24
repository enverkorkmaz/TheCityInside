import { t } from "./i18n.js";
// Names, building styles and lines for well-known programs. Anything else gets a plain building under its own name.
const known = {
  windows: [{ en: "City Hall", tr: "Belediye" }, "hall", "Windows itself, plus small background programs. The shift never ends.", "Windows'un kendisi ve küçük arka plan programları. Mesaisi bitmez."],
  explorer: [{ en: "Files", tr: "Dosyalar" }, "flat", "Home of a retired archivist.", "Emekli arşivcinin apartmanı."],
  chrome: ["Chrome", "mall", "The neighborhood mall. Every tab is a shop.", "Mahallenin AVM'si. Her sekme bir dükkân."],
  msedge: ["Edge", "mall", "Nobody called, but the shutters are up.", "Kimse çağırmadı ama kepengi açık."],
  firefox: ["Firefox", "mall", "The old arcade. Regulars only.", "Eski pasaj. Müdavimi belli."],
  code: ["VS Code", "office", "Always the last office to turn its lights off.", "Işığı en geç sönen iş hanı."],
  claude: ["Claude", "office", "The architect's office. This city was drawn here.", "Mimarlık bürosu. Bu şehir burada çizildi."],
  chatgpt: ["ChatGPT", "office", "The office across the street.", "Karşı kaldırımdaki büro."],
  codex: ["Codex", "office", "Night-shift coders.", "Gece vardiyasındaki yazılımcılar."],
  windowsterminal: ["Terminal", "office", "Telegraph office. Short messages only.", "Telgrafhane. Kısa konuşulur."],
  obsidian: ["Obsidian", "flat", "Library. Every book points to another.", "Kütüphane. Her kitap bir başkasını gösterir."],
  steam: ["Steam", "flat", "Arcade downstairs, bachelor pads upstairs.", "Altı atari salonu, üstü bekâr evi."],
  epicgameslauncher: ["Epic Games", "flat", "Toy shop. Something is free every week.", "Oyuncakçı. Her hafta bir şey bedava."],
  epiconlineservicesuserhelper: ["Epic Services", "flat", "The toy shop's storeroom.", "Oyuncakçının deposu."],
  "eosoverlayrenderer-win64-shipping": ["Epic Overlay", "flat", "The toy shop's window display.", "Oyuncakçının vitrini."],
  spotify: ["Spotify", "flat", "Record shop. The window is always open.", "Plakçı. Camı hep açık."],
  discord: ["Discord", "flat", "Coffeehouse. Everyone talks at once.", "Kahvehane. Herkes aynı anda konuşur."],
  whatsapp: ["WhatsApp", "flat", "The doorbell never stops.", "Zili hiç susmayan apartman."],
  telegram: ["Telegram", "flat", "Post office.", "Postane."],
  onedrive: ["OneDrive", "flat", "Movers and storage.", "Nakliyat ve emanet."],
  copilotapp: ["Copilot", "flat", "Travel agency. Has a suggestion for everything.", "Seyahat acentesi. Her konuda bir önerisi var."],
  msedgewebview2: ["Web View", "flat", "Glazier. Fits windows for other programs.", "Camcı. Başka programlara pencere takar."],
  python: ["Python", "flat", "Blacksmith. The forge is lit.", "Demirci. Ocağı yanıyor."],
  node: ["Node", "flat", "Tea house. Delivers everywhere.", "Çaycı. Her yere servis."],
};
export function describe(p) {
  const [name = p.name, style = "flat", en, tr] = known[p.id] ?? [];
  return { ...p, name, kind: p.size === "shop" ? "shop" : p.size === "hall" ? "hall" : style, note: en ? { en, tr } : t(p.size === "shop" ? "someShop" : "someFlat") };
}
