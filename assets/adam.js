// Sitenin sahibi: olaylara tepkisi, şapkası ve savrulan kolları bacakları.
import { otur } from "./koltuk.js";
import { ciftVardi, cicekTak, kadinTepki, terlikAra } from "./kadin.js";
const rast = (a, b) => a + Math.random() * (b - a);
const sec = (l) => l[Math.floor(Math.random() * l.length)];
const UZUV = [ // [gövdedeki yer: yan, yukarı], bogum sayısı, bogum boyu
  { x: -7, y: -5, n: 5, boy: 2.1, kol: true }, { x: 7, y: -5, n: 5, boy: 2.1, kol: true },
  { x: -3, y: 1, n: 5, boy: 1.7 }, { x: 3, y: 1, n: 5, boy: 1.7 },
];

export const savruluyor = (d, c) => !c.buz && !c.otur && !(c.erime > 0.25) && (c === d.tutulan || c.askida || c.bayilma > 0 || c.sarsil > 16 || (!c.yerde && Math.hypot(c.vx, c.vy) > 1.6));
// Kollar ve bacaklar gövdeye asılı iptir: gövde dönünce, durunca, çarpınca geriden gelir.
export function uzuvAdim(d, c) {
  const cs = Math.cos(c.aci), sn = Math.sin(c.aci);
  c.uzuv ??= UZUV.map((u) => Array.from({ length: u.n }, (_, i) => ({ x: c.x + u.x, y: c.y + u.y + i * u.boy, ox: c.x + u.x, oy: c.y + u.y + i * u.boy })));
  c.uzuv.forEach((l, k) => {
    const u = UZUV[k], kx = c.x + u.x * cs - u.y * sn, ky = c.y + u.x * sn + u.y * cs;
    if (Math.hypot(l[0].x - kx, l[0].y - ky) > 25) l.forEach((p, i) => { p.x = p.ox = kx; p.y = p.oy = ky + i * u.boy; });
    l.forEach((p, i) => {
      if (!i) { p.x = kx; p.y = ky; return; }
      const vx = (p.x - p.ox) * 0.94, vy = (p.y - p.oy) * 0.94;
      p.ox = p.x; p.oy = p.y;
      const cirp = c.bayilma || c.askida ? 0 : Math.sin(d.zaman * 0.45 + k * 1.9) * (u.kol ? 0.32 : 0.2); // Ayıkken çırpınır.
      p.x += vx + cirp + u.x * 0.012 + d.ruzgar * 0.05; p.y += vy + d.g * 0.8;
      if (d.kati(p.x, p.y)) { p.y = p.oy; if (d.kati(p.x, p.y)) p.x = p.ox; }
    });
    for (let t = 0; t < 4; t++) for (let i = 1; i < l.length; i++) {
      const a = l[i - 1], b = l[i], dx = b.x - a.x, dy = b.y - a.y, h = Math.hypot(dx, dy) || 1, f = ((h - u.boy) / h) * (i === 1 ? 1 : 0.5);
      b.x -= dx * f; b.y -= dy * f;
      if (i > 1) { a.x += dx * f; a.y += dy * f; }
    }
  });
}

export function sapkaUc(d, c, vx = 0, vy = -3) {
  if (c.sapkasiz || d.hareketAz) return;
  if (c.kadin) { c.dagin = 420; return; } // Şapkası yok, saçı dağılır.
  c.sapkasiz = 1;
  c.sapka = c.sapkaHiz = 0;
  const s = d.ekle("sapka", c.x + Math.sin(c.aci) * 26, c.y - Math.cos(c.aci) * 26, vx + rast(-1, 1), vy);
  s.w = rast(0.12, 0.3) * (Math.random() < 0.5 ? -1 : 1);
  d.olay("sapka");
}
// Şapkasını arar, alır. Uzun süre ulaşamazsa yedeğini takar. Arıyorsa true döner.
function sapkaAra(d, c) {
  const s = d.cisimler.find((o) => o.tur === "sapka");
  c.sapkasiz++;
  if (!s || c.sapkasiz > 1300) {
    if (c.sapkasiz < 400) return false;
    if (s && !s.askida) d.sil(s);
    c.sapkasiz = 0;
    c.sapkaHiz = 1.6;
    d.soyle(c, "YEDEK!", 80);
    return true;
  }
  if (s === d.tutulan || s.askida || c.sapkasiz < 60) return false;
  const dx = s.x - c.x;
  if (Math.abs(dx) < 13 && Math.abs(s.y - c.y) < 30) {
    d.cisimler = d.cisimler.filter((o) => o !== s);
    c.sapkasiz = 0;
    c.sapkaHiz = 1.8;
    d.soyle(c, "ŞAPKAM!", 80);
    d.olay("tak");
    return true;
  }
  c.yuru = c.yon = Math.sign(dx) || 1;
  c.karar = 20;
  return true;
}
// Yanına vardığı şeye ne yapar?
function vardi(d, c, is, o, yon) {
  if (is === "otur") return otur(d, c, o, rast(900, 1700));
  if (ciftVardi(d, c, is, o, yon)) return;
  if (is === "sev" && !o.kavga && !o.tirnak) {
    d.soyle(c, sec(c.kadin ? ["OĞLUM!", "GEL ANNEYE!", "TARÇIN!"] : ["PİSİ PİSİ!", "CANIM!", "TATLIM!"]), 100);
    c.bak = { x: o.x, y: o.y, son: d.zaman + 110 };
    c.karar = 110;
    o.plan = null; o.durum = "otur"; o.sure = o.oksar = 110; o.bakis = -yon;
    d.parilti(o.x, o.y - 14, 12, "#ff9ec4", 1.3);
    d.olay("mir");
  } else if (is === "kov") {
    d.soyle(c, "HAH!", 70);
    c.vurus = 50; c.yon = yon;
    d.it(o, yon * 3.4, -3.8);
    if (o.tur === "kedi") { o.plan = o.tirnak = null; o.durum = "kos"; o.sure = 120; o.bakis = yon; o.kabar = 90; o.yerde = 0; }
    d.olay("miyav");
  } else if (is === "kurtar") {
    c.vurus = 50; c.yon = yon;
    if (o.yut?.t > 60) { d.tukur(o); d.soyle(c, "BIRAK ONU!", 90); }
    d.it(o, yon * 1.5, -2);
  }
}
// Arada bir kedilerden birini sevmeye gider.
export function kediSev(d, c) {
  if (Math.random() > 0.35 || c.erime > 0.3) return false;
  const l = d.cisimler.filter((o) => o.tur === "kedi" && !o.askida && !o.plan && !o.kucak && !o.kavga && !o.tirnak && !o.buz && Math.abs(o.y - c.y) < 20);
  if (!l.length) return false;
  c.git = { o: sec(l), t: 260, is: "sev" };
  return true;
}
// Gidecek yeri varsa oraya yürür.
export function adamIsi(d, c) {
  if (c.sapkasiz && sapkaAra(d, c)) return true;
  if (c.terliksiz && terlikAra(d, c)) return true;
  if (!c.git) return false;
  const dx = (c.git.o ? c.git.o.x : c.git.x) - c.x;
  const g = c.git, { is, o } = g, yakin = Math.abs(dx) < (o?.n ? 26 : 16);
  if (o && !d.cisimler.includes(o)) c.git.t = 0;
  if (--c.git.t <= 0 || yakin) {
    c.git = null; c.yuru = 0; c.karar = 50;
    if (is === "cicek") { if (yakin) cicekTak(d, c, g, (t) => t >= 11 && t < 15); return true; }
    if (yakin && Math.abs((o?.y ?? c.y) - c.y) < 34) vardi(d, c, is, o, Math.sign(dx) || 1);
    return true;
  }
  c.yuru = c.yon = Math.sign(dx);
  c.karar = 20;
  return true;
}

export function adamTepki(d, c, ad, x, y, o) {
  if (c.bayilma || o === c) return;
  if (c.kadin) return kadinTepki(d, c, ad, x, y, o);
  if (ad === "yumruk" || ad === "nakavt") return;
  if (c.otur && ["kavga", "cicek", "gece"].includes(ad)) { c.bak = { x, y, son: d.zaman + 110 }; return ad === "kavga" ? d.soyle(c, "DURUN!", 90) : undefined; } // Koltuğundan izler.
  const u = Math.hypot(x - c.x, y - c.y), yon = Math.sign(x - c.x) || 1;
  c.bak = { x, y, son: d.zaman + 110 }; // Olay yerine bakar.
  const kac = (t) => { c.git = null; c.yuru = c.yon = -yon; c.karar = t; };
  if (ad === "patla" && u < 170) {
    d.soyle(c, sec(["NOLUYOR!", "KAÇ!", "OHA!"]), 80);
    kac(110);
    if (u < 75) sapkaUc(d, c, -yon * 2, -3.4);
  } else if (ad === "kir") { d.soyle(c, sec(["YAZIM!", "OHA!", "HAYIR!"]), 90); c.git = { x, t: 160 }; }
  else if (ad === "yutma") { d.soyle(c, o.kadin ? "AŞKIM!" : o.tur === "kedi" ? "KEDİM!" : "OHA!", 90); c.git = { o: o.yutan, t: 300, is: "kurtar" }; }
  else if (ad === "cekim") { d.soyle(c, o?.kadin ? "AŞKIM!" : o?.tur === "kedi" ? "KEDİM!" : "YAKALA!", 90); c.git = { x, t: 140 }; }
  else if (ad === "canavar" && u < 120) { d.soyle(c, "O NE?", 80); kac(60); }
  else if (ad === "kavga") { d.soyle(c, "DURUN!", 90); c.git = { o, t: 260 }; }
  else if (ad === "cicek" && !c.soz && u < 90) { d.soyle(c, "NE GÜZEL!", 100); c.git = { x, t: 160 }; }
  else if (ad === "gece") d.soyle(c, "İYİ GECELER", 130);
}
