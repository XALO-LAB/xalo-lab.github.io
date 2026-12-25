// Odada oyuncuların birbirini olduğu gibi görmesi. guncelle.mjs bu dosyayı kopyalar ve oyunun birkaç satırını buna bağlar.
// Oyun duruşla birlikte can, vuruş, nişan gibi alanları yolluyor. Eksik kalanlar (kaykay, savunma, paspas,
// oturma yüksekliği, dans hızı…) kendi karakterimizin çizildiği bilgiden alınıp aynı pakete eklenir.
(() => {
  // Oyunun duruş paketindeki kısa adlarla (h s g ga b z zd zs dv rl sw cl hz ct zp ro em va hu ge dr pu fo dk ss sr) çakışmamalı.
  const ALANLAR = ['blockHit', 'dartAim', 'emoteRate', 'gunEmpty', 'holdBall', 'jump2', 'mop', 'sitH', 'sitZ', 'sk'];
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
    oyun: null,                                // {skate, heldModel, T, fener}: game.js'in sonuna eklenen satır doldurur
    // Kendi karakterimiz her karede bu bilgiyle çizilir; aynısını odaya yollarız.
    sar: (animate) => (...a) => { havada = a[4]; kare = a[8]; return animate(...a); },
    paket() {
      const o = {};
      if (!kare) return o;
      if (havada) o.hava = 1;
      for (const k of ALANLAR) if (kare[k] && !(k === 'emoteRate' && kare[k] === 1)) o[k] = sade(kare[k]);
      if (C.oyun?.fener()) o.fe = 1;
      { const d = C.oyun?.zd?.(); if (d) o.zd = d; if (C.oyun?.zs?.()) o.zs = 1; } // Zemheri: hedef olabilir mi, sürükleniyor mu
      if (kare.bmx) { const { r: renk, ...b } = kare.bmx; o.bmx = sade(b); o.br = renk; }
      if (kare.kn) o.kn = sade(kare.kn);
      { const p = C.oyun?.park?.(); if (p) o.bp = p.map(yuv); }
      if (kare.sk && C.oyun) {
        const b = C.oyun.skate.board, p = b.children[0];
        o.tahta = [b.rotation.y, p.rotation.x, p.rotation.z, b.position.y].map(yuv);
      }
      return o;
    },
    // ----- Karşı taraf. q: party.js'teki oda arkadaşı, botta bu alanlar yoktur -----
    havada: (q, y) => (q.bot ? !!(q.pose[5] && y > 0.02) : !!q.x?.hava),
    uygula(q, dt) {
      const k = q.x || {}, h = (q.canli ??= {}), o = {}, e = 1 - Math.exp(-dt * 14);
      for (const a of ALANLAR) if (k[a] !== undefined) o[a] = k[a];
      if (k.sk) { h.sk ??= { ...k.sk }; for (const a in k.sk) h.sk[a] = (h.sk[a] ?? k.sk[a]) + (k.sk[a] - (h.sk[a] ?? k.sk[a])) * e; o.sk = h.sk; o.ride = 1; } else h.sk = null;
      // bisiklet: açılar karşıda ara karelerle sürer, büyük sıçramalar (takla sayacının sıfırlanması) doğrudan alınır
      if (k.bmx) { h.bmx ??= { ...k.bmx }; for (const a in k.bmx) { const f = k.bmx[a] - (h.bmx[a] ?? k.bmx[a]); h.bmx[a] = Math.abs(f) > 5 && !/pd|tk/.test(a) ? k.bmx[a] : (h.bmx[a] ?? k.bmx[a]) + f * e; } o.bmx = h.bmx; } else h.bmx = null;
      if (k.kn) { h.kn = k.kn.el || !h.kn || h.kn.el ? { ...k.kn } : h.kn; if (!k.kn.el) for (const a in k.kn) h.kn[a] = (h.kn[a] ?? k.kn[a]) + (k.kn[a] - (h.kn[a] ?? k.kn[a])) * (1 - Math.exp(-dt * 9)); o.kn = h.kn; } else h.kn = null;
      return o;
    },
    // Yere bırakılmış bisikletler.
    yatan: new Map(),
    park(peers) {
      const { bisiklet, sahne } = C.oyun || {};
      if (!sahne) return;
      for (const [id, y] of C.yatan) if (!peers.get(id)?.x?.bp) { y.m.sil(); C.yatan.delete(id); }
      for (const [id, q] of peers) {
        const p = q.x?.bp;
        if (!p) continue;
        const k = String(p);
        let y = C.yatan.get(id);
        if (y?.k === k) continue;
        y?.m.sil();
        const m = bisiklet(p.slice(4));
        m.guncel({ gd: 0.5 });
        m.g.position.set(p[0], p[1] + 0.06, p[2]);
        m.g.rotation.set(0, p[3], 1.36, 'YXZ');
        sahne.add(m.g);
        C.yatan.set(id, { m, k });
      }
    },
    // Altındaki kaykay.
    arac(q, dt) {
      const tahta = q.x?.tahta, { T, heldModel, bisiklet, kanatModeli } = C.oyun || {}, g = q.actor.object;
      if (!T) return;
      const h = (q.canli ??= {});
      if (h.bmx && (!h.bis || h.bisG !== g)) { h.bis?.sil(); h.bis = bisiklet(q.x.br); h.bis.g.name = 'CanliBmx'; h.bisG = g; g.add(h.bis.g); }
      if (h.bis) { h.bis.g.visible = !!h.bmx; if (h.bmx) { h.bis.guncel(h.bmx); if (q.x.br && h.bisR !== String(q.x.br)) h.bis.renkle(q.x.br), h.bisR = String(q.x.br); } }
      if (h.kn && (!h.kan || h.kanG !== g)) { h.kan?.sil(); h.kan = kanatModeli(); h.kanG = g; g.add(h.kan.g); }
      if (h.kan) { h.kan.g.visible = !!h.kn; if (h.kn) h.kan.guncel(h.kn, dt); }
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
