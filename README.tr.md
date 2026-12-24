# İçerideki Şehir

Her binanın bilgisayarında çalışan bir program olduğu, yağmurlu, minyatür bir İstanbul. Bir Ancalimon AI Lab projesi.

**Durum:** Canlı veri çalışıyor. Gerçek programların binaya dönüşüyor, adresini koruyor, program kapanınca kararıyor. Sırada uzun süreli kullanımla büyüme var.

```powershell
npm ci
npm run build
py -3.12 server.py
```

Ya da `Start.cmd` dosyasına çift tıkla. Windows, Python 3.12 ve Node.js gerekir, yönetici izni gerekmez.

http://127.0.0.1:5317 adresini aç. Sürükleyince döner, tekerlekle yaklaşır, sağ tuşla sürükleyince kayar, binaya tıklayınca oraya gider. Arayüz İngilizce başlar, Türkçe sağ üstten seçilir.

## Neyi okur?

Program adı, bellek, işlemci kullanımı, başlangıç saati ve programın penceresi olup olmadığı. Pencere başlıklarını, dosyaları ve internet trafiğini okumaz. Her şey bu bilgisayarda kalır: sunucu yalnız 127.0.0.1 üzerinde yanıt verir, bina adresleri `.runtime/city.json` içinde durur. Yeni bir şehre başlamak için o dosyayı sil.

Sayfayı düzenlerken `server.py` açık kalsın, `npm run dev` kullan (5318 portu). Testler: `py -3.12 -m unittest`.

[English](README.md)
