// Bir odanın bütün kuralları. Ağdan ve saatten habersizdir: zaman dışarıdan `now` olarak gelir,
// iletiler `gonder(oyuncu, ileti)` ile çıkar.
// Oda durumu (oyuncular, ışıklar, hava, ortak nesneler) burada tutulur; değişen parça herkese hemen yollanır.
// Hesap isteyen işler (bot, maç, mahzen, Alice, hayvanlar) oyuncuların tarayıcılarında yürür. Kimin yürüttüğünü burası seçer:
//   yonetici   PvP ve mahzen seferi (oyundaki "odayı kuran"); ayrılır ya da donarsa başkasına geçer
//   sahip.g/k  Gönen'deki ve Kartal'daki canlılar; o haritada olan bir oyuncu
import { randomBytes, randomInt } from 'node:crypto';
import { temizAd, temizMac, temizVeri } from './metin.js';

export const KISI_SINIRI = 8;
const KOPUKLUK = 15_000;       // Bağlantısı kopan oyuncunun yeri bu kadar tutulur.
const SESSIZLIK = 120_000;     // Bağlantı açık ama hiç ses yok.
const DONUK = 3500;            // Bu süredir kare çizmeyen oyuncu canlıları yürütemez.
const DONUK_MAC = 12_000;      // Maç yürüten daha uzun beklenir: harita yüklenirken kare çizilmez.
const TEKLIF_SURESI = 15_000;
const GUN = 1_440_000;         // oyundaki bir gün: 24 dakika (gun.js → DAY)
const MAC_BITIS = 3000;
const MAC_SESSIZLIK = 5000;
const MAC_SURUYOR = /^(kick|play|goal)$/;
const BOT_SINIRI = 12, ORTAK_SINIRI = 300, ORTAK_BOY = 4000, KASA_SINIRI = 4, KASA_BOY = 16_000;

// pose dizisindeki yerler (game.js → wirePose)
const X = 0, Z = 2, GONEN = 8, ESYA = 15, KALAN = 16, YANIK = 17, YER_VAR = 21, SERI = 22;
const POZ_BOYU = 26;

export class Hata extends Error {
  constructor(durum, mesaj) { super(mesaj); this.durum = durum; }
}

const sayi = (v, en = 0, cok = 1e4) => (Number.isFinite(v) ? Math.min(cok, Math.max(en, v)) : en);
const tam = (v, en, cok) => Math.trunc(sayi(v, en, cok));
const anahtar = (v) => typeof v === 'string' && v.length > 0 && v.length <= 64;

const HARFLER = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const yeniKod = () => Array.from({ length: 8 }, () => HARFLER[randomInt(HARFLER.length)]).join('');

const pozOku = (ham) => Array.from({ length: POZ_BOYU }, (_, i) => sayi(ham?.[i], -1e10, 1e10) || 0);
// Saat ve hava: oda saatinden her tarayıcı aynı sonucu hesaplar (gun.js). o: günün başlangıç kayması, oh: hava kendiliğinden, hs: sabit saat.
const dunyaOku = (w) => ({
  sky: tam(w?.sky, 0, 2), weather: tam(w?.weather, 0, 4), auto: !!w?.auto, oh: !!w?.auto && w?.oh !== false, o: tam(w?.o, 0, GUN),
  ...(Number.isFinite(w?.hs) ? { hs: sayi(w.hs, 0, 24) } : {}),
});
const gorunumOku = (g) => temizVeri(g, 6000) ?? {};
const uzaklik = (a, b) => Math.hypot(a.poz[X] - b.poz[X], a.poz[Z] - b.poz[Z]);

export class Oda {
  constructor(kod, ekranlar, dunya, now, gonder = () => {}) {
    this.kod = kod;
    this.gonder = gonder;
    this.oyuncular = new Map();   // token → oyuncu
    this.botlar = new Map();      // pid → bot; yöneticinin tarayıcısı yürütür
    this.sonNo = 0;
    this.dunya = dunyaOku(dunya);
    this.isiklar = null;          // ilk giren oyuncunun ışıkları
    this.etkiler = {};
    this.teklifler = new Map();
    this.ortak = new Map();       // anahtar → değer: ateş, mangal, havuz ışığı, top yerleri…
    this.kasa = new Map();        // yalnız yöneticinin gördüğü durum (masadaki kapalı kartlar); yönetici değişince yenisine gider
    this.yonetici = '';
    this.sahip = { g: '', k: '' };
    this.kuyruk = [];             // bir sonraki turda yollanacak duruşlar
    this.macAyar = { size: 1, len: 6, diff: 1, bot: 0 };
    this.ekranlar = new Map(ekranlar.map((e) => [e.slot, {
      ...e, state: { slot: e.slot, video: '', offset: 0, playing: 0, changed: 0, revision: 0 },
    }]));
  }

  get bos() { return this.oyuncular.size === 0; }
  get liste() { return [...this.oyuncular.values()]; }
  oyuncu(pid) { return this.liste.find((p) => p.pid === pid); }

  bul(token) {
    const p = this.oyuncular.get(token);
    if (!p) throw new Hata(410, 'Oturum sona erdi.');
    return p;
  }

  yay(ileti, haric) { for (const q of this.liste) if (q !== haric) this.gonder(q, ileti); }

  // ----- Giriş, çıkış -----
  katil(body, now) {
    if (this.oyuncular.size >= KISI_SINIRI) throw new Hata(409, 'Oda dolu.');
    let ad = temizAd(body.name, 16);
    if (!ad) throw new Hata(400, 'Bir oyuncu adı gir.');
    const adlar = new Set(this.liste.map((q) => q.ad)), kok = ad;
    for (let i = 2; adlar.has(ad); i++) ad = kok.slice(0, 13) + ' ' + i;
    const p = {
      token: randomBytes(18).toString('base64url'), pid: 'p' + ++this.sonNo, ad, renk: tam(body.coat, 0, 99), gorunum: gorunumOku(body.appearance),
      poz: pozOku(body.pose), ek: {}, zaman: 0, canli: now, gorulme: now, koptu: 0, mesgul: 0, uyku: 0, paketler: [], mac: null, macZamani: 0, macBitis: null, gm: false,
    };
    this.oyuncular.set(p.token, p);
    this.sorumluSec(now);
    this.yay({ k: 'o', oy: { [p.pid]: this.gorunus(p) } }, p);
    return p;
  }

  ayril(token, now = Date.now()) {
    const p = this.oyuncular.get(token);
    if (!p) return;
    this.oyuncular.delete(token);
    for (const [id, t] of this.teklifler) if (t.from === p.pid || t.to === p.pid) this.teklifKapat(id);
    // Önce yeni yönetici belli olsun: oyun, ayrılanı yöneticinin tarayıcısında maçtan düşer.
    this.sorumluSec(now);
    this.yay({ k: 'o', oy: { [p.pid]: null } });
  }

  gorunus(p) { return { pid: p.pid, name: p.ad, coat: p.renk, appearance: p.gorunum, p: p.poz, x: p.ek, t: p.zaman, bot: p.sahip ? 1 : undefined }; }

  anlik(p, now) {
    return {
      now, yon: this.yonetici, sahip: this.sahip, lights: this.isiklar, world: this.dunya, effects: this.etkiler, offer: this.teklifi(p), parcel: p.paketler[0] ?? null,
      oy: Object.fromEntries([...this.liste, ...this.botlar.values()].map((q) => [q.pid, this.gorunus(q)])), kv: Object.fromEntries(this.ortak),
    };
  }

  adim(now) {
    for (const p of this.liste) if ((p.koptu && now - p.koptu > KOPUKLUK) || now - p.gorulme > SESSIZLIK) this.ayril(p.token, now);
    this.sorumluSec(now);
    for (const [id, t] of this.teklifler) if (!this.teklifGecerli(t, now)) this.teklifKapat(id);
  }

  // ----- Hesabı kim yürütüyor -----
  uyanik(p, now, sure = DONUK) { return !p.koptu && !p.uyku && now - p.canli < sure; }

  sorumluSec(now) {
    const eskiY = this.yonetici, y = this.oyuncu(eskiY), uyanik = this.liste.filter((q) => this.uyanik(q, now));
    if (!y || (!this.uyanik(y, now, y.mesgul ? DONUK_MAC : DONUK) && uyanik.length)) {
      const yeni = uyanik.find((q) => q.mesgul) ?? uyanik[0] ?? this.liste.find((q) => !q.koptu) ?? this.liste[0];
      this.yonetici = yeni?.pid ?? '';
    }
    const sahip = { ...this.sahip };
    for (const [yer, g] of [['g', 1], ['k', 0]]) {
      const uygun = (q) => q && !!q.poz[GONEN] === !!g && this.uyanik(q, now);
      if (!uygun(this.oyuncu(sahip[yer]))) sahip[yer] = this.liste.find(uygun)?.pid ?? '';
    }
    const degisti = sahip.g !== this.sahip.g || sahip.k !== this.sahip.k;
    this.sahip = sahip;
    if (this.yonetici !== eskiY) this.kasaVer();
    if (this.yonetici !== eskiY || degisti) this.yay({ k: 'o', yon: this.yonetici, sahip });
  }

  // Maç ya da sefer kurmak isteyen yönetici olur; süren bir maçın ya da seferin yöneticisi değişmez.
  yoneticiIste(p, now) {
    const y = this.oyuncu(this.yonetici);
    if (y === p) return { ok: true };
    if (y?.mesgul && this.uyanik(y, now, DONUK_MAC)) throw new Hata(409, y.ad + ' şu an bir maç ya da sefer yürütüyor.');
    this.yonetici = p.pid;
    this.kasaVer();
    this.yay({ k: 'o', yon: p.pid });
    return { ok: true };
  }

  // ----- Duruş akışı: yalnız değişen alanlar gelir, tur sonunda toplu dağıtılır -----
  poz(p, d, pid, now) {
    p.gorulme = now;
    const q = pid ? this.botlar.get(pid) : p;
    if (!q || (pid && p.pid !== this.yonetici) || !d || typeof d !== 'object') return;
    if (!pid) p.canli = now;
    const temiz = { t: tam(d.t, 0, 1e12) };
    if (Array.isArray(d.p)) {
      temiz.p = [];
      for (let i = 0; i + 1 < d.p.length && i < POZ_BOYU * 2; i += 2) {
        const yer = d.p[i], v = d.p[i + 1];
        if (!Number.isInteger(yer) || yer < 0 || yer >= POZ_BOYU || !Number.isFinite(v)) continue;
        if (yer === GONEN && !!q.poz[yer] !== !!v) q.gocuyor = true;
        q.poz[yer] = v;
        temiz.p.push(yer, v);
      }
    }
    if (d.x && typeof d.x === 'object') {
      temiz.x = temizVeri(d.x, 3000) ?? {};
      for (const k in temiz.x) if (temiz.x[k] === null) delete q.ek[k]; else q.ek[k] = temiz.x[k];
    }
    q.zaman = temiz.t;
    this.kuyruk.push([p, q.pid, temiz]);
    if (q.gocuyor) { q.gocuyor = false; this.sorumluSec(now); }
  }

  bosalt() {
    if (!this.kuyruk.length) return;
    const l = this.kuyruk;
    this.kuyruk = [];
    for (const q of this.liste) {
      const d = l.filter(([kim]) => kim !== q).map(([, pid, x]) => [pid, x]);
      if (d.length) this.gonder(q, { k: 'P', d });
    }
  }

  botEkle(p, b) {
    if (p.pid !== this.yonetici || !anahtar(b?.pid) || this.oyuncu(b.pid)) return;
    if (!this.botlar.has(b.pid) && this.botlar.size >= BOT_SINIRI) return;
    const q = { pid: b.pid, ad: temizAd(b.name, 16) || 'Bot', renk: tam(b.coat, 0, 99), gorunum: gorunumOku(b.appearance), poz: pozOku(b.pose), ek: {}, zaman: 0, sahip: 1 };
    this.botlar.set(q.pid, q);
    this.yay({ k: 'o', oy: { [q.pid]: this.gorunus(q) } }, p);
  }

  botSil(p, pid) { if (p.pid === this.yonetici && this.botlar.delete(pid)) this.yay({ k: 'o', oy: { [pid]: null } }, p); }

  // ----- Olaylar: oyunun kendi iletileri. to: tek oyuncu ya da bot; yer: yalnız aynı haritadakiler -----
  olay(p, { t, d, to, yer }) {
    if (!anahtar(t) || t[0] === '_') return;
    const m = { k: 'e', t, d, f: p.pid };
    if (to) {
      const q = this.oyuncu(to);
      if (q) this.gonder(q, m);
      else if (this.botlar.has(to)) { const y = this.oyuncu(this.yonetici); if (y) this.gonder(y, { ...m, to }); }
      return;
    }
    for (const q of this.liste) if (q !== p && (!yer || !!q.poz[GONEN] === !!p.poz[GONEN])) this.gonder(q, m);
  }

  // Odanın ortak nesneleri: son değer burada durur, sonradan giren de aynısını görür. null siler.
  ortakYaz(p, a, v) {
    if (!anahtar(a)) return;
    if (v === null || v === undefined) this.ortak.delete(a);
    else {
      if (JSON.stringify(v).length > ORTAK_BOY || (!this.ortak.has(a) && this.ortak.size >= ORTAK_SINIRI)) return;
      this.ortak.set(a, v);
    }
    this.yay({ k: 'kv', a, v: v ?? null, f: p.pid });
  }

  // Yöneticinin sakladığı gizli durum: kimseye yayılmaz, görev kime geçerse önce ona verilir.
  kasaYaz(p, a, v) {
    if (p.pid !== this.yonetici || !anahtar(a)) return;
    if (v === null || v === undefined) this.kasa.delete(a);
    else if (JSON.stringify(v).length <= KASA_BOY && (this.kasa.has(a) || this.kasa.size < KASA_SINIRI)) this.kasa.set(a, v);
  }

  kasaVer() {
    const y = this.oyuncu(this.yonetici);
    if (y) this.gonder(y, { k: 'kasa', v: Object.fromEntries(this.kasa) });
  }

  // ----- Oyuncunun kendi bildirdikleri -----
  bildir(p, b, now) {
    if (b.appearance) { p.gorunum = gorunumOku(b.appearance); this.yay({ k: 'o', oy: { [p.pid]: this.gorunus(p) } }); }
    if (Number.isInteger(b.lights) && this.isiklar === null) { this.isiklar = b.lights; this.yay({ k: 'o', lights: this.isiklar }); }
    if (Number.isInteger(b.toggle) && b.toggle >= 0 && b.toggle < 31) { this.isiklar = (this.isiklar ?? 0) ^ (1 << b.toggle); this.yay({ k: 'o', lights: this.isiklar }); }
    if (b.ack) { p.paketler = p.paketler.filter((q) => q.id !== b.ack); this.paketYolla(p); }
    if (b.mesgul !== undefined) p.mesgul = b.mesgul ? 1 : 0;
    if (b.uyku !== undefined) { p.uyku = b.uyku ? 1 : 0; p.canli = now; this.sorumluSec(now); }
    return {};
  }

  // ----- Hediye ve takas -----
  teklifi(p) { return [...this.teklifler.values()].find((t) => t.from === p.pid || t.to === p.pid) ?? null; }
  teklifYolla(...pidler) { for (const pid of pidler) { const q = this.oyuncu(pid); if (q) this.gonder(q, { k: 'o', offer: this.teklifi(q) }); } }
  teklifKapat(id) { const t = this.teklifler.get(id); this.teklifler.delete(id); if (t) this.teklifYolla(t.from, t.to); }
  paketYolla(p) { this.gonder(p, { k: 'o', parcel: p.paketler[0] ?? null }); }

  teklifGecerli(t, now) {
    const a = this.oyuncu(t.from), b = this.oyuncu(t.to);
    return !!a && !!b && now < t.until && !!a.poz[GONEN] === !!b.poz[GONEN] && uzaklik(a, b) < 3.2;
  }

  elindeki(p) {
    const kind = tam(p.poz[ESYA], 0, 999);
    if (kind < 2 || !p.poz[SERI] || p.poz[KALAN] <= 0) return null;   // 0 yumruk, 1 ekipman
    return { kind, left: p.poz[KALAN], lit: p.poz[YANIK] ? 1 : 0, serial: p.poz[SERI] };
  }

  teklifEt(p, body, now) {
    if (!anahtar(body.id)) throw new Hata(400, 'Geçersiz teklif.');
    if (this.teklifler.has(body.id)) return {};
    const alan = this.oyuncu(body.pid);
    if (!alan || alan === p) throw new Hata(404, 'Oyuncu odada değil.');
    if (this.teklifi(p) || this.teklifi(alan)) throw new Hata(409, 'Bekleyen bir teklif var.');
    if (p.paketler.length || alan.paketler.length) throw new Hata(409, 'Önceki teslimat sürüyor.');
    const a = this.elindeki(p);
    if (!a || a.serial !== body.serial) throw new Hata(409, 'Elindeki eşya değişti.');
    let b = null;
    if (body.swap) {
      b = this.elindeki(alan);
      if (!b || b.serial !== body.otherSerial) throw new Hata(409, 'Arkadaşının elindeki eşya değişti.');
    } else if (!alan.poz[YER_VAR]) throw new Hata(409, 'Arkadaşının boş bir yuvası olmalı.');
    const t = { id: body.id, from: p.pid, to: alan.pid, sender: p.ad, recipient: alan.ad, until: now + TEKLIF_SURESI, a, b };
    if (!this.teklifGecerli(t, now)) throw new Hata(409, 'Arkadaşına yaklaş.');
    this.teklifler.set(t.id, t);
    this.teklifYolla(t.from, t.to);
    return {};
  }

  kabulEt(p, body) {
    const t = this.teklifler.get(body.id);
    if (!t || t.to !== p.pid) throw new Hata(409, 'Teklif kapandı.');
    const veren = this.oyuncu(t.from), a = veren && this.elindeki(veren), b = t.b && this.elindeki(p);
    this.teklifKapat(t.id);
    if (!a || a.serial !== t.a.serial || (t.b && b?.serial !== t.b.serial)) throw new Hata(409, 'Eşya değişti, teklif kapandı.');
    const at = Date.now();
    p.paketler.push({ id: t.id + ':b', from: veren.ad, at, ...a, remove: t.b?.serial || 0 });
    veren.paketler.push({ id: t.id + ':a', from: p.ad, at, ...(b || { kind: a.kind, left: 0, lit: 0 }), remove: t.a.serial });
    this.paketYolla(p); this.paketYolla(veren);
    return {};
  }

  vazgec(p, body) {
    const t = this.teklifler.get(body.id);
    if (t && (t.from === p.pid || t.to === p.pid)) this.teklifKapat(t.id);
    return {};
  }

  // ----- Takım maçı -----
  // Maçı oyuncuların tarayıcıları yürütür (oyundaki gmatch.js). Sunucu her oyuncunun son paketini saklar ve dağıtır.
  macEsle(p, body, now) {
    const d = temizMac(body?.d);
    if (!d) throw new Hata(400, 'Maç bilgisi eksik.');
    // Kadroda oyuncunun odadaki adı görünsün; oyun misafirin profil adını yolluyor.
    if (Array.isArray(d.host?.pl)) for (const o of d.host.pl) if (Array.isArray(o)) o[2] = this.oyuncu(o[0])?.ad ?? o[2];
    // Maçı yöneten, bitiş düdüğünü tek pakette ve takımından çıkmış olarak yolluyor (gmatch.js → finish).
    // Ötekiler kaçırırsa maçları hiç bitmez; o paketi takımıyla birlikte kısa süre ayakta tut.
    if (d.host?.st === 'end' && d.host.mid !== p.macBitis?.d.host.mid) p.macBitis = { d: { ...d, team: d.team ?? p.mac?.team ?? null }, now };
    p.mac = d.team == null && p.macBitis && now - p.macBitis.now < MAC_BITIS ? p.macBitis.d : d;
    p.macZamani = now;
    // Kurulum odaya ortaktır: kim değiştirirse herkeste değişir, maç sürerken kilitlidir.
    if (body.ayar && !this.macVar(now)) {
      const { size, len, diff, bot } = body.ayar;
      this.macAyar = { size: tam(size, 1, 4), len: tam(len, 1, 10), diff: tam(diff, 0, 2), bot: bot ? 1 : 0 };
    }
    const canli = this.liste.filter((q) => q.mac && now - q.macZamani < MAC_SESSIZLIK);
    return { me: p.pid, ayar: this.macAyar, all: canli.map((q) => ({ pid: q.pid, name: q.ad, d: q.mac })) };
  }

  macVar(now) { return this.liste.some((q) => q.mac && now - q.macZamani < MAC_SESSIZLIK && MAC_SURUYOR.test(q.mac.host?.st)); }

  // ----- GM işlemleri (p.gm, cekirdek.js'te doğrulanır) -----
  yalnizGm(p) {
    if (!p.gm) throw new Hata(403, 'GM izni bu hesapta yok.');
  }

  dunyaAyarla(p, body) {
    this.yalnizGm(p);
    this.dunya = dunyaOku(body);
    this.yay({ k: 'o', world: this.dunya });
    return { world: this.dunya };
  }

  etki(p, { key, value }, now) {
    this.yalnizGm(p);
    const e = this.etkiler;
    if (key === 'disco' || key === 'slow' || key === 'sakin') e[key] = value ? 1 : 0;
    else if (key === 'gravity') e.gravity = tam(value, 0, 3);
    else if (['confetti', 'bolt', 'explode', 'clean'].includes(key)) e[key] = { at: now, garden: p.poz[GONEN] ? 1 : 0, p: p.poz.slice(X, Z + 1), pid: p.pid };
    else if (key === 'lights') { this.isiklar = value ? 0xffff : 0; this.yay({ k: 'o', lights: this.isiklar }); }
    else if (key === 'reset') for (const k of ['disco', 'slow', 'gravity', 'sakin']) delete e[k];
    this.yay({ k: 'o', effects: e });
    return { ok: true };
  }

  // Eşya verme, ışınlama, iyileştirme: işi hedefin kendi oyunu yapar. '_gm' adını oyuncular yollayamaz (olay), yalnız buradan çıkar.
  gmYap(p, { pid, is, v }) {
    this.yalnizGm(p);
    if (!['esya', 'isin', 'iyi'].includes(is) || JSON.stringify(v ?? null).length > 300) throw new Hata(400, 'Bilinmeyen GM işlemi.');
    const kime = pid === 'hepsi' ? this.liste.filter((q) => q !== p) : [this.oyuncu(pid)].filter(Boolean);
    if (!kime.length) throw new Hata(404, 'Oyuncu odada değil.');
    for (const q of kime) this.gonder(q, { k: 'e', t: '_gm', d: { is, v: v ?? null }, f: p.pid });
    return { ok: true };
  }

  // ----- Ortak TV -----
  ekranDurumu(now) { return { now, screens: [...this.ekranlar.values()] }; }

  ekranYonet(body, now) {
    const ekran = this.ekranlar.get(body.slot);
    if (!ekran) throw new Hata(400, 'Bilinmeyen ekran.');
    const s = ekran.state;
    if (body.action !== 'load' && (body.revision ?? s.revision) !== s.revision) return { durum: 409, veri: this.ekranDurumu(now) };
    const konum = s.offset + (s.playing ? Math.max(0, now - s.changed) : 0);
    const yeni = { ...s, changed: now, revision: s.revision + 1 };
    if (body.action === 'load') {
      if (!/^[\w-]{11}$/.test(body.video)) throw new Hata(400, 'Geçerli bir YouTube bağlantısı gir.');
      Object.assign(yeni, { video: body.video, offset: tam(body.start, 0, 86400) * 1000, playing: 1 });
    } else if (body.action === 'pause') Object.assign(yeni, { offset: konum, playing: 0 });
    else if (body.action === 'resume') Object.assign(yeni, { offset: konum, playing: 1 });
    else if (body.action === 'restart') Object.assign(yeni, { offset: 0, playing: 1 });
    else if (body.action === 'stop') Object.assign(yeni, { video: '', offset: 0, playing: 0 });
    else throw new Hata(400, 'Bilinmeyen işlem.');
    ekran.state = yeni;
    return { durum: 200, veri: this.ekranDurumu(now) };
  }
}
