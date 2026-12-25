// Zemheri gecesi soruları: üç cevaptan yalnız birinin içinde "kara" geçer. Tasarım: zemheri-sorular.json
export const SORULAR=[
 ["Nereden gelirsin?", ["Ankara'dan.", "Kartal'dan.", "Karşıdan."]],
 ["Nereye gidersin?", ["Karlıova'ya.", "Karaköy'e.", "Sakarya'ya."]],
 ["Adın ne?", ["Karaca.", "Karınca.", "Tarkan."]],
 ["Ne taşırsın?", ["Karpuz.", "Karyola.", "Makara."]],
 ["Karnın tok mu? Ne yedin?", ["Karides.", "Karabiber.", "Karnabahar."]],
 ["Üstündeki ne renk?", ["Karamel.", "Kar beyazı.", "Karışık."]],
 ["Kimi ararsın?", ["Kardeşimi.", "Karımı.", "Karagöz'ü."]],
 ["Cebinde ne var?", ["Karanfil.", "Kartvizit.", "Karbonat."]],
 ["Seni kim yolladı?", ["Kargalar.", "Bir fukara.", "Karşı komşu."]],
 ["Gece ne duydun?", ["Karga.", "Kahkaha.", "Karaoke."]],
 ["Neden buradasın?", ["Kararımı verdim.", "Kar yağdı.", "Kayboldum."]],
 ["Neyle geldin?", ["Kaykayla.", "Kartalla.", "Karavanla."]],
 ["Benden korkar mısın?", ["Korkarım.", "Kar kadar.", "Karanlıktan korkarım."]],
 ["Ben kimim?", ["Maskara.", "Karışık biri.", "Kapıcı."]],
 ["Ateşi kim yaktı?", ["Arkadaşım.", "Karabasan.", "Kartalkaya'dan biri."]],
 ["Evin nerede?", ["Karşı kıyıda.", "34. katta.", "Karadeniz'de."]],
 ["Denizde ne gördün?", ["Karaya vuran bir balina.", "Kabaran dalga.", "Kayık."]],
 ["Saat kaç?", ["Üçe çeyrek var.", "Karanlığa beş var.", "Karıştırdım."]],
 ["Hangi mevsimdeyiz?", ["Karakış.", "Karlı bir bahar.", "Kasım."]],
 ["Yanındaki kim?", ["Kankam.", "Kardan adam.", "Karakterim."]],
 ["Ne dilersin?", ["Kahve.", "Kâr.", "Karaciğer."]],
 ["Kaç kişisiniz?", ["Kalabalığız.", "Bir karargâh dolusu.", "Kırk."]],
 ["Ne içersin?", ["Karadut şerbeti.", "Karışık meyve suyu.", "Karpuz suyu."]],
 ["Son sözün?", ["Kapat kapıyı.", "Kal sağlıcakla.", "Kara haber tez duyulur."]]
]
export const dogruMu=c=>c.toLocaleLowerCase('tr').includes('kara')
