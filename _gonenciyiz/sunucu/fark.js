// İki JSON değeri arasındaki farkı çıkarır. Sunucu her yanıtta odanın tamamı yerine
// yalnızca değişeni yollar; ayda 5 GB'lık ücretsiz trafik sınırı bu sayede yeter.
// Dönüş: undefined = aynı, [değer] = tümden değişti, {anahtar: fark, ...} = kısmen değişti.
// Silinen anahtar 0 ile gösterilir. Tersi, istemcideki baglanti.js içinde: uygula().
const nesne = (x) => x !== null && typeof x === 'object';

export function fark(eski, yeni) {
  if (Object.is(eski, yeni)) return undefined;
  const ayniTur = nesne(eski) && nesne(yeni) && Array.isArray(eski) === Array.isArray(yeni);
  if (!ayniTur || (Array.isArray(yeni) && eski.length !== yeni.length)) return [yeni];
  const cikti = {};
  let degisti = false;
  for (const k of Object.keys(yeni)) {
    if (yeni[k] === undefined) continue;
    const d = fark(eski[k], yeni[k]);
    if (d !== undefined) { cikti[k] = d; degisti = true; }
  }
  for (const k of Object.keys(eski)) {
    if (eski[k] !== undefined && yeni[k] === undefined) { cikti[k] = 0; degisti = true; }
  }
  return degisti ? cikti : undefined;
}
