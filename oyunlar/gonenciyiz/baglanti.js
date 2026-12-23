// Oyunun /api/... isteklerini oda sunucusuna taşır. guncelle.mjs bu dosyayı oyun klasörüne kopyalar,
// oyunun içindeki çevrimdışı taklidin hemen ardından çalışır.
//   Odadayken   → WebSocket ile sunucuya
//   Skorlar     → HTTP ile sunucuya
//   Geri kalan  → taklitte kalır (profil, jeton ve tek başına oynarken TV bu tarayıcıda durur)
(() => {
  const SUNUCU = window.GONENCIYIZ_SUNUCU;
  const taklit = window.fetch;                 // çevrimdışı taklit; tanımadığını gerçek ağa geçirir
  const kok = document.documentElement;
  const yanit = (durum, veri) => new Response(JSON.stringify(veri), { status: durum, headers: { 'Content-Type': 'application/json' } });
  const uyu = (ms) => new Promise((r) => setTimeout(r, ms));

  const stil = document.createElement('style');
  stil.textContent = '#accountLink{display:none!important}.misafir #adminToggle,.misafir #pauseGM{display:none!important}';
  document.head.append(stil);

  // GM paneli odada yalnızca odayı kurana açık. Çantadayken G "ver" demektir, ona dokunma.
  addEventListener('keydown', (e) => {
    if (e.code === 'KeyG' && kok.classList.contains('misafir') && !document.body.classList.contains('looting')
      && !e.target.matches?.('input,textarea')) e.stopImmediatePropagation();
  }, true);

  // ----- Sunucuyu uyandır: ücretsiz sunucu boşta uyur, açılması bir dakikayı bulur -----
  let uyanik = false, uyandirma = null;
  async function uyandir(sure) {
    if (uyanik) return true;
    uyandirma ??= (async () => {
      const son = performance.now() + 100_000;
      while (performance.now() < son) {
        try {
          const y = await taklit(SUNUCU + '/', { cache: 'no-store', signal: AbortSignal.timeout(70_000) });
          if (y.ok && (await y.json()).oyun === 'gonenciyiz') return (uyanik = true);
        } catch {}
        await uyu(3000);
      }
      return false;
    })().finally(() => { uyandirma = null; });
    return Promise.race([uyandirma, uyu(sure).then(() => false)]);
  }
  if (SUNUCU) uyandir(0);

  // ----- WebSocket -----
  let soket = null, sira = 0, durum;           // durum: farkların uygulandığı son oda görüntüsü
  const bekleyen = new Map();
  function baglan() {
    if (soket) return soket.acik;
    const ws = new WebSocket(SUNUCU.replace(/^http/, 'ws') + '/ws');
    const bu = soket = { ws };
    durum = undefined;
    bu.acik = new Promise((tamam, hata) => {
      ws.onopen = () => tamam(ws);
      ws.onclose = () => {
        if (soket === bu) soket = null;
        hata(new TypeError('Bağlantı kapandı'));
        for (const [i, b] of bekleyen) if (b.ws === ws) { bekleyen.delete(i); b.hata(new TypeError('Bağlantı kapandı')); }
      };
    });
    bu.acik.catch(() => {});
    ws.onmessage = (e) => {
      const m = JSON.parse(e.data);
      if (m.f) durum = uygula(durum, m.f);
      const b = bekleyen.get(m.i);
      bekleyen.delete(m.i);
      b?.tamam({ durum: m.s, veri: m.f ? durum : m.d });
    };
    return bu.acik;
  }
  // Sunucudaki fark.js'in tersi. Değişen dalları kopyalar.
  function uygula(eski, f) {
    if (Array.isArray(f)) return f[0];
    const yeni = Array.isArray(eski) ? eski.slice() : { ...eski };
    for (const k in f) if (f[k] === 0) delete yeni[k]; else yeni[k] = uygula(yeni[k], f[k]);
    return yeni;
  }
  async function gonder(route, token, body, sinyal) {
    const ws = await baglan();
    return new Promise((tamam, hata) => {
      const i = ++sira;
      const kes = () => { bekleyen.delete(i); hata(new DOMException('İptal', 'AbortError')); };
      if (sinyal?.aborted) return kes();
      sinyal?.addEventListener('abort', kes, { once: true });
      const birak = (f) => (v) => { sinyal?.removeEventListener('abort', kes); f(v); };
      bekleyen.set(i, { ws, tamam: birak(tamam), hata: birak(hata) });
      ws.send(JSON.stringify({ i, r: route, t: token || undefined, b: body }));
    });
  }

  // ----- Oda -----
  let oda = null;                              // {token, pid}
  let yara = 0, yaraZamani = 0;
  function odadan(veri) {
    kok.classList.toggle('misafir', veri.owner !== oda.pid);
    // Oyun "az önce vuruldum mu" sorusunu performance.now() ile soruyor; sunucu yalnızca sayaç yollar.
    const d = structuredClone(veri), ben = d.players.find((p) => p.pid === oda.pid);
    if (ben) {
      if (ben.hurt !== yara) { yara = ben.hurt; yaraZamani = yara ? performance.now() : 0; }
      ben.hurt = yaraZamani;
    }
    return d;
  }
  function odadanCik() { oda = null; yara = yaraZamani = 0; kok.classList.remove('misafir'); }

  async function odaIstegi(token, body, sinyal) {
    const giris = body.action === 'create' || body.action === 'join';
    if (giris) {
      if (!SUNUCU) return yanit(503, { error: 'Oyun sunucusu henüz kurulmadı.' });
      // Oyun 32 saniyede vazgeçer, uyuyan sunucu ise bir dakikada açılır. Süre dolduğu için gelen
      // iptali yok say; pencere kapatıldığı için gelen iptale uy.
      const bas = performance.now();
      const vazgecti = new Promise((r) => sinyal?.addEventListener('abort', () => { if (performance.now() - bas < 31_500) r('iptal'); }));
      const sonuc = await Promise.race([uyandir(95_000), vazgecti]);
      if (sonuc === 'iptal') throw new DOMException('İptal', 'AbortError');
      if (!sonuc) return yanit(503, { error: 'Oyun sunucusuna ulaşılamadı. Bir dakika sonra tekrar dene.' });
      if (body.action === 'create') {
        const y = await taklit('/api/profile?world=1');
        body = { ...body, world: (await y.json()).world };
      }
      const { durum: s, veri } = await gonder('room', null, body, sinyal?.aborted ? null : sinyal);
      if (s !== 200) return yanit(s, veri);
      oda = { token: veri.token, pid: veri.pid };
      return yanit(s, odadan(veri));
    }
    if (body.action === 'leave') {
      odadanCik();
      if (soket?.ws.readyState !== 1) return yanit(200, {});
    }
    const { durum: s, veri } = await gonder('room', token, body, sinyal);
    if (s === 410) odadanCik();
    return yanit(s, s === 200 && body.action === 'sync' && oda ? odadan(veri) : veri);
  }

  // ----- Skorlar -----
  let tablo = null, tohumlanan = '';
  async function skorIstegi(init, yaz) {
    if (!SUNUCU || !await uyandir(0)) throw new TypeError('Sunucu uyuyor');   // oyun skoru saklar, sonra yollar
    const adres = SUNUCU + '/api/scores';
    const yolla = (body) => taklit(adres, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body });
    if (yaz) return yolla(init.body);
    const y = await taklit(adres + (tablo ? '?v=' + encodeURIComponent(tablo.v) : ''), { cache: 'no-store' });
    if (!y.ok) return y;
    const gelen = await y.json();
    if (!gelen.ayni) tablo = gelen;
    // Sunucu yeniden açıldıysa tablosu boştur; bu tarayıcıdaki kopyayla doldur.
    if (tohumlanan !== tablo.acilis) try {
      const yerel = JSON.parse(localStorage.getItem('gonenciyiz.scores'));
      if (!yerel?.queue?.length) {
        if (yerel) await yolla(JSON.stringify({ birlestir: { users: yerel.users, games: yerel.games, stats: yerel.stats } }));
        tohumlanan = tablo.acilis;
      }
    } catch {}
    delete window.assetList;                   // oyun bunu görürse "skorlar bu cihazda" yazar
    const { users, games, stats } = tablo;
    return yanit(200, { users, games, stats });
  }

  // ----- İlk açılışta her tarayıcıya bir ad -----
  async function profilIstegi(input, init, yaz) {
    if (!yaz) {
      const d = await (await taklit(input, init)).json();
      if ('profile' in d && !d.profile) {
        const ad = 'Oyuncu-' + (100 + Math.floor(Math.random() * 900));
        await taklit('/api/profile', { method: 'POST', body: JSON.stringify({ action: 'save', name: ad, appearance: { coat: Math.floor(Math.random() * 8) } }) });
      }
    }
    return taklit(input, init);
  }

  window.fetch = async (input, init = {}) => {
    const yol = typeof input === 'string' ? /^(?:\.?\/)?api\/([a-z]+)(?:\?|$)/.exec(input)?.[1] : null;
    if (!yol) return taklit(input, init);
    const yaz = (init.method || 'GET').toUpperCase() === 'POST';
    const token = new Headers(init.headers).get('x-guest');
    if (yol === 'room') return odaIstegi(token, JSON.parse(init.body), init.signal);
    if (yol === 'scores' && SUNUCU) return skorIstegi(init, yaz);
    if (token) {
      const body = yaz ? JSON.parse(init.body) : undefined;
      if (yol === 'screens' || (yol === 'profile' && ['world', 'effect', 'give'].includes(body?.action))) {
        const c = await gonder(yol, token, body, init.signal);
        return yanit(c.durum, c.veri);
      }
    }
    if (yol === 'profile') return profilIstegi(input, init, yaz);
    return taklit(input, init);
  };
})();
