// Adamın sevgilisi. Gövdesi ve yürüyüşü adamla ortaktır (fizik.js → adamAdim, kadin: true); burada kendi tepkileri, ikisinin işleri, kalpler ve resmi var.
import { duman, kalk } from "./koltuk.js";

const rast = (a, b) => a + Math.random() * (b - a);
const sinirla = (v, a, b) => (v < a ? a : v > b ? b : v);
const sec = (l) => l[Math.floor(Math.random() * l.length)];

export const esi = (d, c) => d.cisimler.find((o) => o.tur === "adam" && o !== c && !o.askida);
const musait = (d, o) => o && !o.bayilma && !o.buz && !o.cift && o !== d.tutulan && !(o.erime > 0.4);
// Ortak olaylarda adamın sözü yerine kendi sözünü söyler.
const SOZ = {
  "AAAA!": "AY!", "ÇIKTIM!": "NEREDEYİM?", "UÇUYORUM!": "YAŞASIN!", "OLEY!": "DANS!", "ERİYORUM": "MAKYAJIM!", "HOP!": "AY KAYDIM!", "ISLANDIM!": "SAÇIM!",
  "GELDİM!": "BEN GELDİM!", "SICAK!": "YANIYORUM!", "ÇOK SICAK": "KLİMA YOK MU?", "SU VER!": "DONDURMA!", "PİŞTİM!": "TERLEDİM", "BRRR!": "SARIL BANA!", "ÜŞÜDÜM!": "HIRKANI VER!",
  "KAR!": "KAR YAĞIYOR!", "HAYIR!": "YAVAŞ!", "SOĞUK!": "DONDUM!", "OLMAZ!": "BENİ Mİ?", "OH!": "OH BE!", "AL SANA!": "AL BAKALIM!", "BZZT!": "SAÇIM!",
};
export const cevir = (metin) => SOZ[metin] || metin;

// ---- Kalpler: salınarak yükselir, dokununca patlar ----
export function kalpSal(d, x, y, boy = 0, vx = rast(-0.12, 0.12), vy = -rast(0.25, 0.4)) {
  if (!d.hareketAz && d.kalpler.length < 60) d.kalpler.push({ x, y, vx, vy, boy, faz: rast(0, 6.28), omur: 150 + boy * 40 });
}
const kalpler = (d, x, y, n) => { for (let i = 0; i < n; i++) kalpSal(d, x + rast(-8, 8), y + rast(-4, 4), i % 3 ? 0 : 1, rast(-1, 1), -rast(0.3, 1.1)); };
export function kalpAdim(d) {
  for (const k of d.kalpler) {
    k.omur--;
    k.vx = k.vx * 0.97 + d.ruzgar * 0.02;
    k.vy += (-0.32 - k.vy) * 0.03;
    k.x += k.vx + Math.sin(d.zaman * 0.05 + k.faz) * 0.18;
    k.y += k.vy;
  }
  if (d.kalpler.length) d.kalpler = d.kalpler.filter((k) => k.omur > 0 && k.y > -8);
}
export function kalpPatlat(d, x, y) {
  const k = d.kalpler.find((h) => Math.hypot(h.x - x, h.y - y) < 5 + h.boy * 2);
  if (!k) return false;
  d.kalpler = d.kalpler.filter((h) => h !== k);
  d.parilti(k.x, k.y, 14, "#ff5d8f", 1.8);
  for (let i = 0; i < 2 * k.boy; i++) kalpSal(d, k.x, k.y, k.boy - 1, i % 2 ? 0.7 : -0.7, -0.6);
  d.olay("kalp");
  return true;
}

// ---- Koltukta: sarılır, arada öpüşürler ----
export const yani = (c) => (c.kadin ? 1 : -1); // Koltuktaki yeri
export function sarilan(d, c) { // Aynı koltukta yanındaki
  return c.otur && d.cisimler.find((o) => o !== c && o.otur?.k === c.otur.k);
}
export function koltukAski(d, c, o) {
  if (d.hareketAz || !c.kadin) return;
  const x = (c.x + o.x) / 2, y = c.y - 22;
  c.ask = (c.ask ?? 240) - 1;
  if (d.zaman % 46 === 0) kalpSal(d, x + rast(-3, 3), y, Math.random() < 0.3 ? 1 : 0);
  if (c.ask > 0) { if (c.ask === 170 && !c.soz && !o.soz) d.soyle(...(Math.random() < 0.5 ? [c, sec(["AŞKIM", "CANIM", "SENİ SEVİYORUM"])] : [o, sec(["GÜZELİM", "AŞKIM", "BİTANEM"])]), 90); return; }
  c.ask = rast(380, 620);
  opustur(d, c, o, 75);
}
function opustur(d, c, o, sure) {
  c.opus = o.opus = sure;
  kalpSal(d, (c.x + o.x) / 2, c.y - 27, 2, 0, -0.3);
  kalpler(d, (c.x + o.x) / 2, c.y - 24, 5);
  d.olay("opus");
}

// ---- Ayakta ikisinin işi: öpücük, dans, özçekim ----
export function ciftOl(d, c, o, tur) {
  if (!musait(d, o) || !musait(d, c) || o.otur || !o.yerde || (o.git?.o !== c && ["cicek", "kurtar", "uyandir", "sevimli"].includes(o.git?.is)) || Math.abs(o.y - c.y) > 10) return false;
  const t = tur === "dans" ? 330 : 130;
  c.cift = { o, t, tur, bas: true };
  o.cift = { o: c, t, tur };
  c.git = o.git = null;
  c.yuru = o.yuru = 0;
  return true;
}
// Çiftin parçasıysa true döner. İtilince, bayılınca ya da ayrılınca biter.
export function ciftAdim(d, c) {
  const { o, tur } = c.cift, bit = () => { c.cift = o.cift = null; c.karar = o.karar = 60; };
  if (o.cift?.o !== c || !d.cisimler.includes(o) || o.askida || o.bayilma || o.buz || o === d.tutulan || Math.abs(o.x - c.x) > 40 || Math.abs(o.y - c.y) > 14 || --c.cift.t <= 0) { bit(); return false; }
  const yon = Math.sign(o.x - c.x) || (c.kadin ? -1 : 1), u = Math.abs(o.x - c.x), ara = tur === "dans" ? 19 : 15;
  c.yuru = 0;
  c.yon = yon;
  c.bak = { x: o.x, y: o.y - 15, son: d.zaman + 5 };
  c.vx += sinirla((u - ara) * 0.04, -0.3, 0.3) * yon;
  if (!c.cift.bas) return true;
  const { t } = c.cift, x = (c.x + o.x) / 2;
  const yarali = [c, o].some((k) => k.morluk && k.iyiles < 90);
  if (tur === "opus" && t === 96 && yarali) { c.cift.t++; o.cift.t++; } // Yumruklar durmadan öpmez.
  else if (tur === "opus") {
    if (t === 95) { opustur(d, c, o, 70); iyilestir(d, c, o); }
  } else if (tur === "dans") { // Sırayla zıplar, arada yer değiştirirler.
    if (t % 28 === 0) { const z = t % 56 ? c : o; z.vy = -1.9; kalpSal(d, x, c.y - 26); }
    if (t % 110 === 0) { c.vx = -c.yon * -2.4; o.vx = -o.yon * -2.4; c.vy = -2.2; }
  } else if (tur === "ozcekim") {
    if (t === 110) d.soyle(c, "GÜLÜMSE!", 60);
    if (t === 50) { d.parilti(x, c.y - 22, 34, "#ffffff", 3); d.olay("flas"); }
    if (t === 44) d.soyle(o, sec(["GÖZÜM KAPALIYDI", "BİR DAHA!", "GÜZEL ÇIKTI"]), 90);
  }
  return true;
}
function iyilestir(d, c, o) { // Öpünce geçer.
  const y = c.kadin ? o : c;
  if (!y.morluk) return;
  y.morluk = Math.max(0, y.morluk - 3);
  y.iyiles = 0;
  d.soyle(y, "GEÇTİ!", 90);
  d.olay("buse");
}

// ---- Terlik ----
function terlikAt(d, c, h, soz) {
  if (c.terliksiz || !h) return false;
  if (c.otur) kalk(d, c);
  const yon = Math.random() < 0.5 ? -1 : 1;
  if (Math.abs(h.x - c.x) < 24) h = { x: sinirla(c.x + yon * 70, 12, d.W - 12), y: c.y - 40 }; // Tepesindeki imleci şöyle bir savuşturur.
  const x = c.x, y = c.y - 32, T = sinirla(Math.abs(h.x - x) / 4, 22, 44);
  c.yon = Math.sign(h.x - c.x) || 1;
  c.terliksiz = 1;
  c.yuru = 0; c.karar = 50; c.git = null;
  const t = d.ekle("terlik", x, y, sinirla((h.x - x) / T, -7, 7), sinirla((h.y - y - (d.YER * T * T) / 2) / T, -7.5, 2));
  t.w = c.yon * 0.35;
  t.hedef = { x: h.x, y: h.y, son: d.zaman + 70 };
  d.soyle(c, soz, 90);
  d.olay("terlik");
  return true;
}
export function terlikAdim(d, t) { // Hedefine varınca şaplak sesi çıkar.
  const h = t.hedef;
  if (!h) return;
  if (d.zaman > h.son) t.hedef = null;
  else if (Math.hypot(t.x - h.x, t.y - h.y) < 9) { t.hedef = null; d.parilti(h.x, h.y, 22, "#ffffff", 2.6); d.olay("vur"); if (!d.hareketAz) d.sarsinti = 2; }
}
// Terliğini gidip giyer. Uzun süre ulaşamazsa yenisini giyer.
export function terlikAra(d, c) {
  const t = d.cisimler.find((o) => o.tur === "terlik");
  c.terliksiz++;
  if (!t || c.terliksiz > 1300) {
    if (t && !t.askida) d.sil(t);
    if (c.terliksiz > 300) c.terliksiz = 0;
    return false;
  }
  if (t === d.tutulan || t.askida || c.terliksiz < 110) return false;
  const dx = t.x - c.x;
  if (Math.abs(dx) < 12 && Math.abs(t.y - c.y) < 26) {
    d.cisimler = d.cisimler.filter((o) => o !== t);
    c.terliksiz = 0;
    d.olay("tak");
    d.soyle(c, "TERLİĞİM!", 70);
    return true;
  }
  c.yuru = c.yon = Math.sign(dx) || 1;
  c.karar = 20;
  return true;
}

// ---- Dokunma: önce öpücük yollar, uzatılırsa terlik gelir ----
export function kadinDokun(d, c) {
  const e = d.imlec || d.sonImlec, o = esi(d, c);
  c.tik = d.zaman - (c.tikSon ?? -999) < 260 ? c.tik + 1 : 1;
  c.tikSon = d.zaman;
  c.bak = e && { ...e, son: d.zaman + 90 };
  if (c.tik === 1) {
    d.soyle(c, sec(["HİHİ!", "SELAM!", "EFENDİM?"]), 80);
    for (let i = 0; i < 3; i++) kalpSal(d, c.x + rast(-3, 3), c.y - 20, i ? 0 : 1, rast(-0.6, 0.6), -rast(0.6, 1));
    return d.olay("opus");
  }
  if (c.tik === 2) return d.soyle(c, sec(["GIDIKLANIYORUM!", "NE VAR?"]), 80);
  if (c.tik === 3) return d.soyle(c, "DUR YA!", 80);
  if (c.tik === 4) {
    d.soyle(c, "AŞKIM BAK!", 90);
    if (musait(d, o)) o.git = { o: c, t: 260, is: "koru" };
    return;
  }
  c.tik = 2;
  if (!terlikAt(d, c, e, "TERLİK GELİYOR!")) d.soyle(c, "YETER!", 80);
}
export function kadinSarsil(d, c) { // Çarpılınca morarmaz, saçı dağılır.
  c.dagin = 420;
  if (!c.soz) d.soyle(c, sec(["AY!", "SAÇIM!", "DİKKAT!"]), 70);
  d.olay("vur");
}

// ---- Olaylar ----
export function kadinTepki(d, c, ad, x, y, o) {
  const u = Math.hypot(x - c.x, y - c.y), yon = Math.sign(x - c.x) || 1, a = esi(d, c);
  c.bak = { x, y, son: d.zaman + 110 };
  const kos = (hedef, is, t = 300) => { c.cift = null; c.git = { o: hedef, t, is }; };
  if (ad === "yumruk") { // Sevgilisine vurulunca
    if (o.morluk >= 5 && terlikAt(d, c, d.imlec || d.sonImlec, "DOKUNMA ONA!")) return;
    if (!c.soz) d.soyle(c, sec(["YAPMA!", "AŞKIM!", "VURMA!"]), 80);
    if (o.morluk >= 2 && !c.git && !c.cift && !c.terliksiz) kos(o, "opus", 400);
  } else if (ad === "nakavt") { d.soyle(c, "AŞKIM!", 90); kos(o, "uyandir", 420); }
  else if (ad === "patla" && u < 190) {
    d.soyle(c, sec(["AŞKIM!", "BU NE YA!", "KULAĞIM!"]), 90);
    if (u < 75) c.dagin = 500;
    c.cift = null; c.git = null;
    if (a && Math.sign(a.x - c.x) !== yon) kos(a, "opus"); else { c.yuru = c.yon = -yon; c.karar = 100; }
  } else if (ad === "yutma" || ad === "cekim") {
    const kim = o?.kadin ? null : o?.tur === "adam" ? "AŞKIM!" : o?.tur === "kedi" ? "TARÇIN!" : null;
    if (!kim) return;
    d.soyle(c, kim, 100);
    if (ad === "yutma") kos(o.yutan, "kurtar"); else { c.cift = null; c.git = { x, t: 200 }; }
  } else if (ad === "canavar" && u < 130 && !c.otur) {
    const k = d.cisimler.filter((q) => q.tur === "canavar").sort((p, q) => Math.hypot(p.x - x, p.y - y) - Math.hypot(q.x - x, q.y - y))[0];
    if (!k) return;
    if (k.hayalet || k.cins === "kor" || k.cins === "tas") { if (!terlikAt(d, c, k, "KIŞT!")) d.soyle(c, "AY!", 70); }
    else { d.soyle(c, "ÇOK TATLI!", 90); kos(k, "sevimli"); }
  } else if (ad === "cicek" && u < 130 && !c.cicek && !c.git) { d.soyle(c, "BANA MI?", 90); kos(null, "cicek"); c.git.x = x; c.git.y = y; }
  else if (ad === "gece") d.soyle(c, "YILDIZLARA BAK", 150);
  else if (ad === "kir") d.soyle(c, "AŞKIM YAZIN!", 90);
}
// Yanına vardığında. Bilmediği iş için false döner. Koruma ve öpücük için adam da kullanır.
export function ciftVardi(d, c, is, o, yon) {
  if (is === "opus" || is === "dans" || is === "ozcekim") ciftOl(d, c, o, is);
  else if (is === "koru") { c.yon = -yon; d.soyle(c, "UZAK DUR!", 100); c.karar = 120; c.vurus = 50; }
  else if (is === "uyandir") {
    if (!o.bayilma) return true;
    c.opus = 60; c.karar = 90; c.yon = yon;
    kalpler(d, o.x, o.y - 14, 7);
    d.soyle(c, "UYAN!", 80);
    d.olay("opus");
    o.bayilma = Math.min(o.bayilma, 45); // Öpücükle erken ayılır.
  } else if (is === "sevimli") {
    c.karar = 90; c.yon = yon;
    o.yuru = 0; o.karar = 100;
    if (o.yerde) o.vy = -1.8;
    kalpler(d, o.x, o.y - 10, 4);
    d.soyle(c, "MİNNOŞ!", 80);
  } else return false;
  return true;
}
export function cicekTak(d, c, g, cicekMi) { // Açan çiçeği koparıp saçına takar.
  for (let j = -18; j <= 18; j++) for (let i = -7; i <= 7; i++) {
    const x = Math.floor(g.x) + i, y = Math.floor(g.y) + j, t = x >= 0 && x < d.W && y >= 0 ? d.hucre(x, y) : 0;
    if (!cicekMi(t)) continue;
    d.izgara[y * d.W + x] = 0;
    c.cicek = t;
    d.parilti(c.x, c.y - 26, 14, "#ff9ec4", 1.4);
    d.soyle(c, "YAKIŞTI MI?", 100);
    const a = esi(d, c);
    if (musait(d, a)) setSoz(d, a, "ÇOK!", 110);
    return d.olay("cicekli");
  }
}
const setSoz = (d, c, metin, gec) => { c.sonraSoz = { metin, an: d.zaman + gec }; };

// ---- Kendi haline kalınca ----
export function kadinKarar(d, c) {
  if (--c.karar > 0) return;
  const a = esi(d, c), z = Math.random();
  c.karar = rast(70, 180);
  c.yuru = 0;
  const git = (o, is, t = 420) => { c.git = { o, t, is }; };
  if (a?.otur && z < 0.75 && !c.terliksiz) return git(a.otur.k, "otur", 600); // Yanı boş kalmasın.
  const k = !c.terliksiz && d.oturSon < d.zaman && d.cisimler.find((q) => q.tur === "koltuk" && !q.askida && q !== d.tutulan && Math.abs(q.y - c.y) < 12);
  if (k && z < 0.3) return git(k, "otur", 500);
  if (musait(d, a) && !a.otur && Math.abs(a.y - c.y) < 14) {
    if (z < 0.45) return git(a, "opus");
    if (z < 0.55) return git(a, "dans");
    if (z < 0.66) return git(a, "ozcekim");
  }
  if (z < 0.8) { const kedi = d.cisimler.find((q) => q.tur === "kedi" && !q.askida && !q.plan && !q.kucak && !q.buz && Math.abs(q.y - c.y) < 20); if (kedi) return git(kedi, "sev", 260); }
  c.yuru = Math.random() < 0.5 ? -1 : 1;
  c.yon = c.yuru;
}
// Adam da arada yanına gider. Gidiyorsa true döner.
export function sevgiliyeGit(d, c) {
  const o = esi(d, c);
  if (!musait(d, o) || o.otur || o.git || Math.abs(o.y - c.y) > 14 || Math.random() > 0.3) return false;
  c.git = { o, t: 420, is: Math.random() < 0.7 ? "opus" : "dans" };
  return true;
}
export function ortakAdim(d, c) { // İkisi için sayaçlar
  if (c.opus) c.opus--;
  if (c.dagin) c.dagin--;
  if (c.sonraSoz && d.zaman >= c.sonraSoz.an) { if (!c.bayilma) d.soyle(c, c.sonraSoz.metin, 80); c.sonraSoz = null; }
  if (c.terliksiz && d.zaman % 40 === 0 && c.yuru && c.yerde) duman(d, c.x, c.y + c.r, 0, -0.1, 0.8, 30);
}

// ---- Resim: K çizgi, E saç, e saç ayrımı, S ten, s gölge, B kaş, W göz akı, r allık, L ruj, G altın, V üst, v üst gölgesi, P pantolon ----
export const KADIN_RENGI = { E: "#3a2018", e: "#6b4030", S: "#f3c3a0", s: "#d89a78", B: "#2a1610", r: "#ee9a86", L: "#c8202f", l: "#a01424", G: "#ffc93c", V: "#8a1836", v: "#64102a", P: "#26263a", p: "#17172a", I: "#5a3018", D: "#4a3a48", T: "#ff6f9f", t: "#d9447a" };
export const KADIN_KAFA = [ // Omuz hizasında, ortadan ayrık düz saç
  "......KKKKKKKKKK......",
  "....KKEEEEeeEEEEKK....",
  "...KEEEEEEeeEEEEEEK...",
  "..KEEEEEEEeeEEEEEEEK..",
  "..KEEEEEESSSSEEEEEEK..",
  "..KEEEESSSSSSSSEEEEK..",
  "..KEEESBBSSSSBBSEEEK..",
  "..KEEEKWWWSSWWWKEEEK..",
  "..KEEESWWWSSWWWSEEEK..",
  "..KEEESSSSsGSSSSEEEK..",
  "..KEEErrSSSSSSrrEEEK..",
  "..KEEESSSLLLLSSSEEEK..",
  "..KEEESSSSllSSSSEEEK..",
  "..KEEEESSSSSSSSEEEEK..",
  "..KEEEEKSSSSSSKEEEEK..",
  "..KEEEEKKssssKKEEEEK..",
  "..KEEEEK.KSSK.KEEEEK..",
  "...KKKK........KKKK...",
];
export const KADIN_GOVDE = [ // Boyundan bağlı üst, çıplak omuz
  "......KKSSVVSSKK......",
  "....KKSSSVVVVSSSKK....",
  "...KSSSSVVVVVVSSSSK...",
  "...KSSKVVVVVVVVKSSK...",
  "...KSSKVVvvvvVVKSSK...",
  "...KSSKVVVVVVVVKSSK...",
  "...KSSKPPPPPPPPKSSK...",
  "....KKKPPPPPPPPKKK....",
];
export const DOVME = [[15, 1], [14, 2], [16, 2], [17, 3], [16, 4]]; // Omzundaki gül
export const KUPE = [[0, 0, "G"], [-1, 1, "G"], [1, 1, "G"], [0, 2, "G"], [0, 3, "G"], [0, 4, "W"]];
export const TERLIK = [
  "....KKKK...",
  "..KKTTTTK..",
  ".KTTTWTTTK.",
  "KttKKKTTTTK",
  "KWWWWWWWWWK",
  ".KKKKKKKKK.",
];
export const KALP = [
  [".K.K.", "KRKRK", "KRRRK", ".KRK.", "..K.."],
  [".KK.KK.", "KRRKRRK", "KRWRRRK", "KRRRRRK", ".KRRRK.", "..KRK..", "...K..."],
  ["..KKK.KKK..", ".KRRRKRRRK.", "KRWWRRRRRRK", "KRWRRRRRRRK", "KRRRRRRRRRK", ".KRRRRRRRK.", "..KRRRRRK..", "...KRRRK...", "....KRK....", ".....K....."],
];
