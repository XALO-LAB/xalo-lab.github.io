// Gönenciyiz oda sunucusu. Tek süreç, veritabanı yok.
//   GET  /            çalışıyor mu
//   GET  /api/scores  ortak skor tablosu      POST /api/scores  skor ekle ya da birleştir
//   WS   /ws          oda, ortak TV ve yönetici işlemleri
// WebSocket iletisi: {i: sıra, r: 'room'|'screens'|'profile', t: token, b: gövde}
// Yanıt: {i, s: durum kodu, d: veri} ya da oda eşitlemesinde {i, s, f: bir önceki yanıta göre fark}
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { WebSocketServer } from 'ws';
import { Oda, Hata, yeniKod } from './oda.js';
import { Skorlar } from './skor.js';
import { fark } from './fark.js';

const ODA_SINIRI = 40;
const IZINLI = (process.env.IZINLI_ADRESLER || 'https://xalo-lab.github.io').split(',');
const izinli = (o) => IZINLI.includes(o);

export function sunucuKur() {
  // Oyunun kendisinden çıkarılan bilgiler; guncelle.mjs yazar.
  const bilgi = JSON.parse(readFileSync(new URL('./oyun-bilgisi.json', import.meta.url), 'utf8'));
  const odalar = new Map();      // kod → Oda
  const oturumlar = new Map();   // token → Oda
  const skorlar = new Skorlar(bilgi.azIyi);
  const acilis = randomBytes(4).toString('hex');

  function odaBul(token) {
    const oda = oturumlar.get(token);
    if (!oda) throw new Hata(410, 'Oturum sona erdi.');
    return [oda, oda.bul(token)];
  }

  function temizle(now = Date.now()) {
    for (const [kod, oda] of odalar) { oda.adim(now); if (oda.bos) odalar.delete(kod); }
    for (const [token, oda] of oturumlar) if (!oda.oyuncular.has(token)) oturumlar.delete(token);
  }
  const supurge = setInterval(temizle, 5000);
  supurge.unref();

  function odaIslemi(token, body, now) {
    if (body.action === 'create' || body.action === 'join') {
      let oda;
      if (body.action === 'create') {
        temizle(now);
        if (odalar.size >= ODA_SINIRI) throw new Hata(503, 'Sunucu dolu. Biraz sonra tekrar dene.');
        let kod;
        do kod = yeniKod(); while (odalar.has(kod));
        oda = new Oda(kod, bilgi.ekranlar, body.world, now);
      } else {
        oda = odalar.get(String(body.code || '').trim().toUpperCase());
        if (!oda) throw new Hata(404, 'Bu kodla açık bir oda yok.');
      }
      const p = oda.katil(body, now);
      odalar.set(oda.kod, oda);
      oturumlar.set(p.token, oda);
      return { code: oda.kod, token: p.token, pid: p.pid, coat: p.gorunum[8], ...oda.durum(p, now) };
    }
    if (body.action === 'leave') { oturumlar.get(token)?.ayril(token); temizle(now); return {}; }
    const [oda, p] = odaBul(token);
    if (body.action === 'sync') return oda.esitle(p, body, now);
    if (body.action === 'offer') return oda.teklifEt(p, body, now);
    if (body.action === 'accept') return oda.kabulEt(p, body, now);
    if (body.action === 'cancel') return oda.vazgec(p, body);
    throw new Hata(400, 'Bilinmeyen işlem.');
  }

  function islet(route, token, body, now) {
    if (route === 'room') return { durum: 200, veri: odaIslemi(token, body || {}, now) };
    const [oda, p] = odaBul(token);
    if (route === 'screens') return body ? oda.ekranYonet(body, now) : { durum: 200, veri: oda.ekranDurumu(now) };
    if (route === 'profile' && body?.action === 'world') return { durum: 200, veri: oda.dunyaAyarla(p, body, now) };
    if (route === 'profile' && body?.action === 'give') return { durum: 200, veri: oda.ekipmanVer(p, body) };
    if (route === 'profile' && body?.action === 'effect') return { durum: 200, veri: oda.etki(p, body, now) };
    throw new Hata(404, 'Bilinmeyen adres.');
  }

  // ----- HTTP -----
  const http = createServer((istek, yanit) => {
    const origin = istek.headers.origin, url = new URL(istek.url, 'http://x');
    const bitir = (durum, veri) => {
      let govde = Buffer.from(JSON.stringify(veri));
      if (govde.length > 600 && /\bgzip\b/.test(istek.headers['accept-encoding'] || '')) {
        govde = gzipSync(govde);
        yanit.setHeader('Content-Encoding', 'gzip');
      }
      yanit.writeHead(durum, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      yanit.end(govde);
    };
    yanit.setHeader('Vary', 'Origin');
    if (izinli(origin)) {
      yanit.setHeader('Access-Control-Allow-Origin', origin);
      yanit.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      yanit.setHeader('Access-Control-Max-Age', '86400');
    }
    if (istek.method === 'OPTIONS') return yanit.writeHead(204).end();
    if (url.pathname === '/' && istek.method === 'GET') {
      return bitir(200, { oyun: 'gonenciyiz', durum: 'çalışıyor', oda: odalar.size, oyuncu: oturumlar.size });
    }
    if (url.pathname !== '/api/scores') return bitir(404, { error: 'Bilinmeyen adres.' });
    const surum = () => acilis + '.' + skorlar.surum;
    if (istek.method === 'GET') {
      if (url.searchParams.get('v') === surum()) return bitir(200, { v: surum(), ayni: true });
      return bitir(200, { v: surum(), acilis, ...skorlar.tablo() });
    }
    if (istek.method !== 'POST' || !izinli(origin)) return bitir(403, { error: 'İzin yok.' });
    let ham = '';
    istek.setEncoding('utf8');
    istek.on('data', (p) => { ham += p; if (ham.length > 300_000) istek.destroy(); });
    istek.on('end', () => {
      let body;
      try { body = JSON.parse(ham); } catch { return bitir(400, { error: 'Bozuk istek.' }); }
      if (!body || typeof body !== 'object') return bitir(400, { error: 'Bozuk istek.' });
      if (body.birlestir) skorlar.birlestir(body.birlestir); else skorlar.ekle(body, Date.now());
      bitir(200, { ok: true });
    });
  });

  // ----- WebSocket -----
  const wss = new WebSocketServer({
    server: http, path: '/ws', maxPayload: 16_384,
    verifyClient: ({ origin }) => izinli(origin),
    perMessageDeflate: { threshold: 0, zlibDeflateOptions: { level: 6, memLevel: 7 } },
  });
  wss.on('connection', (ws) => {
    let onceki;            // bu bağlantıya yollanan son oda durumu
    let sonToken = '';
    let kota = 60, kotaZamani = Date.now();
    ws.canli = true;
    ws.on('pong', () => { ws.canli = true; });
    ws.on('error', () => {});
    ws.on('message', (ham) => {
      const now = Date.now();
      kota = Math.min(60, kota + (now - kotaZamani) * 0.04);
      kotaZamani = now;
      if (--kota < 0) return ws.close(1008, 'Çok fazla istek');
      let m;
      try { m = JSON.parse(ham); } catch { return ws.close(1003, 'Bozuk ileti'); }
      if (!m || typeof m !== 'object') return ws.close(1003, 'Bozuk ileti');
      let cevap;
      try {
        const { durum, veri } = islet(m.r, m.t, m.b, now);
        if (m.r === 'room' && m.b?.action === 'sync') {
          // Kopya şart: oyuncu nesneleri yerinde değişir, fark eskisine göre alınır.
          const yeni = structuredClone(veri);
          cevap = { i: m.i, s: durum, f: fark(onceki, yeni) ?? {} };
          onceki = yeni;
        } else cevap = { i: m.i, s: durum, d: veri };
        const token = veri.token || m.t;
        const p = token && oturumlar.get(token)?.oyuncular.get(token);
        if (p) { p.koptu = 0; p.ws = ws; sonToken = token; }
      } catch (e) {
        if (!(e instanceof Hata)) console.error(e);
        cevap = { i: m.i, s: e instanceof Hata ? e.durum : 500, d: { error: e instanceof Hata ? e.message : 'Sunucu hatası.' } };
      }
      ws.send(JSON.stringify(cevap));
    });
    ws.on('close', () => {
      const p = oturumlar.get(sonToken)?.oyuncular.get(sonToken);
      if (p?.ws === ws) p.koptu = Date.now();
    });
  });
  const nabiz = setInterval(() => {
    for (const ws of wss.clients) {
      if (!ws.canli) { ws.terminate(); continue; }
      ws.canli = false;
      ws.ping();
    }
  }, 30_000);
  nabiz.unref();
  http.on('close', () => { clearInterval(supurge); clearInterval(nabiz); });
  return { http, wss };
}

if (import.meta.main ?? process.argv[1] === new URL(import.meta.url).pathname) {
  const port = process.env.PORT || 8787;
  sunucuKur().http.listen(port, () => console.log('Gönenciyiz sunucusu açık, kapı ' + port));
}
