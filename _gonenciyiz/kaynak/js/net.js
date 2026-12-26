// Oyunun oda ağı. guncelle.mjs bunu oyundaki net.js'in yerine koyar; oyun aynı arayüzü (net, end) kullanmayı sürdürür.
// Oyunun kendi ağı odayı kuranın tarayıcısında tutuyordu: o çıkınca oda kapanıyor, bazı ağlar birbirine hiç bağlanamıyordu.
// Burada oda sunucudadır (sunucu/oda.js). "Kuran" (net.host) sunucunun seçtiği yöneticidir ve ayrılırsa değişir.
//   net.send(t, d, to)   olay: herkese ya da tek oyuncuya        net.yakin(t, d)   yalnız aynı haritadakilere
//   net.pose / flush     duruş akışı, yalnız değişen alanlar
//   net.koy(a, v)        odanın ortak nesnesi; değişince 'kv:a' olayı, son değeri net.kv'de
//   net.sakla(a, v)      yöneticinin gizli durumu (masadaki kapalı kartlar): kimseye yayılmaz, yönetici değişince yenisinin net.kasa'sına gelir
//   net.saat()           odanın saati, herkeste aynı
//   net.yurutur(yer)     'g' Gönen'in, 'k' Kartal'ın canlılarını bu tarayıcı mı yürütüyor (tek başına oynarken hep evet)
// Kendi olayları: _pose _left _closed _kopuk _geri (oyundakiler) · _yonetici _sahip _katildi
const { GONENCIYIZ_SUNUCU: SUNUCU, GONENCIYIZ_HESAP: hesap, GONENCIYIZ_SUNUCU_UYANDIR: uyandir } = window;
const SURUM = 4;                               // sunucu/cekirdek.js → SURUM
const POZ_BOYU = 26, SIK = 60;                 // iki duruş paketi arasında en az bu kadar ms
const hata = (status, m, data) => Object.assign(Error(m), { status, data });
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const dinleyen = new Map();
let mod = '', ws = null, oda = null, jeton = '', yon = '', sahip = { g: '', k: '' }, saatFarki = 0, gm = false, mesgul = 0, devir = false;

export const net = {
  pid: '', code: '', ping: 0, back: false, kv: new Map(), kasa: {},
  saat: () => Date.now() + (mod === 'oda' ? saatFarki : 0),
  get mode() { return mod === 'oda' ? (yon === net.pid ? 'host' : 'guest') : mod; },
  get host() { return mod === 'local' || (mod === 'oda' && yon === net.pid); },
  get on_() { return !!mod; },
  get odada() { return mod === 'oda'; },
  get kalabalik() { return mod === 'oda' && [...oda.players.values()].some((p) => !p.bot && p.pid !== net.pid); },
  get yonetici() { return yon; },
  get sahip() { return sahip; },
  yurutur: (yer) => mod !== 'oda' || sahip[yer] === net.pid,
  on(t, f) { if (!dinleyen.has(t)) dinleyen.set(t, []); dinleyen.get(t).push(f); },
  emit(t, d, from, to) { for (const f of dinleyen.get(t) || []) try { f(d, from, to); } catch (e) { console.error('ağ olayı', t, e); } },
  send(t, d, to) {
    if (!mod) return;
    if (to && (to === net.pid || (net.host && !kisi(to)))) return net.emit(t, d, net.pid, to === net.pid ? undefined : to);
    if (mod === 'oda') yolla({ k: 'e', t, d, to });
  },
  yakin(t, d) { if (mod === 'oda') yolla({ k: 'e', t, d, yer: 1 }); },
  koy(a, v) {
    if (mod !== 'oda') return;
    if (v === null) net.kv.delete(a); else net.kv.set(a, v);
    yolla({ k: 'kv', a, v });
  },
  sakla(a, v) { if (mod === 'oda' && net.host) yolla({ k: 'kasa', a, v }); },
  pose(d) { oda?.fast.set(net.pid, d); },
  room: () => oda,
  flush() {
    if (!oda) return;
    if (mod === 'oda') for (const [pid, d] of oda.fast) akit(pid, d);
    oda.fast.clear();
  },
  // Maç ya da sefer kurmadan önce: yönetici sen ol. Başkası maç yürütüyorsa hata verir.
  async yoneticiOl() { if (mod === 'oda' && !net.host) await iste('yonetici'); },
  // Maçı ya da seferi yürüten yönetici kendi isteğiyle çıkarken işi kalan birine bırakır; geçtiyse true.
  async devret(pid) {
    if (mod !== 'oda' || !net.host || !kisi(pid)) return false;
    net.mesgul(0); devir = true; yolla({ k: 'e', t: 'devral', d: 1, to: pid });
    for (let i = 0; i < 50 && net.host && mod === 'oda'; i++) await bekle(50);
    devir = false;
    return mod === 'oda' && !net.host;
  },
  mesgul(v) { v = v && !devir ? 1 : 0; if (mod === 'oda' && v !== mesgul) { mesgul = v; yolla({ k: 'q', i: 0, r: 'bildir', b: { mesgul: v } }); } },
};
net.on('devral', (d, from) => { if (from === yon) net.yoneticiOl().catch(() => {}); });
const kisi = (pid) => { const p = oda?.players.get(pid); return !!p && !p.bot; };
const yolla = (m) => { if (ws?.readyState === 1) ws.send(JSON.stringify(m)); };

// ----- Oda kopyası -----
// Yöneticinin oyunu botlarını bu listeye koyup çıkararak kurar; sunucuya buradan haber gider.
class Oyuncular extends Map {
  set(pid, p) { super.set(pid, p); if (p.bot && net.host) yolla({ k: 'bot', b: { pid, name: p.name, coat: p.coat, appearance: p.appearance, pose: p.pose } }); return this; }
  delete(pid) { const p = this.get(pid); if (p?.bot && net.host) yolla({ k: 'botsil', q: pid }); return super.delete(pid); }
  al(pid, p) { super.set(pid, p); }
  at(pid) { return super.delete(pid); }
}
const bosOda = (code) => ({ code, players: new Oyuncular(), fast: new Map(), lights: null, world: null, effects: {}, offer: null, parcel: null, patlama: [] });
const oyuncuYap = (v, eski) => ({
  pid: v.pid, name: v.name, coat: v.coat, appearance: v.appearance, pose: eski?.pose ?? v.p, x: eski?.x ?? v.x ?? {}, gear: 0, hurt: 0, seen: Date.now(), bot: v.bot ? true : undefined, token: '', parcels: [],
});
function isle(m) {                              // {k:'o'}: değişen parçalar
  const onceYon = yon, onceSahip = sahip;
  for (const k of ['world', 'effects', 'offer', 'parcel']) if (k in m) oda[k] = m[k];
  if ('lights' in m) oda.lights = m.lights;
  if (m.yon !== undefined) yon = m.yon;
  if (m.sahip) sahip = m.sahip;
  if (m.kv) net.kv = new Map(Object.entries(m.kv));
  for (const [pid, v] of Object.entries(m.oy || {})) {
    if (v) {
      const eski = oda.players.get(pid);
      oda.players.al(pid, oyuncuYap(v, pid === net.pid ? null : eski));
      if (!eski && net.pid && pid !== net.pid && !v.bot) net.emit('_katildi', pid);
    } else if (oda.players.at(pid)) { oda.fast.delete(pid); net.emit('_left', pid); }
  }
  if (yon !== onceYon && net.pid) { giden.clear(); net.emit('_yonetici', { eski: onceYon, yeni: yon }); }
  if (m.sahip && (sahip.g !== onceSahip.g || sahip.k !== onceSahip.k)) net.emit('_sahip', onceSahip);
}

// ----- Duruş akışı -----
const giden = new Map();                       // pid → {p, x, at, ayni}
function akit(pid, d) {
  const now = performance.now(), s = giden.get(pid) || { p: [], x: {}, at: -1e9, ayni: 0 }, tek = !net.kalabalik;
  if (now - s.at < (tek ? 900 : SIK)) return;
  const p = [], x = {};
  for (let i = 0; i < POZ_BOYU; i++) if (d.p[i] !== s.p[i]) p.push(i, d.p[i] ?? 0);
  const yeniX = Object.fromEntries(Object.entries(d.x || {}).map(([k, v]) => [k, JSON.stringify(v)]));
  for (const k in yeniX) if (yeniX[k] !== s.x[k]) x[k] = d.x[k];
  for (const k in s.x) if (!(k in yeniX)) x[k] = null;
  const m = { t: Math.round(d.t) };
  if (p.length) m.p = p;
  if (Object.keys(x).length) m.x = x;
  // Durunca son duruş iki kez daha gider ki karşıda kayma olmasın; sonra saniyede bir "buradayım".
  if (m.p || m.x) s.ayni = 0; else if (++s.ayni > 2 && now - s.at < 950) return;
  giden.set(pid, { p: d.p, x: yeniX, at: now, ayni: s.ayni });
  yolla({ k: 'p', d: m, q: pid === net.pid ? undefined : pid });
}
function gelenPoz(l) {
  for (const [pid, d] of l) {
    const q = oda.players.get(pid);
    if (!q) continue;
    q.x ??= {};
    // Duran oyuncu az duruş yollar. Yeniden kımıldayınca eski duruşunu hemen öncesine koy ki kaymasın.
    if (d.t - (q.sonT ?? d.t) > 220) net.emit('_pose', { t: d.t - 90, p: q.pose, x: q.x }, pid);
    q.sonT = d.t;
    if (d.p) { q.pose = q.pose.slice(); for (let i = 0; i < d.p.length; i += 2) q.pose[d.p[i]] = d.p[i + 1]; }
    if (d.x) { q.x = { ...q.x }; for (const k in d.x) if (d.x[k] === null) delete q.x[k]; else q.x[k] = d.x[k]; }
    q.seen = Date.now();
    net.emit('_pose', { t: d.t, p: q.pose, x: q.x }, pid);
  }
}

// ----- Bağlantı -----
let sira = 0;
const bekleyen = new Map();
function iste(r, b, sure = 12_000) {
  return new Promise((ok, no) => {
    if (ws?.readyState !== 1) return no(hata(mod ? 503 : 0, 'Bağlantı koptu.'));
    const i = ++sira, z = setTimeout(() => { bekleyen.delete(i); no(hata(0, 'Bağlantı zaman aşımına uğradı.')); }, sure);
    bekleyen.set(i, (m) => { clearTimeout(z); if (m.s < 400) ok(m.b); else no(hata(m.s, m.b?.error || 'Hata', m.b)); });
    yolla({ k: 'q', i, r, b });
  });
}
const birak = (s, m) => { for (const f of [...bekleyen.values()]) f({ s, b: { error: m } }); bekleyen.clear(); };
function ac() {
  return new Promise((ok, no) => {
    const y = new WebSocket(SUNUCU.replace(/^http/, 'ws') + '/ws'), z = setTimeout(() => { y.close(); no(hata(0, 'Bağlanılamadı.')); }, 9000);
    y.onopen = () => { clearTimeout(z); const eski = ws; ws = y; try { eski?.close(); } catch {} ok(); };
    y.onclose = () => { clearTimeout(z); no(hata(0, 'Bağlanılamadı.')); if (ws === y) { ws = null; birak(503, 'Yeniden bağlanıyor.'); if (mod === 'oda') koptu(); } };
    y.onmessage = (e) => {
      if (ws !== y) return;
      const m = JSON.parse(e.data);
      if (m.k === 'a') { const f = bekleyen.get(m.i); bekleyen.delete(m.i); f?.(m); }
      else if (!oda || mod !== 'oda') return;
      else if (m.k === 'P') gelenPoz(m.d);
      else if (m.k === 'e') net.emit(m.t, m.d, m.f, m.to);
      else if (m.k === 'o') isle(m);
      else if (m.k === 'kasa') net.kasa = m.v;
      else if (m.k === 'kv') {
        const ayni = JSON.stringify(net.kv.get(m.a) ?? null) === JSON.stringify(m.v);
        if (m.v === null) net.kv.delete(m.a); else net.kv.set(m.a, m.v);
        if (!ayni) { net.emit('kv:' + m.a, m.v, m.f); net.emit('kv', m.a, m.f); }
      }
    };
  });
}
function kur(d) {                               // sunucunun oda görüntüsü
  const f = d.oda.now - Date.now();
  if (!saatUydu || Math.abs(f - saatFarki) > 20_000) saatFarki = f;
  const eskiler = oda && mod === 'oda' ? [...oda.players.keys()] : [];
  if (!oda || oda.code !== d.code) oda = bosOda(d.code);
  jeton = d.token; giden.clear(); gm = false;
  net.code = d.code;
  if (!net.pid) { net.pid = d.pid; mod = 'oda'; mesgul = 0; yon = d.oda.yon; sahip = d.oda.sahip; }
  for (const pid of eskiler) if (!d.oda.oy[pid]) d.oda.oy[pid] = null;
  isle(d.oda);
  saatUydur();
  if (mesgul) { mesgul = 0; net.mesgul(1); }
}
// Oda saati. Görüntü gelirken sayfa yükleme yüzünden donuksa ilk tahmin saniyelerce geri kalır; bu yüzden yöneticiye sorulur ve
// gidiş dönüşü en kısa süren cevaba göre düzeltilir.
let saatUydu = false, saatTur = 0;
async function saatUydur() {
  const tur = ++saatTur;
  for (let kez = 0; mod === 'oda' && tur === saatTur; kez++) {
    await bekle(kez ? 60_000 : 1500);
    let en = null;
    for (let i = 0; i < 6 && mod === 'oda' && tur === saatTur && !net.host; i++) {
      const c = await saatSor();
      if (c && (!en || c.sure < en.sure)) en = c;
      await bekle(500);
    }
    if (en && en.sure < 1500 && tur === saatTur) { saatFarki = en.fark; saatUydu = true; }
  }
}
let saatCevap = null;
function saatSor() {
  const at = performance.now();
  return new Promise((ok) => {
    saatCevap = ([g, s]) => { if (g === at) { const sure = performance.now() - at; ok({ sure, fark: s + sure / 2 - Date.now() }); } };
    setTimeout(ok, 3000);
    net.send('saatsor', at, yon);
  });
}
net.on('saatsor', (g, from) => { if (net.host) net.send('saatver', [g, net.saat()], from); });
net.on('saatver', (d) => saatCevap?.(d));
async function koptu() {
  if (net.back) return;
  net.back = true;
  const pid = net.pid, bas = performance.now();
  net.emit('_kopuk', 1);
  try {
    while (mod === 'oda' && net.pid === pid) {
      try {
        await ac();
        kur(await iste('devam', { kod: net.code, token: jeton }));
        net.emit('_kopuk', 0); net.emit('_sahip', sahip);
        return;
      } catch (e) {
        if (net.pid !== pid) return;
        if (e.status === 410 || performance.now() - bas > 16_000) { bitir(); net.emit('_closed', 'Bağlantı koptu.'); return; }
        await bekle(700);
      }
    }
  } finally { net.back = false; }
}
function bitir() {
  const y = ws, id = net.pid;
  if (mod === 'oda') yolla({ k: 'q', i: 0, r: 'cik' });
  mod = ''; ws = null; oda = null; saatUydu = false; saatTur++; jeton = yon = ''; sahip = { g: '', k: '' }; gm = false; mesgul = 0;
  net.pid = net.code = ''; net.kv = new Map(); net.kasa = {}; giden.clear(); birak(410, 'Oda kapandı.');
  if (y) setTimeout(() => y.close(), 200);
  if (id) net.emit('_bitti', id);
}
export function end() { bitir(); }
if (hesap) hesap.odada = () => mod === 'oda';

// ----- Oyunun /api istekleri -----
const taban = window.fetch.bind(window);
const durum = () => ({
  p2p: true, now: Date.now() + saatFarki, lights: oda.lights, world: oda.world, effects: oda.effects, offer: oda.offer, parcel: oda.parcel, splashes: oda.patlama,
  players: [...oda.players.values()].map((p) => ({ pid: p.pid, name: p.name, coat: p.coat, appearance: p.appearance, pose: p.pose, hp: p.x?.h ?? p.hp ?? 100, gear: 0, hurt: 0, seen: p.seen + saatFarki, bot: p.bot })),
});
let koltuk = 0, reddedilen = 0;
net.on('patla', (o, pid) => { if (oda) oda.patlama = [...oda.patlama.slice(-5), { ...o, pid, at: Date.now() + saatFarki }]; });
let sonPatlama = '';
function esitle(b) {
  const p = oda.players.get(net.pid), bildir = {};
  if (Array.isArray(b.pose)) {
    // Dolu koltuğa oturulmaz: önce oturan kalır.
    const k = b.pose[9];
    if (k !== koltuk) { koltuk = k; reddedilen = k && [...oda.players.values()].some((q) => q !== p && q.pose[9] === k && !!q.pose[8] === !!b.pose[8]) ? k : 0; }
    p.pose = b.pose.slice(); p.seen = Date.now();
    if (k && k === reddedilen) p.pose[9] = 0;
  }
  if (b.hp !== undefined) p.x = { ...p.x, h: b.hp };
  if (b.appearance) { bildir.appearance = b.appearance; p.appearance = b.appearance; }
  if (Number.isInteger(b.toggle)) { bildir.toggle = b.toggle; oda.lights = (oda.lights ?? b.lights ?? 0) ^ (1 << b.toggle); }
  if (oda.lights === null && Number.isInteger(b.lights)) oda.lights = bildir.lights = b.lights;
  if (b.ack && oda.parcel?.id === b.ack) { bildir.ack = b.ack; oda.parcel = null; }
  if (b.burst && b.burst !== sonPatlama) { sonPatlama = b.burst; net.send('patla', { id: b.burst, garden: b.pose[8] ? 1 : 0, p: b.pose.slice(0, 3) }); }
  if (mod === 'oda' && Object.keys(bildir).length) yolla({ k: 'q', i: 0, r: 'bildir', b: bildir });
  return durum();
}
// Sunucudaki fark.js'in tersi.
function uygula(eski, f) {
  if (Array.isArray(f)) return f[0];
  const yeni = Array.isArray(eski) ? eski.slice() : { ...eski };
  for (const k in f) if (f[k] === 0) delete yeni[k]; else yeni[k] = uygula(yeni[k], f[k]);
  return yeni;
}
let mac = null, macSoketi = null;

async function gir(b, sinyal) {
  if (mod) bitir();
  if (b.solo) {
    oda = bosOda('BOTLAR'); mod = 'local'; net.code = oda.code; net.pid = 'ben';
    oda.world = (await (await taban('/api/profile?world=1')).json()).world;
    oda.players.al('ben', oyuncuYap({ pid: 'ben', name: b.name, coat: b.coat, appearance: b.appearance, p: b.pose }));
    return { code: oda.code, token: 'yerel', pid: 'ben', name: b.name, coat: b.coat, ...durum() };
  }
  if (!SUNUCU) throw hata(503, 'Oyun sunucusu henüz kurulmadı.');
  // Oyun 32 saniyede vazgeçer, uyuyan sunucu ise bir dakikada açılır. Süre dolduğu için gelen iptali yok say;
  // pencere kapatıldığı için gelen iptale uy.
  const bas = performance.now();
  const vazgecti = new Promise((r) => sinyal?.addEventListener('abort', () => { if (performance.now() - bas < 31_500) r('iptal'); }));
  const sonuc = await Promise.race([uyandir(95_000), vazgecti]);
  if (sonuc === 'iptal') throw new DOMException('İptal', 'AbortError');
  if (!sonuc) throw hata(503, 'Oyun sunucusuna ulaşılamadı. Bir dakika sonra tekrar dene.');
  if (sonuc < SURUM) throw hata(503, 'Oda sunucusu yeni sürüme geçiyor. Birkaç dakika sonra tekrar dene.');
  if (b.action === 'create') b = { ...b, world: (await (await taban('/api/profile?world=1')).json()).world };
  await ac();
  const d = await iste('gir', b);
  koltuk = reddedilen = 0;
  kur(d);
  return { code: d.code, token: d.token, pid: d.pid, name: d.name, coat: d.coat, ...durum() };
}
async function odaIstegi(b, sinyal) {
  if (b.action === 'create' || b.action === 'join') return gir(b, sinyal);
  if (b.action === 'leave') { if (mod) bitir(); return { ok: true }; }
  if (!mod) throw hata(410, 'Oturum sona erdi.');
  if (b.action === 'sync') return esitle(b);
  if (mod === 'local') throw hata(400, 'Oyuncu bulunamadı.');
  if (b.action === 'offer') await iste('teklif', b);
  else if (b.action === 'accept') await iste('kabul', b);
  else if (b.action === 'cancel') await iste('vazgec', b);
  else throw hata(400, 'Bilinmeyen istek.');
  return durum();
}
async function gmIstegi(b) {
  if (!hesap?.gm) throw hata(403, 'GM izni bu hesapta yok.');
  if (!gm) { await iste('gm', { jeton: await hesap.jeton() }); gm = true; }
  return b.action === 'world' ? iste('dunya', b) : iste('etki', b);
}
net.gmYap = async (pid, is, v) => {
  if (!hesap?.gm) throw hata(403, 'GM izni bu hesapta yok.');
  if (!gm) { await iste('gm', { jeton: await hesap.jeton() }); gm = true; }
  try { return await iste('gmyap', { pid, is, v }); }
  catch (e) { throw e.message === 'Bilinmeyen istek.' ? hata(503, 'Oda sunucusu yeni sürüme geçiyor. Oda boşalınca birkaç dakikada geçer.') : e; }
};
window.fetch = async (input, init = {}) => {
  const yol = typeof input === 'string' ? /^(?:\.?\/)?api\/(room|match|screens|profile)(\?|$)/.exec(input)?.[1] : null;
  if (!yol) return taban(input, init);
  const yaz = (init.method || 'GET').toUpperCase() === 'POST', b = yaz && init.body ? JSON.parse(init.body) : undefined;
  if (yol === 'screens' && mod !== 'oda') return taban(input, init);
  if (yol === 'profile' && !(mod === 'oda' && yaz && (b.action === 'world' || b.action === 'effect'))) return taban(input, init);
  const yanit = (s, d) => new Response(JSON.stringify(d), { status: s, headers: { 'Content-Type': 'application/json' } });
  try {
    if (yol === 'room') return yanit(200, await odaIstegi(b, init.signal));
    if (yol === 'profile') return yanit(200, await gmIstegi(b));
    if (yol === 'screens') return yanit(200, await iste('ekran', b));
    if (mod !== 'oda') throw hata(503, 'Oda yok.');
    if (macSoketi !== ws) { macSoketi = ws; mac = null; }
    const f = await iste('mac', b), k = ws;
    if (macSoketi === k) mac = uygula(mac, f);
    return yanit(200, mac);
  } catch (e) {
    if (e.name === 'AbortError') throw e;
    return yanit(e.status || 503, e.data || { error: e.message });
  }
};
// Arka plana atılan sekme kare çizmez; yürüttüğü canlılar ve maç hemen başkasına geçsin.
document.addEventListener('visibilitychange', () => { if (mod === 'oda') yolla({ k: 'q', i: 0, r: 'bildir', b: { uyku: document.hidden ? 1 : 0 } }); });
addEventListener('pagehide', () => { if (mod) bitir(); });
