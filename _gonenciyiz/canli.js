// Odada oyuncuların birbirini olduğu gibi görmesi. guncelle.mjs bu dosyayı kopyalar ve oyunun birkaç satırını buna bağlar.
// Oyun odaya yalnızca eski görünümün sayılarını ve kısa bir konum dizisi yolluyor. Eksik kalanlar buradan gider:
//   bak:   v18 kıyafeti, saç, renkler, silah kaplamaları (değişince bir kez)
//   canli: kendi karakterimizin çizildiği hareket bilgisi (kaykay, şut, smaç, nişan, savunma, yüzme, dans…)
(() => {
  // Oyunun kendi karakterine verdiği alanlar. fight.eye bilerek yok: birinci şahısta kafayı gizler.
  const ALANLAR = ['block', 'blockHit', 'climb', 'dartAim', 'dunk', 'emote', 'emoteRate', 'foot', 'gear', 'gunAim', 'gunEmpty', 'gunP', 'holdBall',
    'jump2', 'lie', 'mop', 'puke', 'reload', 'ride', 'roll', 'shotRel', 'shotSet', 'sitH', 'sitZ', 'sk', 'swim', 'variant'];
  const AKICI = new Set(['shotRel', 'shotSet', 'gunAim', 'gunP']);   // ara değerleri yumuşatılanlar
  const yuv = (v) => Math.round(v * 100) / 100;
  const sade = (v, derin = 0) => {
    if (typeof v === 'number') return Number.isFinite(v) ? yuv(v) : 0;
    if (typeof v === 'boolean') return v ? 1 : 0;
    if (typeof v === 'string') return v.slice(0, 40);
    if (!v || typeof v !== 'object' || derin > 1) return undefined;
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, sade(x, derin + 1)]).filter(([, x]) => x !== undefined));
  };
  let kare = null, havada = false, gorunum = null;
  const C = window.GONENCIYIZ_CANLI = {
    oyun: null,                                // {skins, skate, heldModel, T}: game.js'in sonuna eklenen satır doldurur
    // Kendi karakterimiz her karede bu bilgiyle çizilir; aynısını odaya yollarız.
    sar(animate, look) {
      gorunum = look;
      return (...a) => { havada = a[4]; kare = a[8]; return animate(...a); };
    },
    bak: () => (gorunum ? { ...gorunum, skins: C.oyun?.skins() || {} } : undefined),
    paket() {
      if (!kare) return undefined;
      const o = { hava: havada ? 1 : 0, vur: Math.round(kare.strike || 0) };
      for (const k of ALANLAR) if (kare[k] != null && kare[k] !== false && kare[k] !== '' && (kare[k] !== 0 || k === 'gunAim')) o[k] = sade(kare[k]);
      if (kare.sk && C.oyun) {
        const b = C.oyun.skate.board, p = b.children[0];
        o.tahta = [b.rotation.y, p.rotation.x, p.rotation.z, b.position.y].map(yuv);
      }
      return o;
    },
    // ----- Karşı taraf. q: party.js'teki oda arkadaşı -----
    havada: (q, y) => (q.combat.canli ? !!q.combat.canli.hava : y > 0.02),
    uygula(q, dt) {
      const k = q.combat.canli;
      if (!k) return {};
      const h = (q.canli ??= { akici: {}, an: {}, ilk: k.vur }), o = { ...k }, e = 1 - Math.exp(-dt * 14);
      o.strike = k.vur === h.ilk ? 0 : k.vur;
      for (const a of AKICI) {
        if (k[a] === undefined) delete h.akici[a];
        else o[a] = h.akici[a] = h.akici[a] === undefined || Math.abs(k[a] - h.akici[a]) > 5 ? k[a] : h.akici[a] + (k[a] - h.akici[a]) * e;
      }
      // Karşının saati başka: olay ilk göründüğü anda bizim saatimizle başlar.
      for (const a of ['foot', 'reload']) if (k[a]) {
        if (h.an[a]?.t0 !== k[a].t0) h.an[a] = { t0: k[a].t0, yerel: performance.now() };
        o[a] = { ...k[a], t0: h.an[a].yerel };
      }
      // Süresi akan hareketler paketler arasında kendi ilerler.
      for (const [a, t] of [['dunk', k.dunk?.t], ['puke', k.puke]]) if (t !== undefined) {
        const s = h.an[a]?.t === t ? h.an[a] : (h.an[a] = { t, ek: 0 });
        s.ek = Math.min(0.25, s.ek + dt);
        o[a] = a === 'dunk' ? { ...k.dunk, t: t + s.ek } : t + s.ek;
      } else delete h.an[a];
      if (k.sk) { h.sk ??= { ...k.sk }; for (const a in k.sk) h.sk[a] = (h.sk[a] ?? k.sk[a]) + (k.sk[a] - (h.sk[a] ?? k.sk[a])) * e; o.sk = h.sk; } else h.sk = null;
      return o;
    },
    // Altındaki kaykay.
    arac(q, dt) {
      const k = q.combat.canli, { T, heldModel } = C.oyun || {}, g = q.actor.object;
      if (!T) return;
      let b = g.getObjectByName('CanliTahta');
      if (k?.tahta && !b) {
        b = new T.Group(); b.name = 'CanliTahta';
        const p = new T.Group(), m = new T.Group();
        p.position.y = 0.075; m.position.y = -0.075; p.add(m); b.add(p); g.add(b);
        heldModel('kaykay', m, q.combat.bak?.skins?.kaykay || '');
        m.traverse((x) => { if (x.isMesh) x.castShadow = true; });
      }
      if (b) {
        b.visible = !!k?.tahta;
        if (k?.tahta) {
          const p = b.children[0], [yon, egim, takla, y] = k.tahta, e = 1 - Math.exp(-dt * 16), git = (a, v) => (Math.abs(v - a) > 3.5 ? v : a + (v - a) * e);
          b.rotation.y = git(b.rotation.y, yon); b.position.y = git(b.position.y, y);
          p.rotation.set(git(p.rotation.x, egim), 0, git(p.rotation.z, takla), 'YXZ');
        }
      }
    },
  };
})();
