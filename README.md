# XALO LAB

Tarayıcıda çalışan oyunlar ve programlar: https://xalo-lab.github.io

## Oyun ekleme

1. HTML dosyasına oyunun adını ver: `uzay-kacisi.html`. Boşluk ve Türkçe karakter kullanma.
2. Yükleme sayfasını aç: [oyun yükle](https://github.com/XALO-LAB/xalo-lab.github.io/upload/main/oyunlar) veya [program yükle](https://github.com/XALO-LAB/xalo-lab.github.io/upload/main/programlar).
3. Dosyayı sürükle, **Commit changes** düğmesine bas.

Site birkaç dakika içinde kendini günceller. Liste elle düzenlenmez.

## Birden fazla dosyalı oyun

Klasörü olduğu gibi yükleme sayfasına sürükle. Giriş dosyasının adı `index.html` olmalı:

```
oyunlar/uzay-kacisi/index.html
oyunlar/uzay-kacisi/oyun.js
oyunlar/uzay-kacisi/kapak.png
```

Dosya yolları göreli olmalı: `oyun.js` çalışır, `/oyun.js` çalışmaz.

## Ad, açıklama, kapak

| Sitede görünen | Nereden gelir | Yoksa |
| --- | --- | --- |
| Ad | HTML içindeki `<title>` | Dosya adı |
| Açıklama | `<meta name="description" content="...">` | Boş kalır |
| Kapak | Tek dosyada aynı adlı resim (`uzay-kacisi.png`), klasörde `kapak.png` | Otomatik desen |

Kapak 16:10 oranında PNG, JPG, WebP veya GIF olabilir.

Telefon ekranındaki simge `assets/ikonlar/uzay-kacisi.png` dosyasından gelir. Yoksa kapak kullanılır.

## Sürüm ve güncelleme notları

`_data/notlar.yml` dosyasının en üstüne kayıt ekle. Simgenin yanındaki sürüm, o uygulamanın en üstteki kaydından gelir.

## Sohbet ve üyelik

Mesajlar ve üyelikler ücretsiz bir Firebase projesinde durur. Okumak herkese açık, yazmak için Google girişi gerekir.

1. https://console.firebase.google.com adresinde proje aç, **Realtime Database** oluştur. Adresini `_config.yml` içindeki `sohbet_adresi` alanına yaz.
2. Veritabanının **Rules** sekmesine `_sohbet/kurallar.json` içeriğini yapıştır, **Publish** düğmesine bas.
3. **Authentication** bölümünde **Sign-in method** altından **Google** girişini aç.
4. **Authentication > Settings > Authorized domains** listesine `xalo-lab.github.io` ekle.
5. **Project settings > General** altında bir web uygulaması ekle. Verilen `apiKey` değerini `sohbet_anahtari` alanına yaz. Bu anahtar gizli değildir, erişimi kurallar sınırlar.

Mesaj silmek için veritabanının **Data** sekmesinde `sohbet` altındaki kaydı sil. Mesajda fotoğraf varsa `foto` altındaki aynı anahtarı da sil, yoksa fotoğraf adresini bilene açık kalır. Fotoğraflar tarayıcıda küçültülür (en fazla 200.000 karakter), üye başına günde 30 fotoğraf sınırı kurallardadır. Bir üyeyi susturmak için mesajındaki `uid` değerini `engelli` altına `true` değeriyle ekle.

## E-posta bildirimleri

Yeni sohbet mesajı ve yeni sürüm notu, sohbet üyelerine e-postayla gider. Bildirim her üyede açık başlar, isteyen mesaj kutusunun altından kapatır. Eski bir üyenin adresi, sohbeti giriş yapmış olarak ilk açışında kaydolur. Gönderen, siteye özel bir Gmail hesabındaki Google Apps Script görevidir (`_posta/`). Beş dakikada bir bakar. Aynı türden iki e-posta arasında en az bir saat bırakır, aradakileri tek e-postada toplar. Gmail'in günlük sınırı 100 alıcıdır.

1. Göndereceği Gmail hesabını Firebase'de **Project settings > Users and permissions** altında **Viewer** olarak ekle, gelen daveti o hesapla kabul et.
2. O hesapla https://script.new adresini aç. `_posta/Kod.js` içeriğini `Code.gs` dosyasına yapıştır.
3. **Project Settings** altında **Show "appsscript.json" manifest file in editor** seçeneğini aç. `_posta/appsscript.json` içeriğini o dosyaya yapıştır, kaydet.
4. Üstten `kur` işlevini seçip **Run** düğmesine bas, izinleri onayla. Kod yalnızca `GONDEREN` satırındaki hesapta çalışır. `deneme` işlevi örnek e-postaları yalnızca o hesaba gönderir.

Listeye giren herkese bir kez hoş geldin e-postası gider. Üye olmayan birini eklemek için veritabanında `bildirim` altına `elle-` ile başlayan bir anahtarla adresini yaz. Çıkmak isterse e-postayı yanıtlar, kaydını elle silersin.

Google ile giriş yapmış bir üye Gönenciyiz'de oda kurunca listedeki herkese oda kodu ve katılma bağlantısı hemen gider, beş dakikalık görevi ve saatlik arayı beklemez. Bunun için gönderen hesapla **Deploy > New deployment** aç, tür olarak **Web app** seç (**Execute as: Me**, **Who has access: Anyone**), **Deploy** de ve verilen adresi `_config.yml` içindeki `davet_adresi` alanına yaz. Misafirin ve engellenen üyenin isteği geri çevrilir. Bir üye günde en çok 3 oda için davet gönderir (`DAVET_HAKKI`); Salih'te bu sınır yok. Günlük 100 alıcı sınırı davetlerle ortaktır, son 40'ı üye davetlerine kapalıdır (`DAVET_PAYI`).

Durdurmak için `durdur` işlevini çalıştır. `_posta/Kod.js` değişirse yeni içeriği aynı yere yapıştır; davet kısmı değiştiyse **Deploy > Manage deployments** altında yeni sürüm yayınla, adres aynı kalır.

## Güncelleme ve silme

Aynı adla tekrar yüklenen dosya eskisinin yerine geçer. Silmek için dosyayı GitHub'da aç, sağ üstteki menüden **Delete file** seç.

## Sınırlar

- Depo herkese açık: yüklenen kodu herkes görebilir. API anahtarı veya şifre koyma.
- Tarayıcıdan yüklemede dosya başına sınır 25 MB.
- Sunucu yok: ortak skor tablosu veya çok oyunculu mod için dış servis gerekir. `localStorage` ile kayıt çalışır.
