// Hava: gündüz uzadıkça ısınır, herkes erir, sonra yaz yağmuru serinletir. Gece uzadıkça kar fırtınası çıkar.
// d.isi: -1 (dondurucu) ile 1 (kavurucu) arası. Rüzgar, faz değişimleri, buz, kartopu ve sarkıtlar buradadır.
import { BOS, HARF, SU, KUM, BITKI, KAR, BUZ, CAM, bitkiMi } from "./fizik.js";
import { sapkaUc } from "./adam.js";
import { urk } from "./kedi.js";

const rast = (a, b) => a + Math.random() * (b - a);
const sinirla = (v, a, b) => (v < a ? a : v > b ? b : v);
const sec = (l) => l[Math.floor(Math.random() * l.length)];
export const sicak = (d) => sinirla((d.isi - 0.45) / 0.55, 0, 1);
export const soguk = (d) => sinirla((-d.isi - 0.4) / 0.6, 0, 1);
const canli = (c) => c.tur === "adam" || c.tur === "kedi" || (c.tur === "canavar" && !c.hayalet);

export function iklimKur(d) {
  Object.assign(d, { isi: 0, ruzgar: 0, yagmur: 0, sakin: 0, doruk: 0, ruzgarYonu: Math.random() < 0.5 ? -1 : 1, sarkitlar: [], karSayisi: 0, karAtisi: 0 });
}

export function iklimAdim(d) {
  if (d.hareketAz) return;
  sicaklikAdim(d);
  const s = sicak(d), k = soguk(d), z = d.zaman;
  const esinti = 1 + 0.5 * Math.sin(z * 0.011) + 0.45 * Math.sin(z * 0.037 + 1);
  const hedef = d.ruzgarYonu * esinti * (d.yagmur ? 0.45 : k ? 0.12 + k * 0.8 : 0);
  d.ruzgar += (hedef - d.ruzgar) * 0.02;
  if (Math.abs(d.ruzgar) < 0.002) d.ruzgar = 0;
  if (k && z % 900 === 0) d.ruzgarYonu *= -1;
  if (k || d.yagmur) yagis(d, k);
  if (z % 30 === 0) { d.karSayisi = 0; for (const t of d.izgara) if (t === KAR) d.karSayisi++; }
  fazlar(d, s, k);
  sarkitAdim(d, k);
  for (const c of d.cisimler.slice()) {
    if (c.askida) continue;
    if (c.n) slimeHavasi(d, c, s, k);
    else if (canli(c)) canliHavasi(d, c, s, k);
    if (c.tur === "kartopu" || c.tur === "kardan") karCismi(d, c);
    if (d.ruzgar && c !== d.tutulan && !c.hayalet && !c.n) c.vx += (d.ruzgar * (c.tur === "sapka" ? 0.09 : c.yerde ? 0.006 : 0.02) * (c.r / 8)) / Math.max(0.5, c.m);
    if (c.tur === "adam") atkiAdim(d, c, k);
  }
}

function sicaklikAdim(d) {
  if (d.yagmur) {
    d.isi = Math.max(0.05, d.isi - 1 / 700);
    if (--d.yagmur === 0) d.doruk = 0;
    if (Math.random() < 1 / 170) yildirim(d);
    if (d.gece) d.yagmur = Math.min(d.yagmur, 60);
    return;
  }
  if (!d.gece) {
    d.sakin = 0;
    d.isi = Math.min(1, d.isi + (d.isi < 0 ? 1 / 700 : 1 / 5000));
    d.doruk = d.isi === 1 ? d.doruk + 1 : 0;
    if (d.doruk < 1500) return;
    d.yagmur = 780;
    d.ruzgarYonu = Math.random() < 0.5 ? -1 : 1;
    d.olay("yagmur");
    const a = d.cisimler.find((c) => c.tur === "adam" && !c.bayilma);
    if (a) d.soyle(a, "OH BE!", 120);
    return;
  }
  if (d.sakin) { // Fırtına diner, sonra yeniden toplanır.
    d.isi = Math.min(-0.25, d.isi + 1 / 1100);
    d.sakin--;
    return;
  }
  d.isi = Math.max(-1, d.isi - (d.isi > 0 ? 1 / 500 : 1 / 4000));
  d.doruk = d.isi === -1 ? d.doruk + 1 : 0;
  if (d.doruk > 2100) { d.sakin = 1500; d.doruk = 0; }
}

function yagis(d, k) {
  const { W } = d, adet = (n) => Math.floor(n) + (Math.random() < n % 1 ? 1 : 0);
  const sal = (t, vy, kalici) => {
    const oy = -rast(2, 30), x = rast(-0.35, 1.35) * W;
    if (x < 1 || x > W - 1) { // Rüzgarla yandan giren tane
      if (t !== KAR || Math.sign(d.ruzgar) !== (x < 1 ? 1 : -1)) return;
      d.tane(x < 1 ? 1 : W - 1, rast(0, d.H * 0.7), t, d.ruzgar * 2, vy);
    } else d.tane(x, oy, t, d.ruzgar * 2, vy);
    const p = d.parcaciklar[d.parcaciklar.length - 1];
    if (p) { p.yok = !kalici; p.hava = true; }
  };
  if (d.yagmur) for (let i = adet(W / 45); i > 0; i--) sal(SU, rast(4, 6), Math.random() < 0.2);
  else for (let i = adet((k * k * 0.9 + 0.1) * (W / 34)); i > 0; i--) sal(KAR, rast(0.4, 0.9), d.karSayisi < W * 7 && Math.random() < 0.55);
  if (d.zaman % 70 === 0) d.olay("ruzgar", Math.abs(d.ruzgar));
  if (k > 0.5 && d.zaman % 60 === 0) d.olay("firtina");
}

// Buharlaşma, donma, erime. Her adımda ızgaradan rastgele örnek alınır.
function fazlar(d, s, k) {
  const { W, H, izgara: g } = d, isi = d.isi;
  if (isi > -0.5 && isi <= 0.05 && !d.karSayisi && d.zaman % 4) return;
  for (let i = Math.floor(g.length * 0.004); i > 0; i--) {
    const n = Math.floor(Math.random() * g.length), t = g[n];
    if (t <= HARF) continue;
    const x = n % W, y = (n - x) / W, ust = y > 0 ? g[n - W] : BOS;
    if (t === SU) {
      if (isi > 0.05 && ust === BOS && Math.random() < isi * 0.6) {
        g[n] = BOS; d.oynadi = true;
        if (s > 0.2) d.isiklar.push({ x, y, vx: rast(-0.2, 0.2), vy: rast(-1.2, -0.5), omur: rast(30, 60), renk: "#ffffff" });
      } else if (k > 0.25 && (ust === BOS || ust === KAR || ust === BUZ) && buzaKomsu(d, x, y) && !d.maske[n]) { g[n] = BUZ; d.oynadi = true; }
    } else if ((t === KAR || t === BUZ) && isi > -0.3 && (ust !== t || Math.random() < 0.3)) {
      g[n] = Math.random() < (t === BUZ ? 1 : 0.22) ? SU : BOS; d.oynadi = true;
    } else if (t === BITKI && s > 0.9 && Math.random() < 0.002) d.alev(x, y, 0, -0.3); // Kuruyan ot tutuşur.
  }
}
const buzaKomsu = (d, x, y) => Math.random() < 0.02 || [[-1, 0], [1, 0], [0, -1]].some(([i, j]) => { const t = d.hucre(x + i, y + j); return t === BUZ || t === HARF || t === KAR; });

function yildirim(d) {
  const x = rast(0.05, 0.95) * d.W, i = Math.floor(x);
  let y = 0;
  while (y < d.H - 1 && !d.kati(i, y) && !d.maske[y * d.W + i]) y++;
  d.simsekler.push({ x1: x + rast(-30, 30), y1: 0, x2: x, y2: y, omur: 20 });
  d.parilti(x, y, 26, "#ffffff", 3);
  d.dalgalar.push({ x, y, r: 2, son: 44 });
  d.sarsinti = 3;
  d.olay("gok");
  for (const c of d.cisimler.slice()) if (!c.askida && !c.hayalet && Math.hypot(c.x - x, c.y - y) < 24) {
    d.it(c, Math.sign(c.x - x) * 1.6, -3.4 / Math.sqrt(c.m));
    if (c.tur === "adam" && !c.bayilma) { d.incit(c); d.soyle(c, "BZZT!"); c.sarsil = 40; sapkaUc(d, c, 0, -4); }
    if (c.tur === "kedi") urk(d, c, Math.sign(c.x - x) * 3, -4.5);
    if (c.tur === "bomba") c.fitil = Math.min(c.fitil, 12);
  }
  for (let j = -4; j <= 7; j++) for (let u = -4; u <= 4; u++) { // Kum cama döner, bitki tutuşur.
    const cx = i + u, cy = y + j, t = d.hucre(cx, cy);
    if (cx < 0 || cx >= d.W || cy < 0 || cy >= d.H) continue;
    if (t >= KUM && t < BITKI && Math.abs(u) + j * 0.4 < rast(1, 4)) d.izgara[cy * d.W + cx] = CAM;
    else if (bitkiMi(t)) d.alev(cx, cy, rast(-0.3, 0.3), -0.4);
  }
}

// ---- Sarkıtlar: harflerin altında uzar, kopar, düşer ----
function sarkitAdim(d, k) {
  const l = d.sarkitlar;
  if (k > 0.1 && l.length < d.W / 11 && Math.random() < 0.05 * k) {
    const x = Math.floor(rast(1, d.W - 1)), ad = [];
    for (let y = 2; y < d.H - 12; y++) if (d.hucre(x, y) === HARF && d.hucre(x, y + 1) === BOS) ad.push(y + 1);
    if (ad.length && !l.some((s) => Math.abs(s.x - x) < 4)) l.push({ x, y: sec(ad), boy: 0.5, son: rast(4, 12), vy: 0 });
  }
  if (!l.length) return;
  d.sarkitlar = l.filter((s) => {
    if (!s.vy) {
      if (k) s.boy = Math.min(s.son, s.boy + 0.008);
      if (d.hucre(s.x, s.y - 1) !== HARF || d.sarsinti > 2 || (d.isi > -0.35 && Math.random() < 0.01) || (s.boy > 7 && Math.random() < 0.0004)) s.vy = 0.1;
      return true;
    }
    s.vy = Math.min(8, s.vy + d.YER);
    const uc = s.y + s.boy, c = d.cisimler.find((o) => !o.askida && !o.hayalet && !o.n && d.daireler(o).some((q) => Math.hypot(q.x - s.x, q.y - uc) < q.r));
    if (c || d.kati(s.x, uc + s.vy) || uc > d.H) {
      kirinti(d, s.x, Math.min(uc, d.H - 2), Math.ceil(s.boy * 1.6), 1.6);
      if (c && s.vy > 1.5) {
        c.vy += 0.8;
        if (c.buz) buzKir(d, c);
        else if (c.tur === "adam" && !c.bayilma) { d.incit(c); d.soyle(c, "AH!"); }
        else if (c.tur === "kedi") urk(d, c, rast(-2, 2), -3.6);
      }
      d.olay("buzkir");
      return false;
    }
    s.y += s.vy;
    return true;
  });
}
function kirinti(d, x, y, n, hiz) {
  for (let i = 0; i < n; i++) d.tane(x + rast(-2, 2), y + rast(-2, 2), KAR, rast(-hiz, hiz), rast(-hiz * 1.4, 0));
  d.parilti(x, y, n, "#c4e6ff", hiz);
}

// ---- Canlılar ----
function slimeHavasi(d, s, sic, sog) {
  const h = Math.max(0, sic - s.su * 0.6);
  s.erime = (s.erime || 0) + (h - (s.erime || 0)) * 0.012;
  if (!h && s.erime < 0.01) s.erime = 0;
  if (d.ruzgar && s !== d.tutulan) for (const p of s.n) p.vx += d.ruzgar * 0.012;
  if (s.buzlu) {
    if (d.isi > -0.3) { s.buzlu = false; s.sert = 0; s.kalip = null; s.yay.fill(0); }
    else if (s.sert < 1) { s.buzlu = false; s.donuk = -0.6; }
    return;
  }
  s.donuk = usu(d, s, sog);
  if (s.donuk >= 1 && s !== d.tutulan && s.yerde) { s.donuk = 0; s.sert = 1; s.su = 0; s.buzlu = true; d.olay("dondu"); d.parilti(s.x, s.y, 16, "#c4e6ff", 1.6); }
}
// Hareket, ateş ve sokulmak ısıtır.
function usu(d, c, sog) {
  let t = c.donuk || 0;
  if (!sog) return t > 0 ? Math.max(0, t - 0.01) : t;
  if (d.alevler.length && d.alevler.some((a) => Math.hypot(a.x - c.x, a.y - c.y) < 40)) return Math.max(-0.5, t - 0.02);
  const yakin = d.cisimler.some((o) => o !== c && !o.askida && (canli(o) || o.n) && Math.hypot(o.x - c.x, o.y - c.y) < 26);
  return t + sog * 0.0011 * (Math.hypot(c.vx, c.vy) > 0.5 ? 0.5 : 1) * (yakin ? 0.55 : 1);
}
function canliHavasi(d, c, s, k) {
  const islak = d.suOrani(c.x, c.y, c.r) > 0.15;
  c.erime = (c.erime || 0) + ((islak ? 0 : s) - (c.erime || 0)) * (islak ? 0.04 : 0.008);
  if (c.erime < 0.01 && (islak || !s)) c.erime = 0;
  if (c.erime > 0.3 && d.zaman % 9 === 0 && Math.random() < c.erime) d.isiklar.push({ x: c.x + rast(-9, 9), y: c.y - rast(0, 14), vx: 0, vy: 0.4, omur: 22, renk: "#c4e6ff" }); // Ter
  if (c.erime > 0.55) {
    if (!c.eridi) { c.eridi = true; d.olay("erime"); if (c.tur === "adam" && !c.bayilma) d.soyle(c, "ERİYORUM", 130); if (c.tur === "kedi") d.soyle(c, "MIYAV!", 90); }
    c.plan = c.kavga = c.tirnak = c.git = null;
  } else if (c.erime < 0.3) c.eridi = false;
  if (c.tur === "adam" && !c.bayilma && !c.soz && !c.buz) {
    if (s > 0 && s < 0.6 && Math.random() < 0.003) d.soyle(c, sec(["ÇOK SICAK", "SU VER!", "PİŞTİM!"]), 100);
    if (k > 0 && Math.random() < 0.003) d.soyle(c, sec(["BRRR!", "KAR!", "ÜŞÜDÜM!"]), 90);
  }
  if (c.buz) return;
  c.donuk = usu(d, c, k);
  if (c.donuk >= 1 && c.yerde && !c.bayilma && c !== d.tutulan) {
    c.buz = 1400;
    c.plan = c.kavga = c.tirnak = c.git = c.soz = null;
    c.aci = c.w = 0;
    d.parilti(c.x, c.y - 8, 24, "#c4e6ff", 2);
    d.olay("dondu");
  }
}
export function buzKir(d, c) {
  c.buz = 0;
  c.donuk = -0.8; // Bir süre üşümez.
  kirinti(d, c.x, c.y - (c.tur === "adam" ? 14 : 4), 26, 2.2);
  if (!c.yerde || c.vy > -1.6) c.vy = -1.8;
  if (c.tur === "adam") d.soyle(c, "OH!", 70);
  d.olay("buzkir");
}
// Buz kalıbı: kayar, çarpınca kırılır.
export function buzAdim(d, c) {
  if (c.soz && --c.soz.omur <= 0) c.soz = null;
  if (c.atildi) c.atildi--;
  if (c.yerde) c.yerde--;
  if (--c.buz <= 0 || d.isi > -0.3) return buzKir(d, c);
  if (c === d.tutulan) d.cek(c); else c.vy += d.g;
  const su = d.suOrani(c.x, c.y, c.r);
  if (su) { c.vy -= su * d.g * 2; c.vy *= 0.94; }
  if (c.yerde) c.vx *= 0.994;
  c.aci = c.w = 0;
  const L = d.enHizli(c);
  c.vx = sinirla(c.vx, -L, L); c.vy = sinirla(c.vy, -L, L);
  const alt = Math.max(1, Math.ceil(Math.hypot(c.vx, c.vy) / 2.5));
  for (let i = 0; i < alt; i++) {
    c.x += c.vx / alt; c.y += c.vy / alt;
    for (let j = 0; j < 4; j++) {
      let degdi = false;
      for (const q of d.daireler(c)) {
        const t = d.temas(q.x, q.y, q.r);
        if (!t) continue;
        degdi = true;
        c.x += t.nx * t.derin; c.y += t.ny * t.derin;
        if (t.ny < -0.5) c.yerde = 6;
        const vn = c.vx * t.nx + c.vy * t.ny;
        if (vn >= 0) continue;
        c.vx -= t.nx * vn * 1.25; c.vy -= t.ny * vn * 1.25;
        if (vn < -3.6) return buzKir(d, c);
      }
      if (!degdi) break;
    }
  }
}

// ---- Kartopu ve kardan adam ----
function karCismi(d, c) {
  if (c.kir) {
    d.cisimler = d.cisimler.filter((o) => o !== c);
    if (d.tutulan === c) d.tutulan = null;
    return kirinti(d, c.x, c.y, Math.min(110, Math.round(c.r * c.r * (c.tur === "kardan" ? 1.3 : 0.7))), 2);
  }
  if (d.isi > -0.1 && d.zaman % 6 === 0) { // Eriyip suya döner.
    c.r -= 0.05;
    if (Math.random() < 0.6) d.tane(c.x + rast(-3, 3), c.y + c.r, SU);
    if (c.r < 3.5) d.sil(c);
    return;
  }
  if (c.tur === "kardan") { c.w = c.w * 0.8 - Math.sin(c.aci) * 0.05; if (!c.havada) c.vx *= 0.96; return; }
  if (c.r > 12 || Math.abs(c.vx) < 0.25) return; // Yuvarlandıkça kar toplar.
  let al = 0;
  for (let j = 0; j <= c.r + 2 && al < 3; j++) for (const i of [0, -1, 1, -2, 2, -3, 3]) {
    const x = Math.floor(c.x + i), y = Math.floor(c.y + j);
    if (y >= d.H || Math.hypot(i, j) < c.r - 1.5 || d.hucre(x, y) !== KAR || al > 2) continue;
    d.izgara[y * d.W + x] = BOS;
    al++;
  }
  if (al) { c.r = Math.sqrt(c.r * c.r + al * 0.45); c.m = (c.r * c.r) / 70; d.oynadi = true; if (c.r > 9) d.olay("kartopu"); }
}
// İki büyük kartopu üst üste gelirse kardan adam olur.
export function karCarp(d, a, b, vn) {
  const [k, o] = a.tur === "kartopu" ? [a, b] : [b, a];
  if (k.tur !== "kartopu" && k.tur !== "kardan" && o.tur !== "kardan") return false;
  if (k.tur === "kartopu" && o.tur === "kartopu" && k.r > 6 && o.r > 6 && k !== d.tutulan && o !== d.tutulan && Math.abs(k.y - o.y) > 5) {
    const alt = k.y > o.y ? k : o;
    d.cisimler = d.cisimler.filter((c) => c !== k && c !== o);
    d.ekle("kardan", alt.x, alt.y);
    d.parilti(alt.x, alt.y - 10, 30, "#ffffff", 2.4);
    d.olay("kardan");
    return true;
  }
  if (vn > -2.2) return false;
  if (k.tur === "kartopu") k.kir = true;
  for (const c of [a, b]) {
    if (c.tur === "kardan" && vn < -4.5) c.kir = true;
    if (c.buz && vn < -2.6) buzKir(d, c);
    if (c === k || c.buz) continue;
    if (c.tur === "adam" && !c.bayilma) { d.soyle(c, "SOĞUK!", 70); c.sapkaHiz = 2; c.sarsil = 12; }
    if (c.tur === "kedi") urk(d, c, Math.sign(c.x - k.x) * 2.6, -3.8);
  }
  d.olay("sicra");
  return false;
}
// Karda adam kediye ya da imlece kartopu atar.
export function karSavasi(d, c) {
  if (soguk(d) < 0.25 || d.karAtisi > d.zaman || c.sapkasiz || d.karSayisi < d.W) return false;
  const kedi = d.cisimler.filter((o) => o.tur === "kedi" && !o.askida && !o.tirnak && Math.abs(o.x - c.x) > 34 && Math.abs(o.x - c.x) < 150);
  const h = kedi.length ? sec(kedi) : d.imlec;
  if (!h) return false;
  d.karAtisi = d.zaman + rast(420, 800);
  c.yon = Math.sign(h.x - c.x) || 1;
  c.yuru = 0; c.karar = 60;
  const x = c.x + c.yon * 16, y = c.y - 16, T = sinirla(Math.abs(h.x - x) / 3.4, 16, 42);
  d.ekle("kartopu", x, y, sinirla((h.x - x) / T, -6, 6), sinirla((h.y - y - (d.YER * T * T) / 2) / T, -6, 3));
  d.soyle(c, "AL SANA!", 70);
  d.olay("firlat");
  return true;
}
// Atkı: boyna bağlı ip, rüzgarda savrulur.
function atkiAdim(d, c, k) {
  if (!k) { c.atki = null; return; }
  const u = 13 * (1 - 0.6 * (c.erime || 0)), kx = c.x + Math.sin(c.aci) * u, ky = c.y - Math.cos(c.aci) * u + 5;
  c.atki ??= Array.from({ length: 8 }, (_, i) => ({ x: kx, y: ky + i, ox: kx, oy: ky + i }));
  const l = c.atki;
  if (Math.hypot(l[0].x - kx, l[0].y - ky) > 30) for (const p of l) { p.x = p.ox = kx; p.y = p.oy = ky; }
  l.forEach((p, i) => {
    if (!i) { p.x = kx; p.y = ky; return; }
    const vx = (p.x - p.ox) * 0.92, vy = (p.y - p.oy) * 0.92;
    p.ox = p.x; p.oy = p.y;
    p.x += vx + d.ruzgar * 0.32; p.y += vy + 0.09 + Math.sin(d.zaman * 0.28 - i * 0.9) * Math.abs(d.ruzgar) * 0.22;
  });
  for (let t = 0; t < 4; t++) for (let i = 1; i < l.length; i++) {
    const a = l[i - 1], b = l[i], dx = b.x - a.x, dy = b.y - a.y, h = Math.hypot(dx, dy) || 1, f = ((h - 2.2) / h) * (i === 1 ? 1 : 0.5);
    b.x -= dx * f; b.y -= dy * f;
    if (i > 1) { a.x += dx * f; a.y += dy * f; }
  }
}
