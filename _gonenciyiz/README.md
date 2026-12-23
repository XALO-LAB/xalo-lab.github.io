# Gönenciyiz altyapısı

| Parça | Yer | Nerede çalışır |
| --- | --- | --- |
| Oyun | `oyunlar/gonenciyiz/` (elle düzenlenmez) | GitHub Pages |
| Oda ve takım maçı sunucusu | `_gonenciyiz/sunucu/` | Render, ücretsiz plan |
| Google girişi, skorlar, ilerleme | `_gonenciyiz/hesap.js` ve `assets/uyelik.js` | Firebase, sitenin sohbetiyle aynı proje |
| Oyunu sunucuya bağlayan kod | `_gonenciyiz/baglanti.js` | Oyunla birlikte |
| Odada görünüm ve hareketleri paylaşan kod | `_gonenciyiz/canli.js` | Oyunla birlikte |
| Birbirine vurma, ortak Alice | `_gonenciyiz/pvp.js` | Oyunla birlikte |
| Oyuna uygulanan yamalar (futbol eşleşmesi dahil) | `_gonenciyiz/yamalar.mjs` | Güncelleme aracı uygular |
| Güncelleme aracı | `_gonenciyiz/guncelle.mjs` | Güncellemeyi yapan bilgisayar |

## Yeni sürüm kurma

```
node _gonenciyiz/guncelle.mjs <gonenciyiz-offline-vNN.html>
```

Araç yalnızca değişen dosyaları yazar. `DURDU` derse hiçbir şey değişmemiştir: oyunun beklenen bir bölümü yoktur.
`DİKKAT` derse oyun kurulmuştur ama oyunun oda kodu değişmiştir: sayılan bölümleri `sunucu/oda.js` ile karşılaştır,
iki tarayıcıyla oda kurup dene. "tarayıcı kayıtları" değiştiyse yeni kaydı `hesap.js` içindeki `KAYITLAR` listesine ekle. Sonra değişiklikleri `main` dalına al; site kendini günceller.

## Sunucu kurulumu (bir kez)

1. https://dashboard.render.com/register adresinde **GitHub** ile üye ol.
2. https://render.com/deploy?repo=https://github.com/xalo-lab/xalo-lab.github.io adresini aç, **Deploy** düğmesine bas. Ayarlar `render.yaml` dosyasından gelir.
3. https://xalo-gonenciyiz.onrender.com "çalışıyor" yazmalı. Render başka bir adres verdiyse `oyunlar/gonenciyiz/sunucu-adresi.js` içindeki satırı değiştir.

## Bilinmesi gerekenler

- Sunucu 15 dakika boş kalınca uyur, uyanması yaklaşık bir dakika sürer. Sayfa açılır açılmaz uyandırılır.
- Sunucu yeniden başlayınca açık odalar kapanır. Skorlar etkilenmez, orada durmaz.
- Skorlar ve istatistikler Firebase'de `gonenciyiz/oyuncular`, ilerleme (yetenek, jeton, görünüm, çanta) `gonenciyiz/kayitlar` altında kalıcı durur. Kurallar `_sohbet/kurallar.json` içinde; dosya değişince Firebase'de yeniden yayınlanmalı.
- Misafirin skorları kendi tarayıcısında birikir, ortak tabloda görünmez. Giriş yapınca hesabına eklenir.
- Hesapta kayıt varsa girişte o geçerlidir; tarayıcıdaki misafir ilerlemesinden yalnızca skor ve istatistikler eklenir.
- Takım maçını oyuncuların tarayıcıları yürütür, sunucu paketleri dağıtır.
- Skorları oyuncunun tarayıcısı bildirir; hile yapmak isteyen yapabilir.
- GM paneli yalnızca Salih'in Google hesabına açıktır, hangi odada olursa olsun. Odada sunucu hesabı Google'ın imzalı jetonundan doğrular (`sunucu/gm.js`). E-posta depoda yazmaz; değiştirmek için yeni özeti `gm.js` ve `hesap.js` içindeki `GM_OZETI` satırlarına yaz.
- Odada can sunucuda tutulur. İsabeti vuranın ekranı bulur, hasarı vurulanın ekranı hesaplar (yuvarlanma, savunma), sunucu canı düşürür. Yumruğu sunucu hesaplar.
- Alice'i Gönen'deki bir oyuncunun tarayıcısı yürütür, ötekiler onu izler. O oyuncu çıkarsa iş başkasına geçer.
- Futbol maçını bir oyuncunun tarayıcısı yürütür. Kurulum (kişi, bot, süre, zorluk) odaya ortaktır. Yürüten çıkarsa ya da donarsa maçı başkası sürdürür.
- Oyunun oda eksikleri `yamalar.mjs` ile kapatılır. Oyun o satırları değiştirirse araç `DURDU` der, yama yeni satıra göre düzeltilir.
- Kurtlar, komşular ve yerdeki eşyalar her oyuncuda ayrıdır.

## Sunucunun güncellenmesi

`sunucu/sunucu.js` her açılışta `main` dalındaki son sunucu kodunu indirir ve onunla çalışır. Sunucu boşta uyuyup yeniden açıldığı için güncelleme kendiliğinden gelir. `sunucu/` altında bir dosya değişince `node _gonenciyiz/guncelle.mjs --sunucu` çalıştır; `surum.json` eskiyse test uyarır. Yalnızca `sunucu.js` ya da `package.json` değişirse Render'da elle dağıtım gerekir: xalo-gonenciyiz > Manual Deploy > Deploy latest commit. Çalışan sürüm https://xalo-gonenciyiz.onrender.com adresinde `surum` olarak yazar.

Testler: `cd _gonenciyiz/sunucu && npm ci && npm test`
