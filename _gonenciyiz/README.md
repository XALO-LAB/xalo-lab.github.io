# Gönenciyiz altyapısı

| Parça | Yer | Nerede çalışır |
| --- | --- | --- |
| **Oyunun ana kaynağı** (kod burada değişir) | `_gonenciyiz/kaynak/` | |
| Yayındaki oyun: kodu araç yazar, elle düzenlenmez | `oyunlar/gonenciyiz/` | GitHub Pages |
| Modeller, sesler, resimler (kopyası yok, buraya eklenir) | `oyunlar/gonenciyiz/assets/` | GitHub Pages |
| Oda ve takım maçı sunucusu | `_gonenciyiz/sunucu/` | Render, ücretsiz plan |
| Kurma aracı | `_gonenciyiz/guncelle.mjs` | Güncellemeyi yapan bilgisayar |
| Çevrimdışı dosyayı parçalarına ayıran araç | `_gonenciyiz/ayikla.mjs` | Güncellemeyi yapan bilgisayar |

`kaynak/` içinde online kısmın dosyaları:

| Dosya | İşi |
| --- | --- |
| `js/net.js` | Oda ağı, bizim sunucumuzla konuşur (bu notlarda ve kod notlarında eski adıyla `ag.js` de denir) |
| `ortak.js` | Ortak dünya: Alice, hayvanlar, köylüler, eşyalar, ışıklar |
| `canli.js` | Odada görünüm ve hareketler |
| `baglanti.js` | Oda dışındaki istekler |
| `hesap.js` | Google girişi, skorlar, ilerleme, Salih oda kurunca davet e-postası (Firebase, `assets/uyelik.js` ile; sitenin sohbetiyle aynı proje) |

## Oyunu geliştirme

1. Kodu `kaynak/` içinde değiştir. Yeni model ya da ses `oyunlar/gonenciyiz/assets/` altına girer.
2. `node _gonenciyiz/guncelle.mjs` yayın klasörünü yazar. Yazım hatası ya da olmayan modül varsa `DURDU` der ve hiçbir şey yazmaz.
3. Yeni özellik odada herkeste aynı mı, iki tarayıcıyla dene. Tarayıcıya yeni bir kayıt (`localStorage`) eklendiyse `hesap.js` içindeki `KAYITLAR` listesine de ekle.
4. Sürüm notunu `_data/notlar.yml` başına ekle, değişikliği `main` dalına al; site kendini günceller.

`node _gonenciyiz/guncelle.mjs --kontrol` yayının kaynakla aynı olduğunu denetler, sunucu testleri de bunu çalıştırır.

## Başka yerde değiştirilmiş çevrimdışı dosyayı işleme

Dosya doğrudan kurulmaz, buradaki işi silerdi. Farkı kaynağa işlenir. Ortak ata, kaynağın çıktığı `gonenciyiz-offline-v22.html` dosyasıdır; sonra bir dosya daha işlenirse ata o olur.

```
node _gonenciyiz/ayikla.mjs <eski.html> /tmp/eski
node _gonenciyiz/ayikla.mjs <yeni.html> /tmp/yeni
git merge-file _gonenciyiz/kaynak/js/<dosya>.js /tmp/eski/js/<dosya>.js /tmp/yeni/js/<dosya>.js
```

Son komut değişen her dosya için çalışır, çakışan yerleri işaretler. `index.html` farkını elle işle (`SEED` satırı boş kalmalı: çevrimdışı dosyada Salih'in profili vardır). Oyunun `net.js` ve `peer.js` dosyaları alınmaz, yerlerinde `kaynak/js/net.js` vardır.

## Sunucu kurulumu (bir kez)

1. https://dashboard.render.com/register adresinde **GitHub** ile üye ol.
2. https://render.com/deploy?repo=https://github.com/xalo-lab/xalo-lab.github.io adresini aç, **Deploy** düğmesine bas. Ayarlar `render.yaml` dosyasından gelir.
3. https://xalo-gonenciyiz.onrender.com "çalışıyor" yazmalı. Render başka bir adres verdiyse `oyunlar/gonenciyiz/sunucu-adresi.js` içindeki satırı değiştir.

## Bilinmesi gerekenler

- Sunucu 15 dakika boş kalınca uyur, uyanması yaklaşık bir dakika sürer. Sayfa açılır açılmaz uyandırılır.
- Sunucu yeniden başlayınca açık odalar kapanır. Skorlar etkilenmez, orada durmaz.
- Skorlar ve istatistikler Firebase'de `gonenciyiz/oyuncular`, ilerleme (yetenek, jeton, görünüm, çanta) `gonenciyiz/kayitlar` altında kalıcı durur. Kurallar `_sohbet/kurallar.json` içinde; dosya değişince Firebase'de yeniden yayınlanmalı.
- Misafirin skorları kendi tarayıcısında birikir, ortak tabloda görünmez; aynı odadakiler birbirinin satırını doğrudan alır. Giriş yapınca hesabına eklenir.
- Oyun kimliğinde büyük harf olabilir ama veritabanı kuralı kabul etmez: `hesap.js` → `depoAdi` kanatK için kanat_k yazar.
- Hesapta kayıt varsa girişte o geçerlidir; tarayıcıdaki misafir ilerlemesinden yalnızca skor ve istatistikler eklenir.
- Takım maçını oyuncuların tarayıcıları yürütür, sunucu paketleri dağıtır.
- Skorları oyuncunun tarayıcısı bildirir; hile yapmak isteyen yapabilir.
- GM paneli yalnızca Salih'in Google hesabına açıktır, hangi odada olursa olsun. Odada sunucu hesabı Google'ın imzalı jetonundan doğrular (`sunucu/gm.js`). E-posta depoda yazmaz; değiştirmek için yeni özeti `gm.js` ve `hesap.js` içindeki `GM_OZETI` satırlarına yaz.
- Oyunun kendi ağı (PeerJS) odayı kuranın tarayıcısına bağlıydı, kuran çıkınca oda kapanıyordu. Yerine `kaynak/js/net.js` yazıldı; oda Render'daki sunucudadır.
- Odada bir oyuncu yöneticidir (`net.host`): PvP maçını, mahzen seferini ve botları onun tarayıcısı yürütür. Çıkarsa ya da sekmesi uyursa sunucu başkasını seçer, maç ve sefer sürer. Yürüten kişi maçtan kendi çıkarsa `net.devret` görevi önce kalan bir oyuncuya geçirir.
- Herkes kendi canını kendi tarayıcısında tutar; isabeti vuranın ekranı bulur.
- Gönen'in ve Kartal'ın birer sahibi vardır (`net.sahip`): Alice'i, hayvanları, köylüleri o yürütür, ötekilerde kukladır. Sahip çıkarsa iş kaldığı yerden başkasına geçer.
- Yerdeki eşyayı en son dokunan sürer, durunca son yeri herkese gider. Sonradan giren son hali sahipten ister. Ateş, havuz ışığı, bahçe kapıları, radyo ve lekeler odanın ortak değeridir (`net.koy`). Gönen televizyonları ve hoparlörü de böyledir (`yayin_<ekran>`, `cast.js`).
- `ag.js` içindeki `SURUM`, `sunucu/cekirdek.js` içindekinden büyükse oyuncu "Oda sunucusu yeni sürüme geçiyor" yazısını görür. Sunucu uyuyup açılınca geçer.
- Futbol maçını bir oyuncunun tarayıcısı yürütür. Kurulum (kişi, bot, süre, zorluk) odaya ortaktır. Yürüten çıkarsa ya da donarsa maçı başkası sürdürür.
- Basket maçı da öyledir ama kendi yöneticisi vardır (maçtaki bir oyuncu, `M.hid`); çıkınca ya da donunca sıradaki oyuncu sürdürür (`devral`). Maçta olmayan ama Gönen'de olan herkes seyreder.
- Oyun masasını (poker, batak) odanın yöneticisi yürütür. Kapalı kartlar herkese yayılmaz: her oyuncuya yalnız kendi gördüğü gider, masanın bütün hali sunucuda gizli durur (`net.sakla`) ve yalnız yeni yöneticiye verilir.
- Masaya oyun eklemek: `registerTableGame({...})`, sözleşme `kaynak/js/masa.js` başında. v28 oyunları: `satranc.js` + `msatranc.js`, `mamiral.js`, `mtek.js`, `adalar.js` + `madalar.js`, `onkat.js` + `onkatkart.js` + `monkat.js`. Masanın bütün hali 16.000 harfi geçmemeli (`KASA_BOY`), geçerse yönetici değişince oyun kaybolur. `view` yalnız o oyuncunun görebileceğini döndürmeli.
- Masa hamleleri numaralı gider (`masa.js` `yol`): yönetici gördüğü numarayı bir daha işlemez, yanıtlanmayan hamle 2,5 saniyede bir aynı numarayla yeniden gönderilir. Art arda verilebilen hamleye `kal:1` konur.
- İlk giriş sahnesi `kaynak/js/acilis.js` içinde. Kamera yolu zaman anahtarlarıdır (`YOL`). Yeniden görmek için tarayıcıda `gonenciyiz.acilis` kaydını sil. Menüdeki sürüm yazısı `game.js` içinde `verTag`.
- Yeni pencere eklerken `kaynak/js/pencere.js` içindeki `LISTE`'ye yaz. Açılma sesi ve animasyonu oradan gelir, pencereye ayrıca koyma. Islaklık `islak.js`, vuruş titreşimi `game.js` içinde `titret`.
- Saat ve hava odanın `world` değerinden ve oda saatinden hesaplanır (`gun.js`), bu yüzden herkeste aynıdır.
- Sandık ve göktaşı odanın ortak değeridir (`olay`). Ak geyiği Gönen'in, martıyı Kartal'ın sahibi yürütür. Odun, taş, şişe, tavuk ve nal oyunlarında olan biten ötekilerde de görünür, puan oynayanındır.
- Kartal TV'sinin konsolu `konsol.js`: oyunlar kendi sitelerinden `sandbox` çerçevede açılır, dosyaları depoya girmez. Yeni kaset `KASETLER` listesine bir satırdır; o sitenin çerçevede gösterilmeye izin vermesi gerekir.
- v22'ye kadar oyuna yama uygulanıyordu (`yamalar.mjs`); yamalar kaynakla birleşti, eski hali git geçmişindedir.
- Hazine izi, gizli hedefler, orman koşusu, mantarlar, UFO, balık, posta turu ve ateş böcekleri her oyuncunun kendisinedir.

## Sunucunun güncellenmesi

`sunucu/sunucu.js` her açılışta `main` dalındaki son sunucu kodunu indirir ve onunla çalışır. Sunucu boşta uyuyup yeniden açıldığı için güncelleme kendiliğinden gelir. `sunucu/` altında bir dosya değişince `node _gonenciyiz/guncelle.mjs --sunucu` çalıştır; `surum.json` eskiyse test uyarır. Yalnızca `sunucu.js` ya da `package.json` değişirse Render'da elle dağıtım gerekir: xalo-gonenciyiz > Manual Deploy > Deploy latest commit. Çalışan sürüm https://xalo-gonenciyiz.onrender.com adresinde `surum` olarak yazar.

Testler: `cd _gonenciyiz/sunucu && npm ci && npm test`
