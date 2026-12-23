// Ortak skor tablosu. Yalnızca bellekte durur: ücretsiz sunucu uyuyunca silinir,
// ilk gelen oyuncunun tarayıcısındaki kopyadan `birlestir` ile geri dolar.
import { temizAd } from './metin.js';

const ANAHTAR = /^[a-z0-9_]{1,24}$/i;
const YASAK = new Set(['__proto__', 'constructor', 'prototype']);
const KISI = 300, OYUN = 40, SAYAC = 80, BUYUK = 1e9;
const gecerli = (k) => ANAHTAR.test(k) && !YASAK.has(k);
const yuvarla = (n) => Math.round(n * 10) / 10;
const sinirli = (n) => (Number.isFinite(+n) ? yuvarla(Math.min(BUYUK, Math.max(-BUYUK, +n))) : 0);

export class Skorlar {
  constructor(azIyi) {
    this.azIyi = new Set(azIyi);   // süresi kısa olanın kazandığı oyunlar
    this.kisiler = new Map();      // ad → {games: Map, stats: Map}
    this.surum = 0;
  }

  kisi(ad) {
    const u = temizAd(ad, 24) || 'Misafir';
    if (YASAK.has(u)) return null;
    if (!this.kisiler.has(u)) {
      if (this.kisiler.size >= KISI) return null;
      this.kisiler.set(u, { games: new Map(), stats: new Map() });
    }
    return this.kisiler.get(u);
  }

  iyisi(oyun, a, b) { return this.azIyi.has(oyun) ? Math.min(a, b) : Math.max(a, b); }

  ekle(body, now) {
    const k = this.kisi(body.name);
    if (!k) return;
    if (gecerli(body.game) && Number.isFinite(body.score) && (k.games.has(body.game) || k.games.size < OYUN)) {
      const s = sinirli(body.score), a = k.games.get(body.game);
      k.games.set(body.game, {
        best: a ? this.iyisi(body.game, a.best, s) : s,
        total: sinirli((a?.total || 0) + sinirli(body.total)), plays: (a?.plays || 0) + 1, at: now,
      });
    }
    for (const [ad, n] of Object.entries(body.stats || {})) {
      if (gecerli(ad) && (k.stats.has(ad) || k.stats.size < SAYAC)) k.stats.set(ad, sinirli((k.stats.get(ad) || 0) + sinirli(n)));
    }
    this.surum++;
  }

  // Bir oyuncunun tarayıcısındaki tablo. Büyük olan kazanır, bu yüzden tekrar gelmesi zararsızdır.
  birlestir(d) {
    for (const ad of Array.isArray(d.users) ? d.users.slice(0, KISI) : []) this.kisi(ad);
    for (const [oyun, tablo] of Object.entries(d.games || {})) {
      if (!gecerli(oyun)) continue;
      for (const [ad, v] of Object.entries(tablo || {})) {
        const k = Number.isFinite(v?.best) && this.kisi(ad);
        if (!k || (!k.games.has(oyun) && k.games.size >= OYUN)) continue;
        const a = k.games.get(oyun), best = sinirli(v.best);
        k.games.set(oyun, {
          best: a ? this.iyisi(oyun, a.best, best) : best,
          total: Math.max(a?.total || 0, sinirli(v.total)), plays: Math.max(a?.plays || 0, sinirli(v.plays)), at: Math.max(a?.at || 0, Number(v.at) || 0),
        });
      }
    }
    for (const [ad, s] of Object.entries(d.stats || {})) {
      const k = this.kisi(ad);
      if (k) for (const [n, v] of Object.entries(s || {})) {
        if (gecerli(n) && (k.stats.has(n) || k.stats.size < SAYAC)) k.stats.set(n, Math.max(k.stats.get(n) || 0, sinirli(v)));
      }
    }
    this.surum++;
  }

  tablo() {
    const t = { users: [...this.kisiler.keys()], games: {}, stats: {} };
    for (const [ad, k] of this.kisiler) {
      for (const [oyun, v] of k.games) (t.games[oyun] ??= {})[ad] = v;
      if (k.stats.size) t.stats[ad] = Object.fromEntries(k.stats);
    }
    return t;
  }
}
