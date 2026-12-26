// Açılıştaki tezgah: çizim, araçlar ve imleç. Fizik: fizik.js
import { Dunya, HARF, ENKAZ, SU, KUM, BITKI, CICEK, TOHUM, KAR, BUZ, CAM, KUM_RENGI } from "./fizik.js";
import { Harfler } from "./harfler.js";
import { CANAVAR, CANAVAR_RENGI, YAZI } from "./canavarlar.js";
import { Sapan, BOY } from "./sapan.js";
import { kediResmi, KEDI_RENGI, KW, KH, KTABAN } from "./kedi.js";
import { savruluyor } from "./adam.js";
import { KADIN_RENGI, KADIN_KAFA, KADIN_GOVDE, DOVME, KUPE, TERLIK, KALP, sarilan, kalpPatlat } from "./kadin.js";
import { otur, cekiyor, uyut, kucakla, uyandir as uyandirKedileri } from "./koltuk.js";
import { sicak, soguk } from "./iklim.js";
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
HUCRE[KAR] = rgb("#f4f8ff");
HUCRE[BUZ] = rgb("#8fd0f7");
HUCRE[CAM] = rgb("#9be3cf");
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
let W, H, dunya, harfler, sonGirdi = 0, goz = 0, resim, arac = "el", renk = 0, akan = null, basis = null, gece = false, gecis = null, gorunur = true, dongu = 0;

const alan = tuval.parentElement;
const genislik = (s, birim) => ([...s].reduce((t, c) => t + SEKIL[c][0].length + 1, -1)) * birim;
// Bir satırı katı hücrelere yazar, harflerini listeye ekler.
function harfleriDiz(g, liste, satir, x0, y0, birim, boy) {
  for (const c of satir) {
    const l = { h: c, x: x0, y: y0, w: SEKIL[c][0].length * birim, b: boy * 7, hucre: [] };
    if (c !== " ") liste.push(l);
    SEKIL[c].forEach((sira, r) => [...sira].forEach((v, k) => {
      if (v === "1") for (let y = 0; y < boy; y++) for (let x = 0; x < birim; x++) {
        l.hucre.push([k * birim + x, r * boy + y]);
        g[(y0 + r * boy + y) * W + x0 + k * birim + x] = HARF;
      }
    }));
    x0 += (SEKIL[c][0].length + 1) * birim;
  }
}
// Sayfadaki bir öğenin tezgah hücrelerindeki yeri.
function yeri(oge) {
  const t = alan.getBoundingClientRect(), k = oge.getBoundingClientRect(), o = W / t.width;
  const x = Math.round((k.left - t.left) * o), y = Math.round((k.top - t.top) * o);
  return { x, y, w: Math.round((k.right - t.left) * o) - x, b: Math.round((k.bottom - t.top) * o) - y };
}
const boyHesapla = () => { const t = alan.getBoundingClientRect(); return Math.max(60, Math.round((W * t.height) / t.width)); };
let genislikIzi = 0;

function kur() {
  const dar = alan.clientWidth < 700, birim = 6, bosluk = birim * 2;
  const satirlar = dar ? ["XALO", "LAB"] : ["XALO LAB"], enGenis = Math.max(...satirlar.map((s) => genislik(s, birim)));
  W = tuval.width = Math.round(enGenis / 0.86);
  H = tuval.height = boyHesapla();
  resim = cizim.createImageData(W, H);
  gecis = null;
  const g = new Uint8Array(W * H), liste = [], ust = yeri(document.querySelector(".acilis"));
  const boy = Math.max(3, Math.min(Math.round(birim * 1.4), Math.floor((ust.b * 0.62 - bosluk * (satirlar.length - 1)) / (7 * satirlar.length))));
  let y0 = Math.round((ust.b - boy * 7 * satirlar.length - bosluk * (satirlar.length - 1)) * 0.75);
  if (H > 130) y0 = Math.max(y0, 33); // Güneş yazıya değmesin.
  for (const s of satirlar) { harfleriDiz(g, liste, s, Math.round((W - genislik(s, birim)) / 2), y0, birim, boy); y0 += boy * 7 + bosluk; }
  dunya = new Dunya(W, H, g);
  harfler = new Harfler(dunya, liste);
  dunya.hareketAz = azHareket.matches;
  dunya.gece = gece;
  genislikIzi = alan.clientWidth;
  akan = basis = null;
  gorunumAl();
  sahne();
}
// Pencere değişince: genişlik aynıysa sahne bozulmadan uyarlanır.
function duzen() {
  if (alan.clientWidth !== genislikIzi) { kur(); return uyandir(); }
  const h = boyHesapla();
  if (h !== H) {
    H = tuval.height = h;
    resim = cizim.createImageData(W, H);
    gecis = null;
    dunya.boyutla(H);
    harfler.boyutla();
  }
  gorunumAl();
  ciz();
  uyandir();
}
function gorunumAl() {
  const t = tuval.getBoundingClientRect(), o = H / t.height;
  dunya.gorunum = { ust: Math.max(0, -t.top * o), alt: Math.min(H, (innerHeight - t.top) * o) };
}

// Açılış: çift kırmızı koltukta sarılmış oturur, turuncu kedi kucaklarında uyur.
function sahne() {
  const orta = Math.round(W / 2), koltuk = dunya.ekle("koltuk", orta, H - 7);
  otur(dunya, dunya.ekle("adam", orta - 10, H - 8), koltuk, 3700);
  otur(dunya, dunya.ekle("adam", orta + 10, H - 8, 0, 0, { kadin: true }), koltuk, 3800);
  const kedi = dunya.ekle("kedi", orta, H - 13, 0, 0, { renk: "turuncu" });
  uyut(kedi, -1);
  kucakla(kedi, koltuk);
  dunya.uykuSonu = dunya.zaman + 3500;
  dunya.olaylar.length = 0;
  if (azHareket.matches) for (let i = 0; i < 60; i++) dunya.adim();
}
// İlk oyuncakla birlikte sapan da gelir, kedi uyanır.
function hareketlendir() {
  if (dunya.uykuSonu) uyandirKedileri(dunya, true);
  if (dunya.sapan) return;
  const sx = Math.round(W * 0.13);
  dunya.sapan = new Sapan(dunya, sx, dunya.gorunum.ust + 30);
}

// ---- Sitenin sahibi ----
const BOYA = { K: LACIVERT, H: rgb("#6b3f2a"), h: rgb("#8d5a3b"), R: rgb("#ee3f73"), S: rgb("#f7cba4"), s: rgb("#dd9f76"),
  Y: rgb("#dfa224"), y: rgb("#b5780f"), B: rgb("#b5780f"), W: BEYAZ, M: rgb("#8c2f2f"), G: rgb("#1e90ff"), J: rgb("#2b2b34"), j: rgb("#16161c"), C: rgb("#5a3322"),
  N: rgb("#17171d"), n: rgb("#3a3a46"), D: rgb("#9a5a2c"), d: rgb("#7a431d"), T: rgb("#5b6178"), t: rgb("#474c61") };
const KB = {};
for (const k in KADIN_RENGI) KB[k] = rgb(KADIN_RENGI[k]);
KB.K = LACIVERT; KB.W = BEYAZ;
const SAPKA = [ // Siyah şapka, önünde kahverengi yuvarlak
  "......KKKKKKKKKK......",
  "....KKNNNDDDDNNNKK....",
  "...KNnnNDDDDDDNNNNK...",
  "...KNnNNDDDDDDNNNNK...",
  "...KNNNNDDDDdDNNNNK...",
  "...KNNNNNDdddNNNNNK...",
  "..KnnnnnnnnnnnnnnnnK..",
  "...KKKKKKKKKKKKKKKK...",
];
const SAC = ["......KKKKKKKKKK......", ".....KYYYBYYBYYYK....."]; // Şapkasızken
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
const GOVDE = [ // Kapüşonlu: boyunda kapüşon, bağcıklar, önde cep
  "....KKjjjjjjjjjjKK....",
  "...KJJjjSSSSSSjjJJK...",
  "...KJJKJjWjjWjJKJJK...",
  "...KJJKJJWJJWJJKJJK...",
  "...KJJKJJJJJJJJKJJK...",
  "...KJJKJjjjjjjJKJJK...",
  "...KSSKJjJJJJjJKSSK...",
  "....KKKjjjjjjjjKKK....",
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
let balonlar = [], dolu = []; // dolu: bu karede çizilen balonların yeri
function konus(c) { if (c.soz) balonlar.push(c); }
function balonCiz(c) {
  const harfler = [...c.soz.metin].map((h) => YAZI[h].split(" "));
  const en = harfler.reduce((t, h) => t + h[0].length + 1, -1);
  let x = Math.max(3, Math.min(W - en - 4, Math.round(c.x - en / 2)));
  let y = Math.max(4, Math.round(c.y - (c.tur === "kedi" ? 33 : 48) * (1 - 0.55 * (c.erime || 0)) + (c.n ? 30 - c.r : 0)));
  for (let i = 0; i < 4 && dolu.some((b) => x - 3 < b.x + b.en + 3 && b.x - 3 < x + en + 3 && Math.abs(y - b.y) < 13); i++) y = Math.max(4, y - 13); // Üst üste binen balon yukarı kayar.
  dolu.push({ x, y, en });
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
  const { resim: res } = CANAVAR[c.cins], h = res.length;
  if (c.erime > 0.05 || c.yutan) return eriCiz(c, 15, h, (x, y) => { const t = res[Math.floor(h - y)]?.[Math.floor(x * c.bakis + 7.5)]; return t && t !== "." ? CR[t] : null; });
  const cs = Math.cos(c.aci), sn = Math.sin(c.aci);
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
  const kd = c.kadin, renkler = kd ? KB : BOYA, es = sarilan(dunya, c);
  const bas = (sprite, y0, k = koy) => sprite.forEach((sira, j) => [...sira].forEach((h, i) => { if (h !== ".") k(i, y0 + j, renkler[h]); }));
  const kay = es ? (kd ? -1 : 1) * (c.opus ? 2 : 1) : c.opus && c.cift ? c.yon * 2 : 0, egik = es && kd && !c.opus ? 1 : 0; // Başlar birbirine yaslanır.
  const kafaKoy = (x, y, r) => koy(x + kay, y + egik, r);
  const ayak = c.terliksiz ? KB.S : KB.T, yuruyor = c.yuru && c.yerde, saskin = savruluyor(dunya, c);
  const hop = yuruyor ? Math.round(Math.abs(Math.sin(c.adimlar))) : 0;
  const govdeY = YERI - 14 - hop + (c.otur ? 1 : 0);
  // Bacaklar: şort, çıplak bacak, ayakkabı
  if (c.otur) for (const [x, y] of [[3, 0], [13, 0]]) for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) { // Öne uzanan bacaklar: diz, ayakkabı tabanı
    const kose = (i === 0 || i === 5) && (j === 0 || j === 6);
    if (!kose) koy(x + i, YERI - 7 + j + y, i === 0 || i === 5 || j === 6 ? LACIVERT : kd ? (j < 4 ? KB.P : ayak) : j < 3 ? BOYA.T : j < 4 ? BOYA.S : BEYAZ);
  }
  else if (!saskin) [[6, 0], [12, Math.PI]].forEach(([x, faz], i) => {
    let dx = yuruyor ? Math.round(Math.sin(c.adimlar + faz) * 2) : 0, kalk = yuruyor ? Math.max(0, Math.round(Math.cos(c.adimlar + faz) * 1.6)) : 0;
    if (c.vurus > 34 && i === (c.yon > 0 ? 1 : 0)) { dx = c.yon * 4; kalk = 3; } // Vuruş ayağı
    const alt = YERI - kalk;
    for (let y = govdeY + 8; y < alt; y++) {
      const ic = kd ? (y >= alt - 2 ? ayak : KB.P) : y >= alt - 2 ? BEYAZ : y < govdeY + 11 ? (y === govdeY + 10 ? BOYA.t : BOYA.T) : BOYA.S, kay = Math.round((dx * (y - govdeY - 7)) / 6);
      for (let k = 0; k < 4; k++) koy(x + k + kay, y, k === 0 || k === 3 || y === alt - 1 ? LACIVERT : ic);
    }
  });
  const govde = kd ? KADIN_GOVDE : GOVDE;
  bas(saskin ? govde.map((r, j) => (j < 2 ? r : "......" + r.slice(6, 16) + "......")) : govde, govdeY);
  if (kd && !saskin) for (const [x, y] of DOVME) koy(x, govdeY + y, KB.D);
  const kafaY = govdeY - 12;
  if (kd) bas(KADIN_KAFA, kafaY - 3, kafaKoy); else bas(KAFA, kafaY, kafaKoy);
  // Mavi gözler imleci izler.
  const im = c.bak || dunya.imlec, bx = c.x + Math.sin(c.aci) * 15, by = c.y - Math.cos(c.aci) * 15;
  const ox = im ? Math.sign(Math.round((im.x - bx) / 10)) : c.yon;
  const oy = im ? (im.y < by - 8 ? 0 : 1) : 1;
  for (const gx of [7, 12]) for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
    const goz = (c.kirp < 0 || c.opus) && !saskin ? (j ? LACIVERT : renkler.S) : null;
    // Göz bebeği 2 sütun mavi; ortadayken tek beyaz solda kalır.
    const mavi = ox < 0 ? i < 2 : i > 0;
    kafaKoy(gx + i, kafaY + 4 + j, goz || (mavi ? (j === oy && i === 1 ? LACIVERT : kd ? KB.I : BOYA.G) : BEYAZ));
  }
  if (kd) kadinSusu(c, kafaKoy, kafaY - 3, saskin);
  else {
    morar(c, kafaKoy, kafaY, saskin);
    if (c.sapkasiz) bas(SAC, kafaY - 2, kafaKoy);
    else bas(SAPKA, kafaY - 6 - (c.bayilma ? 2 : Math.round(c.sapka)), kafaKoy);
    if (c.otur && !c.opus) sigaraCiz(c, (x, y, r) => kafaKoy(AW - 1 - x, y, r), kafaY);
  }
  if (c.cift?.tur === "ozcekim" && c.cift.bas) for (let j = 0; j < 6; j++) for (let i = 0; i < 4; i++) koy((c.yon > 0 ? 0 : 18) + i, govdeY - 3 + j, i % 3 && j % 5 ? HUCRE[BUZ] : LACIVERT); // Telefon
  if (saskin && c.uzuv) uzuvCiz(c, 2, 4); // Bacaklar gövdenin arkasında
  if (c.atki) for (let y = 0; y < 3; y++) for (let x = 6; x < 16; x++) koy(x, kafaY + 12 + y, y === 2 || x === 6 || x === 15 ? LACIVERT : x % 4 === 1 ? BEYAZ : KIRMIZI);

  konus(c);
  const titre = c.sarsil ? (c.sarsil % 4 < 2 ? 1 : -1) : 0;
  const cs = Math.cos(c.aci), sn = Math.sin(c.aci), taban = c.y + c.r;
  if (c.yutan || c.erime > 0.25 || (c.erime > 0.05 && Math.abs(c.aci) < 0.07)) return eriCiz(c, AW, 44, (x, y) => adamResmi[Math.floor(YERI - y) * AW + Math.floor(x + AW / 2)]);
  if (Math.abs(c.aci) < 0.07) {
    const x0 = Math.round(c.x) + titre - AW / 2, y0 = Math.round(taban) - YERI;
    for (let n = 0; n < adamResmi.length; n++) if (adamResmi[n]) nokta(x0 + (n % AW), y0 + Math.floor(n / AW), adamResmi[n]);
    if (saskin && c.uzuv) uzuvCiz(c, 0, 2);
    if (es && kd) sarilanKol(c);
    return;
  }
  const u = 70;
  for (let j = Math.floor(c.y - u); j < c.y + u; j++) for (let i = Math.floor(c.x - u); i < c.x + u; i++) {
    const dx = i + 0.5 - c.x, dy = j + 0.5 - c.y;
    const x = Math.floor(dx * cs + dy * sn + AW / 2), y = Math.floor(-dx * sn + dy * cs + YERI - c.r);
    if (x >= 0 && x < AW && y >= 0 && y < AH && adamResmi[y * AW + x]) nokta(i, j, adamResmi[y * AW + x]);
  }
  if (saskin && c.uzuv) uzuvCiz(c, 0, 2);
}
// Küpe, çiçek, dağınık saç
function kadinSusu(c, koy, y, saskin) {
  const sal = Math.max(-1, Math.min(1, Math.round(-c.vx * 0.8 + Math.sin(dunya.zaman * 0.05) * 0.6)));
  for (const x of [5, 16]) for (const [i, j, r] of KUPE) koy(x + i + (j > 2 ? sal : 0), y + 11 + j, KB[r]);
  if (saskin || c.dagin > 0) for (const [i, j] of [[4, 0], [8, -1], [9, -2], [15, -1], [17, 0], [1, 8], [20, 6], [1, 13], [20, 14]]) koy(i, y + j, KB.E);
  if (saskin) for (const x of [9, 10, 11, 12]) koy(x, y + 12, KB.l);
  if (c.cicek) for (const [i, j] of [[1, 0], [0, 1], [2, 1], [1, 2]]) koy(15 + i, y + 3 + j, HUCRE[c.cicek]), koy(16, y + 4, HUCRE[KUM + 4]);
}
function sarilanKol(c) { // Adamın, omzunun arkasından dolanan eli
  const x = Math.round(c.x) + 5, y = Math.round(c.y + c.r) - 8;
  for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) {
    if ((i === 0 || i === 5) && (j === 0 || j === 4)) continue;
    nokta(x + i, y + j, !i || i === 5 || !j || j === 4 ? LACIVERT : i > 3 ? BOYA.J : BOYA.S);
  }
}
function terlikCiz(c) {
  const cs = Math.cos(c.aci), sn = Math.sin(c.aci);
  for (let j = Math.floor(c.y - 8); j < c.y + 8; j++) for (let i = Math.floor(c.x - 8); i < c.x + 8; i++) {
    const dx = i + 0.5 - c.x, dy = j + 0.5 - c.y, h = TERLIK[Math.floor(-dx * sn + dy * cs + 3)]?.[Math.floor(dx * cs + dy * sn + 5.5)];
    if (h && h !== ".") nokta(i, j, KB[h]);
  }
}
const KALP_RENGI = { K: LACIVERT, R: rgb("#f0386b"), W: BEYAZ };
function kalpCiz(k) {
  const s = KALP[k.boy], x = Math.round(k.x - s[0].length / 2), y = Math.round(k.y - s.length / 2), a = Math.min(1, k.omur / 30);
  s.forEach((sira, j) => [...sira].forEach((h, i) => { if (h !== ".") nokta(x + i, y + j, KALP_RENGI[h], a); }));
}
// Savrulan kol ve bacaklar: önce kalın çizgi, üstüne renk.
function uzuvCiz(c, bas, son) {
  for (let k = bas; k < son; k++) {
    const l = c.uzuv[k], yol = [];
    for (let i = 1; i < l.length; i++) for (let t = 0; t < 1; t += 0.34) yol.push([l[i - 1].x + (l[i].x - l[i - 1].x) * t, l[i - 1].y + (l[i].y - l[i - 1].y) * t, i - 1 + t]);
    for (const [x, y] of yol) for (let j = -1; j <= 2; j++) for (let i = -1; i <= 2; i++) if ((i > -1 && i < 2) || (j > -1 && j < 2)) nokta(Math.floor(x) + i, Math.floor(y) + j, LACIVERT);
    for (const [x, y, u] of yol) {
      const r = c.kadin ? (k < 2 ? KB.S : u > 3 ? (c.terliksiz ? KB.S : KB.T) : KB.P) : k < 2 ? (u > 3 ? BOYA.S : BOYA.J) : u < 1.7 ? BOYA.T : u > 3 ? BEYAZ : BOYA.S;
      for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) nokta(Math.floor(x) + i, Math.floor(y) + j, r);
    }
  }
}
function sapkaCiz(c) {
  const cs = Math.cos(c.aci), sn = Math.sin(c.aci);
  for (let j = Math.floor(c.y - 13); j < c.y + 13; j++) for (let i = Math.floor(c.x - 13); i < c.x + 13; i++) {
    const dx = i + 0.5 - c.x, dy = j + 0.5 - c.y, h = SAPKA[Math.floor(-dx * sn + dy * cs + 4)]?.[Math.floor(dx * cs + dy * sn + 11)];
    if (h && h !== ".") nokta(i, j, BOYA[h]);
  }
}

// ---- Çizim ----
function nokta(x, y, c, a = 1) {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const p = resim.data, n = (y * W + x) * 4;
  for (let i = 0; i < 3; i++) p[n + i] = a === 1 ? c[i] : p[n + i] * (1 - a) + c[i] * a;
}
// Çarpan cisim temas yönünde yassılır, hızlı uçan gidiş yönünde uzar.
function daireCiz(c, boya) {
  const r = c.r, h = Math.hypot(c.vx, c.vy), uza = c.ez ? 0 : Math.min(0.22, Math.max(0, h - 5) * 0.045);
  const e = c.ez || -uza, ex = c.ez ? c.ezX : h ? c.vx / h : 0, ey = c.ez ? c.ezY : h ? c.vy / h : 1;
  const mx = c.x - (c.ez > 0 ? ex * r * e : 0), my = c.y - (c.ez > 0 ? ey * r * e : 0), u = r * (1 + Math.abs(e));
  for (let j = Math.floor(my - u); j <= my + u; j++) for (let i = Math.floor(mx - u); i <= mx + u; i++) {
    let dx = i + 0.5 - mx, dy = j + 0.5 - my;
    if (e) {
      const a = (dx * ex + dy * ey) / (1 - e), b = (-dx * ey + dy * ex) / (1 + e * 0.7);
      dx = a * ex - b * ey; dy = a * ey + b * ex;
    }
    const d = Math.hypot(dx, dy);
    if (d <= r) nokta(i, j, boya(dx, dy, d));
  }
}
function topCiz(c) {
  const cs = Math.cos(-c.aci), sn = Math.sin(-c.aci);
  const dolu = c.av?.faz === "salla" ? KIRMIZI : c.icinde && (c.icinde.n ? SLIME[c.icinde.renk][0] : c.icinde.tur === "kedi" ? KEDI_BOYA[c.icinde.renk].T : c.icinde.tur === "adam" ? BOYA.J : KIRMIZI);
  daireCiz(c, (dx, dy, d) => {
    if (d > c.r - 1.1) return LACIVERT;
    const lx = dx * cs - dy * sn, ly = dx * sn + dy * cs, o = Math.hypot(lx, ly);
    if (c.acik && Math.abs(ly) < 1 + c.acik / 7) return BEYAZ;
    if (o < 1.7) return dolu && (!c.av || c.av.bek % 18 < 10) ? dolu : BEYAZ;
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
  const [ana, koyu, acik] = SLIME[s.renk].map((r, i) => (s.buzlu ? karistir(r, i === 1 ? HUCRE[BUZ] : BEYAZ, 0.55) : ton(r, i === 1 ? KOYU_TAS : KUM_TASI)));
  dunya.kapla(s, (n) => dolu.add(n));
  let ust = Infinity, alt = -Infinity;
  for (const p of s.n) { ust = Math.min(ust, p.y); alt = Math.max(alt, p.y); }
  for (const n of dolu) {
    const x = n % W, y = (n - x) / W;
    const kenar = !dolu.has(n - 1) || !dolu.has(n + 1) || !dolu.has(n - W) || !dolu.has(n + W);
    const benek = sert && !s.buzlu && benekler[((y - Math.round(s.y)) * 37 + (x - Math.round(s.x)) + 4096) & 1023] < sert * 0.4;
    if (kenar) nokta(x, y, koyu);
    else if (benek) nokta(x, y, KOYU_TAS);
    else if (Math.hypot(x - s.yuz.x + s.r * 0.42, y - s.yuz.y + s.r * 0.4) < 1.7) nokta(x, y, BEYAZ);
    else nokta(x, y, y > alt - 4 ? koyu : y < ust + 3 ? acik : ana, tas ? 1 : (s.yut ? 0.3 : y > alt - 4 ? 0.55 : 0.9) - su * 0.2);
  }
  konus(s);
  if (s.yut) { // Dolu ağız: gözler kısık, yanaklar şişik.
    const gy = Math.round(ust) + 4, x = Math.round(s.yuz.x);
    for (const g of [-6, 4]) for (let i = 0; i < 3; i++) nokta(x + g + i, gy - (i === 1 ? 1 : 0), LACIVERT);
    return;
  }
  const yuz = (x, y, c) => { if (dolu.has(y * W + x)) nokta(x, y, c); };
  // Gözler imlece, yoksa gittiği yöne bakar.
  const im = dunya.imlec, kac = im ? Math.max(-2, Math.min(2, (im.x - s.yuz.x) / 12)) : s.bakis * 1.5;
  const gy = Math.round(s.yuz.y + (im ? Math.max(-1, Math.min(1, (im.y - s.yuz.y) / 14)) : 0)) - 2;
  const saskin = Math.hypot(s.vx, s.vy) > 2.4 || s === dunya.tutulan;
  for (const g of [-4, 3]) {
    const gx = Math.round(s.yuz.x + g + kac);
    if (tas || (s.kirp < 0 && !saskin)) { yuz(gx, gy + 1, LACIVERT); yuz(gx + 1, gy + 1, LACIVERT); continue; }
    for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) yuz(gx + i, gy + j, LACIVERT);
    yuz(gx, gy, BEYAZ);
  }
  const ax = Math.round(s.yuz.x + kac);
  if (tas) for (const i of [-1, 0, 1, 2]) yuz(ax + i, gy + 4, LACIVERT);
  else if (saskin) for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) yuz(ax + i, gy + 4 + j, LACIVERT);
  else for (const [i, j] of [[-1, 0], [0, 1], [1, 1], [2, 0]]) yuz(ax + i, gy + 3 + j, LACIVERT);
}
// Yakalanan avın hücreleri kırmızı ışıkla topa akar.
function isinlaCiz(c) {
  const a = c.av;
  if (a?.faz !== "isin") return;
  a.h.forEach(([x, y], i) => {
    const k = Math.min(1, Math.max(0, (a.t - 8 - (i % 11)) / 30)), o = k * k, s = Math.sin(k * Math.PI) * 5 * (i % 2 ? 1 : -1);
    if (k >= 1) return;
    const u = Math.hypot(c.x - x, c.y - y) || 1, px = Math.floor(x + (c.x - x) * o - ((c.y - y) / u) * s), py = Math.floor(y + (c.y - y) * o + ((c.x - x) / u) * s);
    const r = a.t < 8 || i % 4 === 0 ? BEYAZ : KIRMIZI;
    nokta(px, py, r); nokta(px + 1, py, r);
  });
}
// ---- Kedi ----
const KEDI_BOYA = {};
for (const r in KEDI_RENGI) { KEDI_BOYA[r] = { K: LACIVERT }; for (const k in KEDI_RENGI[r]) KEDI_BOYA[r][k] = rgb(KEDI_RENGI[r][k]); }
const kediTuval = new Array(KW * KH);
function kediCiz(c) {
  const kalin = c.durum === "tisla" || c.kabar ? 2 : 1, KR = KEDI_BOYA[c.renk];
  if (!c.yutan) c.kuyruk.forEach((p) => { for (let j = -kalin; j <= kalin + 1; j++) for (let i = -kalin; i <= kalin + 1; i++) if ((i > -kalin && i <= kalin) || (j > -kalin && j <= kalin)) nokta(Math.floor(p.x) + i, Math.floor(p.y) + j, LACIVERT); });
  if (!c.yutan) c.kuyruk.forEach((p, n) => { for (let j = 1 - kalin; j <= kalin; j++) for (let i = 1 - kalin; i <= kalin; i++) nokta(Math.floor(p.x) + i, Math.floor(p.y) + j, n > 5 ? KR.C : n % 3 === 2 ? KR.t : KR.T); });
  kediTuval.fill(null);
  kediResmi(c, (x, y, h) => { if (x >= 0 && x < KW && y >= 0 && y < KH) kediTuval[y * KW + x] = h; }, c === dunya.tutulan || c.askida);
  konus(c);
  if (c.erime > 0.05 || c.yutan) return eriCiz(c, KW, 26, (x, y) => KR[kediTuval[Math.floor(KTABAN - y) * KW + Math.floor(x * c.bakis + KW / 2)]]);
  const duz = Math.abs(c.aci) < 0.07, cs = duz ? 1 : Math.cos(c.aci), sn = duz ? 0 : Math.sin(c.aci), mx = Math.round(c.x), my = duz ? Math.round(c.y + c.r) - c.r : c.y;
  for (let j = Math.floor(my - 24); j < my + 24; j++) for (let i = mx - 24; i < mx + 24; i++) {
    const dx = i + 0.5 - mx, dy = j + 0.5 - my;
    const h = kediTuval[Math.floor(-dx * sn + dy * cs + KTABAN - c.r) * KW + Math.floor((dx * cs + dy * sn) * c.bakis + KW / 2)];
    if (h && Math.abs(dx * cs + dy * sn) < KW / 2) nokta(i, j, KR[h]);
  }
  const k = c.kavga; // Kavganın tozu
  if (k?.bas && k.t > 55) for (let n = 0; n < 7; n++) {
    const a = n * 0.9 + dunya.zaman * 0.21, u = 9 + Math.sin(dunya.zaman * 0.3 + n * 2) * 3, r = 3 + (n % 3);
    const mx = k.mx + Math.cos(a) * u, my = k.my + Math.sin(a) * u * 0.8;
    for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = i * i + j * j; if (d <= r * r) nokta(Math.floor(mx + i), Math.floor(my + j), d > (r - 1) * (r - 1) ? GRI : BEYAZ, 0.85); }
  }
}
// ---- Sapan ----
const TAHTA = rgb("#8d5a3b"), KOYU_TAHTA = rgb("#6b3f2a"), LASTIK = rgb("#e8352e");
function cizgi(x1, y1, x2, y2, r) {
  const u = Math.max(1, Math.ceil(Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1))));
  for (let k = 0; k <= u; k++) { const x = Math.round(x1 + ((x2 - x1) * k) / u), y = Math.round(y1 + ((y2 - y1) * k) / u); nokta(x, y, r); nokta(x, y + 1, r); }
}
function kol(s, yon) { // Gövdeden çatala uzanan kol
  const x = Math.round(s.x), y = Math.round(s.y);
  for (let j = 0; j < 13; j++) {
    const k = Math.round(yon * Math.min(8, 2 + j * 1.1)) - 2;
    for (let i = -1; i < 5; i++) nokta(x + k + i, y - 14 - j, i === -1 || i === 4 || j === 12 ? LACIVERT : i === 3 ? KOYU_TAHTA : TAHTA);
  }
}
function sapanArka(s) {
  const x = Math.round(s.x), y = Math.round(s.y);
  cizgi(x + 8, y - BOY + 3, s.p.x, s.p.y, KOYU_KIRMIZI);
  kol(s, 1); kol(s, -1);
  for (let j = 0; j < 15; j++) for (let i = -3; i < 3; i++) nokta(x + i, y - 1 - j, i === -3 || i === 2 || !j ? LACIVERT : i === 1 ? KOYU_TAHTA : TAHTA);
}
function sapanOn(s) {
  const x = Math.round(s.x), y = Math.round(s.y), { yuk, p } = s;
  if (yuk?.mal) for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) if (i * i + j * j < 28) {
    const b = benekler[(i + 5) * 11 + j + 5];
    const r = yuk.mal === "kum" ? HUCRE[KUM + yuk.renk * 2 + (b < 0.3 ? 1 : 0)] : yuk.mal === "su" ? (j < -2 && i < 0 ? SU_YUZU : HUCRE[SU]) : yuk.mal === "tohum" ? (b < 0.4 ? HUCRE[BITKI] : HUCRE[TOHUM]) : ALEV[1 + Math.floor((b * 3 + dunya.zaman * 0.1) % 3)];
    nokta(Math.round(p.x) + i, Math.round(p.y) + j, r);
  }
  cizgi(x - 8, y - BOY + 3, p.x, p.y, LASTIK);
  for (let i = -3; i <= 3; i++) for (let j = 0; j < 3; j++) if (Math.abs(i) < 3 || j === 1) nokta(Math.round(p.x) + i, Math.round(p.y) + j + (yuk ? 2 : -1), KOYU_TAHTA);
  s.yol().forEach(([a, b], i) => { const u = i % 2 ? 0 : 1; for (let j = 0; j <= u; j++) for (let k = 0; k <= u; k++) nokta(Math.floor(a) + k, Math.floor(b) + j, HUCRE[HARF], Math.max(0.35, 1 - i * 0.02)); });
}
// Eriyen canlı: alçalır, tabana doğru yayılır, kenarları dalgalanır. al(x, y): ortadan yatay, tabandan yukarı.
function eriCiz(c, en, boy, al) {
  const o = c.yutan ? 0.56 : 1, e = Math.max(c.erime || 0, c.yutan ? 0.12 : 0), taban = Math.round(c.y + c.r), k = (1 - 0.6 * e) * o, z = dunya.zaman * 0.05;
  for (let j = 0; j < boy * k; j++) {
    const v = (j + 0.5) / (boy * k), yay = (1 + e * (0.35 + 1.5 * (1 - v) ** 3)) * o, kay = Math.sin(v * 8 + z) * e * 2.2 * v, u = Math.ceil((en / 2) * yay + 3);
    for (let i = -u; i <= u; i++) {
      const x = (i + 0.5 - kay) / yay;
      if (Math.abs(x) >= en / 2) continue;
      const ak = Math.sin(x * 1.7) * 0.5 + Math.sin(x * 0.9 + 2) * 0.5, r = al(x, Math.min(boy - 0.01, Math.max(0, (v + ak * e * 0.06 * v) * boy))); // Sütun sütun akar.
      if (r) nokta(Math.round(c.x) + i, taban - 1 - j, r);
    }
  }
}
function buzCiz(c) { // Buz kalıbı
  const [u, ust] = c.tur === "adam" ? [14, c.sapkasiz ? 35 : 39] : c.tur === "kedi" ? [18, 21] : [11, 17], x0 = Math.round(c.x), y0 = Math.round(c.y + c.r) - 1;
  for (let j = 0; j <= ust; j++) for (let i = -u; i <= u; i++) {
    const kose = Math.min(u - Math.abs(i), j, ust - j) === 0;
    if (Math.min(j, ust - j) + u - Math.abs(i) < 2) continue;
    if (kose) nokta(x0 + i, y0 - j, BEYAZ, 0.95);
    else nokta(x0 + i, y0 - j, (i + j + 90) % 17 < 3 ? BEYAZ : HUCRE[BUZ], (i + j + 90) % 17 < 3 ? 0.6 : 0.42);
  }
}
function atkiCiz(l) {
  for (const [kalin, renkli] of [[1, 0], [0, 1]]) l.forEach((p, i) => { for (let j = -kalin; j <= 1 + kalin; j++) for (let k = -kalin; k <= 1 + kalin; k++) nokta(Math.floor(p.x) + k, Math.floor(p.y) + j, !renkli ? LACIVERT : i % 3 === 2 ? BEYAZ : KIRMIZI); });
}
const karYuzeyi = (r) => (dx, dy, d) => (d > r - 1.1 ? KAR_GOLGE : dx + dy > r * 0.7 ? KAR_GOLGE : HUCRE[KAR]);
const KAR_GOLGE = rgb("#b4c6ea"), HAVUC = rgb("#ff7a1a");
function kardanCiz(c) {
  const [g, b] = dunya.daireler(c), bak = dunya.imlec ? Math.sign(dunya.imlec.x - c.x) || 1 : 1;
  for (const yon of [-1, 1]) cizgi(g.x + yon * 7, g.y - 3, g.x + yon * 15, g.y - 9, KOYU_TAHTA);
  daireCiz(c, karYuzeyi(c.r));
  daireCiz({ ...b, vx: 0, vy: 0 }, karYuzeyi(b.r));
  const x = Math.round(b.x), y = Math.round(b.y);
  for (const i of [-2, 2]) nokta(x + i + bak, y - 2, LACIVERT);
  for (let i = 0; i < 4; i++) nokta(x + bak * (1 + i), y, HAVUC);
  for (const j of [-3, 1]) nokta(Math.round(g.x) + bak, Math.round(g.y) + j, LACIVERT);
}
const KOLTUK = rgb("#d92f3a"), ACIK_KOLTUK = rgb("#f2656a"), KOYU_KOLTUK = rgb("#a11c2c"), DUMAN = rgb("#ffffff");
const dolgu = (x, y, en, boy, ic, golge) => { // Köşesi kırpılmış, konturlu minder
  for (let j = 0; j < boy; j++) for (let i = 0; i < en; i++) {
    const kx = Math.min(i, en - 1 - i), ky = Math.min(j, boy - 1 - j);
    if (kx + ky < 2) continue;
    nokta(x + i, y + j, !kx || !ky || kx + ky === 2 ? LACIVERT : j === 1 ? ACIK_KOLTUK : j > boy - 4 ? golge : ic);
  }
};
function koltukCiz(c) { // Arkalık, oturak, ayaklar
  const x = Math.round(c.x), y = Math.round(c.y + c.r);
  for (const i of [-24, 21]) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) nokta(x + i + k, y - 1 - j, KOYU_TAHTA);
  for (const i of [-23, 0]) dolgu(x + i, y - 28, 23, 24, KOLTUK, KOYU_KOLTUK);
  for (const i of [-21, 0]) dolgu(x + i, y - 11, 21, 9, KOLTUK, KOYU_KOLTUK);
}
function kolluklariCiz(c) {
  const x = Math.round(c.x), y = Math.round(c.y + c.r);
  for (const i of [-27, 20]) dolgu(x + i, y - 17, 7, 15, KOLTUK, KOYU_KOLTUK);
}
function sigaraCiz(c, koy, kafaY) { // Ağzının kenarında; nefes çekerken eli gider, kor parlar.
  const cek = cekiyor(c), y = kafaY + 9;
  for (let i = 0; i < 6; i++) koy(14 + i, y, i > 4 ? (cek && dunya.zaman % 8 < 5 ? ALEV[1] : HUCRE[KUM + 4]) : i < 1 ? HUCRE[KUM + 5] : BEYAZ);
  for (let i = 0; i < 7; i++) koy(14 + i, y + 1, LACIVERT);
  if (!cek) return;
  for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) koy(17 + i, y + 2 + j, i === 0 || i === 3 ? LACIVERT : j < 3 ? BOYA.S : BOYA.J);
}
function dumanCiz() {
  for (const p of dunya.duman) {
    const a = Math.min(0.62, (p.omur / p.son) * 0.75), u = Math.max(0, Math.round(p.r) - 1);
    const x = Math.floor(p.x), y = Math.floor(p.y);
    for (let j = -u; j <= u; j++) for (let i = -u; i <= u; i++) if (i * i + j * j <= u * u + 0.5) nokta(x + i, y + j, DUMAN, a);
  }
}
const CIZER = { koltuk: koltukCiz, kartopu: (c) => daireCiz(c, karYuzeyi(c.r)), kardan: kardanCiz, kedi: kediCiz, sapka: sapkaCiz, terlik: terlikCiz, slime: slimeCiz, top: topCiz, bomba: bombaCiz, adam: adamCiz, canavar: canavarCiz };
const ALEV = ["#ffffff", "#ffe08a", "#ff7a1a", "#e8352e"].map(rgb);
const gokYeri = () => ({ x: Math.round(W / 2), y: 12, r: 7 + Math.round(sicak(dunya) * 3) });
const YILDIZ = Array.from({ length: 46 }, () => [Math.random(), Math.random() * 0.8, Math.random() * 6]);
function gokCiz() {
  const g = gokYeri(), t = azHareket.matches ? 0 : dunya.zaman * 0.01;
  const arka = (x, y, r) => { if (x >= 0 && x < W && y >= 0 && y < H && !dunya.izgara[y * W + x]) nokta(x, y, r); };
  if (gece) for (const [x, y, f] of YILDIZ) if (Math.sin(t * 3 + f) > -0.7) arka(Math.floor(x * W), Math.floor(y * H), Math.sin(t * 3 + f) > 0.6 ? BEYAZ : SU_YUZU);
  const gunes = karistir(HUCRE[KUM + 4], KIZGIN_GUNES, sicak(dunya));
  for (let j = -14; j <= 14; j++) for (let i = -14; i <= 14; i++) {
    const d = Math.hypot(i, j);
    if (gece) {
      if (d < g.r && Math.hypot(i + 3.2, j + 1.6) > g.r - 0.8) arka(g.x + i, g.y + j, BEYAZ);
    } else if (d < g.r) arka(g.x + i, g.y + j, Math.hypot(i + 2, j + 2) < 2.2 ? BEYAZ : gunes);
    else if (d > g.r + 1.4 && d < g.r + 4 && Math.abs(Math.sin((Math.atan2(j, i) + t) * 4)) > 0.86) arka(g.x + i, g.y + j, gunes);
  }
}
// Güneşe tıklanınca yeni renkler gökten daire olarak yayılır.
function gunuDegistir() {
  if (gecis) return;
  gecis = { eski: resim.data.slice(), r: 0 };
  gece = dunya.gece = !gece;
  boyaDegistir(gece ? GECE : GUNDUZ);
  document.body.classList.toggle("gece", gece);
  if (gece) { kesfet("gece"); dunya.duyur("gece", gokYeri().x, gokYeri().y); }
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
// Harf renkleri: vuruldukça alttan dolar, partide döner, finalden sonra altındır.
const PARTI = ["#ee3f73", "#2c6bed", "#ff7a1a", "#9b6bf2", "#1f8f4a"].map(rgb), ALTIN = rgb("#b35a00"), ALTIN_GECE = rgb("#ffe08a");
let harfBoyasi = [];
function susle() {
  const parti = harfler.liste.some((l) => l.eylem === "parti");
  harfBoyasi = harfler.liste.map((l) => ({
    ana: parti ? PARTI[(l.i + Math.floor(dunya.zaman / 60)) % PARTI.length] : harfler.altin ? (gece ? ALTIN_GECE : ALTIN) : HUCRE[HARF],
    sinir: l.vurus ? l.y + l.b * (1 - l.vurus / 3) : Infinity,
  }));
}
function harfRengi(n) {
  const b = harfBoyasi[harfler.sahip[n] - 1];
  if (!b) return HUCRE[HARF];
  const y = Math.floor(n / W);
  if (y >= b.sinir) return PARTI[0];
  if (harfler.altin && !azHareket.matches && ((n % W) + y + W * 9 - dunya.zaman) % 170 < 5) return BEYAZ;
  return b.ana;
}
function isinCiz(yol) {
  for (let i = 1; i < yol.length; i++) {
    const [x1, y1] = yol[i - 1], [x2, y2] = yol[i], u = Math.ceil(Math.hypot(x2 - x1, y2 - y1)) || 1;
    for (let k = 0; k <= u; k++) {
      const x = Math.floor(x1 + ((x2 - x1) * k) / u), y = Math.floor(y1 + ((y2 - y1) * k) / u);
      nokta(x + 1, y, KIRMIZI, 0.6); nokta(x - 1, y, KIRMIZI, 0.6); nokta(x, y + 1, KIRMIZI, 0.6); nokta(x, y - 1, KIRMIZI, 0.6);
      nokta(x, y, BEYAZ);
    }
  }
}
const SIYAH = [8, 6, 24];
function delikCiz(l) {
  const mx = l.x + l.w / 2, my = l.y + l.b / 2, r = Math.min(8.5, l.t * 0.3) * (l.t > 230 ? Math.max(0.3, 1 - (l.t - 230) / 90) : 1);
  for (let j = -12; j <= 12; j++) for (let i = -9; i < 9; i++) {
    const d = Math.hypot(i + 0.5, j + 0.5), a = Math.atan2(j, i);
    if (d < r * 0.7) nokta(Math.floor(mx + i), Math.floor(my + j), SIYAH);
    else if (d < r) nokta(Math.floor(mx + i), Math.floor(my + j), Math.sin(a * 2 + d - l.t * 0.25) > 0 ? SLIME[1][0] : SIYAH);
  }
}
// Uzun süre dokunulmazsa O'nun içinde bir göz açılır.
const oHarfi = () => harfler.liste[3];
function gozCiz() {
  const l = oHarfi(), ac = performance.now() - sonGirdi > 11000 && !l.eylem && !basis;
  goz = Math.max(0, Math.min(1, goz + (ac ? 0.03 : -0.12)));
  if (!goz) return;
  const mx = l.x + l.w / 2, my = l.y + l.b * 0.45, kirp = dunya.zaman % 210 < 8 ? 0.1 : 1, b = 7 * goz * kirp;
  const im = dunya.imlec, a = im ? Math.atan2(im.y - my, im.x - mx) : dunya.zaman * 0.02, ix = Math.cos(a) * 3, iy = Math.sin(a) * 2;
  for (let j = -8; j <= 8; j++) for (let i = -9; i < 9; i++) {
    const x = i + 0.5, y = j + 0.5, k = (x / 9) ** 2 + (y / Math.max(b, 0.8)) ** 2;
    if (k > 1) continue;
    const d = Math.hypot(x - ix, y - iy);
    nokta(Math.floor(mx + i), Math.floor(my + j), k > 0.72 ? LACIVERT : d < 1.6 ? LACIVERT : d < 3.6 ? BOYA.G : BEYAZ);
  }
}
// Şok dalgası: halkanın geçtiği yerde görüntü dışa doğru bükülür.
function dalgaCiz(w) {
  const p = resim.data, r = w.r, kalin = 9, guc = 6 * (1 - r / w.son), kop = p.slice();
  for (let y = Math.max(0, Math.floor(w.y - r)); y <= Math.min(H - 1, w.y + r); y++) for (let x = Math.max(0, Math.floor(w.x - r)); x <= Math.min(W - 1, w.x + r); x++) {
    const dx = x + 0.5 - w.x, dy = y + 0.5 - w.y, d = Math.hypot(dx, dy);
    if (d > r || d < r - kalin || d < 1) continue;
    const k = Math.sin(((r - d) / kalin) * Math.PI) * guc, sx = Math.round(x - (dx / d) * k), sy = Math.round(y - (dy / d) * k);
    if (sx < 0 || sy < 0 || sx >= W || sy >= H) continue;
    const n = (y * W + x) * 4, m = (sy * W + sx) * 4, isik = r - d < 1.2 ? 45 * (1 - r / w.son) : 0;
    p[n] = kop[m] + isik; p[n + 1] = kop[m + 1] + isik; p[n + 2] = kop[m + 2] + isik;
  }
}
// ---- Hava ----
const SICAK_ZEMIN = rgb("#ff9f2e"), FIRTINA_ZEMIN = rgb("#4a5596"), YAGMUR_ZEMIN = rgb("#d9b23a"), KIZGIN_GUNES = rgb("#ee3a1c"), BULUT = rgb("#8f97b8"), KOYU_BULUT = rgb("#6d7599");
let zemin = ZEMIN, bulut = 0;
function havaHesapla() {
  const s = sicak(dunya), k = soguk(dunya);
  bulut += ((dunya.yagmur ? 1 : 0) - bulut) * 0.02;
  if (bulut < 0.01) bulut = 0;
  zemin = karistir(ZEMIN, gece ? FIRTINA_ZEMIN : SICAK_ZEMIN, gece ? k * 0.75 : s * 0.8);
  if (!gece && bulut) zemin = karistir(zemin, YAGMUR_ZEMIN, bulut * 0.9);
}
function bulutCiz() {
  if (!bulut) return;
  const n = Math.ceil(W / 34);
  for (let b = 0; b <= n; b++) {
    const mx = (b * 34 + dunya.zaman * 0.12 * dunya.ruzgarYonu + W * 9) % (W + 34) - 17, my = -14 + bulut * (18 + (b % 3) * 4);
    for (const [ox, oy, r] of [[-11, 2, 8], [0, 0, 11], [11, 3, 8]]) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r) nokta(Math.floor(mx + ox + i), Math.floor(my + oy + j), j > r * 0.35 ? KOYU_BULUT : BULUT);
  }
}
function havaCiz() {
  const p = resim.data, g = dunya.izgara, s = sicak(dunya), k = soguk(dunya);
  if (s > 0.3) for (let n = 0; n < g.length - W; n++) if (g[n] === HARF && g[n + W] !== HARF) { // Harfler damlar.
    const x = n % W, y = (n - x) / W, b = Math.max(0, benekler[(x * 7) & 1023] - 0.45) * 22 * (s - 0.3) * (0.8 + 0.2 * Math.sin(dunya.zaman * 0.03 + x));
    for (let j = 1; j <= b; j++) if (!g[n + W * j]) nokta(x, y + j, HUCRE[HARF]);
  }
  for (const u of dunya.sarkitlar) for (let j = 0; j < u.boy; j++) {
    const en = j < u.boy * 0.35 ? 1 : 0;
    for (let i = -en; i <= en; i++) nokta(u.x + i, Math.floor(u.y) + j, i < 0 || j > u.boy - 2 ? BEYAZ : HUCRE[BUZ]);
  }
  bulutCiz();
  if (s > 0.15) for (let y = Math.floor(H * 0.35); y < H; y++) { // Sıcakta hava titrer.
    const u = Math.round(Math.sin(y * 0.42 - dunya.zaman * 0.09) * s * 1.3), n = y * W * 4;
    if (u > 0) p.copyWithin(n + u * 4, n, n + (W - u) * 4); else if (u < 0) p.copyWithin(n, n - u * 4, n + W * 4);
  }
  if (k > 0.1) for (let y = 0; y < H; y++) for (let i = 0; i < 12; i++) { // Kenarlar buz tutar.
    if (i > k * (1 + 6 * benekler[(y * 13) & 1023])) break;
    nokta(i, y, BEYAZ, 0.75 - i * 0.05); nokta(W - 1 - i, y, BEYAZ, 0.75 - i * 0.05);
  }
}
const isikRengi = {};
function ciz() {
  const p = resim.data, g = dunya.izgara;
  const sus = harfler.altin || harfler.aktif;
  if (sus) susle();
  havaHesapla();
  for (let n = 0; n < g.length; n++) {
    const t = g[n], c = t === HARF && sus ? harfRengi(n) : t === SU && (n < W || g[n - W] === 0) ? SU_YUZU : t ? HUCRE[t] : zemin;
    p[n * 4] = c[0]; p[n * 4 + 1] = c[1]; p[n * 4 + 2] = c[2]; p[n * 4 + 3] = 255;
  }
  gokCiz();
  balonlar = [];
  for (const t of dunya.parcaciklar) {
    const x = Math.floor(t.x), y = Math.floor(t.y);
    nokta(x, y, HUCRE[t.t]);
    if (t.hava && t.t === KAR && Math.abs(t.vx) > 1) nokta(x - Math.sign(t.vx), y, HUCRE[KAR], 0.5); // Tipide iz bırakır.
    if (t.hava && t.t === SU) for (let i = 1; i < 5; i++) nokta(Math.floor(t.x - t.vx * i * 0.2), y - i, HUCRE[SU], 0.7);
  }
  if (dunya.sapan) sapanArka(dunya.sapan);
  // Yutulan slime'ın arkasında; koltuktakiler, sarılan ve kucaktaki kedi sırayla önde çizilir.
  const sira = (c) => (c.yutan ? -1 : c.kucak ? 3 : c.otur ? (c.kadin ? 2 : 1) : 0);
  const sirali = dunya.cisimler.some(sira) ? [...dunya.cisimler].sort((a, b) => sira(a) - sira(b)) : dunya.cisimler;
  for (const c of sirali) {
    if (c.atki && !c.askida && c.erime < 0.3) atkiCiz(c.atki);
    const titre = c.donuk > 0.45 && !c.buz && !c.n && c.tur !== "koltuk" ? (dunya.zaman % 6 < 3 ? 0.6 : -0.6) : 0; // Soğuktan titrer.
    c.x += titre;
    CIZER[c.tur](c);
    c.x -= titre;
    if (c.buz && !c.askida) buzCiz(c);
    if (c.otur) kolluklariCiz(c.otur.k);
    else if (c.tur === "koltuk" && !dunya.cisimler.some((a) => a.otur?.k === c)) kolluklariCiz(c);
  }
  if (dunya.sapan) sapanOn(dunya.sapan);
  for (const c of dunya.cisimler) if (c.av) isinlaCiz(c);
  for (const a of dunya.alevler) {
    const r = ALEV[a.omur > 45 ? 0 : a.omur > 28 ? 1 : a.omur > 12 ? 2 : 3], x = Math.floor(a.x), y = Math.floor(a.y);
    nokta(x, y, r); nokta(x, y - 1, r, 0.7);
    if (a.omur > 20) nokta(x + 1, y, r, 0.7);
  }
  dumanCiz();
  dunya.kalpler.forEach(kalpCiz);
  dunya.simsekler.forEach(simsekCiz);
  for (const u of harfler.ucanlar) nokta(Math.floor(u.x), Math.floor(u.y), HUCRE[HARF]);
  for (const l of harfler.liste) { if (l.isin) isinCiz(l.isin); if (l.eylem === "delik") delikCiz(l); }
  dunya.dalgalar.forEach(dalgaCiz);
  havaCiz();
  gozCiz();
  dolu = [];
  balonlar.sort((a, b) => b.y - a.y).forEach(balonCiz);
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
let son = 0, birikim = 0, gozSayaci = 0;
// Sert çarpan top harfi hoplatır.
function carpti({ x, y }) {
  const l = harfler.bul(x, y);
  if (l) harfler.carp(l);
}
let pencere = [screenX, screenY];
function kare(t) {
  dongu = 0;
  const px = screenX - pencere[0], py = screenY - pencere[1];
  pencere = [screenX, screenY];
  if (Math.abs(px) + Math.abs(py) > 12 && Math.abs(px) + Math.abs(py) < 400) harfler.calkala(px, py);
  birikim += Math.min(t - son, 50);
  son = t;
  for (; birikim >= 1000 / 60; birikim -= 1000 / 60) {
    if (akan) dunya.dok(dunya.imlec.x, dunya.imlec.y, akan, renk);
    if (dunya.donma > 0) { dunya.donma--; continue; }
    harfler.adim();
    dunya.adim();
  }
  for (const [ad, veri] of dunya.olaylar) {
    if (ad === "patla" || ad === "kir") harfler.bozuldu();
    if (ad === "carp") carpti(veri);
    cal(ad === "marifet" ? veri : ad, veri);
    kesfet(ad === "canavar" ? veri : ad);
  }
  dunya.olaylar.length = 0;
  ciz();
  clearTimeout(gozSayaci);
  if (gorunur) gozSayaci = setTimeout(uyandir, 11500);
  if (gorunur && (akan || gecis || goz || harfler.aktif || (harfler.altin && !azHareket.matches) || !dunya.duruyor)) dongu = requestAnimationFrame(kare);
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
  const k = konum(e), o = oHarfi();
  const acikGoz = goz > 0.5 && Math.abs(k.x - o.x - o.w / 2) < 10 && Math.abs(k.y - o.y - o.b * 0.45) < 9;
  sonGirdi = performance.now();
  if (acikGoz) { // Göze parmak sokulmaz.
    dunya.olay("goz");
    for (const l of harfler.liste) { l.hop = l.eylem ? 0 : 10; harfler.silk(l, 1.8); }
    return uyandir();
  }
  dunya.imlec = k;
  tuval.setPointerCapture(e.pointerId);
  const s = dunya.sapan;
  if (s && !s.ucus && (s.yuk || arac !== "el") && s.yuvada(k.x, k.y)) { // Boş yuvaya seçili oyuncak ya da madde konur.
    if (!s.yuk && DOKULEN.includes(arac)) s.maddeYukle(arac, (renk = (renk + 1) % KUM_RENGI));
    else if (!s.yuk) s.yukle(dunya.ekle(arac, s.p.x, s.p.y));
    s.cekiliyor = true;
    basis = { id: e.pointerId, sapan: true };
    return uyandir();
  }
  if (kalpPatlat(dunya, k.x, k.y)) return uyandir();
  let c = dunya.bul(k.x, k.y);
  if (s && !c && s.direkte(k.x, k.y)) {
    s.tasiniyor = true;
    s.tutX = s.x - k.x; s.tutY = s.y - k.y;
    basis = { id: e.pointerId, sapan: true };
    return uyandir();
  }
  const g = gokYeri();
  if (!c && Math.hypot(k.x - g.x, k.y - g.y) < 13) { gunuDegistir(); return uyandir(); }
  if (!c && dunya.hucre(Math.floor(k.x), Math.floor(k.y)) === KAR) c = dunya.kartopuAl(k.x, k.y); // Yerden kar alınır.
  const harf = !c && harfler.bul(k.x, k.y);
  if (harf) { if (dunya.uykuSonu) uyandirKedileri(dunya, true); harfler.vur(harf); return uyandir(); }
  if (!c && arac !== "el") hareketlendir();
  basis = { id: e.pointerId, t: e.timeStamp, ...k, yeni: !c, iz: [] };
  if (!c && arac === "el") return uyandir(); // El boş yere dokununca bir şey bırakmaz.
  // Dokunmatikte boş yere basış kaydırma da olabilir; oyuncak parmak kalkınca düşer.
  if (!c && !DOKULEN.includes(arac) && e.pointerType === "touch" && kayar()) { basis.bekle = true; return; }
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
const kayar = () => document.documentElement.scrollHeight > innerHeight + 4;
// Bir oyuncağı tutan ya da kum döken parmak sayfayı kaydırmasın.
tuval.addEventListener("touchstart", (e) => {
  const k = konum(e.changedTouches[0]);
  if (!kayar() || DOKULEN.includes(arac) || dunya.bul(k.x, k.y) || harfler.bul(k.x, k.y) || dunya.sapan?.yuvada(k.x, k.y) || dunya.sapan?.direkte(k.x, k.y)) e.preventDefault();
}, { passive: false });
tuval.addEventListener("pointermove", (e) => {
  if (basis && e.pointerId !== basis.id) return;
  if (basis) sonGirdi = performance.now();
  dunya.imlec = konum(e);
  if (basis && !basis.sapan) basis.iz = [...basis.iz.filter((i) => e.timeStamp - i.t < 90), { t: e.timeStamp, ...dunya.imlec }];
  // Eldeki cisim yavaşça yuvaya götürülürse sapana oturur ve gerilmeye başlar.
  const s = dunya.sapan, t = dunya.tutulan;
  if (s && t && !s.yuk && !s.ucus && basis.iz.length && Math.hypot(dunya.imlec.x - basis.iz[0].x, dunya.imlec.y - basis.iz[0].y) < 26 && s.yuvada(dunya.imlec.x, dunya.imlec.y, 9) && s.yukle(t)) {
    s.cekiliyor = true;
    basis = { id: basis.id, sapan: true };
    dunya.olay("tak");
  }
  if (!basis) tuval.style.cursor = s && (s.yuvada(dunya.imlec.x, dunya.imlec.y) || s.direkte(dunya.imlec.x, dunya.imlec.y)) ? "grab" : dunya.bul(dunya.imlec.x, dunya.imlec.y) ? "grab" : Math.hypot(dunya.imlec.x - gokYeri().x, dunya.imlec.y - gokYeri().y) < 13 ? "pointer" : arac === "el" ? "default" : "crosshair";
});
function bitir(e) {
  if (!basis || e.pointerId !== basis.id) return;
  if (basis.sapan) {
    const s = dunya.sapan;
    basis = null;
    if (s) { s.tasiniyor = false; if (s.cekiliyor) s.birak(); }
    if (e.pointerType !== "mouse") dunya.imlec = null;
    return uyandir();
  }
  const k = konum(e), { c } = basis;
  if (basis.bekle && e.type === "pointerup") dunya.ekle(arac, k.x, k.y);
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

// ---- Araç çubuğu: seçilen araçtan bir tane de yukarıdan düşer. El yalnızca tutar ve dokunur. ----
for (const d of araclar) d.addEventListener("click", () => {
  arac = d.dataset.arac;
  sonGirdi = performance.now();
  for (const o of araclar) o.setAttribute("aria-pressed", o === d);
  if (arac === "el") return;
  gorunumAl();
  hareketlendir();
  const x = W * (0.15 + Math.random() * 0.7), ust = dunya.gorunum.ust;
  if (arac === "ates") for (let i = 0; i < 60; i++) dunya.alev(x + (Math.random() - 0.5) * 10, ust + 4 + Math.random() * 6, 0, 1 + Math.random() * 3);
  else if (DOKULEN.includes(arac)) {
    renk = (renk + 1) % KUM_RENGI;
    for (let i = 0; i < (arac === "tohum" ? 40 : 260); i++) dunya.tane(x + (Math.random() - 0.5) * 12, ust - Math.random() * 60, arac === "su" ? SU : arac === "tohum" ? TOHUM : KUM + renk * 2 + (Math.random() < 0.3 ? 1 : 0));
  } else dunya.ekle(arac, x, ust - 12, (Math.random() - 0.5) * 2);
  uyandir();
});
document.getElementById("sifirla").addEventListener("click", () => { dunya.sifirla(); harfler.sifirla(); sahne(); uyandir(); });

// Klavyede X, A, L, O, B harflere dokunur.
addEventListener("keydown", (e) => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !gorunur || document.querySelector("dialog[open]")) return;
  sonGirdi = performance.now();
  if (harfler.tus(e.key.toLocaleUpperCase("en"))) uyandir();
});

const duzenci = new ResizeObserver(duzen);
duzenci.observe(alan);
addEventListener("scroll", gorunumAl, { passive: true });
addEventListener("resize", gorunumAl);
document.body.classList.add("hazir");
kur();
sonGirdi = performance.now();
ciz();
uyandir();
