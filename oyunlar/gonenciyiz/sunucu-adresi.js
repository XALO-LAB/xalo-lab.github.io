---
---
// Oda sunucusunun adresi. Render başka bir adres verirse yalnızca bu satır değişir.
window.GONENCIYIZ_SUNUCU = 'https://xalo-gonenciyiz.onrender.com';
// Üyelik sitenin sohbetiyle ortaktır; değerler _config.yml dosyasından gelir.
// Oda kurulunca davet e-postası gönderen adres (_posta/Kod.js → doPost).
window.GONENCIYIZ_DAVET = {{ site.davet_adresi | jsonify }};
window.XALO_UYELIK = { adres: {{ site.sohbet_adresi | jsonify }}, anahtar: {{ site.sohbet_anahtari | jsonify }} };
