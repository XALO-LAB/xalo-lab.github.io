// Başlatıcı. Sunucu her açılışta depodaki son sürümü indirip onunla çalışır; ücretsiz sunucu boşta uyuyup
// yeniden açıldığı için oyun güncellemesi buraya kendiliğinden ulaşır, elle dağıtım gerekmez.
// Dosya listesi ve özetler surum.json'dadır (guncelle.mjs yazar). İndirme ya da özet tutmazsa eldeki sürümle açılır.
// Bu dosya kendini güncellemez: yeni bir npm paketi ya da burada bir değişiklik, Render'da elle dağıtım ister.
import { createHash } from 'node:crypto';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';

const KAYNAK = process.env.KAYNAK || 'https://raw.githubusercontent.com/XALO-LAB/xalo-lab.github.io/main/_gonenciyiz/sunucu/';

export async function indir(kaynak, klasor) {
  const al = async (ad) => {
    const y = await fetch(kaynak + ad, { signal: AbortSignal.timeout(6000) });
    if (!y.ok) throw new Error(ad + ': ' + y.status);
    return Buffer.from(await y.arrayBuffer());
  };
  const { dosyalar } = JSON.parse(await al('surum.json'));
  const inen = await Promise.all(Object.entries(dosyalar).map(async ([ad, ozet]) => {
    if (!/^[\w-]+\.(js|json)$/.test(ad)) throw new Error('Beklenmeyen dosya adı: ' + ad);
    const veri = await al(ad);
    if (createHash('sha256').update(veri).digest('hex') !== ozet) throw new Error(ad + ': özet tutmadı');
    return [ad, veri];
  }));
  rmSync(klasor, { recursive: true, force: true });
  mkdirSync(klasor, { recursive: true });
  for (const [ad, veri] of inen) writeFileSync(new URL(ad, klasor), veri);
  return new URL('cekirdek.js', klasor).href;
}

if (import.meta.main ?? process.argv[1] === new URL(import.meta.url).pathname) {
  let modul;
  try { modul = await import(await indir(KAYNAK, new URL('./guncel/', import.meta.url))); }
  catch (e) { console.error('Son sürüm alınamadı, eldeki sürüm açılıyor:', e.message); modul = await import('./cekirdek.js'); }
  const port = process.env.PORT || 8787;
  modul.sunucuKur().http.listen(port, () => console.log('Gönenciyiz sunucusu açık, sürüm ' + modul.SURUM + ', kapı ' + port));
}
