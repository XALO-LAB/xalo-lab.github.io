// Açılıştaki tezgah: çizim, araçlar ve imleç. Fizik: fizik.js
import { Dunya, HARF, ENKAZ, SU, KUM, BITKI, CICEK, TOHUM, KUM_RENGI } from "./fizik.js";
import { CANAVAR, CANAVAR_RENGI, YAZI } from "./canavarlar.js";
import { kesfet, cal } from "./kesif.js";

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
HUCRE[HARF] = rgb("#1b1f5e");
HUCRE[ENKAZ] = rgb("#3a3f8f");
HUCRE[SU] = rgb("#2f8ff0");
["#ee3f73", "#c92a5b", "#ffffff", "#dfe5f7", "#ff7a1a", "#db5f08"].forEach((r, i) => { HUCRE[KUM + i] = rgb(r); });
HUCRE[BITKI] = rgb("#2f9e4f");
["#ee3f73", "#ffffff", "#9b6bf2", "#ff7a1a"].forEach((r, i) => { HUCRE[CICEK + i] = rgb(r); });
HUCRE[TOHUM] = rgb("#7a4a2a");
// Gündüz ve gece aynı dizileri paylaşır; geçişte içerikleri değişir.
const GUNDUZ = [[ZEMIN, "#ffcf33"], [LACIVERT, "#1b1f5e"], [HUCRE[HARF], "#1b1f5e"], [HUCRE[ENKAZ], "#3a3f8f"]];
const GECE = [[ZEMIN, "#262b78"], [LACIVERT, "#0b0d30"], [HUCRE[HARF], "#ffcf33"], [HUCRE[ENKAZ], "#d9a514"]];
const boyaDegistir = (liste) => liste.forEach(([hedef, r]) => rgb(r).forEach((v, i) => { hedef[i] = v; }));
const KUM_TASI = rgb("#c9a56b"), KOYU_TAS = rgb("#8d6f43"), SULU = rgb("#a9dcff");
const karistir = (a, b, o) => (o <= 0 ? a : [a[0] + (b[0] - a[0]) * o, a[1] + (b[1] - a[1]) * o, a[2] + (b[2] - a[2]) * o]);
const SU_YUZU = rgb("#c4e6ff");
const SLIME = [["#3fcf6e", "#1f8f4a", "#c9f7d3"], ["#9b6bf2", "#6236b8", "#e2d3ff"], ["#ff8fc0", "#c94b86", "#ffe0ee"]].map((s) => s.map(rgb));

const tuval = document.getElementById("tezgah");
const cizim = tuval.getContext("2d");
const azHareket = matchMedia("(prefers-reduced-motion: reduce)");
const araclar = [...document.querySelectorAll("[data-arac]")];
const DOKULEN = ["kum", "su", "tohum", "ates"];
let W, H, dunya, resim, arac = "top", renk = 0, akan = null, basis = null, gece = false, gecis = null, gorunur = true, dongu = 0;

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
  dunya.gece = gece;
  akan = basis = null;
  sahne();
}

// Açılış: biraz kum, iki slime ve bir top düşer; site sahibi aşağıda bekler.
function sahne() {
  for (let i = 0; i < W * 1.6; i++) dunya.tane(Math.random() * W, -Math.random() * 70, KUM + Math.floor(Math.random() * 6));
  dunya.ekle("slime", W * 0.24, -14, 0, 0, { renk: 0 });
  dunya.ekle("slime", W * 0.86, -40, 0, 0, { renk: 1 });
  dunya.ekle("top", W * 0.58, -24, 0.7);
  dunya.ekle("adam", W * 0.42, H - 8);
  for (const c of dunya.cisimler) if (c.n) c.emme = 500; // Açılış kumu slime'ları katılaştırmasın.
  dunya.soyle(dunya.cisimler.at(-1), "SELAM!", 150);
  dunya.olaylar.length = 0;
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
const AW = 22, AH = 76, YERI = 75; // Küçük tuval; taban satırı YERI.
const MOR = rgb("#8a4fb0"), KOYU_MOR = rgb("#5a2f86"), KIZARIK = rgb("#e8677a"), BANT = rgb("#fff1d6");
// Yüz her yumrukta bir kademe daha kötüleşir, zamanla iyileşir.
function morar(c, koy, y, saskin) {
  const m = c.morluk, leke = (r, ...l) => l.forEach(([i, j]) => koy(i, y + j, r));
  if (m >= 1) leke(KIZARIK, [7, 6], [8, 6]);
  if (m >= 2) leke(MOR, [6, 4], [6, 5], [6, 6], [7, 6], [8, 6], [9, 6], [7, 3], [8, 3]);
  if (m >= 3) leke(KIZARIK, [13, 6], [14, 6], [15, 6]);
  if (m >= 4) { leke(KIZARIK, [9, 9], [12, 9], [9, 10], [10, 10], [11, 10], [12, 10]); leke(BOYA.M, [11, 9]); } // Şiş dudak, eksik diş
  if (m >= 5) { leke(KOYU_MOR, [6, 6], [7, 6], [8, 6], [9, 6]); leke(MOR, [15, 4], [15, 5], [12, 6], [13, 6], [14, 6], [12, 3], [13, 3]); }
  if (m >= 6) leke(MOR, [7, 4], [8, 4], [9, 4]), leke(LACIVERT, [7, 5], [8, 5], [9, 5]); // Sol göz kapandı
  if (m >= 7) { leke(BANT, [9, 6], [10, 6], [11, 6], [12, 6], [10, 7], [11, 7]); leke(KIZARIK, [10, 3], [11, 3], [11, 2]); }
  if (m >= 8) leke(KOYU_MOR, [12, 6], [13, 6], [14, 6], [15, 6]), leke(MOR, [6, 7], [14, 7]);
  if (c.bayilma) for (const g of [7, 12]) {
    leke(BOYA.S, [g, 3], [g + 1, 3], [g + 2, 3], [g, 4], [g + 1, 4], [g + 2, 4], [g, 5], [g + 1, 5], [g + 2, 5]);
    leke(LACIVERT, [g, 3], [g + 2, 3], [g + 1, 4], [g, 5], [g + 2, 5]);
  } else if (saskin) leke(BOYA.M, [9, 9], [10, 9], [11, 9], [12, 9]);
  if (c.bayilma && dunya.zaman % 5 === 0) { // Başının üstünde dönen yıldızlar
    const a = dunya.zaman * 0.13, bx = c.x + Math.sin(c.aci) * 18, by = c.y - Math.cos(c.aci) * 18 - 12;
    for (const f of [0, 2.1, 4.2]) dunya.isiklar.push({ x: bx + Math.cos(a + f) * 11, y: by + Math.sin(a + f) * 3, vx: 0, vy: 0, omur: 7, renk: "#ffffff" });
  }
}
let balonlar = [];
function konus(c) { if (c.soz) balonlar.push(c); }
function balonCiz(c) {
  const harfler = [...c.soz.metin].map((h) => YAZI[h].split(" "));
  const en = harfler.reduce((t, h) => t + h[0].length + 1, -1);
  let x = Math.max(3, Math.min(W - en - 4, Math.round(c.x - en / 2)));
  const y = Math.max(4, Math.round(c.y - 48));
  for (let j = -3; j < 8; j++) for (let i = -3; i < en + 3; i++) {
    const kose = (i === -3 || i === en + 2) && (j === -3 || j === 7);
    if (!kose) nokta(x + i, y + j, i === -3 || i === en + 2 || j === -3 || j === 7 ? LACIVERT : BEYAZ);
  }
  const u = Math.max(x, Math.min(x + en - 1, Math.round(c.x)));
  nokta(u, y + 7, BEYAZ); nokta(u - 1, y + 8, LACIVERT); nokta(u, y + 8, BEYAZ); nokta(u + 1, y + 8, LACIVERT); nokta(u, y + 9, LACIVERT);
  for (const h of harfler) {
    h.forEach((sira, j) => [...sira].forEach((v, i) => { if (v === "1") nokta(x + i, y + j, LACIVERT); }));
    x += h[0].length + 1;
  }
}
const CR = { K: LACIVERT };
for (const k in CANAVAR_RENGI) CR[k] = rgb(CANAVAR_RENGI[k]);
function canavarCiz(c) {
  const { resim: res } = CANAVAR[c.cins], h = res.length, cs = Math.cos(c.aci), sn = Math.sin(c.aci);
  const kirp = c.kirp < 0, esne = c.hamle ? 1 + Math.sin(c.hamle * 0.4) * 0.12 : 1, u = 13;
  for (let j = Math.floor(c.y - u); j < c.y + u; j++) for (let i = Math.floor(c.x - u); i < c.x + u; i++) {
    const dx = i + 0.5 - c.x, dy = j + 0.5 - c.y;
    let x = Math.floor((dx * cs + dy * sn) * c.bakis * esne + 7.5);
    const y = Math.floor((-dx * sn + dy * cs - c.r) / esne + h);
    const t = res[y]?.[x];
    if (!t || t === ".") continue;
    const kapali = kirp && t === "W";
    nokta(i, j, kapali ? LACIVERT : CR[t], c.hayalet ? 0.8 : 1);
  }
}
const adamResmi = new Array(AW * AH);
function adamCiz(c) {
  adamResmi.fill(null);
  const koy = (x, y, r) => { if (x >= 0 && x < AW && y >= 0 && y < AH) adamResmi[y * AW + x] = r; };
  const bas = (sprite, y0) => sprite.forEach((sira, j) => [...sira].forEach((h, i) => { if (h !== ".") koy(i, y0 + j, BOYA[h]); }));
  const yuruyor = c.yuru && c.yerde, saskin = c === dunya.tutulan || c.sarsil > 16 || (!c.yerde && Math.hypot(c.vx, c.vy) > 1.6);
  const hop = yuruyor ? Math.round(Math.abs(Math.sin(c.adimlar))) : 0;
  const govdeY = YERI - 13 - hop;
  // Bacaklar
  [[6, 0], [12, Math.PI]].forEach(([x, faz], i) => {
    let dx = yuruyor ? Math.round(Math.sin(c.adimlar + faz) * 2) : 0, kalk = yuruyor ? Math.max(0, Math.round(Math.cos(c.adimlar + faz) * 1.6)) : 0;
    if (saskin && !c.bayilma) dx = Math.round(Math.sin(dunya.zaman * 0.5 + faz) * 2);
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
  morar(c, koy, kafaY, saskin);
  if (!c.bayilma) bas(SAPKA, kafaY - 6 - Math.round(c.sapka));
  else bas(SAPKA, kafaY - 8);

  konus(c);
  const titre = c.sarsil ? (c.sarsil % 4 < 2 ? 1 : -1) : 0;
  const cs = Math.cos(c.aci), sn = Math.sin(c.aci), taban = c.y + c.r;
  if (Math.abs(c.aci) < 0.07) {
    const x0 = Math.round(c.x) + titre - AW / 2, y0 = Math.round(taban) - YERI;
    for (let n = 0; n < adamResmi.length; n++) if (adamResmi[n]) nokta(x0 + (n % AW), y0 + Math.floor(n / AW), adamResmi[n]);
    return;
  }
  const u = 70;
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
  const dolu = c.icinde && (c.icinde.cins ? KIRMIZI : SLIME[c.icinde.renk][0]);
  daireCiz(c, (dx, dy, d) => {
    if (d > c.r - 1.1) return LACIVERT;
    const lx = dx * cs - dy * sn, ly = dx * sn + dy * cs, o = Math.hypot(lx, ly);
    if (c.acik && Math.abs(ly) < 1 + c.acik / 7) return BEYAZ;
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
const benekler = Array.from({ length: 1024 }, Math.random);
function slimeCiz(s) {
  const tas = s.sert >= 1, { su, sert } = s, dolu = new Set();
  const ton = (r, k) => karistir(karistir(r, SULU, su * 0.3), k, sert * 0.75);
  const [ana, koyu, acik] = SLIME[s.renk].map((r, i) => ton(r, i === 1 ? KOYU_TAS : KUM_TASI));
  dunya.kapla(s, (n) => dolu.add(n));
  let ust = Infinity, alt = -Infinity;
  for (const p of s.n) { ust = Math.min(ust, p.y); alt = Math.max(alt, p.y); }
  for (const n of dolu) {
    const x = n % W, y = (n - x) / W;
    const kenar = !dolu.has(n - 1) || !dolu.has(n + 1) || !dolu.has(n - W) || !dolu.has(n + W);
    const benek = sert && benekler[((y - Math.round(s.y)) * 37 + (x - Math.round(s.x)) + 4096) & 1023] < sert * 0.4;
    if (kenar) nokta(x, y, koyu);
    else if (benek) nokta(x, y, KOYU_TAS);
    else if (Math.hypot(x - s.x + s.r * 0.45, y - ust - 3.5) < 1.8) nokta(x, y, BEYAZ);
    else nokta(x, y, y > alt - 4 ? koyu : y < ust + 3 ? acik : ana, tas ? 1 : (y > alt - 4 ? 0.55 : 0.9) - su * 0.2);
  }
  const yuz = (x, y, c) => { if (dolu.has(y * W + x)) nokta(x, y, c); };
  // Gözler imlece, yoksa gittiği yöne bakar.
  const im = dunya.imlec, kac = im ? Math.max(-2, Math.min(2, (im.x - s.x) / 12)) : s.bakis * 1.5;
  const gy = Math.round(s.y + (im ? Math.max(-1, Math.min(1, (im.y - s.y) / 14)) : 0)) - 2;
  const saskin = Math.hypot(s.vx, s.vy) > 2.4 || s === dunya.tutulan;
  for (const g of [-4, 3]) {
    const gx = Math.round(s.x + g + kac);
    if (tas || (s.kirp < 0 && !saskin)) { yuz(gx, gy + 1, LACIVERT); yuz(gx + 1, gy + 1, LACIVERT); continue; }
    for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) yuz(gx + i, gy + j, LACIVERT);
    yuz(gx, gy, BEYAZ);
  }
  const ax = Math.round(s.x + kac);
  if (tas) for (const i of [-1, 0, 1, 2]) yuz(ax + i, gy + 4, LACIVERT);
  else if (saskin) for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) yuz(ax + i, gy + 4 + j, LACIVERT);
  else for (const [i, j] of [[-1, 0], [0, 1], [1, 1], [2, 0]]) yuz(ax + i, gy + 3 + j, LACIVERT);
}
const CIZER = { slime: slimeCiz, top: topCiz, bomba: bombaCiz, adam: adamCiz, canavar: canavarCiz };
const ALEV = ["#ffffff", "#ffe08a", "#ff7a1a", "#e8352e"].map(rgb);
const gokYeri = () => ({ x: Math.round(W * 0.95) - 4, y: 14, r: 7 });
const YILDIZ = Array.from({ length: 46 }, () => [Math.random(), Math.random() * 0.8, Math.random() * 6]);
function gokCiz() {
  const g = gokYeri(), t = azHareket.matches ? 0 : dunya.zaman * 0.01;
  const arka = (x, y, r) => { if (x >= 0 && x < W && y >= 0 && y < H && !dunya.izgara[y * W + x]) nokta(x, y, r); };
  if (gece) for (const [x, y, f] of YILDIZ) if (Math.sin(t * 3 + f) > -0.7) arka(Math.floor(x * W), Math.floor(y * H), Math.sin(t * 3 + f) > 0.6 ? BEYAZ : SU_YUZU);
  for (let j = -11; j <= 11; j++) for (let i = -11; i <= 11; i++) {
    const d = Math.hypot(i, j);
    if (gece) {
      if (d < g.r && Math.hypot(i + 3.2, j + 1.6) > g.r - 0.8) arka(g.x + i, g.y + j, BEYAZ);
    } else if (d < g.r) arka(g.x + i, g.y + j, Math.hypot(i + 2, j + 2) < 2.2 ? BEYAZ : HUCRE[KUM + 4]);
    else if (d > 8.4 && d < 11 && Math.abs(Math.sin((Math.atan2(j, i) + t) * 4)) > 0.86) arka(g.x + i, g.y + j, HUCRE[KUM + 4]);
  }
}
// Güneşe tıklanınca yeni renkler gökten daire olarak yayılır.
function gunuDegistir() {
  if (gecis) return;
  gecis = { eski: resim.data.slice(), r: 0 };
  gece = dunya.gece = !gece;
  boyaDegistir(gece ? GECE : GUNDUZ);
  document.querySelector(".acilis").classList.toggle("gece", gece);
  if (gece) kesfet("gece");
  if (azHareket.matches) gecis = null;
}
function simsekCiz(s) {
  const n = 9;
  let x = s.x1, y = s.y1;
  for (let i = 1; i <= n; i++) {
    const sap = i === n ? 0 : 5, a = s.x1 + ((s.x2 - s.x1) * i) / n + (Math.random() - 0.5) * sap, b = s.y1 + ((s.y2 - s.y1) * i) / n + (Math.random() - 0.5) * sap;
    const u = Math.max(1, Math.ceil(Math.hypot(a - x, b - y)));
    for (let k = 0; k <= u; k++) {
      const px = Math.floor(x + ((a - x) * k) / u), py = Math.floor(y + ((b - y) * k) / u);
      nokta(px, py, BEYAZ); nokta(px + 1, py, HUCRE[SU]);
    }
    x = a; y = b;
  }
}
const isikRengi = {};
function ciz() {
  const p = resim.data, g = dunya.izgara;
  for (let n = 0; n < g.length; n++) {
    const t = g[n], c = t === SU && (n < W || g[n - W] === 0) ? SU_YUZU : t ? HUCRE[t] : ZEMIN;
    p[n * 4] = c[0]; p[n * 4 + 1] = c[1]; p[n * 4 + 2] = c[2]; p[n * 4 + 3] = 255;
  }
  gokCiz();
  balonlar = [];
  for (const t of dunya.parcaciklar) nokta(Math.floor(t.x), Math.floor(t.y), HUCRE[t.t]);
  for (const c of dunya.cisimler) CIZER[c.tur](c);
  for (const a of dunya.alevler) {
    const r = ALEV[a.omur > 45 ? 0 : a.omur > 28 ? 1 : a.omur > 12 ? 2 : 3], x = Math.floor(a.x), y = Math.floor(a.y);
    nokta(x, y, r); nokta(x, y - 1, r, 0.7);
    if (a.omur > 20) nokta(x + 1, y, r, 0.7);
  }
  dunya.simsekler.forEach(simsekCiz);
  balonlar.forEach(balonCiz);
  for (const i of dunya.isiklar) nokta(Math.floor(i.x), Math.floor(i.y), (isikRengi[i.renk] ??= rgb(i.renk)));
  if (gecis) {
    const g = gokYeri();
    gecis.r += Math.max(3, W / 45);
    for (let y = 0, n = 0; y < H; y++) for (let x = 0; x < W; x++, n += 4)
      if ((x - g.x) ** 2 + (y - g.y) ** 2 > gecis.r ** 2) { p[n] = gecis.eski[n]; p[n + 1] = gecis.eski[n + 1]; p[n + 2] = gecis.eski[n + 2]; }
    if (gecis.r > Math.hypot(W, H)) gecis = null;
  }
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
  for (const [ad, veri] of dunya.olaylar) {
    cal(ad === "marifet" ? veri : ad, veri);
    kesfet(ad === "canavar" ? veri : ad);
  }
  dunya.olaylar.length = 0;
  ciz();
  if (gorunur && (akan || gecis || !dunya.duruyor)) dongu = requestAnimationFrame(kare);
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
  const g = gokYeri();
  if (!c && Math.hypot(k.x - g.x, k.y - g.y) < 13) { gunuDegistir(); return uyandir(); }
  basis = { id: e.pointerId, t: e.timeStamp, ...k, yeni: !c, iz: [] };
  if (!c && DOKULEN.includes(arac)) {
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
  if (basis) basis.iz = [...basis.iz.filter((i) => e.timeStamp - i.t < 90), { t: e.timeStamp, ...dunya.imlec }];
  if (!basis) tuval.style.cursor = dunya.bul(dunya.imlec.x, dunya.imlec.y) ? "grab" : Math.hypot(dunya.imlec.x - gokYeri().x, dunya.imlec.y - gokYeri().y) < 13 ? "pointer" : "crosshair";
});
function bitir(e) {
  if (!basis || e.pointerId !== basis.id) return;
  const k = konum(e), { c } = basis;
  const ilk = basis.iz.find((i) => e.timeStamp - i.t < 90), sure = ilk ? Math.max(16, e.timeStamp - ilk.t) / (1000 / 60) : 1;
  if (ilk) dunya.birak(((k.x - ilk.x) / sure) * 0.8, ((k.y - ilk.y) / sure) * 0.8); else dunya.birak();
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
  if (arac === "ates") for (let i = 0; i < 60; i++) dunya.alev(x + (Math.random() - 0.5) * 10, 4 + Math.random() * 6, 0, 1 + Math.random() * 3);
  else if (DOKULEN.includes(arac)) {
    renk = (renk + 1) % KUM_RENGI;
    for (let i = 0; i < (arac === "tohum" ? 40 : 260); i++) dunya.tane(x + (Math.random() - 0.5) * 12, -Math.random() * 60, arac === "su" ? SU : arac === "tohum" ? TOHUM : KUM + renk * 2 + (Math.random() < 0.3 ? 1 : 0));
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
