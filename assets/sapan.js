// Sapan: yuvasına konan cismi ya da maddeyi gerip fırlatır. Direğinden tutulunca taşınır.
import { BOS, HARF, SU, KUM, TOHUM, KUM_TONU } from "./fizik.js";

const rast = (a, b) => a + Math.random() * (b - a);
export const BOY = 27, EN_UZUN = 46, SAPAN_HIZI = 12;
const ADET = { kum: 150, su: 150, tohum: 30, ates: 60 };

export class Sapan {
  constructor(d, x, y) {
    Object.assign(this, { d, x, y, vy: 0, yuk: null, cekiliyor: false, tasiniyor: false, ucus: null });
    this.p = { x, y: y - BOY + 3, vx: 0, vy: 0 }; // Yuva: lastiğin ortası
  }
  get dinlenme() { return { x: this.x, y: this.y - BOY + 3 }; }
  get gerginlik() { const o = this.dinlenme; return Math.hypot(o.x - this.p.x, o.y - this.p.y); }
  get aktif() { return this.cekiliyor || this.tasiniyor || !!this.ucus || Math.abs(this.p.vx) + Math.abs(this.p.vy) + this.gerginlik + Math.abs(this.vy) > 0.3; }
  yuvada(x, y, pay = 10) { return Math.hypot(x - this.p.x, y - this.p.y) < pay; }
  direkte(x, y) { return Math.abs(x - this.x) < 6 && y > this.y - BOY + 8 && y < this.y + 2; }

  yukle(c) {
    if (this.yuk) return false;
    this.yuk = { c };
    c.askida = true;
    if (this.d.tutulan === c) this.d.tutulan = null;
    if (c.n) c.tutulanNokta = null;
    if (c.tur === "adam" && !c.bayilma) this.d.soyle(c, "HAYIR!", 90);
    if (c.tur === "kedi") this.d.soyle(c, "MIYAV!", 90);
    return true;
  }
  maddeYukle(mal, renk) { if (!this.yuk) this.yuk = { mal, renk }; }
  get yaricap() { const c = this.yuk?.c; return !c ? 5 : c.tur === "adam" ? 8 : c.r; }

  cek() {
    const { d } = this, o = this.dinlenme, r = this.yaricap * 0.85;
    let dx = d.imlec.x - o.x, dy = d.imlec.y - o.y;
    const u = Math.hypot(dx, dy) || 1, k = Math.min(1, EN_UZUN / u);
    dx *= k; dy *= k;
    // Duvara ve zemine dayanınca lastik yüzey boyunca kayar; kum engel değildir.
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy)));
    let hx = o.x, hy = o.y;
    for (let i = 0; i < n; i++) {
      if (!this.engel(hx + dx / n, hy, r)) hx += dx / n;
      if (!this.engel(hx, hy + dy / n, r)) hy += dy / n;
    }
    this.p.x += (hx - this.p.x) * 0.6; this.p.y += (hy - this.p.y) * 0.6;
    this.p.vx = this.p.vy = 0;
  }
  engel(x, y, r) {
    for (let a = 0; a < 12; a++) if (this.d.hucre(Math.floor(x + Math.cos(a * 0.5236) * r), Math.floor(y + Math.sin(a * 0.5236) * r)) === HARF) return true;
    return false;
  }
  hiz() {
    const o = this.dinlenme, k = SAPAN_HIZI / EN_UZUN;
    return { x: (o.x - this.p.x) * k, y: (o.y - this.p.y) * k };
  }
  // Uçuş yolu, atıştaki hesabın aynısı.
  yol() {
    if (!this.cekiliyor || this.gerginlik < 6) return [];
    const { d } = this, v = this.hiz(), l = [], kayip = this.yuk?.mal ? 0.995 : 0.999, r = this.yuk?.mal ? 1 : this.yaricap * 0.7;
    let { x, y } = this.dinlenme, u = 0;
    for (let i = 1; i < 130; i++) {
      v.y = Math.min(SAPAN_HIZI, v.y + d.g); v.x *= kayip;
      x += v.x; y += v.y;
      if (d.kati(x, y) || d.kati(x + Math.sign(v.x) * r, y) || d.kati(x, y + Math.sign(v.y) * r)) break;
      const h = Math.hypot(v.x, v.y); // Noktalar eşit aralıklı
      for (u += h; u >= 7; u -= 7) l.push([x - (v.x * (u - 7)) / h, y - (v.y * (u - 7)) / h]);
    }
    return l;
  }
  birak() {
    this.cekiliyor = false;
    if (!this.yuk || this.gerginlik < 6) return; // Az çekildiyse yük yuvada bekler.
    this.ucus = this.hiz();
  }
  atesle() {
    const { d, yuk } = this, v = this.ucus, h = Math.hypot(v.x, v.y);
    this.ucus = this.yuk = null;
    this.p.vx = v.x * 0.8; this.p.vy = v.y * 0.8;
    d.olay("sapan", h);
    if (yuk.c) {
      const c = yuk.c;
      c.askida = false;
      if (!d.cisimler.includes(c)) return;
      d.it(c, v.x - c.vx, v.y - c.vy);
      c.hizli = 240; // Sapandan çıkan cisim daha hızlı uçabilir.
      c.atildi = 240;
      if (c.tur === "top" && h > 3) c.firlat = 240;
      if (c.tur === "bomba" && h > 4) { c.darbe = true; c.fitil = 260; } // Çarpınca patlar.
      if (!c.n) c.w = rast(0.1, 0.25) * Math.sign(v.x || 1);
      if (c.tur === "adam" && !c.bayilma) d.soyle(c, "UÇUYORUM!", 110);
      return;
    }
    const o = this.dinlenme;
    for (let i = 0; i < ADET[yuk.mal]; i++) {
      const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 5, k = rast(0.93, 1.05);
      const x = o.x + Math.cos(a) * r, y = o.y + Math.sin(a) * r, vx = v.x * k + rast(-0.25, 0.25), vy = v.y * k + rast(-0.25, 0.25);
      if (d.hucre(Math.floor(x), Math.floor(y)) !== BOS) continue;
      if (yuk.mal === "ates") { d.alev(x, y, vx, vy, rast(90, 170)); const s = d.alevler.at(-1); if (s) s.ucar = 90; }
      else d.tane(x, y, yuk.mal === "su" ? SU : yuk.mal === "tohum" ? TOHUM : KUM + yuk.renk * KUM_TONU + (Math.random() < 0.3 ? 1 : 0), vx, vy);
    }
  }
  adim() {
    const { d, p } = this;
    if (this.yuk?.c && !d.cisimler.includes(this.yuk.c)) this.yuk = this.ucus = null;
    const ex = this.x, ey = this.y;
    if (this.tasiniyor && d.imlec) {
      this.x = Math.max(12, Math.min(d.W - 12, d.imlec.x + this.tutX));
      this.y = Math.max(BOY + 4, Math.min(d.H, d.imlec.y + this.tutY));
      this.vy = 0;
    } else {
      const bos = (y) => y < d.H && ![-3, 0, 3].some((k) => d.kati(this.x + k, y));
      this.y = Math.round(this.y);
      this.vy = Math.min(6, this.vy + d.YER);
      for (let i = 0; i < this.vy && this.vy; i++) if (bos(this.y)) this.y = Math.min(d.H, this.y + 1); else { this.vy = 0; break; }
      for (let i = 0; i < 40 && !this.vy && !bos(this.y - 1); i++) this.y--; // Altında kum birikirse yükselir.
    }
    p.x += this.x - ex; p.y += this.y - ey;
    const o = this.dinlenme;
    if (this.cekiliyor && d.imlec) this.cek();
    else if (this.ucus) {
      p.x += this.ucus.x; p.y += this.ucus.y;
      if ((o.x - p.x) * this.ucus.x + (o.y - p.y) * this.ucus.y <= 0) {
        p.x = o.x; p.y = o.y;
        this.otur();
        this.atesle();
      }
    } else { // Boşalan lastik titreyerek durulur.
      p.vx = (p.vx + (o.x - p.x) * 0.45) * 0.82; p.vy = (p.vy + (o.y - p.y) * 0.45) * 0.82;
      p.x += p.vx; p.y += p.vy;
    }
    this.otur();
  }
  otur() { // Yük yuvayla birlikte gider.
    const c = this.yuk?.c;
    if (!c) return;
    this.d.tasi(c, this.p.x - c.x, this.p.y + (c.tur === "adam" ? 8 : 0) - c.y);
    c.vx = c.vy = c.w = 0;
    if (c.n) for (const q of c.n) q.vx = q.vy = 0;
    if (c.tur === "adam") c.aci = 0;
    c.hucreler = null;
  }
}
