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
  const durum = {}, olaylar = [];
  ws.on('message', (ham) => { const m = JSON.parse(ham); if (m.o) olaylar.push(...m.o); });
  const c = { ws, olaylar, token: undefined, iste: (b, r = 'room') => new Promise((tamam) => {
    const no = ++i;
    ws.on('message', function dinle(ham) {
      const m = JSON.parse(ham);
      if (m.i !== no) return;
      ws.off('message', dinle);
      if (m.f) durum[r] = uygula(durum[r], m.f);
      tamam({ s: m.s, d: m.f ? durum[r] : m.d });
    });
    ws.send(JSON.stringify({ i: no, r, t: c.token, b }));
  }) };
  c.gir = async (b) => { const y = await c.iste({ pose: poz(), ...b }); c.token = y.d.token; c.pid = y.d.pid; return y; };
  c.esitle = (o, ek) => c.iste({ action: 'sync', pose: poz(o), ...ek });
  return c;
}
async function ikili() {
  const a = await istemci(), b = await istemci();
  const { d } = await a.gir({ action: 'create', name: 'Ali', coat: 2, appearance: {} });
  await b.gir({ action: 'join', code: d.code.toLowerCase(), name: 'Bora', coat: 3, appearance: {} });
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
  await b.esitle({ 0: 5, 2: 3 });
  let { d } = await a.esitle();
  assert.deepEqual(d.players.map((p) => p.name), ['Ali', 'Bora']);
  assert.equal(d.players[1].pose[0], 5);
  assert.equal(d.players[1].coat, 3);
  assert.equal(d.owner, a.pid);
  await b.iste({ action: 'leave' });
  ({ d } = await a.esitle());
  assert.equal(d.players.length, 1);
  assert.equal((await b.esitle()).s, 410);
});

test('görünüm ve hareket odaya olduğu gibi yayılır', async () => {
  const [a, b] = await ikili();
  const bak = { body: 'Female', top: 'futbol', colors: { top: '#ff7a1a', top2: '#111111' }, extras: {}, skins: { m4a1: 'altin' } };
  await a.esitle({}, { bak, canli: { hava: 1, vur: 5, sk: { crouch: 0.4 }, tahta: [0, 0.1, 0, 0.2] } });
  let p = (await b.esitle()).d.players[0];
  assert.deepEqual(p.bak, bak);
  assert.deepEqual(p.canli, { hava: 1, vur: 5, sk: { crouch: 0.4 }, tahta: [0, 0.1, 0, 0.2] });
  await a.esitle({}, { canli: { hava: 0, vur: 5 } });
  p = (await b.esitle()).d.players[0];
  assert.deepEqual([p.bak, p.canli], [bak, { hava: 0, vur: 5 }]);
  await a.esitle({}, { bak: { top: 'x'.repeat(100), ...Object.fromEntries(Array.from({ length: 39 }, (_, i) => ['k' + i, 'y'.repeat(200)])) } });
  assert.deepEqual((await b.esitle()).d.players[0].bak, bak);
});

test('olmayan oda ve dokuzuncu oyuncu reddedilir', async () => {
  const [a, , code] = await ikili();
  const c = await istemci();
  assert.equal((await c.gir({ action: 'join', code: 'YOKYOKYO', name: 'C' })).s, 404);
  for (let i = 0; i < 6; i++) assert.equal((await c.gir({ action: 'join', code, name: 'C' + i })).s, 200);
  assert.equal((await c.gir({ action: 'join', code, name: 'Son' })).s, 409);
  assert.equal((await a.esitle()).d.players.length, 8);
});

test('yumruk yalnızca öndeki ve yakındaki oyuncuya değer', async () => {
  const [a, b] = await ikili();
  await b.esitle({ 2: -1.2 });                       // yön 0 iken ön taraf -z
  assert.equal((await a.esitle({ 3: Math.PI }, { attack: true })).d.victim, null);
  await new Promise((r) => setTimeout(r, 260));
  const { d } = await a.esitle({ 3: 0 }, { attack: true });
  assert.deepEqual(d.victim, { pid: b.pid, hp: 84 });
  assert.equal(d.players[1].hurt, 1);
});

test('hediye: alan ekler, veren siler, onaylanınca paket kalkar', async () => {
  const [a, b] = await ikili();
  const elde = { 15: 5, 16: 0.5, 21: 1, 22: 777 };
  await a.esitle(elde); await b.esitle({ 0: 1, 21: 1 });
  assert.equal((await a.iste({ action: 'offer', pid: b.pid, id: 't1', serial: 777 })).s, 200);
  const teklif = (await b.esitle({ 0: 1, 21: 1 })).d.offer;
  assert.equal(teklif.sender, 'Ali');
  assert.deepEqual(teklif.a, { kind: 5, left: 0.5, lit: 0 });
  assert.equal((await a.iste({ action: 'accept', id: 't1' })).s, 409);   // veren kendisi kabul edemez
  assert.equal((await b.iste({ action: 'accept', id: 't1' })).s, 200);
  assert.equal((await b.iste({ action: 'accept', id: 't1' })).s, 200);   // tekrar zararsız
  const pb = (await b.esitle({ 0: 1 })).d.parcel, pa = (await a.esitle(elde)).d.parcel;
  assert.equal(pb.kind, 5); assert.equal(pb.left, 0.5); assert.equal(pb.from, 'Ali');
  assert.equal(pa.remove, 777); assert.equal(pa.left, 0);
  assert.equal((await b.esitle({ 0: 1 }, { ack: pb.id })).d.parcel, null);
});

test('takas iki eşyayı değiştirir', async () => {
  const [a, b] = await ikili();
  const ea = { 15: 5, 16: 1, 22: 11 }, eb = { 0: 1, 15: 8, 16: 0.25, 22: 22 };
  await a.esitle(ea); await b.esitle(eb);
  assert.equal((await a.iste({ action: 'offer', pid: b.pid, id: 't2', serial: 11, swap: true, otherSerial: 22 })).s, 200);
  await b.iste({ action: 'accept', id: 't2' });
  const pa = (await a.esitle(ea)).d.parcel, pb = (await b.esitle(eb)).d.parcel;
  assert.deepEqual([pa.kind, pa.left, pa.remove], [8, 0.25, 11]);
  assert.deepEqual([pb.kind, pb.left, pb.remove], [5, 1, 22]);
});

test('GM işlemleri yalnızca GM hesabına açık, odayı kurana değil', async () => {
  let [a, b] = await ikili();
  const hava = { action: 'world', sky: 2, weather: 3 };
  assert.equal((await b.iste(hava, 'profile')).s, 403);
  assert.equal((await b.iste({ jeton: 'sahte' }, 'gm')).s, 403);
  assert.equal((await b.iste(hava, 'profile')).s, 403);
  [a, b] = [b, a];                                     // GM odaya sonradan giren de olabilir
  assert.equal((await b.iste(hava, 'profile')).s, 403);
  assert.equal((await a.iste({ jeton: 'gm-jetonu' }, 'gm')).s, 200);
  assert.equal((await a.iste(hava, 'profile')).s, 200);
  assert.deepEqual((await b.esitle()).d.world, { sky: 2, weather: 3, auto: false });
  await a.iste({ action: 'give', pid: b.pid, gear: 2 }, 'profile');
  await a.iste({ action: 'effect', key: 'disco', value: true }, 'profile');
  const { d } = await b.esitle();
  assert.equal(d.players.find((p) => p.pid === b.pid).gear, 2);
  assert.equal(d.effects.disco, 1);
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
  const yukle = await a.iste({ slot: 'tv', action: 'load', video: 'dQw4w9WgXcQ', start: 3, revision: 0 }, 'screens');
  assert.equal(yukle.d.screens[0].state.playing, 1);
  assert.equal((await b.iste({ slot: 'tv', action: 'pause', revision: 0 }, 'screens')).s, 409);
  assert.equal((await b.iste({ slot: 'tv', action: 'pause', revision: 1 }, 'screens')).d.screens[0].state.playing, 0);
  assert.equal((await b.iste({ slot: 'tv', action: 'load', video: '"><script>' }, 'screens')).s, 400);
});

test('kural: ölen doğar, patlama bulaşır, dolu koltuk verilmez, sessiz oyuncu düşer', () => {
  const o = new Oda('K', [], null, 0);
  const a = o.katil({ name: 'A', pose: poz() }, 0), b = o.katil({ name: 'B', pose: poz() }, 0);
  o.esitle(a, { pose: poz({ 9: 3 }) }, 100);
  const d = o.esitle(b, { pose: poz({ 9: 3 }) }, 100);
  assert.equal(d.players[1].pose[9], 0);
  o.esitle(a, { pose: poz(), burst: 'x' }, 200);
  assert.equal(a.can, 0);
  assert.ok(b.kirli > 200);
  o.esitle(a, { pose: poz(), burst: 'x' }, 4300);
  assert.equal(a.can, 100);
  o.esitle(a, { pose: poz() }, 95_000);
  assert.equal(o.liste.length, 1);
});

test('takım maçı: paketler odadakilere dağılır, çıkan düşer', async () => {
  const [a, b] = await ikili();
  await a.iste({ d: { n: 'Ali', team: 0, p: [1, 2, 0, 0], kicks: [] } }, 'match');
  await b.iste({ d: { n: 'Bora', team: 1, p: [3, 4, 0, 0], kicks: [[7, 1, 0, 0, 0, 'sut']] } }, 'match');
  const { s, d } = await a.iste({ d: { team: 0, p: [1.5, 2, 0, 0], host: { st: 'play', score: [1, 0], pl: [[a.pid, 0, 'Oyuncu-1'], ['b00', 0, 'Kaan']] } } }, 'match');
  assert.equal(s, 200);
  assert.equal(d.me, a.pid);
  assert.deepEqual(d.all.map((q) => [q.pid, q.name, q.d.team]), [[a.pid, 'Ali', 0], [b.pid, 'Bora', 1]]);
  assert.deepEqual(d.all[1].d.kicks, [[7, 1, 0, 0, 0, 'sut']]);
  const host = (await b.iste({ d: { team: 1 } }, 'match')).d.all[0].d.host;
  assert.equal(host.st, 'play');
  assert.deepEqual(host.pl.map((o) => o[2]), ['Ali', 'Kaan']);
  assert.equal((await b.esitle()).d.players.length, 2);          // maç farkı oda farkını bozmaz
  await b.iste({ action: 'leave' });
  assert.equal((await a.iste({ d: { team: 0 } }, 'match')).d.all.length, 1);
  assert.equal((await a.iste({}, 'match')).s, 400);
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
  for (const b of [null, { action: 'sync', pose: 'x' }, { action: 'sync', pose: Array(26).fill(null) }, { action: 'accept' }]) await a.iste(b);
  assert.equal((await a.esitle()).s, 200);
  const c = await istemci();
  c.ws.send('null');
  await new Promise((r) => c.ws.on('close', r));
  assert.equal((await a.esitle()).s, 200);
});

test('silah: atış herkese, hasar vurulana gider; can yalnızca vurulan bildirince düşer', async () => {
  const [a, b] = await ikili(), G = { 8: 1 };
  await a.esitle(G); await b.esitle({ ...G, 0: 20 });
  const y = await a.iste({ l: [{ k: 'ates', s: 'g_a1', a: [0, 1, 0], b: [20, 1, 0], h: [[b.pid, 34, 1], ['p99', 50], [a.pid, 50]] }] }, 'olay');
  assert.deepEqual([y.s, y.d], [200, { hp: 100 }]);
  await b.esitle(G);
  assert.deepEqual(b.olaylar.map((o) => o.k), ['ates', 'hasar']);
  assert.deepEqual([b.olaylar[1].n, b.olaylar[1].kafa, b.olaylar[1].kim, b.olaylar[1].y], [34, 1, a.pid, [20, 0]]);
  assert.equal(a.olaylar.length, 0);
  assert.equal((await b.iste({ l: [{ k: 'yara', n: 30, kim: a.pid }] }, 'olay')).d.hp, 70);
  const { d } = await a.esitle(G);
  assert.deepEqual([d.players[1].hp, d.players[1].hurt], [70, 1]);
  assert.deepEqual(a.olaylar, [{ k: 'sonuc', pid: b.pid, n: 30, hp: 70 }]);
  await b.iste({ l: [{ k: 'yara', n: 240, kim: a.pid }] }, 'olay');
  await a.iste({ l: [{ k: 'vur', s: 'sopa', h: [[b.pid, 20]] }] }, 'olay');        // düşene vurulmaz
  await b.esitle(G);
  assert.equal(b.olaylar.length, 2);
  await a.esitle({}); await a.iste({ l: [{ k: 'at', s: 'terlik', a: [0, 1, 0], b: [1, 1, 1] }] }, 'olay');   // başka haritaya geçmez
  await b.esitle(G);
  assert.equal(b.olaylar.length, 2);
  assert.equal((await a.iste({}, 'olay')).s, 400);
});

test('yumruk: yuvarlanan kaçar, savunan az yara alır', () => {
  const o = new Oda('K', [], null, 0), p = poz({ 2: 1 }), q = poz({ 3: Math.PI });
  const a = o.katil({ name: 'A', pose: p }, 0), b = o.katil({ name: 'B', pose: q }, 0);
  o.esitle(b, { pose: q, canli: { roll: 0.4 } }, 0); o.esitle(a, { pose: p, attack: true }, 0);
  assert.equal(b.can, 100);
  o.esitle(b, { pose: q, canli: { block: 1 } }, 0); o.esitle(a, { pose: p, attack: true }, 500);
  assert.equal(b.can, 95);
});

test('Alice: tek oyuncu yürütür, susarsa ya da çıkarsa son haliyle başkasına geçer', () => {
  const o = new Oda('K', [], null, 0), G = poz({ 8: 1 });
  const a = o.katil({ name: 'A', pose: G }, 0), b = o.katil({ name: 'B', pose: G }, 0), c = o.katil({ name: 'C', pose: poz() }, 0);
  o.esitle(a, { pose: G, alice: { x: 1, m: 1 } }, 0);
  assert.deepEqual(o.esitle(b, { pose: G, alice: { x: 9 } }, 100).alice, { sahip: a.pid, d: { x: 1, m: 1 } });
  assert.equal(o.esitle(c, { pose: poz() }, 100).alice, null);
  const ilet = (p, l) => [...o.olay(p, { l }, 200).giden];
  assert.equal(ilet(b, [{ k: 'alice', is: 'hit', g: 2, y: [1, 0] }])[0][0], a);
  assert.equal(ilet(b, [{ k: 'vur', s: 'alice', h: [[a.pid, 18]] }]).length, 0);
  assert.equal(ilet(a, [{ k: 'vur', s: 'alice', h: [[b.pid, 18]] }])[0][1][0].s, 'alice');
  assert.deepEqual(o.esitle(b, { pose: G }, 2000).alice, { sahip: b.pid, d: { x: 1, m: 1 } });
});

test('takım maçı: kurulum odaya ortak, maç sürerken kilitli; rakip arayan odada görünür', () => {
  const o = new Oda('K', [], null, 0);
  const a = o.katil({ name: 'A', pose: poz() }, 0), b = o.katil({ name: 'B', pose: poz() }, 0);
  assert.deepEqual(o.macEsle(a, { d: { team: 0 }, ayar: { size: 9, len: 7, diff: 2, bot: 1 } }, 0).ayar, { size: 4, len: 7, diff: 2, bot: 1 });
  assert.deepEqual(o.esitle(b, { pose: poz() }, 0).futbol, { m: 0, b: [a.pid] });
  o.macEsle(a, { d: { team: 0, host: { st: 'play', mid: '1' } } }, 100);
  assert.equal(o.macEsle(b, { d: {}, ayar: { size: 1 } }, 100).ayar.size, 4);
  assert.deepEqual(o.esitle(b, { pose: poz() }, 100).futbol, { m: 1, b: [] });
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
