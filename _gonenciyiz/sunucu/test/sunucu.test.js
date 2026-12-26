import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { generateKeyPairSync, sign } from 'node:crypto';
import { WebSocket } from 'ws';

const ORIGIN = 'https://xalo-lab.github.io';
const { sunucuKur } = await import('../cekirdek.js');
const { fark } = await import('../fark.js');
const { Oda } = await import('../oda.js');
const { gmMi, ozet } = await import('../gm.js');
const { temizMac } = await import('../metin.js');
const { indir } = await import('../sunucu.js');

let http, wss, adres;
before(async () => { ({ http, wss } = sunucuKur({ gmKontrol: async (j) => j === 'gm-jetonu' })); await new Promise((r) => http.listen(0, r)); adres = 'localhost:' + http.address().port; });
after(() => { for (const c of wss.clients) c.terminate(); http.closeAllConnections(); http.close(); });

const uygula = (e, f) => {
  if (Array.isArray(f)) return f[0];
  const y = Array.isArray(e) ? e.slice() : { ...e };
  for (const k in f) if (f[k] === 0) delete y[k]; else y[k] = uygula(y[k], f[k]);
  return y;
};
const poz = (o = {}) => Object.assign(Array(26).fill(0), { 13: 1, 18: 1, 24: 1 }, o);

async function istemci() {
  const ws = new WebSocket(`ws://${adres}/ws`, { origin: ORIGIN });
  await new Promise((r, h) => { ws.on('open', r); ws.on('error', h); });
  let i = 0;
  // oda: tarayıcıdaki kopya. ag.js'in yaptığını en kısa haliyle yapar.
  const c = { ws, olaylar: [], oda: null, pozlar: [], bekleyen: new Map() };
  const isle = (m) => {
    const { oy, k, ...ote } = m;
    Object.assign(c.oda, ote);
    for (const pid in oy) if (oy[pid]) c.oda.oy[pid] = oy[pid]; else delete c.oda.oy[pid];
  };
  ws.on('message', (ham) => {
    const m = JSON.parse(ham);
    if (m.k === 'a') { c.bekleyen.get(m.i)?.({ s: m.s, d: m.b }); c.bekleyen.delete(m.i); }
    else if (m.k === 'o') isle(m);
    else if (m.k === 'P') { c.pozlar.push(...m.d); for (const [pid, d] of m.d) for (let n = 0; n < (d.p?.length ?? 0); n += 2) c.oda.oy[pid].p[d.p[n]] = d.p[n + 1]; }
    else if (m.k === 'e') c.olaylar.push(m);
    else if (m.k === 'kasa') c.kasa = m.v;
    else if (m.k === 'kv') { if (m.v === null) delete c.oda.kv[m.a]; else c.oda.kv[m.a] = m.v; }
  });
  c.yolla = (m) => ws.send(JSON.stringify(m));
  c.iste = (r, b) => new Promise((tamam) => { c.bekleyen.set(++i, tamam); c.yolla({ k: 'q', i, r, b }); });
  c.gir = async (b, r = 'gir') => { const y = await c.iste(r, { pose: poz(), ...b }); if (y.s === 200) { c.token = y.d.token; c.pid = y.d.pid; c.oda = y.d.oda; } return y; };
  c.dur = (o, x) => c.yolla({ k: 'p', d: { t: 1, p: Object.entries(o).flatMap(([n, v]) => [+n, v]), x } });
  return c;
}
// Gönderilen her şey işlenip iki tarafa da ulaşsın.
const otur = async (...l) => { await new Promise((r) => setTimeout(r, 70)); for (const c of l) await c.iste('ekran', null); };
async function ikili() {
  const a = await istemci(), b = await istemci();
  const { d } = await a.gir({ action: 'create', name: 'Ali', coat: 2, appearance: {} });
  await b.gir({ action: 'join', code: d.code.toLowerCase(), name: 'Bora', coat: 3, appearance: {} });
  await otur(a);
  return [a, b, d.code];
}

test('fark: her değişiklik geri kurulabilir', () => {
  const eski = { a: 1, b: { c: [1, 2, 3] }, sil: 5, n: null }, yeni = { a: 1, b: { c: [1, 9, 3] }, n: { x: 0 }, ek: [0] };
  assert.deepEqual(uygula(eski, fark(eski, yeni)), yeni);
  assert.equal(fark(yeni, structuredClone(yeni)), undefined);
  assert.deepEqual(uygula([1, 2], fark([1, 2], [1])), [1]);
});

test('iki oyuncu aynı odada birbirini görür, ayrılan düşer', async () => {
  const [a, b] = await ikili();
  b.dur({ 0: 5, 2: 3 }, { h: 80 });
  await otur(a);
  assert.deepEqual(Object.values(a.oda.oy).map((p) => p.name), ['Ali', 'Bora']);
  assert.equal(a.oda.oy[b.pid].p[0], 5);
  assert.equal(a.oda.oy[b.pid].coat, 3);
  assert.deepEqual(a.pozlar.at(-1), [b.pid, { t: 1, p: [0, 5, 2, 3], x: { h: 80 } }]);
  assert.equal(b.pozlar.length, 0);                       // kendi duruşu geri gelmez
  await b.iste('cik');
  await otur(a);
  assert.deepEqual(Object.keys(a.oda.oy), [a.pid]);
  assert.equal((await b.iste('bildir', {})).s, 410);
});

test('görünüm ve ışıklar odaya yayılır, sonradan giren de aynısını görür', async () => {
  const [a, b, code] = await ikili();
  const v2 = { body: 'Female', top: 'futbol', colors: { top: '#ff7a1a' }, skins: { m4a1: 'altin' } };
  await a.iste('bildir', { appearance: { v2 }, lights: 5 });
  await b.iste('bildir', { lights: 7, toggle: 1 });
  a.dur({ 0: 9 }, { h: 60, z: 'maden' }); a.dur({}, { z: null });
  a.yolla({ k: 'kv', a: 'ates', v: { yanik: 1 } });
  await otur(a, b);
  assert.deepEqual(b.oda.oy[a.pid].appearance.v2, v2);
  assert.equal(b.oda.lights, 7);                          // ilk giren 5 dedi, ikincisi 1. lambayı çevirdi
  const c = await istemci();
  await c.gir({ action: 'join', code, name: 'C' });
  assert.deepEqual([c.oda.oy[a.pid].p[0], c.oda.oy[a.pid].x, c.oda.lights, c.oda.kv], [9, { h: 60 }, 7, { ates: { yanik: 1 } }]);
});

test('olmayan oda ve dokuzuncu oyuncu reddedilir', async () => {
  const [a, , code] = await ikili();
  assert.equal((await (await istemci()).gir({ action: 'join', code: 'YOKYOKYO', name: 'C' })).s, 404);
  for (let i = 0; i < 6; i++) assert.equal((await (await istemci()).gir({ action: 'join', code, name: 'C' + i })).s, 200);
  assert.equal((await (await istemci()).gir({ action: 'join', code, name: 'Son' })).s, 409);
  await otur(a);
  assert.equal(Object.keys(a.oda.oy).length, 8);
});

test('hediye: alan ekler, veren siler, onaylanınca paket kalkar', async () => {
  const [a, b] = await ikili();
  a.dur({ 15: 5, 16: 0.5, 21: 1, 22: 777 }); b.dur({ 0: 1, 21: 1 });
  await otur(a, b);
  assert.equal((await a.iste('teklif', { pid: b.pid, id: 't1', serial: 777 })).s, 200);
  await otur(b);
  assert.equal(b.oda.offer.sender, 'Ali');
  assert.deepEqual(b.oda.offer.a, { kind: 5, left: 0.5, lit: 0, serial: 777 });
  assert.equal((await a.iste('kabul', { id: 't1' })).s, 409);   // veren kendisi kabul edemez
  assert.equal((await b.iste('kabul', { id: 't1' })).s, 200);
  await otur(a, b);
  const pb = b.oda.parcel, pa = a.oda.parcel;
  assert.equal(pb.kind, 5); assert.equal(pb.left, 0.5); assert.equal(pb.from, 'Ali');
  assert.equal(pa.remove, 777); assert.equal(pa.left, 0);
  assert.equal(b.oda.offer, null);
  await b.iste('bildir', { ack: pb.id });
  assert.equal(b.oda.parcel, null);
});

test('takas iki eşyayı değiştirir', async () => {
  const [a, b] = await ikili();
  a.dur({ 15: 5, 16: 1, 22: 11 }); b.dur({ 0: 1, 15: 8, 16: 0.25, 22: 22 });
  await otur(a, b);
  assert.equal((await a.iste('teklif', { pid: b.pid, id: 't2', serial: 11, swap: true, otherSerial: 22 })).s, 200);
  await b.iste('kabul', { id: 't2' });
  await otur(a, b);
  assert.deepEqual([a.oda.parcel.kind, a.oda.parcel.left, a.oda.parcel.remove], [8, 0.25, 11]);
  assert.deepEqual([b.oda.parcel.kind, b.oda.parcel.left, b.oda.parcel.remove], [5, 1, 22]);
});

test('GM işlemleri yalnızca GM hesabına açık, odayı kurana değil', async () => {
  const [b, a] = await ikili();                            // GM odaya sonradan giren de olabilir
  const hava = { sky: 2, weather: 3, auto: true, oh: true, o: 5000, hs: 21.5 };
  assert.equal((await b.iste('dunya', hava)).s, 403);
  assert.equal((await b.iste('gm', { jeton: 'sahte' })).s, 403);
  assert.equal((await b.iste('dunya', hava)).s, 403);
  assert.equal((await a.iste('gm', { jeton: 'gm-jetonu' })).s, 200);
  assert.equal((await a.iste('dunya', hava)).s, 200);
  await a.iste('etki', { key: 'disco', value: true });
  await otur(b);
  assert.deepEqual(b.oda.world, hava);
  assert.equal(b.oda.effects.disco, 1);
});

test('GM eşya verir ve ışınlar; GM olmayan yollayamaz, taklit de edemez', async () => {
  const [b, a] = await ikili();
  const iste = { pid: b.pid, is: 'esya', v: { k: 'beer' } }, gelen = [];
  b.ws.on('message', (h) => { const m = JSON.parse(h); if (m.k === 'e' && m.t === '_gm') gelen.push(m); });
  assert.equal((await a.iste('gmyap', iste)).s, 403);
  a.ws.send(JSON.stringify({ k: 'e', t: '_gm', d: { is: 'esya', v: { k: 'beer' } }, to: b.pid }));
  await otur(b);
  assert.equal(gelen.length, 0);
  assert.equal((await a.iste('gm', { jeton: 'gm-jetonu' })).s, 200);
  assert.equal((await a.iste('gmyap', iste)).s, 200);
  assert.equal((await a.iste('gmyap', { pid: 'hepsi', is: 'isin', v: { x: 1, z: 2 } })).s, 200);
  assert.equal((await a.iste('gmyap', { pid: 'yok', is: 'iyi' })).s, 404);
  assert.equal((await a.iste('gmyap', { pid: b.pid, is: 'baska' })).s, 400);
  await otur(b);
  assert.deepEqual(gelen.map((m) => [m.d.is, m.f]), [['esya', a.pid], ['isin', a.pid]]);
});

test('GM jetonu: yalnızca Google imzalı, doğru projeye ait ve doğru e-postalı olan geçer', async () => {
  const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 }), baska = generateKeyPairSync('rsa', { modulusLength: 2048 });
  const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const jeton = (ek = {}, alg = 'RS256', key = privateKey) => {
    const g = b64({ alg, kid: 'k' }) + '.' + b64({ aud: 'xalo-lab', iss: 'https://securetoken.google.com/xalo-lab', exp: 200, email: 'Gm@ornek.com', email_verified: true, ...ek });
    return g + '.' + sign('RSA-SHA256', Buffer.from(g), key).toString('base64url');
  };
  const bak = (j) => gmMi(j, { anahtarlar: async () => [{ ...publicKey.export({ format: 'jwk' }), kid: 'k' }], gmOzeti: ozet('gm@ornek.com'), now: 100_000 });
  assert.equal(await bak(jeton()), true);
  for (const j of [jeton({ email: 'x@ornek.com' }), jeton({ email_verified: false }), jeton({ aud: 'baska' }), jeton({ iss: 'x' }), jeton({ exp: 99 }), jeton({}, 'none'), jeton({}, 'RS256', baska.privateKey), 'a.b.c', undefined]) {
    assert.equal(await bak(j), false);
  }
});

test('ortak TV: eski sürümle gelen kumanda 409 alır', async () => {
  const [a, b] = await ikili();
  const yukle = await a.iste('ekran', { slot: 'tv', action: 'load', video: 'dQw4w9WgXcQ', start: 3, revision: 0 });
  assert.equal(yukle.d.screens[0].state.playing, 1);
  assert.equal((await b.iste('ekran', { slot: 'tv', action: 'pause', revision: 0 })).s, 409);
  assert.equal((await b.iste('ekran', { slot: 'tv', action: 'pause', revision: 1 })).d.screens[0].state.playing, 0);
  assert.equal((await b.iste('ekran', { slot: 'tv', action: 'load', video: '"><script>' })).s, 400);
});

test('sorumlular: donan ya da çıkan oyuncunun işi başkasına geçer, maç yürüten korunur', () => {
  const o = new Oda('K', [], null, 0), G = poz({ 8: 1 });
  const a = o.katil({ name: 'A', pose: G }, 0), b = o.katil({ name: 'B', pose: G }, 0), c = o.katil({ name: 'C', pose: poz() }, 0);
  assert.deepEqual([o.yonetici, o.sahip], [a.pid, { g: a.pid, k: c.pid }]);
  o.botEkle(b, { pid: 'x' });                              // yönetici değil
  o.bildir(a, { mesgul: 1 });
  assert.throws(() => o.yoneticiIste(b, 0), /yürütüyor/);
  assert.equal(o.botlar.size, 0);
  o.poz(b, { t: 1 }, undefined, 13000); o.poz(c, { t: 1 }, undefined, 13000);
  o.adim(13000);                                            // a 13 sn'dir kare çizmiyor
  assert.deepEqual([o.yonetici, o.sahip.g], [b.pid, b.pid]);
  o.poz(b, { t: 2, p: [8, 0] }, undefined, 4100);          // b Kartal'a geçti, Gönen'de uyanık kimse yok
  assert.equal(o.sahip.g, '');
  o.poz(a, { t: 2 }, undefined, 4200); o.adim(4200);
  assert.equal(o.sahip.g, a.pid);
  o.ayril(b.token, 4200);
  assert.notEqual(o.yonetici, b.pid);
  o.adim(200_000);
  assert.equal(o.bos, true);
});

test('olay: herkese, tek kişiye, aynı haritadakilere ve bot için yöneticiye gider', async () => {
  const [a, b, code] = await ikili(), c = await istemci();
  await c.gir({ action: 'join', code, name: 'C' });
  a.dur({ 8: 1 }); b.dur({ 8: 1 });
  await otur(a, b, c);
  b.yolla({ k: 'e', t: 'atis', d: [1] }); b.yolla({ k: 'e', t: 'yakin', d: 1, yer: 1 }); b.yolla({ k: 'e', t: 'ozel', d: 1, to: c.pid }); b.yolla({ k: 'e', t: '_left', d: a.pid });
  a.yolla({ k: 'bot', b: { pid: 'bot1', name: 'Bot<b>', pose: poz({ 0: 4 }) } });
  await otur(a, b, c);
  c.yolla({ k: 'e', t: 'vur', d: 9, to: 'bot1' });
  await otur(c, a);
  const ad = (q) => q.olaylar.map((o) => o.t);
  assert.deepEqual([ad(a), ad(b), ad(c)], [['atis', 'yakin', 'vur'], [], ['atis', 'ozel']]);
  assert.deepEqual([a.olaylar[2].to, a.olaylar[2].f], ['bot1', c.pid]);
  assert.equal(c.oda.oy.bot1.p[0], 4); assert.doesNotMatch(c.oda.oy.bot1.name, /</);
  a.yolla({ k: 'p', d: { t: 1, p: [0, 6] }, q: 'bot1' }); b.yolla({ k: 'p', d: { t: 1, p: [0, 99] }, q: 'bot1' });
  await otur(a, b, c);
  assert.equal(c.oda.oy.bot1.p[0], 6);                     // botu yalnız yönetici oynatır
});

test('kopan bağlantı aynı oyuncuyla sürer', async () => {
  const [a, b, code] = await ikili();
  b.ws.terminate();
  const b2 = await istemci();
  assert.equal((await b2.gir({ kod: code, token: b.token }, 'devam')).s, 200);
  assert.equal(b2.pid, b.pid);
  await otur(b2, a);
  assert.deepEqual([Object.keys(a.oda.oy).length, a.olaylar.at(-1).t, a.olaylar.at(-1).f], [2, '_geri', b.pid]);
  assert.equal((await (await istemci()).gir({ kod: code, token: 'yok' }, 'devam')).s, 410);
});

test('takım maçı: paketler odadakilere dağılır, çıkan düşer', async () => {
  const [a, b] = await ikili();
  const mac = (c, body) => c.iste('mac', body).then(({ s, d }) => ({ s, d: s === 200 ? (c.mac = uygula(c.mac, d)) : d }));
  await mac(a, { d: { n: 'Ali', team: 0, p: [1, 2, 0, 0], kicks: [] } });
  await mac(b, { d: { n: 'Bora', team: 1, p: [3, 4, 0, 0], kicks: [[7, 1, 0, 0, 0, 'sut']] } });
  const { s, d } = await mac(a, { d: { team: 0, p: [1.5, 2, 0, 0], host: { st: 'play', score: [1, 0], pl: [[a.pid, 0, 'Oyuncu-1'], ['b00', 0, 'Kaan']] } } });
  assert.equal(s, 200);
  assert.equal(d.me, a.pid);
  assert.deepEqual(d.all.map((q) => [q.pid, q.name, q.d.team]), [[a.pid, 'Ali', 0], [b.pid, 'Bora', 1]]);
  assert.deepEqual(d.all[1].d.kicks, [[7, 1, 0, 0, 0, 'sut']]);
  const host = (await mac(b, { d: { team: 1 } })).d.all[0].d.host;
  assert.equal(host.st, 'play');
  assert.deepEqual(host.pl.map((o) => o[2]), ['Ali', 'Kaan']);
  await b.iste('cik');
  assert.equal((await mac(a, { d: { team: 0 } })).d.all.length, 1);
  assert.equal((await mac(a, {})).s, 400);
});

test('takım maçı: tek pakette gelen bitiş düdüğü kaçmaz, sonra kalkar', () => {
  const o = new Oda('K', [], null, 0);
  const a = o.katil({ name: 'A', pose: poz() }, 0), b = o.katil({ name: 'B', pose: poz() }, 0);
  const a0 = () => o.macEsle(b, { d: { team: 1 } }, zaman).all[0].d;
  let zaman = 100;
  o.macEsle(a, { d: { team: 0, host: { mid: '7', st: 'play' } } }, zaman);
  o.macEsle(a, { d: { team: null, host: { mid: '7', st: 'end' } } }, zaman = 200);
  o.macEsle(a, { d: { team: null } }, zaman = 330);
  assert.deepEqual(a0(), { team: 0, host: { mid: '7', st: 'end' } });
  o.macEsle(a, { d: { team: null } }, zaman = 3300);
  assert.deepEqual(a0(), { team: null });
});

test('takım maçı: arkadaşın ekranına kod sokulamaz', () => {
  const gol = '<b style="color:#ff7a1a">GOL · Turuncu</b> Ali <small>asist Bora</small>';
  const d = temizMac({ n: '<img src=x onerror=alert(1)>', host: { pl: [['p1', 0, '"><script>']], feed: [[1, gol], [2, '<img src=x onerror=alert(1)><b style="color:red" onclick="x">a</b><i class="yc"></i>']] } });
  assert.equal(d.host.feed[0][1], gol);
  assert.doesNotMatch(d.host.feed[1][1], /<img|<b s|onclick="/);
  assert.match(d.host.feed[1][1], /<i class="yc"><\/i>$/);
  assert.doesNotMatch(JSON.stringify([d.n, d.host.pl]), /[<>]/);
});

test('HTTP: durum sayfası açılır, yabancı site odaya bağlanamaz', async () => {
  assert.equal((await (await fetch('http://' + adres + '/')).json()).oyun, 'gonenciyiz');
  assert.equal((await fetch('http://' + adres + '/api/scores')).status, 404);
  await assert.rejects(new Promise((r, h) => { const w = new WebSocket(`ws://${adres}/ws`, { origin: 'https://kotu.example' }); w.on('open', r); w.on('error', h); }));
});

test('bozuk ileti sunucuyu düşürmez', async () => {
  const [a] = await ikili();
  for (const m of [{ k: 'p' }, { k: 'p', d: { p: 'x' } }, { k: 'p', d: { p: [99, 1, 0, null, 'a', 2] } }, { k: 'e' }, { k: 'e', t: {} }, { k: 'kv' }, { k: 'bot' }, { k: 'yok' }, { k: 'p', d: { x: { a: { b: { c: { d: {} } } } } } }]) a.yolla(m);
  for (const [r, b] of [['bildir', null], ['kabul', {}], ['yok', {}], ['__proto__', {}], ['teklif', { id: 5 }]]) await a.iste(r, b);
  assert.equal((await a.iste('bildir', {})).s, 200);
  assert.equal((await new Promise((r) => { a.ws.on('message', (h) => { const m = JSON.parse(h); if (m.i === 77) r(m); }); a.yolla({ i: 77, r: 'room', b: { action: 'sync' } }); })).s, 410);   // eski sayfa
  const c = await istemci();
  c.ws.send('null');
  await new Promise((r) => c.ws.on('close', r));
  assert.equal((await a.iste('bildir', {})).s, 200);
});

test('takım maçı: kurulum odaya ortak, maç sürerken kilitli', () => {
  const o = new Oda('K', [], null, 0);
  const a = o.katil({ name: 'A', pose: poz() }, 0), b = o.katil({ name: 'B', pose: poz() }, 0);
  assert.deepEqual(o.macEsle(a, { d: { team: 0 }, ayar: { size: 9, len: 7, diff: 2, bot: 1 } }, 0).ayar, { size: 4, len: 7, diff: 2, bot: 1 });
  assert.equal(o.macVar(0), false);
  o.macEsle(a, { d: { team: 0, host: { st: 'play', mid: '1' } } }, 100);
  assert.equal(o.macEsle(b, { d: {}, ayar: { size: 1 } }, 100).ayar.size, 4);
  assert.equal(o.macVar(100), true);
});

test('kendini güncelleme: surum.json depodaki dosyalarla aynı; inen sürüm çalışır, bozuk dosya reddedilir', async () => {
  const { createServer } = await import('node:http'), { readFileSync } = await import('node:fs'), { createHash } = await import('node:crypto');
  const oku = (ad) => readFileSync(new URL('../' + ad, import.meta.url)), { dosyalar } = JSON.parse(oku('surum.json'));
  for (const [ad, o] of Object.entries(dosyalar)) assert.equal(createHash('sha256').update(oku(ad)).digest('hex'), o, ad + ' değişmiş: guncelle.mjs --sunucu çalıştır');
  let boz = '';
  const s = createServer((i, y) => y.end(i.url.slice(1) === boz ? 'x' : oku(i.url.slice(1))));
  await new Promise((r) => s.listen(0, r));
  const kaynak = `http://localhost:${s.address().port}/`, klasor = new URL('../guncel/', import.meta.url);
  assert.equal(typeof (await import(await indir(kaynak, klasor))).sunucuKur, 'function');
  boz = 'oda.js';
  await assert.rejects(indir(kaynak, klasor), /özet/);
  s.close();
});

test('yayındaki oyun ana kaynakla (kaynak/) aynı', () => {
  execFileSync(process.execPath, [fileURLToPath(new URL('../../guncelle.mjs', import.meta.url)), '--kontrol'], { stdio: 'pipe' });
});

test('Yöneticinin gizli durumu yalnızca yeni yöneticiye gider', async () => {
  const [a, b, kod] = await ikili(), c = await istemci();
  await c.gir({ action: 'join', code: kod, name: 'Cem', coat: 1, appearance: {} });
  b.yolla({ k: 'kasa', a: 'masa', v: { kart: 'sahte' } });      // yönetici olmayan yazamaz
  a.yolla({ k: 'kasa', a: 'masa', v: { kart: 'AS' } });
  await otur(a, b, c);
  assert.equal(b.kasa ?? c.kasa, undefined);
  assert.equal(JSON.stringify([b.olaylar, c.olaylar, b.oda.kv, c.oda.kv]).includes('AS'), false);
  await b.iste('yonetici', {});
  await otur(b);
  assert.deepEqual(b.kasa, { masa: { kart: 'AS' } });
  assert.equal(c.kasa ?? a.kasa, undefined);
  b.yolla({ k: 'kasa', a: 'masa', v: { kart: 'KD' } });
  await otur(b);
  await b.iste('cik', {});
  await otur(a, c);
  assert.deepEqual((a.oda.yon === a.pid ? a : c).kasa, { masa: { kart: 'KD' } });
});
