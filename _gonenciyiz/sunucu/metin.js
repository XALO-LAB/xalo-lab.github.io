// Oyuncu adlarından harf, rakam, boşluk ve _ . - dışındaki her şeyi atar (oyundaki kuralın aynısı).
export function temizAd(ad, boy) {
  return String(ad ?? '').replace(/[^\p{L}\p{N} _.-]/gu, '').trim().slice(0, boy).trim();
}

// Takım maçı paketini süzer. Oyun, maç haberlerini (host.feed) HTML olarak basar: yalnızca oyunun
// kullandığı etiketler geçer. Öbür metinlerde etiket yapabilecek hiçbir karakter kalmaz.
const HABER_ETIKETI = /(<b style="color:#[0-9a-f]{6}">|<\/?b>|<\/?small>|<i class="yc"><\/i>)/;
const duz = (s) => s.slice(0, 200).replace(/[<>"'&]/g, '');
const haber = (s) => String(s).slice(0, 400).split(HABER_ETIKETI)
  .map((p, i) => (i % 2 ? p : p.replace(/[<>"']/g, ''))).join('');

function suz(v, derin) {
  if (typeof v === 'string') return duz(v);
  if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
  if (typeof v === 'boolean' || v === null) return v;
  if (typeof v !== 'object' || derin > 5) return null;
  if (Array.isArray(v)) return v.slice(0, 40).map((x) => suz(x, derin + 1));
  return Object.fromEntries(Object.entries(v).slice(0, 40).filter(([k]) => /^[a-z][a-z0-9_]{0,23}$/i.test(k)).map(([k, x]) => [k, suz(x, derin + 1)]));
}
// Oyuncunun görünümü (bak) ve hareketi (canli): düz veri, sınırlı boy.
export function temizVeri(d, boy) {
  if (!d || typeof d !== 'object' || Array.isArray(d)) return undefined;
  const c = suz(d, 0);
  return JSON.stringify(c).length <= boy ? c : undefined;
}
export function temizMac(d) {
  if (!d || typeof d !== 'object' || Array.isArray(d)) return null;
  const c = suz(d, 0);
  if (Array.isArray(d.host?.feed)) c.host.feed = d.host.feed.slice(-6).map((f) => [Number(f?.[0]) || 0, haber(f?.[1] ?? '')]);
  return c;
}
