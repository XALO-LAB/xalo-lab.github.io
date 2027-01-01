// Odadaki dünyanın herkeste aynı olması: Alice ve canavar, orman hayvanları, köylüler, yerdeki eşyalar, ateşler, ışıklar,
// kapılar, lekeler. guncelle.mjs bu dosyayı kopyalar, yamalar.mjs oyunu buna bağlar. Ağ: ag.js.
//   Canlılar: haritanın "sahibi" (net.yurutur) yürütür, ötekilerde aynı canlı kukladır: gelen hali gösterir, isteği sahibine yollar.
//   Eşya: en son dokunan sürer, durunca son yeri herkese gider. Sonradan giren her şeyi sahibinden ister.
//   Açık/kapalı olan şeyler: odanın ortak değeri (net.koy).
(() => {
  const yuv = (v, b = 100) => Math.round(v * b) / b;
  const uc = (v) => [yuv(v.x), yuv(v.y), yuv(v.z)];
  const { hypot, sin, cos, atan2, min, max, abs, exp } = Math;
  const fark = (a, b) => atan2(sin(a - b), cos(a - b));
  const simdi = () => performance.now();
  let O = null, net = null;                    // game.js'in sonuna eklenen satır doldurur
  let sus = 0;                                 // >0: karşıdan gelen iş yapılıyor; puan yazma, geri yollama
  const susarak = (f) => (...a) => { sus++; try { return f(...a); } finally { sus--; } };

  const bahce = () => !!O.garden();
  const odada = () => !!(O && net.odada);
  const kukla = () => odada() && !net.yurutur('g');
  const yurut = () => !kukla();
  const canPuan = (q) => q.x?.h ?? q.combat?.hp ?? 100;
  // Aynı haritadaki, ayakta, özel bölgede (arena, mahzen, mağara) olmayan oyuncular
  const arkadas = () => (odada() ? [...O.team.peers].filter(([, q]) => !q.bot && canPuan(q) > 0 && !!q.pose[8] === bahce() && !q.x?.z) : []);
  const yer = (q) => { const p = q.vis ? q.actor.object.position : null; return p ? { x: p.x, y: p.y, z: p.z } : { x: q.pose[0], y: q.pose[1], z: q.pose[2] }; };
  const adi = (pid) => O.team.peers.get(pid)?.name || 'Biri';

  // ===== Alice =====
  const ALICE_ISLERI = ['pet', 'sit', 'feed', 'scare', 'tie', 'untie', 'sated', 'hit', 'parried'];
  const SOZ = { pet: 'Alice kuyruk sallıyor.', sit: 'Alice oturdu.', feed: 'Mama kabı doldu.', tie: 'Alice kabının yanına gidiyor.' };
  const TEK_SEFER = new Set(['Attack', 'Gallop_Jump', 'Idle_HitReact_Left', 'Idle_HitReact_Right', 'Death']);
  let A = null, AH = null, sessiz = false, uyguluyor = false, ilk = true, sal = 0, sonAtk = 0, izlenen = null, enYakin = '', kuklaydi = false;
  let aT = 0, aTam = 0, aKv = 0, aSon = '';
  // life.js işlevlerinin başında: yürüten biz değilsek işi yürütene yolla.
  function ilet(is, a, b) {
    if (uyguluyor || !O || !bahce() || !kukla()) return false;
    const yon = is === 'hit' ? b : is === 'parried' ? a : null, g = is === 'hit' ? a : b;
    net.send('aliceis', { is, g: g ?? 1, y: yon ? [yuv(yon.x), yuv(yon.z)] : undefined }, net.sahip.g);
    if (SOZ[is]) O.notify(SOZ[is], 1100);
    if (is === 'pet') A?.hearts();
    return true;
  }
  const alan = (d, k) => Object.assign(d, { state: k.st, hunger: k.ac, anger: k.of, bond: k.bag, patience: k.sb, satedT: k.tk });
  function haliAl(k) {                         // canavar, ip, mama
    const d = A.dog, b = A.boss.b;
    uyguluyor = true;
    try {
      const tok = k.tk > 200;
      alan(d, k);
      if (k.m && !d.monster && !k.b?.[5]) A.transform();
      else if (!k.m && d.monster && !(b?.dead > 0)) { sessiz = !!tok; A.calm(false, tok); sessiz = false; alan(d, k); }
      const B = A.boss.b;
      if (B && k.b && !B.dead) { [B.hp, B.max, B.ph, B.n] = k.b; if (B.act === 'idle' || B.act === 'charge') B.inv = !!k.b[4]; }
      if (d.monster) {
        if (k.b?.[6] > (d.stun || 0) + 1.5) { const p = d.base.position; O.chaos.floatText('Tosladı!', p.x, p.y + 3.8, p.z, true); }
        d.stun = k.b?.[6] || 0;
      }
      if (!!k.ip !== !!d.tied) { sessiz = true; if (k.ip) A.bagla(); else A.untie(); sessiz = false; }
      if (A.mama) A.mama.visible = !!k.mama;
    } finally { uyguluyor = sessiz = false; }
  }
  // Her karede life.js sorar; true dönerse Alice burada yürütülmez, gelen hal gösterilir.
  function alice(dt, a) {
    A = a;
    const d = a.dog;
    if (!d.play0) { d.play0 = d.play; d.clips0 = d.clips; d.mixer0 = d.mixer; }
    if (!odada()) { AH = null; ilk = true; return false; }
    AH ??= net.kv.get('alice') || null;
    if (!kukla()) {
      // Yeni sahip, son bilinen halden sürdürür.
      if (kuklaydi || ilk) { if (AH) { haliAl(AH); d.base.position.set(AH.x, AH.y, AH.z); d.yaw = AH.w; } d.state = d.monster ? 'hunt' : 'idle'; d.t = 0; if (d.tied) A.bagla(); }
      kuklaydi = ilk = false;
      if (d.atkT > sonAtk + 0.5) sal++;
      sonAtk = d.atkT || 0;
      return false;
    }
    const k = AH;
    kuklaydi = true;
    if (!k) return true;
    if (d.carry) d.carry = null;
    haliAl(k);
    const p = d.base.position, e = 1 - exp(-dt * 10), B = d.monster && a.boss.b, ucuyor = B && B.act === 'leap' && B.t > B.tele;
    if (!ucuyor) {
      if (ilk || hypot(k.x - p.x, k.z - p.z) > 7) p.set(k.x, k.y, k.z);
      p.x += (k.x - p.x) * e; p.y += (k.y - p.y) * e; p.z += (k.z - p.z) * e;
      d.yaw += fark(k.w, d.yaw) * e;
    }
    d.speed = d.vis = k.v; d.hurtT = max(0, (d.hurtT || 0) - dt);
    if (B) {
      const s = a.boss.step(dt, d);
      if (!d.monster) return true;             // az önce devrildi
      d.bossBusy = s.busy;
      if (Math.random() < dt * 30) O.chaos.bits.emit(p.x + (Math.random() - 0.5) * 1.5, p.y + 0.5 + Math.random() * 2.2, p.z + (Math.random() - 0.5) * 1.5, 0, 0.6, 0, { color: '#1a0d0d', s: 0.2, life: 1.4, g: -0.4, d: 1.2 });
    }
    d.base.rotation.y = d.yaw;
    if (izlenen !== null && k.sal !== izlenen && d.monster) { d.play('Attack', 0.1, true); d.atkA = 0.55; O.bank.play('growl', { vol: 0.9, rate: 0.72 }); }
    izlenen = k.sal; ilk = false; d.atkA = max(0, (d.atkA || 0) - dt);
    if (k.c && !(d.monster && (d.atkA > 0 || d.bossBusy || TEK_SEFER.has(k.c)))) d.play(k.c, 0.2);
    const klip = a.klip();
    if (klip) klip.timeScale = d.atkA > 0 || d.bossBusy ? 1 : k.hz || 1;
    if (d.monster && Math.random() < dt * 0.4) O.bank.play('growl', { vol: 0.55, rate: 0.66 });
    a.kapi(p); a.updateLeash();
    (d.monster ? d.mixer : d.mixer0).update(dt);
    return true;
  }
  function alicePaketi() {
    const d = A.dog, p = d.base.position, klip = A.klip(), c = klip && Object.keys(d.clips).find((n) => d.clips[n] === klip), b = d.monster && A.boss.b;
    return { x: yuv(p.x), y: yuv(p.y), z: yuv(p.z), w: yuv(fark(d.yaw, 0)), v: yuv(d.vis || 0, 10), c, hz: yuv(klip?.timeScale ?? 1, 10), sal: sal % 1000, st: d.state, m: d.monster ? 1 : 0,
      b: b ? [Math.ceil(b.hp), b.max, b.ph, b.n, b.inv ? 1 : 0, b.dead ? 1 : 0, yuv(d.stun || 0, 10)] : undefined,
      ac: yuv(d.hunger), of: yuv(d.anger), bag: yuv(d.bond), sb: yuv(d.patience || 0), tk: max(0, Math.round((d.satedT || 0) / 5) * 5), ip: d.tied ? 1 : 0, mama: A.mama?.visible ? 1 : 0 };
  }
  function aliceYolla(dt) {
    if (!A?.dog?.play0 || !bahce() || kukla()) return;
    aT -= dt; aTam -= dt; aKv -= dt;
    const kalabalik = arkadas().length > 0;
    if (aT <= 0) {
      aT = A.dog.monster ? 0.1 : 0.16;
      const p = alicePaketi(), s = JSON.stringify(p);
      if (kalabalik && (s !== aSon || aTam <= 0)) { net.yakin('alice', p); aTam = 1.5; }
      if (aKv <= 0 && s !== aSon) { net.koy('alice', p); aKv = 5; }
      aSon = s; AH = p;
    }
  }
  // Uysalken en yakınındaki oyuncuyla ilgilenir; canavarın hedefini oyun zaten others() ile seçiyor.
  function yakinOyuncu(P, p, canavar) {
    if (canavar || !odada()) return P;
    let en = P, m = hypot(P.x - p.x, P.z - p.z) - (enYakin ? 0 : 1.5), kim = '';
    if (!O.fight.hp) m = 1e9;
    for (const [pid, q] of arkadas()) {
      const g = yer(q), u = hypot(g.x - p.x, g.z - p.z) - (enYakin === pid ? 1.5 : 0);
      if (u < m) { m = u; en = g; kim = pid; }
    }
    enYakin = kim;
    return en;
  }
  // Canavarın gözü kimin üstündeyse
  function hedef(P) {
    const t = A?.dog?.target, q = t && !t.me && odada() ? O.team.peers.get(t.id) : null;
    return q ? yer(q) : P;
  }
  const oyuncular = () => arkadas().map(([pid, q]) => ({ ...yer(q), id: pid }));
  function isir(pid) {
    const q = O.team.peers.get(pid), p = A.dog.base.position;
    if (!q) return;
    const g = yer(q), dx = g.x - p.x, dz = g.z - p.z;
    if (hypot(dx, dz) < 2.9 && abs(g.y - p.y) < 1.8) net.send('isir', { n: 22, x: yuv(dx), z: yuv(dz), k: 'Alice' }, pid);
  }
  function bossYap(o) { if (odada() && yurut()) net.yakin('boss', o); }
  function bossVur(n, dir, kafa) { net.send('bossvur', [yuv(n, 10), dir ? yuv(dir.x) : 0, dir ? yuv(dir.z) : 0, kafa ? 1 : 0], net.sahip.g); }

  // ===== Orman hayvanları =====
  const HAL = ['idle', 'walk', 'flee', 'pet', 'bite', 'dead'], POZ = ['Idle', 'Eating', 'Idle_2', 'Idle_2low'];
  let H = null, hT = 0, hTam = 0, hSon = new Map(), hayvanKuklaydi = false, vuran = '';
  const baglam = (c, x, z) => {                // hayvana en yakın oyuncunun gözünden dünya
    let en = c, m = O.fight.hp ? hypot(c.x - x, c.z - z) : 1e9;
    for (const [pid, q] of arkadas()) {
      const P = yer(q), X = P.x - 1000, Z = P.z - 1000, d = hypot(X - x, Z - z);
      if (d < m) { m = d; en = { ...c, x: X, z: Z, P, pace: q.pose[4] || 0, page: 'play', kim: pid, hp: canPuan(q), yuzuyor: !!q.x?.sw }; }
    }
    return en;
  };
  // gwild.js her karede: null dönerse kuklayız, yoksa sürünün avladığı oyuncu
  function hayvan(dt, c, v) {
    H = v;
    if (kukla()) { hayvanKuklaydi = true; return null; }
    if (hayvanKuklaydi) { hayvanKuklaydi = false; for (const a of v.all) { a.fx = a.x; a.fz = a.z; a.hedefX = undefined; a.t = a.st === 'dead' ? 40 : 2; if (a.st === 'bite') a.st = 'idle'; } }
    const L = v.all.find((a) => a.k === 'Wolf' && a.st !== 'dead');
    return L ? baglam(c, L.x, L.z) : c;
  }
  const hayvanBaglam = (c, a, av) => (a.k === 'Wolf' ? av : baglam(c, a.x, a.z));
  function hayvanKukla(a, dt, c) {
    a.d = hypot(a.x - c.x, a.z - c.z);
    if (a.hedefX === undefined) return;
    if (hypot(a.hedefX - a.x, a.hedefZ - a.z) > 12) { a.x = a.hedefX; a.z = a.hedefZ; a.yaw = a.hedefW; }
    // iki paket arasında kendi hızıyla sürer
    a.hedefX += sin(a.hedefW) * a.v * dt * a.surer; a.hedefZ += cos(a.hedefW) * a.v * dt * a.surer; a.surer = max(0, a.surer - dt * 1.2);
    const e = 1 - exp(-dt * 6);
    a.x += (a.hedefX - a.x) * e; a.z += (a.hedefZ - a.z) * e; a.yaw += fark(a.hedefW, a.yaw) * e; a.step += a.v * dt;
  }
  function hayvanAl([st, liste]) {
    if (!H) return;
    H.pack.st = st ? 'hunt' : 'den';
    for (const [id, x, z, w, v, hal, poz] of liste) {
      const a = H.all[id], s = HAL[hal];
      if (!a) continue;
      Object.assign(a, { hedefX: x, hedefZ: z, hedefW: w, v, surer: 1, pose: POZ[poz] });
      if (s === 'dead' && a.st !== 'dead') { a.x = x; a.z = z; H.play(a, 'Death', 0.12); }
      if (s !== 'dead' && a.st === 'dead') { a.x = x; a.z = z; H.play(a, 'Idle', 0); }
      if (s === 'flee' && a.st !== 'flee') H.say(a, 'leafstep', 0.8, 40);
      if (s === 'bite' && a.st !== 'bite') H.say(a, 'growl', 0.9, 40);
      a.st = s;
    }
  }
  const hayvanSatir = (a) => [a.id, yuv(a.x), yuv(a.z), yuv(fark(a.yaw, 0)), yuv(a.v, 10), max(0, HAL.indexOf(a.st)), max(0, POZ.indexOf(a.pose || 'Idle'))];
  function hayvanYolla(dt) {
    if (!H || !bahce() || kukla()) return;
    hT -= dt; hTam -= dt;
    if (hT > 0) return;
    hT = 0.2;
    const A_ = arkadas();
    if (!A_.length) return;
    const tam = hTam <= 0, l = [];
    if (tam) hTam = 1.2;
    for (const a of H.all) {
      if (!tam && !A_.some(([, q]) => hypot(q.pose[0] - 1000 - a.x, q.pose[2] - 1000 - a.z) < 80)) continue;
      const s = hayvanSatir(a), e = hSon.get(a.id), j = s.join();
      if (e === j) continue;
      hSon.set(a.id, j); l.push(s);
    }
    if (l.length) net.yakin('hayvan', [H.pack.st === 'hunt' ? 1 : 0, l]);
  }
  function hayvanVur(a, n, dir) {
    if (!kukla()) return false;
    net.send('hayvur', [a.id, yuv(n, 10), yuv(dir.x), yuv(dir.z)], net.sahip.g);
    return true;
  }
  function sev(a) { if (kukla()) net.send('haysev', a.id, net.sahip.g); }
  // Kurdu başkası vurduysa sayacı ona yazılır.
  function kurtOldu() { if (!vuran) return false; net.send('kurtoldu', 1, vuran); return true; }
  function kurtIsir(c, n, dir) { if (!c.kim) return false; net.send('isir', { n, x: yuv(dir.x), z: yuv(dir.z), k: 'Kurt' }, c.kim); return true; }
  function soyle(kim, m, t) { if (kim) net.send('soz', [m, t], kim); else O.notify(m, t); }

  // Ak geyiği kim ürkütüyor, en yakınında kim var (getk.js): koşan, feneri açık olan, dibine giren
  function urkuten(c, a) {
    let en = { dx: 1, dz: 0, d: 1e9, urk: false, kim: '' };
    const bak = (x, z, hiz, isik, kim) => {
      const dx = a.x - x, dz = a.z - z, d = hypot(dx, dz), urk = (d < 30 && hiz > 3.3) || (d < 17 && !!isik) || (d < 13 && hiz > 1.9);
      if ((urk && !en.urk) || (urk === en.urk && d < en.d)) en = { dx, dz, d, urk, kim };
    };
    if (O.fight.hp) bak(c.x, c.z, c.pace, O.G.torchOn, '');
    for (const [pid, q] of arkadas()) { const p = yer(q); bak(p.x - 1000, p.z - 1000, q.pose[4] || 0, q.x?.fe, pid); }
    return en;
  }

  // ===== Köylüler, cüce, Koca Ayak, gece ışığı =====
  const parca = (ad) => O.G.parts?.find((p) => p.name === ad);
  let yT = 0, ySon = '', halk = null;
  function koylu(p, dur) {                     // ghalk.js: bu yürüyen dursun mu
    if (kukla()) { if (p.gelen) { const [q, dir, d] = p.gelen; p.gelen = null; p.dir = dir; p.dursun = d; if (abs(q - p.q) > 6) p.q = q; else p.q += (q - p.q) * 0.5; } return !!p.dursun; }
    return dur || arkadas().some(([, q]) => hypot(q.pose[0] - 1000 - p.x, q.pose[2] - 1000 - p.z) < 2.5 && abs(q.pose[1] - p.y) < 2);
  }
  function yerliler(dt) {
    if (!bahce() || !O.G.ready) return;
    halk ??= O.G.parts.find((p) => p.all?.some((q) => q.yol));
    const Y = parca('yerler'), E = parca('etkinlik');
    yT -= dt;
    if (yT > 0 || kukla() || !Y || !E) return;
    yT = 0.4;
    const b = Y.bigfoot, m = { h: halk?.all.filter((p) => p.yol).map((p) => [yuv(p.q), p.dir, p.v < 0.2 ? 1 : 0]), c: Y.cuce.i, k: b.st ? [b.st, yuv(b.x), yuv(b.z), yuv(b.a)] : 0 }, s = JSON.stringify(m);
    if (s !== ySon && arkadas().length) { ySon = s; net.yakin('yerli', m); }
  }
  function yerliAl(m) {
    const Y = parca('yerler');
    halk?.all.filter((p) => p.yol).forEach((p, i) => { p.gelen = m.h?.[i]; });
    if (!Y) return;
    if (Y.cuce.i !== m.c && Y.cuce.g) { Y.cuce.i = m.c; const q = Y.cuce.L[m.c]; Y.cuce.g.position.set(q[0], O.G.H.floorY(q[0], q[1]), q[1]); }
    const b = Y.bigfoot;
    if (m.k) { [b.st, b.x, b.z, b.a] = m.k; b.t = 3; b.life = 22; b.g.visible = true; } else if (b.st) { b.st = 0; b.t = 1e9; b.g.visible = false; }
  }
  let isikSon = 0, isikT = 0;
  function geceIsigi(dt) {
    const g = bahce() && parca('etkinlik')?.gw;
    if (!g) return;
    isikT -= dt;
    if (isikT > 0) return;
    isikT = 0.4;
    if (g.d > isikSon + 0.3 && arkadas().length) net.yakin('isik', yuv(g.d));
    isikSon = g.d;
  }

  // ===== Yerdeki eşyalar =====
  const ANLIK = new Set(['tas', 'dart', 'balon', 'domates', 'fisek', 'konfeti']);   // birkaç saniyede kaybolur, konumu akmaz
  const KALICI = new Set(['terlik', 'muz', 'lobut', 'bowling', 'basketbol', 'futboltop', 'plajtop', 'tenis', 'frizbi']), EKSILEN = new Set(['pin', 'bball', 'bowling']);
  let sayac = 0, cT = 0, sonYer = null, istek = [];
  const bul = (no) => O.chaos.bodies.find((b) => b.no === no);
  const macta = (b) => b.match || (b.soccer && O.G.foot?.match?.on);   // maç topunu maçın yöneticisi yollar
  function numarala() {
    const e = O.chaos.env ? 'g' : 'k', l = O.chaos.bodies;
    let dolu = null;
    for (const b of l) if (!b.no && !b.match) {
      dolu ??= new Set(l.map((q) => q.no));
      let i = 0;
      while (dolu.has(e + b.kind + i)) i++;
      dolu.add(b.no = e + b.kind + i);
    }
  }
  function dokundu(b) { if (sus) return; b.benim = simdi(); b.sur = ''; }
  // a cismi b'ye çarptı: b'yi de a'yı süren sürer
  function bulas(a, b) { if (a.sur) { b.sur = a.sur; b.surT = simdi(); b.benim = 0; } else if (a.benim) dokundu(b); }
  const satir = (b, d) => [b.no, yuv(b.pos.x), yuv(b.pos.y), yuv(b.pos.z), ...(d ? [0, 0, 0] : [yuv(b.vel.x, 10), yuv(b.vel.y, 10), yuv(b.vel.z, 10)]), Math.round(min(9999, simdi() - (b.benim || 0))), d ? 1 : 0, ...(d || b.kati ? b.mesh.quaternion.toArray().map((v) => yuv(v, 1000)) : []), ...(!d && b.kati ? b.ang.toArray().map((v) => yuv(v, 10)) : [])];
  function cisimAl(l, pid) {
    if (!O.chaos.env !== !bahce()) return;
    for (const [no, x, y, z, vx, vy, vz, yas, dur, ...q] of l) {
      const b = bul(no);
      if (!b || macta(b)) continue;
      if (b.benim) {                           // ikimiz de dokunduk: son dokunan sürer
        const f = simdi() - b.benim - yas - 60;
        if (f < -150 || (f < 150 && net.pid < pid)) continue;
      }
      b.benim = 0; b.sur = pid; b.surT = simdi();
      const uzak = hypot(x - b.pos.x, y - b.pos.y, z - b.pos.z);
      if (dur) {
        b.pos.set(x, y, z); b.vel.set(0, 0, 0); b.ang.set(0, 0, 0); if (q.length === 4) b.mesh.quaternion.fromArray(q);
        if (!b.sleep) { b.sleep = true; sus++; try { b.onRest?.(b); } finally { sus--; } }
        b.duzelt = null;
      } else {
        b.sleep = false; b.restT = 0; b.vel.set(vx, vy, vz); b.age = max(b.age, 0.3);
        if (b.kati && q.length === 7) { b.mesh.quaternion.slerp(new O.T.Quaternion().fromArray(q), 0.6).normalize(); b.ang.set(q[4], q[5], q[6]); }
        if (hypot(vx, vz) > 3 && !b.thrown) b.fetch = 8;
        if (uzak > 3) { b.pos.set(x, y, z); b.duzelt = null; } else b.duzelt = [x - b.pos.x, y - b.pos.y, z - b.pos.z];
      }
    }
  }
  function cisimler(dt) {
    numarala();
    if (!odada()) return;
    const t = simdi(), l = [], sayilsin = (cT -= dt) <= 0, tasinan = !kukla() && A?.dog?.carry;
    if (sayilsin) cT = 0.1;
    for (const b of O.chaos.bodies) {
      if (b.duzelt) { const e = 1 - exp(-dt * 12), d = b.duzelt; b.pos.x += d[0] * e; b.pos.y += d[1] * e; b.pos.z += d[2] * e; for (let i = 0; i < 3; i++) d[i] *= 1 - e; if (abs(d[0]) + abs(d[1]) + abs(d[2]) < 0.01) b.duzelt = null; }
      if (b.sur && t - b.surT > 1500) b.sur = '';
      if (b === tasinan) { b.benim = t; b.dondu = 0; }
      if (!sayilsin || !b.benim || ANLIK.has(b.kind) || macta(b)) continue;
      if (b.sleep) { if (!b.dondu || b === tasinan) { b.dondu = 1; l.push(satir(b, 1)); if (b !== tasinan) b.benim = 0; } } else { b.dondu = 0; l.push(satir(b, 0)); }
    }
    if (l.length && arkadas().length) net.yakin('cisim', l);
  }
  // Attığım: oyun önce eşyayı yaratır, sonra bunu çağırır. Kimliği herkeste aynı olsun.
  function atildi(tur) { const b = O?.chaos.bodies.at(-1); if (!odada() || !b || tur === 'konfeti') return ''; b.benim = simdi(); b.sur = ''; return (b.no = net.pid + '.' + ++sayac); }
  function uzakCisim(tur, no, o, v, pid) {
    const { T, chaos, arcade } = O, from = new T.Vector3(...o), vel = new T.Vector3(...v);
    const b = susarak(() => (tur === 'basketbol' ? arcade.uzakTop(from, vel) : chaos.throwItem(tur, from, vel.clone().normalize(), vel)))();
    if (!b) return null;
    if (no) b.no = no;
    b.pv = 1; b.uzak = b.sur = pid; b.surT = simdi(); b.benim = 0; b.age = max(b.age, 0.1);
    for (const h of ['onHit', 'onRest', 'onStep', 'onLost', 'onFall']) if (b[h]) b[h] = susarak(b[h]);
    return b;
  }
  function atis(d, pid) {                      // pvp.js: başkasının attığı burada gerçek eşya olur
    const q = O.team.peers.get(pid);
    if (!q || !!q.pose[8] !== bahce() || (q.x?.z || '') !== O.zone()) return true;
    if (O.zone()) return false;                // özel bölgede oyunun kendi görüntüsü yeter
    if (!ANLIK.has(d.k) && !KALICI.has(d.k)) return false;
    uzakCisim(d.k, d.no, d.o, d.v, pid);
    O.bank.play('swing2', { vol: 0.3 });
    return true;
  }
  function sut(from, vel) { if (odada()) net.send('atis', { k: 'basketbol', o: uc(from), v: uc(vel), no: atildi('basketbol') }); }
  function su(from, dir) { if (odada()) net.yakin('su', [uc(from), uc(dir)]); }
  function alindi(b) { if (odada() && b.no) net.yakin('cisimal', b.no); }
  // Haritaya giren, eşyaların son yerini haritanın sahibinden ister.
  function dokum() {
    numarala();
    return { v: O.chaos.bodies.filter((b) => EKSILEN.has(b.kind) && !b.match).map((b) => b.no),
      l: O.chaos.bodies.filter((b) => !ANLIK.has(b.kind) && !macta(b) && (b.no.includes('.') || b.pos.distanceTo(b.home) > 0.04)).map((b) => [b.toy || b.kind, ...satir(b, 1)]).slice(0, 120) };
  }
  function dokumAl(d, pid) {
    if (d.g !== (bahce() ? 1 : 0)) return;
    const var_ = new Set(d.v);
    for (const b of [...O.chaos.bodies]) if (EKSILEN.has(b.kind) && !b.match && !b.no.includes('.') && !b.benim && !var_.has(b.no)) O.chaos.kill(b);
    for (const [tur, ...s] of d.l) {
      const b = bul(s[0]);
      if (!b && s[0].includes('.')) uzakCisim({ pin: 'lobut', bball: 'basketbol' }[tur] || tur, s[0], s.slice(1, 4), [0, 0.01, 0], pid);
      else if (b?.benim) continue;
      cisimAl([s], pid);
    }
    if (d.h) hayvanAl(d.h);
    if (d.y) yerliAl(d.y);
  }
  function girisler(dt) {
    const y = odada() ? (bahce() ? 'g' : 'k') + net.pid : null;
    if (y !== sonYer) { sonYer = y; istek = y ? [1.2, 7] : []; hSon.clear(); ySon = ''; for (const t of SALTER) t.son = undefined; }
    if (!istek.length || (bahce() && !O.G.ready)) return;
    if ((istek[0] -= dt) > 0) return;
    istek.shift();
    const s = net.sahip[y[0]];
    if (s && s !== net.pid) net.send('dokumver', bahce() ? 1 : 0, s);
  }

  // ===== Açık/kapalı şeyler =====
  const ates = (id) => ({ a: 'ates-' + id, yer: 'g', oku() { const f = O.G.fires?.find((q) => q.id === id); return f?.user ? (f.on ? 1 : 0) : undefined; },
    yaz(v) { const f = O.G.fires?.find((q) => q.id === id); if (f) { f.on = !!v; f.user = true; f.g.visible = true; } } });
  const SALTER = [
    ates('kamp'), ates('somine'), ates('mangal'),
    { a: 'sucuk', yer: 'g', oku() { const s = O.G.sucuk; return s && (s.var ? (s.b ||= Math.round(net.saat() - s.yas * 1000)) : 0); }, yaz(v) { const s = O.G.sucuk; if (!s) return; if (v) s.koy(max(0, (net.saat() - v) / 1000), v); else s.al(); } },
    { a: 'havuz', yer: 'g', oku: () => { const p = O.G.est?.pool; return p && (p.on ? 1 : 0) + p.hue * 2; }, yaz(v) { const p = O.G.est?.pool; if (p) { p.on = !!(v & 1); p.hue = v >> 1; } } },
    { a: 'kapilar', yer: 'g', oku: () => O.G.est?.doors.filter((d) => d.kind === 'hand' && d.open).map((d) => d.name).sort().join('|'), yaz(v) { const l = v.split('|'); for (const d of O.G.est?.doors || []) if (d.kind === 'hand') d.open = l.includes(d.name); } },
    { a: 'radyo', yer: 'k', oku: () => (O.life.radio ? (O.life.radio.on ? 1 : 0) : undefined), yaz(v) { if (O.life.radio && !!O.life.radio.on !== !!v) O.life.radioToggle(); } },
  ];
  let sT = 0;
  function salterler(dt) {
    if ((sT -= dt) > 0) return;
    sT = 0.2;
    for (const t of SALTER) {
      if (t.yer !== (bahce() ? 'g' : 'k') || (t.yer === 'g' && !O.G.ready)) { t.son = undefined; continue; }
      const v = t.oku();
      if (v === undefined) continue;
      if (t.son === undefined) { const k = net.kv.get(t.a); if (k !== undefined && k !== v) t.yaz(k); t.son = k ?? v; if (k === undefined && t.a.startsWith('ates')) net.koy(t.a, v); } else if (v !== t.son) { t.son = v; net.koy(t.a, v); }
    }
    for (const t of SALTER) if (t.son === undefined && t.a.startsWith('ates') && net.kv.has(t.a) && bahce() && O.G.ready) { t.yaz(net.kv.get(t.a)); t.son = net.kv.get(t.a); }
  }

  // ===== Koku ve lekeler =====
  let kT = 0, koku = null;
  function kokular(dt) {
    if ((kT += dt) < 1) return;
    const S = O.smell, m = {};
    if (!koku) koku = { ...S };
    for (const k in S) { koku[k] = max(0, (koku[k] || 0) - kT * 0.45); const f = S[k] - koku[k]; if (abs(f) > 1) m[k] = yuv(f, 10); koku[k] = S[k]; }
    kT = 0;
    if (Object.keys(m).length) net.send('koku', m);
  }
  const lekeler = {};                          // mess.js: ad → {al(), ver()}
  let lekeT = {}, lekeAliyor = false;
  // mess.js her değişiklikte sorar: true dönerse kendi tarayıcı kaydına yazmaz (oda kirini eve taşımasın)
  function leke(ad, benden, araci) {
    if (araci) { lekeler[ad] = araci; return false; }
    if (!odada()) return false;
    const y = ad === 'gz-mess' ? 'k' : 'g';
    if (!lekeAliyor && (benden || net.yurutur(y))) lekeT[ad] = lekeT[ad] || 1.2;
    return true;
  }
  function lekeYolla(dt) { for (const ad in lekeT) if (lekeT[ad] && (lekeT[ad] -= dt) <= 0) { lekeT[ad] = 0; net.koy('leke-' + ad, lekeler[ad].al()); } }
  function lekeAl(ad) { const v = net.kv.get('leke-' + ad); if (!v || !lekeler[ad]) return; lekeT[ad] = 0; lekeAliyor = true; try { lekeler[ad].ver(v); } finally { lekeAliyor = false; } }

  // ===== Ortak araçlar: tel hat, vagon, kristal, sarı odalar =====
  const binen = (alan_) => { if (!odada()) return null; const q = [...O.team.peers.values()].find((v) => v.x?.[alan_] && v.vis); return q ? yer(q) : null; };
  function cinla(i) { if (!sus && odada()) net.yakin('kristal', i); }
  function tohum(ad) {
    if (!odada()) return Math.random;
    let h = 2166136261;
    for (const c of net.code + ad) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  const onunde = (x, y, z) => arkadas().some(([, q]) => hypot(x - q.pose[0], z - q.pose[2]) < 0.42 && y > q.pose[1] && y < q.pose[1] + 1.85);

  // ===== Bağlama =====
  let futbolBekler = false;
  function kare(dt) {
    if (!O) return;
    net.mesgul(!!((O.pvp.on || O.raid.on || O.sak.on) && net.host) || !!O.G.foot?.match?.icinde);
    girisler(dt); cisimler(dt);
    if (!odada()) { koku = null; return; }
    aliceYolla(dt); hayvanYolla(dt); yerliler(dt); geceIsigi(dt); salterler(dt); kokular(dt); lekeYolla(dt);
  }
  function kur(v) {
    O = v; net = v.net;
    const gelen = (t, f) => net.on(t, (d, pid) => { sus++; try { f(d, pid); } finally { sus--; } });
    const canavar = () => A?.dog?.monster && A.boss.b;
    gelen('alice', (d) => { AH = d; });
    net.on('kv:alice', (d) => { if (d && !bahce()) AH = d; });
    net.on('aliceis', ({ is, g, y }) => {
      if (!A?.dog || kukla() || !ALICE_ISLERI.includes(is)) return;
      sessiz = is !== 'hit'; sus++;
      const v = y && { x: y[0], z: y[1] };
      try { A[is](...(is === 'hit' ? [g, v] : is === 'parried' ? [v, g] : [])); } finally { sessiz = false; sus--; }
    });
    gelen('boss', (d) => {
      if (!canavar() || !kukla()) return;
      const b = canavar(), g = A.dog;
      if (d.kaya !== undefined) return A.boss.throwRock(d.kaya, g, d);
      if (d.a === 'dead') { if (!b.dead) { b.hp = 0; b.dead = 0.001; b.act = 'dead'; g.play('Death', 0.12, true); O.bank.play('roar', { vol: 1, rate: 0.62 }); } return; }
      if (d.ph > b.ph) O.notify(d.ph === 2 ? 'Alice hızlandı.' : 'Alice gözünü kararttı.', 1800);
      b.ph = d.ph; A.boss.begin(g, d.a, d);
    });
    net.on('bossvur', ([n, x, z, kafa]) => { if (canavar() && !kukla()) A.boss.damage(n, { x, z }, A.dog, !!kafa); });
    net.on('isir', (d) => { O.hurtPlayer(d.n, { x: d.x, z: d.z }, d.k); if (!O.fight.hp && d.k === 'Alice') setTimeout(() => O.life.sated(), 900); });
    net.on('soz', ([m, t]) => O.notify(m, t));
    gelen('hayvan', (d) => { if (kukla()) hayvanAl(d); });
    net.on('hayvur', ([id, n, x, z], pid) => { const a = H?.all[id]; if (!a || a.st === 'dead' || kukla()) return; vuran = pid; try { H.damage(a, n, { x, z }); } finally { vuran = ''; } });
    net.on('haysev', (id) => { const a = H?.all[id]; if (a && a.st !== 'dead') { a.st = 'pet'; a.t = 3; a.pose = 'Idle'; } });
    net.on('kurtoldu', () => { O.scores.stat('wolf'); O.chaos.event('wolf', 80, O.P); });
    net.on('shot', (m, pid) => { const q = O.team.peers.get(pid); if (q && !q.x?.z && q.pose[8] && bahce()) O.G.noise = { x: m.o[0] - 1000, z: m.o[2] - 1000, r: 75, t: simdi() }; });
    gelen('yerli', (d) => { if (kukla() && O.G.ready) yerliAl(d); });
    gelen('isik', (d) => { const g = parca('etkinlik')?.gw; if (g && !g.done && d > g.d) g.d = isikSon = d; });
    gelen('cisim', cisimAl);
    gelen('cisimal', (no) => { const b = bul(no); if (b) O.chaos.kill(b); });
    gelen('su', ([a, b]) => { O.chaos.squirt(new O.T.Vector3(...a), new O.T.Vector3(...b)); O.bank.play('squirt', { vol: 0.3 }); });
    net.on('dokumver', (g, pid) => {
      if (g !== (bahce() ? 1 : 0)) return;
      net.send('dokum', { g, ...dokum(), h: g && H ? [H.pack.st === 'hunt' ? 1 : 0, H.all.map(hayvanSatir)] : 0, y: g && ySon ? JSON.parse(ySon) : 0 }, pid);
    });
    gelen('dokum', dokumAl);
    net.on('kv', (a) => {
      const t = SALTER.find((q) => q.a === a);
      if (t && t.yer === (bahce() ? 'g' : 'k') && (t.yer === 'k' || O.G.ready)) { t.son = net.kv.get(a); sus++; try { t.yaz(t.son); } finally { sus--; } }
      if (a.startsWith('leke-')) lekeAl(a.slice(5));
    });
    gelen('koku', (m) => { koku ??= { ...O.smell }; for (const k in m) if (k in O.smell) { O.smell[k] = max(0, min(100, O.smell[k] + m[k])); koku[k] = O.smell[k]; } });
    gelen('kristal', (i) => { if (O.zone() === 'magara') O.G.kristalCal?.(i); });
    net.on('futbolcu', (d, pid) => { if (!O.pvp.on && !O.raid.on && !O.sak.on) O.notify(adi(pid) + ' futbol maçı için rakip arıyor. Gönen’deki sahada katılabilirsin.', 4200); });
    net.on('_katildi', () => { hSon.clear(); aTam = 0; ySon = ''; });
    net.on('_bitti', () => { AH = null; ilk = true; koku = null; lekeT = {}; futbolBekler = false; for (const b of [...O.chaos.bodies]) b.sur = ''; for (const ad in lekeler) { lekeAliyor = true; try { lekeler[ad].ver(null); } finally { lekeAliyor = false; } } });
    let once = '';
    setInterval(() => { const o = odada() ? net.pid : ''; if (o === once) return; once = o; if (o) for (const ad in lekeler) if (net.kv.has('leke-' + ad)) lekeAl(ad); else leke(ad, false); }, 500);
  }
  // Futbolda rakip bekleyen, odadakilere haber verir (gmatch.js her maç yanıtında çağırır).
  function futbol(bekliyor) { if (bekliyor && !futbolBekler && odada()) net.send('futbolcu', 1); futbolBekler = bekliyor; }

  // Bir maçın ya da seferin içinde miyim
  const oyunda = () => !!O && !!(O.pvp.on || O.raid.on || O.sak.on || O.bm.on || O.G.foot?.match?.icinde);

  window.GONENCIYIZ_ORTAK = {
    oyunda, urkuten,
    kur, kare, get sessiz() { return sessiz; }, get sus() { return sus > 0; },
    alice, ilet, yakinOyuncu, hedef, oyuncular, isir, kukla: () => !!O && kukla(), bossYap, bossVur,
    hayvan, hayvanBaglam, hayvanKukla, hayvanVur, sev, kurtOldu, kurtIsir, soyle, koylu, yurut: () => !O || yurut(),
    dokundu, bulas, atildi, atis, sut, su, alindi, onunde, leke, futbol,
    telde: () => binen('zp'), vagonda: () => binen('ct'), cinla, tohum,
  };
})();
