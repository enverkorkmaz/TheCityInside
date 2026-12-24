// Made-up data for step 1. In step 2 the local reader returns the same shape.
// mb: memory, cpu: percent, minutes: time since the program opened
const row = (id, name, kind, mb, cpu, minutes, en, tr) => ({ id, name, kind, mb, cpu, minutes, note: { en, tr } });

export const programs = [
  row("chrome", "Chrome", "mall", 3900, 18, 312, "The neighborhood mall. 40 tabs, 40 shops.", "Mahallenin AVM'si. 40 sekme, 40 dükkân."),
  row("code", "VS Code", "office", 1700, 9, 268, "Always the last office to turn its lights off.", "Işığı en geç sönen iş hanı."),
  row("steam", "Steam", "flat", 720, 1, 95, "Arcade downstairs, bachelor pads upstairs.", "Altı atari salonu, üstü bekâr evi."),
  row("spotify", "Spotify", "flat", 480, 3, 190, "Record shop. The window is always open.", "Plakçı. Camı hep açık."),
  row("discord", "Discord", "flat", 610, 4, 201, "Coffeehouse. Everyone talks at once.", "Kahvehane. Herkes aynı anda konuşur."),
  row("explorer", { en: "Files", tr: "Dosyalar" }, "flat", 260, 1, 640, "Home of a retired archivist.", "Emekli arşivcinin apartmanı."),
  row("windows", { en: "City Hall", tr: "Belediye" }, "hall", 2100, 6, 640, "Windows itself. The shift never ends.", "Windows'un kendisi. Mesaisi bitmez."),
  row("whatsapp", "WhatsApp", "flat", 390, 1, 150, "The doorbell never stops.", "Zili hiç susmayan apartman."),
  row("defender", "Defender", "shop", 210, 7, 640, "The night watchman.", "Mahallenin bekçisi."),
  row("onedrive", "OneDrive", "shop", 120, 1, 640, "Movers and storage.", "Nakliyat ve emanet."),
  row("nvidia", "NVIDIA", "shop", 160, 1, 640, "Sign maker. Every neon here is theirs.", "Tabelacı. Neonlar ondan sorulur."),
  row("python", "Python", "shop", 95, 12, 14, "Blacksmith. The forge is lit.", "Demirci. Ocağı yanıyor."),
  row("edge", "Edge", "shop", 180, 0, 640, "Nobody called, but the shutters are up.", "Kimse çağırmadı ama kepengi açık."),
  row("realtek", "Realtek", "shop", 40, 0, 640, "Radio repairs.", "Radyo tamircisi."),
  row("telegram", "Telegram", "shop", 230, 2, 122, "Post office.", "Postane."),
  row("node", "Node", "shop", 140, 5, 33, "Tea house. Delivers everywhere.", "Çaycı. Her yere servis."),
];
