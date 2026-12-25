# Gönenciyiz altyapısı

| Parça | Yer | Nerede çalışır |
| --- | --- | --- |
| Oyun | `oyunlar/gonenciyiz/` (elle düzenlenmez) | GitHub Pages |
| Oda ve takım maçı sunucusu | `_gonenciyiz/sunucu/` | Render, ücretsiz plan |
| Google girişi, skorlar, ilerleme | `_gonenciyiz/hesap.js` ve `assets/uyelik.js` | Firebase, sitenin sohbetiyle aynı proje |
| Oyunu sunucuya bağlayan kod | `_gonenciyiz/baglanti.js` | Oyunla birlikte |
| Odada görünüm ve hareketleri paylaşan kod | `_gonenciyiz/canli.js` | Oyunla birlikte |
| Oyunun oda ağı (oyundaki `net.js` yerine geçer) | `_gonenciyiz/ag.js` | Oyunla birlikte |
| Ortak dünya: Alice, hayvanlar, köylüler, eşyalar, ışıklar | `_gonenciyiz/ortak.js` | Oyunla birlikte |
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
- Oyunun kendi ağı (PeerJS) odayı kuranın tarayıcısına bağlıydı, kuran çıkınca oda kapanıyordu. Kurulumda `net.js` yerine `ag.js` konur, `peer.js` atılır; oda Render'daki sunucudadır.
- Odada bir oyuncu yöneticidir (`net.host`): PvP maçını, mahzen seferini ve botları onun tarayıcısı yürütür. Çıkarsa ya da sekmesi uyursa sunucu başkasını seçer, maç ve sefer sürer.
- Herkes kendi canını kendi tarayıcısında tutar; isabeti vuranın ekranı bulur.
- Gönen'in ve Kartal'ın birer sahibi vardır (`net.sahip`): Alice'i, hayvanları, köylüleri o yürütür, ötekilerde kukladır. Sahip çıkarsa iş kaldığı yerden başkasına geçer.
- Yerdeki eşyayı en son dokunan sürer, durunca son yeri herkese gider. Sonradan giren son hali sahipten ister. Ateş, havuz ışığı, bahçe kapıları, radyo ve lekeler odanın ortak değeridir (`net.koy`).
- `ag.js` içindeki `SURUM`, `sunucu/cekirdek.js` içindekinden büyükse oyuncu "Oda sunucusu yeni sürüme geçiyor" yazısını görür. Sunucu uyuyup açılınca geçer.
- Futbol maçını bir oyuncunun tarayıcısı yürütür. Kurulum (kişi, bot, süre, zorluk) odaya ortaktır. Yürüten çıkarsa ya da donarsa maçı başkası sürdürür.
- Basket maçı da öyledir ama kendi yöneticisi vardır (maçtaki bir oyuncu, `M.hid`); çıkınca ya da donunca sıradaki oyuncu sürdürür (`devral`). Maçta olmayan ama Gönen'de olan herkes seyreder.
- Oyun masasını (poker, batak) odanın yöneticisi yürütür. Kapalı kartlar herkese yayılmaz: her oyuncuya yalnız kendi gördüğü gider, masanın bütün hali sunucuda gizli durur (`net.sakla`) ve yalnız yeni yöneticiye verilir.
- Saat ve hava odanın `world` değerinden ve oda saatinden hesaplanır (`gun.js`), bu yüzden herkeste aynıdır.
- Sandık ve göktaşı odanın ortak değeridir (`olay`). Ak geyiği Gönen'in, martıyı Kartal'ın sahibi yürütür. Odun, taş, şişe, tavuk ve nal oyunlarında olan biten ötekilerde de görünür, puan oynayanındır.
- Oyunun oda eksikleri `yamalar.mjs` ile kapatılır. Oyun o satırları değiştirirse araç `DURDU` der, yama yeni satıra göre düzeltilir.
- Hazine izi, gizli hedefler, orman koşusu, mantarlar, UFO, balık, posta turu ve ateş böcekleri her oyuncunun kendisinedir.

## Sunucunun güncellenmesi

`sunucu/sunucu.js` her açılışta `main` dalındaki son sunucu kodunu indirir ve onunla çalışır. Sunucu boşta uyuyup yeniden açıldığı için güncelleme kendiliğinden gelir. `sunucu/` altında bir dosya değişince `node _gonenciyiz/guncelle.mjs --sunucu` çalıştır; `surum.json` eskiyse test uyarır. Yalnızca `sunucu.js` ya da `package.json` değişirse Render'da elle dağıtım gerekir: xalo-gonenciyiz > Manual Deploy > Deploy latest commit. Çalışan sürüm https://xalo-gonenciyiz.onrender.com adresinde `surum` olarak yazar.

Testler: `cd _gonenciyiz/sunucu && npm ci && npm test`
