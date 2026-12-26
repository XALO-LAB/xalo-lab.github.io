// Google ile giriş ve kalıcı kayıt. Üyelik sitenin sohbetiyle ortaktır (assets/uyelik.js): aynı hesap, aynı ad, aynı yüz.
// guncelle.mjs bu dosyayı oyun klasörüne kopyalar; oyunun modüllerinden önce çalışır.
//   gonenciyiz/oyuncular/{uid}  skorlar ve istatistikler, herkes okur
//   gonenciyiz/kayitlar/{uid}   yetenek, jeton, görünüm, çanta, bölüm ilerlemesi; yalnızca sahibi okur
// Misafirin skorları bu tarayıcıda birikir, giriş yapınca hesabına eklenir.
(() => {
  const { adres = '', anahtar = '' } = window.XALO_UYELIK || {};
  const TABAN = adres.replace(/\/+$/, ''), AZ_IYI = window.GONENCIYIZ_AZ_IYI || [];
  // Oyunun tarayıcıda tuttuğu, oyuncuya ait kayıtlar. Cihaz ayarları ve lekeler bilerek dışarıda.
  const KAYITLAR = ['gz-offline', 'gonenciyiz.stats', 'gonenciyiz.v6', 'gonenciyiz.gonen', 'gz-needs', 'gz-bag-v1'];
  const SKORLAR = 'gonenciyiz.scores', HESAP = 'gz-hesap', KAYIT_SINIRI = 200_000, TABLO_OMRU = 15_000;

  // GM hesabının e-posta özeti. Adres açık yazılmaz; sunucu/gm.js aynı özeti kullanır.
  const GM_OZETI = '465f34025afffc6e34b6eddb3958a55bbfb2ab8764e297ed81e831355d1f171c';

  const oku = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
  const hamYaz = Storage.prototype.setItem;
  const yaz = (k, v) => { try { hamYaz.call(localStorage, k, typeof v === 'string' ? v : JSON.stringify(v)); } catch {} };
  const yuvarla = (n) => Math.round(n * 10) / 10;
  const arti = (n) => (Number.isFinite(+n) ? Math.max(0, +n) : 0);
  const iyisi = (oyun, a, b) => (AZ_IYI.includes(oyun) ? Math.min(a, b) : Math.max(a, b));
  const kucukAd = (k) => /^[a-z0-9_]{1,24}$/i.test(k);
  // Veritabanı kuralı oyun adında büyük harf kabul etmez: kanatK orada kanat_k diye durur.
  const depoAdi = (o) => o.replace(/[A-Z]/g, (h) => '_' + h.toLowerCase()), oyunAdi = (o) => o.replace(/_([a-z])/g, (_, h) => h.toUpperCase());

  let hesap = oku(HESAP);                      // {uid, ad, yuz, zaman}: bu tarayıcıdaki ilerlemenin sahibi
  const api = window.GONENCIYIZ_HESAP = { get ad() { return hesap?.ad; }, odada: () => false, skorEkle, skorTablosu, gm: !!hesap?.gm, jeton: () => U.jeton(), davet };
  const gmAyarla = (v) => { api.gm = v; document.documentElement.classList.toggle('gm', v); };
  gmAyarla(api.gm);
  async function gmMi() {
    const e = U.eposta()?.toLowerCase();
    if (!e) return false;
    const o = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('gonenciyiz-gm:' + e));
    return [...new Uint8Array(o)].map((b) => b.toString(16).padStart(2, '0')).join('') === GM_OZETI;
  }

  // ----- Davet -----
  // Üye oda kurunca e-posta listesindekilere kod hemen gider (_posta/Kod.js → doPost). Oda penceresinde görünecek yazıyı döner.
  // Hesap henüz bağlanıyorsa kısa süre beklenir; oda kurmayı bekletmez, oyun yanıtı sonradan yazar.
  async function davet(kod) {
    const adres = window.GONENCIYIZ_DAVET;
    if (!adres || !hesap) return '';
    try {
      for (let i = 0; i < 80 && !U?.kimlik(); i++) await new Promise((r) => setTimeout(r, 250));
      const y = await fetch(adres, { method: 'POST', body: JSON.stringify({ jeton: await U.jeton(), kod }), keepalive: true });
      const { giden, toplam, hata } = await y.json();
      if (hata === 'sinir') return 'Bugünkü davet e-postası hakkı doldu. Kodu kendin paylaş.';
      if (hata) throw new Error(hata);
      if (giden === toplam) return `Davet e-postası ${giden} kişiye gitti.`;
      return `Davet e-postası ${toplam} kişiden ${giden} kişiye gitti. Günlük e-posta sınırı dolmuş olabilir.`;
    } catch (e) { console.warn('Davet e-postası', e); return 'Davet e-postası gönderilemedi. Kodu kendin paylaş.'; }
  }

  // ----- Bekleyen skorlar: hesaba yazılana kadar tarayıcıda durur -----
  const kuyruk = (uid = hesap?.uid) => 'gz-bekleyen:' + (uid || 'misafir');
  const bekleyen = (k = kuyruk()) => ({ oyunlar: {}, sayac: {}, ...oku(k) });
  const bos = (b) => !Object.keys(b.oyunlar).length && !Object.keys(b.sayac).length;
  function ekle(b, oyunlar, sayac) {
    for (const [o, v] of Object.entries(oyunlar || {})) {
      if (!kucukAd(o) || !Number.isFinite(v?.best)) continue;
      const a = b.oyunlar[o];
      b.oyunlar[o] = { best: a ? iyisi(o, a.best, v.best) : v.best, total: yuvarla(arti(a?.total) + arti(v.total)), plays: arti(a?.plays) + arti(v.plays) };
    }
    for (const [k, n] of Object.entries(sayac || {})) if (kucukAd(k) && arti(n)) b.sayac[k] = yuvarla(arti(b.sayac[k]) + arti(n));
    return b;
  }
  function skorEkle({ game, score, total, stats }) {
    yaz(kuyruk(), ekle(bekleyen(), game ? { [game]: { best: score, total: total ?? score, plays: 1 } } : {}, stats));
    // Oyun sonucu hemen gider; serbest zaman sayaçları birikip topluca.
    const ne = Date.now() + (game ? 0 : 10_000);
    if (gonderim && gonderimAni <= ne) return;
    clearTimeout(gonderim);
    gonderimAni = ne;
    gonderim = setTimeout(() => { gonderim = 0; gonder(); }, ne - Date.now());
  }

  // Oyun başlamadan: kendi adımız dışındaki satırlar buluttan gelir, eski kopyaları at.
  {
    const s = oku(SKORLAR), profil = oku('gz-offline');
    if (hesap && profil?.profile && profil.profile.name !== hesap.ad) { profil.profile.name = hesap.ad; yaz('gz-offline', profil); }
    const ben = hesap?.ad ?? profil?.profile?.name;
    if (s && !localStorage.getItem('gz-eski-skorlar')) yaz('gz-eski-skorlar', s);   // v16 tablosunun yedeği
    // İlk kez: v16'da bu tarayıcıda biriken skorlar misafir kuyruğuna girer.
    if (!hesap && !localStorage.getItem(kuyruk())) {
      yaz(kuyruk(), ekle(bekleyen(), Object.fromEntries(Object.entries(s?.games || {}).map(([o, t]) => [o, t?.[ben]])), s?.stats?.[ben]));
    }
    if (s) {
      const benim = (t) => (t?.[ben] ? { [ben]: t[ben] } : {});
      yaz(SKORLAR, { users: ben ? [ben] : [], games: Object.fromEntries(Object.entries(s.games || {}).map(([o, t]) => [o, benim(t)])), stats: benim(s.stats), queue: [] });
    }
  }

  // ----- Ortak tablo -----
  // Veritabanı değişen satırı kendisi yollar (Firebase REST akışı). Akış yoksa tablo eskidikçe yeniden okunur.
  let tablo = null, tabloZamani = 0, akis = null, akisCanli = false, haber = 0;
  function akisAc() {
    if (akis || !TABAN || !window.EventSource) return;
    akis = new EventSource(`${TABAN}/gonenciyiz/oyuncular.json`);
    const isle = (yama) => (e) => {
      const { path, data } = JSON.parse(e.data), yer = path.split('/').filter(Boolean);
      if (!yer.length && !yama) tablo = data || {};
      else {
        if (!akisCanli) return;
        let h = tablo;
        for (const p of yama ? yer : yer.slice(0, -1)) h = h[p] && typeof h[p] === 'object' ? h[p] : (h[p] = {});
        // Yamanın anahtarı da yol olabilir: "oyunlar/dart/best"
        for (const [k, v] of Object.entries(yama ? data : { [yer.at(-1)]: data })) {
          const alt = k.split('/').filter(Boolean), son = alt.pop();
          let g = h;
          for (const p of alt) g = g[p] && typeof g[p] === 'object' ? g[p] : (g[p] = {});
          if (v === null) delete g[son]; else g[son] = v;
        }
      }
      akisCanli = true;
      if (!haber) haber = setTimeout(() => { haber = 0; api.degisti?.(); }, 60);
    };
    akis.addEventListener('put', isle(false));
    akis.addEventListener('patch', isle(true));
    akis.onerror = () => {                     // tarayıcı çoğu kopmada kendisi yeniden bağlanır, ilk iletide tablo baştan gelir
      akisCanli = false; tabloZamani = 0;
      if (akis.readyState === 2) { akis = null; setTimeout(akisAc, 20_000); }
    };
  }
  async function skorTablosu() {
    if (!TABAN) throw new TypeError('Skor deposu yok');
    akisAc();
    if (!akisCanli && (!tablo || Date.now() - tabloZamani > TABLO_OMRU)) {
      const y = await fetch(`${TABAN}/gonenciyiz/oyuncular.json`, { cache: 'no-store' });
      if (!y.ok) throw new TypeError('Skorlara ulaşılamadı');
      const yeni = (await y.json()) || {};
      if (!akisCanli) { tablo = yeni; tabloZamani = Date.now(); }
    }
    const t = { users: [], games: {}, stats: {} };
    // Hesabın ya da misafirin henüz tabloda satırı yoksa bekleyenleriyle görünsün.
    const kim = hesap?.uid ?? '', satirlar = { [kim]: { ad: hesap?.ad ?? oku('gz-offline')?.profile?.name }, ...tablo };
    for (const [uid, k] of Object.entries(satirlar)) {
      if (typeof k?.ad !== 'string') continue;
      const ben = uid === kim, ad = ben && hesap ? hesap.ad : k.ad;
      t.users.push(ad);
      const oyunlar = {}, sayac = {};
      for (const [o, v] of Object.entries(k.oyunlar || {})) if (Number.isFinite(v?.best)) oyunlar[oyunAdi(o)] = { best: v.best, total: yuvarla(arti(v.total)), plays: arti(v.plays), at: arti(v.at) };
      for (const [s, n] of Object.entries(k.sayac || {})) sayac[s] = yuvarla(arti(n));
      const q = ben && bekleyen();
      if (ben && !q.yolda) {                   // henüz yazılmamış olanlar da görünsün; yoldakiler tabloya girmiş olabilir, iki kez sayılmasın
        const b = ekle({ oyunlar, sayac }, q.oyunlar, q.sayac);
        for (const o in b.oyunlar) b.oyunlar[o].at ??= Date.now();
      }
      for (const o in oyunlar) (t.games[o] ??= {})[ad] = oyunlar[o];
      t.stats[ad] = sayac;
    }
    if (acik) delete window.assetList;         // oyun bunu görürse "skorlar bu cihazda" yazar
    return t;
  }

  // ----- Hesaba yazma -----
  let U = null, acik = false, bayat = false, gonderim = 0, gonderimAni = 0, sonKayit = '', kapali = false;   // U: uyelik.js, acik: girişli ve hesap bu tarayıcıya bağlı, kapali: son yazma başarısız
  const yol = (alt) => `gonenciyiz/${alt}/${hesap.uid}`;
  // Sayfa kapanırken başlayan yazma da tamamlansın diye keepalive (tarayıcı sınırı 64 KB).
  async function yama(veri) {
    const govde = JSON.stringify(veri);
    const y = await fetch(`${TABAN}/.json?auth=${await U.jeton()}`, { method: 'PATCH', body: govde, keepalive: govde.length < 30_000 });
    if (y.status === 401 || y.status === 403) throw new U.Red(y.status);
    if (!y.ok) throw new Error(y.status);
  }
  // Gönderilenleri kuyruktan düşer; yazma sürerken eklenenler kalır.
  function dus(q, b) {
    for (const o in b.oyunlar) {
      const s = q.oyunlar[o];
      if (!s) continue;
      s.plays -= b.oyunlar[o].plays; s.total = yuvarla(s.total - b.oyunlar[o].total);
      if (s.plays <= 0) delete q.oyunlar[o];
    }
    for (const s in b.sayac) if (!((q.sayac[s] = yuvarla(arti(q.sayac[s]) - b.sayac[s])) > 0)) delete q.sayac[s];
    return q;
  }
  async function parcaYaz(k, b, satir) {
    const kok = yol('oyuncular'), artir = (n) => ({ '.sv': { increment: n } }), veri = { [kok + '/ad']: hesap.ad }, sonra = { oyunlar: {}, sayac: {} };
    for (const [o, v] of Object.entries(b.oyunlar)) {
      const d = depoAdi(o), eski = satir?.oyunlar?.[d], y = `${kok}/oyunlar/${d}`;
      sonra.oyunlar[o] = arti(eski?.plays) + v.plays;
      Object.assign(veri, {
        [y + '/best']: Number.isFinite(eski?.best) ? iyisi(o, eski.best, v.best) : v.best, [y + '/total']: artir(v.total),
        [y + '/plays']: artir(v.plays), [y + '/at']: { '.sv': 'timestamp' },
      });
    }
    for (const [s, n] of Object.entries(b.sayac)) { veri[`${kok}/sayac/${s}`] = artir(n); sonra.sayac[s] = arti(satir?.sayac?.[s]) + n; }
    // Yanıt gelmeden sayfa kapanırsa yazılıp yazılmadığı sonraki girişte buradan anlaşılır.
    yaz(k, { ...bekleyen(k), yolda: { ...b, sonra } });
    try { await yama(veri); } catch (e) {
      if (e instanceof U.Red) { const q = bekleyen(k); delete q.yolda; yaz(k, q); }
      throw e;
    }
    const q = dus(bekleyen(k), b);
    delete q.yolda;
    yaz(k, q);
    // Akış birazdan aynısını getirecek; o arada biten yeni oyun eski rekora bakıp bunu ezmesin.
    const s = tablo?.[hesap.uid]?.oyunlar;
    if (s) for (const [o, v] of Object.entries(b.oyunlar)) { const g = (s[depoAdi(o)] ??= {}); g.best = Number.isFinite(g.best) ? iyisi(o, g.best, v.best) : v.best; }
  }
  const yazilmis = ({ sonra }, satir) => Object.entries(sonra.oyunlar).every(([o, n]) => arti(satir?.oyunlar?.[depoAdi(o)]?.plays) >= n)
    && Object.entries(sonra.sayac).every(([s, n]) => arti(satir?.sayac?.[s]) >= n - .05);
  // Aynı anda açık iki sekme aynı kuyruğu iki kez yazmasın.
  const gonder = () => (acik ? navigator.locks.request('gz-skor', async () => {
    const k = kuyruk();
    let b = bekleyen(k), satir = null;
    if (bos(b) && !b.yolda) return true;
    if (akisCanli && !b.yolda) satir = tablo[hesap.uid];
    else satir = await U.istek(TABAN, yol('oyuncular'));
    if (b.yolda) {
      if (yazilmis(b.yolda, satir)) dus(b, b.yolda);
      delete b.yolda;
      yaz(k, b);
      if (bos(b)) return true;
    }
    let red = null;
    const { oyunlar, sayac } = b;
    try { await parcaYaz(k, { oyunlar, sayac }, satir); } catch (e) {
      if (!(e instanceof U.Red)) throw e;
      // Kuralların geri çevirdiği tek kayıt ötekileri de durdurmasın: her birini ayrı dene.
      for (const p of [...Object.entries(oyunlar).map(([o, v]) => ({ oyunlar: { [o]: v }, sayac: {} })), { oyunlar: {}, sayac }]) {
        if (!bos(p)) await parcaYaz(k, p, satir).catch((h) => { if (!(h instanceof U.Red)) throw h; red = h; });
      }
    }
    tabloZamani = 0;
    if (red) throw red;
    kapali = false;
    return true;
  }).catch((e) => { kapali = true; console.warn('Skor yazılamadı, tarayıcıda bekliyor.', e); return e instanceof U.Red ? 'red' : false; }) : Promise.resolve(false));
  // Bu tarayıcıdaki rekor hesaptakinden iyiyse hesabı düzelt (v37'ye kadar süreli oyunlarda en kötü süre yazılıyordu).
  async function rekorlariOnar() {
    const benim = oku(SKORLAR)?.games || {}, satir = await U.istek(TABAN, yol('oyuncular')), b = bekleyen();
    for (const [o, t] of Object.entries(benim)) {
      const v = t?.[hesap.ad]?.best, bulut = satir?.oyunlar?.[depoAdi(o)]?.best, eski = Number.isFinite(bulut) ? bulut : b.oyunlar[o]?.best;
      if (Number.isFinite(v) && Number.isFinite(eski) && v !== eski && iyisi(o, v, eski) === v) {
        b.oyunlar[o] = { total: 0, plays: 0, ...b.oyunlar[o], best: v };
      }
    }
    yaz(kuyruk(), b);
  }

  const paket = () => JSON.stringify(Object.fromEntries(KAYITLAR.map((k) => [k, localStorage.getItem(k)]).filter(([, v]) => v !== null)));
  async function kaydet() {
    if (!acik || bayat) return false;
    const veri = paket();
    if (veri === sonKayit) return true;
    if (veri.length > KAYIT_SINIRI) { console.warn('Kayıt çok büyük, hesaba yazılamadı.'); return false; }
    hesap.zaman = Math.max(Date.now(), hesap.zaman + 1);
    yaz(HESAP, hesap);                         // yanıt gelmeden sayfa kapanırsa bu tarayıcı geride sayılmasın
    try {
      await yama({ [yol('kayitlar')]: { zaman: hesap.zaman, veri } });
      sonKayit = veri;
      kapali = false;
      return true;
    } catch (e) { kapali = true; return e instanceof U.Red ? 'red' : false; }
  }
  setInterval(() => { if (!document.hidden) { kaydet(); gonder(); } }, 60_000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { api.bosalt?.(); gonder(); kaydet(); } });

  // Oyunun açık modülleri eski veriyi geri yazmasın diye önce kayıtları kilitle, sonra sayfayı yenile.
  function yenile(kayitlar) {
    acik = false;
    if (kayitlar) for (const k of KAYITLAR) typeof kayitlar[k] === 'string' ? yaz(k, kayitlar[k]) : localStorage.removeItem(k);
    Storage.prototype.setItem = function (k, v) { if (this !== localStorage || ![...KAYITLAR, SKORLAR].includes(k)) hamYaz.call(this, k, v); };
    location.reload();
  }
  const kayitOku = async (uid) => {
    try { return await U.istek(TABAN, `gonenciyiz/kayitlar/${uid}`); } catch (e) { if (e instanceof U.Red) return null; throw e; }
  };

  async function bagla(uye) {
    const uid = U.kimlik(), gm = await gmMi();
    if (hesap?.uid !== uid) {                  // bu tarayıcıda ilk giriş ya da başka biri
      const kayit = await kayitOku(uid), misafirdi = !hesap;
      if (misafirdi) {
        const m = bekleyen(kuyruk(null)), h = kuyruk(uid);
        yaz(h, ekle(bekleyen(h), m.oyunlar, m.sayac));
        yaz(kuyruk(null), {});
      }
      hesap = { uid, ad: uye.ad, yuz: uye.yuz, zaman: kayit?.zaman || 0, gm };
      yaz(HESAP, hesap);
      // Hesapta kayıt varsa o geçerli; yoksa misafirin ilerlemesi hesabın olur, başkasınınki silinir.
      return yenile(kayit ? JSON.parse(kayit.veri) : misafirdi ? null : {});
    }
    const adDegisti = uye.ad !== hesap.ad;
    Object.assign(hesap, { ad: uye.ad, yuz: uye.yuz, gm });
    gmAyarla(gm);
    yaz(HESAP, hesap);
    if (adDegisti) {
      await U.istek(TABAN, '', { [yol('oyuncular') + '/ad']: hesap.ad }).catch(() => {});
      if (!api.odada()) return yenile();
    }
    const bulut = await U.istek(TABAN, yol('kayitlar') + '/zaman').catch((e) => { if (e instanceof U.Red) return 0; throw e; });
    if (bulut > hesap.zaman) {                 // başka cihazda daha yeni oynanmış
      if (api.odada()) bayat = true;
      else {
        const kayit = await kayitOku(uid);
        hesap.zaman = kayit.zaman;
        yaz(HESAP, hesap);
        return yenile(JSON.parse(kayit.veri));
      }
    }
    acik = true;
    if (tablo) delete window.assetList;
    ciz();
    rekorlariOnar().catch(() => {}).then(gonder);
    kaydet();
  }

  // ----- Arayüz -----
  const G = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>';
  const stil = document.createElement('style');
  stil.textContent = `#gzGiris{cursor:pointer;color:inherit;font-family:inherit}#gzGiris svg{width:22px;height:22px;flex:none}#gzGiris svg,#gzHesap svg{stroke:none}
#gzHesap{margin:auto;width:min(440px,calc(100vw - 32px));max-height:calc(100dvh - 32px);overflow:auto;box-sizing:border-box;padding:26px;border:1px solid #fff3;border-radius:22px;background:#141a2b;color:#fff;font:500 15px/1.5 Outfit,system-ui,sans-serif}
#gzHesap::backdrop{background:#070a14b8}#gzHesap h2{margin:0 0 8px;font:700 24px/1.2 Outfit,system-ui,sans-serif!important;letter-spacing:0;text-transform:none}#gzHesap p{margin:0 0 16px;color:#c9cee0}
#gzHesap [hidden]{display:none!important}#gzHesap button{min-height:46px;padding:0 18px;border:1px solid #fff4;border-radius:24px;background:none;color:#fff;font:600 15px Outfit,system-ui,sans-serif;cursor:pointer}
#gzHesap button.ana{background:#fff;color:#141a2b;border-color:#fff}#gzHesap button:disabled{opacity:.5;cursor:default}#gzHesap button svg{width:20px;height:20px;vertical-align:-5px;margin-right:9px}
#gzHesap :focus-visible{outline:3px solid #ffb13d;outline-offset:2px}#gzHesap .sira{display:flex;flex-wrap:wrap;gap:10px}
#gzHesap input[name=ad]{display:block;box-sizing:border-box;width:100%;height:46px;margin:5px 0 16px;padding:0 14px;border:1px solid #fff4;border-radius:12px;background:#0c101d;color:#fff;font:600 16px Outfit,system-ui,sans-serif}
#gzYuzler{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:0 0 18px}#gzYuzler label{position:relative;display:grid;place-items:center;padding:8px;border:2px solid #fff2;border-radius:12px;cursor:pointer}
#gzYuzler input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}#gzYuzler label:has(:checked){border-color:#ffb13d;background:#ffb13d2b}#gzYuzler label:has(:focus-visible){outline:3px solid #fff}
#gzHesap .yuz{width:44px;height:44px}#gzKim{display:flex;align-items:center;gap:12px;margin:0 0 14px;font-size:20px;font-weight:700}#gzHesap #gzDurum{margin:14px 0 0;color:#ffcf8f}#gzHesap #gzDurum:empty{display:none}`;
  document.head.append(stil);
  const dugme = document.createElement('button');
  Object.assign(dugme, { id: 'gzGiris', className: 'login', type: 'button', hidden: !anahtar });
  document.getElementById('roster').before(dugme);
  const d = document.createElement('dialog');
  d.id = 'gzHesap';
  d.setAttribute('aria-labelledby', 'gzBaslik');
  d.innerHTML = `<h2 id="gzBaslik"></h2>
<div id="gzKapi"><p>Skorların, istatistiklerin ve ilerlemen hesabında kalıcı durur. Sitedeki sohbetle aynı hesap. Google adın ve e-postan kimseye görünmez.</p><div class="sira"><button type="button" class="ana" id="gzGoogle">${G}Google ile giriş yap</button><button type="button" data-kapat>Misafir devam et</button></div></div>
<form id="gzKayit"><p>Bu ad ve yüz hem oyunda hem sitenin sohbetinde görünür.</p><label>Adın <input name="ad" minlength="2" maxlength="16" required autocomplete="off" spellcheck="false"></label><div id="gzYuzler" role="radiogroup" aria-label="Yüz"></div><div class="sira"><button class="ana" name="kaydet"></button><button type="button" name="vazgec">Vazgeç</button></div></form>
<div id="gzUye"><div id="gzKim"></div><p>Skorların, istatistiklerin ve ilerlemen bu hesaba kaydediliyor.</p><div class="sira"><button type="button" class="ana" data-kapat>Oyuna dön</button><button type="button" id="gzDegistir">Adı ve yüzü değiştir</button><button type="button" id="gzCikis">Çıkış yap</button></div></div>
<p id="gzDurum" role="status"></p>`;
  document.body.append(d);
  const al = (id) => document.getElementById(id), kayit = al('gzKayit'), durum = al('gzDurum');
  let yuzler = null, uye = null, girisli = false;

  function goster(bolum) {
    al('gzKapi').hidden = bolum !== 'kapi'; kayit.hidden = bolum !== 'kayit'; al('gzUye').hidden = bolum !== 'uye';
    al('gzBaslik').textContent = bolum === 'kapi' ? 'Kayıt ol ya da giriş yap' : bolum === 'uye' ? 'Hesabın' : uye ? 'Adını ve yüzünü değiştir' : 'Adını ve yüzünü seç';
    durum.textContent = '';
  }
  function ciz() {
    dugme.replaceChildren(document.createTextNode(acik ? hesap.ad : 'Kayıt ol / Giriş'));
    if (acik && yuzler) { const y = yuzler.yuz(hesap.yuz); dugme.prepend(y); al('gzKim').replaceChildren(yuzler.yuz(hesap.yuz), hesap.ad); }
    dugme.title = acik ? 'Hesabın' : 'Google ile kayıt ol ya da giriş yap';
  }
  function kayitAc() {
    goster('kayit');
    const oyundaki = oku('gz-offline')?.profile?.name || '';
    kayit.ad.value = uye?.ad || (U.AD_KALIBI.test(oyundaki) && !/^Oyuncu-\d+$/.test(oyundaki) ? oyundaki : '');
    kayit.yuz.value = uye?.yuz || yuzler.YUZLER[Math.floor(Math.random() * yuzler.YUZLER.length)].id;
    kayit.kaydet.textContent = uye ? 'Kaydet' : 'Kaydol';
    if (!d.open) d.showModal();
  }
  async function girisDegisti(k) {
    girisli = !!k; acik = false; uye = null;
    ciz();
    if (!k) { gmAyarla(false); return goster('kapi'); }
    try {
      uye = await U.uyeOku(TABAN);
      if (U.kimlik() !== k.uid) return;
      if (!uye) return kayitAc();
      await bagla(uye);
      goster('uye');
    } catch (e) {
      console.warn(e);
      goster('kapi');
      durum.textContent = 'Hesabına ulaşılamadı. Bağlantını kontrol edip sayfayı yenile.';
    }
  }
  async function yukle() {
    [U, yuzler] = await Promise.all([import('/assets/uyelik.js?v=2'), import('/assets/yuzler.js')]);
    if (!al('gzYuzler').children.length) al('gzYuzler').append(...yuzler.YUZLER.map(({ id, ad }) => {
      const l = document.createElement('label'), r = document.createElement('input');
      Object.assign(r, { type: 'radio', name: 'yuz', value: id, required: true });
      r.setAttribute('aria-label', ad);
      l.title = ad;
      l.append(r, yuzler.yuz(id));
      return l;
    }));
    await U.hazirla(anahtar, TABAN, girisDegisti);
    al('gzGoogle').disabled = false;
  }
  const basla = () => yukle().catch((e) => { console.warn(e); durum.textContent = 'Giriş bölümü yüklenemedi. Bağlantını kontrol edip sayfayı yenile.'; });
  const HATA = {
    'auth/popup-closed-by-user': '', 'auth/cancelled-popup-request': '',
    'auth/popup-blocked': 'Tarayıcı giriş penceresini engelledi. Bu site için açılır pencereye izin ver, yeniden dene.',
    'auth/network-request-failed': "Google'a ulaşılamadı. Bağlantını kontrol et, yeniden dene.",
  };
  const odadaMi = () => { if (api.odada()) durum.textContent = 'Önce odadan çık. Hesap değişince sayfa yenilenir.'; return api.odada(); };

  goster('kapi');
  ciz();
  al('gzGoogle').disabled = true;
  dugme.onclick = () => { if (girisli && U && !uye) return kayitAc(); goster(acik ? 'uye' : 'kapi'); if (acik && kapali) durum.textContent = 'Hesap deposuna şu an yazılamıyor. Skorların ve ilerlemen bu tarayıcıda bekliyor, açılınca kendiliğinden gönderilir.'; d.showModal(); };
  for (const b of d.querySelectorAll('[data-kapat]')) b.onclick = () => d.close();
  al('gzGoogle').onclick = async () => {
    durum.textContent = '';
    if (odadaMi()) return;
    try { await U.girisYap(); } catch (e) { durum.textContent = HATA[e.code] ?? `Giriş yapılamadı (${e.code || 'bilinmeyen hata'}).`; }
  };
  al('gzDegistir').onclick = () => { if (!odadaMi()) kayitAc(); };
  kayit.vazgec.onclick = async () => { d.close(); if (!uye) await U.cikisYap(); else goster('uye'); };
  kayit.onsubmit = async (e) => {
    e.preventDefault();
    const ad = kayit.ad.value.trim();
    durum.textContent = '';
    if (!U.AD_KALIBI.test(ad)) { durum.textContent = 'Ad 2-16 karakter olmalı. Harf, rakam, tire ve alt çizgi kullan, boşluk bırakma.'; return; }
    kayit.kaydet.disabled = true;
    try {
      const y = await U.uyeYaz(TABAN, uye, ad, kayit.yuz.value);
      if (y) { uye = y; await bagla(y); goster('uye'); } else durum.textContent = `${ad} alınmış. Başka bir ad seç.`;
    } catch (h) { console.warn(h); durum.textContent = 'Kaydedilemedi. Bağlantını kontrol edip yeniden dene.'; }
    kayit.kaydet.disabled = false;
  };
  // Çıkışta ilerleme önce hesaba yazılır, sonra tarayıcıdan silinir; yazılamazsa çıkılmaz.
  al('gzCikis').onclick = async () => {
    if (odadaMi()) return;
    durum.textContent = 'Kaydediliyor…';
    const sonuc = [await gonder(), bayat || await kaydet()];
    if (sonuc.includes(false)) { durum.textContent = 'İlerlemen hesabına yazılamadı, çıkış yapılmadı. Bağlantını kontrol edip yeniden dene.'; return; }
    acik = false;
    await U.cikisYap();
    if (sonuc.includes('red')) return location.reload();   // depo yazmaya kapalı: ilerleme tarayıcıda kalsın
    hesap = null;
    localStorage.removeItem(HESAP);
    localStorage.removeItem(SKORLAR);
    yenile({});
  };
  // Pencere açıkken basılan tuşlar oyuna geçmesin.
  for (const tur of ['keydown', 'keyup']) addEventListener(tur, (e) => { if (d.open) e.stopImmediatePropagation(); }, true);
  // Girişliyken ad yalnızca bu pencereden değişir; oyunun kendi ad kutuları kilitlenir.
  addEventListener('focusin', (e) => {
    if (hesap && e.target.matches?.('#playerName,input[data-name]')) { e.target.readOnly = true; e.target.title = 'Adını sağ üstteki hesap düğmesinden değiştir.'; }
  }, true);
  // Oyun misafire de "hesabına kayıtlı" yazıyor; doğrusunu göster.
  const satir = al('accountStatus');
  new MutationObserver(() => { if (!hesap && satir.textContent === 'Karakterin hesabına kayıtlı.') satir.textContent = 'Karakterin bu tarayıcıda kayıtlı. Kalıcı olması için giriş yap.'; }).observe(satir, { childList: true });
  if (anahtar && TABAN) basla();
})();
