// Tezgahın fizik motoru. Olup biteni this.olaylar listesine yazar; çizim ve ses oradan okur.
// DOM bilmez; birim: 1 hücre, 1 adım = 1/60 saniye.
// Taneler (kum, su, enkaz) ızgarada durur, havadayken serbest parçacıktır.
// Top ve bomba dönen katı daire, slime ise kıvamlı sıvıdır.

import { kediYap, kediAdim, kuyrukAdim, kediTepki, miyavla, urk, dostMu, sumukAdim } from "./kedi.js";
import { adamIsi, kediSev, adamTepki, sapkaUc, uzuvAdim } from "./adam.js";
import { ortakAdim, ciftAdim, kadinKarar, kadinDokun, kadinSarsil, sevgiliyeGit, cevir, kalpAdim, terlikAdim } from "./kadin.js";
import { koltukAdim, oturAdim, dumanAdim, duman, uykuAdim, uyandir } from "./koltuk.js";
import { yutar, yut, yutAdim, tukur } from "./yutma.js";
import { iklimKur, iklimAdim, buzAdim, buzKir, karCarp, karSavasi } from "./iklim.js";

export const BOS = 0, HARF = 1, ENKAZ = 2, SU = 3, KUM = 4; // KUM ve üstü: kum renkleri
export const BITKI = 10, CICEK = 11, TOHUM = 15; // 11-14: çiçek renkleri
export const KAR = 16, BUZ = 17, CAM = 18;
export const bitkiMi = (t) => t >= BITKI && t < TOHUM;
export const CINSLER = ["kor", "damla", "filiz", "volt", "tas", "puhu"];
const kumMu = (t) => t === ENKAZ || (t >= KUM && t < BITKI);
export const KUM_RENGI = 3, KUM_TONU = 2;
const YER = 0.16, HIZ_SINIRI = 8, SAPAN_SINIRI = 12, ETKI = 7.5, ARALIK = 3.6, PARCACIK_SINIRI = 7000;
const SINIR = { top: 12, slime: 6, bomba: 5, adam: 2, canavar: 6, kedi: 2, sapka: 1, terlik: 1, kartopu: 5, kardan: 2, koltuk: 1 };
// Topun tuttuğunu kaçırmama olasılığı.
const SANS = { slime: 0.75, kedi: 0.4, adam: 0.35, kor: 0.6, damla: 0.65, filiz: 0.7, volt: 0.5, tas: 0.4, puhu: 0.45 };

const sinirla = (v, a, b) => (v < a ? a : v > b ? b : v);
const rast = (a, b) => a + Math.random() * (b - a);

export class Dunya {
  constructor(W, H, harfler) {
    this.W = W;
    this.H = H;
    this.harfler = harfler; // Sıfırlamada geri gelen katı hücreler.
    this.izgara = new Uint8Array(W * H);
    this.gorunum = null; // Ekranda görünen satırlar: {ust, alt}
    this.maske = new Uint8Array(W * H); // Cismin sırası + 1
    this.hareketAz = false;
    this.g = this.YER = YER; // Harfler yerçekimini geçici olarak değiştirebilir.
    this.sifirla();
  }

  sifirla() {
    this.izgara.set(this.harfler);
    this.cisimler = [];
    this.parcaciklar = []; // {x, y, vx, vy, t}
    this.alevler = [];
    this.simsekler = [];
    this.olaylar = []; // [ad, veri]
    this.isiklar = []; // Yalnızca görsel: {x, y, vx, vy, omur, renk}
    this.sarsinti = 0;
    this.imlec = null;
    this.tutulan = null;
    this.sapan = null;
    this.dalgalar = []; // Şok dalgaları: {x, y, r, son}
    this.imlecHizi = 0;
    this.kediSon = 150; // Bu andan önce kediler takılmaz, kavga etmez.
    this.saldiriSon = 420;
    this.kavgaSon = 700;
    this.kalpler = []; // {x, y, vx, vy, boy, faz, omur}
    this.duman = []; // {x, y, vx, vy, r, omur, son}
    this.uykuSonu = 0; // Bu ana kadar uyuyan kediler uyur.
    this.oturSon = 900;
    iklimKur(this);
    this.donma = 0; // Sert vuruşta birkaç karelik duraksama.
    this.zaman = 0;
    this.oynadi = true;
    this.maske.fill(0);
  }

  // Sayfa uzayıp kısalınca zemin yer değiştirir.
  boyutla(H) {
    const al = (eski) => { const y = new Uint8Array(this.W * H); y.set(eski.subarray(0, y.length)); return y; };
    for (const k of ["izgara", "harfler", "maske"]) this[k] = al(this[k]);
    this.H = H;
    for (const c of this.cisimler) if (c.y > H - 8) this.tasi(c, 0, H - 40 - c.y);
  }

  // ---- Hücre yardımcıları ----
  hucre(x, y) {
    if (x < 0 || x >= this.W || y >= this.H) return HARF;
    return y < 0 ? BOS : this.izgara[y * this.W + x];
  }
  kati(x, y) {
    const t = this.hucre(Math.floor(x), Math.floor(y));
    return t !== BOS && t !== SU && !bitkiMi(t);
  }

  // ---- Ekleme ----
  tane(x, y, t, vx = 0, vy = 0) {
    if (this.parcaciklar.length < PARCACIK_SINIRI) this.parcaciklar.push({ x, y, vx, vy, t });
  }
  olay(ad, veri) { this.olaylar.push([ad, veri]); }
  duyur(ad, x, y, o) { // Çevredekiler olayı görür ve tepki verir.
    if (this.hareketAz) return;
    if (this.uykuSonu) uyandir(this, true);
    for (const c of this.cisimler.slice()) {
      if (c.askida || c.buz || c === this.tutulan) continue;
      if (c.tur === "kedi") kediTepki(this, c, ad, x, y, o);
      else if (c.tur === "adam") adamTepki(this, c, ad, x, y, o);
      else if (c.tur === "canavar" && ad === "patla" && Math.abs(c.x - x) < 110) { c.yuru = Math.sign(c.x - x) || 1; c.karar = 120; if (c.yerde) c.vy = -2; }
    }
  }
  dok(x, y, tur, renk = 0, adet = 6) {
    for (let i = 0; i < adet; i++) {
      const px = x + rast(-3, 3), py = y + rast(-3, 3);
      if (this.hucre(Math.floor(px), Math.floor(py)) !== BOS) continue;
      if (tur === "ates") {
        if (i % 3 === 0) this.alev(px, py, rast(-0.3, 0.3), rast(0.2, 1));
        continue;
      }
      if (tur === "tohum" && i % 3) continue;
      const t = tur === "su" ? SU : tur === "tohum" ? TOHUM : KUM + renk * KUM_TONU + (Math.random() < 0.3 ? 1 : 0);
      this.tane(px, py, t, rast(-0.35, 0.35), rast(0.2, 0.9));
    }
  }
  alev(x, y, vx = 0, vy = 0, omur = rast(35, 80)) {
    if (this.alevler.length < 900) this.alevler.push({ x, y, vx, vy, omur });
  }
  ekle(tur, x, y, vx = 0, vy = 0, ek = {}) {
    const ayni = this.cisimler.filter((c) => c.tur === tur);
    if (ayni.length >= SINIR[tur]) this.sil(ayni.find((c) => c !== this.tutulan) || ayni[0]);
    const c = tur === "slime" ? this.slimeYap(x, y, ek.r) : tur === "canavar" ? {
      tur, x, y, vx, vy, aci: 0, w: 0, r: 7, m: ek.cins === "tas" ? 3 : 0.9, cins: ek.cins, bakis: vx < 0 ? -1 : 1,
      yuru: 0, karar: 50, yetenek: 110, yerde: 0, kirp: 100, hayalet: ek.cins === "puhu", hamle: 0,
    } : tur === "kedi" ? kediYap(x, y, vx, vy, ek.renk) : tur === "adam" ? {
      tur, x, y, vx, vy, aci: 0, w: 0, r: 7.5, kap: 30, m: 2, yon: 1, yuru: 0, karar: 60, adimlar: 0,
      kadin: !!ek.kadin, yerde: 0, vurus: 0, sapka: 0, sapkaHiz: 0, kirp: 120,
      kayip: 0, morluk: 0, iyiles: 0, bayilma: 0, sarsil: 0, soz: null,
    } : {
      tur, x, y, vx, vy, aci: rast(-0.4, 0.4), w: 0, r: { top: 9, sapka: 5, terlik: 4, kartopu: 4.5, kardan: 9, koltuk: 7 }[tur] || 7.5,
      m: { top: 1, sapka: 0.2, terlik: 0.4, kartopu: 0.35, kardan: 1.8, koltuk: 20 }[tur] || 1.6, fitil: 150, icinde: null, yakala: 0, atildi: 0, firlat: 0, acik: 0,
    };
    if (ek.renk !== undefined) c.renk = ek.renk;
    if (tur === "slime") for (const p of c.n) { p.vx = vx; p.vy = vy; }
    // Harfin içinde doğmasın: yukarı doğru boş yer ara.
    if (c.n) c.yuz = { x: c.x, y: c.y };
    for (let i = 0; i < this.H && this.daireDolu(c.x, c.y, c.r * 0.9); i++) this.tasi(c, 0, -1);
    this.cisimler.push(c);
    return c;
  }
  tukur(s) { tukur(this, s); }
  sil(c) {
    if (c.yut) tukur(this, c);
    if (c.av) this.cikar(c, c.av.c);
    this.parilti(c.x, c.y, 14, "#ffffff");
    this.cisimler = this.cisimler.filter((d) => d !== c);
    if (this.tutulan === c) this.tutulan = null;
  }
  tasi(c, dx, dy) {
    c.x += dx; c.y += dy;
    if (c.n) for (const p of c.n) { p.x += dx; p.y += dy; p.ox += dx; p.oy += dy; }
  }
  daireDolu(x, y, r) {
    for (let j = Math.floor(y - r); j <= y + r; j++)
      for (let i = Math.floor(x - r); i <= x + r; i++)
        if ((i + 0.5 - x) ** 2 + (j + 0.5 - y) ** 2 < r * r && this.kati(i, j)) return true;
    return false;
  }
  parilti(x, y, adet, renk, hiz = 2) {
    for (let i = 0; i < adet; i++) {
      const a = Math.random() * Math.PI * 2, h = rast(0.3, 1) * hiz;
      this.isiklar.push({ x, y, vx: Math.cos(a) * h, vy: Math.sin(a) * h, omur: rast(14, 34), renk });
    }
  }

  // ---- Tutma ve fırlatma ----
  kartopuAl(x, y) { // Basılan yerdeki kar avuca gelir.
    let n = 0;
    for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) {
      const a = Math.floor(x) + i, b = Math.floor(y) + j;
      if (n < 60 && a >= 0 && a < this.W && b >= 0 && b < this.H && this.hucre(a, b) === KAR) { this.izgara[b * this.W + a] = BOS; n++; }
    }
    this.olay("tak");
    return this.ekle("kartopu", x, y);
  }
  bul(x, y) {
    let en = null, enYakin = Infinity;
    for (const c of this.cisimler) {
      if (c.yutan) continue;
      const d = c.n ? Math.min(...c.n.map((p) => Math.hypot(p.x - x, p.y - y))) - 4 : Math.min(...this.daireler(c).map((k) => Math.hypot(k.x - x, k.y - y) - k.r));
      if (d < 3 && d < enYakin) { en = c; enYakin = d; }
    }
    return en;
  }
  // Adam üst üste üç daireden oluşur; diğerleri tek daire.
  daireler(c) {
    if (c.tur === "kedi") return [c, { x: c.x + c.bakis * 5, y: c.y - 7, r: 5.5 }]; // Gövde ve baş
    const sx = Math.sin(c.aci), sy = -Math.cos(c.aci), e = 1 - 0.6 * (c.erime || 0); // Eriyen kısalır.
    if (c.tur === "koltuk") return [c, ...[-20, -10, 10, 20].map((i) => ({ x: c.x + i, y: c.y, r: 7 }))];
    if (c.tur === "kardan") return [c, { x: c.x + sx * c.r * 1.35, y: c.y + sy * c.r * 1.35, r: c.r * 0.68 }];
    if (c.tur !== "adam") return [c];
    return [c, { x: c.x + sx * 8 * e, y: c.y + sy * 8 * e, r: 7.5 }, { x: c.x + sx * 15 * e, y: c.y + sy * 15 * e, r: 9 }];
  }
  tut(c, x, y) {
    this.tutulan = c;
    c.tutX = c.x - x;
    c.tutY = c.y - y;
    this.imlec = this.sonImlec = { x, y };
    if (c.n) c.tutulanNokta = c.n.reduce((a, b) => (Math.hypot(a.x - x, a.y - y) < Math.hypot(b.x - x, b.y - y) ? a : b));
  }
  birak(vx = 0, vy = 0) { // vx, vy: imlecin son hızı. Kısa ve sert savurmada cisim geride kalmasın.
    const c = this.tutulan;
    this.tutulan = null;
    if (!c) return;
    const h = Math.hypot(vx, vy), o = Math.min(1, HIZ_SINIRI / (h || 1));
    if (h > Math.hypot(c.vx, c.vy)) this.it(c, vx * o - c.vx, vy * o - c.vy);
    const hiz = Math.hypot(c.vx, c.vy);
    c.atildi = 180; // Bu süre içinde slime'a çarpan top onu yakalar.
    if (c.tur === "top" && hiz > 2.4) c.firlat = 180; // Hızlı atılan top çarpınca açılır.
    if (hiz > 2.4) this.olay("firlat");
    if (c.n) c.tutulanNokta = null;
  }
  dokun(c) {
    if (c.buz) return buzKir(this, c);
    if (c.tur === "slime") {
      if (c.yut) return tukur(this, c);
      if (c.sert >= 1) return this.kabukKir(c);
      if (c.n.length > 62) return this.bol(c);
      return this.zipla(c, 1.2);
    }
    if (c.tur === "adam") return c.kadin ? kadinDokun(this, c) : this.yumruk(c);
    if (c.tur === "kedi") { // Sevilen kedi mırlar.
      if (c.durum === "tisla") return;
      c.alisti.set("el", this.zaman + 900);
      c.durum = "otur"; c.sure = 120;
      this.soyle(c, "MIRR", 80);
      this.parilti(c.x, c.y - 12, 12, "#ff9ec4", 1.4);
      return this.olay("sev");
    }
    if (c.tur === "canavar") {
      if (c.yerde) c.vy = -2;
      return this.marifet(c);
    }
    if (c.icinde && !c.yakala) return this.topAc(c);
    c.vy -= 2.6;
    c.w += rast(-0.25, 0.25);
  }
  // Toptan içindeki, boşsa rastgele bir canavar çıkar.
  topAc(top) {
    const i = top.icinde;
    top.icinde = null;
    top.yakala = top.atildi = top.firlat = 0;
    top.acik = 26;
    top.vx *= 0.3;
    top.vy = -1.8;
    this.parilti(top.x, top.y, 44, "#ffffff", 3.2);
    if (i) { this.cikar(top, i); if (i.tur === "adam") this.soyle(i, "ÇIKTIM!", 100); return this.olay("ac"); }
    const vx = rast(-1.2, 1.2), y = top.y - top.r - 10, cins = (this.gece && Math.random() < 0.4 ? "puhu" : CINSLER[Math.floor(Math.random() * CINSLER.length)]);
    this.ekle("canavar", top.x, y, vx, -2.6, { cins });
    this.olay("ac");
    this.olay("canavar", cins);
    this.duyur("canavar", top.x, y);
  }

  cikar(top, c) { // Yakalanan, topun üstünden dışarı fırlar.
    this.tasi(c, top.x - c.x, top.y - top.r - 10 - c.y);
    for (let i = 0; i < this.H && this.daireDolu(c.x, c.y, c.r * 0.9); i++) this.tasi(c, 0, -1);
    c.vx = c.vy = 0;
    if (c.n) for (const p of c.n) p.vx = p.vy = 0;
    this.it(c, rast(-1.2, 1.2), -2.6);
    c.askida = false;
    c.bagisik = this.zaman + 150;
    c.kavga = c.plan = c.tirnak = c.git = null;
    c.aci = c.w = 0;
    c.hucreler = null;
    c.buz = c.donuk = 0;
    c.yutan = null;
    this.cisimler.push(c);
  }
  enHizli(c) { return c.hizli ? SAPAN_SINIRI : HIZ_SINIRI; }

  // ---- Site sahibi ----
  soyle(c, metin, sure = 70) { c.soz = { metin: c.kadin ? cevir(metin) : metin, omur: sure }; }
  yumruk(c) {
    if (c.bayilma) { c.bayilma = Math.max(c.bayilma, 90); c.vy -= 1; return this.olay("vur"); }
    this.incit(c);
    if (c.sapka < 6) c.sapkaHiz = 2.2;
    c.sarsil = 14;
    const yon = this.imlec && this.imlec.x > c.x ? -1 : 1;
    c.vx += yon * 0.8;
    if (c.yerde) c.vy = -1.7;
    this.parilti(c.x, c.y - 15, 9, "#ffffff", 1.8);
    this.duyur(c.bayilma ? "nakavt" : "yumruk", c.x, c.y, c);
    if (!c.bayilma) this.soyle(c, ["AH!", "OF!", "DUR!", "YAPMA!", "YETER!", "BURNUM!", "BIRAK!", "ANNE!"][c.morluk - 1]);
  }
  incit(c) {
    if (c.bayilma) return;
    if (c.kadin) return kadinSarsil(this, c);
    c.morluk++;
    c.iyiles = 0;
    this.olay("vur");
    if (c.morluk % 3 === 0) sapkaUc(this, c, rast(-1.5, 1.5), -3.2);
    if (c.morluk < 9) return;
    c.morluk = 8;
    c.bayilma = 260;
    c.yikil = c.vx < 0 ? -1 : 1;
    c.soz = null;
    this.olay("nakavt");
  }
  intikam(c) { // Ayılınca imlece bomba atar.
    c.morluk = 4;
    c.vy = -2.4;
    this.soyle(c, "AL SANA!", 100);
    const h = this.imlec || { x: rast(0.2, 0.8) * this.W, y: this.H * 0.4 }, T = 55, y = c.y - 36;
    this.ekle("bomba", c.x, y, (h.x - c.x) / T, sinirla((h.y - y - (YER * T * T) / 2) / T, -HIZ_SINIRI, 0));
  }

  // ---- Slime halleri ----
  // Su akışkanlaştırır, kum katılaştırır, biri diğerini geri alır. Yutulan tane için true döner.
  em(s, t) {
    if (s.sert >= 1 && t !== SU) return false;
    if (t === SU) {
      if (s.sert > 0) s.sert = Math.max(0, s.sert - 0.03);
      else if (s.su < 1) { s.su = Math.min(1, s.su + 0.014); if (s.su > 0.7) this.olay("sivi"); }
      else return false;
      return true;
    }
    if (!kumMu(t)) return false;
    if (s.su > 0) s.su = Math.max(0, s.su - 0.03);
    else {
      s.sert = Math.min(1, s.sert + 0.01);
      if (s.sert >= 1) { this.olay("tas"); this.parilti(s.x, s.y, 12, "#c9b38a", 1.5); }
    }
    return true;
  }
  kabukKir(s) {
    s.sert = 0;
    s.kalip = null;
    s.yay.fill(0);
    for (const p of s.n) for (let i = 0; i < 2; i++) {
      const x = p.x + rast(-2, 2), y = p.y + rast(-2, 2);
      this.tane(x, y, s.buzlu ? KAR : Math.random() < 0.6 ? KUM + 4 : KUM + 2, (p.x - s.x) * 0.16 + rast(-0.5, 0.5), (p.y - s.y) * 0.14 - 1);
    }
    s.emme = 120; // Kırılan kabuğu hemen geri yutmasın.
    this.olay(s.buzlu ? "buzkir" : "kabuk");
    if (s.buzlu) { s.buzlu = false; s.donuk = -0.8; }
    this.zipla(s, 1.2);
  }
  bol(s) { // Ortadan ikiye ayrılır.
    const l = [...s.n].sort((a, b) => a.x - b.x), k = l.length >> 1;
    s.n = l.slice(0, k);
    s.yay = new Float32Array(k * k);
    this.olc(s);
    s.yas = 0;
    const y = this.slimeKur(l.slice(k), { renk: s.renk, su: 0 });
    s.su = 0;
    this.cisimler.push(y);
    this.it(s, -2, -2.4);
    this.it(y, 2, -2.4);
    this.olay("bol");
  }

  dagit(s, b) { // Patlayan slime parçalara ayrılır; aynı soydan parçalar sonra yine birleşir.
    const adet = Math.min(4, Math.floor(s.n.length / 7), 15 - this.cisimler.filter((c) => c.n).length);
    if (adet < 2) return;
    const l = [...s.n].sort((p, q) => p.x - q.x), boy = Math.ceil(l.length / adet), parcalar = [s];
    s.n = l.slice(0, boy);
    s.yay = new Float32Array(s.n.length ** 2);
    this.olc(s);
    s.yas = 0;
    for (let i = 1; i < adet; i++) {
      const y = this.slimeKur(l.slice(i * boy, (i + 1) * boy), { renk: s.renk, soy: s.soy, su: s.su });
      parcalar.push(y);
      this.cisimler.push(y);
    }
    parcalar.forEach((p, i) => this.it(p, (i - (adet - 1) / 2) * 2.2 + Math.sign(p.x - b.x) * 0.8, rast(-5, -3)));
    this.olay("kop");
  }

  // ---- Canavarlar ----
  marifet(c) {
    c.yetenek = rast(200, 420);
    c.hamle = 24;
    const { x, y, bakis: b } = c;
    if (c.cins === "kor") for (let i = 0; i < 16; i++) this.alev(x + b * 8, y - 1, b * rast(1, 2.8), rast(-0.8, 0.3));
    if (c.cins === "damla") for (let i = 0; i < 40; i++) this.tane(x + b * 7, y - 4 + rast(-1, 1), SU, b * rast(1.2, 3.2), rast(-3.4, -1.6));
    if (c.cins === "filiz") for (const d of [-6, 0, 6]) this.fidanDik(Math.floor(x + d), Math.floor(y), 12 + Math.floor(rast(0, 12)));
    if (c.cins === "tas") { c.vy = -4; c.ezici = true; }
    if (c.cins === "puhu") {
      c.vy -= 1.5;
      for (const a of this.cisimler) if (a.tur === "adam" && !a.bayilma && Math.abs(a.x - x) < 70) {
        this.soyle(a, "AAAA!");
        a.yuru = a.yon = Math.sign(a.x - x) || 1;
        a.karar = 150;
        a.sapkaHiz = 2;
      }
    }
    if (c.cins === "volt") {
      const h = this.cisimler.filter((d) => d !== c && !d.hayalet && Math.hypot(d.x - x, d.y - y) < 75)
        .sort((p, q) => Math.hypot(p.x - x, p.y - y) - Math.hypot(q.x - x, q.y - y)).slice(0, 2);
      if (!h.length) h.push({ x: x + rast(-30, 30), y: y - 40, yok: true });
      for (const d of h) {
        this.simsekler.push({ x1: x, y1: y - 8, x2: d.x, y2: d.y, omur: 16 });
        this.parilti(d.x, d.y, 10, "#ffffff", 2);
        if (d.yok) continue;
        this.it(d, rast(-1, 1), -3 / Math.sqrt(d.m));
        if (d.tur === "bomba") d.fitil = Math.min(d.fitil, 20);
        if (d.tur === "adam" && !d.bayilma) { this.soyle(d, "BZZT!"); d.sapkaHiz = 2.6; d.sarsil = 30; }
      }
    }
    this.olay("marifet", c.cins);
  }
  canavarAdim(c) {
    if (c.hamle) c.hamle--;
    if (c.yerde) c.yerde--;
    c.kirp = c.kirp <= -6 ? rast(80, 260) : c.kirp - 1;
    const tutuluyor = c === this.tutulan, serbest = !this.hareketAz && !tutuluyor;
    if (serbest && --c.yetenek <= 0) this.marifet(c);
    if (tutuluyor) this.cek(c);
    else if (c.hayalet) { // Süzülür, harflerden geçer.
      const h = this.imlec || { x: this.W / 2 + Math.sin(this.zaman * 0.006) * this.W * 0.4, y: this.H * 0.35 };
      if (serbest) {
        c.vx += sinirla((h.x - c.x) * 0.0006, -0.02, 0.02);
        c.vy += sinirla((h.y - 14 - c.y) * 0.0008, -0.02, 0.02) + Math.sin(this.zaman * 0.06) * 0.012;
      }
      c.vx *= 0.975; c.vy *= 0.965;
    } else {
      c.vy += this.g;
      if (c.yerde) {
        if (serbest && --c.karar <= 0) { c.yuru = Math.floor(rast(0, 3)) - 1; c.karar = rast(50, 160); }
        c.vx += (c.yuru * (c.cins === "tas" ? 0.25 : 0.5) - c.vx) * 0.2;
        if (c.yuru && c.cins !== "tas") c.vy = -0.9; // Küçük adımlarla sekerek gider.
      }
      const su = this.suOrani(c.x, c.y, c.r);
      if (su) { c.vy -= su * this.g * (c.cins === "tas" ? 0.5 : 2); c.vx *= 0.97; c.vy *= 0.95; if (su > 0.4 && c.cins !== "tas") c.yerde = 3; }
    }
    if (Math.abs(c.vx) > 0.15) c.bakis = Math.sign(c.vx);
    const L = this.enHizli(c);
    c.vx = sinirla(c.vx * 0.998, -L, L);
    c.vy = sinirla(c.vy, -L, L);
    c.aci += (sinirla(c.vx * 0.1, -0.5, 0.5) - c.aci) * 0.15;
    if (c.hayalet) {
      c.x = sinirla(c.x + c.vx, c.r, this.W - c.r);
      c.y = sinirla(c.y + c.vy, c.r, this.H - c.r);
      return;
    }
    const alt = Math.max(1, Math.ceil(Math.hypot(c.vx, c.vy) / 2.5));
    for (let k = 0; k < alt; k++) {
      c.x += c.vx / alt;
      c.y += c.vy / alt;
      for (let i = 0; i < 4; i++) {
        const t = this.temas(c.x, c.y, c.r);
        if (!t) break;
        c.x += t.nx * t.derin;
        c.y += t.ny * t.derin;
        const vn = c.vx * t.nx + c.vy * t.ny;
        if (t.ny < -0.5) {
          c.yerde = 5;
          if (c.ezici && vn < -1.5) this.ez(c);
        } else if (Math.abs(t.nx) > 0.8 && t.nx * c.yuru < 0) c.yuru *= -1;
        if (vn >= 0) continue;
        if (vn < -2 && t.t !== HARF) this.krater(c.x - t.nx * c.r, c.y - t.ny * c.r, 5, -vn, t.nx, t.ny);
        const e = vn < -1.2 && c.cins !== "tas" ? 1.45 : 1;
        c.vx -= t.nx * vn * e;
        c.vy -= t.ny * vn * e;
      }
    }
  }
  ez(c) { // Taşkafa yere inince çevresini zıplatır.
    c.ezici = false;
    this.sarsinti = this.hareketAz ? 0 : 3;
    this.krater(c.x, c.y + c.r, 12, 4, 0, -1);
    for (const d of this.cisimler) if (d !== c && !d.hayalet && Math.hypot(d.x - c.x, d.y - c.y) < 60) this.it(d, Math.sign(d.x - c.x) * 0.8, -2.6);
    this.olay("ez");
  }

  // ---- Bitki ve ateş ----
  fidanDik(x, y, boy) {
    if (x < 0 || x >= this.W) return;
    while (y < this.H - 1 && !this.kati(x, y + 1)) y++;
    for (let i = 0; i < 20 && y > 0 && this.hucre(x, y) !== BOS; i++) y--;
    if (this.hucre(x, y) !== BOS || y < 0) return;
    this.izgara[y * this.W + x] = BITKI;
    for (let i = 0; i < boy; i++) this.buyut(x, y);
    this.oynadi = true;
  }
  buyut(x, y) { // Uca kadar tırmanıp bir hücre uzatır; yeterince uzayınca çiçek açar.
    let boy = 0;
    for (; boy < 40; boy++) {
      const d = [0, -1, 1].find((k) => x + k >= 0 && x + k < this.W && bitkiMi(this.hucre(x + k, y - 1)));
      if (d === undefined) break;
      x += d; y--;
    }
    if (this.hucre(x, y) !== BITKI) return false;
    if (boy > 7 && Math.random() < 0.05 + boy * 0.012) {
      const renk = CICEK + Math.floor(Math.random() * 3);
      for (const [i, j, t] of [[0, -2, CICEK + 3], [0, -1, renk], [-1, -2, renk], [1, -2, renk], [0, -3, renk]]) {
        const a = x + i, b = y + j;
        if (a >= 0 && a < this.W && b >= 0 && this.hucre(a, b) !== HARF) this.izgara[b * this.W + a] = t;
      }
      this.olay("cicek");
      if (Math.random() < 0.3) this.duyur("cicek", x, y);
      return true;
    }
    const k = Math.random() < 0.3 ? (Math.random() < 0.5 ? -1 : 1) : 0;
    const t = this.hucre(x + k, y - 1);
    if (y < 1 || x + k < 0 || x + k >= this.W || (t !== BOS && t !== SU)) return false;
    this.izgara[(y - 1) * this.W + x + k] = BITKI;
    if (boy > 3 && Math.random() < 0.25) { // Yaprak
      const l = Math.random() < 0.5 ? -1 : 1;
      if (this.hucre(x + l, y) === BOS && x + l >= 0 && x + l < this.W) this.izgara[y * this.W + x + l] = BITKI;
    }
    return true;
  }
  alevAdim() {
    const { W, H, izgara: g } = this, yeni = [];
    for (const a of this.alevler) {
      if (a.ucar > 0) { a.ucar--; a.vy += this.g; } // Sapandan atılan alev düşene dek savrulur.
      else { a.vy = a.vy * 0.96 + 0.05; a.vx = a.vx * 0.96 + rast(-0.12, 0.12) + this.ruzgar * 0.1; }
      const x = Math.floor(a.x + a.vx), y = Math.floor(a.y + a.vy);
      if (x < 0 || x >= W) a.vx *= -0.5;
      else if (this.kati(x, y)) { a.ucar = 0; a.vy = rast(-0.5, 0); a.vx += rast(-0.5, 0.5); }
      else { a.x += a.vx; a.y += a.vy; }
      a.omur--;
      const cx = Math.floor(a.x), cy = Math.floor(a.y);
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const nx = cx + i, ny = cy + j;
        if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
        const n = ny * W + nx, t = g[n];
        if ((t === KAR || t === BUZ) && a.omur > 0) { // Ateş karı eritir.
          g[n] = t === BUZ || Math.random() < 0.3 ? SU : BOS; a.omur -= 3; this.oynadi = true;
        } else if (t === SU && a.omur > 0) {
          g[n] = BOS; a.omur = 0;
          for (let k = 0; k < 2; k++) this.isiklar.push({ x: nx, y: ny, vx: rast(-0.3, 0.3), vy: rast(-1.4, -0.6), omur: rast(25, 50), renk: "#ffffff" });
          this.olay("buhar"); this.oynadi = true;
        } else if ((bitkiMi(t) || t === TOHUM) && Math.random() < 0.12) {
          g[n] = BOS; this.oynadi = true;
          if (this.alevler.length + yeni.length < 900) yeni.push({ x: nx + 0.5, y: ny + 0.5, vx: 0, vy: -0.4, omur: rast(20, 45) });
          this.olay("yangin");
        }
      }
      const k = cy >= 0 && cy < H && cx >= 0 && cx < W ? this.maske[cy * W + cx] : 0, c = k && this.cisimler[k - 1];
      if (!c) continue;
      if (c.tur === "bomba") c.fitil = Math.min(c.fitil, 14);
      if (c.buz) { buzKir(this, c); continue; }
      if (c.tur === "kedi" && c.yerde && c !== this.tutulan) urk(this, c, Math.sign(c.x - a.x) * 2.4, -3.8);
      if (c.n && c.su > 0) { c.su = Math.max(0, c.su - 0.04); a.omur -= 10; }
      if (c.n && !c.su && c.sert < 1 && c.yerde) this.zipla(c, 0.9);
      if (c.tur === "adam" && !c.bayilma && !c.soz) { this.soyle(c, "SICAK!"); c.sapkaHiz = 1.8; if (c.yerde) c.vy = -2.8; }
    }
    this.alevler = this.alevler.filter((a) => a.omur > 0).concat(yeni);
  }

  // ---- Zaman adımı ----
  adim() {
    this.zaman++;
    this.oynadi = false;
    if (this.sarsinti) this.sarsinti = this.sarsinti < 0.3 ? 0 : this.sarsinti * 0.86;
    const once = this.cisimler.slice();
    if (!this.hareketAz) for (const c of once) if (!c.n && !c.askida && Math.hypot(c.vx, c.vy) > 4.2) // Hızlı cisim iz bırakır.
      this.isiklar.push({ x: c.x + rast(-0.6, 0.6) * c.r, y: c.y + rast(-0.6, 0.6) * c.r, vx: 0, vy: 0, omur: 12, renk: "#ffffff" });
    for (const c of once) if (c.hizli) c.hizli--;
    for (const c of once) if (c.askida) continue; else if (c.buz) buzAdim(this, c); else if (c.n) this.slimeAdim(c); else if (c.tur === "kedi") kediAdim(this, c); else if (c.tur === "adam") this.adamAdim(c); else if (c.tur === "canavar") this.canavarAdim(c); else if (c.tur === "koltuk") koltukAdim(this, c); else this.daireAdim(c);
    iklimAdim(this);
    uykuAdim(this);
    dumanAdim(this);
    kalpAdim(this);
    for (const c of this.cisimler) if (c.tur === "terlik") terlikAdim(this, c);
    this.carpismalar();
    this.sapan?.adim();
    for (const c of this.cisimler) if (c.yut) yutAdim(this, c);
    for (const c of this.cisimler) if (c.tur === "kedi") kuyrukAdim(this, c); else if (c.tur === "adam") uzuvAdim(this, c);
    for (const w of this.dalgalar) w.r += 4.5;
    this.dalgalar = this.dalgalar.filter((w) => w.r < w.son);
    const im = this.imlec, es = this.eskiImlec; // İmlecin hızı: kediler hızlı geçene atılır.
    this.imlecHizi = im && es ? this.imlecHizi * 0.8 + Math.hypot(im.x - es.x, im.y - es.y) * 0.2 : 0;
    this.eskiImlec = im;
    if (this.g < 0) this.tavan();
    for (const c of this.cisimler) if (c.y < -60 && c.vy < 0 && !c.n) c.vy *= 0.8; // Göğün de bir tavanı var.
    for (const c of this.cisimler) if (c.n) { this.merkezle(c); c.hucreler = null; }
    this.maskele();
    this.parcacikAdim();
    this.alevAdim();
    this.izgaraAdim();
    this.izgaraAdim();
    for (const i of this.isiklar) { i.x += i.vx; i.y += i.vy; i.vx *= 0.93; i.vy = i.vy * 0.93 + 0.03; i.omur--; }
    this.isiklar = this.isiklar.filter((i) => i.omur > 0);
    for (const i of this.simsekler) i.omur--;
    this.simsekler = this.simsekler.filter((i) => i.omur > 0);
  }
  tavan() { // Ağırlıksızken kimse ekrandan çıkmasın.
    for (const c of this.cisimler) {
      if (c.n) { for (const p of c.n) if (p.y < 1) { p.y = 1; p.vy = Math.abs(p.vy) * 0.3; } this.merkezle(c); continue; }
      const u = c.tur === "adam" ? 32 : c.r;
      if (c.y < u) { c.y = u; c.vy = Math.abs(c.vy) * 0.4; }
    }
  }
  get duruyor() {
    return !this.oynadi && !this.parcaciklar.length && !this.isiklar.length && !this.alevler.length && !this.simsekler.length && !this.sarsinti && !this.tutulan && !this.sapan?.aktif && !this.dalgalar.length && !this.duman.length && !this.kalpler.length &&
      this.cisimler.every((c) => (c.askida || c.tur === "top" || c.tur === "sapka" || c.tur === "terlik" || c.tur === "koltuk" || c.tur === "kartopu" || c.tur === "kardan" || ((c.tur === "adam" || c.tur === "kedi") && this.hareketAz && !c.soz && !c.bayilma) || (c.tur === "adam" && this.hareketAz && !c.bayilma && !c.soz)) && !c.yakala && !c.acik && Math.abs(c.vx) + Math.abs(c.vy) < 0.25 && Math.abs(c.w) < 0.02);
  }

  // Dairenin en derin ızgara teması. Kum yalnızca alttan taşır, yandan ve üstten itilir.
  temas(x, y, r, yalnizHarf) {
    let en = null, derin = 1e-4;
    for (let j = Math.floor(y - r); j <= Math.floor(y + r); j++)
      for (let i = Math.floor(x - r); i <= Math.floor(x + r); i++) {
        const t = this.hucre(i, j);
        if (t === BOS || t === SU || bitkiMi(t) || (yalnizHarf && t !== HARF)) continue;
        const px = sinirla(x, i, i + 1), py = sinirla(y, j, j + 1);
        let nx = x - px, ny = y - py, d = Math.hypot(nx, ny);
        if (t !== HARF && ny > -0.55 * d) continue;
        if (d < 1e-6) { // Merkez hücrenin içinde: en yakın boş yöne it.
          const yon = [[0, -1], [-1, 0], [1, 0], [0, 1]].find(([a, b]) => !this.kati(i + a * r, j + b * r)) || [0, -1];
          return { nx: yon[0], ny: yon[1], derin: 1, t };
        }
        if (r - d > derin) { derin = r - d; en = { nx: nx / d, ny: ny / d, derin, t }; }
      }
    return en;
  }

  suOrani(x, y, r) {
    let su = 0, tum = 0;
    for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) {
      const i = (a - 2) * r * 0.4, j = (b - 2) * r * 0.4;
      if (i * i + j * j > r * r) continue;
      tum++;
      if (this.hucre(Math.floor(x + i), Math.floor(y + j)) === SU && y + j >= 0) su++;
    }
    return su / tum;
  }

  // Sert çarpma, temas noktasındaki kum ve suyu havaya saçar.
  krater(x, y, r, hiz, nx, ny) {
    const guc = Math.min(hiz, 6);
    for (let j = Math.floor(y - r); j <= y + r; j++)
      for (let i = Math.floor(x - r); i <= x + r; i++) {
        const t = this.hucre(i, j);
        if (t < ENKAZ || bitkiMi(t) || i < 0 || i >= this.W || j < 0 || j >= this.H) continue;
        const dx = i + 0.5 - x, dy = j + 0.5 - y;
        if (dx * dx + dy * dy > r * r || Math.random() > 0.55) continue;
        this.izgara[j * this.W + i] = BOS;
        this.tane(i + 0.5, j + 0.5, t, nx * guc * rast(0.1, 0.5) + dx * 0.09 * guc * rast(0.2, 1), ny * guc * rast(0.25, 0.8));
      }
    this.oynadi = true;
  }

  del(x, y, r, vx, vy) { // Çok hızlı cisim harfi deler.
    const { W, H } = this;
    let adet = 0;
    for (let j = Math.max(0, Math.floor(y - r)); j <= Math.min(H - 1, y + r); j++) for (let i = Math.max(0, Math.floor(x - r)); i <= Math.min(W - 1, x + r); i++) {
      const n = j * W + i, d = Math.hypot(i + 0.5 - x, j + 0.5 - y);
      if (this.izgara[n] !== HARF || d > r + rast(-1, 1)) continue;
      this.izgara[n] = BOS;
      this.tane(i + 0.5, j + 0.5, ENKAZ, vx * rast(0.15, 0.7) + rast(-0.8, 0.8), vy * rast(0.15, 0.7) - rast(0, 1.4));
      adet++;
    }
    if (adet < 4) return false;
    this.donma = this.hareketAz ? 0 : 5;
    this.sarsinti = this.hareketAz ? 0 : 3;
    this.olay("kir");
    this.dalgalar.push({ x, y, r: 2, son: 34 });
    this.duyur("kir", x, y);
    return true;
  }

  daireAdim(c) {
    if (c.atildi) c.atildi--;
    if (c.firlat) c.firlat--;
    if (c.acik) c.acik--;
    if (c.tur === "bomba" && c !== this.tutulan && --c.fitil <= 0) return this.patlat(c);
    if (c === this.tutulan) {
      this.cek(c);
      c.w *= 0.95;
    } else c.vy += this.g;
    const su = this.suOrani(c.x, c.y, c.r);
    if (su > 0) {
      c.vy -= su * this.g * (c.tur === "bomba" ? 0.7 : 2.1);
      const surtme = 1 - su * 0.055;
      c.vx *= surtme; c.vy *= surtme; c.w *= surtme;
      if (!c.islak && Math.hypot(c.vx, c.vy) > 2) {
        this.krater(c.x, c.y + c.r * 0.5, c.r + 1, Math.hypot(c.vx, c.vy), 0, -1);
        this.olay("sicra");
      }
    }
    c.islak = su > 0;
    if (c.tur === "sapka") { c.vx *= 0.985; if (c.vy > 0.8) { c.vy *= 0.9; c.vx += Math.sin(this.zaman * 0.09) * 0.09; c.w += Math.sin(this.zaman * 0.09) * 0.006; } } // Süzülerek iner.
    else if (!c.hizli && c !== this.tutulan && !c.yakala) { // Falso: dönen top havada kıvrılır.
      const vx = c.vx;
      c.vx -= c.w * c.vy * 0.012; c.vy += c.w * vx * 0.012;
    }
    const L = this.enHizli(c);
    c.vx = sinirla(c.vx * 0.999, -L, L);
    c.vy = sinirla(c.vy, -L, L);
    c.w = sinirla(c.w * 0.997, -0.9, 0.9);

    if (c.yakala) this.yakalamaAdim(c);

    const alt = Math.max(1, Math.ceil(Math.hypot(c.vx, c.vy) / 2.5));
    for (let k = 0; k < alt; k++) {
      c.x += c.vx / alt;
      c.y += c.vy / alt;
      for (let i = 0; i < 4; i++) {
        const t = this.temas(c.x, c.y, c.r);
        if (!t) break;
        c.x += t.nx * t.derin;
        c.y += t.ny * t.derin;
        const vn = c.vx * t.nx + c.vy * t.ny;
        if (vn >= 0) continue;
        const kum = t.t !== HARF && t.t !== BUZ && t.t !== CAM;
        if ((c.tur === "kartopu" && vn < -4) || (c.tur === "kardan" && vn < -5.5)) { c.kir = true; if (!kum) this.sarsinti = this.hareketAz ? 0 : 1.5; }
        if (vn < -1.5) this.olay("sek", -vn);
        if (vn < -4 && !kum) this.parilti(c.x - t.nx * c.r, c.y - t.ny * c.r, Math.round(-vn * 1.5), "#ffffff", -vn * 0.35); // Kıvılcım
        if (vn < -1.2) { c.ez = Math.min(0.42, -vn * 0.06); c.ezHiz = 0; c.ezX = t.nx; c.ezY = t.ny; } // Çarpınca yassılır.
        if (c.darbe && vn < -1.5) c.fitil = 1;
        if (vn < -6.5 && !kum && this.del(c.x - t.nx * c.r, c.y - t.ny * c.r, Math.min(9, -vn * 0.75), c.vx, c.vy)) { c.vx *= 0.72; c.vy *= 0.72; if (c.firlat) c.acilacak = true; break; }
        if (vn < -2.4 && !kum) this.olay("carp", { x: c.x - t.nx * (c.r + 1), y: c.y - t.ny * (c.r + 1) });
        if (c.firlat && vn < -1.6) c.acilacak = true;
        if (kum && vn < -1.6) this.krater(c.x - t.nx * c.r, c.y - t.ny * c.r, 5, -vn, t.nx, t.ny);
        const sekme = kum ? 0.05 : -vn < 0.5 ? 0 : c.tur === "top" ? 0.68 : c.tur === "kartopu" ? 0.08 : 0.3, tutma = kum ? 0.9 : t.t === BUZ ? 0.04 : 0.45; // Buz kaygandır.
        const jn = -vn * (1 + sekme);
        // Temas noktasındaki kayma hızı; dolu disk için tam yuvarlanma payı 1/3.
        const tx = -t.ny, ty = t.nx;
        const kayma = c.vx * tx + c.vy * ty - c.w * c.r;
        const jt = sinirla(-kayma / 3, -tutma * jn, tutma * jn);
        c.vx += t.nx * jn + tx * jt;
        c.vy += t.ny * jn + ty * jt;
        c.w -= (2 * jt) / c.r;
        if (kum) { c.vx *= 0.96; c.w *= 0.96; } // Kumda yuvarlanma direnci.
      }
    }
    c.aci += c.w;
    if (c.ez || c.ezHiz) { c.ezHiz = (c.ezHiz - c.ez * 0.32) * 0.8; c.ez += c.ezHiz; if (Math.abs(c.ez) + Math.abs(c.ezHiz) < 0.01) c.ez = c.ezHiz = 0; }
    if (c.acilacak) {
      c.acilacak = false;
      if (!c.yakala) this.topAc(c);
    }
  }

  cek(c) { // Tutulan cismi imlece çeker; bırakınca hızı kalır, yani fırlar.
    c.vx += sinirla((this.imlec.x + c.tutX - c.x) * 0.3 - c.vx, -4, 4) * 0.75;
    c.vy += sinirla((this.imlec.y + c.tutY - c.y) * 0.3 - c.vy, -4, 4) * 0.75;
  }

  // Sitenin sahibi: yürür, yakındaki topa vurur, düşünce doğrulur.
  adamAdim(c) {
    const tutuluyor = c === this.tutulan;
    if (c.atildi) c.atildi--;
    if (c.yerde) c.yerde--;
    if (c.vurus) c.vurus--;
    if (c.sarsil) c.sarsil--;
    ortakAdim(this, c);
    if (c.sumuk) sumukAdim(this, c);
    if (c.soz && --c.soz.omur <= 0) c.soz = null;
    if (c.morluk && !c.bayilma && ++c.iyiles > 700) { c.morluk--; c.iyiles = 0; }
    if (c.bayilma && --c.bayilma === 0) this.intikam(c);
    c.kirp = c.kirp <= -6 ? rast(100, 280) : c.kirp - 1;
    c.sapka += c.sapkaHiz;
    c.sapkaHiz -= 0.14;
    if (c.sapka <= 0) { c.sapka = 0; c.sapkaHiz = c.sapkaHiz < -1 ? -c.sapkaHiz * 0.35 : 0; }

    if (c.otur && oturAdim(this, c)) return;
    if (tutuluyor) {
      this.cek(c);
      c.w += (sinirla(-c.vx * 0.16, -0.9, 0.9) - c.aci) * 0.05;
      c.w *= 0.86;
      c.yuru = 0;
    } else {
      c.vy += this.g;
      if (c.bayilma) {
        c.vx *= c.yerde ? 0.9 : 1;
        c.w += (c.yikil * 1.5 - c.aci) * 0.02;
        c.w *= 0.85;
        c.yuru = 0;
      } else if (c.yerde) {
        const erimis = c.erime || 0;
        if (!this.hareketAz && erimis < 0.55) this.adamKarar(c); else c.yuru = 0;
        c.vx += (c.yuru * (c.git?.is === "kov" || c.git?.is === "kurtar" ? 1.5 : 0.65) * (1 - erimis) - c.vx) * (c.buzda ? 0.018 : 0.18);
        if (c.buzda) { c.buzda--; if (Math.abs(c.vx) > 0.35 && Math.random() < 0.02) { c.w += Math.sign(c.vx) * -0.16; c.vy = -1.6; c.sarsil = 22; this.soyle(c, "HOP!", 60); } }
        c.w += -c.aci * 0.05;
        c.w *= 0.78;
        c.adimlar += Math.abs(c.vx) * 0.16;
      } else {
        c.w += -Math.sin(c.aci) * 0.006;
        c.w *= 0.985;
      }
    }
    if (this.gorunum && !tutuluyor && (c.y - 30 > this.gorunum.alt || c.y < this.gorunum.ust)) {
      if (++c.kayip > 420) { // Ekranda değilse gökten geri iner.
        c.kayip = c.vx = c.vy = 0;
        c.x = rast(0.2, 0.8) * this.W;
        c.y = this.gorunum.ust - 8;
        for (let i = 0; i < 200 && this.daireler(c).some((d) => this.daireDolu(d.x, d.y, d.r)); i++) { c.x = rast(0.1, 0.9) * this.W; c.y -= 1; }
        this.soyle(c, "GELDİM!", 100);
      }
    } else c.kayip = 0;
    const su = this.suOrani(c.x, c.y - 4, c.r + 3);
    if (su > 0) {
      c.vy -= su * this.g * 1.7;
      c.vx *= 1 - su * 0.05; c.vy *= 1 - su * 0.06;
      c.w -= Math.sin(c.aci) * 0.02;
      if (su > 0.25 && !c.soz && !c.bayilma && !c.islakti) { c.islakti = 700; this.soyle(c, "ISLANDIM!", 90); }
    }
    if (c.islakti) c.islakti--;
    if (c.bak && c.bak.son < this.zaman) c.bak = null;
    const L = this.enHizli(c);
    c.vx = sinirla(c.vx * 0.998, -L, L);
    c.vy = sinirla(c.vy, -L, L);
    c.w = sinirla(c.w, -0.35, 0.35);

    const alt = Math.max(1, Math.ceil(Math.hypot(c.vx, c.vy) / 2.5));
    for (let k = 0; k < alt; k++) {
      c.x += c.vx / alt;
      c.y += c.vy / alt;
      c.aci += c.w / alt;
      for (let i = 0; i < 4; i++) {
        let degdi = false;
        this.daireler(c).forEach((d, sira) => {
          let t = this.temas(d.x, d.y, d.r);
          if (t && t.t !== HARF && t.t < BUZ) t = this.temas(d.x, d.y, d.r - 2.2) || this.temas(d.x, d.y, d.r, true); // Ayağı kuma biraz batar.
          if (!t) return;
          degdi = true;
          if (t.t === BUZ && !sira) c.buzda = 8;
          c.x += t.nx * t.derin;
          c.y += t.ny * t.derin;
          if (sira) c.w += (t.nx * Math.cos(c.aci) + t.ny * Math.sin(c.aci)) * 0.035; // Gövde teması devirir.
          const vn = c.vx * t.nx + c.vy * t.ny;
          if (t.ny < -0.5) {
            if (vn < -1.8) { c.sapkaHiz = Math.min(2.4, -vn * 0.45); if (vn < -5.5) { this.incit(c); sapkaUc(this, c, c.vx * 0.5, -2.6); } if (t.t !== HARF) this.krater(d.x, d.y + d.r, 6, -vn, t.nx, t.ny); }
            c.yerde = 6;
          } else if (Math.abs(t.nx) > 0.8 && c.yuru && t.nx * c.yuru < 0) c.yuru *= -1; // Duvarda döner.
          if (vn < 0) { const e = vn < -2 ? 1.3 : 1; c.vx -= t.nx * vn * e; c.vy -= t.ny * vn * e; }
        });
        if (!degdi) break;
      }
    }
    c.aci = Math.atan2(Math.sin(c.aci), Math.cos(c.aci));
  }
  adamKarar(c) {
    if (c.cift && ciftAdim(this, c)) return;
    if (adamIsi(this, c)) {
      if (c.yuru && Math.abs(c.vx) < 0.12 && c.engel > 12) { c.vy = -4.2; c.vx = c.yuru * 1.6; c.engel = 0; } // Önü kapalıysa üstünden atlar.
      c.engel = c.yuru && Math.abs(c.vx) < 0.25 ? (c.engel || 0) + 1 : 0;
      return;
    }
    if (karSavasi(this, c)) return;
    if (c.kadin) return kadinKarar(this, c);
    let hedef = null;
    for (const t of this.cisimler) {
      if (t.tur !== "top" || t === this.tutulan || t.yakala || Math.abs(t.y - c.y) > 14) continue;
      if (!hedef || Math.abs(t.x - c.x) < Math.abs(hedef.x - c.x)) hedef = t;
    }
    if (hedef && Math.abs(hedef.x - c.x) < c.r + hedef.r + 2.5 && !c.vurus) {
      c.yon = Math.sign(hedef.x - c.x) || 1;
      hedef.vx = c.yon * rast(2.5, 4.6);
      hedef.vy = -rast(3.2, 5.2);
      hedef.w = c.yon * 0.3;
      c.vurus = 50;
      c.yuru = 0;
      c.karar = 70;
      this.parilti(hedef.x - c.yon * hedef.r, hedef.y, 8, "#ffffff");
      this.olay("sek", 4);
      for (const k of this.cisimler) if (k.tur === "kedi" && !k.askida && !k.kavga && !k.tirnak && !k.plan && Math.random() < 0.7) k.plan = { tur: "kovala", o: hedef, t: 200 }; // Kediler topun peşine düşer.
      return;
    }
    if (--c.karar > 0) return;
    const koltuk = this.oturSon < this.zaman && this.cisimler.find((k) => k.tur === "koltuk" && !k.askida && k !== this.tutulan && Math.abs(k.y - c.y) < 12);
    if (koltuk && Math.random() < (this.cisimler.some((a) => a.otur) ? 0.8 : 0.4)) { c.git = { o: koltuk, t: 500, is: "otur" }; return; } // Yorulunca koltuğuna döner.
    if (sevgiliyeGit(this, c) || kediSev(this, c)) return;
    if (hedef && Math.random() < 0.7) c.yuru = Math.sign(hedef.x - c.x);
    else c.yuru = Math.floor(rast(0, 3)) - 1;
    if (c.yuru) c.yon = c.yuru;
    c.karar = rast(70, 200);
  }

  // Yakalama: ışın avı içeri çeker, top yere düşer, en çok üç kez sallanır. Her sallanışta av kaçabilir.
  yakalamaAdim(c) {
    const a = c.av;
    a.t++;
    if (a.faz === "isin") {
      c.vx *= 0.88; c.vy = c.vy * 0.88 - (c === this.tutulan ? 0 : this.g);
      c.w *= 0.8; c.aci *= 0.85;
      c.acik = 20;
      if (a.t < 52) return;
      c.acik = 0;
      a.faz = "dus"; a.t = 0;
      this.parilti(c.x, c.y, 16, "#e8352e", 2);
      return this.olay("kapan");
    }
    if (a.faz === "dus") {
      if (a.t < 25 || (a.t < 170 && Math.hypot(c.vx, c.vy) > 0.5)) return;
      a.faz = "salla"; a.t = 0; a.bek = 26;
      return;
    }
    c.vx *= 0.9;
    if (--a.bek > 0) return;
    if (a.n && Math.random() > Math.cbrt(a.sans)) { // Kaçtı.
      c.av = null; c.yakala = 0; c.acik = 26; c.vy = -2.4;
      a.c.deneme = (a.c.deneme || 0) + 1;
      this.parilti(c.x, c.y, 50, "#ffffff", 3.6);
      this.cikar(c, a.c);
      if (a.c.tur === "kedi") miyavla(this, a.c);
      if (a.c.tur === "adam") this.soyle(a.c, "OLMAZ!", 100);
      return this.olay("kacti");
    }
    if (a.n === 3) {
      c.av = null; c.yakala = 0; c.icinde = a.c; a.c.deneme = 0;
      for (const k of [-1, 0, 1]) for (let i = 0; i < 7; i++) this.isiklar.push({ x: c.x + k * 3, y: c.y - c.r, vx: k * 0.9 + rast(-0.25, 0.25), vy: -1.7 + Math.abs(k) * 0.4 + rast(-0.25, 0.25), omur: rast(26, 44), renk: "#ffffff" });
      if (a.c.tur === "adam") this.olay("adamtop");
      return this.olay("yakala");
    }
    a.n++;
    a.bek = 54;
    c.vy -= 0.9;
    c.w += a.n % 2 ? 0.17 : -0.17;
    this.olay("tik", a.n);
  }

  // ---- Slime: birbirine yaylarla bağlı parçacıklardan oluşan kıvamlı sıvı ----
  // Her parçacık harf aralığından tek başına geçebilir; yüzey gerilimi kütleyi arkasından çeker.
  slimeYap(x, y, R = 12) {
    const n = [];
    for (let j = -R; j <= R; j += ARALIK * 0.866) {
      const kay = Math.round(j / (ARALIK * 0.866)) & 1 ? ARALIK / 2 : 0;
      for (let i = -R; i <= R; i += ARALIK) if (Math.hypot(i + kay, j) <= R - 1) n.push(this.zerre(x + i + kay, y + j));
    }
    return this.slimeKur(n);
  }
  zerre(x, y, vx = 0, vy = 0) { return { x, y, vx, vy, ox: x, oy: y }; }
  slimeKur(n, ek = {}) {
    const s = { tur: "slime", n, x: 0, y: 0, vx: 0, vy: 0, su: 0, sert: 0, yas: 0, renk: Math.floor(Math.random() * 3), soy: Math.random(),
      ziplama: rast(90, 200), yerde: 0, kirp: rast(60, 240), bakis: 1, gerilme: 0, dar: 0, ...ek };
    this.olc(s);
    s.yay = new Float32Array(s.n.length ** 2);
    s.yuz = { x: s.x, y: s.y };
    return s;
  }
  olc(s) { // Parçacık sayısından boy ve kütle.
    s.r = Math.sqrt(s.n.length * 11.2 / Math.PI) + 1;
    s.m = (s.r * s.r) / 90;
    this.merkezle(s);
  }
  merkezle(s) {
    let x = 0, y = 0, vx = 0, vy = 0;
    for (const p of s.n) { x += p.x; y += p.y; vx += p.vx; vy += p.vy; }
    const N = s.n.length;
    s.x = x / N; s.y = y / N; s.vx = vx / N; s.vy = vy / N;
  }
  zipla(s, guc = 1) {
    const es = this.cisimler.filter((c) => c !== s && c.n && c.soy === s.soy).sort((a, b) => Math.abs(a.x - s.x) - Math.abs(b.x - s.x))[0]; // Kopan parça eşini arar.
    const hedef = es ? Math.sign(es.x - s.x) : this.imlec ? Math.sign(this.imlec.x - s.x) : Math.random() < 0.5 ? -1 : 1;
    s.bakis = hedef || 1;
    for (const p of s.n) {
      p.vy -= (2.7 + (p.y > s.y ? -0.5 : 0.5)) * guc;
      p.vx += s.bakis * rast(0.7, 1.2) * guc;
    }
    this.olay("zip");
    s.ziplama = es ? rast(50, 100) : rast(110, 260);
    s.yerde = 0;
  }

  slimeAdim(s) {
    s.yas++;
    if (s.soz && --s.soz.omur <= 0) s.soz = null;
    if (s.emme) s.emme--;
    if (s.yapis) s.yapis--;
    if (s.atildi) s.atildi--;
    if (s.sert > 0 && s.sert < 1) s.sert = Math.max(0, s.sert - 0.0006);
    if (s.su > 0 && Math.random() < 0.05) { // Islak slime damlar ve yavaşça kurur.
      s.su = Math.max(0, s.su - 0.018);
      const p = s.n[Math.floor(Math.random() * s.n.length)];
      this.tane(p.x, p.y + 4, SU);
    }
    s.kirp = s.kirp <= -7 ? rast(90, 300) : s.kirp - 1;
    if (s.yerde > 0) s.yerde--;
    if (!this.hareketAz && s !== this.tutulan && --s.ziplama <= 0 && s.yerde && s.sert < 0.6 && !(s.erime > 0.5)) this.zipla(s, 1 - s.su * 0.5);
    const tas = s.sert >= 1;
    if (tas && !s.kalip) s.kalip = s.n.map((p) => [p.x - s.x, p.y - s.y]);
    if (!tas) s.kalip = null;

    for (const p of s.n) {
      p.vy += this.g;
      if (p.y >= 0 && this.hucre(Math.floor(p.x), Math.floor(p.y)) === SU) {
        p.vy -= this.g * (tas ? 0.5 : 2.2);
        p.vx *= 0.95; p.vy *= 0.94;
        s.yerde = Math.max(s.yerde, 2);
      }
    }
    if (s === this.tutulan && s.tutulanNokta) this.slimeCek(s);
    let darda = 0;
    for (const p of s.n) if (this.darMi(p.x, p.y) || this.darMi(p.x, p.y + 3)) darda++;
    const hedef = Math.max(Math.min(1, darda / 3), s === this.tutulan ? 0.35 : 0);
    s.dar += (hedef - s.dar) * (hedef > s.dar ? 0.3 : 0.03);
    for (let k = 0; k < 2; k++) this.slimeCoz(s, 0.5, tas);
    this.merkezle(s);
    if (tas && Math.hypot(s.vx - (s.evx || 0), s.vy - (s.evy || 0)) > 2.4 && s.yas > 5) { this.kabukKir(s); }
    s.evx = s.vx; s.evy = s.vy;
    if (Math.abs(s.vx) > 0.4) s.bakis = Math.sign(s.vx);
    if (s.yas % 12 === 0 && !tas) this.kopar(s);

    // Yüz, kütlenin en yoğun yerinde durur; slime sıkışınca boşlukta kalmaz.
    let en = s.n[0], enU = Infinity;
    for (const p of s.n) { const u = Math.hypot(p.x - s.x, p.y - s.y); if (u < enU) { enU = u; en = p; } }
    const hx = enU < 4 ? s.x : en.x, hy = enU < 4 ? s.y : en.y;
    s.yuz.x += (hx - s.yuz.x) * 0.35; s.yuz.y += (hy - s.yuz.y) * 0.35;
    s.hucreler = null;
  }
  darMi(x, y) { // İki yanı 8 hücreden yakın duvar mı?
    if (this.kati(x, y)) return false;
    let sol = false, sag = false;
    for (let i = 1.5; i <= 7.5; i += 1.5) { sol ||= this.kati(x - i, y); sag ||= this.kati(x + i, y); }
    return sol && sag;
  }
  slimeCek(s) { // Tutulan yer imlece gider, gerisi sünerek arkasından gelir.
    const g = s.tutulanNokta, ix = this.imlec.x, iy = this.imlec.y;
    const cx = sinirla((ix - g.x) * 0.3, -6, 6), cy = sinirla((iy - g.y) * 0.3, -6, 6);
    for (const p of s.n) {
      const u = Math.hypot(p.x - g.x, p.y - g.y);
      const a = s.sert >= 1 ? 0.5 : u < 6 ? 0.75 : u < 14 ? 0.3 : 0.14;
      const ux = u < 14 ? cx : cx + ((g.x - p.x) / u) * Math.min(3, u * 0.05), uy = u < 14 ? cy : cy + ((g.y - p.y) / u) * Math.min(3, u * 0.05);
      p.vx += (ux - p.vx) * a;
      p.vy += (uy - p.vy) * a;
    }
  }
  // Clavet'in kıvamlı sıvı yöntemi: yoğunluk gevşetme + esnek, zamanla akan yaylar.
  slimeCoz(s, dt, tas) {
    const { n, yay, sert } = s, su = Math.max(s.su, s.erime || 0), N = n.length, L = this.enHizli(s);
    // Dar yerde yumuşar ve akar, açıkta toparlanıp diri durur.
    const yum = Math.max(s.dar, su), sik = 1 - yum;
    const kivam = 0.09 * (1 - su * 0.75), yayK = (0.34 + 1.66 * sik) * (1 - su * 0.97) + sert * 0.3;
    const basinc = 0.34 + 1.3 * sik, itki = 1.1 + 2.9 * sik, denge = 2.2 - 0.6 * sik, akma = 0.006 + 0.03 * yum;
    if (!tas) for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
      const p = n[i], q = n[j], dx = q.x - p.x, dy = q.y - p.y;
      if (dx > ETKI || dx < -ETKI || dy > ETKI || dy < -ETKI) continue;
      const u = Math.hypot(dx, dy);
      if (u >= ETKI || u < 1e-4) continue;
      const g = (1 - u / ETKI) * kivam, ax = (q.vx - p.vx) * g, ay = (q.vy - p.vy) * g;
      p.vx += ax; p.vy += ay; q.vx -= ax; q.vy -= ay;
    }
    for (const p of n) {
      const h = Math.hypot(p.vx, p.vy);
      if (h > L) { p.vx *= L / h; p.vy *= L / h; }
      p.ox = p.x; p.oy = p.y;
      p.x += p.vx * dt; p.y += p.vy * dt;
    }
    if (tas) this.kalipla(s);
    else {
      for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
        const p = n[i], q = n[j], dx = q.x - p.x, dy = q.y - p.y, k = i * N + j;
        const u = Math.hypot(dx, dy);
        if (u > ETKI * 1.5) { yay[k] = 0; continue; }
        if (u < 1e-4) { q.x += 0.05; continue; }
        if (!yay[k]) { if (u < ETKI * 0.8) yay[k] = u; continue; }
        // Plastiklik: uzun süre ezilen yay yeni boyuna alışır.
        const fark = u - yay[k], esik = 0.12 * yay[k];
        if (fark > esik) yay[k] += akma * (fark - esik); else if (fark < -esik) yay[k] += akma * (fark + esik);
        const d = (fark / u) * yayK * dt * dt * (1 - Math.min(0.9, yay[k] / (ETKI * 1.6))) * 0.5;
        p.x += dx * d; p.y += dy * d; q.x -= dx * d; q.y -= dy * d;
      }
      const cek = 0.0016 * (1 - su * 0.7);
      for (let i = 0; i < N; i++) {
        const p = n[i];
        let yog = 0, yakin = 0;
        const kom = [];
        for (let j = 0; j < N; j++) {
          if (i === j) continue;
          const dx = n[j].x - p.x, dy = n[j].y - p.y;
          if (dx > ETKI || dx < -ETKI || dy > ETKI || dy < -ETKI) continue;
          const u = Math.hypot(dx, dy);
          if (u >= ETKI || u < 1e-4) continue;
          const g = 1 - u / ETKI;
          yog += g * g; yakin += g * g * g;
          kom.push(n[j], g, dx / u, dy / u);
        }
        const b = basinc * (yog - denge), by = itki * yakin;
        let gx = 0, gy = 0;
        for (let c = 0; c < kom.length; c += 4) {
          const g = kom[c + 1], d = dt * dt * (b * g + by * g * g) * 0.5, q = kom[c];
          q.x += kom[c + 2] * d; q.y += kom[c + 3] * d;
          gx -= kom[c + 2] * d; gy -= kom[c + 3] * d;
        }
        p.x += gx + (s.x - p.x) * cek; p.y += gy + (s.y - p.y) * cek;
      }
    }
    for (const p of n) {
      this.zerreGotur(s, p);
      p.vx = (p.x - p.ox) / dt;
      p.vy = (p.y - p.oy) / dt;
      if (!p.degdi) continue;
      // Yapışkan yüzey: kayarken yavaşlar, ıslaksa kayar.
      if (p.degdi & 1) { p.vx *= 0.9 + su * 0.08; if (p.vy > 0) p.vy = 0; }
      if (p.degdi & 2) { p.vy *= 0.93 + su * 0.05; }
      if (s.yapis) { p.vx *= 0.35; p.vy *= p.degdi & 2 ? 0.3 : 0.8; } // Duvara yapışıp yavaşça süzülür.
    }
  }
  // Parçacığı eski yerinden yenisine hücre hücre taşır; duvarı atlayamaz.
  zerreGotur(s, p) {
    let x = sinirla(p.ox, 0.3, this.W - 0.3), y = Math.min(p.oy, this.H - 0.3);
    if (this.kati(x, y)) { // Harf üstüne geldiyse en yakın boşluğa çıkar.
      const e = this.enYakinBos(x, y);
      if (e) { p.ox = x = e[0]; p.oy = y = e[1]; p.x = x; p.y = y; }
    }
    p.degdi = 0;
    const dx = p.x - x, dy = p.y - y, ad = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 0.8)), h = Math.hypot(dx, dy);
    for (let i = 0; i < ad; i++) {
      const nx = x + dx / ad, ny = y + dy / ad;
      if (!this.kati(nx, y)) x = nx; else p.degdi |= 2;
      if (!this.kati(x, ny)) y = ny; else { p.degdi |= 1; if (dy > 0) s.yerde = 6; }
    }
    if (p.degdi && h > 2.2 && s.atildi && !s.yapis && !s.sert && s !== this.tutulan) { // h yarım adımlık yol
      s.yapis = p.degdi & 2 ? 110 : 25;
      this.olay("sap");
      for (let i = 0; i < 14; i++) this.isiklar.push({ x, y, vx: rast(-1.6, 1.6), vy: rast(-1.8, 0.6), omur: rast(12, 26), renk: ["#3fcf6e", "#9b6bf2", "#ff8fc0"][s.renk] });
    }
    if (p.degdi && h > 1.4 && Math.random() < 0.25) this.krater(x, y + 1, 2.5, h * 2, 0, -1);
    p.x = sinirla(x, 0.3, this.W - 0.3); p.y = y;
  }
  enYakinBos(x, y) {
    for (let r = 1; r < 26; r++) for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2 - Math.PI / 2, i = x + Math.cos(a) * r, j = y + Math.sin(a) * r;
      if (i > 0 && i < this.W && !this.kati(i, j)) return [i, j];
    }
    return null;
  }
  kalipla(s) { // Taşlaşmış slime: şeklini koruyan katı cisim.
    const { n, kalip } = s, N = n.length;
    for (let t = 0; t < 3; t++) {
      let x = 0, y = 0, a = 0, b = 0;
      for (const p of n) { this.zerreGotur(s, p); x += p.x / N; y += p.y / N; }
      n.forEach((p, i) => { const [rx, ry] = kalip[i], dx = p.x - x, dy = p.y - y; a += dx * rx + dy * ry; b += dy * rx - dx * ry; });
      const u = Math.hypot(a, b) || 1, cs = a / u, sn = b / u;
      n.forEach((p, i) => { const [rx, ry] = kalip[i]; p.x = x + rx * cs - ry * sn; p.y = y + rx * sn + ry * cs; });
    }
  }
  // Kopan parça ayrı bir slime olur; aynı soydan olanlar değince yeniden birleşir.
  kopar(s) {
    const { n } = s, grup = new Int16Array(n.length).fill(-1), sayi = [];
    for (let i = 0; i < n.length; i++) {
      if (grup[i] >= 0) continue;
      const no = sayi.length, yigin = [i];
      sayi.push(0);
      grup[i] = no;
      while (yigin.length) {
        const a = n[yigin.pop()];
        sayi[no]++;
        for (let j = 0; j < n.length; j++) if (grup[j] < 0 && Math.hypot(n[j].x - a.x, n[j].y - a.y) < ETKI * 1.15) { grup[j] = no; yigin.push(j); }
      }
    }
    if (sayi.length < 2) { s.gerilme = 0; return; }
    if (++s.gerilme < 3) return;
    s.gerilme = 0;
    const ana = sayi.indexOf(Math.max(...sayi)), parcalar = sayi.map((_, no) => n.filter((_, i) => grup[i] === no));
    const adet = this.cisimler.filter((c) => c.n).length;
    let yeni = 0;
    s.n = parcalar[ana];
    parcalar.forEach((l, no) => {
      if (no === ana) return;
      if (l.length < 6 || adet + yeni >= 14) { // Küçük damla: ana kütleye döner.
        const h = s.n[Math.floor(Math.random() * s.n.length)];
        for (const p of l) { p.x = p.ox = h.x + rast(-1, 1); p.y = p.oy = h.y - 1; p.vx = p.vy = 0; s.n.push(p); }
        return;
      }
      yeni++;
      this.cisimler.push(this.slimeKur(l, { renk: s.renk, soy: s.soy, su: s.su, sert: s.sert, emme: s.emme }));
    });
    if (s.tutulanNokta && !s.n.includes(s.tutulanNokta)) { // Elde kalan parça tutulmaya devam eder.
      const g = s.tutulanNokta, d = this.cisimler.find((c) => c.n?.includes(g));
      s.tutulanNokta = null;
      if (this.tutulan === s) { this.tutulan = d || null; if (d) { d.tutulanNokta = g; d.tutX = d.tutY = 0; } }
    }
    s.yay = new Float32Array(s.n.length ** 2);
    this.olc(s);
    this.olay("kop");
  }
  slimeKat(a, b) { // b, a'ya karışır.
    if (b.yut) tukur(this, b);
    a.n.push(...b.n);
    a.su = (a.su + b.su) / 2;
    a.sert = Math.min(a.sert, b.sert);
    a.yay = new Float32Array(a.n.length ** 2);
    if (this.tutulan === b) { this.tutulan = a; a.tutulanNokta = b.tutulanNokta; }
    this.cisimler = this.cisimler.filter((c) => c !== b);
    a.hucreler = null;
    this.olc(a);
  }
  slimeSlime(a, b) {
    if (Math.abs(a.x - b.x) > 90 || Math.abs(a.y - b.y) > 90) return false;
    let deger = 0;
    const ma = b.m / (a.m + b.m), mb = 1 - ma;
    for (const p of a.n) for (const q of b.n) {
      const dx = q.x - p.x, dy = q.y - p.y;
      if (dx > 5 || dx < -5 || dy > 5 || dy < -5) continue;
      const u = Math.hypot(dx, dy) || 1e-3;
      if (u >= 5) continue;
      deger++;
      const g = (5 - u) * 0.18, nx = dx / u, ny = dy / u;
      p.vx -= nx * g * ma; p.vy -= ny * g * ma; q.vx += nx * g * mb; q.vy += ny * g * mb;
    }
    if (!deger || a.n.length + b.n.length > 170 || a.sert >= 1 || b.sert >= 1) return false;
    const ayni = a.soy === b.soy && a.yas > 150 && b.yas > 150, islak = a.su > 0.35 && b.su > 0.35 && a.yas > 60 && b.yas > 60;
    if (!ayni && !islak) return false;
    const [buyuk, kucuk] = a.n.length >= b.n.length ? [a, b] : [b, a];
    this.slimeKat(buyuk, kucuk);
    if (!ayni) { buyuk.su *= 0.6; this.parilti(buyuk.x, buyuk.y, 24, "#ffffff", 2.5); this.olay("birles"); }
    return true;
  }

  it(c, vx, vy) {
    if (c.n) { for (const p of c.n) { p.vx += vx; p.vy += vy; } }
    c.vx += vx; c.vy += vy;
  }

  carpismalar() {
    const l = this.cisimler;
    for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
      const a = l[i], b = l[j];
      if (a.askida || b.askida) continue;
      if (!a.n && !b.n && Math.hypot(a.x - b.x, a.y - b.y) > (a.kap || a.r * 2.4) + (b.kap || b.r * 2.4)) continue;
      const slime = a.n ? a : b.n ? b : null, diger = slime === a ? b : a;
      const av = slime || [a, b].find((c) => c.tur === "canavar" || c.tur === "kedi" || c.tur === "adam");
      if (av && this.yakaladiMi(av === a ? b : a, av)) return;
      if (a.hayalet || b.hayalet || dostMu(a, b) || dostMu(b, a) || (a.tur === "koltuk" && b.tur === "adam") || (a.tur === "adam" && b.tur === "koltuk") || (a.tur === "adam" && b.tur === "adam" && Math.hypot(a.vx - b.vx, a.vy - b.vy) < 3.4) || ((a.kucak || b.kucak) && (a.otur || b.otur || a.tur === "koltuk" || b.tur === "koltuk")) || a.plan?.tur === "kucak" || b.plan?.tur === "kucak" || a.kavga?.o === b || a.tirnak?.o === b || b.tirnak?.o === a) continue;
      if (a.n && b.n) { if (this.slimeSlime(a, b)) return; continue; }
      if (slime && yutar(this, slime, diger)) { yut(this, slime, diger); continue; }
      if (slime) { this.yumusakCarp(slime, diger); continue; }
      let g = 0, nx = 0, ny = 0, d = 1;
      for (const p of this.daireler(a)) for (const q of this.daireler(b)) {
        const ra = p.r, rb = q.r;
        const u = Math.hypot(q.x - p.x, q.y - p.y) || 1e-3;
        if (ra + rb - u > g) { g = ra + rb - u; d = u; nx = q.x - p.x; ny = q.y - p.y; }
      }
      if (g <= 0) continue;
      nx /= d; ny /= d;
      const top = a.m + b.m;
      this.guvenliTasi(a, (-nx * g * b.m) / top, (-ny * g * b.m) / top);
      this.guvenliTasi(b, (nx * g * a.m) / top, (ny * g * a.m) / top);
      const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (karCarp(this, a, b, vn)) return;
      if (vn >= 0) continue;
      const jn = (-(1 + (vn < -0.5 ? 0.72 : 0)) * vn) / (1 / a.m + 1 / b.m);
      this.it(a, (-nx * jn) / a.m, (-ny * jn) / a.m);
      this.it(b, (nx * jn) / b.m, (ny * jn) / b.m);
      for (const c of [a, b]) if (c.tur === "adam" && vn < -2) {
        c.sapkaHiz = Math.min(2.6, -vn * 0.5);
        if (vn < -3.2) { this.incit(c); sapkaUc(this, c, c.vx * 0.4, -3); }
      }
      if (!a.kap && !b.kap) { // Sürtünme dönmeyi birbirine aktarır.
        const tx = -ny, ty = nx;
        const kayma = (b.vx - a.vx) * tx + (b.vy - a.vy) * ty - (a.w * a.r + b.w * b.r) * -1;
        const jt = sinirla((-kayma / 3) / (1 / a.m + 1 / b.m), -0.3 * jn, 0.3 * jn);
        a.vx -= (tx * jt) / a.m; a.vy -= (ty * jt) / a.m;
        b.vx += (tx * jt) / b.m; b.vy += (ty * jt) / b.m;
        a.w += (2 * jt) / (a.m * a.r); b.w += (2 * jt) / (b.m * b.r);
      }
    }
  }
  guvenliTasi(c, dx, dy) {
    if (c.n || !this.temas(c.x + dx, c.y + dy, c.r - 0.6)) this.tasi(c, dx, dy);
  }
  // Parçacıklar cismin dışına itilir, tepkisi cisme döner: top slime'a gömülür, sonra fırlar.
  yumusakCarp(s, c) {
    const mp = s.m / s.n.length, tas = s.sert >= 1, pay = tas ? 0.5 : 0.1 * (1 - s.su * 0.8);
    let gx = 0, gy = 0, ivx = 0, ivy = 0;
    for (const k of this.daireler(c)) {
      const r = k.r + 2.4;
      if (Math.abs(k.x - s.x) > 90) continue;
      for (const p of s.n) {
        const dx = p.x - k.x, dy = p.y - k.y;
        if (dx > r || dx < -r || dy > r || dy < -r) continue;
        const d = Math.hypot(dx, dy) || 1e-3;
        if (d >= r) continue;
        const nx = dx / d, ny = dy / d, g = r - d, tx = p.x + nx * g, ty = p.y + ny * g;
        const sikisti = this.kati(tx, ty);
        if (!sikisti) { p.x = tx; p.y = ty; p.ox = tx; p.oy = ty; }
        const u = g * (sikisti ? 0.5 : pay);
        if (Math.abs(nx * u) > Math.abs(gx)) gx = nx * u;
        if (Math.abs(ny * u) > Math.abs(gy)) gy = ny * u;
        const vn = (p.vx - c.vx) * nx + (p.vy - c.vy) * ny;
        if (vn < 0) { p.vx -= nx * vn; p.vy -= ny * vn; ivx += nx * vn * mp * 1.6; ivy += ny * vn * mp * 1.6; }
        const it = g * 0.05;
        ivx -= nx * it * mp * (1 - s.su) * 8; ivy -= ny * it * mp * (1 - s.su) * 8;
        // Yapışma: yüzeyde sürtünme.
        const kx = (c.vx - p.vx) * 0.04, ky = (c.vy - p.vy) * 0.04;
        p.vx += kx; p.vy += ky; ivx -= kx * mp; ivy -= ky * mp;
      }
    }
    if (gx || gy || ivx || ivy) {
      this.guvenliTasi(c, -gx, -gy);
      this.it(c, ivx / c.m, ivy / c.m);
      c.yerde = Math.max(c.yerde || 0, 2);
    }
  }
  yakaladiMi(top, s) {
    if (top.tur !== "top" || top.icinde || top.av || !top.atildi || s.bagisik > this.zaman || s === this.tutulan || top === this.tutulan) return false;
    if (s.n ? !s.n.some((p) => Math.hypot(top.x - p.x, top.y - p.y) < top.r + 3) : !this.daireler(s).some((k) => Math.hypot(top.x - k.x, top.y - k.y) < top.r + k.r)) return false;
    if (Math.hypot(top.vx - s.vx, top.vy - s.vy) < 1.6) return false;
    if (s.yut) tukur(this, s);
    const h = [];
    this.kapla(s, (n, x, y) => { if ((x + y) % 2 === 0) h.push([x, y]); });
    const sans = Math.min(0.95, SANS[s.cins || s.tur] + (s.deneme || 0) * 0.15 + (s.su || 0) * 0.1);
    top.av = { c: s, faz: "isin", t: 0, n: 0, h, sans };
    top.yakala = 1;
    top.atildi = top.firlat = top.hizli = 0;
    top.vx = Math.sign(top.x - s.x || 1) * 1.6; top.vy = -3.4;
    s.soz = null;
    this.donma = this.hareketAz ? 0 : 4;
    this.olay("cekim");
    this.dalgalar.push({ x: top.x, y: top.y, r: 2, son: 26 });
    if (s.tur === "adam" || s.tur === "kedi") { s.kavga = s.plan = s.tirnak = null; s.sarsil = s.bayilma = 0; }
    this.parilti(top.x, top.y, 20, "#ffffff", 3);
    this.cisimler = this.cisimler.filter((c) => c !== s);
    this.duyur("cekim", top.x, top.y, s);
    return true;
  }

  patlat(b) {
    const R = 27, { W, H } = this;
    this.olay("patla");
    this.cisimler = this.cisimler.filter((c) => c !== b);
    for (let j = Math.max(0, Math.floor(b.y - R)); j < Math.min(H, b.y + R); j++)
      for (let i = Math.max(0, Math.floor(b.x - R)); i < Math.min(W, b.x + R); i++) {
        const t = this.izgara[j * W + i];
        if (!t) continue;
        const dx = i + 0.5 - b.x, dy = j + 0.5 - b.y, d = Math.hypot(dx, dy) || 1;
        if (d > R * (t === HARF ? 0.82 : 1) + rast(-1.5, 1.5)) continue;
        this.izgara[j * W + i] = BOS;
        if (bitkiMi(t)) { this.alev(i, j, dx * 0.05, dy * 0.05); this.olay("yangin"); continue; }
        const g = (1.15 - d / R) * rast(2.5, 5.5);
        this.tane(i + 0.5, j + 0.5, t === HARF ? ENKAZ : t, (dx / d) * g + rast(-0.4, 0.4), (dy / d) * g - rast(0.4, 1.8));
      }
    for (const c of this.cisimler.slice()) {
      if (c.askida) continue;
      if (c.buz && Math.hypot(c.x - b.x, c.y - b.y) < R * 2) buzKir(this, c);
      const dx = c.x - b.x, dy = c.y - b.y, d = Math.hypot(dx, dy) || 1;
      if (d > R * 2) continue;
      if (c.yut) tukur(this, c);
      if (c.n && c.sert < 1) { // Patlama slime'ı parçalar.
        for (const p of c.n) {
          const px = p.x - b.x, py = p.y - b.y, u = Math.hypot(px, py) || 1, h = Math.max(0, 1 - u / (R * 1.7)) * 9;
          p.vx += (px / u) * h; p.vy += (py / u) * h - h * 0.15;
        }
        c.yay.fill(0);
        if (d < R * 1.3) this.dagit(c, b);
        continue;
      }
      const g = ((1 - d / (R * 2)) * 8) / c.m;
      this.it(c, (dx / d) * g, (dy / d) * g - 1);
      if (!c.n) c.w += rast(-0.4, 0.4);
      if (c.tur === "kedi") miyavla(this, c);
      if (c.tur === "adam" && d < R * 1.4) { this.incit(c); this.incit(c); }
      if (c.n && c.sert >= 1) this.kabukKir(c);
      if (c.tur === "bomba") { c.fitil = Math.min(c.fitil, 9); this.olay("zincir"); } // Zincirleme.
    }
    this.sarsinti = this.hareketAz ? 0 : 4;
    for (let i = 0; i < 46; i++) duman(this, b.x + rast(-12, 12), b.y + rast(-12, 8), rast(-0.8, 0.8), rast(-0.9, 0.1), rast(1.5, 3.5), rast(60, 170));
    this.parilti(b.x, b.y, 50, "#ffffff", 5);
    this.parilti(b.x, b.y, 40, "#ff7a1a", 4);
    this.dalgalar.push({ x: b.x, y: b.y, r: 4, son: 95 });
    for (const p of this.parcaciklar) { // Dalga havadaki taneleri de iter.
      const dx = p.x - b.x, dy = p.y - b.y, d = Math.hypot(dx, dy) || 1;
      if (d > R && d < R * 2.6) { const g = (1 - d / (R * 2.6)) * 4; p.vx += (dx / d) * g; p.vy += (dy / d) * g; }
    }
    this.duyur("patla", b.x, b.y);
  }

  // Cisimlerin kapladığı hücreler; içinde kalan taneler dışarı itilir.
  maskele() {
    const { W, H, maske } = this;
    maske.fill(0);
    this.cisimler.forEach((c, k) => { if (!c.hayalet && !c.askida) this.kapla(c, (n) => { maske[n] = k + 1; }); });
    for (const c of this.cisimler) if (!c.hayalet && !c.askida) this.kapla(c, (n, x, y) => {
      const t = this.izgara[n];
      if (t && c.n && !c.emme && Math.random() < (t === SU ? 0.06 : 0.025) && this.em(c, t)) {
        this.izgara[n] = BOS;
        this.oynadi = true;
        return;
      }
      if (bitkiMi(t)) return;
      if (t < ENKAZ || t === SU || t >= BUZ) return;
      let dx = x + 0.5 - c.x, dy = y + 0.5 - c.y;
      const d = Math.hypot(dx, dy) || 1;
      dx /= d; dy /= d;
      for (let u = 1; u < c.r * 1.6; u++) {
        const i = Math.floor(x + 0.5 + dx * u), j = Math.floor(y + 0.5 + dy * u);
        if (i < 0 || i >= W || j < 0 || j >= H) break;
        const h = j * W + i, eski = this.izgara[h];
        if (maske[h] || (eski !== BOS && eski !== SU)) continue;
        this.izgara[h] = t;
        this.izgara[n] = eski;
        this.oynadi = true;
        break;
      }
    });
  }
  kapla(c, is) {
    const { W, H } = this;
    if (!c.n) {
      for (const k of this.daireler(c)) {
        const r = k.r - 0.2;
        for (let j = Math.max(0, Math.floor(k.y - r)); j <= Math.min(H - 1, k.y + r); j++)
          for (let i = Math.max(0, Math.floor(k.x - r)); i <= Math.min(W - 1, k.x + r); i++)
            if ((i + 0.5 - k.x) ** 2 + (j + 0.5 - k.y) ** 2 <= r * r) is(j * W + i, i, j);
      }
      return;
    }
    for (const n of this.yuzey(c)) is(n, n % W, Math.floor(n / W));
  }
  // Slime'ın kapladığı hücreler: parçacık alanlarının toplamı eşiği geçen yerler.
  yuzey(c) {
    if (c.hucreler) return c.hucreler;
    const { W, H } = this, RO = 5.6;
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const p of c.n) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); }
    x0 = Math.max(0, Math.floor(x0 - 6)); y0 = Math.max(0, Math.floor(y0 - 6)); x1 = Math.min(W - 1, Math.ceil(x1 + 6)); y1 = Math.min(H - 1, Math.ceil(y1 + 6));
    const w = x1 - x0 + 1, h = y1 - y0 + 1, l = [];
    if (w <= 0 || h <= 0) return (c.hucreler = l);
    const alan = new Float32Array(w * h);
    for (const p of c.n) {
      const a0 = Math.max(x0, Math.floor(p.x - RO)), a1 = Math.min(x1, Math.floor(p.x + RO)), b0 = Math.max(y0, Math.floor(p.y - RO)), b1 = Math.min(y1, Math.floor(p.y + RO));
      for (let y = b0; y <= b1; y++) for (let x = a0; x <= a1; x++) {
        const u = 1 - ((x + 0.5 - p.x) ** 2 + (y + 0.5 - p.y) ** 2) / (RO * RO);
        if (u > 0) alan[(y - y0) * w + x - x0] += u * u;
      }
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const n = (y + y0) * W + x + x0;
      if (alan[y * w + x] > 0.42 && this.izgara[n] !== HARF) l.push(n);
    }
    return (c.hucreler = l);
  }

  parcacikAdim() {
    const { W, H, izgara, maske } = this, kalan = [];
    for (const p of this.parcaciklar) {
      if (p.serbest) { p.x += p.vx; p.y += p.vy; kalan.push(p); continue; }
      p.vy = Math.min(p.vy + this.g, HIZ_SINIRI);
      p.vx = p.vx * 0.995 + (this.ruzgar && !p.serbest ? this.ruzgar * 0.012 : 0);
      if (p.t === KAR) { // Kar hafiftir: hava yavaşlatır, rüzgar sürükler.
        if (p.vy > 0.85) p.vy = 0.85 + (p.vy - 0.85) * 0.8;
        p.vx += (this.ruzgar * 2.4 - p.vx) * 0.04 + Math.sin(this.zaman * 0.07 + p.x * 0.2) * 0.012;
      }
      const ad = Math.max(1, Math.ceil(Math.max(Math.abs(p.vx), Math.abs(p.vy))));
      let kondu = false;
      for (let i = 0; i < ad; i++) {
        const x = p.x + p.vx / ad, y = p.y + p.vy / ad;
        const cx = Math.floor(x), cy = Math.floor(y);
        if (cx < 0 || cx >= W) {
          if (p.hava) { kondu = true; break; } // Rüzgar yağışı kenardan dışarı taşır.
          p.vx *= -0.4; continue;
        }
        if (cy < 0) {
          if (this.g < 0) { p.y = 0.5; p.vy = 0; break; }
          p.x = x; p.y = y; continue;
        }
        const n = cy * W + cx, engel = cy >= H ? HARF : bitkiMi(izgara[n]) && p.t !== SU ? BOS : izgara[n], cisim = cy < H ? maske[n] : 0;
        if (!engel && !cisim) { p.x = x; p.y = y; continue; }
        if (p.yok) { // Yağışın yalnızca bir kısmı birikir.
          if (p.t === SU) this.isiklar.push({ x: p.x, y: p.y, vx: rast(-0.6, 0.6), vy: rast(-0.9, -0.3), omur: 7, renk: "#c4e6ff" });
          kondu = true;
          break;
        }
        if (cisim) { // Dökülen tane çarptığı cismi iter.
          const c = this.cisimler[cisim - 1];
          if (c?.n && !c.emme && this.em(c, p.t)) { kondu = true; break; }
          if (c) this.it(c, (p.vx * 0.006) / c.m, (p.vy * 0.006) / c.m);
        }
        if (this.g < 0) { p.vy = 0; p.vx = rast(-0.5, 0.5); break; }
        if (Math.hypot(p.vx, p.vy) > 1.6 && Math.random() < 0.55 && engel <= HARF) {
          const yatay = Math.floor(p.y) === cy;
          if (yatay) p.vx *= -0.35; else { p.vy *= -rast(0.15, 0.4); p.vx += rast(-0.6, 0.6); }
          break;
        }
        kondu = this.kondur(p);
        if (!kondu) { p.vx = rast(-0.5, 0.5); p.vy = -0.6; p.y -= 1; }
        break;
      }
      if (!kondu) kalan.push(p);
    }
    this.parcaciklar = kalan;
  }
  kondur(p) {
    const x = Math.floor(p.x);
    let y = Math.min(Math.floor(p.y), this.H - 1);
    if (x < 0 || x >= this.W) return true;
    for (let i = 0; i < 40 && y >= 0; i++, y--) {
      const n = y * this.W + x;
      if (this.izgara[n] === HARF) return false;
      if (this.izgara[n] === BOS && !this.maske[n]) { this.izgara[n] = p.t; this.oynadi = true; return true; }
    }
    return y < 0; // Tezgah tepeye kadar dolduysa tane taşar.
  }

  izgaraAdim() {
    const { W, H, izgara: g, maske } = this;
    if (this.g < 0) { // Ağırlık yok: taneler yavaş yavaş yerden kopar.
      for (let i = 0; i < W * 4; i++) {
        const n = Math.floor(Math.random() * g.length), t = g[n];
        if (t <= HARF || bitkiMi(t) || this.parcaciklar.length >= PARCACIK_SINIRI) continue;
        g[n] = BOS;
        this.tane((n % W) + 0.5, Math.floor(n / W) + 0.5, t, rast(-0.3, 0.3), rast(-0.5, -0.1));
      }
      return;
    }
    const soldan = Math.random() < 0.5;
    for (let y = H - 1; y >= 0; y--) for (let k = 0; k < W; k++) {
      const x = soldan ? k : W - 1 - k, n = y * W + x, t = g[n];
      if (t <= HARF) continue;
      if (t >= KAR) { // Kar dik yığılır, buz ve cam kaymaz; hepsi suda yüzer.
        if (y > H - 2) continue;
        const a = n + W;
        if (g[a] === BOS && !maske[a]) {
          if (y < H - 4 && !g[a + W] && t === KAR && this.parcaciklar.length < PARCACIK_SINIRI) { g[n] = BOS; this.tane(x + 0.5, y + 0.5, t, 0, 0.3); }
          else { g[n] = BOS; g[a] = t; }
          this.oynadi = true;
        } else if (t === KAR && y < H - 2) {
          const d = Math.random() < 0.5 ? -1 : 1;
          if (x + d < 0 || x + d >= W || g[n + d] || g[a + d] || g[a + W + d] || maske[a + d]) continue;
          g[n] = BOS; g[a + d] = t; this.oynadi = true;
        }
        continue;
      }
      if (t >= BITKI) { // Bitki ve tohum su içer.
        if (Math.random() < 0.12) for (const m of [n - W, n + 1, n - 1, n + W]) {
          if (m < 0 || m >= g.length || g[m] !== SU) continue;
          g[m] = BOS;
          if (t === TOHUM) g[n] = BITKI; else this.buyut(x, y);
          this.oynadi = true;
          break;
        }
        if (bitkiMi(g[n])) {
          const bos = (i, j) => { const h = this.hucre(x + i, y + j); return h === BOS || h === SU; };
          if (y < H - 1 && bos(0, 1) && bos(-1, 1) && bos(1, 1) && bos(-1, 0) && bos(1, 0) && bos(0, -1) && bos(-1, -1) && bos(1, -1)) g[n] = BOS;
          continue;
        }
      }
      const su = t === SU, yon = Math.random() < 0.5 ? -1 : 1;
      const gecer = (m) => g[m] === BOS ? su || !maske[m] : !su && g[m] === SU && !maske[m];
      if (y < H - 1) {
        const a = n + W;
        if (gecer(a)) {
          if (!g[a] && y < H - 4 && !g[a + W] && !g[a + 2 * W] && !maske[a + W] && this.parcaciklar.length < PARCACIK_SINIRI) {
            g[n] = BOS; // Altı boşaldı: serbest düşüşe geçer.
            this.tane(x + 0.5, y + 0.5, t, 0, 0.5);
          } else {
            if (g[a] === SU && Math.random() < 0.35) { this.oynadi = true; continue; } // Kum suda ağır çöker.
            g[n] = g[a]; g[a] = t;
          }
          this.oynadi = true;
          continue;
        }
        let kaydi = false;
        for (const d of [yon, -yon]) {
          if (x + d < 0 || x + d >= W || !gecer(a + d) || !gecer(n + d)) continue;
          g[n] = g[a + d]; g[a + d] = t;
          kaydi = this.oynadi = true;
          break;
        }
        if (kaydi) continue;
      }
      if (!su) continue;
      // Su yana akar; yalnızca bir seviye farkı kapanacaksa.
      const baski = y > 0 && g[n - W] === SU;
      for (const d of [yon, -yon]) {
        let son = -1;
        for (let u = 1; u <= (baski ? 6 : 80); u++) {
          const i = x + d * u;
          if (i < 0 || i >= W || g[y * W + i] !== BOS) break;
          son = y * W + i;
          if (y < H - 1 && g[son + W] === BOS) break;
        }
        if (son < 0) continue;
        const dusecek = y < H - 1 && g[son + W] === BOS;
        if (!dusecek && !baski) continue;
        g[n] = BOS; g[son] = SU;
        this.oynadi = true;
        break;
      }
    }
  }
}
