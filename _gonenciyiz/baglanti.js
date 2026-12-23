// Oyunun /api/... isteklerini oda sunucusuna taşır. guncelle.mjs bu dosyayı oyun klasörüne kopyalar,
// oyunun içindeki çevrimdışı taklidin hemen ardından çalışır.
//   Odadayken   → WebSocket ile sunucuya
//   Skorlar     → hesap.js, oradan Firebase'deki hesaba
//   Geri kalan  → taklitte kalır (tek başına oynarken TV; profil ve jeton da tarayıcıda durur, hesap.js hesaba yedekler)
(() => {
  const SUNUCU = window.GONENCIYIZ_SUNUCU, hesap = window.GONENCIYIZ_HESAP, canli = window.GONENCIYIZ_CANLI, pvp = window.GONENCIYIZ_PVP;
  const SUNUCU_SURUMU = 2;                     // sunucu/cekirdek.js → SURUM
  const taklit = window.fetch;                 // çevrimdışı taklit; tanımadığını gerçek ağa geçirir
  const kok = document.documentElement;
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
  let uyanik = false, uyandirma = null, eski = false;
  async function uyandir(sure) {
    if (uyanik) return true;
    uyandirma ??= (async () => {
      const son = performance.now() + 100_000;
      while (performance.now() < son) {
        try {
          const y = await taklit(SUNUCU + '/', { cache: 'no-store', signal: AbortSignal.timeout(70_000) });
          const d = y.ok && await y.json();
          if (d && d.oyun === 'gonenciyiz') { eski = !(d.surum >= SUNUCU_SURUMU); return (uyanik = true); }
        } catch {}
        await uyu(3000);
      }
      return false;
    })().finally(() => { uyandirma = null; });
    return Promise.race([uyandirma, uyu(sure).then(() => false)]);
  }
  if (SUNUCU) uyandir(0);

  // ----- WebSocket -----
  let soket = null, sira = 0, durum = {};      // durum: farkların uygulandığı son oda ve maç görüntüsü
  const bekleyen = new Map();
  function baglan() {
    if (soket) return soket.acik;
    const ws = new WebSocket(SUNUCU.replace(/^http/, 'ws') + '/ws');
    const bu = soket = { ws };
    durum = {};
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
      if (m.o) return pvp.gelen(m.o);
      const b = bekleyen.get(m.i);
      if (m.f && b) durum[b.route] = uygula(durum[b.route], m.f);
      bekleyen.delete(m.i);
      b?.tamam({ durum: m.s, veri: m.f && b ? durum[b.route] : m.d });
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
      const kes = () => { hata(new DOMException('İptal', 'AbortError')); };   // kayıt kalır: geç gelen fark yine işlenmeli
      if (sinyal?.aborted) return kes();
      sinyal?.addEventListener('abort', kes, { once: true });
      const birak = (f) => (v) => { sinyal?.removeEventListener('abort', kes); f(v); };
      bekleyen.set(i, { ws, route, tamam: birak(tamam), hata: birak(hata) });
      ws.send(JSON.stringify({ i, r: route, t: token || undefined, b: body }));
    });
  }

  // ----- Oda -----
  let oda = null;                              // {token, pid}
  hesap.odada = () => !!oda;
  let yara = 0, yaraZamani = 0;
  function odadan(veri) {
    // Oyun "az önce vuruldum mu" sorusunu performance.now() ile soruyor; sunucu yalnızca sayaç yollar.
    const d = structuredClone(veri), ben = d.players.find((p) => p.pid === oda.pid);
    if (ben) {
      if (ben.hurt !== yara) { yara = ben.hurt; yaraZamani = yara ? performance.now() : 0; }
      ben.hurt = yaraZamani;
    }
    pvp.odaDurumu(d, ben);
    return d;
  }
  function odadanCik() { oda = null; yara = yaraZamani = 0; pvp.ayril(); }
  pvp.ag = { pid: () => oda?.pid, gonder: (l) => gonder('olay', oda.token, { l }) };

  // Görünüm değişince bir kez, hareket her eşitlemede gider (canli.js).
  async function odaGonder(token, body, sinyal) {
    if (!['create', 'join', 'sync'].includes(body.action)) return gonder('room', token, body, sinyal);
    const bak = canli.bak(), ozet = JSON.stringify(bak), giden = body.action === 'sync' ? oda : null;
    const c = await gonder('room', token, { ...body, canli: canli.paket(), alice: pvp.alicePaketi(), bak: giden?.bak === ozet ? undefined : bak }, sinyal);
    if (c.durum === 200 && giden) giden.bak = ozet;
    return c;
  }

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
      const { durum: s, veri } = await odaGonder(null, body, sinyal?.aborted ? null : sinyal);
      if (s !== 200) return yanit(s, veri);
      oda = { token: veri.token, pid: veri.pid };
      if (eski) setTimeout(() => pvp.oyun?.notify('Oda sunucusu eski sürümde: silahlar, Alice ve futbol eşleşmesi odada çalışmaz.', 6000), 2500);
      return yanit(s, odadan(veri));
    }
    if (body.action === 'leave') {
      odadanCik();
      if (soket?.ws.readyState !== 1) return yanit(200, {});
    }
    const { durum: s, veri } = await odaGonder(token, body, sinyal);
    if (s === 410) odadanCik();
    return yanit(s, s === 200 && body.action === 'sync' && oda ? odadan(veri) : veri);
  }

  // ----- GM -----
  const GM_ISI = ['world', 'effect', 'give'], gmDegil = () => yanit(403, { error: 'GM izni bu hesapta yok.' });
  // Sunucu GM hesabını Google girişinin imzalı jetonundan tanır; oda başına bir kez yollanır.
  async function gmBildir(token) {
    if (oda?.gm) return;
    const { durum: s } = await gonder('gm', token, { jeton: await hesap.jeton() });
    if (s === 200 && oda) oda.gm = true;
  }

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
    const token = new Headers(init.headers).get('x-guest');
    if (yol === 'room') return odaIstegi(token, JSON.parse(init.body), init.signal);
    if (yol === 'scores') {
      if (!yaz) return yanit(200, await hesap.skorTablosu());
      // Oyun kuyruğunun başını iki kez yollayabiliyor (scores.js → flushQueue). İlki işlenene kadar ötekini geri çevir;
      // json() okunduğu anda oyun o kaydı kuyruktan siler.
      if (skorYolda) return yanit(503, {});
      skorYolda = true;
      hesap.skorEkle(JSON.parse(init.body));
      return { ok: true, status: 200, json: async () => { skorYolda = false; return { ok: true }; } };
    }
    if (yol === 'match') {
      const c = await gonder('match', token, JSON.parse(init.body), init.signal);
      return yanit(c.durum, c.veri);
    }
    const is = yol === 'profile' && yaz ? JSON.parse(init.body).action : '';
    if (GM_ISI.includes(is)) {
      if (!hesap.gm) return gmDegil();
      if (token) await gmBildir(token);
    }
    if (token) {
      const body = yaz ? JSON.parse(init.body) : undefined;
      if (yol === 'screens' || (yol === 'profile' && GM_ISI.includes(is))) {
        const c = await gonder(yol, token, body, init.signal);
        return yanit(c.durum, c.veri);
      }
    }
    if (yol === 'profile') return profilIstegi(input, init, yaz);
    return taklit(input, init);
  };
})();
