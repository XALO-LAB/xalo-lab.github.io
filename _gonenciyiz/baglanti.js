// Oyunun /api/... isteklerinden oda dışında kalanları karşılar. guncelle.mjs bu dosyayı oyun klasörüne kopyalar,
// oyunun içindeki çevrimdışı taklidin hemen ardından çalışır. Odanın kendisi ag.js'te.
//   Skorlar     → hesap.js, oradan Firebase'deki hesaba
//   Geri kalan  → taklitte kalır (tek başına oynarken TV; profil ve jeton da tarayıcıda durur, hesap.js hesaba yedekler)
(() => {
  const SUNUCU = window.GONENCIYIZ_SUNUCU, hesap = window.GONENCIYIZ_HESAP;
  const taklit = window.fetch;                 // çevrimdışı taklit; tanımadığını gerçek ağa geçirir
  const yanit = (durum, veri) => new Response(JSON.stringify(veri), { status: durum, headers: { 'Content-Type': 'application/json' } });
  const uyu = (ms) => new Promise((r) => setTimeout(r, ms));

  const stil = document.createElement('style');
  stil.textContent = '#accountLink,#login{display:none!important}:root:not(.gm) #adminToggle,:root:not(.gm) #pauseGM{display:none!important}';
  document.head.append(stil);

  // GM paneli yalnızca GM hesabına açık. Çantadayken G "ver" demektir, ona dokunma.
  addEventListener('keydown', (e) => {
    if (e.code === 'KeyG' && !hesap.gm && !document.body.classList.contains('looting')
      && !e.target.matches?.('input,textarea')) e.stopImmediatePropagation();
  }, true);

  // ----- Sunucuyu uyandır: ücretsiz sunucu boşta uyur, açılması bir dakikayı bulur -----
  // Sunucunun sürüm numarasını döndürür; verilen sürede açılmazsa false. Oda isteği ag.js'ten gelir.
  let uyanik = 0, uyandirma = null;
  async function uyandir(sure) {
    if (uyanik) return uyanik;
    uyandirma ??= (async () => {
      const son = performance.now() + 100_000;
      while (performance.now() < son) {
        try {
          const y = await taklit(SUNUCU + '/', { cache: 'no-store', signal: AbortSignal.timeout(70_000) });
          const d = y.ok && await y.json();
          if (d && d.oyun === 'gonenciyiz') return (uyanik = d.surum || 1);
        } catch {}
        await uyu(3000);
      }
      return false;
    })().finally(() => { uyandirma = null; });
    return Promise.race([uyandirma, uyu(sure).then(() => false)]);
  }
  window.GONENCIYIZ_SUNUCU_UYANDIR = uyandir;
  if (SUNUCU) uyandir(0);

  const GM_ISI = ['world', 'effect', 'give'];

  // ----- İlk açılışta her tarayıcıya bir ad -----
  async function profilIstegi(input, init, yaz) {
    if (!yaz) {
      const d = await (await taklit(input, init)).json();
      if ('profile' in d && !d.profile) {
        const ad = hesap.ad || 'Oyuncu-' + (100 + Math.floor(Math.random() * 900));
        await taklit('/api/profile', { method: 'POST', body: JSON.stringify({ action: 'save', name: ad, appearance: { coat: Math.floor(Math.random() * 8) } }) });
      }
    }
    // Girişliyken oyundaki ad hesabın adıdır; başka ad kaydedilemez.
    if (yaz && hesap.ad) {
      const body = JSON.parse(init.body);
      if (body.action === 'save') return taklit(input, { ...init, body: JSON.stringify({ ...body, name: hesap.ad }) });
    }
    if (!yaz && !hesap.gm) {
      const d = await (await taklit(input, init)).json();
      return yanit(200, { ...d, admin: false, gear: 0 });
    }
    return taklit(input, init);
  }

  let skorYolda = false;
  window.fetch = async (input, init = {}) => {
    const yol = typeof input === 'string' ? /^(?:\.?\/)?api\/([a-z]+)(?:\?|$)/.exec(input)?.[1] : null;
    if (!yol) return taklit(input, init);
    const yaz = (init.method || 'GET').toUpperCase() === 'POST';
    if (yol === 'scores') {
      if (!yaz) return yanit(200, await hesap.skorTablosu());
      // Oyun kuyruğunun başını iki kez yollayabiliyor (scores.js → flushQueue). İlki işlenene kadar ötekini geri çevir;
      // json() okunduğu anda oyun o kaydı kuyruktan siler.
      if (skorYolda) return yanit(503, {});
      skorYolda = true;
      hesap.skorEkle(JSON.parse(init.body));
      return { ok: true, status: 200, json: async () => { skorYolda = false; return { ok: true }; } };
    }
    if (yol === 'profile' && yaz && !hesap.gm && GM_ISI.includes(JSON.parse(init.body).action)) return yanit(403, { error: 'GM izni bu hesapta yok.' });
    if (yol === 'profile') return profilIstegi(input, init, yaz);
    return taklit(input, init);
  };
})();
