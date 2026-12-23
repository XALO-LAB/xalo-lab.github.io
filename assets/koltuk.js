// Yeşil koltuk, sigara dumanı ve sakin açılış: adam oturur, kediler yanında uyur.
const rast = (a, b) => a + Math.random() * (b - a);
const sinirla = (v, a, b) => (v < a ? a : v > b ? b : v);

// Dönmeyen, birkaç daireden oluşan ağır cisim. Çarpma hızını döndürür.
export function kutuAdim(d, c, tutma, sekme = 1.25) {
  if (c.yerde) c.yerde--;
  if (c === d.tutulan) d.cek(c); else c.vy += d.g;
  const su = d.suOrani(c.x, c.y, c.r);
  if (su) { c.vy -= su * d.g * 2; c.vy *= 0.94; }
  if (c.yerde) c.vx *= c.tur === "koltuk" && Math.abs(c.vx) < 0.35 ? 0 : tutma; // Ağır koltuk ufak itişle kaymaz.
  c.aci = c.w = 0;
  const L = d.enHizli(c);
  c.vx = sinirla(c.vx, -L, L); c.vy = sinirla(c.vy, -L, L);
  const alt = Math.max(1, Math.ceil(Math.hypot(c.vx, c.vy) / 2.5));
  let sert = 0;
  for (let i = 0; i < alt; i++) {
    c.x += c.vx / alt; c.y += c.vy / alt;
    for (let j = 0; j < 4; j++) {
      let degdi = false;
      const parca = d.daireler(c);
      for (const q of parca) {
        const t = d.temas(q.x, q.y, q.r);
        if (!t) continue;
        degdi = true;
        c.x += t.nx * t.derin; c.y += t.ny * t.derin;
        for (const p of parca) if (p !== c) { p.x += t.nx * t.derin; p.y += t.ny * t.derin; } // Cisim bütün parçalarıyla birlikte kayar.
        if (t.ny < -0.5) c.yerde = 6;
        const vn = c.vx * t.nx + c.vy * t.ny;
        if (vn >= 0) continue;
        const e = vn < -0.6 ? sekme : 1; // Yavaş temasta sekmez, durduğu yerde titremez.
        c.vx -= t.nx * vn * e; c.vy -= t.ny * vn * e;
        sert = Math.max(sert, -vn);
      }
      if (!degdi) break;
    }
  }
  return sert;
}
export function koltukAdim(d, c) {
  if (c.atildi) c.atildi--;
  const h = kutuAdim(d, c, 0.8);
  if (h > 2) { d.olay("ez"); d.krater(c.x, c.y + c.r, 14, h, 0, -1); }
}

// ---- Oturma ----
export function otur(d, c, k, sure = 900) {
  Object.assign(c, { otur: { k, t: sure }, yuru: 0, git: null, aci: 0, w: 0, nefes: 60 });
}
export function kalk(d, c) {
  c.otur = null;
  c.karar = 30;
  d.oturSon = d.zaman + 1500;
}
// Oturuyorsa true döner. İtilen, tutulan, bayılan ya da koltuğu giden kalkar.
export function oturAdim(d, c) {
  const { k } = c.otur;
  c.otur.t--;
  if (c.otur.t <= 0 || c === d.tutulan || c.bayilma || c.git || k.askida || !d.cisimler.includes(k) || c.erime > 0.5 || Math.hypot(c.vx - (c.otur.vx || 0), c.vy - (c.otur.vy || 0)) > 0.8 || Math.hypot(k.vx, k.vy) > 4) {
    const itildi = Math.hypot(c.vx, c.vy) > 0.8;
    kalk(d, c);
    if (!itildi) c.vy = -1.4;
    return false;
  }
  c.x = k.x; c.y = k.y + k.r - c.r;
  c.vx = k.vx; c.vy = k.vy;
  c.otur.vx = c.vx; c.otur.vy = c.vy;
  c.yerde = 6; c.yuru = 0; c.aci = c.w = 0;
  if (!d.hareketAz) sigara(d, c);
  return true;
}
const agiz = (c) => ({ x: c.x + 9, y: c.y - 16 });
function sigara(d, c) {
  const a = agiz(c);
  c.nefes--;
  if (d.zaman % 5 === 0) duman(d, a.x + 3, a.y - 1, rast(-0.05, 0.05), -0.25, 0.7, rast(80, 130)); // Ucundan ince ince tüter.
  if (c.nefes < 0 && c.nefes > -26 && c.nefes % 2 === 0) duman(d, c.x + 3, a.y, rast(0.35, 0.8), rast(-0.3, 0), 1.5, rast(110, 190)); // Üfler.
  if (c.nefes > -40) return;
  c.nefes = rast(110, 190);
  if (Math.random() < 0.45) for (let i = 0; i < 18; i++) { // Halka
    const u = (i / 18) * 6.283;
    d.duman.push({ x: c.x + 8 + Math.cos(u) * 3, y: a.y - 5 + Math.sin(u) * 2.4, vx: 0.22 + Math.cos(u) * 0.07, vy: -0.3 + Math.sin(u) * 0.05, r: 1.1, omur: 170, son: 170, halka: true });
  }
}
export const cekiyor = (c) => c.nefes > 0 && c.nefes < 45; // Nefes çekerken kor parlar, eli ağzındadır.

// ---- Duman: yükselir, rüzgarda ve geçen cisimlerin ardında savrulur ----
export function duman(d, x, y, vx, vy, r, omur) {
  if (d.duman.length < 420 && !d.hareketAz) d.duman.push({ x, y, vx, vy, r, omur, son: omur });
}
export function dumanAdim(d) {
  if (!d.duman.length) return;
  const hizli = d.cisimler.filter((c) => !c.askida && Math.hypot(c.vx, c.vy) > 0.7), im = d.imlec, z = d.zaman * 0.02;
  for (const p of d.duman) {
    p.omur--;
    p.vy += (-0.3 - p.vy) * 0.03;
    p.vx += (d.ruzgar * 1.6 - p.vx) * 0.02;
    if (!p.halka) { // Kıvrımlı akış
      p.vx += Math.sin(p.y * 0.13 + z) * 0.012 + Math.sin(p.x * 0.21 - z * 1.7) * 0.006;
      p.vy += Math.cos(p.x * 0.17 + z * 1.3) * 0.006;
      p.r += 0.014;
    } else p.r += 0.006;
    for (const c of hizli) { const u = Math.hypot(p.x - c.x, p.y - c.y); if (u < c.r * 2.6) { const k = (1 - u / (c.r * 2.6)) * 0.14; p.vx += (c.vx - p.vx) * k; p.vy += (c.vy - p.vy) * k; p.halka = false; } }
    if (im && d.imlecHizi > 0.6) { const u = Math.hypot(p.x - im.x, p.y - im.y); if (u < 14) { const k = (1 - u / 14) * 0.2; p.vx += ((p.x - im.x) * 0.1) * k * d.imlecHizi; p.vy += ((p.y - im.y) * 0.1) * k * d.imlecHizi; p.halka = false; } }
    const nx = p.x + p.vx, ny = p.y + p.vy;
    if (d.kati(nx, p.y)) p.vx *= -0.3; else p.x = nx;
    if (d.kati(p.x, ny)) { p.vy *= -0.1; p.vx += p.vx < 0 ? -0.05 : 0.05; } else p.y = ny; // Harfin altından dolanır.
  }
  d.duman = d.duman.filter((p) => p.omur > 0 && p.y > -10);
}

// ---- Uyuyan kediler ----
export function uyut(c, yon) { Object.assign(c, { uykuda: true, durum: "uyu", sure: 1e9, bakis: yon, plan: null }); }
export function uyandir(d, hizli) { // Ortam kıpırdayınca birer birer uyanırlar.
  d.uykuSonu = 0;
  let i = 0;
  for (const c of d.cisimler) if (c.uykuda) {
    c.uykuda = false;
    c.durum = "uyu";
    c.sure = hizli ? 6 + i * 14 : 30 + i * 70;
    c.soz = null;
    i++;
  }
  d.kediSon = d.zaman + 120;
}
export function uykuAdim(d) {
  if (!d.uykuSonu) return;
  const l = d.cisimler.filter((c) => c.uykuda);
  if (!l.length) { d.uykuSonu = 0; return; }
  if (d.zaman > d.uykuSonu || l.some((c) => !c.askida && Math.hypot(c.vx, c.vy) > 1.2) || d.tutulan) return uyandir(d, d.zaman <= d.uykuSonu);
  if (d.zaman % 260 === 60) d.soyle(l[(d.zaman / 260 | 0) % l.length], "ZZZ", 110);
}
