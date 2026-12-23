// Slime atıldığı canlıyı içine alır, çiğner, tükürür.
import { sapkaUc } from "./adam.js";

const rast = (a, b) => a + Math.random() * (b - a);
const RENK = ["#3fcf6e", "#9b6bf2", "#ff8fc0"], EK = 26; // Yutunca şişen zerre sayısı

export function yutar(d, s, c) {
  if (d.hareketAz || s.yut || s.sert > 0.3 || s === d.tutulan || c === d.tutulan || c.buz || c.askida || c.hayalet || s.n.length < 20 || (s.tok || 0) > d.zaman || (c.sumuk || 0) > 200) return false;
  if (!["adam", "kedi", "canavar", "bomba"].includes(c.tur)) return false;
  if (!s.n.some((p) => d.daireler(c).some((k) => Math.hypot(p.x - k.x, p.y - k.y) < k.r + 2))) return false;
  const h = Math.hypot(s.vx - c.vx, s.vy - c.vy);
  return (s.atildi && h > 1) || s.vy > 2.6 || (c.tur !== "bomba" && s.yas > 600 && Math.random() < 0.004); // Arada kendiliğinden de acıkır.
}
export function yut(d, s, c) {
  s.yut = { c, t: 0, ek: [] };
  s.atildi = 0;
  s.yapis = 0;
  Object.assign(c, { askida: true, yutan: s, soz: null });
  if (c.tur === "kedi") c.plan = c.kavga = c.tirnak = null;
  if (c.tur === "adam") { c.git = null; c.bayilma = 0; if (Math.random() < 0.5) sapkaUc(d, c, rast(-1, 1), -3.6); }
  for (let i = 0; i < EK; i++) {
    const a = rast(0, 6.28), p = d.zerre(s.x + Math.cos(a) * 5, s.y + Math.sin(a) * 5, s.vx, s.vy);
    if (d.kati(p.x, p.y)) { p.x = p.ox = s.n[0].x; p.y = p.oy = s.n[0].y; }
    s.yut.ek.push(p);
    s.n.push(p);
  }
  yenile(d, s);
  d.soyle(s, "HAM!", 60);
  d.parilti(s.x, s.y, 16, RENK[s.renk], 2.2);
  d.olay("yutma");
  d.duyur("yutma", s.x, s.y, c);
}
function yenile(d, s) { s.yay = new Float32Array(s.n.length ** 2); s.hucreler = s.kalip = null; d.olc(s); }

export function yutAdim(d, s) {
  const y = s.yut, c = y.c;
  if (!d.cisimler.includes(c)) { zerreAt(d, s); s.yut = null; return; }
  if (!s.askida) y.t++;
  // İçeride asılı durur, çırpınır.
  c.x = s.yuz.x + Math.sin(d.zaman * 0.31) * 1.6;
  c.y = s.yuz.y + (c.tur === "adam" ? 5 : 1) + Math.sin(d.zaman * 0.23);
  c.vx = s.vx; c.vy = s.vy; c.aci = c.w = 0;
  c.kirp = 50;
  if (s.askida) return;
  if (y.t % 26 === 0) { // Çiğner: bir yassılır, bir uzar.
    const k = y.t % 52 ? 1 : -1;
    for (const p of s.n) { p.vx += (p.x - s.x) * 0.11 * k; p.vy -= (p.y - s.y) * 0.11 * k; }
    d.olay("cigne");
  }
  if (y.t % 40 === 13) { const a = rast(0, 6.28); for (const p of s.n) if ((p.x - s.x) * Math.cos(a) + (p.y - s.y) * Math.sin(a) > 5) { p.vx += Math.cos(a) * 1.8; p.vy += Math.sin(a) * 1.8; } } // İçerideki tekme atar.
  if (y.t > (c.tur === "bomba" ? 90 : 210)) tukur(d, s);
}
function zerreAt(d, s) {
  const e = new Set(s.yut.ek);
  if (s.n.length - s.n.filter((p) => e.has(p)).length >= 12) s.n = s.n.filter((p) => !e.has(p));
  if (s.tutulanNokta && !s.n.includes(s.tutulanNokta)) s.tutulanNokta = s.n[0];
  yenile(d, s);
}
export function tukur(d, s) {
  const { c } = s.yut;
  zerreAt(d, s);
  s.yut = null;
  s.tok = d.zaman + 420;
  c.askida = false;
  c.yutan = null;
  if (!d.cisimler.includes(c)) return;
  if (c.tur === "bomba") { // Bomba midesinde patlar: geğirir.
    d.cisimler = d.cisimler.filter((o) => o !== c);
    d.soyle(s, "GURK!", 90);
    for (let i = 0; i < 36; i++) d.alev(s.x + rast(-3, 3), s.y - s.r, rast(-0.7, 0.7), rast(-3.4, -1.2));
    d.it(s, 0, -3.4);
    d.sarsinti = 2;
    return d.olay("tukur");
  }
  const sol = d.temas(s.x - 26, s.y - 10, 6), sag = d.temas(s.x + 26, s.y - 10, 6);
  const yon = sol && !sag ? 1 : sag && !sol ? -1 : s.bakis || 1;
  c.x = s.x; c.y = s.y - s.r * 0.6;
  for (let i = 0; i < 60 && d.daireler(c).some((k) => d.daireDolu(k.x, k.y, k.r * 0.8)); i++) c.y -= 1;
  c.vx = yon * rast(3.6, 4.8); c.vy = -rast(3.2, 4.4);
  c.w = yon * 0.16;
  c.yerde = 0;
  c.sumuk = 420;
  c.sumukRengi = RENK[s.renk];
  if (c.tur === "adam") d.soyle(c, ["IYY!", "YAPIŞ YAPIŞ!", "IĞRENÇ!"][Math.floor(rast(0, 3))], 110);
  if (c.tur === "kedi") { d.soyle(c, "MIYAV!", 80); c.durum = "kos"; c.sure = 90; c.bakis = yon; c.kabar = 120; }
  d.soyle(s, "TUH!", 60);
  d.it(s, -yon * 1.6, -1);
  for (let i = 0; i < 26; i++) d.isiklar.push({ x: c.x, y: c.y, vx: yon * rast(0.5, 4), vy: rast(-3, 0.6), omur: rast(16, 36), renk: RENK[s.renk] });
  d.olay("tukur");
}
