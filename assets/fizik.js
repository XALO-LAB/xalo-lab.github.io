// Tezgahın fizik motoru. Olup biteni this.olaylar listesine yazar; çizim ve ses oradan okur.
// DOM bilmez; birim: 1 hücre, 1 adım = 1/60 saniye.
// Taneler (kum, su, enkaz) ızgarada durur, havadayken serbest parçacıktır.
// Top ve bomba dönen katı daire, slime ise şekil eşlemeli yumuşak cisimdir.

export const BOS = 0, HARF = 1, ENKAZ = 2, SU = 3, KUM = 4; // KUM ve üstü: kum renkleri
export const BITKI = 10, CICEK = 11, TOHUM = 15; // 11-14: çiçek renkleri
export const bitkiMi = (t) => t >= BITKI && t < TOHUM;
export const CINSLER = ["kor", "damla", "filiz", "volt", "tas", "puhu"];
const kumMu = (t) => t === ENKAZ || (t >= KUM && t < BITKI);
export const KUM_RENGI = 3, KUM_TONU = 2;
const YER = 0.16, HIZ_SINIRI = 7, PARCACIK_SINIRI = 7000;
const SINIR = { top: 12, slime: 6, bomba: 5, adam: 1, canavar: 6 };

const sinirla = (v, a, b) => (v < a ? a : v > b ? b : v);
const rast = (a, b) => a + Math.random() * (b - a);

export class Dunya {
  constructor(W, H, harfler) {
    this.W = W;
    this.H = H;
    this.harfler = harfler; // Sıfırlamada geri gelen katı hücreler.
    this.izgara = new Uint8Array(W * H);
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
    this.zaman = 0;
    this.oynadi = true;
    this.maske.fill(0);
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
    if (ayni.length >= SINIR[tur]) this.sil(ayni.find((c) => c !== this.tutulan));
    const c = tur === "slime" ? this.slimeYap(x, y, ek.r) : tur === "canavar" ? {
      tur, x, y, vx, vy, aci: 0, w: 0, r: 7, m: ek.cins === "tas" ? 3 : 0.9, cins: ek.cins, bakis: vx < 0 ? -1 : 1,
      yuru: 0, karar: 50, yetenek: 110, yerde: 0, kirp: 100, hayalet: ek.cins === "puhu", hamle: 0,
    } : tur === "adam" ? {
      tur, x, y, vx, vy, aci: 0, w: 0, r: 7.5, kap: 30, m: 2, yon: 1, yuru: 0, karar: 60, adimlar: 0,
      yerde: 0, vurus: 0, sapka: 0, sapkaHiz: 0, kirp: 120,
      morluk: 0, iyiles: 0, bayilma: 0, sarsil: 0, soz: null,
    } : {
      tur, x, y, vx, vy, aci: rast(-0.4, 0.4), w: 0, r: tur === "top" ? 9 : 7.5,
      m: tur === "top" ? 1 : 1.6, fitil: 150, icinde: null, yakala: 0, atildi: 0, firlat: 0, acik: 0,
    };
    if (ek.renk !== undefined) c.renk = ek.renk;
    if (tur === "slime") for (const p of c.n) { p.vx = vx; p.vy = vy; }
    // Harfin içinde doğmasın: yukarı doğru boş yer ara.
    for (let i = 0; i < this.H && this.daireDolu(c.x, c.y, c.r * 0.9); i++) this.tasi(c, 0, -1);
    this.cisimler.push(c);
    return c;
  }
  sil(c) {
    this.parilti(c.x, c.y, 14, "#ffffff");
    this.cisimler = this.cisimler.filter((d) => d !== c);
    if (this.tutulan === c) this.tutulan = null;
  }
  slimeYap(x, y, R = 12) {
    const N = Math.round(R * 1.5), n = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      const rx = Math.cos(a) * R, ry = Math.sin(a) * R * (Math.sin(a) > 0 ? 0.72 : 0.95);
      n.push({ x: x + rx, y: y + ry, vx: 0, vy: 0, rx, ry });
    }
    const oy = n.reduce((t, p) => t + p.ry, 0) / N;
    for (const p of n) p.ry -= oy;
    const s = { tur: "slime", x, y, vx: 0, vy: 0, r: R, cekirdek: R / 2, m: (R * R) / 120, n,
      su: 0, sert: 0, yas: 0, renk: Math.floor(Math.random() * 3),
      ziplama: rast(90, 200), yerde: 0, kirp: rast(60, 240), bakis: 1 };
    s.alan = this.alan(s);
    return s;
  }
  tasi(c, dx, dy) {
    c.x += dx; c.y += dy;
    if (c.n) for (const p of c.n) { p.x += dx; p.y += dy; }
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
  bul(x, y) {
    let en = null, enYakin = Infinity;
    for (const c of this.cisimler) {
      const d = Math.min(...this.daireler(c).map((k) => Math.hypot(k.x - x, k.y - y) - k.r));
      if (d < 3 && d < enYakin) { en = c; enYakin = d; }
    }
    return en;
  }
  // Adam üst üste üç daireden oluşur; diğerleri tek daire.
  daireler(c) {
    if (c.tur !== "adam") return [c];
    const sx = Math.sin(c.aci), sy = -Math.cos(c.aci);
    return [c, { x: c.x + sx * 8, y: c.y + sy * 8, r: 7.5 }, { x: c.x + sx * 15, y: c.y + sy * 15, r: 9 }];
  }
  tut(c, x, y) {
    this.tutulan = c;
    c.tutX = c.x - x;
    c.tutY = c.y - y;
    this.imlec = { x, y };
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
    if (c.tur === "slime") {
      if (c.sert >= 1) return this.kabukKir(c);
      if (c.r > 15) return this.bol(c);
      return this.zipla(c, 1.2);
    }
    if (c.tur === "adam") return this.yumruk(c);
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
    const vx = rast(-1.2, 1.2), y = top.y - top.r - 10;
    if (i?.tur === "slime") {
      this.ekle("slime", top.x, y, vx, -2.4, i);
      return this.olay("ac");
    }
    const cins = i?.cins || (this.gece && Math.random() < 0.4 ? "puhu" : CINSLER[Math.floor(Math.random() * CINSLER.length)]);
    this.ekle("canavar", top.x, y, vx, -2.6, { cins });
    this.olay("ac");
    this.olay("canavar", cins);
  }

  // ---- Site sahibi ----
  soyle(c, metin, sure = 70) { c.soz = { metin, omur: sure }; }
  yumruk(c) {
    if (c.bayilma) { c.bayilma = Math.max(c.bayilma, 90); c.vy -= 1; return this.olay("vur"); }
    this.incit(c);
    if (c.sapka < 6) c.sapkaHiz = 2.2;
    c.sarsil = 14;
    const yon = this.imlec && this.imlec.x > c.x ? -1 : 1;
    c.vx += yon * 0.8;
    if (c.yerde) c.vy = -1.7;
    this.parilti(c.x, c.y - 15, 9, "#ffffff", 1.8);
    if (!c.bayilma) this.soyle(c, ["AH!", "OF!", "DUR!", "YAPMA!", "YETER!", "BURNUM!", "BIRAK!", "ANNE!"][c.morluk - 1]);
  }
  incit(c) {
    if (c.bayilma) return;
    c.morluk++;
    c.iyiles = 0;
    this.olay("vur");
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
    for (const p of s.n) for (let i = 0; i < 4; i++) {
      const u = rast(0.7, 1.1), x = s.x + (p.x - s.x) * u, y = s.y + (p.y - s.y) * u;
      this.tane(x, y, Math.random() < 0.6 ? KUM + 4 : KUM + 2, (p.x - s.x) * 0.16 + rast(-0.5, 0.5), (p.y - s.y) * 0.14 - 1);
    }
    s.emme = 120; // Kırılan kabuğu hemen geri yutmasın.
    this.olay("kabuk");
    this.zipla(s, 1.2);
  }
  bol(s) {
    this.cisimler = this.cisimler.filter((c) => c !== s);
    for (const y of [-1, 1]) this.ekle("slime", s.x + y * s.r * 0.6, s.y - 2, y * 1.6, -2, { r: s.r / Math.SQRT2, renk: s.renk });
    this.olay("bol");
  }
  birlestir(a, b) {
    const R = Math.min(24, Math.hypot(a.r, b.r));
    this.cisimler = this.cisimler.filter((c) => c !== a && c !== b);
    if (this.tutulan === a || this.tutulan === b) this.tutulan = null;
    const y = this.ekle("slime", (a.x + b.x) / 2, (a.y + b.y) / 2 - 3, (a.vx + b.vx) / 2, -1.5, { r: R, renk: a.r >= b.r ? a.renk : b.renk });
    y.su = 0.35;
    this.parilti(y.x, y.y, 30, "#ffffff", 2.5);
    this.olay("birles");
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
    c.vx = sinirla(c.vx * 0.998, -HIZ_SINIRI, HIZ_SINIRI);
    c.vy = sinirla(c.vy, -HIZ_SINIRI, HIZ_SINIRI);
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
      a.vy = a.vy * 0.96 + 0.05;
      a.vx = a.vx * 0.96 + rast(-0.12, 0.12);
      const x = Math.floor(a.x + a.vx), y = Math.floor(a.y + a.vy);
      if (x < 0 || x >= W) a.vx *= -0.5;
      else if (this.kati(x, y)) { a.vy = rast(-0.5, 0); a.vx += rast(-0.5, 0.5); }
      else { a.x += a.vx; a.y += a.vy; }
      a.omur--;
      const cx = Math.floor(a.x), cy = Math.floor(a.y);
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const nx = cx + i, ny = cy + j;
        if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
        const n = ny * W + nx, t = g[n];
        if (t === SU && a.omur > 0) {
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
    for (const c of once) if (c.n) this.slimeAdim(c); else if (c.tur === "adam") this.adamAdim(c); else if (c.tur === "canavar") this.canavarAdim(c); else this.daireAdim(c);
    this.carpismalar();
    if (this.g < 0) this.tavan();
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
    return !this.oynadi && !this.parcaciklar.length && !this.isiklar.length && !this.alevler.length && !this.simsekler.length && !this.sarsinti && !this.tutulan &&
      this.cisimler.every((c) => (c.tur === "top" || (c.tur === "adam" && this.hareketAz && !c.bayilma && !c.soz)) && !c.yakala && !c.acik && Math.abs(c.vx) + Math.abs(c.vy) < 0.25 && Math.abs(c.w) < 0.02);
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
      c.vy -= su * this.g * (c.tur === "top" ? 2.1 : 0.7);
      const surtme = 1 - su * 0.055;
      c.vx *= surtme; c.vy *= surtme; c.w *= surtme;
      if (!c.islak && Math.hypot(c.vx, c.vy) > 2) {
        this.krater(c.x, c.y + c.r * 0.5, c.r + 1, Math.hypot(c.vx, c.vy), 0, -1);
        this.olay("sicra");
      }
    }
    c.islak = su > 0;
    c.vx = sinirla(c.vx * 0.999, -HIZ_SINIRI, HIZ_SINIRI);
    c.vy = sinirla(c.vy, -HIZ_SINIRI, HIZ_SINIRI);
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
        const kum = t.t !== HARF;
        if (vn < -1.5) this.olay("sek", -vn);
        if (c.firlat && vn < -1.6) c.acilacak = true;
        if (kum && vn < -1.6) this.krater(c.x - t.nx * c.r, c.y - t.ny * c.r, 5, -vn, t.nx, t.ny);
        const sekme = kum ? 0.05 : -vn < 0.5 ? 0 : c.tur === "top" ? 0.68 : 0.3;
        const jn = -vn * (1 + sekme);
        // Temas noktasındaki kayma hızı; dolu disk için tam yuvarlanma payı 1/3.
        const tx = -t.ny, ty = t.nx;
        const kayma = c.vx * tx + c.vy * ty - c.w * c.r;
        const jt = sinirla(-kayma / 3, -(kum ? 0.9 : 0.45) * jn, (kum ? 0.9 : 0.45) * jn);
        c.vx += t.nx * jn + tx * jt;
        c.vy += t.ny * jn + ty * jt;
        c.w -= (2 * jt) / c.r;
        if (kum) { c.vx *= 0.96; c.w *= 0.96; } // Kumda yuvarlanma direnci.
      }
    }
    c.aci += c.w;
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
    if (c.soz && --c.soz.omur <= 0) c.soz = null;
    if (c.morluk && !c.bayilma && ++c.iyiles > 700) { c.morluk--; c.iyiles = 0; }
    if (c.bayilma && --c.bayilma === 0) this.intikam(c);
    c.kirp = c.kirp <= -6 ? rast(100, 280) : c.kirp - 1;
    c.sapka += c.sapkaHiz;
    c.sapkaHiz -= 0.14;
    if (c.sapka <= 0) { c.sapka = 0; c.sapkaHiz = c.sapkaHiz < -1 ? -c.sapkaHiz * 0.35 : 0; }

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
        if (!this.hareketAz) this.adamKarar(c);
        c.vx += (c.yuru * 0.65 - c.vx) * 0.18;
        c.w += -c.aci * 0.05;
        c.w *= 0.78;
        c.adimlar += Math.abs(c.vx) * 0.16;
      } else {
        c.w += -Math.sin(c.aci) * 0.006;
        c.w *= 0.985;
      }
    }
    const su = this.suOrani(c.x, c.y - 4, c.r + 3);
    if (su > 0) {
      c.vy -= su * this.g * 1.7;
      c.vx *= 1 - su * 0.05; c.vy *= 1 - su * 0.06;
      c.w -= Math.sin(c.aci) * 0.02;
    }
    c.vx = sinirla(c.vx * 0.998, -HIZ_SINIRI, HIZ_SINIRI);
    c.vy = sinirla(c.vy, -HIZ_SINIRI, HIZ_SINIRI);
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
          if (t && t.t !== HARF) t = this.temas(d.x, d.y, d.r - 2.2) || this.temas(d.x, d.y, d.r, true); // Ayağı kuma biraz batar.
          if (!t) return;
          degdi = true;
          c.x += t.nx * t.derin;
          c.y += t.ny * t.derin;
          if (sira) c.w += (t.nx * Math.cos(c.aci) + t.ny * Math.sin(c.aci)) * 0.035; // Gövde teması devirir.
          const vn = c.vx * t.nx + c.vy * t.ny;
          if (t.ny < -0.5) {
            if (vn < -1.8) { c.sapkaHiz = Math.min(2.4, -vn * 0.45); if (vn < -5.5) this.incit(c); if (t.t !== HARF) this.krater(d.x, d.y + d.r, 6, -vn, t.nx, t.ny); }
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
      return;
    }
    if (--c.karar > 0) return;
    if (hedef && Math.random() < 0.7) c.yuru = Math.sign(hedef.x - c.x);
    else c.yuru = Math.floor(rast(0, 3)) - 1;
    if (c.yuru) c.yon = c.yuru;
    c.karar = rast(70, 200);
  }

  // Slime yakalanınca top üç kez sallanır, sonra kilitlenir.
  yakalamaAdim(c) {
    c.yakala--;
    if (c.yakala === 130 || c.yakala === 90 || c.yakala === 50) {
      c.vy -= 0.9;
      c.w += c.yakala === 90 ? -0.16 : 0.16;
    }
    if (c.yakala === 0) this.parilti(c.x, c.y - c.r, 26, "#ffffff", 2.4);
  }

  alan(s) {
    let a = 0;
    for (let i = 0, n = s.n; i < n.length; i++) {
      const p = n[i], q = n[(i + 1) % n.length];
      a += p.x * q.y - q.x * p.y;
    }
    return a / 2;
  }
  merkezle(s) {
    let x = 0, y = 0, vx = 0, vy = 0;
    for (const p of s.n) { x += p.x; y += p.y; vx += p.vx; vy += p.vy; }
    const N = s.n.length;
    s.x = x / N; s.y = y / N; s.vx = vx / N; s.vy = vy / N;
  }
  zipla(s, guc = 1) {
    const hedef = this.imlec ? Math.sign(this.imlec.x - s.x) : Math.random() < 0.5 ? -1 : 1;
    s.bakis = hedef || 1;
    for (const p of s.n) {
      p.vy -= (2.7 + (p.y > s.y ? -0.5 : 0.5)) * guc;
      p.vx += s.bakis * rast(0.7, 1.3) * guc;
    }
    this.olay("zip");
    s.ziplama = rast(110, 260);
    s.yerde = 0;
  }

  slimeAdim(s) {
    const N = s.n.length;
    s.yas++;
    if (s.emme) s.emme--;
    if (s.sert > 0 && s.sert < 1) s.sert = Math.max(0, s.sert - 0.0006);
    if (s.su > 0 && Math.random() < 0.05) { // Islak slime damlar ve yavaşça kurur.
      s.su = Math.max(0, s.su - 0.018);
      this.tane(s.x + rast(-0.5, 0.5) * s.r, s.y + s.r + 1, SU);
    }
    const { su, sert } = s;
    s.cekirdek = s.r * (0.5 - su * 0.22 + sert * 0.2);
    const yay = 0.075 * (1 - su * 0.82) + sert * 0.2, sonum = 0.07 * (1 - su * 0.4) + sert * 0.2;
    const en = 1 + su * 0.5, boy = 1 - su * 0.42;
    s.kirp = s.kirp <= -7 ? rast(90, 300) : s.kirp - 1;
    if (s.yerde > 0) s.yerde--;
    if (!this.hareketAz && s !== this.tutulan && --s.ziplama <= 0 && s.yerde && sert < 0.6) this.zipla(s, 1 - su * 0.5);

    // Şekil eşleme: en uygun dönüşü bul, noktaları hedefe çek.
    let a = 0, b = 0;
    for (const p of s.n) {
      const dx = p.x - s.x, dy = p.y - s.y;
      a += dx * p.rx + dy * p.ry;
      b += dy * p.rx - dx * p.ry;
    }
    // Slime hacıyatmaz gibi dik durmak ister.
    const aci = Math.atan2(b, a) * 0.9, cs = Math.cos(aci), sn = Math.sin(aci);
    const basinc = sinirla(s.alan / Math.max(this.alan(s), s.alan * 0.25) - 1, -0.5, 1.5);
    for (const p of s.n) {
      const hx = s.x + p.rx * en * cs - p.ry * boy * sn, hy = s.y + p.rx * en * sn + p.ry * boy * cs;
      p.vx += (hx - p.x) * yay + ((p.x - s.x) / s.r) * basinc * 0.35;
      p.vy += (hy - p.y) * yay + ((p.y - s.y) / s.r) * basinc * 0.35;
      p.vx += (s.vx - p.vx) * sonum;
      p.vy += (s.vy - p.vy) * sonum;
      p.vy += this.g;
      if (p.y >= 0 && this.hucre(Math.floor(p.x), Math.floor(p.y)) === SU) {
        p.vy -= this.g * (sert >= 1 ? 0.5 : 2.2);
        p.vx *= 0.95; p.vy *= 0.94;
        s.yerde = Math.max(s.yerde, 2);
      }
    }
    if (s === this.tutulan && s.tutulanNokta) {
      const g = s.tutulanNokta, k = s.n.indexOf(g);
      for (let i = 0; i < N; i++) {
        const p = s.n[i], uzak = Math.min((i - k + N) % N, (k - i + N) % N);
        const agirlik = uzak <= 2 ? 0.8 - uzak * 0.2 : 0.16;
        p.vx += (sinirla((this.imlec.x - g.x) * 0.28, -6, 6) - p.vx) * agirlik;
        p.vy += (sinirla((this.imlec.y - g.y) * 0.28, -6, 6) - p.vy) * agirlik;
      }
    }

    const hizli = s.n.reduce((e, p) => Math.max(e, Math.hypot(p.vx, p.vy)), 0);
    const alt = Math.min(5, Math.max(1, Math.ceil(hizli / 2)));
    for (let k = 0; k < alt; k++) {
      for (const p of s.n) {
        p.vx = sinirla(p.vx, -HIZ_SINIRI, HIZ_SINIRI);
        p.vy = sinirla(p.vy, -HIZ_SINIRI, HIZ_SINIRI);
        const x = p.x + p.vx / alt, y = p.y + p.vy / alt;
        if (!this.kati(x, y)) { p.x = x; p.y = y; continue; }
        if (p.vy > 0) s.yerde = 6;
        if (sert >= 1 && !s.catla && Math.hypot(s.vx, s.vy) > 3) s.catla = true;
        if (p.vy > 2.2) this.krater(x, y, 3, p.vy, 0, -1);
        if (!this.kati(x, p.y)) { p.x = x; p.vy *= -0.25; p.vx *= 0.72; }
        else if (!this.kati(p.x, y)) { p.y = y; p.vx *= -0.25; p.vy *= 0.8; }
        else { p.vx *= -0.2; p.vy *= -0.2; }
      }
      this.merkezle(s);
      // Çekirdek harflerin içinden geçemez.
      for (let i = 0; i < 4; i++) {
        const t = this.temas(s.x, s.y, s.cekirdek);
        if (!t) break;
        const vn = s.vx * t.nx + s.vy * t.ny;
        for (const p of s.n) {
          p.x += t.nx * t.derin; p.y += t.ny * t.derin;
          if (vn < 0) { p.vx -= t.nx * vn * 1.3; p.vy -= t.ny * vn * 1.3; }
        }
        if (t.ny < -0.5) s.yerde = 6;
        this.merkezle(s);
      }
      // Her nokta çekirdekten görünür kalmalı; yoksa slime harfe takılır.
      for (const p of s.n) {
        const dx = p.x - s.x, dy = p.y - s.y, uz = Math.hypot(dx, dy), ad = Math.ceil(uz * 1.5);
        for (let i = 1; i <= ad; i++) if (this.kati(s.x + (dx * i) / ad, s.y + (dy * i) / ad)) {
          p.x = s.x + (dx * (i - 1)) / ad; p.y = s.y + (dy * (i - 1)) / ad;
          p.vx = p.vx * 0.5 + s.vx * 0.3; p.vy = p.vy * 0.5 + s.vy * 0.3;
          break;
        }
        const enUzak = s.r * 2.4;
        if (uz > enUzak) { p.x = s.x + (dx / uz) * enUzak; p.y = s.y + (dy / uz) * enUzak; }
      }
      this.merkezle(s);
    }
    if (Math.abs(s.vx) > 0.4) s.bakis = Math.sign(s.vx);
    if (s.catla) { s.catla = false; this.kabukKir(s); }
  }

  it(c, vx, vy) {
    if (c.n) { for (const p of c.n) { p.vx += vx; p.vy += vy; } c.vx += vx; c.vy += vy; }
    else { c.vx += vx; c.vy += vy; }
  }

  carpismalar() {
    const l = this.cisimler;
    for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
      const a = l[i], b = l[j];
      if (Math.hypot(a.x - b.x, a.y - b.y) > (a.kap || a.r * 2.4) + (b.kap || b.r * 2.4)) continue;
      const slime = a.n ? a : b.n ? b : null, diger = slime === a ? b : a;
      const av = slime || (a.tur === "canavar" ? a : b.tur === "canavar" ? b : null);
      if (av && this.yakaladiMi(av === a ? b : a, av)) return;
      if (a.hayalet || b.hayalet) continue;
      if (a.n && b.n && a.su > 0.4 && b.su > 0.4 && a.yas > 60 && b.yas > 60 && Math.hypot(a.r, b.r) <= 24 &&
        Math.hypot(a.x - b.x, a.y - b.y) < (a.r + b.r) * 2.25) return this.birlestir(a, b);
      if (slime && slime.su > 0.5 && !diger.n) { // Su birikintisine dönen slime'ın içinden geçilir, yavaşlatır.
        if (Math.hypot(diger.x - slime.x, diger.y - slime.y) < slime.r * 1.4) this.it(diger, -diger.vx * 0.05, -diger.vy * 0.05);
        continue;
      }
      if (slime) this.yumusakCarp(slime, diger);
      if (slime && diger.n) this.yumusakCarp(diger, slime);
      // Katı daireler; slime'da yalnızca çekirdek.
      let g = 0, nx = 0, ny = 0, d = 1;
      for (const p of this.daireler(a)) for (const q of this.daireler(b)) {
        const ra = a.n ? a.cekirdek + 2 : p.r, rb = b.n ? b.cekirdek + 2 : q.r;
        const u = Math.hypot(q.x - p.x, q.y - p.y) || 1e-3;
        if (ra + rb - u > g) { g = ra + rb - u; d = u; nx = q.x - p.x; ny = q.y - p.y; }
      }
      if (g <= 0) continue;
      nx /= d; ny /= d;
      const top = a.m + b.m;
      this.guvenliTasi(a, (-nx * g * b.m) / top, (-ny * g * b.m) / top);
      this.guvenliTasi(b, (nx * g * a.m) / top, (ny * g * a.m) / top);
      const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (vn >= 0) continue;
      const jn = (-(1 + (slime ? 0.75 : vn < -0.5 ? 0.72 : 0)) * vn) / (1 / a.m + 1 / b.m);
      this.it(a, (-nx * jn) / a.m, (-ny * jn) / a.m);
      this.it(b, (nx * jn) / b.m, (ny * jn) / b.m);
      for (const c of [a, b]) if (c.tur === "adam" && vn < -2) {
        c.sapkaHiz = Math.min(2.6, -vn * 0.5);
        if (vn < -3.2) this.incit(c);
      }
      if (!slime && !a.kap && !b.kap) { // Sürtünme dönmeyi birbirine aktarır.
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
  // Slime'ın kenar noktaları karşı cismin dışına itilir, tepkisi ona geri verilir.
  yumusakCarp(s, c) {
    let ix = 0, iy = 0;
    for (const k of this.daireler(c)) for (const p of s.n) {
      const r = c.n ? c.cekirdek + 3 : k.r + 0.8;
      const dx = p.x - k.x, dy = p.y - k.y, d = Math.hypot(dx, dy) || 1e-3;
      if (d >= r) continue;
      const g = r - d, nx = dx / d, ny = dy / d;
      if (!this.kati(p.x + nx * g, p.y + ny * g)) { p.x += nx * g; p.y += ny * g; }
      const vn = (p.vx - c.vx) * nx + (p.vy - c.vy) * ny;
      const it = (vn < 0 ? -vn * 0.6 : 0) + g * 0.12;
      p.vx += nx * it; p.vy += ny * it;
      ix -= nx * it; iy -= ny * it;
    }
    const pay = s.m / s.n.length / c.m;
    if (ix || iy) this.it(c, ix * pay, iy * pay);
  }
  yakaladiMi(top, s) {
    if (top.tur !== "top" || top.icinde || !top.atildi || s === this.tutulan || top === this.tutulan) return false;
    if (Math.hypot(top.x - s.x, top.y - s.y) > top.r + s.r) return false;
    if (Math.hypot(top.vx - s.vx, top.vy - s.vy) < 1.6) return false;
    top.icinde = { tur: s.tur, renk: s.renk, r: s.r, cins: s.cins };
    top.yakala = 170;
    top.atildi = top.firlat = 0;
    this.olay("yakala");
    top.vx *= -0.25; top.vy = -2.2;
    for (const p of s.n || [s, s, s, s]) this.isiklar.push({ x: p.x, y: p.y, vx: (top.x - p.x) * 0.09, vy: (top.y - p.y) * 0.09 - 0.4, omur: 22, renk: "#ffffff" });
    this.parilti(top.x, top.y, 20, "#ee3f73", 2.5);
    this.cisimler = this.cisimler.filter((c) => c !== s);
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
      const dx = c.x - b.x, dy = c.y - b.y, d = Math.hypot(dx, dy) || 1;
      if (d > R * 2) continue;
      const g = ((1 - d / (R * 2)) * 8) / c.m;
      this.it(c, (dx / d) * g, (dy / d) * g - 1);
      if (!c.n) c.w += rast(-0.4, 0.4);
      if (c.tur === "adam" && d < R * 1.4) { this.incit(c); this.incit(c); }
      if (c.n && c.sert >= 1) this.kabukKir(c);
      if (c.tur === "bomba") { c.fitil = Math.min(c.fitil, 9); this.olay("zincir"); } // Zincirleme.
    }
    this.sarsinti = this.hareketAz ? 0 : 4;
    this.parilti(b.x, b.y, 50, "#ffffff", 5);
    this.parilti(b.x, b.y, 40, "#ff7a1a", 4);
  }

  // Cisimlerin kapladığı hücreler; içinde kalan taneler dışarı itilir.
  maskele() {
    const { W, H, maske } = this;
    maske.fill(0);
    this.cisimler.forEach((c, k) => { if (!c.hayalet) this.kapla(c, (n) => { maske[n] = k + 1; }); });
    for (const c of this.cisimler) if (!c.hayalet) this.kapla(c, (n, x, y) => {
      const t = this.izgara[n];
      if (t && c.n && !c.emme && Math.random() < (t === SU ? 0.06 : 0.025) && this.em(c, t)) {
        this.izgara[n] = BOS;
        this.oynadi = true;
        return;
      }
      if (bitkiMi(t)) return;
      if (t < ENKAZ || t === SU) return;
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
    let ust = Infinity, alt = -Infinity;
    for (const p of c.n) { ust = Math.min(ust, p.y); alt = Math.max(alt, p.y); }
    for (let j = Math.max(0, Math.floor(ust)); j <= Math.min(H - 1, alt); j++) {
      const kes = [];
      for (let i = 0; i < c.n.length; i++) {
        const p = c.n[i], q = c.n[(i + 1) % c.n.length], y = j + 0.5;
        if (p.y <= y !== q.y <= y) kes.push(p.x + ((y - p.y) / (q.y - p.y)) * (q.x - p.x));
      }
      kes.sort((a, b) => a - b);
      for (let k = 0; k + 1 < kes.length; k += 2)
        for (let i = Math.max(0, Math.round(kes[k])); i < Math.min(W, Math.round(kes[k + 1])); i++) is(j * W + i, i, j);
    }
  }

  parcacikAdim() {
    const { W, H, izgara, maske } = this, kalan = [];
    for (const p of this.parcaciklar) {
      if (p.serbest) { p.x += p.vx; p.y += p.vy; kalan.push(p); continue; }
      p.vy = Math.min(p.vy + this.g, HIZ_SINIRI);
      p.vx *= 0.995;
      const ad = Math.max(1, Math.ceil(Math.max(Math.abs(p.vx), Math.abs(p.vy))));
      let kondu = false;
      for (let i = 0; i < ad; i++) {
        const x = p.x + p.vx / ad, y = p.y + p.vy / ad;
        const cx = Math.floor(x), cy = Math.floor(y);
        if (cx < 0 || cx >= W) { p.vx *= -0.4; continue; }
        if (cy < 0) {
          if (this.g < 0) { p.y = 0.5; p.vy = 0; break; }
          p.x = x; p.y = y; continue;
        }
        const n = cy * W + cx, engel = cy >= H ? HARF : bitkiMi(izgara[n]) && p.t !== SU ? BOS : izgara[n], cisim = cy < H ? maske[n] : 0;
        if (!engel && !cisim) { p.x = x; p.y = y; continue; }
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
