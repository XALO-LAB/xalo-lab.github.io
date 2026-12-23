# Gönenciyiz altyapısı

| Parça | Yer | Nerede çalışır |
| --- | --- | --- |
| Oyun | `oyunlar/gonenciyiz/` (elle düzenlenmez) | GitHub Pages |
| Oda ve skor sunucusu | `_gonenciyiz/sunucu/` | Render, ücretsiz plan |
| Oyunu sunucuya bağlayan kod | `_gonenciyiz/baglanti.js` | Oyunla birlikte |
| Güncelleme aracı | `_gonenciyiz/guncelle.mjs` | Güncellemeyi yapan bilgisayar |

## Yeni sürüm kurma

```
node _gonenciyiz/guncelle.mjs <gonenciyiz-offline-vNN.html>
```

Araç yalnızca değişen dosyaları yazar. `DURDU` derse hiçbir şey değişmemiştir: oyunun beklenen bir bölümü yoktur.
`DİKKAT` derse oyun kurulmuştur ama oyunun oda kodu değişmiştir: sayılan bölümleri `sunucu/oda.js` ile karşılaştır,
iki tarayıcıyla oda kurup dene. Sonra değişiklikleri `main` dalına al; site kendini günceller.

## Sunucu kurulumu (bir kez)

1. https://dashboard.render.com/register adresinde **GitHub** ile üye ol.
2. https://render.com/deploy?repo=https://github.com/xalo-lab/xalo-lab.github.io adresini aç, **Deploy** düğmesine bas. Ayarlar `render.yaml` dosyasından gelir.
3. https://xalo-gonenciyiz.onrender.com "çalışıyor" yazmalı. Render başka bir adres verdiyse `oyunlar/gonenciyiz/sunucu-adresi.js` içindeki satırı değiştir.

## Bilinmesi gerekenler

- Sunucu 15 dakika boş kalınca uyur, uyanması yaklaşık bir dakika sürer. Sayfa açılır açılmaz uyandırılır.
- Sunucu yeniden başlayınca açık odalar kapanır. Skor tablosu, oyuncuların tarayıcılarındaki kopyalardan geri dolar.
- Profil, jeton ve çanta oyuncunun kendi tarayıcısında durur. Hesap veya şifre yoktur.
- Skorları oyuncunun tarayıcısı bildirir; hile yapmak isteyen yapabilir.
- GM paneli tek başına oynayana açıktır. Odada yalnızca odayı kurana açıktır.
- Odada can sunucuda tutulur. Yumruk ve GM'in verdiği ekipman arkadaşa vurur; çantadaki silahlar ve hayvanlar vurmaz, çünkü oyun bunları sunucuya bildirmez.

Testler: `cd _gonenciyiz/sunucu && npm ci && npm test`
