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

Mesaj silmek için veritabanının **Data** sekmesinde `sohbet` altındaki kaydı sil. Bir üyeyi susturmak için mesajındaki `uid` değerini `engelli` altına `true` değeriyle ekle.

## Güncelleme ve silme

Aynı adla tekrar yüklenen dosya eskisinin yerine geçer. Silmek için dosyayı GitHub'da aç, sağ üstteki menüden **Delete file** seç.

## Sınırlar

- Depo herkese açık: yüklenen kodu herkes görebilir. API anahtarı veya şifre koyma.
- Tarayıcıdan yüklemede dosya başına sınır 25 MB.
- Sunucu yok: ortak skor tablosu veya çok oyunculu mod için dış servis gerekir. `localStorage` ile kayıt çalışır.
