// Açılıştaki tezgah: çizim, araçlar ve imleç. Fizik: fizik.js
import { Dunya, HARF, ENKAZ, SU, KUM, KUM_RENGI } from "./fizik.js";

const SEKIL = {
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  " ": ["000", "000", "000", "000", "000", "000", "000"],
};
const rgb = (r) => [1, 3, 5].map((i) => parseInt(r.slice(i, i + 2), 16));
const ZEMIN = rgb("#ffcf33"), LACIVERT = rgb("#1b1f5e"), BEYAZ = rgb("#ffffff");
const KIRMIZI = rgb("#e8352e"), KOYU_KIRMIZI = rgb("#b81f2b"), GRI = rgb("#cfd6ea");
const HUCRE = [];
HUCRE[HARF] = LACIVERT;
HUCRE[ENKAZ] = rgb("#3a3f8f");
HUCRE[SU] = rgb("#2f8ff0");
["#ee3f73", "#c92a5b", "#ffffff", "#dfe5f7", "#ff7a1a", "#db5f08"].forEach((r, i) => { HUCRE[KUM + i] = rgb(r); });
const SU_YUZU = rgb("#c4e6ff");
const SLIME = [["#3fcf6e", "#1f8f4a", "#c9f7d3"], ["#9b6bf2", "#6236b8", "#e2d3ff"], ["#ff8fc0", "#c94b86", "#ffe0ee"]].map((s) => s.map(rgb));

const tuval = document.getElementById("tezgah");
const cizim = tuval.getContext("2d");
const azHareket = matchMedia("(prefers-reduced-motion: reduce)");
const araclar = [...document.querySelectorAll("[data-arac]")];
let W, H, dunya, resim, arac = "top", renk = 0, akan = null, basis = null, gorunur = true, dongu = 0;

function harfleriDiz(satirlar, birim, boy, bosluk, enGenis) {
  const g = new Uint8Array(W * H);
  let y0 = Math.round((H - boy * 7 * satirlar.length - bosluk * (satirlar.length - 1)) * 0.5);
  for (const satir of satirlar) {
    let x0 = Math.round((W - enGenis) / 2);
    for (const c of satir) {
      SEKIL[c].forEach((sira, r) => [...sira].forEach((v, k) => {
        if (v === "1") for (let y = 0; y < boy; y++) g.fill(HARF, (y0 + r * boy + y) * W + x0 + k * birim, (y0 + r * boy + y) * W + x0 + (k + 1) * birim);
      }));
      x0 += (SEKIL[c][0].length + 1) * birim;
    }
    y0 += boy * 7 + bosluk;
  }
  return g;
}

function kur() {
  const kutu = tuval.getBoundingClientRect();
  const dar = kutu.width < 700;
  const satirlar = dar ? ["XALO", "LAB"] : ["XALO LAB"];
  const birim = 6;
  const genislik = (s) => ([...s].reduce((t, c) => t + SEKIL[c][0].length + 1, -1)) * birim;
  const enGenis = Math.max(...satirlar.map(genislik));
  W = tuval.width = Math.round(enGenis / 0.86);
  H = tuval.height = Math.max(60, Math.round((W * kutu.height) / kutu.width));
  const bosluk = birim * 2;
  const boy = Math.max(3, Math.min(Math.round(birim * 1.4), Math.floor((H * 0.66 - bosluk * (satirlar.length - 1)) / (7 * satirlar.length))));
  resim = cizim.createImageData(W, H);
  dunya = new Dunya(W, H, harfleriDiz(satirlar, birim, boy, bosluk, enGenis));
  dunya.hareketAz = azHareket.matches;
  akan = basis = null;
  sahne();
}

// Açılış: biraz kum, iki slime ve bir top düşer; site sahibi aşağıda bekler.
function sahne() {
  for (let i = 0; i < W * 1.6; i++) dunya.tane(Math.random() * W, -Math.random() * 70, KUM + Math.floor(Math.random() * 6));
  dunya.ekle("slime", W * 0.24, -14).renk = 0;
  dunya.ekle("slime", W * 0.86, -40).renk = 1;
  dunya.ekle("top", W * 0.58, -24, 0.7);
  dunya.ekle("adam", W * 0.42, H - 8);
  if (azHareket.matches) for (let i = 0; i < 400; i++) dunya.adim();
}

// ---- Sitenin sahibi ----
const BOYA = { K: LACIVERT, H: rgb("#6b3f2a"), h: rgb("#8d5a3b"), R: rgb("#ee3f73"), S: rgb("#f7cba4"), s: rgb("#dd9f76"),
  Y: rgb("#f2bd3a"), y: rgb("#d08f1e"), B: rgb("#b0761a"), W: BEYAZ, M: rgb("#8c2f2f"), G: rgb("#1e90ff"), J: rgb("#2c6bed"), j: rgb("#1c4bb0"), P: rgb("#3a3f8f"), C: rgb("#5a3322") };
const SAPKA = [
  "......KKKKKKKKKK......",
  ".....KHHHHhhHHHHK.....",
  ".....KHHHhHHhHHHK.....",
  ".....KHHHHHHHHHHK.....",
  ".....KRRRRRRRRRRK.....",
  ".KKKKKHHHHHHHHHHKKKKK.",
  "KhhhhhhhhhhhhhhhhhhhhK",
  ".KKKKKKKKKKKKKKKKKKKK.",
];
const KAFA = [ // İlk satır saç: yalnızca şapka havalanınca görünür.
  ".....KYYYYYYYYYYK.....",
  "....KYYYYYYYYYYYYK....",
  "....KYSBBBSSBBBSYK....",
  "...KSYSSSSSSSSSSYSK...",
  "...KSYSWWWSSWWWSYSK...",
  "...KSYSWWWSSWWWSYSK...",
  "....KYSSSSssSSSSYK....",
  "....KYYSSSssSSSYYK....",
  "....KYYYyyyyyyYYYK....",
  "....KYYYYWWWWYYYYK....",
  "....KYYYYYyyYYYYYK....",
  ".....KYYYYYYYYYYK.....",
  "......KKYYYYYYKK......",
  "........KKKKKK........",
];
const GOVDE = [
  "....KKJJWWWWWWJJKK....",
  "...KJJJJJWWWWJJJJJK...",
  "...KJJKJJWWWWJJKJJK...",
  "...KJJKJjWWWWjJKJJK...",
  "...KJJKJjWWWWjJKJJK...",
  "...KJJKJJjWWjJJKJJK...",
  "...KSSKJJJJJJJJKSSK...",
  "....KKKPPPPPPPPKKK....",
];
const AW = 22, AH = 50, YERI = 49; // Küçük tuval; taban satırı YERI.
const adamResmi = new Array(AW * AH);
function adamCiz(c) {
  adamResmi.fill(null);
  const koy = (x, y, r) => { if (x >= 0 && x < AW && y >= 0 && y < AH) adamResmi[y * AW + x] = r; };
  const bas = (sprite, y0) => sprite.forEach((sira, j) => [...sira].forEach((h, i) => { if (h !== ".") koy(i, y0 + j, BOYA[h]); }));
  const yuruyor = c.yuru && c.yerde, saskin = c === dunya.tutulan || (!c.yerde && Math.hypot(c.vx, c.vy) > 1.6);
  const hop = yuruyor ? Math.round(Math.abs(Math.sin(c.adimlar))) : 0;
  const govdeY = YERI - 13 - hop;
  // Bacaklar
  [[6, 0], [12, Math.PI]].forEach(([x, faz], i) => {
    let dx = yuruyor ? Math.round(Math.sin(c.adimlar + faz) * 2) : 0, kalk = yuruyor ? Math.max(0, Math.round(Math.cos(c.adimlar + faz) * 1.6)) : 0;
    if (saskin) dx = Math.round(Math.sin(dunya.zaman * 0.5 + faz) * 2);
    if (c.vurus > 34 && i === (c.yon > 0 ? 1 : 0)) { dx = c.yon * 4; kalk = 3; } // Vuruş ayağı
    for (let y = govdeY + 8; y < YERI - kalk; y++) {
      const ilk = y >= YERI - kalk - 3 ? BOYA.C : BOYA.P;
      const kay = Math.round((dx * (y - govdeY - 7)) / 5);
      for (let k = 0; k < 4; k++) koy(x + k + kay, y, k === 0 || k === 3 || y === YERI - kalk - 1 ? LACIVERT : ilk);
    }
  });
  bas(saskin ? GOVDE.map((r, j) => (j < 2 ? r : "......" + r.slice(6, 16) + "......")) : GOVDE, govdeY);
  if (saskin) for (const yan of [0, 1]) { // Kollar havada
    const sal = Math.round(Math.sin(dunya.zaman * 0.45 + yan * 2));
    for (let j = 1; j < 7; j++) for (let k = 0; k < 4; k++) koy(yan ? AW - 2 - k : k + 1, govdeY - j + 2 + sal, k === 0 || k === 3 ? LACIVERT : j > 4 ? BOYA.S : BOYA.J);
  }
  const kafaY = govdeY - 12;
  bas(KAFA, kafaY);
  // Mavi gözler imleci izler.
  const im = dunya.imlec, bx = c.x + Math.sin(c.aci) * 15, by = c.y - Math.cos(c.aci) * 15;
  const ox = im ? Math.sign(Math.round((im.x - bx) / 10)) : c.yon;
  const oy = im ? (im.y < by - 8 ? 0 : 1) : 1;
  for (const gx of [7, 12]) for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
    const goz = c.kirp < 0 && !saskin ? (j ? LACIVERT : BOYA.S) : null;
    // Göz bebeği 2 sütun mavi; ortadayken tek beyaz solda kalır.
    const mavi = ox < 0 ? i < 2 : i > 0;
    koy(gx + i, kafaY + 4 + j, goz || (mavi ? (j === oy && i === 1 ? LACIVERT : BOYA.G) : BEYAZ));
  }
  if (saskin) for (let i = 9; i < 13; i++) koy(i, kafaY + 9, BOYA.M);
  bas(SAPKA, kafaY - 6 - Math.round(c.sapka));

  const cs = Math.cos(c.aci), sn = Math.sin(c.aci), taban = c.y + c.r;
  if (Math.abs(c.aci) < 0.07) {
    const x0 = Math.round(c.x) - AW / 2, y0 = Math.round(taban) - YERI;
    for (let n = 0; n < adamResmi.length; n++) if (adamResmi[n]) nokta(x0 + (n % AW), y0 + Math.floor(n / AW), adamResmi[n]);
    return;
  }
  const u = 48;
  for (let j = Math.floor(c.y - u); j < c.y + u; j++) for (let i = Math.floor(c.x - u); i < c.x + u; i++) {
    const dx = i + 0.5 - c.x, dy = j + 0.5 - c.y;
    const x = Math.floor(dx * cs + dy * sn + AW / 2), y = Math.floor(-dx * sn + dy * cs + YERI - c.r);
    if (x >= 0 && x < AW && y >= 0 && y < AH && adamResmi[y * AW + x]) nokta(i, j, adamResmi[y * AW + x]);
  }
}

// ---- Çizim ----
function nokta(x, y, c, a = 1) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const p = resim.data, n = (y * W + x) * 4;
  for (let i = 0; i < 3; i++) p[n + i] = a === 1 ? c[i] : p[n + i] * (1 - a) + c[i] * a;
}
function daireCiz(c, boya) {
  const r = c.r;
  for (let j = Math.floor(c.y - r); j <= c.y + r; j++) for (let i = Math.floor(c.x - r); i <= c.x + r; i++) {
    const dx = i + 0.5 - c.x, dy = j + 0.5 - c.y, d = Math.hypot(dx, dy);
    if (d <= r) nokta(i, j, boya(dx, dy, d));
  }
}
function topCiz(c) {
  const cs = Math.cos(-c.aci), sn = Math.sin(-c.aci);
  const dolu = c.icinde && SLIME[c.icinde.renk][0];
  daireCiz(c, (dx, dy, d) => {
    if (d > c.r - 1.1) return LACIVERT;
    const lx = dx * cs - dy * sn, ly = dx * sn + dy * cs, o = Math.hypot(lx, ly);
    if (o < 1.7) return dolu && (!c.yakala || c.yakala % 20 < 10) ? dolu : BEYAZ;
    if (o < 3 || Math.abs(ly) < 1) return LACIVERT;
    if (ly > 0) return dx + dy > c.r * 0.75 ? GRI : BEYAZ;
    if (Math.hypot(dx + c.r * 0.38, dy + c.r * 0.42) < 1.7) return BEYAZ;
    return dx + dy > c.r * 0.6 ? KOYU_KIRMIZI : KIRMIZI;
  });
}
function bombaCiz(c) {
  const yanip = c.fitil < 60 ? c.fitil % 12 < 6 : c.fitil % 30 < 5;
  daireCiz(c, (dx, dy) => (yanip ? KIRMIZI : Math.hypot(dx + 2.6, dy + 2.8) < 1.6 ? BEYAZ : LACIVERT));
  const a = c.aci - Math.PI / 2;
  for (let i = 0; i < 4; i++) nokta(Math.floor(c.x + Math.cos(a) * (c.r + i)), Math.floor(c.y + Math.sin(a) * (c.r + i)), i < 3 ? LACIVERT : HUCRE[KUM + 4]);
  if (c !== dunya.tutulan && Math.random() < 0.5) dunya.isiklar.push({
    x: c.x + Math.cos(a) * (c.r + 4), y: c.y + Math.sin(a) * (c.r + 4), vx: Math.random() - 0.5, vy: -Math.random(), omur: 8, renk: "#ff7a1a" });
}
function slimeCiz(s) {
  const [ana, koyu, acik] = SLIME[s.renk], dolu = new Set();
  dunya.kapla(s, (n) => dolu.add(n));
  let ust = Infinity, alt = -Infinity;
  for (const p of s.n) { ust = Math.min(ust, p.y); alt = Math.max(alt, p.y); }
  for (const n of dolu) {
    const x = n % W, y = (n - x) / W;
    const kenar = !dolu.has(n - 1) || !dolu.has(n + 1) || !dolu.has(n - W) || !dolu.has(n + W);
    if (kenar) nokta(x, y, koyu);
    else if (Math.hypot(x - s.x + s.r * 0.45, y - ust - 3.5) < 1.8) nokta(x, y, BEYAZ);
    else nokta(x, y, y > alt - 4 ? koyu : y < ust + 3 ? acik : ana, y > alt - 4 ? 0.55 : 0.9);
  }
  // Gözler imlece, yoksa gittiği yöne bakar.
  const im = dunya.imlec, kac = im ? Math.max(-2, Math.min(2, (im.x - s.x) / 12)) : s.bakis * 1.5;
  const gy = Math.round(s.y + (im ? Math.max(-1, Math.min(1, (im.y - s.y) / 14)) : 0)) - 2;
  const saskin = Math.hypot(s.vx, s.vy) > 2.4 || s === dunya.tutulan;
  for (const g of [-4, 3]) {
    const gx = Math.round(s.x + g + kac);
    if (s.kirp < 0 && !saskin) { nokta(gx, gy + 1, LACIVERT); nokta(gx + 1, gy + 1, LACIVERT); continue; }
    for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) nokta(gx + i, gy + j, LACIVERT);
    nokta(gx, gy, BEYAZ);
  }
  const ax = Math.round(s.x + kac);
  if (saskin) for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) nokta(ax + i, gy + 4 + j, LACIVERT);
  else for (const [i, j] of [[-1, 0], [0, 1], [1, 1], [2, 0]]) nokta(ax + i, gy + 3 + j, LACIVERT);
}
const CIZER = { slime: slimeCiz, top: topCiz, bomba: bombaCiz, adam: adamCiz };
const isikRengi = {};
function ciz() {
  const p = resim.data, g = dunya.izgara;
  for (let n = 0; n < g.length; n++) {
    const t = g[n], c = t === SU && (n < W || g[n - W] === 0) ? SU_YUZU : t ? HUCRE[t] : ZEMIN;
    p[n * 4] = c[0]; p[n * 4 + 1] = c[1]; p[n * 4 + 2] = c[2]; p[n * 4 + 3] = 255;
  }
  for (const t of dunya.parcaciklar) nokta(Math.floor(t.x), Math.floor(t.y), HUCRE[t.t]);
  for (const c of dunya.cisimler) CIZER[c.tur](c);
  for (const i of dunya.isiklar) nokta(Math.floor(i.x), Math.floor(i.y), (isikRengi[i.renk] ??= rgb(i.renk)));
  const s = dunya.sarsinti, sx = Math.round((Math.random() - 0.5) * 2 * s), sy = Math.round((Math.random() - 0.5) * 2 * s);
  cizim.putImageData(resim, sx, sy);
}

// ---- Döngü ----
let son = 0, birikim = 0;
function kare(t) {
  dongu = 0;
  birikim += Math.min(t - son, 50);
  son = t;
  for (; birikim >= 1000 / 60; birikim -= 1000 / 60) {
    if (akan) dunya.dok(dunya.imlec.x, dunya.imlec.y, akan, renk);
    dunya.adim();
  }
  ciz();
  if (gorunur && (akan || !dunya.duruyor)) dongu = requestAnimationFrame(kare);
}
function uyandir() {
  if (dongu || !gorunur) return;
  son = performance.now();
  birikim = 1000 / 60;
  dongu = requestAnimationFrame(kare);
}
new IntersectionObserver(([g]) => { gorunur = g.isIntersecting; uyandir(); }).observe(tuval);

// ---- İmleç ----
const konum = (e) => {
  const k = tuval.getBoundingClientRect();
  return { x: ((e.clientX - k.left) / k.width) * W, y: ((e.clientY - k.top) / k.height) * H };
};
tuval.addEventListener("pointerdown", (e) => {
  if (e.button || basis) return;
  const k = konum(e);
  dunya.imlec = k;
  tuval.setPointerCapture(e.pointerId);
  let c = dunya.bul(k.x, k.y);
  basis = { id: e.pointerId, t: e.timeStamp, ...k, yeni: !c };
  if (!c && (arac === "kum" || arac === "su")) {
    akan = arac;
    renk = (renk + 1) % KUM_RENGI;
  } else {
    c ||= dunya.ekle(arac, k.x, k.y);
    basis.c = c;
    dunya.tut(c, k.x, k.y);
  }
  uyandir();
});
tuval.addEventListener("pointermove", (e) => {
  if (basis && e.pointerId !== basis.id) return;
  dunya.imlec = konum(e);
  if (!basis) tuval.style.cursor = dunya.bul(dunya.imlec.x, dunya.imlec.y) ? "grab" : "crosshair";
});
function bitir(e) {
  if (!basis || e.pointerId !== basis.id) return;
  const k = konum(e), { c } = basis;
  dunya.birak();
  if (c && !basis.yeni && e.timeStamp - basis.t < 250 && Math.hypot(k.x - basis.x, k.y - basis.y) < 3) dunya.dokun(c);
  akan = basis = null;
  if (e.pointerType !== "mouse") dunya.imlec = null;
  uyandir();
}
tuval.addEventListener("pointerup", bitir);
tuval.addEventListener("pointercancel", bitir);
tuval.addEventListener("pointerleave", () => { if (!basis) dunya.imlec = null; });

// ---- Araç çubuğu: seçilen araçtan bir tane de yukarıdan düşer. ----
for (const d of araclar) d.addEventListener("click", () => {
  arac = d.dataset.arac;
  for (const o of araclar) o.setAttribute("aria-pressed", o === d);
  const x = W * (0.15 + Math.random() * 0.7);
  if (arac === "kum" || arac === "su") {
    renk = (renk + 1) % KUM_RENGI;
    for (let i = 0; i < 260; i++) dunya.tane(x + (Math.random() - 0.5) * 12, -Math.random() * 60, arac === "su" ? SU : KUM + renk * 2 + (Math.random() < 0.3 ? 1 : 0));
  } else dunya.ekle(arac, x, -12, (Math.random() - 0.5) * 2);
  uyandir();
});
document.getElementById("sifirla").addEventListener("click", () => { dunya.sifirla(); sahne(); uyandir(); });

let eskiGenislik = innerWidth;
addEventListener("resize", () => { // Mobilde adres çubuğu gizlenince sıfırlama.
  if (innerWidth === eskiGenislik) return;
  eskiGenislik = innerWidth;
  kur();
  uyandir();
});
kur();
ciz();
uyandir();
