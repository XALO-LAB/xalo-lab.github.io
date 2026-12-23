// Oyuncu adlarından harf, rakam, boşluk ve _ . - dışındaki her şeyi atar (oyundaki kuralın aynısı).
export function temizAd(ad, boy) {
  return String(ad ?? '').replace(/[^\p{L}\p{N} _.-]/gu, '').trim().slice(0, boy).trim();
}
