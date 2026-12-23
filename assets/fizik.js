// Tezgahın fizik motoru. DOM bilmez; birim: 1 hücre, 1 adım = 1/60 saniye.
// Taneler (kum, su, enkaz) ızgarada durur, havadayken serbest parçacıktır.
// Top ve bomba dönen katı daire, slime ise şekil eşlemeli yumuşak cisimdir.

export const BOS = 0, HARF = 1, ENKAZ = 2, SU = 3, KUM = 4; // KUM ve üstü: kum renkleri
export const KUM_RENGI = 3, KUM_TONU = 2;
const YER = 0.16, HIZ_SINIRI = 7, PARCACIK_SINIRI = 7000;
const SINIR = { top: 12, slime: 6, bomba: 5, adam: 1 };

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
    this.sifirla();
  }

  sifirla() {
    this.izgara.set(this.harfler);
    this.cisimler = [];
    this.parcaciklar = []; // {x, y, vx, vy, t}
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
    return t !== BOS && t !== SU;
  }

  // ---- Ekleme ----
  tane(x, y, t, vx = 0, vy = 0) {
    if (this.parcaciklar.length < PARCACIK_SINIRI) this.parcaciklar.push({ x, y, vx, vy, t });
  }
  dok(x, y, tur, renk = 0, adet = 6) {
    for (let i = 0; i < adet; i++) {
      const px = x + rast(-3, 3), py = y + rast(-3, 3);
      if (this.hucre(Math.floor(px), Math.floor(py)) !== BOS) continue;
      const t = tur === "su" ? SU : KUM + renk * KUM_TONU + (Math.random() < 0.3 ? 1 : 0);
      this.tane(px, py, t, rast(-0.35, 0.35), rast(0.2, 0.9));
    }
  }
  ekle(tur, x, y, vx = 0, vy = 0) {
    const ayni = this.cisimler.filter((c) => c.tur === tur);
    if (ayni.length >= SINIR[tur]) this.sil(ayni.find((c) => c !== this.tutulan));
    const c = tur === "slime" ? this.slimeYap(x, y) : tur === "adam" ? {
      tur, x, y, vx, vy, aci: 0, w: 0, r: 7.5, kap: 30, m: 2, yon: 1, yuru: 0, karar: 60, adimlar: 0,
      yerde: 0, vurus: 0, sapka: 0, sapkaHiz: 0, kirp: 120,
    } : {
      tur, x, y, vx, vy, aci: rast(-0.4, 0.4), w: 0, r: tur === "top" ? 9 : 7.5,
      m: tur === "top" ? 1 : 1.6, fitil: 150, icinde: null, yakala: 0, atildi: 0,
    };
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
  slimeYap(x, y) {
    const N = 18, R = 12, n = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      const rx = Math.cos(a) * R, ry = Math.sin(a) * R * (Math.sin(a) > 0 ? 0.72 : 0.95);
      n.push({ x: x + rx, y: y + ry, vx: 0, vy: 0, rx, ry });
    }
    const oy = n.reduce((t, p) => t + p.ry, 0) / N;
    for (const p of n) p.ry -= oy;
    const s = { tur: "slime", x, y, vx: 0, vy: 0, r: R, cekirdek: 6, m: 1.2, n, renk: Math.floor(Math.random() * 3),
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
  birak() {
    const c = this.tutulan;
    this.tutulan = null;
    if (!c) return;
    c.atildi = 180; // Bu süre içinde slime'a çarpan top onu yakalar.
    if (c.n) c.tutulanNokta = null;
  }
  dokun(c) { // Kısa dokunuş: dolu top açılır, slime zıplar, bomba ve boş top seker.
    if (c.tur === "slime") return this.zipla(c, 1.2);
    if (c.tur === "adam") { // Şapkasını atıp zıplar.
      if (c.yerde) c.vy = -2.8;
      c.sapkaHiz = 2.2;
      return;
    }
    if (c.icinde && !c.yakala) return this.serbestBirak(c);
    c.vy -= 2.6;
    c.w += rast(-0.25, 0.25);
  }
  serbestBirak(top) {
    const s = top.icinde;
    top.icinde = null;
    top.yakala = 0;
    top.atildi = 0;
    top.vy -= 1.5;
    this.parilti(top.x, top.y, 40, "#ffffff", 3);
    const yeni = this.ekle("slime", top.x, top.y - top.r - 10, rast(-1, 1), -2.4);
    yeni.renk = s.renk;
  }

  // ---- Zaman adımı ----
  adim() {
    this.zaman++;
    this.oynadi = false;
    if (this.sarsinti) this.sarsinti = this.sarsinti < 0.3 ? 0 : this.sarsinti * 0.86;
    const once = this.cisimler.slice();
    for (const c of once) if (c.n) this.slimeAdim(c); else if (c.tur === "adam") this.adamAdim(c); else this.daireAdim(c);
    this.carpismalar();
    this.maskele();
    this.parcacikAdim();
    this.izgaraAdim();
    this.izgaraAdim();
    for (const i of this.isiklar) { i.x += i.vx; i.y += i.vy; i.vx *= 0.93; i.vy = i.vy * 0.93 + 0.03; i.omur--; }
    this.isiklar = this.isiklar.filter((i) => i.omur > 0);
  }
  get duruyor() {
    return !this.oynadi && !this.parcaciklar.length && !this.isiklar.length && !this.sarsinti && !this.tutulan &&
      this.cisimler.every((c) => (c.tur === "top" || (c.tur === "adam" && this.hareketAz)) && !c.yakala && Math.abs(c.vx) + Math.abs(c.vy) < 0.25 && Math.abs(c.w) < 0.02);
  }

  // Dairenin en derin ızgara teması. Kum yalnızca alttan taşır, yandan ve üstten itilir.
  temas(x, y, r, yalnizHarf) {
    let en = null, derin = 1e-4;
    for (let j = Math.floor(y - r); j <= Math.floor(y + r); j++)
      for (let i = Math.floor(x - r); i <= Math.floor(x + r); i++) {
        const t = this.hucre(i, j);
        if (t === BOS || t === SU || (yalnizHarf && t !== HARF)) continue;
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
        if (t < ENKAZ || i < 0 || i >= this.W || j < 0 || j >= this.H) continue;
        const dx = i + 0.5 - x, dy = j + 0.5 - y;
        if (dx * dx + dy * dy > r * r || Math.random() > 0.55) continue;
        this.izgara[j * this.W + i] = BOS;
        this.tane(i + 0.5, j + 0.5, t, nx * guc * rast(0.1, 0.5) + dx * 0.09 * guc * rast(0.2, 1), ny * guc * rast(0.25, 0.8));
      }
    this.oynadi = true;
  }

  daireAdim(c) {
    if (c.atildi) c.atildi--;
    if (c.tur === "bomba" && c !== this.tutulan && --c.fitil <= 0) return this.patlat(c);
    if (c === this.tutulan) {
      this.cek(c);
      c.w *= 0.95;
    } else c.vy += YER;
    const su = this.suOrani(c.x, c.y, c.r);
    if (su > 0) {
      c.vy -= su * YER * (c.tur === "top" ? 2.1 : 0.7);
      const surtme = 1 - su * 0.055;
      c.vx *= surtme; c.vy *= surtme; c.w *= surtme;
      if (!c.islak && Math.hypot(c.vx, c.vy) > 2) this.krater(c.x, c.y + c.r * 0.5, c.r + 1, Math.hypot(c.vx, c.vy), 0, -1);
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
      c.vy += YER;
      if (c.yerde) {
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
      c.vy -= su * YER * 1.7;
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
            if (vn < -1.8) { c.sapkaHiz = Math.min(2.4, -vn * 0.45); if (t.t !== HARF) this.krater(d.x, d.y + d.r, 6, -vn, t.nx, t.ny); }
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
    s.ziplama = rast(110, 260);
    s.yerde = 0;
  }

  slimeAdim(s) {
    const N = s.n.length;
    s.kirp = s.kirp <= -7 ? rast(90, 300) : s.kirp - 1;
    if (s.yerde > 0) s.yerde--;
    if (!this.hareketAz && s !== this.tutulan && --s.ziplama <= 0 && s.yerde) this.zipla(s);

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
      const hx = s.x + p.rx * cs - p.ry * sn, hy = s.y + p.rx * sn + p.ry * cs;
      p.vx += (hx - p.x) * 0.075 + ((p.x - s.x) / s.r) * basinc * 0.35;
      p.vy += (hy - p.y) * 0.075 + ((p.y - s.y) / s.r) * basinc * 0.35;
      p.vx += (s.vx - p.vx) * 0.07;
      p.vy += (s.vy - p.vy) * 0.07;
      p.vy += YER;
      if (p.y >= 0 && this.hucre(Math.floor(p.x), Math.floor(p.y)) === SU) {
        p.vy -= YER * 2.2;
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
      if (slime && !diger.n && this.yakaladiMi(diger, slime)) return;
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
      for (const c of [a, b]) if (c.tur === "adam" && vn < -2) c.sapkaHiz = Math.min(2.6, -vn * 0.5);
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
    top.icinde = { renk: s.renk };
    top.yakala = 170;
    top.atildi = 0;
    top.vx *= -0.25; top.vy = -2.2;
    for (const p of s.n) this.isiklar.push({ x: p.x, y: p.y, vx: (top.x - p.x) * 0.09, vy: (top.y - p.y) * 0.09 - 0.4, omur: 22, renk: "#ffffff" });
    this.parilti(top.x, top.y, 20, "#ee3f73", 2.5);
    this.cisimler = this.cisimler.filter((c) => c !== s);
    return true;
  }

  patlat(b) {
    const R = 27, { W, H } = this;
    this.cisimler = this.cisimler.filter((c) => c !== b);
    for (let j = Math.max(0, Math.floor(b.y - R)); j < Math.min(H, b.y + R); j++)
      for (let i = Math.max(0, Math.floor(b.x - R)); i < Math.min(W, b.x + R); i++) {
        const t = this.izgara[j * W + i];
        if (!t) continue;
        const dx = i + 0.5 - b.x, dy = j + 0.5 - b.y, d = Math.hypot(dx, dy) || 1;
        if (d > R * (t === HARF ? 0.82 : 1) + rast(-1.5, 1.5)) continue;
        this.izgara[j * W + i] = BOS;
        const g = (1.15 - d / R) * rast(2.5, 5.5);
        this.tane(i + 0.5, j + 0.5, t === HARF ? ENKAZ : t, (dx / d) * g + rast(-0.4, 0.4), (dy / d) * g - rast(0.4, 1.8));
      }
    for (const c of this.cisimler.slice()) {
      const dx = c.x - b.x, dy = c.y - b.y, d = Math.hypot(dx, dy) || 1;
      if (d > R * 2) continue;
      const g = ((1 - d / (R * 2)) * 8) / c.m;
      this.it(c, (dx / d) * g, (dy / d) * g - 1);
      if (!c.n) c.w += rast(-0.4, 0.4);
      if (c.tur === "bomba") c.fitil = Math.min(c.fitil, 9); // Zincirleme.
    }
    this.sarsinti = this.hareketAz ? 0 : 4;
    this.parilti(b.x, b.y, 50, "#ffffff", 5);
    this.parilti(b.x, b.y, 40, "#ff7a1a", 4);
  }

  // Cisimlerin kapladığı hücreler; içinde kalan taneler dışarı itilir.
  maskele() {
    const { W, H, maske } = this;
    maske.fill(0);
    this.cisimler.forEach((c, k) => this.kapla(c, (n) => { maske[n] = k + 1; }));
    for (const c of this.cisimler) this.kapla(c, (n, x, y) => {
      const t = this.izgara[n];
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
      p.vy = Math.min(p.vy + YER, HIZ_SINIRI);
      p.vx *= 0.995;
      const ad = Math.max(1, Math.ceil(Math.max(Math.abs(p.vx), Math.abs(p.vy))));
      let kondu = false;
      for (let i = 0; i < ad; i++) {
        const x = p.x + p.vx / ad, y = p.y + p.vy / ad;
        const cx = Math.floor(x), cy = Math.floor(y);
        if (cx < 0 || cx >= W) { p.vx *= -0.4; continue; }
        if (cy < 0) { p.x = x; p.y = y; continue; }
        const n = cy * W + cx, engel = cy >= H ? HARF : izgara[n], cisim = cy < H ? maske[n] : 0;
        if (!engel && !cisim) { p.x = x; p.y = y; continue; }
        if (cisim) { // Dökülen tane çarptığı cismi iter.
          const c = this.cisimler[cisim - 1];
          if (c) this.it(c, (p.vx * 0.006) / c.m, (p.vy * 0.006) / c.m);
        }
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
    const soldan = Math.random() < 0.5;
    for (let y = H - 1; y >= 0; y--) for (let k = 0; k < W; k++) {
      const x = soldan ? k : W - 1 - k, n = y * W + x, t = g[n];
      if (t <= HARF) continue;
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
