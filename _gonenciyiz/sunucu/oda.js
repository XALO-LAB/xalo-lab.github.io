// Bir odanın bütün kuralları. Ağdan ve saatten habersizdir: zaman dışarıdan `now` olarak gelir.
// Beklenen alanlar oyunun party.js, game.js ve cast.js dosyalarındaki kullanımdan çıkarıldı.
import { randomBytes, randomInt } from 'node:crypto';
import { temizAd, temizMac, temizVeri } from './metin.js';

export const KISI_SINIRI = 8;
const SESSIZLIK = 90_000;      // Arka plandaki sekmenin zamanlayıcısı dakikada bire düşer.
const KOPUKLUK = 15_000;       // Bağlantısı kopan oyuncuya tanınan süre.
const DOGUS = 4000;
const KIR_SURESI = 16_000;
const TEKLIF_SURESI = 15_000;
const TUM_ISIKLAR = 0xffff;
const GUN_ADIMI = 120_000;
const MAC_BITIS = 3000;
const ALICE_SESSIZLIK = 1500;   // Alice'i yürüten oyuncu bu kadar susarsa (arka plana atılan sekme) iş başkasına geçer.
const MAC_SESSIZLIK = 5000;     // Maç paketi kesilen oyuncu maçtan düşer.

// pose dizisindeki yerler (game.js → wirePose)
const X = 0, Y = 1, Z = 2, YON = 3, GONEN = 8, KOLTUK = 9, GOREV = 11, ELDE_ESYA = 13,
  ESYA = 15, KALAN = 16, YANIK = 17, KOMBO = 18, YER_VAR = 21, SERI = 22;
const POZ_BOYU = 26;

const GORUNUM = ['gender', 'cut', 'beard', 'style', 'skin', 'hair', 'hat', 'glasses', 'coat', 'pants', 'detail', 'height', 'build'];
const ODALAR = { wc: [-2.5, 1.25, 12.6, 17], bath: [-2.5, 1, 17, 24] };
const MENZIL = [1.75, 2.3, 2.12, 8];
const HASAR = [16, 23, 34, 12];
const EN_COK_HASAR = 240;
const MAC_SURUYOR = /^(kick|play|goal)$/;
const KOMBO_GUCU = [1, 1.3, 2.2];

export class Hata extends Error {
  constructor(durum, mesaj) { super(mesaj); this.durum = durum; }
}

const sayi = (v, en = 0, cok = 1e4) => (Number.isFinite(v) ? Math.min(cok, Math.max(en, v)) : en);
const tam = (v, en, cok) => Math.trunc(sayi(v, en, cok));
const anahtar = (v) => typeof v === 'string' && v.length > 0 && v.length <= 64;

const HARFLER = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const yeniKod = () => Array.from({ length: 8 }, () => HARFLER[randomInt(HARFLER.length)]).join('');

function pozOku(ham, eski) {
  if (!Array.isArray(ham) || ham.length < POZ_BOYU || ham.length > 64) {
    if (eski) return eski;
    throw new Hata(400, 'Oyuncu konumu eksik.');
  }
  const poz = ham.map((v) => sayi(v, -1e10, 1e10));
  poz[KOLTUK] = tam(poz[KOLTUK], 0, 999);
  poz[KALAN] = sayi(poz[KALAN], 0, 1);
  return poz;
}

const gorunumOku = (g = {}) => GORUNUM.map((k) => tam(g?.[k], 0, 99));
const dunyaOku = (w) => ({ sky: tam(w?.sky, 0, 2), weather: tam(w?.weather, 0, 4), auto: !!w?.auto });

function hangiOda(p) {
  if (p.poz[GONEN]) return null;
  return Object.keys(ODALAR).find((k) => {
    const [x1, x2, z1, z2] = ODALAR[k];
    return p.poz[X] > x1 && p.poz[X] < x2 && p.poz[Z] > z1 && p.poz[Z] < z2;
  }) ?? null;
}

const uzaklik = (a, b) => Math.hypot(a.poz[X] - b.poz[X], a.poz[Z] - b.poz[Z]);
const ayniYerde = (a, b) => !!a.poz[GONEN] === !!b.poz[GONEN];

export class Oda {
  constructor(kod, ekranlar, dunya, now) {
    this.kod = kod;
    this.oyuncular = new Map();   // token → oyuncu
    this.sonNo = 0;
    this.dunya = dunyaOku(dunya);
    this.gunDegisti = now;
    this.isiklar = TUM_ISIKLAR;
    this.koku = { wc: 0, bath: 0 };
    this.etkiler = {};
    this.sicramalar = [];
    this.teklif = null;
    this.bitenTeklifler = [];
    this.sonAdim = now;
    this.alice = null;            // Alice'in son hali; aliceSahibi yollar
    this.aliceSahibi = null;
    this.macAyar = { size: 1, len: 6, diff: 1, bot: 0 };
    this.ekranlar = new Map(ekranlar.map((e) => [e.slot, {
      ...e, state: { slot: e.slot, video: '', offset: 0, playing: 0, changed: 0, revision: 0 },
    }]));
  }

  get bos() { return this.oyuncular.size === 0; }
  get liste() { return [...this.oyuncular.values()]; }
  get yonetici() { return this.liste[0]; }

  bul(token) {
    const p = this.oyuncular.get(token);
    if (!p) throw new Hata(410, 'Oturum sona erdi.');
    return p;
  }

  katil(body, now) {
    this.adim(now);
    if (this.oyuncular.size >= KISI_SINIRI) throw new Hata(409, 'Oda dolu.');
    const ad = temizAd(body.name, 16);
    if (!ad) throw new Hata(400, 'Bir oyuncu adı gir.');
    const gorunum = gorunumOku({ ...body.appearance, coat: body.coat });
    const p = {
      token: randomBytes(18).toString('base64url'), pid: 'p' + ++this.sonNo, ad, gorunum,
      poz: pozOku(body.pose), can: 100, ekipman: 0, vurus: 0, yara: 0, kirli: 0, olum: 0,
      gorulme: now, koptu: 0, paket: null, sonPatlama: '', sonVurus: 0, aclik: 0, mac: null, macZamani: 0, macBitis: null, gm: false,
      bak: temizVeri(body.bak, 4000), canli: temizVeri(body.canli, 1500),
    };
    this.oyuncular.set(p.token, p);
    return p;
  }

  ayril(token) {
    const p = this.oyuncular.get(token);
    if (!p) return;
    this.oyuncular.delete(token);
    if (this.teklif && (this.teklif.from === p.pid || this.teklif.to === p.pid)) this.teklif = null;
  }

  // Zamanla olan her şey: açlık, koku, kir, uyku, yeniden doğma, gün döngüsü.
  adim(now) {
    const dt = Math.min(2, Math.max(0, (now - this.sonAdim) / 1000));
    this.sonAdim = now;
    for (const p of this.liste) {
      if (now - p.gorulme > SESSIZLIK || (p.koptu && now - p.koptu > KOPUKLUK)) this.ayril(p.token);
    }
    for (const k in this.koku) this.koku[k] = Math.max(0, this.koku[k] - dt * 0.45);
    for (const p of this.liste) {
      if (p.kirli && p.kirli <= now) p.kirli = 0;
      if (!p.can) {
        if (now - p.olum >= DOGUS) { p.can = 100; p.kirli = 0; }
        continue;
      }
      const oda = hangiOda(p), gorev = p.poz[GOREV];
      if (oda && gorev === 5) this.koku[oda] = Math.min(100, this.koku[oda] + dt * 2);
      if (oda && gorev === 6) this.koku[oda] = Math.min(100, this.koku[oda] + dt * 12.5);
      let kayip = (p.aclik & 1 ? 0.8 : 0) + (p.aclik & 2 ? 1 : 0) + (p.kirli ? 2.5 : 0);
      if (oda && this.koku[oda] >= 35) kayip += this.koku[oda] >= 70 ? 5 : 2;
      if (gorev === 7) kayip -= 2.5;
      p.can = Math.min(100, p.can - kayip * dt);
      if (p.can <= 0) this.oldur(p, now);
    }
    if (this.dunya.auto && now - this.gunDegisti >= GUN_ADIMI) {
      this.gunDegisti = now;
      this.dunya = { ...this.dunya, sky: (this.dunya.sky + 1) % 3 };
    }
    this.sicramalar = this.sicramalar.filter((s) => now - s.at < 4000);
    for (const k of ['confetti', 'bolt', 'explode', 'clean']) {
      if (this.etkiler[k] && now - this.etkiler[k].at > 30_000) delete this.etkiler[k];
    }
    if (this.teklif && !this.teklifGecerli(now)) this.teklif = null;
  }

  oldur(p, now) { p.can = 0; p.olum = now; }

  esitle(p, body, now) {
    p.gorulme = now;
    this.adim(now);
    p.poz = pozOku(body.pose, p.poz);
    const koltuk = p.poz[KOLTUK];
    if (koltuk && this.liste.some((q) => q !== p && q.can && q.poz[KOLTUK] === koltuk)) p.poz[KOLTUK] = 0;
    p.aclik = tam(body.empty, 0, 3);
    if (body.appearance) p.gorunum = gorunumOku(body.appearance);
    if (body.bak) p.bak = temizVeri(body.bak, 4000) ?? p.bak;
    p.canli = temizVeri(body.canli, 1500);
    if (body.alice && this.aliceyiYuruten(now) === p) this.alice = temizVeri(body.alice, 600) ?? this.alice;
    if (p.paket && body.ack === p.paket.id) p.paket = null;
    if (Number.isInteger(body.toggle) && body.toggle >= 0 && body.toggle < 16) this.isiklar ^= 1 << body.toggle;
    if (body.flush) {
      const oda = hangiOda(p);
      if (oda) this.koku[oda] = Math.max(0, this.koku[oda] - 25);
    }
    if (body.contact === 'dirty' && p.can) p.kirli = now + KIR_SURESI;
    if (body.contact === 'clean') p.kirli = 0;
    if (anahtar(body.burst) && body.burst !== p.sonPatlama) this.patla(p, body.burst, now);
    const kurban = body.attack ? this.vur(p, now) : null;
    return this.durum(p, now, kurban);
  }

  // Patlayan ölür, aynı haritadaki herkes kirlenir.
  patla(p, id, now) {
    p.sonPatlama = id;
    if (p.can) this.oldur(p, now);
    p.kirli = 0;
    this.sicramalar.push({ pid: p.pid, id, garden: p.poz[GONEN] ? 1 : 0, p: p.poz.slice(X, Z + 1), at: now });
    for (const q of this.liste) if (q !== p && q.can && ayniYerde(p, q)) q.kirli = now + KIR_SURESI;
  }

  vur(p, now) {
    if (!p.can || p.poz[KOLTUK] || now - p.sonVurus < 250) return null;
    p.sonVurus = now;
    p.vurus++;
    const silah = p.poz[ELDE_ESYA] ? 0 : p.ekipman, kombo = tam(p.poz[KOMBO], 1, 3);
    const menzil = MENZIL[silah] + (kombo === 3 ? 0.4 : 0);
    const ileriX = -Math.sin(p.poz[YON]), ileriZ = -Math.cos(p.poz[YON]);
    let hedef = null, enYakin = menzil;
    for (const q of this.liste) {
      if (q === p || !q.can || !ayniYerde(p, q) || Math.abs(p.poz[Y] - q.poz[Y]) > 1.4) continue;
      const d = uzaklik(p, q);
      if (d > enYakin) continue;
      const bakis = ((q.poz[X] - p.poz[X]) * ileriX + (q.poz[Z] - p.poz[Z]) * ileriZ) / (d || 1);
      if (d > 0.3 && bakis < (silah === 3 ? 0.94 : 0.48)) continue;
      hedef = q; enYakin = d;
    }
    if (!hedef || hedef.canli?.roll > 0) return null;      // yuvarlanan kaçar
    const { block } = hedef.canli || {};
    const karsida = -(hedef.poz[X] - p.poz[X]) * Math.sin(hedef.poz[YON]) - (hedef.poz[Z] - p.poz[Z]) * Math.cos(hedef.poz[YON]) < 0;
    hedef.can = Math.max(0, hedef.can - Math.round(HASAR[silah] * KOMBO_GUCU[kombo - 1] * (block && karsida ? 0.3 : 1)));
    hedef.yara++;
    if (!hedef.can) this.oldur(hedef, now);
    return { pid: hedef.pid, hp: Math.ceil(hedef.can) };
  }

  // ----- Anlık olaylar: silah, silahla vuruş, fırlatma, Alice -----
  // İsabeti vuranın ekranı bulur, hasarı vurulanın ekranı son haline getirir (yuvarlanma, savunma, yetenekler)
  // ve 'yara' olarak bildirir. Can yalnızca burada düşer.
  olay(p, body, now) {
    if (!Array.isArray(body?.l)) throw new Hata(400, 'Olay eksik.');
    const giden = new Map();
    const yolla = (q, o) => { if (!giden.has(q)) giden.set(q, []); giden.get(q).push(o); };
    const nokta = (v) => (Array.isArray(v) && v.length === 3 ? v.map((x) => sayi(x, -1e4, 1e4)) : null);
    const ad = (v) => (typeof v === 'string' && /^[\w-]{1,24}$/.test(v) ? v : '');
    const cevre = () => this.liste.filter((q) => q !== p && ayniYerde(p, q));
    for (const o of body.l.slice(0, 40)) {
      if (!o || typeof o !== 'object') continue;
      if (o.k === 'yara') {
        const n = sayi(o.n, 0, EN_COK_HASAR);
        if (!p.can || !n) continue;
        p.can = Math.max(0, p.can - n);
        p.yara++;
        if (!p.can) this.oldur(p, now);
        const vuran = this.oyuncu(o.kim);
        if (vuran && vuran !== p) yolla(vuran, { k: 'sonuc', pid: p.pid, n: Math.round(n), hp: Math.ceil(p.can) });
      } else if (o.k === 'alice') {
        const sahip = this.aliceyiYuruten(now);
        if (sahip && sahip !== p && ad(o.is)) yolla(sahip, { k: 'alice', kim: p.pid, is: ad(o.is), g: sayi(o.g, 0, 20), y: this.yonOku(o.y) });
      } else if (p.can && (o.k === 'ates' || o.k === 'at' || o.k === 'vur')) {
        const s = ad(o.s), a = nokta(o.a), b = nokta(o.b);
        if (!s) continue;
        if (o.k !== 'vur') {
          if (!a || !b) continue;
          for (const q of cevre()) yolla(q, { k: o.k, kim: p.pid, s, a, b });
        }
        for (const h of Array.isArray(o.h) ? o.h.slice(0, 8) : []) {
          const q = Array.isArray(h) && this.oyuncu(h[0]), n = sayi(h?.[1], 0, EN_COK_HASAR);
          if (!q || q === p || !q.can || !n || !ayniYerde(p, q)) continue;
          if (s === 'alice' && this.aliceyiYuruten(now) !== p) continue;
          yolla(q, { k: 'hasar', kim: s === 'alice' ? '' : p.pid, t: o.k, s, n, kafa: h[2] ? 1 : 0, y: this.yonOku(o.y) ?? [q.poz[X] - p.poz[X], q.poz[Z] - p.poz[Z]] });
        }
      }
    }
    return { hp: Math.ceil(p.can), giden };
  }

  yonOku(v) { return Array.isArray(v) && v.length === 2 ? v.map((x) => sayi(x, -100, 100)) : null; }

  // Alice'i Gönen'deki bir oyuncunun tarayıcısı yürütür, ötekiler onun yolladığını gösterir.
  // Yürüten Gönen'de ve bağlı kaldıkça değişmez.
  aliceyiYuruten(now) {
    const uygun = (q) => q && this.oyuncular.get(q.token) === q && q.poz[GONEN] && !q.koptu && now - q.gorulme < ALICE_SESSIZLIK;
    if (!uygun(this.aliceSahibi)) this.aliceSahibi = this.liste.find(uygun) ?? null;
    return this.aliceSahibi;
  }

  // ----- Hediye ve takas -----
  oyuncu(pid) { return this.liste.find((p) => p.pid === pid); }

  teklifGecerli(now) {
    const t = this.teklif, a = this.oyuncu(t.from), b = this.oyuncu(t.to);
    return !!a?.can && !!b?.can && now < t.until && ayniYerde(a, b) && uzaklik(a, b) < 3.2;
  }

  elindeki(p) {
    const kind = tam(p.poz[ESYA], 0, 999);
    if (kind < 2 || !p.poz[SERI] || p.poz[KALAN] <= 0) return null;   // 0 yumruk, 1 ekipman
    return { kind, left: p.poz[KALAN], lit: p.poz[YANIK] ? 1 : 0 };
  }

  teklifEt(p, body, now) {
    this.adim(now);
    if (!anahtar(body.id)) throw new Hata(400, 'Geçersiz teklif.');
    if (this.teklif?.id === body.id) return {};
    if (this.teklif) throw new Hata(409, 'Odada bekleyen bir teklif var.');
    const alan = this.oyuncu(body.pid);
    if (!alan || alan === p) throw new Hata(404, 'Oyuncu odada değil.');
    if (p.paket || alan.paket) throw new Hata(409, 'Önceki teslimat sürüyor.');
    const a = this.elindeki(p);
    if (!a || p.poz[SERI] !== body.serial) throw new Hata(409, 'Elindeki eşya değişti.');
    let b = null;
    if (body.swap) {
      b = this.elindeki(alan);
      if (!b || alan.poz[SERI] !== body.otherSerial) throw new Hata(409, 'Arkadaşının elindeki eşya değişti.');
    } else if (!alan.poz[YER_VAR]) throw new Hata(409, 'Arkadaşının boş bir yuvası olmalı.');
    const teklif = {
      id: body.id, from: p.pid, to: alan.pid, sender: p.ad, recipient: alan.ad, until: now + TEKLIF_SURESI,
      a, b, seriA: body.serial, seriB: b ? body.otherSerial : 0,
    };
    this.teklif = teklif;
    if (!this.teklifGecerli(now)) { this.teklif = null; throw new Hata(409, 'Arkadaşına yaklaş.'); }
    return {};
  }

  kabulEt(p, body, now) {
    this.adim(now);
    if (this.bitenTeklifler.includes(body.id)) return {};
    const t = this.teklif;
    if (!t || t.id !== body.id || t.to !== p.pid) throw new Hata(409, 'Teklif kapandı.');
    const veren = this.oyuncu(t.from), a = this.elindeki(veren), b = t.b && this.elindeki(p);
    this.teklif = null;
    if (!a || veren.poz[SERI] !== t.seriA || (t.b && (!b || p.poz[SERI] !== t.seriB))) {
      throw new Hata(409, 'Eşya değişti, teklif kapandı.');
    }
    this.bitenTeklifler = [...this.bitenTeklifler.slice(-20), t.id];
    p.paket = { id: t.id + ':b', from: veren.ad, at: now, ...a, remove: t.seriB };
    veren.paket = { id: t.id + ':a', from: p.ad, at: now, ...(b || { kind: a.kind, left: 0, lit: 0 }), remove: t.seriA };
    return {};
  }

  vazgec(p, body) {
    if (this.teklif?.id === body.id && (this.teklif.from === p.pid || this.teklif.to === p.pid)) this.teklif = null;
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

  // Sahada olmayanlar da rakip arandığını görsün.
  futbolDurumu(now) {
    const m = this.macVar(now) ? 1 : 0;
    return { m, b: m ? [] : this.liste.filter((q) => q.mac?.team != null && q.mac.host?.st !== 'end' && now - q.macZamani < MAC_SESSIZLIK).map((q) => q.pid) };
  }

  // ----- GM işlemleri (p.gm, cekirdek.js'te doğrulanır) -----
  yalnizGm(p) {
    if (!p.gm) throw new Hata(403, 'GM izni bu hesapta yok.');
  }

  dunyaAyarla(p, body, now) {
    this.yalnizGm(p);
    this.dunya = dunyaOku(body);
    this.gunDegisti = now;
    return { world: this.dunya };
  }

  ekipmanVer(p, body) {
    this.yalnizGm(p);
    const alan = this.oyuncu(body.pid) || p;
    alan.ekipman = tam(body.gear, 0, 3);
    return { gear: alan.ekipman };
  }

  etki(p, { key, value }, now) {
    this.yalnizGm(p);
    const olay = { at: now, garden: p.poz[GONEN] ? 1 : 0, p: p.poz.slice(X, Z + 1), pid: p.pid };
    if (key === 'disco' || key === 'slow') this.etkiler[key] = value ? 1 : 0;
    else if (key === 'gravity') this.etkiler.gravity = tam(value, 0, 3);
    else if (['confetti', 'bolt', 'explode'].includes(key)) this.etkiler[key] = olay;
    else if (key === 'clean') { this.etkiler.clean = olay; for (const q of this.liste) q.kirli = 0; }
    else if (key === 'heal') p.can = 100;
    else if (key === 'kill') this.oldur(p, now);
    else if (key === 'lights') this.isiklar = value ? TUM_ISIKLAR : 0;
    else if (key === 'smell') this.koku = { wc: 0, bath: 0 };
    else if (key === 'reset') for (const k of ['disco', 'slow', 'gravity']) delete this.etkiler[k];
    else throw new Hata(400, 'Bilinmeyen etki.');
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

  durum(p, now, kurban = null) {
    const { seriA, seriB, ...teklif } = this.teklif || {};
    return {
      now,
      world: this.dunya,
      lights: this.isiklar,
      smell: { wc: Math.round(this.koku.wc), bath: Math.round(this.koku.bath) },
      effects: { ...this.etkiler },
      splashes: this.sicramalar.slice(),
      offer: this.teklif && (teklif.from === p.pid || teklif.to === p.pid) ? teklif : null,
      parcel: p.paket,
      victim: kurban,
      owner: this.yonetici.pid,
      futbol: this.futbolDurumu(now),
      alice: p.poz[GONEN] ? { sahip: this.aliceyiYuruten(now)?.pid ?? '', d: this.alice } : null,
      players: this.liste.map((q) => ({
        pid: q.pid, name: q.ad, coat: q.gorunum[8], style: q.gorunum, pose: q.poz, seen: q.gorulme,
        hp: Math.ceil(q.can), gear: q.ekipman, strike: q.vurus, hurt: q.yara, dirty: q.kirli, bak: q.bak, canli: q.canli,
      })),
    };
  }
}
