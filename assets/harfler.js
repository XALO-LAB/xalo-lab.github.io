// XALO LAB yazısının gizli davranışları. SPOILER: aşağısı sürprizleri anlatır.
// Harf fizik ızgarasında katıdır; hareket ederken eski yerinden silinip yenisine yazılır.
import { BOS, HARF, ENKAZ, SU, KUM, bitkiMi } from "./fizik.js";

const rast = (a, b) => a + Math.random() * (b - a);
const yumusak = (t) => t * t * (3 - 2 * t);
const HARF_SAYISI = 7;
const UC_VURUS = 3, UNUTMA = 260, ONARIM = 780;
const EYLEM = ["pervane", "roket", "mancinik", "delik", "lazer", "ucus", "parti"];

export class Harfler {
  // liste: [{h, x, y, w, b, hucre: [[dx, dy], ...]}]
  constructor(dunya, liste) {
    this.d = dunya;
    this.liste = liste;
    this.sahip = new Uint8Array(dunya.W * dunya.H); // Hücredeki harfin sırası + 1
    this.altin = false;
    this.sifirla();
  }
  sifirla() {
    const { W } = this.d;
    this.sira = [];
    this.hasar = this.final = 0;
    this.ucanlar = [];
    this.d.g = this.d.YER;
    this.sahip.fill(0);
    this.liste.forEach((l, i) => {
      Object.assign(l, { i, vurus: 0, son: -1e9, hop: 0, eylem: null, t: 0, isin: null, canli: null });
      l.yazili = l.hucre.map(([x, y]) => (l.y + y) * W + l.x + x);
      for (const n of l.yazili) this.sahip[n] = i + 1;
    });
  }
  get aktif() {
    return this.final > 0 || this.ucanlar.length > 0 || this.hasar > 0 || this.liste.some((l) => l.eylem || l.hop || l.vurus);
  }
  bul(x, y) {
    x = Math.floor(x); y = Math.floor(y);
    for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]])
      if (this.d.hucre(x + i, y + j) === HARF && x + i >= 0 && x + i < this.d.W && y + j < this.d.H) return this.liste[this.sahip[(y + j) * this.d.W + x + i] - 1];
    return undefined;
  }

  // Her vuruş harfi biraz doldurur. Üçüncüde harfin sırrı açılır.
  vur(l) {
    const d = this.d;
    if (l.eylem) return;
    l.vurus = d.zaman - l.son < UNUTMA ? l.vurus + 1 : 1;
    l.son = d.zaman;
    l.hop = 10;
    d.olay("nota", l.i);
    this.silk(l, 1.9);
    this.sira = l.i === this.sira.length ? [...this.sira, l.i] : l.i === 0 ? [0] : [];
    if (this.sira.length === HARF_SAYISI) {
      this.sira = [];
      this.final = 420;
      this.altin = true;
      d.olay("final");
    }
    if (l.vurus < UC_VURUS) return;
    l.vurus = 0;
    this.baslat(l, EYLEM[l.i]);
  }
  // Klavyeden: aynı harften iki tane varsa sıradakini seçer.
  tus(h) {
    const uygun = this.liste.filter((l) => l.h === h);
    if (!uygun.length) return false;
    this.vur(uygun.find((l) => l.i === this.sira.length) || uygun.find((l) => l.vurus) || uygun[0]);
    return true;
  }
  carp(l) { if (!l.eylem && !l.hop) { l.hop = 10; this.d.olay("nota", l.i); } }
  boyutla() {
    const y = new Uint8Array(this.d.W * this.d.H);
    y.set(this.sahip.subarray(0, y.length));
    this.sahip = y;
  }
  silk(l, guc) { // Harfin üstünde duranları hoplatır.
    const d = this.d, { W } = d;
    for (const c of d.cisimler) if (!c.hayalet && c.x > l.x - c.r && c.x < l.x + l.w + c.r && c.y > l.y - c.r * 2.5 && c.y < l.y + l.b) d.it(c, 0, -guc);
    for (const n of l.yazili) {
      const u = n - W;
      if (u >= 0 && d.izgara[u] !== HARF && d.izgara[u] !== BOS && !bitkiMi(d.izgara[u])) this.firlat(u, rast(-0.4, 0.4), -guc * rast(0.4, 0.9));
    }
  }
  firlat(n, vx, vy) {
    const d = this.d, t = d.izgara[n], onceki = d.parcaciklar.length;
    d.tane((n % d.W) + 0.5, Math.floor(n / d.W) + 0.5, t, vx, vy);
    if (d.parcaciklar.length > onceki) d.izgara[n] = BOS;
  }

  baslat(l, ad) {
    l.eylem = ad;
    l.t = 0;
    l.canli = this.saglam(l);
    l.agiz = [];
    l.taban = l.y + l.b;
    this.d.olay(ad);
    if (ad === "mancinik") l.mil = [0, l.b];
  }
  // Bombanın bozmadığı hücreler; harf eksikse eksik haliyle hareket eder.
  saglam(l) {
    const { W, izgara } = this.d;
    return new Set(l.hucre.filter(([x, y]) => izgara[(l.y + y) * W + l.x + x] === HARF).map(([x, y]) => y * 64 + x));
  }
  yaz(l, dx, dy, aci = 0, mil = [l.w / 2, l.b / 2], hiz = null) {
    const d = this.d, { W, H, izgara, maske } = d, once = new Set(l.yazili);
    for (const n of l.yazili) if (izgara[n] === HARF && this.sahip[n] === l.i + 1) { izgara[n] = BOS; this.sahip[n] = 0; }
    l.yazili = [];
    const itilen = new Map();
    const koy = (x, y) => {
      if (x < 0 || x >= W || y < 0 || y >= H) return;
      const n = y * W + x, t = izgara[n];
      if (t === HARF) return;
      const v = hiz ? hiz(x, y) : [0, 0];
      if (t !== BOS) { if (!bitkiMi(t)) d.tane(x + 0.5, y + 0.5, t, v[0] + rast(-0.3, 0.3), v[1] - rast(0, 0.4)); }
      izgara[n] = HARF;
      this.sahip[n] = l.i + 1;
      l.yazili.push(n);
      if (hiz && maske[n] && !once.has(n)) itilen.set(maske[n], v);
    };
    if (!aci) for (const k of l.canli) koy(l.x + (k % 64) + Math.round(dx), l.y + Math.floor(k / 64) + Math.round(dy));
    else {
      const cs = Math.cos(aci), sn = Math.sin(aci), mx = l.x + mil[0] + dx, my = l.y + mil[1] + dy, R = Math.hypot(l.w, l.b);
      for (let y = Math.floor(my - R); y <= my + R; y++) for (let x = Math.floor(mx - R); x <= mx + R; x++) {
        const a = x + 0.5 - mx, b = y + 0.5 - my;
        const kx = Math.floor(a * cs + b * sn + mil[0]), ky = Math.floor(-a * sn + b * cs + mil[1]);
        if (kx >= 0 && kx < l.w && ky >= 0 && ky < l.b && l.canli.has(ky * 64 + kx)) koy(x, y);
      }
    }
    for (const [m, v] of itilen) { // Çarpan harf cisme kendi hızını verir.
      const c = d.cisimler[m - 1];
      if (c) d.it(c, (v[0] - c.vx) * 0.7, (v[1] - c.vy) * 0.7);
    }
    d.oynadi = true;
  }
  bitir(l) {
    this.yaz(l, 0, 0);
    l.eylem = l.isin = l.canli = null;
  }

  adim() {
    for (const l of this.liste) {
      if (l.vurus && this.d.zaman - l.son > UNUTMA) l.vurus = 0;
      if (l.eylem) { this[l.eylem](l, l.t++); l.hop = 0; continue; }
      if (!l.hop) continue;
      if (!l.canli) l.canli = this.saglam(l);
      l.hop--;
      this.yaz(l, 0, -3 * Math.sin((Math.PI * l.hop) / 10));
      if (!l.hop) l.canli = null;
    }
    if (this.final) this.havaiFisek();
    this.onar();
  }

  // X: pervane gibi döner, önüne geleni savurur.
  pervane(l, t) {
    const S = 320, a = (u) => yumusak(Math.min(1, u / S)) * Math.PI * 8;
    if (t >= S) return this.bitir(l);
    const w = a(t + 1) - a(t), mx = l.x + l.w / 2, my = l.y + l.b / 2;
    this.yaz(l, 0, 0, a(t + 1), undefined, (x, y) => [-(y - my) * w, (x - mx) * w]);
  }
  // A: roket. Kalkar, tepeden kaybolur, geri çakılır.
  roket(l, t) {
    const d = this.d, yol = l.y + l.b + 12;
    if (t < 45) return this.yaz(l, t % 4 < 2 ? 1 : -1, 0), this.egzoz(l, 0, 1);
    if (t < 150) {
      const dy = -yol * ((t - 45) / 105) ** 2.2;
      this.yaz(l, 0, dy, 0, undefined, () => [0, -2.5]);
      return this.egzoz(l, dy, 3);
    }
    if (t < 205) return;
    const u = (t - 205) / 26;
    if (u < 1) return this.yaz(l, 0, -yol * (1 - u * u), 0, undefined, () => [0, 4]);
    this.bitir(l);
    d.sarsinti = d.hareketAz ? 0 : 5;
    d.olay("ez");
    for (const c of d.cisimler) if (!c.hayalet) d.it(c, Math.sign(c.x - l.x - l.w / 2) * 0.7, -2.4);
    for (const h of this.liste) if (h !== l && !h.eylem) { h.hop = 10; this.silk(h, 1.6); }
  }
  egzoz(l, dy, adet) {
    for (const x of [3, l.w - 3]) for (let i = 0; i < adet; i++)
      if (l.taban + dy > 0) this.d.alev(l.x + x + rast(-2, 2), l.taban + dy + 1, rast(-0.4, 0.4), rast(1, 3), rast(14, 34));
  }
  // L: mancınık. Ayağındakileri göğe yollar.
  mancinik(l, t) {
    const aci = (u) => (u < 26 ? 0.1 * yumusak(u / 26) : u < 34 ? 0.1 - 0.95 * ((u - 26) / 8) : u < 50 ? -0.85 : -0.85 * (1 - yumusak(Math.min(1, (u - 50) / 40))));
    if (t >= 90) return this.bitir(l);
    const a = aci(t + 1), w = a - aci(t), mx = l.x, my = l.y + l.b;
    this.yaz(l, 0, 0, a || 1e-6, l.mil, (x, y) => [-(y - my) * w * 1.1, (x - mx) * w * 1.5]);
    if (t === 26) for (const c of this.d.cisimler) if (!c.hayalet && c.x > l.x && c.x < l.x + l.w + c.r && c.y > l.y && c.y < my) { c.vy = -6.5; c.vx += rast(0.2, 1.2); }
  }
  // O: kara delik. Yutar, sonra hepsini geri püskürtür.
  delik(l, t) {
    const d = this.d, { W, H } = d, mx = l.x + l.w / 2, my = l.y + l.b / 2, YUT = 230;
    if (t < YUT) {
      for (let i = 0; i < W * 5; i++) {
        const n = Math.floor(Math.random() * W * H), h = d.izgara[n];
        if (h > HARF && !bitkiMi(h) && Math.hypot((n % W) - mx, n / W - my) < 30 + t * 1.6) this.firlat(n, 0, -0.3);
      }
      const kalan = [];
      for (const p of d.parcaciklar) {
        const dx = mx - p.x, dy = my - p.y, u = Math.hypot(dx, dy) || 1;
        if (u > 40 + t * 1.8) { kalan.push(p); continue; }
        if (u < 5) { l.agiz.push(p.t); continue; }
        p.serbest = true; // Harflerin içinden süzülür.
        const g = 0.1 + 5 / (u + 8);
        p.vx = p.vx * 0.94 + (dx / u) * g - (dy / u) * g * 0.75;
        p.vy = p.vy * 0.94 + (dy / u) * g + (dx / u) * g * 0.75;
        kalan.push(p);
      }
      d.parcaciklar = kalan;
      for (const c of d.cisimler) {
        const dx = mx - c.x, dy = my - c.y, u = Math.hypot(dx, dy) || 1;
        if (u < 130 && c !== d.tutulan) d.it(c, (dx / u) * 0.16, (dy / u) * 0.2);
        if (c.tur === "adam" && t === 40) d.soyle(c, "AAAA!", 120);
      }
      return;
    }
    if (t === YUT) {
      for (const p of d.parcaciklar) p.serbest = false;
      l.pay = Math.ceil(l.agiz.length / 90) || 1;
      for (const c of d.cisimler) if (Math.hypot(c.x - mx, c.y - my) < 60) d.it(c, Math.sign(c.x - mx) * 2.5, -3);
      d.sarsinti = d.hareketAz ? 0 : 4;
      d.olay("patla");
    }
    for (let i = 0; i < l.pay && l.agiz.length; i++) d.tane(mx + rast(-4, 4), l.y - 2, l.agiz.pop(), rast(-2.4, 2.4), rast(-6, -3.5));
    if (!l.agiz.length) this.bitir(l);
  }
  // L: lazer. Duvarlardan ve harflerden seker; suyu kaynatır, bitkiyi yakar.
  lazer(l, t) {
    const d = this.d, { W, H } = d, S = 260;
    if (t >= S) return this.bitir(l);
    const a = -1.25 + Math.sin((t / S) * Math.PI) * 1.05;
    let x = l.x + 3, y = l.y - 1.5, vx = Math.cos(a) * 0.5, vy = Math.sin(a) * 0.5, sekme = 0;
    const yol = [[x, y]];
    if (t < 30) { l.isin = null; if (t % 3 === 0) d.parilti(x, y, 3, "#ee3f73", 1); return; }
    for (let i = 0; i < 1800 && sekme < 6; i++) {
      const nx = x + vx, ny = y + vy, cx = Math.floor(nx), cy = Math.floor(ny);
      const duvar = (p, q) => p < 0 || p >= W || q < 0 || q >= H || d.izgara[q * W + p] === HARF;
      if (duvar(cx, cy)) {
        const yan = duvar(cx, Math.floor(y)), dik = duvar(Math.floor(x), cy);
        if (yan || !dik) vx = -vx;
        if (dik || !yan) vy = -vy;
        yol.push([x, y]);
        sekme++;
        if (t % 4 === 0) d.parilti(x, y, 2, "#ffffff", 1.4);
        continue;
      }
      x = nx; y = ny;
      const n = cy * W + cx, h = d.izgara[n];
      if (h === SU) { d.izgara[n] = BOS; d.isiklar.push({ x, y, vx: rast(-0.2, 0.2), vy: rast(-1, -0.5), omur: 30, renk: "#ffffff" }); d.olay("buhar"); }
      else if (bitkiMi(h)) { d.izgara[n] = BOS; d.alev(x, y, 0, -0.3); d.olay("yangin"); }
      else if (h > HARF && Math.random() < 0.08) this.firlat(n, rast(-1, 1), rast(-2, -0.6));
      const c = d.maske[n] && d.cisimler[d.maske[n] - 1];
      if (!c || t % 6) continue;
      if (c.tur === "bomba") c.fitil = Math.min(c.fitil, 10);
      if (c.n) c.su = Math.max(0, c.su - 0.05);
      if (c.tur === "adam" && !c.bayilma && !c.soz) { d.soyle(c, "SICAK!"); c.sapkaHiz = 2; }
      if (c.yerde) d.it(c, 0, -1.6);
    }
    yol.push([x, y]);
    l.isin = yol;
  }
  // A: ters döner, dünya ağırlığını kaybeder.
  ucus(l, t) {
    const d = this.d, S = 380;
    if (t >= S) { d.g = d.YER; return this.bitir(l); }
    const a = Math.PI * (t < 24 ? yumusak(t / 24) : t > S - 24 ? yumusak((S - t) / 24) : 1);
    if (t <= 24 || t >= S - 24) this.yaz(l, 0, 0, a || 1e-6);
    d.g = t < 24 ? d.YER : t > S - 24 ? d.YER : -0.045;
    if (t === 24) for (const c of d.cisimler) { d.it(c, rast(-0.4, 0.4), -0.8); if (!c.n) c.w += rast(-0.05, 0.05); if (c.tur === "adam" && !c.bayilma) d.soyle(c, "UÇUYORUM!", 150); }
  }
  // B: hoparlör. Herkes ritme uyar.
  parti(l, t) {
    const d = this.d;
    if (t >= 540) return this.bitir(l);
    if (t % 30) return;
    d.olay("bas", t / 30);
    this.liste.forEach((h) => { if (!h.eylem && (h.i + t / 30) % 2 === 0) { h.hop = 10; this.silk(h, 1.2); } });
    for (const c of d.cisimler) {
      if (c.hayalet || c.bayilma || c === d.tutulan) continue;
      d.it(c, (t / 30) % 2 ? 0.5 : -0.5, c.n ? -1.7 : -2);
      if (c.tur === "adam") { c.yon *= -1; c.sapkaHiz = 1.5; if (t === 60) d.soyle(c, "OLEY!", 90); }
    }
  }
  havaiFisek() {
    const d = this.d;
    if (--this.final % 24 || !this.final) return;
    const x = rast(0.1, 0.9) * d.W, y = rast(0.08, 0.5) * d.H, renk = ["#ee3f73", "#ffffff", "#ff7a1a", "#2c6bed", "#3fcf6e"][Math.floor(rast(0, 5))];
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * Math.PI * 2, h = i % 2 ? 3.4 : 2.1;
      d.isiklar.push({ x, y, vx: Math.cos(a) * h, vy: Math.sin(a) * h, omur: rast(24, 46), renk: i % 2 ? renk : "#ffffff" });
    }
    for (let i = 0; i < 16; i++) if (y > 0 && d.hucre(Math.floor(x), Math.floor(y)) !== HARF) d.tane(x, y, KUM + Math.floor(rast(0, 6)), rast(-2, 2), rast(-2, 0.5));
    this.liste.forEach((h) => { if (!h.eylem && Math.random() < 0.4) h.hop = 10; });
    d.olay("fisek");
  }

  // Bombadan bir süre sonra enkaz kendi kendine harflere geri uçar.
  bozuldu() {
    this.hasar = ONARIM;
    this.kopar();
  }
  // Gövdeden kopan parça bütün halde düşer, yere çarpınca dağılır.
  kopar() {
    const d = this.d, { W, izgara } = d;
    for (const l of this.liste) {
      if (l.eylem || l.hop) continue;
      const kalan = this.saglam(l), parcalar = [];
      while (kalan.size) {
        const [ilk] = kalan, p = [ilk];
        kalan.delete(ilk);
        for (let i = 0; i < p.length; i++) for (const k of [1, -1, 64, -64, 65, 63, -65, -63]) if (kalan.delete(p[i] + k)) p.push(p[i] + k);
        parcalar.push(p);
      }
      parcalar.sort((a, b) => b.length - a.length);
      for (const p of parcalar.slice(1)) {
        const vx = rast(-0.5, 0.5), vy = rast(-0.6, 0);
        for (const k of p) {
          const x = l.x + (k & 63), y = l.y + (k >> 6);
          izgara[y * W + x] = BOS;
          d.tane(x + 0.5, y + 0.5, ENKAZ, vx, vy);
        }
      }
    }
  }
  onar() {
    const d = this.d, { W, izgara } = d;
    if (this.hasar > 1) this.hasar--;
    else if (this.hasar === 1 && this.ucanlar.length < 60) {
      const eksik = [], bekleyen = new Set(this.ucanlar.map((u) => u.n));
      for (const l of this.liste) if (!l.eylem && !l.hop) for (const [x, y] of l.hucre) {
        const n = (l.y + y) * W + l.x + x;
        if (izgara[n] !== HARF && !bekleyen.has(n)) eksik.push([n, l.i]);
      }
      if (!eksik.length) { if (!this.ucanlar.length && !this.liste.some((l) => l.eylem || l.hop)) this.hasar = 0; }
      else {
        if (!this.ucanlar.length) d.olay("onarim");
        for (let k = 0; k < 5 && eksik.length; k++) {
          const [n, i] = eksik.splice(Math.floor(Math.random() * eksik.length), 1)[0];
          let m = -1;
          for (let a = 0, b = Math.floor(Math.random() * izgara.length); a < izgara.length; a += 1) { const z = (a + b) % izgara.length; if (izgara[z] === ENKAZ) { m = z; break; } }
          if (m >= 0) izgara[m] = BOS;
          this.ucanlar.push({ n, i, x: m >= 0 ? m % W : rast(0, W), y: m >= 0 ? Math.floor(m / W) : -5, t: 0 });
        }
      }
    }
    this.ucanlar = this.ucanlar.filter((u) => {
      const hx = u.n % W, hy = Math.floor(u.n / W);
      u.t = Math.min(1, u.t + 0.03);
      u.x += (hx - u.x) * u.t * 0.3;
      u.y += (hy - u.y) * u.t * 0.3;
      if (Math.hypot(hx - u.x, hy - u.y) > 0.7 && u.t < 1) return true;
      const l = this.liste[u.i];
      if (l.eylem || l.hop) return true;
      if (izgara[u.n] !== BOS && izgara[u.n] !== HARF) this.firlat(u.n, 0, -0.5);
      izgara[u.n] = HARF;
      this.sahip[u.n] = u.i + 1;
      l.yazili.push(u.n);
      d.oynadi = true;
      return false;
    });
  }

  // Pencere sürüklenince içindekiler çalkalanır.
  calkala(dx, dy) {
    const d = this.d, vx = Math.max(-3, Math.min(3, -dx * 0.05)), vy = Math.max(-3, Math.min(3, -dy * 0.05));
    for (const c of d.cisimler) d.it(c, vx, vy);
    for (const p of d.parcaciklar) { p.vx += vx; p.vy += vy; }
    for (let i = 0; i < 500; i++) {
      const n = Math.floor(Math.random() * d.izgara.length), t = d.izgara[n];
      if (t > HARF && !bitkiMi(t)) this.firlat(n, vx * rast(0.5, 1.2), vy - rast(0, 0.8));
    }
    d.olay("salla");
  }
}
