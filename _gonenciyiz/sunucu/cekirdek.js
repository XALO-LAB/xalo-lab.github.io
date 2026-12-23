// Gönenciyiz oda sunucusu. Tek süreç, veritabanı yok.
//   GET  /            çalışıyor mu
//   WS   /ws          oda, takım maçı, ortak TV ve yönetici işlemleri
// WebSocket iletisi: {i: sıra, r: 'room'|'match'|'olay'|'gm'|'screens'|'profile', t: token, b: gövde}
// Yanıt: {i, s: durum kodu, d: veri}. Oda eşitlemesinde ve maçta {i, s, f: aynı türden önceki yanıta göre fark}
// Sunucudan kendiliğinden: {o: [olay, …]} atış, hasar, fırlatılan eşya, Alice (oda.js → olay)
// Skorlar ve hesaplar burada durmaz; tarayıcı onları Firebase'e yazar (hesap.js).
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { WebSocketServer } from 'ws';
import { Oda, Hata, yeniKod } from './oda.js';
import { gmMi } from './gm.js';
import { fark } from './fark.js';

export const SURUM = 2;          // baglanti.js bundan eskisini görünce oyuncuyu uyarır
const ODA_SINIRI = 40;
const IZINLI = (process.env.IZINLI_ADRESLER || 'https://xalo-lab.github.io').split(',');
const izinli = (o) => IZINLI.includes(o);

export function sunucuKur({ gmKontrol = gmMi } = {}) {
  // Oyunun kendisinden çıkarılan bilgiler; guncelle.mjs yazar.
  const bilgi = JSON.parse(readFileSync(new URL('./oyun-bilgisi.json', import.meta.url), 'utf8'));
  const odalar = new Map();      // kod → Oda
  const oturumlar = new Map();   // token → Oda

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

  // Olaylar beklemeden yollanır; oda eşitlemesini beklese vuruş geç hissedilir.
  function olayDagit(oda, p, body, now) {
    const { hp, giden } = oda.olay(p, body, now);
    for (const [q, liste] of giden) if (q.ws?.readyState === 1) q.ws.send(JSON.stringify({ o: liste }));
    return { hp };
  }

  function islet(route, token, body, now) {
    if (route === 'room') return { durum: 200, veri: odaIslemi(token, body || {}, now) };
    const [oda, p] = odaBul(token);
    if (route === 'match') return { durum: 200, veri: oda.macEsle(p, body, now) };
    if (route === 'olay') return { durum: 200, veri: olayDagit(oda, p, body, now) };
    if (route === 'screens') return body ? oda.ekranYonet(body, now) : { durum: 200, veri: oda.ekranDurumu(now) };
    if (route === 'profile' && body?.action === 'world') return { durum: 200, veri: oda.dunyaAyarla(p, body, now) };
    if (route === 'profile' && body?.action === 'give') return { durum: 200, veri: oda.ekipmanVer(p, body) };
    if (route === 'profile' && body?.action === 'effect') return { durum: 200, veri: oda.etki(p, body, now) };
    throw new Hata(404, 'Bilinmeyen adres.');
  }

  // ----- HTTP -----
  const http = createServer((istek, yanit) => {
    const bulundu = istek.url.split('?')[0] === '/' && istek.method === 'GET';
    yanit.setHeader('Vary', 'Origin');
    if (izinli(istek.headers.origin)) yanit.setHeader('Access-Control-Allow-Origin', istek.headers.origin);
    yanit.writeHead(bulundu ? 200 : 404, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    yanit.end(JSON.stringify(bulundu ? { oyun: 'gonenciyiz', durum: 'çalışıyor', surum: SURUM, oda: odalar.size, oyuncu: oturumlar.size } : { error: 'Bilinmeyen adres.' }));
  });

  // ----- WebSocket -----
  const wss = new WebSocketServer({
    server: http, path: '/ws', maxPayload: 16_384,
    verifyClient: ({ origin }) => izinli(origin),
    perMessageDeflate: { threshold: 0, zlibDeflateOptions: { level: 6, memLevel: 7 } },
  });
  wss.on('connection', (ws) => {
    const onceki = {};     // bu bağlantıya yollanan son oda durumu ve son maç durumu
    let sonToken = '';
    let kota = 90, kotaZamani = Date.now();
    ws.canli = true;
    ws.on('pong', () => { ws.canli = true; });
    ws.on('error', () => {});
    ws.on('message', (ham) => {
      const now = Date.now();
      kota = Math.min(90, kota + (now - kotaZamani) * 0.06);
      kotaZamani = now;
      if (--kota < 0) return ws.close(1008, 'Çok fazla istek');
      let m;
      try { m = JSON.parse(ham); } catch { return ws.close(1003, 'Bozuk ileti'); }
      if (!m || typeof m !== 'object') return ws.close(1003, 'Bozuk ileti');
      if (m.r === 'gm') {
        const p = oturumlar.get(m.t)?.oyuncular.get(m.t);
        const bitir = (gm) => { if (p) p.gm = gm; ws.send(JSON.stringify({ i: m.i, s: p && gm ? 200 : 403, d: {} })); };
        gmKontrol(m.b?.jeton).then(bitir, (e) => { console.error(e); bitir(false); });
        return;
      }
      let cevap;
      try {
        const { durum, veri } = islet(m.r, m.t, m.b, now);
        if (m.r === 'match' || (m.r === 'room' && m.b?.action === 'sync')) {
          // Kopya şart: oyuncu nesneleri yerinde değişir, fark eskisine göre alınır.
          const yeni = structuredClone(veri);
          cevap = { i: m.i, s: durum, f: fark(onceki[m.r], yeni) ?? {} };
          onceki[m.r] = yeni;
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
