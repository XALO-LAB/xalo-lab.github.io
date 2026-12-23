---
---
// Oda sunucusunun adresi. Render başka bir adres verirse yalnızca bu satır değişir.
window.GONENCIYIZ_SUNUCU = 'https://xalo-gonenciyiz.onrender.com';
// Üyelik sitenin sohbetiyle ortaktır; değerler _config.yml dosyasından gelir.
window.XALO_UYELIK = { adres: {{ site.sohbet_adresi | jsonify }}, anahtar: {{ site.sohbet_anahtari | jsonify }} };
