// Odada birbirine vurmak ve Alice'in herkeste tek olması. guncelle.mjs bu dosyayı kopyalar, yamalar.mjs oyunu buna bağlar.
//   Vuran: isabeti kendi ekranında bulur, 'ates' / 'at' / 'vur' olayıyla yollar.
//   Vurulan: hasarı oyunun kendi kurallarıyla (yuvarlanma, savunma, yetenekler) yer, sonucu 'yara' ile bildirir.
//   Alice: sunucunun seçtiği tek oyuncu yürütür, ötekiler onun yolladığı hali gösterir.
(() => {
  const yuv = (v, b = 100) => Math.round(v * b) / b;
  const uc = (v) => [yuv(v.x), yuv(v.y), yuv(v.z)];
  const SILAH = { sopa: 24, tava: 26, kilic: 26, semsiye: 18, uskumru: 15, yastik: 3 };
  const ATILAN = { tas: 14, lobut: 14, dart: 6, terlik: 8, domates: 4, balon: 3, muz: 2, bowling: 24 };
  const KURSUN = 0.55, KAFA = 2;               // oyunun mermi hasarı kurt ve Alice'e göre; oyuncunun canı 100

  let O = null;                                // game.js'in sonuna eklenen satır doldurur
  let ag = null;                               // baglanti.js: {gonder(liste), pid()}
  let durum = null;                            // son oda durumu

  // ----- Yollama: ilk olay hemen, art arda gelenler 50 ms'de bir toplu -----
  let kuyruk = [], sonGiden = 0, zamanlayici = 0, bekleyenHasar = 0;
  function yolla(o) {
    if (!ag?.pid()) return;
    kuyruk.push(o);
    if (!zamanlayici) zamanlayici = setTimeout(bosalt, Math.max(0, sonGiden + 50 - performance.now()));
  }
  function bosalt() {
    zamanlayici = 0; sonGiden = performance.now();
    const l = kuyruk.splice(0, 40), hasar = l.reduce((a, o) => a + (o.k === 'yara' ? o.n : 0), 0);
    if (kuyruk.length) zamanlayici = setTimeout(bosalt, 50);
    ag.gonder(l).catch(() => {}).then(() => { bekleyenHasar = Math.max(0, bekleyenHasar - hasar); });
  }

  // ----- Oda arkadaşları -----
  const adi = (pid) => durum?.players.find((p) => p.pid === pid)?.name || 'Biri';
  const arkadas = () => (ag?.pid() && O ? [...O.arkadaslar()].filter(([, q]) => q.combat?.hp > 0 && !!q.pose[8] === O.garden()) : []);
  function kemikler(q) {
    const g = q.actor.object;
    if (q.kemik?.g !== g) {
      const k = { g };
      g.traverse((n) => { if (n.isBone && !k[n.name]) k[n.name] = n; });
      q.kemik = k;
    }
    return q.kemik;
  }
  // Gövdenin küreleri: [x, y, z, yarıçap, kafa mı]. Kemiklerden okunur, böylece çömelen ya da yüzen de doğru yerden vurulur.
  function kureler(q) {
    const k = kemikler(q), { T } = O, s = q.actor.object.scale.x, c = [];
    const yer = (ad) => k[ad]?.getWorldPosition(new T.Vector3());
    const hat = (a, b, r, n) => { if (a && b) for (let i = 0; i <= n; i++) c.push([a.x + (b.x - a.x) * i / n, a.y + (b.y - a.y) * i / n, a.z + (b.z - a.z) * i / n, r * s, 0]); };
    const bas = yer('Head'), boyun = yer('neck_01'), kalca = yer('pelvis');
    if (!bas || !kalca) {
      const p = q.actor.object.position;
      return [[p.x, p.y + 1.66 * s, p.z, 0.17 * s, 1], ...[0.3, 0.65, 1, 1.3].map((y) => [p.x, p.y + y * s, p.z, 0.26 * s, 0])];
    }
    const yukari = bas.clone().sub(boyun || kalca).normalize().multiplyScalar(0.09 * s).add(bas);
    c.push([yukari.x, yukari.y, yukari.z, 0.145 * s, 1]);
    hat(kalca, boyun || bas, 0.21, 3);
    for (const y of ['l', 'r']) {
      hat(kalca, yer('calf_' + y), 0.12, 3); hat(yer('calf_' + y), yer('foot_' + y), 0.09, 2);
      hat(yer('upperarm_' + y), yer('lowerarm_' + y), 0.08, 2);
    }
    return c;
  }

  // ----- Ateşli silah: grange.js her mermi için sorar -----
  let isin = null, isabet = null;
  function cast(o, d, enCok) {
    let en = null;
    const onde = O ? Math.hypot(o.x - O.P.x, o.z - O.P.z) - 0.3 : 0;   // kamerayla aramızda duran vurulmaz
    for (const [pid, q] of arkadas()) {
      const g = q.actor.object;
      if (!g.visible || Math.hypot(g.position.x - o.x, g.position.z - o.z) > enCok + 2) continue;
      for (const [x, y, z, r, kafa] of kureler(q)) {
        const X = x - o.x, Y = y - o.y, Z = z - o.z, t = X * d.x + Y * d.y + Z * d.z, e = X * X + Y * Y + Z * Z - t * t;
        if (e > r * r) continue;
        const D = t - Math.sqrt(r * r - e);
        if (D > onde && D < enCok && (!en || D < en.D)) en = { D, pid, q, kafa };
      }
    }
    if (!isin) isin = { o: o.clone(), d: d.clone(), D: en ? en.D : enCok };
    if (!en) return null;
    // Aynı oyuncuya giden saçmalar tek vuruşta toplansın: hit hep aynı işlev olmalı.
    en.q.vur ??= (n) => { (isabet ??= new Map()).set(en.pid, [n, en.q.kafa]); en.q.kafa = 0; };
    if (en.kafa) en.q.kafa = 1;
    return { D: en.D, hit: en.q.vur };
  }
  function ates(tur, namlu) {
    if (isin && ag?.pid()) {
      const sacma = O.GUNS[tur].pel > 1;
      const h = [...(isabet || [])].map(([pid, [n, kafa]]) => [pid, yuv(n * KURSUN * (kafa && !sacma ? KAFA : 1), 10), kafa && !sacma ? 1 : 0]);
      yolla({ k: 'ates', s: tur, a: uc(namlu), b: uc(isin.o.addScaledVector(isin.d, Math.min(isin.D, 160))), h, y: [yuv(isin.d.x), yuv(isin.d.z)] });
      if (h.some((v) => v[2])) O.crossHit(true);
    }
    isin = isabet = null;
  }

  // ----- Sopa, tava, kılıç… -----
  function yakin(tur, menzil, guc, tamTur) {
    const { P } = O, yaw = O.yaw(), h = [];
    for (const [pid, q] of arkadas()) {
      const p = q.actor.object.position, dx = p.x - P.x, dz = p.z - P.z, d = Math.hypot(dx, dz);
      if (d > menzil + 0.35 || Math.abs(p.y - P.y) > 1.5 || (!tamTur && d > 0.3 && -dx * Math.sin(yaw) - dz * Math.cos(yaw) < d * 0.4)) continue;
      h.push([pid, yuv(SILAH[tur] * Math.min(3, guc), 10)]);
    }
    if (h.length) yolla({ k: 'vur', s: tur, h });
    return h.length > 0;
  }

  // ----- Atılan eşya: benimki hasar verir, arkadaşınki aynı yoldan uçar -----
  const hedefler = new Map();                  // pid → chaos hedefleri: gövde, baş
  function firlat(tur, from, dir, vel) {
    const b = O.chaos.throwItem(tur, from, dir, vel);
    if (b) b.benim = true;
    yolla({ k: 'at', s: tur, a: uc(from), b: uc(vel || dir) });
    return b;
  }
  function su(from, dir) { yolla({ k: 'at', s: 'su', a: uc(from), b: uc(dir) }); }
  function sut(from, vel) { yolla({ k: 'at', s: 'basketbol', a: uc(from), b: uc(vel) }); }
  const carpti = (pid) => (b, hiz, p, dir) => {
    if (!b) return;
    const n = ATILAN[b.kind === 'pin' ? 'lobut' : b.kind] ?? (/^(ball|bball|beach|basket)$/.test(b.kind) && hiz > 8 ? Math.min(12, hiz * 0.6) : 0);
    b.onHit?.(b, 'body', hiz, null);
    if (b.benim && n && !b.vurdu) {
      b.vurdu = true;
      yolla({ k: 'vur', s: b.kind, h: [[pid, yuv(n, 10)]], y: [yuv(dir.x), yuv(dir.z)] });
      O.crossHit();
    }
  };
  function hedefleriTazele() {
    const canli = new Set();
    for (const [pid, q] of arkadas()) {
      canli.add(pid);
      let ikisi = hedefler.get(pid);
      if (!ikisi) {
        // Kurşunu gövde küreleri karşılar (ışın b vermez); atanın kendi eşyası ona çarpmaz.
        ikisi = [[1, 0.4], [1.6, 0.26]].map(([boy, r]) => { const h = { boy, r, on: carpti(pid), live: (b) => !!b && h.var && b.uzak !== pid }; return h; });
        hedefler.set(pid, ikisi); O.chaos.targets.push(...ikisi);
      }
      const p = q.actor.object.position;
      for (const h of ikisi) Object.assign(h, { env: O.garden() ? 'g' : 'k', x: p.x, y: p.y + h.boy, z: p.z, var: q.actor.object.visible });
    }
    for (const [pid, ikisi] of hedefler) if (!canli.has(pid)) {
      hedefler.delete(pid);
      for (const h of ikisi) {
        const i = O.chaos.targets.indexOf(h);
        if (i >= 0) O.chaos.targets.splice(i, 1);
      }
    }
  }
  const onunde = (x, y, z) => arkadas().some(([, q]) => Math.hypot(x - q.pose[0], z - q.pose[2]) < 0.42 && y > q.pose[1] && y < q.pose[1] + 1.85);

  // ----- Gelen olaylar -----
  let vuran = null, izler = [], izM = null;
  const uzak = (p) => Math.hypot(p[0] - O.cam.position.x, p[2] - O.cam.position.z);
  const GELEN = {
    ates({ s, a, b }) {
      const S = O.GUNS[s], { T, chaos } = O;
      if (!S) return;
      const bas = new T.Vector3(...a), son = new T.Vector3(...b), L = bas.distanceTo(son), d = son.clone().sub(bas).normalize(), rnd = Math.random;
      O.bank.play(S.snd, { vol: Math.min(0.9, 0.95 / (1 + uzak(a) * 0.045)), jitter: 0.03 });
      chaos.sparks.emit(...a, 0, 0, 0, { color: '#fff1c0', s: 0.34, life: 0.06, g: 0, d: 0 });
      for (let i = 0; i < 12; i++) chaos.sparks.emit(...a, d.x * (4 + rnd() * 8) + (rnd() - 0.5) * 2, d.y * 6 + (rnd() - 0.5) * 2, d.z * (4 + rnd() * 8) + (rnd() - 0.5) * 2, { color: '#ffd27a', s: 0.05, life: 0.1, g: 0, d: 7 });
      for (let i = 0; i < 8; i++) chaos.bits.emit(...b, (rnd() - 0.5) * 2 - d.x, rnd() * 2.2, (rnd() - 0.5) * 2 - d.z, { color: '#c9beab', s: 0.03, life: 0.6, g: 9, d: 0.5 });
      if (L < 1) return;
      izM ??= new T.MeshBasicMaterial({ color: new T.Color(4, 3, 1.4), toneMapped: false, transparent: true, opacity: 0.8 });
      const m = new T.Mesh(new T.CylinderGeometry(0.004, 0.013, Math.min(L, 8), 5), izM);
      m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d);
      O.scene.add(m); izler.push({ m, bas, son, L, t: 0 });
    },
    at({ s, a, b, kim }) {
      const { T, chaos } = O, from = new T.Vector3(...a), v = new T.Vector3(...b);
      if (s === 'su') { chaos.squirt(from, v); return O.bank.play('squirt', { vol: 0.4 / (1 + uzak(a) * 0.1) }); }
      let c;
      if (s === 'basketbol') {
        const m = new T.Group();
        O.heldModel('basketbol', m, ''); m.position.copy(from);
        c = chaos.body(m, { r: 0.12, mass: 0.6, bounce: 0.74, friction: 0.55, kind: 'bball', sleep: false });
        c.vel.copy(v); c.ang.set(v.z * 1.1, 0, -v.x * 1.1);
        setTimeout(() => { if (!c.dead) chaos.kill(c); }, 9000);
      } else if (ATILAN[s] || s === 'fisek' || s === 'konfeti') c = chaos.throwItem(s, from, v.clone().normalize(), v);
      if (c) { c.uzak = kim; c.age = Math.max(c.age, 0.12); }
    },
    hasar({ kim, n, y, t, s, kafa }) {
      if (!O.fight.hp) return;
      const dir = { x: y[0], z: y[1] };
      const c = t === 'vur' && O.chaos.bodies.find((b) => b.uzak === kim && b.kind === s && !b.dead && Math.hypot(b.pos.x - O.P.x, b.pos.z - O.P.z) < 3);
      if (c) { c.vel.multiplyScalar(-0.25); c.onHit?.(c, 'body', 8, null); }
      vuran = kim;
      O.hurtPlayer(n, dir, s === 'alice' ? 'Alice' : t === 'ates' ? 'kurşun' : adi(kim));
      vuran = null;
      if (O.fight.hp) return;
      if (s === 'alice') setTimeout(() => O.life.sated(), 900);
      else O.notify(adi(kim) + (kafa ? ' seni kafadan vurdu.' : ' seni devirdi.'), 2600);
    },
    sonuc({ pid, n, hp }) {
      const q = O.arkadaslar().get(pid), p = q?.actor.object.position;
      if (p) O.chaos.floatText('-' + n, p.x, p.y + 2.1, p.z, n >= 30);
      if (!hp) { O.scores.stat('kill'); O.notify(adi(pid) + ' devrildi.', 1800); }
    },
    alice({ is, g, y }) {
      if (!A || takipci()) return;
      sessiz = is !== 'hit';
      try { if (['pet', 'sit', 'feed', 'scare', 'tie', 'untie', 'sated', 'hit', 'parried'].includes(is)) A[is](...(is === 'hit' ? [g, y && { x: y[0], z: y[1] }] : is === 'parried' ? [{ x: y[0], z: y[1] }, g] : [])); }
      finally { sessiz = false; }
    },
  };

  function kare(dt) {
    isin = isabet = null;
    if (!O) return;
    if (hedefler.size || ag?.pid()) hedefleriTazele();
    izler = izler.filter((z) => {
      z.t += dt * 260;
      if (z.t > z.L + 7) { z.m.removeFromParent(); z.m.geometry.dispose(); return false; }
      z.m.position.lerpVectors(z.bas, z.son, Math.max(0, Math.min(1, (z.t - 3.5) / z.L)));
      return true;
    });
  }

  // ----- Alice -----
  let A = null, sessiz = false, uyguluyor = false, takipti = false, sal = 0, sonAtk = 0, izlenen = null, enYakin = '';
  const sahip = () => (ag?.pid() && durum?.alice ? durum.alice.sahip : '');
  const takipci = () => !!sahip() && sahip() !== ag.pid();
  const SOZ = { pet: 'Alice kuyruk sallıyor.', sit: 'Alice oturdu.', feed: 'Mama kabı doldu.', tie: 'Alice kabının yanına gidiyor.' };
  // life.js işlevlerinin başında: takipçiysek işi yürütene yolla.
  function ilet(is, a, b) {
    if (uyguluyor || !takipci()) return false;
    const yon = is === 'hit' ? b : is === 'parried' ? a : null, g = is === 'hit' ? a : b;
    yolla({ k: 'alice', is, g: g ?? 1, y: yon ? [yuv(yon.x), yuv(yon.z)] : undefined });
    if (SOZ[is]) O.notify(SOZ[is], 1100);
    if (is === 'pet') A?.hearts();
    return true;
  }
  const uygulaAlani = (d, k) => Object.assign(d, { state: k.st, hunger: k.ac, anger: k.of, bond: k.bag, patience: k.sb, satedT: k.tk, mhp: k.can });
  function haliAl(k) {                          // canavar, ip, mama
    const d = A.dog;
    uyguluyor = true;
    try {
      const tok = k.tk > 200;
      uygulaAlani(d, k);
      if (k.m && !d.monster) { A.transform(); d.mhp = k.can; }
      else if (!k.m && d.monster) { A.calm(!tok && k.can <= 0, tok); uygulaAlani(d, k); }
      if (!!k.ip !== !!d.tied) { sessiz = true; if (k.ip) A.bagla(); else A.untie(); sessiz = false; }
      if (A.mama) A.mama.visible = !!k.mama;
    } finally { uyguluyor = sessiz = false; }
  }
  // Her karede life.js sorar; true dönerse Alice burada yürütülmez, gelen hal gösterilir.
  function alice(dt, a) {
    A = a;
    const k = durum?.alice?.d, d = a.dog;
    if (!d.play0) { d.play0 = d.play; d.clips0 = d.clips; d.mixer0 = d.mixer; }
    if (!takipci()) {
      if (sahip()) {
        if (k && takipti !== sahip()) { haliAl(k); d.base.position.set(k.x, k.y, k.z); d.yaw = k.w; }
        takipti = sahip();
      } else takipti = false;
      if (d.atkT > sonAtk + 0.5) sal++;
      sonAtk = d.atkT || 0;
      return false;
    }
    if (!k) { takipti = null; return true; }
    const ilk = takipti !== null; takipti = null;
    if (d.carry) { d.carry.sleep = false; d.carry = null; }
    haliAl(k);
    const p = d.base.position, e = 1 - Math.exp(-dt * 9);
    if (ilk || Math.hypot(k.x - p.x, k.z - p.z) > 6) p.set(k.x, k.y, k.z);
    p.x += (k.x - p.x) * e; p.y += (k.y - p.y) * e; p.z += (k.z - p.z) * e;
    d.yaw += Math.atan2(Math.sin(k.w - d.yaw), Math.cos(k.w - d.yaw)) * e;
    d.base.rotation.y = d.yaw; d.speed = d.vis = k.v;
    if (izlenen !== null && k.sal !== izlenen && d.monster) { d.play('Attack', 0.1, true); O.bank.play('growl', { vol: 0.9, rate: 0.72 }); }
    else if (k.c && !(d.monster && k.c === 'Attack')) d.play(k.c, 0.2);
    izlenen = k.sal;
    const klip = a.klip();
    if (klip) klip.timeScale = k.hz || 1;
    if (d.monster && Math.random() < dt * 0.55) O.bank.play('growl', { vol: 0.6, rate: 0.66 });
    a.kapi(p); a.updateLeash();
    (d.monster ? d.mixer : d.mixer0).update(dt);
    return true;
  }
  function alicePaketi() {
    if (!A || !O?.garden() || !sahip() || takipci() || takipti !== sahip()) return undefined;
    const d = A.dog, p = d.base.position, klip = A.klip(), c = klip && Object.keys(d.clips).find((n) => d.clips[n] === klip);
    return { x: yuv(p.x), y: yuv(p.y), z: yuv(p.z), w: yuv(d.yaw % 6.2832), v: yuv(d.vis || 0, 10), c, hz: yuv(klip?.timeScale ?? 1, 10), sal: sal % 1000, st: d.state, m: d.monster ? 1 : 0,
      can: Math.round(d.mhp ?? 140), ac: yuv(d.hunger), of: yuv(d.anger), bag: yuv(d.bond), sb: yuv(d.patience || 0), tk: Math.max(0, Math.round((d.satedT || 0) / 5) * 5), ip: d.tied ? 1 : 0, mama: A.mama?.visible ? 1 : 0 };
  }
  // Uysalken en yakınındaki oyuncuyla ilgilenir; canavarın hedefini oyun zaten others() ile seçiyor.
  function yakinOyuncu(P, p, canavar) {
    if (canavar || !O) return P;
    let en = P, m = Math.hypot(P.x - p.x, P.z - p.z) - (enYakin ? 0 : 1.5), kim = '';
    if (!O.fight.hp) m = 1e9;
    for (const [pid, q] of arkadas()) {
      const g = { x: q.pose[0], y: q.pose[1], z: q.pose[2] }, u = Math.hypot(g.x - p.x, g.z - p.z) - (enYakin === pid ? 1.5 : 0);
      if (u < m) { m = u; en = g; kim = pid; }
    }
    enYakin = kim;
    return en;
  }
  function isir(pid) {
    const q = O.arkadaslar().get(pid), p = A.dog.base.position;
    if (!q) return;
    const dx = q.pose[0] - p.x, dz = q.pose[2] - p.z;
    if (Math.hypot(dx, dz) < 2.4 && Math.abs(q.pose[1] - p.y) < 1.6) yolla({ k: 'vur', s: 'alice', h: [[pid, 18]], y: [yuv(dx), yuv(dz)] });
  }

  // ----- Oda durumu -----
  let arayan = new Set();
  function odaDurumu(d, ben) {
    durum = d;
    // Bildirdiğim ama sunucunun bu yanıtta henüz görmediği hasar geri gelmesin.
    if (ben && bekleyenHasar) ben.hp = Math.max(0, Math.ceil(ben.hp - bekleyenHasar));
    const simdi = new Set(d.futbol?.b);
    if (!simdi.has(ag?.pid())) for (const pid of simdi) if (!arayan.has(pid)) O?.notify(adi(pid) + ' futbol maçı için rakip arıyor. Gönen’deki sahada katılabilirsin.', 4200);
    arayan = simdi;
  }

  window.GONENCIYIZ_PVP = {
    set oyun(v) { O = v; }, get oyun() { return O; },
    set ag(v) { ag = v; },
    cast, ates, yakin, onunde, firlat, su, sut, kare, alice, alicePaketi, ilet, isir, yakinOyuncu, odaDurumu,
    get sessiz() { return sessiz; },
    gelen(l) { if (O) for (const o of l) GELEN[o.k]?.(o); },
    ayril() { durum = null; arayan = new Set(); kuyruk = []; bekleyenHasar = 0; },
    oyuncular: () => arkadas().map(([pid, q]) => ({ x: q.pose[0], z: q.pose[2], id: pid })),
    yara(n) { if (ag?.pid()) { n = yuv(n, 10); bekleyenHasar += n; yolla({ k: 'yara', n, kim: vuran || undefined }); } },
  };
})();
