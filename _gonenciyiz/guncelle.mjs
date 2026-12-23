#!/usr/bin/env node
// Gönenciyiz'in tek dosyalık çevrimdışı sürümünü siteye kurar:
//   node _gonenciyiz/guncelle.mjs <gonenciyiz-offline-vNN.html>
// Kod ve varlıkları ayrı dosyalara böler, sunucunun oyundan bilmesi gerekenleri çıkarır.
// Beklenen bir parça bulunamazsa hiçbir şey yazmadan durur.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const burasi = dirname(fileURLToPath(import.meta.url));
const hedef = process.env.HEDEF || join(burasi, '..', 'oyunlar', 'gonenciyiz');
const bilgiYolu = process.env.BILGI || join(burasi, 'sunucu', 'oyun-bilgisi.json');
const GITHUB_SINIRI = 95 * 1024 * 1024;

const dur = (m) => { console.error('DURDU: ' + m); process.exit(1); };
const ozet = (v) => createHash('sha256').update(v).digest('hex').slice(0, 10);

const kaynak = process.argv[2] || dur('Oyun dosyasını ver: node _gonenciyiz/guncelle.mjs <dosya.html>');
const html = readFileSync(kaynak, 'utf8');

// ----- Gömülü dosyaları ayır -----
const dosyalar = new Map();    // site yolu → Buffer
const moduller = new Map();    // ad → özet
const varliklar = new Map();   // ad → özet
function yolKontrol(ad) {
  if (!/^[\w.\-/ ]+$/.test(ad) || posix.normalize(ad) !== ad || ad.startsWith('/') || ad.startsWith('..')) dur('Beklenmeyen dosya adı: ' + ad);
}
let govde = html.replace(/<script type="text\/plain" data-(file|asset)="([^"]+)"[^>]*>([\s\S]*?)<\/script>\n?/g, (_, tur, ad, icerik) => {
  yolKontrol(ad);
  const veri = tur === 'file' ? Buffer.from(icerik) : Buffer.from(icerik.trim(), 'base64');
  if (!veri.length) dur('Boş dosya: ' + ad);
  if (veri.length > GITHUB_SINIRI) dur(ad + ' GitHub sınırını aşıyor.');
  dosyalar.set((tur === 'file' ? 'js/' : 'assets/') + ad, veri);
  (tur === 'file' ? moduller : varliklar).set(ad, ozet(veri));
  return '';
});
if (!moduller.has('game.js') || !varliklar.size) dur('Dosyada gömülü oyun kodu yok. Çevrimdışı sürümü ver.');

// ----- Çevrimdışı taklit ve yükleyici -----
const betikler = [...govde.matchAll(/<script>([\s\S]*?)<\/script>/g)];
const tekBetik = (iz, ad) => {
  const b = betikler.filter(([, k]) => k.includes(iz));
  if (b.length !== 1) dur(ad + ' bulunamadı (' + b.length + ' eşleşme).');
  return b[0];
};
const taklit = tekBetik('window.fetch=async', 'Çevrimdışı sunucu taklidi');
const yukleyici = tekBetik('script[type="text/plain"][data-file]', 'Modül yükleyici');

// Dosyaya gömülü profil Salih'in kendisi. Ziyaretçi boş profille başlasın.
const BOS = "SEED={world:{sky:0,weather:0},milestones:0,gear:0,profile:null,coins:0}\n";
const temizTaklit = taklit[1].replace(/\bSEED=\{.*\}\n/, () => BOS);
if (temizTaklit === taklit[1]) dur('Taklitteki SEED satırı bulunamadı.');

// ----- Sunucunun bilmesi gerekenler -----
const azIyi = /LOW=(\[[^\]]*\])/.exec(taklit[1])?.[1] ?? dur('LOW listesi bulunamadı.');
const ekranlar = [...taklit[1].matchAll(/\{slot:'(\w+)',name:'([^']+)',point:(\[[^\]]+\]),front:(\[[^\]]+\]),width:([\d.]+),range:([\d.]+),room:'(\w+)'\}/g)]
  .map(([, slot, name, point, front, width, range, room]) => ({ slot, name, point: JSON.parse(point), front: JSON.parse(front), width: +width, range: +range, room }));
if (!ekranlar.length) dur('Ekran listesi bulunamadı.');
const bilgi = JSON.stringify({ ekranlar }, null, 2) + '\n';

// Sunucunun dayandığı oyun kodu. Değiştiyse oda.js gözden geçirilmeli.
const kod = (ad) => dosyalar.get('js/' + ad)?.toString() ?? '';
const parca = (ad, re) => re.exec(kod(ad))?.[0] ?? '';
const sozlesme = {
  'konum dizisi (wirePose)': parca('game.js', /function wirePose\(\)\{[\s\S]*?\n\}/),
  'oda durumu (roomState)': parca('game.js', /\n roomState\(data[\s\S]*?\n \},/),
  'dövüş (matchState)': parca('game.js', /function matchState\([\s\S]*?\n\}/),
  'oda istemcisi (party.js)': kod('party.js'),
  'ekran istemcisi (cast.js)': parca('cast.js', /async function query\([\s\S]*?\n \}/),
  'görünüm alanları (people.js)': parca('people.js', /export const starter=.*/),
  'oda sınırları': parca('game.js', /const rooms=\{.*/),
  'çevrimdışı taklit': temizTaklit,
  'maç ağı (gmatch.js)': parca('gmatch.js', /async function sync\([\s\S]*?\n \}/) + parca('gmatch.js', / function pack\(.*/),
  'skor kaydı (scores.js)': parca('scores.js', /export function makeScores[\s\S]*?\n\}/),
  'tarayıcı kayıtları (hesap.js → KAYITLAR)': [...new Set([...dosyalar].filter(([y]) => y.startsWith('js/')).flatMap(([, v]) =>
    [...v.toString().matchAll(/localStorage\.setItem\(([^,]+)|\bKEY=('[^']+')/g)].map((m) => m[1] || m[2])))].sort().join('\n'),
};
for (const [ad, k] of Object.entries(sozlesme)) if (!k) dur('Oyunda beklenen bölüm yok: ' + ad);
const yeniSozlesme = Object.fromEntries(Object.entries(sozlesme).map(([ad, k]) => [ad, ozet(k)]));
const sozlesmeYolu = join(burasi, 'sozlesme.json');
const eskiSozlesme = existsSync(sozlesmeYolu) ? JSON.parse(readFileSync(sozlesmeYolu, 'utf8')) : {};

// ----- Yamalar: oyunun odaya yollamadığı görünüm ve hareketler canli.js'e bağlanır -----
const YAMALAR = {
  'game.js': [
    ['avatarV2=av;playerMotion=av.animate', 'avatarV2=av;playerMotion=GONENCIYIZ_CANLI.sar(av.animate,look)'],
    ['makeAvatar(object,mapLook(look),{holdModel:(kind,g)=>itemModel({group,tube,bulb,box,mesh},kind,g)})', "makeAvatar(object,mapLook(look),{holdModel:(kind,g)=>heldModel(kind,g,look?.v2?.skins?.[kind]||'')})"],
  ],
  'party.js': [
    ["const look=data.style?data.style.join(','):styleKeys.map(k=>data.appearance[k]).join(',')", "const look=(data.style?data.style.join(','):styleKeys.map(k=>data.appearance[k]).join(','))+(data.bak?JSON.stringify(data.bak):'')"],
    ['data.appearance=styleFrom(data.style)', 'data.appearance={...styleFrom(data.style),...(data.bak?{v2:data.bak}:{})}'],
    ['lerp(5),a.position.y>.02,lerp(6)', 'lerp(5),GONENCIYIZ_CANLI.havada(q,a.position.y),lerp(6)'],
    ['lie:B[11]===7,gear:B[13]?0:q.combat.gear})', 'lie:B[11]===7,gear:B[13]?0:q.combat.gear,...GONENCIYIZ_CANLI.uygula(q,dt)});GONENCIYIZ_CANLI.arac(q,dt)'],
  ],
};
for (const [ad, liste] of Object.entries(YAMALAR)) {
  let k = kod(ad);
  for (const [eski, yeni] of liste) {
    if (k.split(eski).length !== 2) dur(`${ad} içinde yamanacak satır bulunamadı: ${eski}`);
    k = k.replace(eski, () => yeni);
  }
  if (ad === 'game.js') k += '\nGONENCIYIZ_CANLI.oyun={skins:()=>GS.skins,skate,heldModel,T}\n';
  dosyalar.set('js/' + ad, Buffer.from(k));
  moduller.set(ad, ozet(k));
}

// ----- index.html -----
// Adresteki ?v= özeti sayesinde değişmeyen dosya önbellekten, değişen dosya sunucudan gelir.
const baglanti = readFileSync(join(burasi, 'baglanti.js')), hesap = readFileSync(join(burasi, 'hesap.js')), canli = readFileSync(join(burasi, 'canli.js'));
const adres = readFileSync(join(hedef, 'sunucu-adresi.js'));
const js = (ad) => `./js/${ad}`, surumlu = (ad) => `${js(ad)}?v=${moduller.get(ad)}`;
const harita = JSON.stringify({ imports: Object.fromEntries([...moduller.keys()].map((ad) => [js(ad), surumlu(ad)])) });
const onYukle = [...moduller.keys()].map((ad) => `<link rel="modulepreload" href="${surumlu(ad)}">`).join('\n');
const basla = `<script>
(()=>{
 const v=${JSON.stringify(Object.fromEntries(varliklar))}
 window.assetURL=p=>v[p]?'./assets/'+p+'?v='+v[p]:null
 window.assetList=()=>Object.keys(v)
 window.GONENCIYIZ_AZ_IYI=${azIyi}
})();
</script>
<script src="sunucu-adresi.js?v=${ozet(adres)}"></script>
<script src="hesap.js?v=${ozet(hesap)}"></script>
<script src="canli.js?v=${ozet(canli)}"></script>
<script src="baglanti.js?v=${ozet(baglanti)}"></script>
<script type="module" src="${surumlu('game.js')}"></script>`;
govde = govde.replace(taklit[0], () => `<script>${temizTaklit}</script>`)
  .replace(yukleyici[0], () => basla)
  .replace('</title>', () => `</title>\n<script type="importmap">${harita}</script>\n${onYukle}`);
dosyalar.set('index.html', Buffer.from(govde));
dosyalar.set('baglanti.js', baglanti);
dosyalar.set('hesap.js', hesap);
dosyalar.set('canli.js', canli);

// ----- Yaz: yalnızca değişenler, artık olmayanları sil -----
const KORUNAN = new Set(['sunucu-adresi.js', 'kapak.jpg']);
mkdirSync(hedef, { recursive: true });
let yazilan = 0, silinen = 0;
for (const [yol, veri] of dosyalar) {
  const tam = join(hedef, yol);
  if (existsSync(tam) && readFileSync(tam).equals(veri)) continue;
  mkdirSync(dirname(tam), { recursive: true });
  writeFileSync(tam, veri);
  yazilan++;
}
for (const g of readdirSync(hedef, { recursive: true, withFileTypes: true })) {
  if (!g.isFile()) continue;
  const tam = join(g.parentPath, g.name), yol = tam.slice(hedef.length + 1).replaceAll('\\', '/');
  if (!dosyalar.has(yol) && !KORUNAN.has(yol)) { rmSync(tam); silinen++; }
}
writeFileSync(bilgiYolu, bilgi);
if (!process.env.HEDEF) writeFileSync(sozlesmeYolu, JSON.stringify(yeniSozlesme, null, 2) + '\n');

console.log(`${/<title>(.*?)<\/title>/.exec(html)?.[1]}: ${moduller.size} modül, ${varliklar.size} varlık. ${yazilan} dosya yazıldı, ${silinen} dosya silindi.`);
const degisen = Object.keys(yeniSozlesme).filter((k) => eskiSozlesme[k] && eskiSozlesme[k] !== yeniSozlesme[k]);
if (degisen.length) console.log('DİKKAT: sunucunun dayandığı kod değişti, sunucu/oda.js ile karşılaştır:\n - ' + degisen.join('\n - '));
