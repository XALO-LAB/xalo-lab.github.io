// Odada oyuncuların birbirini olduğu gibi görmesi. guncelle.mjs bu dosyayı kopyalar ve oyunun birkaç satırını buna bağlar.
// Oyun duruşla birlikte can, vuruş, nişan gibi alanları yolluyor. Eksik kalanlar (kaykay, şut, smaç, savunma, paspas,
// oturma yüksekliği, dans hızı…) kendi karakterimizin çizildiği bilgiden alınıp aynı pakete eklenir.
(() => {
  // Oyunun duruş paketindeki kısa adlarla (h s g ga b z dv rl sw cl hz ct zp ro em va hu ge dr pu) çakışmamalı.
  const ALANLAR = ['blockHit', 'dartAim', 'dunk', 'emoteRate', 'foot', 'gunEmpty', 'holdBall', 'jump2', 'mop', 'shotRel', 'shotSet', 'sitH', 'sitZ', 'sk'];
  const AKICI = new Set(['shotRel', 'shotSet']);   // ara değerleri yumuşatılanlar
  const yuv = (v) => Math.round(v * 100) / 100;
  const sade = (v, derin = 0) => {
    if (typeof v === 'number') return Number.isFinite(v) ? yuv(v) : 0;
    if (typeof v === 'boolean') return v ? 1 : 0;
    if (typeof v === 'string') return v.slice(0, 40);
    if (!v || typeof v !== 'object' || derin > 1) return undefined;
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, sade(x, derin + 1)]).filter(([, x]) => x !== undefined));
  };
  let kare = null, havada = false;
  const C = window.GONENCIYIZ_CANLI = {
    oyun: null,                                // {skate, heldModel, T}: game.js'in sonuna eklenen satır doldurur
    // Kendi karakterimiz her karede bu bilgiyle çizilir; aynısını odaya yollarız.
    sar: (animate) => (...a) => { havada = a[4]; kare = a[8]; return animate(...a); },
    paket() {
      const o = {};
      if (!kare) return o;
      if (havada) o.hava = 1;
      for (const k of ALANLAR) if (kare[k] && !(k === 'emoteRate' && kare[k] === 1)) o[k] = sade(kare[k]);
      if (kare.sk && C.oyun) {
        const b = C.oyun.skate.board, p = b.children[0];
        o.tahta = [b.rotation.y, p.rotation.x, p.rotation.z, b.position.y].map(yuv);
      }
      return o;
    },
    // ----- Karşı taraf. q: party.js'teki oda arkadaşı, botta bu alanlar yoktur -----
    havada: (q, y) => (q.bot ? !!(q.pose[5] && y > 0.02) : !!q.x?.hava),
    uygula(q, dt) {
      const k = q.x || {}, h = (q.canli ??= { akici: {}, an: {} }), o = {}, e = 1 - Math.exp(-dt * 14);
      for (const a of ALANLAR) if (k[a] !== undefined) o[a] = k[a];
      for (const a of AKICI) {
        if (k[a] === undefined) delete h.akici[a];
        else o[a] = h.akici[a] = h.akici[a] === undefined ? k[a] : h.akici[a] + (k[a] - h.akici[a]) * e;
      }
      // Karşının saati başka: olay ilk göründüğü anda bizim saatimizle başlar.
      if (k.foot) {
        if (h.an.foot?.t0 !== k.foot.t0) h.an.foot = { t0: k.foot.t0, yerel: performance.now() };
        o.foot = { ...k.foot, t0: h.an.foot.yerel };
      }
      // Süresi akan hareket paketler arasında kendi ilerler.
      if (k.dunk) {
        const s = h.an.dunk?.t === k.dunk.t ? h.an.dunk : (h.an.dunk = { t: k.dunk.t, ek: 0 });
        s.ek = Math.min(0.25, s.ek + dt);
        o.dunk = { ...k.dunk, t: k.dunk.t + s.ek };
      } else delete h.an.dunk;
      if (k.sk) { h.sk ??= { ...k.sk }; for (const a in k.sk) h.sk[a] = (h.sk[a] ?? k.sk[a]) + (k.sk[a] - (h.sk[a] ?? k.sk[a])) * e; o.sk = h.sk; o.ride = 1; } else h.sk = null;
      return o;
    },
    // Altındaki kaykay.
    arac(q, dt) {
      const tahta = q.x?.tahta, { T, heldModel } = C.oyun || {}, g = q.actor.object;
      if (!T) return;
      let b = g.getObjectByName('CanliTahta');
      if (tahta && !b) {
        b = new T.Group(); b.name = 'CanliTahta';
        const p = new T.Group(), m = new T.Group();
        p.position.y = 0.075; m.position.y = -0.075; p.add(m); b.add(p); g.add(b);
        heldModel('kaykay', m, q.combat.appearance?.v2?.skins?.kaykay || '');
        m.traverse((x) => { if (x.isMesh) x.castShadow = true; });
      }
      if (b) {
        b.visible = !!tahta;
        if (tahta) {
          const p = b.children[0], [yon, egim, takla, y] = tahta, e = 1 - Math.exp(-dt * 16), git = (a, v) => (Math.abs(v - a) > 3.5 ? v : a + (v - a) * e);
          b.rotation.y = git(b.rotation.y, yon); b.position.y = git(b.position.y, y);
          p.rotation.set(git(p.rotation.x, egim), 0, git(p.rotation.z, takla), 'YXZ');
        }
      }
    },
  };
})();
