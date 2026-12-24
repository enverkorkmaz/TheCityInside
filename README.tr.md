# İçerideki Şehir

**Bilgisayarın bir şehir. Bu uygulama onu gösterir.**

![Her binanın çalışan bir program olduğu, yağmurlu gecede minyatür İstanbul](docs/city.jpg)

Bilgisayarında çalışan her program, yağmurlu ve minyatür bir İstanbul'da binaya dönüşür. En çok kullandıkların kuleye döner. Kapattıkların kararır ama adresini korur ve seni bekler.

## Neden?

Görev yöneticisi bilgisayarı sayı tablosu olarak gösterir. İşe yarar ama kimse onu keyif için açmaz. İçerideki Şehir aynı hayatı bir yer olarak gösterir: bir bakışta kim evde, kim çok çalışıyor, saatlerin nereye gidiyor görürsün. Yönetilecek ya da kazanılacak bir şey yok. Şehir, bilgisayarını kullanma biçiminden büyür.

Yapay zekâ kullanmaz, hesap istemez, hiçbir yere veri göndermez.

## Şehirde gezin

![Bilgi kartıyla birlikte 8. seviye VS Code kulesi](docs/building.jpg)

Bir binaya tıklayınca oraya uçar, seviyesini, belleğini, işlemci kullanımını ve kazandığı süreyi görürsün.

![Boğaz Köprüsü, vapurlar ve suya yansıyan kıyı ışıkları](docs/bridge.jpg)

Görsellerde gerçek birinin programları değil, örnek veri var.

## Çalıştır

Windows, Python 3.12 ve Node.js gerekir. Yönetici izni gerekmez.

```powershell
npm ci
npm run build
py -3.12 server.py
```

Sonra http://127.0.0.1:5317 adresini aç. Ya da `Start.cmd` dosyasına çift tıkla.

Sürükleyince döner, tekerlekle yaklaşır, sağ tuşla sürükleyince kayar, binaya tıklayınca oraya gider, Escape tüm şehri gösterir. Arayüz İngilizce başlar, Türkçe sağ üsttedir.

## Şehir nasıl çalışır?

- **Seviyeler:** Program, sen içinde çalışırken tam süre, arka planda açıkken sürenin 1/20'sini kazanır. 2-8. seviyeler 0,5, 2, 6, 15, 35, 70 ve 100 saat ister. Her yeni seviyeyi vinç kurar. 8. seviye altın heykel kazandırır. Süre yalnız `server.py` açıkken sayılır, öndeki program için beş dakika hareketsizlikten sonra durur.
- **Pencereler:** Bellek arttıkça daha çok ışık yanar. **Duman:** İşlemci kullanımı. **Yağmur:** Bilgisayarın yoğunluğu. **Köprü trafiği:** Bellek doldukça yavaşlar.
- **İki yaka:** Önce Avrupa dolar, sonra yeni gelenler Asya'ya taşınır. Vapurlar iskeleler arasında çalışır.
- **Işıklar:** İstanbul'un gece fotoğraflarından uyarlandı: Galata'da amber gövde ve soğuk beyaz külah, soğuk beyaz Kız Kulesi, kırmızı köprü kuleleri ve zikzak halatlarda beyaz ışıklar, Boğaz'a yansıyan kıyı.

## Neyi okur?

Program adı, bellek, işlemci kullanımı, başlangıç saati, programın penceresi olup olmadığı ve hangi programın önde olduğu. Pencere başlıklarını, dosyaları ve internet trafiğini okumaz. Her şey bu bilgisayarda kalır: sunucu yalnız 127.0.0.1 üzerinde yanıt verir, bina adresleri `.runtime/city.json` içinde durur. Yeni bir şehre başlamak için o dosyayı sil.

## Bilmen iyi olur

- Şehir sürekli 3B çizilir. Eski bir dahili ekran kartında (Intel HD 630) boştayken GPU'nun yaklaşık %30'unu kullandı, oyun oynarken sayfayı kapat.
- [Three.js](https://threejs.org) ve Vite ile yapıldı. Sunucu yalnız Python'un standart kütüphanesini kullanır.
- Sayfayı düzenlerken `server.py` açık kalsın, `npm run dev` kullan (5318 portu). Testler: `py -3.12 -m unittest`.

Bir [Ancalimon AI Lab](https://github.com/enverkorkmaz/AncalimonAILab) projesi, [MIT lisanslı](LICENSE).

[English](README.md)
