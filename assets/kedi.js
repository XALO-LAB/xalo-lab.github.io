// İki kedi: gezer, oturur, uyur; yakınına gelene tıslar, gitmezse pati atar.
// Birbirleriyle takılır, kovalamaca oynar, kavga eder; arada sahiplerinin yüzüne atlarlar.
import { sapkaUc } from "./adam.js";

const rast = (a, b) => a + Math.random() * (b - a);
const sinirla = (v, a, b) => (v < a ? a : v > b ? b : v);
const GORUS = 32, BOGUM = 8;

export function kediYap(x, y, vx, vy, renk = "turuncu") {
  return { tur: "kedi", x, y, vx, vy, aci: 0, w: 0, r: 7, m: 1.1, bakis: 1, durum: "otur", sure: 90, adimlar: 0, yerde: 0, kirp: 100, soz: null,
    renk, plan: null, tirnak: null, kavga: null, kabar: 0,
    alisti: new Map(), hedef: null, kuyruk: Array.from({ length: BOGUM }, (_, i) => ({ x: x - 8 - i * 2, y, ox: x - 8 - i * 2, oy: y })) };
}
function gec(c, durum, sure) { c.durum = durum; c.sure = sure; }
function yakindaki(d, c) { // Alışmadığı en yakın şey; boştaki el de sayılır.
  let en = null, enU = GORUS;
  for (const o of d.cisimler) {
    if (o === c || o.askida || o.tur === "kedi" || (c.alisti.get(o) || 0) > d.zaman) continue;
    const u = Math.hypot(o.x - c.x, (o.tur === "adam" ? o.y - 8 : o.y) - c.y) - (o.n ? 6 : 0);
    if (u < enU) { enU = u; en = o; }
  }
  const e = d.imlec;
  if (!en && e && !d.tutulan && Math.hypot(e.x - c.x, e.y - c.y) < 17 && (c.alisti.get("el") || 0) < d.zaman) en = "el";
  return en;
}
const yer = (d, o) => (o === "el" ? d.imlec : o);
export function miyavla(d, c) {
  if (c.soz && c.soz.metin === "MIYAV!") return;
  d.soyle(c, "MIYAV!", 60);
  d.olay("miyav");
}
export function urk(d, c, vx, vy) { // Yandı, ıslandı, patladı.
  miyavla(d, c);
  c.plan = c.kavga = c.tirnak = null;
  gec(c, "kos", 90);
  c.vx = vx; c.vy = vy;
  c.yerde = 0;
}

// ---- Planlar: birkaç saniye süren işler ----
const oteki = (d, c) => d.cisimler.find((o) => o !== c && o.tur === "kedi" && !o.askida && o !== d.tutulan && !o.kavga && !o.tirnak && !o.buz);
const basY = (o) => (o.tur === "adam" ? o.y - 15 : o.y);
function sicra(c, dx, dy) { // Hedefe varacak kadar zıplar.
  c.vy = -sinirla(3.2 + Math.max(0, -dy) * 0.045, 3.2, 6);
  c.vx = sinirla(dx / 26, -3.2, 3.2);
  c.yerde = 0;
}
function planla(d, c, tur, o, t) { c.plan = { tur, o, t }; c.hedef = null; }
function planAdim(d, c) {
  const { plan: p } = c, o = p.o, h = o === "el" ? d.imlec : o;
  if (--p.t <= 0 || !h || (o !== "el" && (!d.cisimler.includes(o) || o.askida)) || o.bayilma) { c.plan = null; return gec(c, "otur", 40); }
  const dx = h.x - c.x, dy = basY(h) - c.y, u = Math.abs(dx);
  c.bakis = Math.sign(dx) || 1;
  c.sure = 5;
  if (p.tur === "saldir") {
    c.durum = u > 60 || p.t % 90 < 60 ? "kos" : "pusu"; // Yaklaşınca sinip bekler.
    if (u < 34) { sicra(c, dx * 1.5, dy); d.olay("miyav"); }
  } else if (p.tur === "takil") {
    if (u > 19) { c.durum = "yuru"; return; }
    c.plan = null;
    o.plan = null;
    const uyku = Math.random() < 0.4;
    gec(c, uyku ? "uyu" : "otur", 420); gec(o, uyku ? "uyu" : "otur", 420);
    o.bakis = c.bakis = uyku ? c.bakis : c.bakis;
    d.parilti((c.x + o.x) / 2, c.y - 16, 10, "#ff9ec4", 1);
    d.olay("mir");
  } else if (p.tur === "kovala") {
    c.durum = "kos";
    if (o.tur === "kedi" && o.yerde && !o.plan) { o.bakis = Math.sign(o.x - c.x) || 1; if (o.x < 16 || o.x > d.W - 16) { o.vy = -4.4; o.vx = -o.bakis * 3; } gec(o, "kos", 30); }
    if (u < 26 && dy > -60) {
      sicra(c, dx * 1.2, dy);
      if (o !== "el" && u < 20) {
        d.it(o, (c.bakis * 2.4) / Math.sqrt(o.m), -2.2 / Math.sqrt(o.m));
        d.olay("pati");
        c.plan = null;
      }
    }
  } else if (p.tur === "kavga") {
    if (u > 26) { c.durum = "yuru"; return; }
    c.plan = null;
    for (const [a, b] of [[c, o], [o, c]]) { // Önce kabarıp bakışırlar.
      a.plan = null; a.tirnak = null;
      a.kavga = { o: b, t: 0, bas: a === c };
      a.bakis = Math.sign(b.x - a.x) || 1;
      gec(a, "tisla", 400);
    }
    d.olay("tis");
    d.duyur("kavga", c.x, c.y, c);
  }
}
// Kavga: ortak bir merkezin çevresinde yuvarlanan iki gövde. Çarptıklarını da savururlar.
function kavgaAdim(d, c) {
  const k = c.kavga, o = k.o;
  if (!d.cisimler.includes(o) || o.askida || o === d.tutulan || !o.kavga) { c.kavga = null; return gec(c, "kos", 60); }
  k.t++;
  if (k.t < 55) { c.vx *= 0.8; c.vy += d.g; return; }
  if (!k.bas) return;
  if (k.t === 55) { k.mx = (c.x + o.x) / 2; k.my = c.y - 3; k.vx = rast(-0.8, 0.8); k.vy = -2.6; k.a = 0; }
  k.vy += d.g;
  k.mx = (c.x + o.x) / 2 + k.vx; k.my = (c.y + o.y) / 2 + k.vy;
  if (c.yerde || o.yerde) { k.vy = -rast(0.8, 2.4); k.vx = rast(-1.6, 1.6); c.yerde = o.yerde = 0; }
  k.a += 0.38;
  for (const [a, f] of [[c, 0], [o, Math.PI]]) {
    const tx = k.mx + Math.cos(k.a + f) * 7, ty = k.my + Math.sin(k.a + f) * 6;
    a.vx = sinirla((tx - a.x) * 0.6, -6, 6); a.vy = sinirla((ty - a.y) * 0.6, -6, 6);
    a.aci += 0.38;
    a.durum = "tisla"; a.kabar = 20;
  }
  if (k.t % 3 === 0) d.isiklar.push({ x: k.mx + rast(-9, 9), y: k.my + rast(-8, 8), vx: rast(-1.4, 1.4), vy: rast(-1.8, 0.2), omur: rast(14, 32), renk: ["#ff8a1f", "#9aa3b5", "#ffffff"][Math.floor(rast(0, 3))] });
  if (k.t % 24 === 0) { d.olay("kavga"); d.krater(k.mx, k.my + 12, 6, 2, 0, -1); }
  const araya = d.cisimler.find((a) => a.tur === "adam" && !a.bayilma && Math.abs(a.x - k.mx) < 20 && Math.abs(a.y - k.my) < 26);
  if (k.t < (araya ? 100 : 210)) return;
  if (araya) d.soyle(araya, "YETER!", 80);
  const yon = Math.random() < 0.5 ? 1 : -1;
  for (const [a, y] of [[c, yon], [o, -yon]]) {
    a.kavga = null;
    a.vx = y * 3.2; a.vy = -3.4; a.bakis = y;
    gec(a, a === c ? "kos" : "otur", a === c ? 120 : 160);
  }
  d.kediSon = d.zaman + 900;
  d.parilti(k.mx, k.my, 20, "#ffffff", 3);
}
const cizik = (d, o) => (o.morluk < 5 ? d.incit(o) : d.olay("vur")); // Kediler sahiplerini bayıltmaz.
// Sahibin kafasına tutunur, tırmalar, sonra atlar.
function tirnakAdim(d, c) {
  const k = c.tirnak, o = k.o;
  if (--k.t <= 0 || !d.cisimler.includes(o) || o.askida || o.bayilma) {
    c.tirnak = null;
    c.vx = -(o.yon || 1) * 2.8; c.vy = -3.2;
    gec(c, "kos", 110);
    if (!o.askida && !o.bayilma) { o.yuru = 0; d.soyle(o, "OF!", 60); }
    return;
  }
  const tx = o.x + Math.sin(o.aci) * 18 + Math.sin(d.zaman * 0.5) * 2, ty = o.y - Math.cos(o.aci) * 20;
  c.vx = sinirla((tx - c.x) * 0.5 + o.vx, -7, 7); c.vy = sinirla((ty - c.y) * 0.5 + o.vy, -7, 7);
  d.it(o, (c.x - tx) * 0.02, (c.y - ty) * 0.02);
  c.durum = "tisla"; c.kabar = 10;
  c.bakis = o.yon || 1;
  if (k.t % 22 === 0) { o.yuru = o.yon = -o.yon || 1; o.karar = 60; o.git = null; o.sarsil = 14; if (o.yerde) o.vy = -1.6; }
  if (k.t % 9 === 0) d.parilti(tx, ty + 6, 3, "#ffffff", 1.6);
  if (k.t === 60) { cizik(d, o); d.olay("pati"); }
}
export function kediTepki(d, c, ad, x, y, o) {
  if (o === c) return;
  const dx = c.x - x, u = Math.hypot(dx, c.y - y), yon = Math.sign(dx) || 1;
  if (ad === "patla" && u < 150) { urk(d, c, yon * (3.4 - u / 90), -4.8 + u / 60); c.kabar = 150; }
  else if (ad === "kir" && u < 90) { urk(d, c, yon * 2.2, -3.8); c.kabar = 100; }
  else if (c.kavga || c.tirnak || !c.yerde) return;
  else if ((ad === "canavar" && u < 90) || (ad === "cekim" && u < 120)) { c.plan = null; c.bakis = -yon; gec(c, "tisla", 70); c.vy = -1.4; d.olay("tis"); }
  else if (ad === "cicek" && u < 60 && !c.plan) { c.bakis = -yon; gec(c, "yuru", 80); }
}
// Kendi haline kalınca ne yapsın?
function planSec(d, c) {
  const o = oteki(d, c), serbest = o && !o.plan && o.yerde && Math.abs(o.x - c.x) < 170 && Math.abs(o.y - c.y) < 40 && d.kediSon < d.zaman, z = Math.random();
  const adam = d.cisimler.find((a) => a.tur === "adam" && !a.bayilma && !a.askida && a !== d.tutulan && Math.abs(a.y - c.y) < 30);
  if (serbest && z < (d.isi < -0.6 ? 0.55 : 0.2)) { gec(o, "otur", 300); planla(d, c, "takil", o, 400); }
  else if (serbest && z < 0.3) { gec(o, "otur", 260); planla(d, c, "kavga", o, 300); }
  else if (serbest && z < 0.42) planla(d, c, "kovala", o, 260);
  else if (adam && z < 0.52 && d.saldiriSon < d.zaman) { d.saldiriSon = d.zaman + 2100; planla(d, c, "saldir", adam, 420); }
  else {
    const t = d.cisimler.find((a) => (a.tur === "top" || a.tur === "sapka") && !a.askida && !a.av && a !== d.tutulan && Math.abs(a.y - c.y) < 24 && Math.abs(a.x - c.x) < 130);
    if (!t || z > 0.68) return false;
    planla(d, c, "kovala", t, 220);
  }
  return true;
}

function dusun(d, c) {
  if (c.plan) return planAdim(d, c);
  const e = d.imlec; // Hızla geçen imlecin peşine düşer.
  if (e && !d.tutulan && c.durum !== "tisla" && d.imlecHizi > 3 && Math.hypot(e.x - c.x, e.y - c.y) < 70 && Math.random() < 0.08) return planla(d, c, "kovala", "el", 110);
  const o = c.durum === "tisla" || c.durum === "pati" ? null : yakindaki(d, c);
  if (o) {
    const h = yer(d, o);
    c.hedef = o;
    c.bakis = Math.sign(h.x - c.x) || 1;
    gec(c, "tisla", 75);
    c.vx = -c.bakis * 0.9; c.vy = -1.1;
    return d.olay("tis");
  }
  if (--c.sure > 0) return;
  if (c.durum === "tisla") {
    const o2 = c.hedef, h = o2 && yer(d, o2);
    c.alisti.set(o2, d.zaman + 700); // Bir süre bu şeye alışır.
    for (const [k, t] of c.alisti) if (t < d.zaman || (k !== "el" && !d.cisimler.includes(k))) c.alisti.delete(k);
    c.hedef = null;
    if (o2 && o2.tur === "bomba") { c.bakis *= -1; gec(c, "kos", 80); c.vx = c.bakis * 2.4; c.vy = -3; return; }
    if (h && o2 !== "el" && d.cisimler.includes(o2) && !o2.askida && Math.abs(h.x - c.x) < c.r + (o2.r || 8) + 22 && Math.abs(h.y - c.y) < 24) {
      c.bakis = Math.sign(h.x - c.x) || 1;
      c.vx = c.bakis * 2; c.vy = -1.4; // Atılıp vurur.
      d.it(o2, (c.bakis * 3.6) / Math.sqrt(o2.m), -2.6 / Math.sqrt(o2.m));
      d.parilti(c.x + c.bakis * 11, c.y - 3, 9, "#ffffff", 1.8);
      if (o2.tur === "adam") cizik(d, o2);
      d.olay("pati");
      return gec(c, "pati", 20);
    }
    return gec(c, "otur", 60);
  }
  if (planSec(d, c)) return;
  const z = Math.random();
  if (z < 0.4) { c.bakis = Math.random() < 0.5 ? -1 : 1; gec(c, "yuru", rast(80, 240)); }
  else if (z < 0.6) gec(c, "otur", rast(100, 260));
  else if (z < 0.7) { gec(c, "uyu", rast(260, 600)); d.soyle(c, "ZZZ", 120); }
  else if (z < 0.88) { c.vy = -rast(3.4, 5); c.vx = c.bakis * rast(1.2, 2.6); c.yerde = 0; gec(c, "yuru", 60); }
  else { c.bakis *= -1; gec(c, "kos", rast(70, 150)); }
}

export function kediAdim(d, c) {
  const tutuluyor = c === d.tutulan;
  if (c.yerde) c.yerde--;
  if (c.atildi) c.atildi--;
  if (c.soz && --c.soz.omur <= 0) c.soz = null;
  if (c.kabar) c.kabar--;
  c.kirp = c.kirp <= -7 ? rast(80, 280) : c.kirp - 1;
  if (tutuluyor) c.kavga = c.tirnak = c.plan = null;
  if (c.kavga) kavgaAdim(d, c);
  else if (c.tirnak) tirnakAdim(d, c);
  else if (tutuluyor) { // Ensesinden tutulan kedi sarkaç gibi sallanır.
    d.cek(c);
    c.w += (sinirla(-c.vx * 0.2, -1, 1) - c.aci) * 0.05;
    c.w *= 0.88;
    gec(c, "otur", 40);
  } else {
    c.vy += d.g;
    if (c.yerde) {
      const erimis = c.erime || 0;
      if (!d.hareketAz && erimis < 0.55) dusun(d, c); else if (erimis) gec(c, "otur", 40);
      const hiz = (c.durum === "yuru" ? 0.55 : c.durum === "kos" ? 1.9 : 0) * (1 - erimis);
      if (c.yerde) c.vx += (c.bakis * hiz - c.vx) * (c.buzda ? 0.02 : 0.16);
      if (c.buzda) c.buzda--;
      c.adimlar += Math.abs(c.vx) * 0.32;
      c.w += -c.aci * 0.12; c.w *= 0.6;
    } else { // Havada ayaklarının üstüne döner.
      c.w += -Math.sin(c.aci) * 0.02;
      c.w *= 0.9;
      if (Math.abs(c.vx) > 0.6 && c.durum !== "tisla") c.bakis = Math.sign(c.vx);
    }
  }
  if (d.suOrani(c.x, c.y + 2, c.r) > 0.12) {
    c.vy -= d.g * 1.6; c.vx *= 0.97; c.vy *= 0.95;
    if (!tutuluyor && !d.hareketAz && !c.kavga && d.zaman % 40 === 0) urk(d, c, c.bakis * 2.2, -4.4);
  }
  const L = d.enHizli(c);
  c.vx = sinirla(c.vx * 0.998, -L, L); c.vy = sinirla(c.vy, -L, L); c.w = sinirla(c.w, -0.35, 0.35);
  const alt = Math.max(1, Math.ceil(Math.hypot(c.vx, c.vy) / 2.5));
  for (let k = 0; k < alt; k++) {
    c.x += c.vx / alt; c.y += c.vy / alt; c.aci += c.w / alt;
    for (let i = 0; i < 4; i++) {
      const t = d.temas(c.x, c.y, c.r);
      if (!t) break;
      c.x += t.nx * t.derin; c.y += t.ny * t.derin;
      const vn = c.vx * t.nx + c.vy * t.ny;
      if (t.t === 17) c.buzda = 8; // Buz
      if (t.ny < -0.5) c.yerde = 6;
      else if (Math.abs(t.nx) > 0.8 && t.nx * c.bakis < 0 && (c.durum === "yuru" || c.durum === "kos")) {
        c.bakis *= -1;
        if (c.yerde && Math.random() < 0.4 && !d.hareketAz) { c.bakis *= -1; c.vy = -4.8; } // Önündeki engelin üstüne sıçrar.
      }
      if (vn >= 0) continue;
      if (vn < -5.5 && t.t === 1) miyavla(d, c);
      if (vn < -1.8 && t.t !== 1) d.krater(c.x - t.nx * c.r, c.y - t.ny * c.r, 5, -vn, t.nx, t.ny);
      c.vx -= t.nx * vn * 1.1; c.vy -= t.ny * vn * 1.1;
    }
  }
  c.aci = Math.atan2(Math.sin(c.aci), Math.cos(c.aci));
  // Saldırıda kafaya değen kedi tutunur.
  const p = c.plan;
  if (p?.tur === "saldir" && !c.yerde && p.o !== d.tutulan && Math.hypot(p.o.x - c.x, p.o.y - 15 - c.y) < 19) {
    c.plan = null;
    c.tirnak = { o: p.o, t: 125 };
    p.o.git = null;
    d.soyle(p.o, "AAAA!", 110);
    if (Math.random() < 0.6) sapkaUc(d, p.o, c.bakis * 2, -3);
  }
}
// Kuyruk: gövdeye bağlı ip. Kedinin haline göre dikleşir, kıvrılır, hıza göre savrulur.
export function kuyrukAdim(d, c) {
  const cs = Math.cos(c.aci), sn = Math.sin(c.aci), kok = c.durum === "otur" ? [-5 * c.bakis, 5] : [-7 * c.bakis, c.durum === "uyu" ? 5 : 0];
  const l = c.kuyruk, z = d.zaman * 0.06;
  const k0 = { x: c.x + kok[0] * cs - kok[1] * sn, y: c.y + kok[0] * sn + kok[1] * cs };
  if (Math.hypot(l[0].x - k0.x, l[0].y - k0.y) > 30) for (const p of l) { p.x = p.ox = k0.x; p.y = p.oy = k0.y; }
  l.forEach((p, i) => {
    if (!i) { p.x = k0.x; p.y = k0.y; return; }
    const vx = (p.x - p.ox) * 0.86, vy = (p.y - p.oy) * 0.86;
    p.ox = p.x; p.oy = p.y;
    const o = i / BOGUM, geri = -c.bakis;
    const [ax, ay] = c.durum === "tisla" || c.kabar ? [geri * 0.12 + Math.sin(z * 6 + i) * 0.1, -0.5]
      : c.durum === "uyu" || c.durum === "otur" ? [geri * (0.2 - o * 0.1) + Math.sin(z + i * 0.5) * 0.1, 0.06 - o * 0.16]
      : [geri * 0.22 + Math.sin(z * 2 + i * 0.7) * 0.12, 0.05 - o * 0.4];
    p.x += vx + ax + d.ruzgar * 0.3; p.y += vy + ay + 0.04;
  });
  for (let k = 0; k < 4; k++) for (let i = 1; i < l.length; i++) {
    const a = l[i - 1], b = l[i], dx = b.x - a.x, dy = b.y - a.y, u = Math.hypot(dx, dy) || 1, f = ((u - 2.1) / u) * (i === 1 ? 1 : 0.5);
    b.x -= dx * f; b.y -= dy * f;
    if (i > 1) { a.x += dx * f; a.y += dy * f; }
    if (b.y > d.H - 1) b.y = d.H - 1;
  }
}

// ---- Resimler: sağa bakar. K çizgi, T turuncu, t çizgili tüy, C krem, G göz, P pembe, M ağız ----
const TURUNCU = { T: "#ff8a1f", t: "#d9560a", C: "#ffe3bd", G: "#2fae5a", P: "#ff9ec4", M: "#a3202f", W: "#ffffff" };
export const KEDI_RENGI = { turuncu: TURUNCU, gri: { ...TURUNCU, T: "#a3abbd", t: "#6d758a", C: "#f1f4fa", G: "#f0a000" } };
const KAFA = [
  ".KK......KK.",
  "KTTK....KTTK",
  "KTPTKKKKTPTK",
  "KTTTTttTTTTK",
  "KTTTtTTtTTTK",
  "KTGKTTTTGKTK",
  "KTGKTTTTGKTK",
  "KTTTCPPCTTTK",
  ".KTCCKKCCTK.",
  "..KKKKKKKK..",
];
const KAPALI = KAFA.map((s, j) => (j === 5 ? "KTTTTTTTTTTK" : j === 6 ? "KTKKTTTTKKTK" : s));
const KIZGIN = [
  "............",
  "KKK......KKK",
  "KTTKKKKKKTTK",
  ".KTTTttTTTK.",
  "KTKKTTTTKKTK",
  "KTGGKTTKGGTK",
  "KTTTTPPTTTTK",
  "KTCWMMMMWCTK",
  ".KTCMMMMCTK.",
  "..KKKKKKKK..",
];
const GOVDE = [
  "..KKKKKKKKKKKKK..",
  ".KTTtTTtTTtTTTTK.",
  "KTTTtTTtTTtTTTTTK",
  "KTTTtTTtTTtTTTTTK",
  "KTTTTTTTTTTTTTTTK",
  "KTTCCCCCCCCCCTTTK",
  ".KKKKKKKKKKKKKKK.",
];
const KAMBUR = [
  ".....KKKKKKK.....",
  "...KKTtTTtTTKK...",
  "..KTTTtTTtTTTTK..",
  ".KTTtTTtTTtTTTTK.",
  "KTTTtTTtTTtTTTTTK",
  "KTTTTTKKKKTTTTTTK",
  "KTTTKK....KKTTTTK",
];
const OTURAN = [
  "....KKKKKKK..",
  "..KKTTtTTTTK.",
  ".KTTtTTTTCCK.",
  ".KTtTTtTTCCK.",
  "KTTTTtTTTCCK.",
  "KTTtTTTTTCTK.",
  "KTTTTTTTTTTK.",
  "KTCCKKKTCCTK.",
  ".KKK...KKKK..",
];
const YATAN = [
  "....KKKKKKKKK....",
  "..KKTtTTtTTtTKK..",
  ".KTTTtTTtTTtTTTK.",
  "KTTTTTTTTTTTTTTTK",
  "KTTTTTTTTTTTTTTTK",
  ".KKKKKKKKKKKKKKK.",
];
export const KW = 34, KH = 32, KTABAN = 28; // Küçük tuval; ayak satırı KTABAN.
export function kediResmi(c, koy, tutuluyor) {
  const bas = (s, x0, y0) => s.forEach((sira, j) => [...sira].forEach((h, i) => { if (h !== ".") koy(x0 + i, y0 + j, h); }));
  const kapali = c.kirp < 0;
  const bacak = (x, y0, boy, kay = 0) => { for (let j = 0; j < boy; j++) for (let k = 0; k < 4; k++) koy(x + k + Math.round((kay * j) / boy), y0 + j, k === 0 || k === 3 || j === boy - 1 ? "K" : j === boy - 2 ? "C" : "T"); };
  if (c.durum === "uyu" && c.yerde) { bas(YATAN, 7, KTABAN - 6); return bas(KAPALI, 17, KTABAN - 11 + (Math.sin(c.kirp * 0.06) > 0 ? 1 : 0)); }
  if (c.durum === "otur" && c.yerde && !tutuluyor) { bas(OTURAN, 10, KTABAN - 9); return bas(kapali ? KAPALI : KAFA, 13, KTABAN - 18); }
  if (c.durum === "tisla") {
    const t = Math.round(Math.sin(c.sure * 1.4) * 0.6);
    for (const x of [8, 12, 18, 22]) bacak(x, KTABAN - 6, 6);
    bas(KAMBUR, 8, KTABAN - 14);
    return bas(KIZGIN, 19 + t, KTABAN - 16);
  }
  if (c.durum === "pusu" && c.yerde) { // Yere sinip kıçını sallar.
    const s = Math.round(Math.sin(c.kirp * 0.7));
    [8, 12, 18, 22].forEach((x) => bacak(x, KTABAN - 3, 3));
    bas(GOVDE, 8 + s, KTABAN - 9);
    return bas(KAFA, 20, KTABAN - 11);
  }
  const havada = !c.yerde, s = Math.sin(c.adimlar), k = Math.cos(c.adimlar), y = KTABAN - 11 - (c.durum === "kos" && !havada ? Math.round(Math.abs(s)) : 0);
  const kay = havada ? (tutuluyor ? [0, 0, 0, 0] : [-3, -2, 3, 2]) : [s * 2.4, -s * 2.4, k * 2.4, -k * 2.4];
  [8, 11, 18, 21].forEach((x, i) => bacak(x, y + 6, KTABAN - y - 6, kay[i]));
  if (c.durum === "pati") for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) koy(24 + i, KTABAN - 9 + j, j === 0 || j === 3 || i === 6 ? "K" : i > 3 ? "C" : "T");
  bas(GOVDE, 8, y);
  bas(kapali ? KAPALI : KAFA, 20, y - 6);
}
