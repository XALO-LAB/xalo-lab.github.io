import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { WebSocket } from 'ws';

const ORIGIN = 'https://xalo-lab.github.io';
const { sunucuKur } = await import('../sunucu.js');
const { fark } = await import('../fark.js');
const { Oda } = await import('../oda.js');
const { Skorlar } = await import('../skor.js');

let http, wss, adres;
before(async () => { ({ http, wss } = sunucuKur()); await new Promise((r) => http.listen(0, r)); adres = 'localhost:' + http.address().port; });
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
  let i = 0, durum;
  const c = { ws, token: undefined, iste: (b, r = 'room') => new Promise((tamam) => {
    const no = ++i;
    ws.on('message', function dinle(ham) {
      const m = JSON.parse(ham);
      if (m.i !== no) return;
      ws.off('message', dinle);
      if (m.f) durum = uygula(durum, m.f);
      tamam({ s: m.s, d: m.f ? durum : m.d });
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

test('GM işlemleri yalnızca odayı kurana açık', async () => {
  const [a, b] = await ikili();
  const hava = { action: 'world', sky: 2, weather: 3 };
  assert.equal((await b.iste(hava, 'profile')).s, 403);
  assert.equal((await a.iste(hava, 'profile')).s, 200);
  assert.deepEqual((await b.esitle()).d.world, { sky: 2, weather: 3, auto: false });
  await a.iste({ action: 'give', pid: b.pid, gear: 2 }, 'profile');
  await a.iste({ action: 'effect', key: 'disco', value: true }, 'profile');
  const { d } = await b.esitle();
  assert.equal(d.players[1].gear, 2);
  assert.equal(d.effects.disco, 1);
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

test('skor: birleştirme tekrarlanabilir, düşük olan iyi sayılır, zararlı ad girmez', () => {
  const s = new Skorlar(['dus']);
  s.ekle({ name: 'Ali', game: 'dus', score: 9, total: 9 }, 1);
  s.ekle({ name: 'Ali', game: 'dus', score: 12, total: 12, stats: { walk: 5 } }, 2);
  s.ekle({ name: '<b>x</b>', game: 'dart', score: 3, total: 3 }, 3);
  s.ekle({ name: 'Ali', game: '__proto__', score: 3 }, 3);
  const t = s.tablo();
  assert.deepEqual(t.games.dus.Ali, { best: 9, total: 21, plays: 2, at: 2 });
  assert.deepEqual(t.users, ['Ali', 'bxb']);
  const yeni = new Skorlar(['dus']);
  yeni.birlestir(t); yeni.birlestir(t);
  assert.deepEqual(yeni.tablo(), t);
});

test('HTTP: skor yazılır, yabancı site yazamaz ve bağlanamaz', async () => {
  const kok = 'http://' + adres;
  const yolla = (origin, b) => fetch(kok + '/api/scores', { method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: JSON.stringify(b) });
  assert.equal((await yolla('https://kotu.example', { name: 'X', game: 'dart', score: 1 })).status, 403);
  assert.equal((await yolla(ORIGIN, { name: 'Ali', game: 'dart', score: 90, total: 90 })).status, 200);
  const t = await (await fetch(kok + '/api/scores')).json();
  assert.equal(t.games.dart.Ali.best, 90);
  assert.equal((await (await fetch(kok + '/api/scores?v=' + t.v)).json()).ayni, true);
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
