// Gönenciyiz oda sunucusu. Tek süreç, veritabanı yok.
//   GET  /            çalışıyor mu, hangi sürüm
//   WS   /ws          bir oyuncunun odası
// Tarayıcıdan (ag.js):
//   {k:'q', i, r, b}      istek; yanıtı {k:'a', i, s: durum kodu, b}
//        r: gir (odaya gir ya da kur), devam (kopan bağlantı geri geldi), cik, bildir, teklif, kabul, vazgec, mac, yonetici,
//           gm (hesabı doğrula), dunya, etki, gmyap, ekran
//   {k:'p', d, q}         duruş farkı; q: yöneticinin botu
//   {k:'e', t, d, to, yer} oyunun kendi olayı
//   {k:'kv', a, v}        odanın ortak nesnesi
//   {k:'kasa', a, v}      yöneticinin gizli durumu; tarayıcıya {k:'kasa', v: hepsi} yalnız yeni yöneticiye
//   {k:'bot', b} {k:'botsil', q}
// Tarayıcıya: {k:'o', …değişen oda durumu} {k:'P', d:[[pid, duruş farkı]…]} {k:'e', t, d, f} {k:'kv', a, v, f} {k:'bye', m}
// Skorlar ve hesaplar burada durmaz; tarayıcı onları Firebase'e yazar (hesap.js).
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { WebSocketServer } from 'ws';
import { Oda, Hata, yeniKod } from './oda.js';
import { gmMi } from './gm.js';
import { fark } from './fark.js';

export const SURUM = 4;          // ag.js bundan eskisine bağlanmaz
const ODA_SINIRI = 40;
const TUR = 50;                  // duruşlar bu aralıkla toplu dağıtılır
const KOTA = 400, KOTA_HIZI = 0.16;   // en çok 400 ileti birikir, saniyede 160 dolar
const IZINLI = (process.env.IZINLI_ADRESLER || 'https://xalo-lab.github.io').split(',');
let acikOda = () => true;
const izinli = (o) => IZINLI.includes(o);
// Oyuncudan gelen hiçbir metin karşı tarafta HTML etiketi olamasın.
const yaz = (m) => JSON.stringify(m).replaceAll('<', '‹');

export function sunucuKur({ gmKontrol = gmMi } = {}) {
  // Oyunun kendisinden çıkarılan bilgiler; guncelle.mjs yazar.
  const bilgi = JSON.parse(readFileSync(new URL('./oyun-bilgisi.json', import.meta.url), 'utf8'));
  const odalar = new Map();      // kod → Oda

  const gonder = (p, m) => { if (p.ws?.readyState === 1) p.ws.send(yaz(m)); };

  function temizle(now = Date.now()) {
    for (const [kod, oda] of odalar) { oda.adim(now); if (oda.bos) odalar.delete(kod); }
  }
  const supurge = setInterval(temizle, 1000);
  const tur = setInterval(() => { for (const oda of odalar.values()) oda.bosalt(); }, TUR);

  function gir(b, now) {
    let oda;
    if (b.action === 'create') {
      temizle(now);
      if (odalar.size >= ODA_SINIRI) throw new Hata(503, 'Sunucu dolu. Biraz sonra tekrar dene.');
      let kod;
      do kod = yeniKod(); while (odalar.has(kod));
      oda = new Oda(kod, bilgi.ekranlar, b.world, now, gonder);
    } else {
      oda = odalar.get(String(b.code || '').trim().toUpperCase());
      if (!oda) throw new Hata(404, 'Bu kodla açık bir oda yok.');
    }
    const p = oda.katil(b, now);
    odalar.set(oda.kod, oda);
    return [oda, p];
  }
  const tanit = (oda, p, now) => ({ code: oda.kod, token: p.token, pid: p.pid, name: p.ad, coat: p.renk, oda: oda.anlik(p, now) });

  // ----- HTTP -----
  const http = createServer((istek, yanit) => {
    const bulundu = istek.url.split('?')[0] === '/' && istek.method === 'GET';
    yanit.setHeader('Vary', 'Origin');
    if (izinli(istek.headers.origin)) yanit.setHeader('Access-Control-Allow-Origin', istek.headers.origin);
    yanit.writeHead(bulundu ? 200 : 404, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    const oyuncu = [...odalar.values()].reduce((a, o) => a + o.oyuncular.size, 0);
    yanit.end(JSON.stringify(bulundu ? { oyun: 'gonenciyiz', durum: 'çalışıyor', surum: SURUM, oda: odalar.size, oyuncu } : { error: 'Bilinmeyen adres.' }));
  });

  // ----- WebSocket -----
  const wss = new WebSocketServer({
    server: http, path: '/ws', maxPayload: 65_536,
    verifyClient: ({ origin }) => izinli(origin),
    perMessageDeflate: { threshold: 0, zlibDeflateOptions: { level: 6, memLevel: 7 } },
  });
  wss.on('connection', (ws) => {
    let oda = null, p = null, oncekiMac;
    let kota = KOTA, kotaZamani = Date.now();
    const bagla = (o, q) => {
      oda = o; p = q; oncekiMac = undefined;
      const eski = q.ws; q.ws = ws; q.koptu = 0; q.canli = q.gorulme = Date.now();
      if (eski && eski !== ws) eski.close(1000, 'Başka bağlantı');
    };
    const istek = {
      gir: (b, now) => { const [o, q] = gir(b, now); bagla(o, q); return tanit(o, q, now); },
      devam: (b, now) => {
        const o = odalar.get(b.kod), q = o?.oyuncular.get(b.token);
        if (!q) throw new Hata(410, 'Oda kapandı.');
        bagla(o, q); o.sorumluSec(now);
        o.yay({ k: 'e', t: '_geri', d: 1, f: q.pid }, q);
        return tanit(o, q, now);
      },
      cik: () => { oda.ayril(p.token); oda = p = null; temizle(); return {}; },
      bildir: (b, now) => oda.bildir(p, b, now),
      teklif: (b, now) => oda.teklifEt(p, b, now),
      kabul: (b) => oda.kabulEt(p, b),
      vazgec: (b) => oda.vazgec(p, b),
      yonetici: (b, now) => oda.yoneticiIste(p, now),
      dunya: (b) => oda.dunyaAyarla(p, b),
      etki: (b, now) => oda.etki(p, b, now),
      gmyap: (b) => oda.gmYap(p, b),
      mac: (b, now) => {
        // Kopya şart: oyuncu nesneleri yerinde değişir, fark eskisine göre alınır.
        const yeni = structuredClone(oda.macEsle(p, b, now)), f = fark(oncekiMac, yeni) ?? {};
        oncekiMac = yeni;
        return f;
      },
    };
    ws.canli = true;
    ws.on('pong', () => { ws.canli = true; });
    ws.on('error', () => {});
    ws.on('message', async (ham) => {
      const now = Date.now();
      kota = Math.min(KOTA, kota + (now - kotaZamani) * KOTA_HIZI);
      kotaZamani = now;
      if (--kota < 0) return ws.close(1008, 'Çok fazla istek');
      let m;
      try { m = JSON.parse(ham); } catch { return ws.close(1003, 'Bozuk ileti'); }
      if (!m || typeof m !== 'object') return ws.close(1003, 'Bozuk ileti');
      if (p && oda.oyuncular.get(p.token) !== p) oda = p = null;     // süresi dolup düşürülmüş
      if (m.k !== 'q') {
        // Sayfası yenilenmemiş eski oyun: {i, r, t, b}
        if (!m.k && m.r) return ws.send(yaz({ i: m.i, s: 410, d: { error: 'Oyun güncellendi. Sayfayı yenile.' } }));
        if (!p) return;
        p.gorulme = now;
        if (m.k === 'p') oda.poz(p, m.d, m.q, now);
        else if (m.k === 'e') oda.olay(p, m);
        else if (m.k === 'kv') oda.ortakYaz(p, m.a, m.v);
        else if (m.k === 'kasa') oda.kasaYaz(p, m.a, m.v);
        else if (m.k === 'bot') oda.botEkle(p, m.b);
        else if (m.k === 'botsil') oda.botSil(p, m.q);
        return;
      }
      let s = 200, b;
      try {
        if (m.r === 'gm') {
          const q = p;
          if (!q || !(await gmKontrol(m.b?.jeton))) throw new Hata(403, 'GM izni bu hesapta yok.');
          q.gm = true; b = {};
        } else if (m.r === 'ekran') {
          if (!p) throw new Hata(410, 'Oturum sona erdi.');
          const y = m.b ? oda.ekranYonet(m.b, now) : { durum: 200, veri: oda.ekranDurumu(now) };
          s = y.durum; b = y.veri;
        } else {
          if (!Object.hasOwn(istek, m.r)) throw new Hata(404, 'Bilinmeyen istek.');
          if (!p && m.r !== 'gir' && m.r !== 'devam') throw new Hata(410, 'Oturum sona erdi.');
          b = istek[m.r](m.b || {}, now);
        }
      } catch (e) {
        if (!(e instanceof Hata)) console.error(e);
        s = e instanceof Hata ? e.durum : 500;
        b = { error: e instanceof Hata ? e.message : 'Sunucu hatası.' };
      }
      ws.send(yaz({ k: 'a', i: m.i, s, b }));
    });
    ws.on('close', () => { if (p?.ws === ws) { p.koptu = Date.now(); p.ws = null; oda.sorumluSec(p.koptu); } });
  });
  const nabiz = setInterval(() => {
    for (const ws of wss.clients) {
      if (!ws.canli) { ws.terminate(); continue; }
      ws.canli = false;
      ws.ping();
    }
  }, 30_000);
  for (const z of [supurge, tur, nabiz]) z.unref();
  http.on('close', () => { clearInterval(supurge); clearInterval(tur); clearInterval(nabiz); });
  acikOda = () => odalar.size > 0;
  return { http, wss };
}

// Boşken yeni sürüm çıkmışsa süreci kapatır; Render yeniden açar ve sunucu.js son sürümü indirir.
// Yalnız sunucu.js'in indirdiği kopyada (guncel/) çalışır.
if (import.meta.url.includes('/guncel/')) {
  const KAYNAK = process.env.KAYNAK || 'https://raw.githubusercontent.com/XALO-LAB/xalo-lab.github.io/main/_gonenciyiz/sunucu/';
  const ozet = (ad) => createHash('sha256').update(readFileSync(new URL(ad, import.meta.url))).digest('hex');
  setInterval(yenilikBak, 120_000).unref();
  async function yenilikBak() {
    if (acikOda()) return;
    try {
      const y = await fetch(KAYNAK + 'surum.json', { signal: AbortSignal.timeout(8000), cache: 'no-store' });
      if (!y.ok) return;
      const { dosyalar } = await y.json();
      if (Object.entries(dosyalar).some(([ad, o]) => ozet(ad) !== o) && !acikOda()) { console.log('Yeni sürüm var, yeniden açılıyor.'); process.exit(1); }
    } catch (e) { console.error('Sürüm denetimi:', e.message); }
  }
}
