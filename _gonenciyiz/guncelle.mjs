#!/usr/bin/env node
// Oyunu ana kaynaktan (kaynak/) yayın klasörüne (oyunlar/gonenciyiz/) kurar:
//   node _gonenciyiz/guncelle.mjs             kurar
//   node _gonenciyiz/guncelle.mjs --kontrol   yazmaz; yayın kaynakla aynı değilse hata verir
//   node _gonenciyiz/guncelle.mjs --sunucu    yalnız sunucu/surum.json'ı yeniler
// Modeller, sesler ve resimler yalnızca yayın klasöründe durur (assets/), buradan özetleri okunur.
// Bir hata bulursa hiçbir şey yazmadan durur.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const burasi = dirname(fileURLToPath(import.meta.url)), kaynak = join(burasi, 'kaynak'), hedef = join(burasi, '..', 'oyunlar', 'gonenciyiz');
const bilgiYolu = join(burasi, 'sunucu', 'oyun-bilgisi.json');
const GITHUB_SINIRI = 95 * 1024 * 1024;
const EKLER = ['hesap.js', 'canli.js', 'ortak.js', 'baglanti.js'];   // oyundan önce, bu sırayla yüklenir

const dur = (m) => { console.error('DURDU: ' + m); process.exit(1); };
const ozet = (v) => createHash('sha256').update(v).digest('hex').slice(0, 10);

// Oda sunucusu açılışta bu listeyle kendini günceller (sunucu/sunucu.js).
function sunucuSurumu() {
  const k = join(burasi, 'sunucu'), adlar = ['cekirdek.js', 'fark.js', 'gm.js', 'metin.js', 'oda.js', 'oyun-bilgisi.json'];
  const dosyalar = Object.fromEntries(adlar.map((ad) => [ad, createHash('sha256').update(readFileSync(join(k, ad))).digest('hex')]));
  writeFileSync(join(k, 'surum.json'), JSON.stringify({ dosyalar }, null, 2) + '\n');
}
if (process.argv[2] === '--sunucu') { sunucuSurumu(); console.log('sunucu/surum.json yazıldı.'); process.exit(); }
if (process.argv[2] && process.argv[2] !== '--kontrol') dur('Bilinmeyen seçenek. Çevrimdışı bir dosyanın farkını kaynağa işlemek için ayikla.mjs kullanılır (README.md).');
const kontrol = process.argv[2] === '--kontrol';

// ----- Kaynağı oku -----
const listele = (k) => readdirSync(k, { recursive: true, withFileTypes: true }).filter((g) => g.isFile())
  .map((g) => join(g.parentPath, g.name).slice(k.length + 1).replaceAll('\\', '/')).sort();
const dosyalar = new Map(), moduller = new Map(), varliklar = new Map();
for (const ad of listele(join(kaynak, 'js'))) {
  const veri = readFileSync(join(kaynak, 'js', ad));
  dosyalar.set('js/' + ad, veri);
  moduller.set(ad, ozet(veri));
}
for (const ad of listele(join(hedef, 'assets'))) {
  const veri = readFileSync(join(hedef, 'assets', ad));
  if (!veri.length) dur('Boş dosya: assets/' + ad);
  if (veri.length > GITHUB_SINIRI) dur('assets/' + ad + ' GitHub sınırını aşıyor.');
  varliklar.set(ad, ozet(veri));
}
for (const ad of EKLER) dosyalar.set(ad, readFileSync(join(kaynak, ad)));

// ----- Denetle: yazım hatası ve olmayan modül yayına çıkmasın -----
for (const [yol, veri] of dosyalar) {
  const modul = yol.startsWith('js/');
  try { execFileSync(process.execPath, ['--check', '--input-type=' + (modul ? 'module' : 'commonjs')], { input: veri, stdio: ['pipe', 'pipe', 'pipe'], maxBuffer: 1 << 26 }); }
  catch (e) { dur(yol + ' çalışmaz:\n' + e.stderr); }
  if (modul) for (const [, ad] of veri.toString().matchAll(/(?:\bfrom|\bimport)\s*\(?\s*['"]\.\/([\w.\-/]+\.js)['"]/g)) if (!moduller.has(ad)) dur(`${yol} olmayan bir modülü istiyor: ${ad}`);
}

// ----- index.html -----
// Adresteki ?v= özeti sayesinde değişmeyen dosya önbellekten, değişen dosya sunucudan gelir.
const sayfa = readFileSync(join(kaynak, 'index.html'), 'utf8');
// Küçük değerin iyi olduğu oyunlar, scores.js → GAMES satırlarının beşinci alanından.
const azIyi = JSON.stringify([...readFileSync(join(kaynak, 'js/scores.js'), 'utf8').matchAll(/^ \['(\w+)',(?:'[^']*',){3}1,/gm)].map((m) => m[1]));
if (azIyi === '[]') dur('scores.js içinde süreli oyun bulunamadı.');
const surumlu = (ad) => `./js/${ad}?v=${moduller.get(ad)}`;
const harita = JSON.stringify({ imports: Object.fromEntries([...moduller.keys()].map((ad) => ['./js/' + ad, surumlu(ad)])) });
const bolumler = {
  '<!-- YAP:MODULLER -->': `<script type="importmap">${harita}</script>\n` + [...moduller.keys()].map((ad) => `<link rel="modulepreload" href="${surumlu(ad)}">`).join('\n'),
  '<!-- YAP:BASLA -->': `<script>
(()=>{
 const v=${JSON.stringify(Object.fromEntries(varliklar))}
 window.assetURL=p=>v[p]?'./assets/'+p+'?v='+v[p]:null
 window.assetList=()=>Object.keys(v)
 window.GONENCIYIZ_AZ_IYI=${azIyi}
})();
</script>
<script src="sunucu-adresi.js?v=${ozet(readFileSync(join(hedef, 'sunucu-adresi.js')))}"></script>
${EKLER.map((ad) => `<script src="${ad}?v=${ozet(dosyalar.get(ad))}"></script>`).join('\n')}
<script type="module" src="${surumlu('game.js')}"></script>`,
};
let govde = sayfa;
for (const [yer, icerik] of Object.entries(bolumler)) {
  if (govde.split(yer).length !== 2) dur(`kaynak/index.html içinde ${yer} bir kez geçmeli.`);
  govde = govde.replace(yer, () => icerik);
}
dosyalar.set('index.html', Buffer.from(govde));

// Sunucunun oyundan bilmesi gerekenler: televizyon ve ekranların yeri.
const ekranlar = [...sayfa.matchAll(/\{slot:'(\w+)',name:'([^']+)',point:(\[[^\]]+\]),front:(\[[^\]]+\]),width:([\d.]+),range:([\d.]+),room:'(\w+)'\}/g)]
  .map(([, slot, name, point, front, width, range, room]) => ({ slot, name, point: JSON.parse(point), front: JSON.parse(front), width: +width, range: +range, room }));
if (!ekranlar.length) dur('Ekran listesi bulunamadı.');
const bilgi = JSON.stringify({ ekranlar }, null, 2) + '\n';

// ----- Yaz: yalnızca değişenler; artık olmayanları sil -----
const ELLE = (yol) => yol.startsWith('assets/') || yol === 'sunucu-adresi.js' || yol === 'kapak.jpg';
const degisen = [...dosyalar].filter(([yol, veri]) => { const tam = join(hedef, yol); return !existsSync(tam) || !readFileSync(tam).equals(veri); });
const fazla = listele(hedef).filter((yol) => !dosyalar.has(yol) && !ELLE(yol));
const bilgiEski = readFileSync(bilgiYolu, 'utf8') !== bilgi;
if (kontrol) {
  const fark = [...degisen.map(([yol]) => yol), ...fazla, ...(bilgiEski ? ['oyun-bilgisi.json'] : [])];
  if (fark.length) dur('Yayın kaynakla aynı değil, guncelle.mjs çalıştır:\n - ' + fark.join('\n - '));
  console.log('Yayın kaynakla aynı.');
  process.exit();
}
for (const [yol, veri] of degisen) { const tam = join(hedef, yol); mkdirSync(dirname(tam), { recursive: true }); writeFileSync(tam, veri); }
for (const yol of fazla) rmSync(join(hedef, yol));
if (bilgiEski) writeFileSync(bilgiYolu, bilgi);
sunucuSurumu();
console.log(`${/<title>(.*?)<\/title>/.exec(sayfa)?.[1]}: ${moduller.size} modül, ${varliklar.size} varlık. ${degisen.length} dosya yazıldı, ${fazla.length} dosya silindi.`);
