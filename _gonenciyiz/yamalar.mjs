// Oyunun odayla ilgili eksiklerini kapatan yamalar. guncelle.mjs uygular; aranan parça oyunda tam bir kez geçmezse durur.
//   [eski, yeni]           metni değiştirir
//   [bas, son, yeni]       bas'tan son'a kadarki bölümü değiştirir (son kalır)
const O_ = 'GONENCIYIZ_ORTAK.';
export const YAMALAR = {
  'game.js': [
    // Görünüm ve hareket (canli.js)
    ['avatarV2=av;playerMotion=av.animate', 'avatarV2=av;playerMotion=GONENCIYIZ_CANLI.sar(av.animate)'],
    ['makeAvatar(object,mapLook(look),{holdModel:(kind,g)=>itemModel({group,tube,bulb,box,mesh},kind,g)})', "makeAvatar(object,mapLook(look),{holdModel:(kind,g)=>heldModel(kind,g,look?.v2?.skins?.[kind]||'')})"],
    ['outfit:()=>({...account.profile().appearance,v2:GS.look2})', 'outfit:()=>({...account.profile().appearance,v2:{...GS.look2,skins:GS.skins||{}}})'],
    ['saveGS();avatarV2?.rehold?.()}', 'saveGS();avatarV2?.rehold?.();if(team.active())team.dress({...account.profile().appearance})}'],
    ['return {t:Math.round(performance.now()),p:wirePose(),x}', 'return {t:Math.round(performance.now()),p:wirePose(),x:{...x,...GONENCIYIZ_CANLI.paket()}}'],
    ['filter(v=>!v[8]).sort', 'filter(v=>!!v[8]===!!garden).sort'],
    // Ortak dünya (ortak.js)
    ['team.render(sim,cam', O_ + 'kare(sim);team.render(sim,cam'],
    ['notify,getAC,getP:', 'notify:(m,t)=>' + O_ + 'sessiz||notify(m,t),getAC,getP:'],
    ['others:()=>team.positions().filter(v=>v[8]).map((v,i)=>({x:v[0],z:v[2],id:i})),onPeerBite:(id,dir)=>team.bitten?.(id,dir)', 'others:()=>' + O_ + 'oyuncular(),onPeerBite:id=>' + O_ + 'isir(id)'],
    ['G.solidAt(x,y,z)||life.dog&&', 'G.solidAt(x,y,z)||' + O_ + 'onunde(x,y,z)||life.dog&&'],
    ['chaos.squirt(from,dir);', 'chaos.squirt(from,dir);' + O_ + 'su(from,dir);'],
    ['arcade.freeShot(S.from,v,P);', 'arcade.freeShot(S.from,v,P);' + O_ + 'sut(S.from,v);'],
    ['if(!networked)for(const k in smell)', 'for(const k in smell)'],
  ],
  'party.js': [
    ['dress(a){if(lobby)outfit=a}', 'dress(a){if(lobby)outfit={...a,v2:{...(a.v2||hooks.outfit().v2),skins:hooks.outfit().v2.skins}}}'],
    ['a.position.y>.02,lerp(6)', 'GONENCIYIZ_CANLI.havada(q,a.position.y),lerp(6)'],
    ['lie:B[11]===7,gear:B[13]?0:C.gear})', 'lie:B[11]===7,gear:B[13]?0:C.gear,...GONENCIYIZ_CANLI.uygula(q,dt)});GONENCIYIZ_CANLI.arac(q,dt)'],
    // Sunucu üzerinden gidiyor: biraz seyrek yolla, biraz geriden oynat
    ['sendT=Math.max(-.05,sendT)+.05', 'sendT=Math.max(-.05,sendT)+.08'],
    ['net.mode?120:', 'net.mode?190:'],
    ["net.mode==='guest'?'PvP':'PvP maçı kur'", "'PvP maçı'"],
  ],
  // Maçı kuran yönetici olur; o çıkarsa maç kalanlardan biriyle sürer (ag.js → yoneticiOl, _yonetici).
  'pvp.js': [
    ["if(!net.mode){S.free=true;await team.bots()}start(c)", "if(!net.mode){S.free=true;await team.bots()}else await net.yoneticiOl();start(c)"],
    ['const host=!net.mode||net.host,m=M&&inM()', 'const host=!net.mode||net.host||!(S.invite||M),m=M&&inM()'],
    ["Maçı odayı kuran başlatır.${S.invite||M?' Şu an bir maç sürüyor.':''}", 'Şu an bir maç sürüyor.'],
    ["notify('Maçı odayı kuran başlatır.')", "notify('Maç başlatılamadı, tekrar dene.')"],
    ['if(bT>0)return;bT=.05', 'if(bT>0)return;bT=.1'],
    [' function mkBot(pid,n,t,sk){', ' function mkBot(pid,n,t,sk,ap){'],
    ["coat:t?2:0,appearance:{v2},pose:pose(b)", "coat:t?2:0,appearance:ap||{v2},pose:pose(b)"],
    ["net.on('mstart',d=>{if(!net.host)enter(d)})", "net.on('mstart',d=>{if(net.host)return;if("+O_+"oyunda()){if(d.pl[me()])net.send('mleave',1);return invite(d.mode!=='son')}S.ayrildi=0;enter(d)})"],
    // Çıkan oyuncu bir sonraki durumla geri çekilmesin; isterse yeniden katılabilsin
    ["if(!M||M.id!==d.id){if(!d.pl[me()]||d.st==='bitti'){if(!d.pl[me()])invite(", "if(!M||M.id!==d.id){const yok=!d.pl[me()]||d.pl[me()].gone||S.ayrildi===d.id;if(yok||d.st==='bitti'){if(yok)invite("],
    ["M.mode!=='son'&&!M.pl[from]){", "M.mode!=='son'&&(!M.pl[from]||M.pl[from].gone)){"],
    ["const was=S.in||inM();S.in=false;", "const was=S.in||inM();S.in=false;S.ayrildi=net.host?0:M.id;"],
    ["net.on('mend',()=>{if(M)quit(true)})", `net.on('mend',()=>{if(M)quit(true);invite(0)})
 net.on('_yonetici',()=>{if(!net.host){bots=[];return}
  const R=net.room();if(M&&inM()&&!M.pl[me()].gone){M.ready=new Set(Object.keys(M.pl));tick=0
   bots=Object.entries(M.pl).filter(([,p])=>p.bot&&!p.gone).map(([pid,p])=>{const r=R.players.get(pid),q=team.peers.get(pid),o=q?.pose||r?.pose,b=mkBot(pid,p.n,p.t,C.skill??1,r?.appearance);if(o)Object.assign(b,{x:o[0],y:o[1],z:o[2],yaw:o[3]});b.hp=q?.x?.h??100;b.as=new Map();b.dead=b.hp>0?0:2;botGun(b);return b})
   if(MAP)push();return}
  for(const pid of [...R.players.keys()])if(/^bot/.test(pid)){R.players.delete(pid);net.emit('_left',pid)}
  if(M||S.invite){M=null;net.send('mend',1);net.send('mopen',0);invite(0)}})`],
    // Atılan eşya herkeste gerçek eşyadır (ortak.js)
    ["net.on('atis',(d,from)=>{", "net.on('atis',(d,from)=>{if(" + O_ + "atis(d,from))return;"],
    ["net.send('atis',{k,o:", "net.send('atis',{k,no:" + O_ + "atildi(k),o:"],
  ],
  'raid.js': [
    ['const hostId=()=>host||undefined', 'const hostId=()=>net.yonetici||undefined'],
    ["else net.send('zl',{...o,n:ctx.name()},hostId())}", `else if(!R&&!L?.run&&!L?.sl.includes(net.yonetici)&&(o.op==='slot'||o.op==='ready'&&o.v))net.yoneticiOl().then(()=>{L=L?{...L,sl:[...L.sl],pl:{...L.pl}}:fresh();op(me(),{...o,n:ctx.name()});net.send('zdavet',ctx.name())}).catch(()=>net.send('zl',{...o,n:ctx.name()},hostId()));else net.send('zl',{...o,n:ctx.name()},hostId())}
 net.on('zdavet',ad=>{if(!open&&!R&&performance.now()-(S.davet||-1e9)>20000){S.davet=performance.now();notify(ad+' mahzen kadrosu kuruyor. Q · Mahzen',3600)}})`],
    ['hst=!net.mode||net.host,l=L||fresh()', 'hst=true,l=L||fresh()'],
    ["net.mode&&!hst&&!l.sl.includes(host)?'Odayı kuran da kadroya girince başlar.':", ''],
    ['if(bT>0)return;bT=.05', 'if(bT>0)return;bT=.1'],
    [' function mkBot(pid,n,r){', ' function mkBot(pid,n,r,ap){'],
    ['coat:0,appearance:{v2},pose:pose(b)', 'coat:0,appearance:ap||{v2},pose:pose(b)'],
    ["net.on('_mod',()=>{})", `net.on('_yonetici',()=>{host=net.yonetici;if(!net.host){bots=[];return}
  const Od=net.room();if(!R){if(L){delete L.run;share()}for(const pid of [...Od.players.keys()])if(/^zbot/.test(pid)){Od.players.delete(pid);net.emit('_left',pid)}return}
  R.host=me();R.ready=new Set(Object.entries(R.pl).filter(([,p])=>!p.bot&&!p.gone).map(([p])=>p));R.rT=22;const z=Z()
  for(const a of M()?.all||[]){a.sx=undefined;a.ls='';a.sd=0;if(a.st==='uyku'&&a.seen)a.st='idle'}
  bots=[];for(const [pid,p] of Object.entries(R.pl)){if(!p.bot||p.gone)continue;const r=Od.players.get(pid),q=team.peers.get(pid),o=q?.pose||r?.pose,b=mkBot(pid,p.n,p.role,r?.appearance);if(o&&z)Object.assign(b,{x:o[0]-z.wx,y:o[1],z:o[2]-z.wz,yaw:o[3]});b.hp=q?.x?.h??100;bots.push(b)}})`],
  ],
  'chaos.js': [
    [' function wake(b){', ' function wake(b){' + O_ + 'dokundu(b);'],
    [' function onKick(b,sp){', ' function onKick(b,sp){' + O_ + 'dokundu(b);'],
    ['{wake(a);a.lastHitBy=c.kind}', '{wake(a);' + O_ + 'bulas(c,a);a.lastHitBy=c.kind}'],
    ['{wake(c);c.lastHitBy=a.kind}', '{wake(c);' + O_ + 'bulas(a,c);c.lastHitBy=a.kind}'],
    ['nudge(best,dir,sp*m*(b.kind===\'tas\'?.5:.55),p);', 'nudge(best,dir,sp*m*(b.kind===\'tas\'?.5:.55),p);' + O_ + 'bulas(b,best);'],
    // Karşıdan gelen eşya hedefe ikinci kez dokunmaz, puan yazmaz
    ['q.live&&!q.live()||q.last', 'q.live&&!q.live()||b.uzak||q.last'],
    [' function stat(k,n=1){', ' function stat(k,n=1){if(' + O_ + 'sus)return store.stats[k]||0;'],
    [' function event(key,pts,at){', ' function event(key,pts,at){if(' + O_ + 'sus)return;'],
    [' function take(b){', ' function take(b){' + O_ + 'alindi(b);'],
    ['bowl={t:0,down:pinsDown()}', 'bowl={t:0,down:pinsDown(),done:' + O_ + 'sus?1:0}'],
  ],
  'arcade.js': [
    ['return {buildGarden,', 'return {uzakTop(from,vel){const m=ballMesh();m.position.copy(from);const b=ballBody(m,{sleep:false});b.vel.copy(vel);b.ang.set(vel.z*1.1,0,-vel.x*1.1);b.fetch=10;return b},buildGarden,'],
  ],
  'mess.js': [
    ['const save=()=>{if(!KEY)return;', 'const AD=KEY||\'gz-gonen\';' + O_ + `leke(AD,0,{al:()=>({s:splats.slice(-130).map(q=>[+q.x.toFixed(2),+q.z.toFixed(2),+q.r.toFixed(2)]),p:pools.map(q=>[+q.x.toFixed(2),+q.z.toFixed(2),q.kind,+q.s.toFixed(2)])}),ver(d){if(!d&&KEY)try{d=JSON.parse(localStorage.getItem(KEY))}catch{}
  for(const q of pools)q.m.removeFromParent();splats.length=pools.length=0;for(const q of d?.s||[])addSplat(...q);for(const q of d?.p||[])pool(...q);dirty=true}})
 const save=benden=>{if(` + O_ + 'leke(AD,benden)||!KEY)return;'],
    ['if(q.k<=.12){splats.splice(i,1);done++;save()}', 'if(q.k<=.12){splats.splice(i,1);done++;save(1)}'],
    ['pools.splice(i,1);done+=3;save()', 'pools.splice(i,1);done+=3;save(1)'],
    ['if(q){q.s=Math.min(1.9,q.s+size);return q}', 'if(q){q.s=Math.min(1.9,q.s+size);save(1);return q}'],
    ['o.m.removeFromParent()}save();return q}', 'o.m.removeFromParent()}save(1);return q}'],
  ],
  // Alice ve canavar: haritanın sahibi yürütür, ötekilerde kukladır
  'life.js': [
    ...['pet()', 'sit()', 'feed()', 'scare()', 'tie()', 'untie()', 'sated()'].map((f) => [` function ${f}{`, ` function ${f}{if(${O_}ilet('${f.slice(0, -2)}'))return;`]),
    [' function hit(power=1,dir=null,raw=0,head=false){', ` function hit(power=1,dir=null,raw=0,head=false){if(!dog?.monster&&${O_}ilet('hit',power,dir))return;`],
    [' function parried(dir,power=1){', ` function parried(dir,power=1){if(${O_}ilet('parried',dir,power))return;`],
    ['if(dog)updateDog(dt)', `if(dog&&!${O_}alice(dt,ALICE))updateDog(dt)`],
    [' function updateDog(dt){', ` const ALICE={boss,get dog(){return dog},get mama(){return bowl?.food},transform,calm,pet,sit,feed,scare,tie,untie,sated,hit,parried,hearts,updateLeash,klip:()=>dog.monster?monsterModel.cur:dog.cur,bagla(){stakeAt=STAKE;tieNow()},kapi(p){G_().pet={x:p.x-O_,z:p.z-O_}}}
 function updateDog(dt){`],
    ['const d=dog,p=d.base.position,P=getP()', `const d=dog,p=d.base.position,P=${O_}yakinOyuncu(getP(),p,d.monster)`],
    ["notify('Alice seni yedi ve doydu.", "notify((isDown?.()?'Alice seni yedi':'Alice birini yedi')+' ve doydu."],
    ['return {parried,sit,tie,', 'return {radioToggle,parried,sit,tie,'],
  ],
  'boss.js': [
    [' let b=null\n', ` let b=null;const kukla=()=>${O_}kukla(),hedef=()=>${O_}hedef(getP()),uc=v=>[v.x,v.y,v.z].map(q=>Math.round(q*100)/100)\n`],
    ['n*=k;b.hp-=n;', `const ham=n;n*=k;if(kukla()){b.acc+=n;b.crit=b.crit||head;dog.hurtT=.12;${O_}bossVur(ham,dir,head);return}b.hp-=n;`],
    ["b.hp=0;b.dead=.001;b.act='dead';", `b.hp=0;b.dead=.001;b.act='dead';${O_}bossYap({a:'dead'});`],
    [' function begin(dog,a){const p=dog.base.position,P=getP();', ' function begin(dog,a,g){if(!g&&kukla())return;const p=dog.base.position,P=hedef();'],
    ['const dx=P.x-p.x,dz=P.z-p.z,l=hypot(dx,dz)||1;if(l<9)', 'const Y=getP(),dx=Y.x-p.x,dz=Y.z-p.z,l=hypot(dx,dz)||1;if(l<9)'],
    ['b.yaw=dog.yaw=atan2(P.x-p.x,P.z-p.z);b.len', 'b.yaw=dog.yaw=g?g.w:atan2(P.x-p.x,P.z-p.z);b.len'],
    ['b.from=p.clone();', 'b.from=g?new T.Vector3(...g.f):p.clone();'],
    ['b.to=spot(P.x,P.z,p);', 'b.to=g?new T.Vector3(...g.t):spot(P.x,P.z,p);'],
    ["b.n_=n;b.i=0;dog.play('Attack',.12,true)}", `b.n_=n;b.i=0;dog.play('Attack',.12,true)}
  if(!g)${O_}bossYap({a,ph:b.ph,w:Math.round((b.yaw||0)*100)/100,...(a==='leap'?{f:uc(b.from),t:uc(b.to)}:{})})`],
    [' function throwRock(i,dog){const P=getP()', ' function throwRock(i,dog,g){const P=hedef()'],
    ['r.h=2.2+d*.16;r.o.visible=true;mark(i,x,z,2.5);', `r.h=2.2+d*.16;if(g){r.a.set(...g.f);r.b.set(...g.t);r.d=g.d;r.h=g.h}else ${O_}bossYap({kaya:i,f:uc(r.a),t:uc(r.b),d:r.d,h:r.h});r.o.visible=true;mark(i,r.b.x,r.b.z,2.5);`],
    ['P=getP(),dT=hypot(P.x-p.x,P.z-p.z);b.dt_=dt;', 'P=getP(),Q=hedef(),ku=kukla(),dT=hypot(Q.x-p.x,Q.z-p.z);b.dt_=dt;'],
    ['if(b.quiet>10&&!b.dead)', 'if(b.quiet>10&&!b.dead&&!ku)'],
    ['if(b.t<b.tele){const w=atan2(P.x-p.x,P.z-p.z);b.yaw+=atan2(sin(w-b.yaw),cos(w-b.yaw))*min(1,dt*4);dog.yaw=b.yaw;', 'if(b.t<b.tele){if(ku)b.yaw=dog.yaw;else{const w=atan2(Q.x-p.x,Q.z-p.z);b.yaw+=atan2(sin(w-b.yaw),cos(w-b.yaw))*min(1,dt*4);dog.yaw=b.yaw}'],
    ['if(walkY(x,z,p.y)&&walkY(p.x+s*(v+.9)', 'if(ku);else if(walkY(x,z,p.y)&&walkY(p.x+s*(v+.9)'],
    ['if(b.ph===3&&!b.twice)', 'if(b.ph===3&&!b.twice&&!ku)'],
    ["busy=true;const w=atan2(P.x-p.x,P.z-p.z);dog.yaw+=", "busy=true;const w=atan2(Q.x-p.x,Q.z-p.z);dog.yaw+="],
    ['while(b.i<b.n_', 'while(!ku&&b.i<b.n_'],
    ['else if(b.cd<=0){const high=P.y-p.y>1.7', 'else if(b.cd<=0&&!ku){const high=Q.y-p.y>1.7'],
    ['b.px=P.x;b.pz=P.z;return {busy,want:busy', 'b.px=Q.x;b.pz=Q.z;return {busy,want:busy'],
    ['return {start,step,', 'return {throwRock,start,step,'],
  ],
  'gwild.js': [
    [' await Promise.all(jobs)\n', ' {const L=await Promise.all(jobs);all.length=0;for(const a of L)if(a){a.id=all.length;all.push(a)}}\n'],
    ["GSt().swim||P.y-W.y", "(c.kim?c.yuzuyor:GSt().swim)||P.y-W.y"],
    ["!GSt().air||!fight.hp||", "!GSt().air||!(c.kim?c.hp:fight.hp)||"],
    ["notify(night?'Sürü seni buldu.':'İne çok yaklaştın.',1800)", O_ + "soyle(c.kim,night?'Sürü seni buldu.':'İne çok yaklaştın.',1800)"],
    ["hurt(7,{x:c.x-a.x,z:c.z-a.z},'Kurt')", O_ + "kurtIsir(c,7,{x:c.x-a.x,z:c.z-a.z})||hurt(7,{x:c.x-a.x,z:c.z-a.z},'Kurt')"],
    ['if(a.S.tame){say(a,a.S.snd,.9,80);', 'if(' + O_ + 'hayvanVur(a,n,dir))return;if(a.S.tame){say(a,a.S.snd,.9,80);'],
    ["if(a.k==='Wolf'){chaos.event('wolf'", "if(a.k==='Wolf'&&!" + O_ + "kurtOldu()){chaos.event('wolf'"],
    ["a.st='pet';a.t=3;a.pose='Idle';", "a.st='pet';a.t=3;a.pose='Idle';" + O_ + "sev(a);"],
    ['   hunting(dt,c);cam.updateMatrixWorld()', '   const av=' + O_ + 'hayvan(dt,c,ORTAK_);if(av)hunting(dt,av);cam.updateMatrixWorld()'],
    ['think(a,s,c,near);if(a!==W.riding){move(a,s);', 'if(av)think(a,s,' + O_ + 'hayvanBaglam(c,a,av),near);else ' + O_ + 'hayvanKukla(a,s,c);if(a!==W.riding){if(av)move(a,s);'],
    [' W.wild={cast,shoo,', ' const ORTAK_={all,pack,play,say,damage};W.wild={cast,shoo,'],
  ],
  'ghalk.js': [
    ['const stop=d<2.5&&abs(c.P.y-p.y)<2;', 'const stop=' + O_ + 'koylu(p,d<2.5&&abs(c.P.y-p.y)<2);'],
  ],
  'gpoi.js': [
    ['bigfoot:bf,', 'bigfoot:bf,cuce:gn,'],
    ['if(gn.t<0){gn.t=1.2;', 'if(gn.t<0&&' + O_ + 'yurut()){gn.t=1.2;'],
    ['if(bf.st===0){bf.t-=dt;', 'if(bf.st===0){if(' + O_ + 'yurut()){if(bf.t>1e8)bf.t=140;bf.t-=dt}else bf.t=1;'],
  ],
  // Bahçe kapısı, yanında kimse kalmayınca kapanır
  'gworld.js': [
    ['if(d.kind===\'hand\'&&d.open&&hypot(d.x-me.x,d.z-me.z)>16)', 'if(d.kind===\'hand\'&&d.open&&all.every(q=>hypot(d.x-q.x,d.z-q.z)>16))'],
  ],
  'gfun.js': [
    ['if(zip.on)return;zip.k=.004', 'if(zip.on)return;if(' + O_ + 'telde())return notify(\'Telde biri var, inmesini bekle.\',1400);zip.k=.004'],
    ['if(!zip.on&&zip.back>0){', 'const uz=!zip.on&&' + O_ + 'telde();if(uz){zip.k=clamp(hypot(uz.x-O.x-A.x,uz.z-O.z-A.z)/(hypot(E.x-A.x,E.z-A.z)||1),.004,1);zipPut();zip.back=6}\n   if(!zip.on&&zip.back>0){'],
    [' function build(){rects.length=0;', ' function build(){const rnd=' + O_ + 'tohum(\'sari\');rects.length=0;'],
    ['const [a,b]=pick(L);vis[b*N+a]=1', 'const [a,b]=L[floor(rnd()*L.length)];vis[b*N+a]=1'],
  ],
  'gcave.js': [
    ['const ring=(b,v=1)=>{b.k=1;', 'const ring=(b,v=1)=>{' + O_ + 'cinla(b.i);b.k=1;'],
    [' const next=()=>{G.seq.push', ' w.kristalCal=i=>big[i]&&ring(big[i]);const next=()=>{G.seq.push'],
    ["label:'Vagona bin',d:d-1.4,ic:'link',at:[cart.position.x+z.wx-1000,.8,cart.position.z],ar:.8,act:mount", "label:'Vagona bin',d:d-1.4,ic:'link',at:[cart.position.x+z.wx-1000,.8,cart.position.z],ar:.8,act:()=>" + O_ + "vagonda()?notify('Vagonda biri var.',1400):mount()"],
    ['z.update=(dt,c)=>{t+=dt;gold.forEach(', 'z.update=(dt,c)=>{t+=dt;if(!D.on){const uz=' + O_ + 'vagonda(),n=uz&&near(uz.x-z.wx,uz.y,uz.z-z.wz);if(n)put(n.i*DS);else if(D.uzak)put(st0);D.uzak=!!n}gold.forEach('],
  ],
  // Futbol eşleşmesi: geri sayım yok. İki takım dolunca (ya da bot açıksa ilk katılanla) maç başlar, sonradan gelen
  // süren maça girer. Kurulum odaya ortaktır (sunucu/oda.js → macAyar), yönetici ayrılırsa maçı kalanlardan biri sürdürür.
  'gmatch.js': [
    ['mine:null,ready:false,', 'mine:null,bot:1,ready:false,'],
    ['if(g){M.size=g.size||2;', 'if(g){M.bot=g.bot??1;M.size=g.size||2;'],
    // ağ
    ["d={n:nameOf(),team:M.mine,size:M.size,diff:M.diff,len:M.len,p:", "d={n:nameOf(),team:M.mine,p:"],
    ["if(M.host&&M.st!=='off')d.host=pack()", "if(M.host&&M.st!=='off'&&M.st!=='count')d.host=pack();const ayar=net.ayar;net.ayar=null"],
    ['body:JSON.stringify({d})', 'body:JSON.stringify({d,ayar:ayar||undefined})'],
    ['net.at=performance.now();merge()}', "net.at=performance.now();if(q.ayar)net.tam=true;if(q.ayar&&!net.ayar&&!kosu()){const y=q.ayar;if(y.size!==M.size||y.len!==M.len||y.diff!==M.diff||y.bot!==M.bot){Object.assign(M,y);draw()}}merge();GONENCIYIZ_ORTAK.futbol(!kosu()&&M.mine!=null);if(M.open)draw()}"],
    [' const hostPid=()=>{', ' function pack(){', ` const kosu=(s=M.st)=>/^(kick|play|goal)$/.test(s)
 // süren maçın yöneticisi değişmez (devralan, donup geri gelen eskisinden önce gelir: dev); maç yoksa takım seçenlerin en küçüğü başlatır
 const yurutur=d=>{const h=d?.host;return !!h&&h.mid!==M.done&&(kosu(h.st)||h.st==='end'&&h.mid===M.mid&&kosu())}
 const hostPid=()=>{const Y=members().filter(m=>yurutur(m.d)).map(m=>[-(m.d.host.dev||0),m.pid]);if(kosu()&&M.host)Y.push([-(M.dev||0),net.me]);if(Y.length)return Y.sort((a,b)=>a[0]-b[0]||(a[1]<b[1]?-1:1))[0][1];const L=[...(M.mine!=null?[net.me]:[]),...lobi().filter(m=>!m.me).map(m=>m.pid)].sort();return L[0]}
 // takım seçip bekleyenler; biten maçın son paketi sayılmaz
 const lobi=()=>[...(M.mine!=null?[{pid:net.me,name:nameOf(),team:M.mine,me:true}]:[]),...members().filter(m=>m.team!=null&&m.d.host?.st!=='end')]
 // yönetici: katılanı kadroya al (varsa botun yerine), ayrılanı çıkar
 function kadro(){
  const L=lobi().filter(m=>!m.me)
  for(const m of L){if(M.pl.some(p=>p.id===m.pid))continue;const E=M.pl.filter(p=>p.team===m.team),b=E.find(p=>p.bot);if(!b&&E.length>=4)continue
   let x,z;if(b){x=b.x;z=b.z;if(M.owner===b)M.owner=null;drop(b);M.pl.splice(M.pl.indexOf(b),1)}else{const s=spot(m.team,E.length);x=s[0];z=CZ+s[1]}
   M.pl.push(player({id:m.pid,name:m.name,team:m.team,net:true,x,z,gx:r2(x),gz:r2(z)}));say(esc(m.name)+' maça girdi')}
  for(const p of M.pl.filter(p=>p.net&&!L.some(m=>m.pid===p.id&&m.team===p.team))){if(M.owner===p)M.owner=null;drop(p);M.pl.splice(M.pl.indexOf(p),1);say(esc(p.name)+' ayrıldı');M.cikti=net.all.some(q=>q.pid===p.id)
   if(M.bot)M.pl.push(player({id:'b'+p.team+floor(rnd()*1e6),name:NAMES[floor(rnd()*10)],team:p.team,bot:true,x:p.x,z:p.z}))}
  // bilerek çıkan maçı bitirir; bağlantısı kopan ya da sekmesi donan 12 sn beklenir
  if(M.bot||[0,1].every(t=>M.pl.some(p=>p.team===t))){M.bos=0;return}
  const n=performance.now();if(!M.bos){M.bos=n;if(!M.cikti)notify('Rakibin bağlantısı koptu, bekleniyor.',2400)}
  if(M.cikti||n-M.bos>12000){notify('Rakip kalmadı. Maç bitti.',2400);finish()}
 }
 // yönetici ayrıldı: maçı elimdeki halinden sürdür
 function devral(){
  M.dev=(M.dev||0)+1;M.bos=0;M.cikti=false;
  if(!me()){clearPl();M.st='off';M.owner=null;F.place(CX,CZ);return}
  for(const p of M.pl){p.net=!p.me&&!p.bot;p.nx=undefined}M.touches=[];M.dead=null;M.direct=null;M.idle=0;M.owner=null;M.ownT=0;if(M.re){M.re.t=0;M.re.x=bx();M.re.z=bz()}if(M.st==='goal'){M.t=1.2;M.next=M.next??0}
 }
 // maça girerken: panel kapanır, eller boşalır
 function gir(p){M.away=0;M.res=null;if(M.open)close();else M.view='team';if(!/fist/.test(bag.heldEntry().kind)){const i=bag.find?.('fist')??0;bag.select(max(0,i),true)}if(p){ctx.warp(p.x+O.x,p.z+O.z,-TEAMS[p.team].dir*pi/2)}}
`],
    ['p.ps,p.bot?1:0])}}', "p.ps,p.bot?1:0,p.dus||0,p.dk||0,p.gx||0,p.gz||0])}}"],
    ['  const h=hostPid();M.host=!online()||h===undefined||h===net.me\n', "  const h=hostPid(),once=M.host;M.host=!online()||h===undefined||h===net.me;if(M.host&&!once&&kosu())devral();if(M.host&&kosu())kadro()\n"],
    ["if(H.st==='end'&&M.done===H.mid||H.st==='count')return;const was=M.st;", "if(M.done===H.mid||H.st==='end'&&!kosu()||H.st==='count')return;const was=M.st,benvar=!!me(),eskiMac=M.mid;if(eskiMac!==H.mid)clearPl();M.dev=H.dev||0;"],
    ["me:q[0]===net.me,bot:!!q[12],x:q[3],z:q[4]});M.pl.push(p)}", "me:q[0]===net.me,bot:!!q[12],x:q[3],z:q[4],dus:q[13]});M.pl.push(p)}if(q[13]!==p.dus){p.dus=q[13];if(p.me)ctx.knock(q[14]<1?1.2:2.2)}if(p.me&&eskiMac===H.mid&&benvar){if(q[8]>p.g){scores.stat('goal');chaos.event('goal',150,ball().pos)}if(q[9]>p.a){scores.stat('assist');chaos.event('assist',90,ball().pos);notify('Asist!',1400)}}p.gx=q[15];p.gz=q[16];"],
    ["if(was!==M.st){if(was==='off'||was==='count')prep();if(M.st==='kick')place(me());if(M.st==='end')finish(true)}", "{const p=me();if(p&&(!benvar||eskiMac!==H.mid)){p.x=p.gx;p.z=p.gz;gir(p);bank.play('whistle2',{vol:.45,jitter:0})}else if(was!==M.st&&M.st==='kick'&&p)ctx.warp(p.gx+O.x,p.gz+O.z,-TEAMS[p.team].dir*pi/2)}if(was!==M.st){if(M.st==='kick')F.place(CX,CZ);if(M.st==='end')finish(true)}"],
    // akış
    [' function joinTeam(t){', ' function begin(){', ` function joinTeam(t){
  if(kosu()&&me())return
  M.mine=M.mine===t?null:t;M.kt=performance.now();bank.play('ui_click_002',{vol:.35});if(!kosu())M.st=M.mine==null?'off':'count';net.t=0;draw();sync()
 }
 // oto: kendiliğinden başlar · elle: 'Başlat' açılır
 function hazir(){const L=lobi(),N=[0,1].map(t=>L.filter(p=>p.team===t).length);if(!online())return {N,oto:true,elle:false};return {N,oto:!!M.bot||N[0]>=M.size&&N[1]>=M.size,elle:N[0]>0&&N[1]>0}}
 const eksik=()=>{const {N,elle}=hazir();return elle?'Kadro dolunca başlar. Beklemeden de başlatabilirsin.':N[0]+N[1]>0?(N[0]?TEAMS[1].n:TEAMS[0].n)+' takımına rakip bekleniyor':''}
`],
    ["...members().filter(m=>m.team!=null).map(m=>({id:m.pid,name:m.name,team:m.team,net:true}))]", "...lobi().filter(m=>!m.me).map(m=>({id:m.pid,name:m.name,team:m.team,net:true}))];M.host=true"],
    ["for(const t of [0,1])for(let i=N[t];i<size;i++)", "if(M.bot||!online())for(const t of [0,1])for(let i=N[t];i<size;i++)"],
    ["M.touches=[];M.away=0;prep()", "M.touches=[];st.run=null;gir()"],
    ["p.hold=0;p.nx=undefined;if(p.me&&", "p.hold=0;p.nx=undefined;p.gx=r2(p.x);p.gz=r2(p.z);if(p.me&&"],
    // misafirde golü, kurtarışı ve skoru yönetici sayar
    ["  if(M.st!=='play'||M.dead)return false;const t=n.s>0?0:1", "  if(M.st!=='play'||M.dead)return false;if(!M.host)return;const t=n.s>0?0:1"],
    ["M.mid=String(floor(rnd()*1e9));", "M.mid=String(floor(rnd()*1e9));M.dev=0;M.bos=0;M.cikti=false;"],
    ['return {mid:M.mid,', 'return {mid:M.mid,dev:M.dev||0,'],
    [' function saved(k){', ' function saved(k){if(!M.host)return;'],
    ['o.down=k<1?.95:1.7;', 'o.down=k<1?.95:1.7;o.dus=(o.dus||0)+1;o.dk=k;'],
    // kare
    ["if(net.t<=0){net.t=M.st==='off'?.5:.12;sync()}}else if(!inRoom()){net.all=[];net.off=false;M.host=true}", "if(net.t<=0){net.t=M.st==='off'?.5:.12;sync()}}else if(!inRoom()){if(kosu()&&!M.host){M.host=true;devral()}net.all=[];net.off=net.tam=false;net.me='';M.host=true}"],
    ["if(M.st==='count'){if(M.host){const w=waiting();if(w)M.t=5;else M.t-=dt;if(M.t<=0)begin()}hudT-=dt;", "if(M.st==='count'){if(M.host&&(!online()||net.me&&net.tam&&net.at>M.kt)&&!net.ayar&&hazir().oto){begin();return}hudT-=dt;"],
    ["const far=hypot(m.x-CX,m.z-CZ)>27||fight.hp<=0;", "if(fight.hp<=0)M.olu=true;else if(M.olu){M.olu=false;const [x,z]=spot(m.team,1);ctx.warp(x+O.x,CZ+z+O.z,-TEAMS[m.team].dir*pi/2)}const far=hypot(m.x-CX,m.z-CZ)>27||fight.hp<=0;"],
    ["hud.show(c.page==='play'&&!M.open);hud.tick(dt)\n }", "hud.show(c.page==='play'&&!M.open&&(!!m||hypot(P.x-O.x-CX,P.z-O.z-CZ)<30));hud.tick(dt)\n }"],
    ["if(p.net&&p.nx!==undefined){", "if(p.net&&p.nx!==undefined&&!(M.st==='kick'&&M.t>0)){"],
    // levha ve panel
    ["M.st==='count'?(waiting()?'Bekleniyor':String(max(1,ceil(M.t)))):mmss(M.clock)", "M.st==='count'?'Bekleniyor':mmss(M.clock)"],
    ["h=M.st==='count'?(waiting()?waiting()+' oyuncu takım seçmedi':'Maç başlıyor'):M.re?", "h=M.st==='count'?eksik():!m?'Seyrediyorsun':M.re?"],
    ["  else{const L=[{name:nameOf(),team:M.mine,me:true},...members()],", "  const s=h;if(pn.dataset.h", `  else{const surer=kosu(),ben=surer?!!me():M.mine!=null,hz=hazir(),L=surer?M.pl.map(p=>({name:p.name,team:p.team,me:p.me,bot:p.bot})):lobi()
   const col=t=>{const H=L.filter(p=>p.team===t).sort((a,b)=>(a.bot?1:0)-(b.bot?1:0)),n=surer?H.length:max(M.size,H.length),dolu=H.filter(p=>!p.bot).length>=4,sec=M.mine===t
    return '<div class="mcol" style="--c:'+TEAMS[t].c+'"><h3>'+TEAMS[t].n+(surer?' · '+M.score[t]:'')+'</h3><ul>'+Array.from({length:n},(_,i)=>H[i]?'<li class="'+(H[i].me?'me':H[i].bot?'bot':'')+'">'+esc(H[i].name)+(H[i].bot?' (bot)':'')+'</li>':'<li class="bot">'+(M.bot||!online()?'Bot':'Boş')+'</li>').join('')+'</ul><button data-t="'+t+'" class="'+(sec?'on':'')+'"'+(surer&&ben||dolu&&!sec?' disabled':'')+'>'+(sec?(surer?'Oynuyorsun':'Ayrıl'):'Katıl')+'</button></div>'}
   const not=surer?(ben?'Maç sürüyor.':'Maç sürüyor, istediğin takıma şimdi girebilirsin.'):M.mine!=null?eksik():online()?(M.bot?'Katılınca maç hemen başlar, boş yerlerde bot oynar. Arkadaşların süren maça girip botun yerini alır.':'Bir takıma katıl. İki takım dolunca maç hemen başlar, geç kalan süren maça girer.'):'Takımını seç, maç hemen başlar. Boş yerleri botlar doldurur.'
   h='<h2>Takım maçı</h2>'+(surer?'':'<div class="mrow">'+seg('size',[[1,'1v1'],[2,'2v2'],[3,'3v3'],[4,'4v4']],M.size)+(online()?seg('bot',[[0,'Botsuz'],[1,'Botlu']],M.bot):'')+seg('len',[[6,'6 dk'],[7,'7 dk']],M.len)+seg('diff',DIFF.map((d,i)=>[i,d.n]),M.diff)+'</div>')+'<div class="mcols">'+col(0)+col(1)+'</div><p class="mnote">'+not+'</p><footer>'+(surer?(ben?'<button data-a="quit">Maçı bırak</button>':''):M.mine!=null&&hz.elle&&!hz.oto?'<button data-a="basla">Başlat</button>':M.mine!=null?'':'<button data-a="train" class="ghost">Kaleci antrenmanı · 60 sn</button>')+'<button data-a="close" class="ghost">Kapat</button></footer>'}
`],
    ["M[s.dataset.k]=+b.dataset.v;GS.match={size:M.size,len:M.len,diff:M.diff};", "M[s.dataset.k]=+b.dataset.v;if(online()){net.ayar={size:M.size,len:M.len,diff:M.diff,bot:M.bot};net.t=0}else GS.match={size:M.size,len:M.len,diff:M.diff};"],
    ["else if(a==='train'){", "else if(a==='basla'){if(!kosu()&&hazir().elle){begin();net.t=0}}else if(a==='train'){"],
    ["M.view='team';clearPl();M.st='off';F.place(CX,CZ);M.res=null;draw()}", "M.view='team';if(M.st==='end'){clearPl();M.st='off';F.place(CX,CZ)}M.res=null;draw()}"],
    ["get on(){return M.st!=='off'", "get icinde(){return kosu()&&!!me()},get kosuyor(){return kosu()},get on(){return M.st!=='off'"],
  ],
  'gfoot.js': [
    ['if(!match.on)return false;match.tackle();return true}', 'if(!match.icinde)return false;match.tackle();return true}'],
    ["if(!state.run&&!match.on&&hypot(x-CX,z-CZ)<1.8)out.push({key:'foot',label:'Takım maçı kur',d:hypot(x-CX,z-CZ)-1.1,", "const kenar=match.kosuyor&&!match.icinde&&inPitch(x,z);if(!state.run&&(!match.on&&hypot(x-CX,z-CZ)<1.8||kenar))out.push({key:'foot',label:kenar?'Maça katıl':'Takım maçı kur',d:kenar?.2:hypot(x-CX,z-CZ)-1.1,"],
  ],
  // Oyun masası: yönetici yürütür. Kapalı kartlar yalnız onda durur (net.sakla); ayrılırsa oyun yeni yöneticide kaldığı elden sürer.
  'masa.js': [
    [' let beat=0\n', ` let beat=0
 const sakla=()=>{if(!net.odada||!net.host)return;const R=S?.run;net.sakla('masa',S&&S.s.some(Boolean)?{...S,run:R&&{...R,d:R.d.id}}:null)}
 net.on('_yonetici',()=>{S=null;if(!net.host)return;const k=net.kasa.masa;if(!k)return;S=structuredClone(k);const d=S.run&&GAMES.get(S.run.d);if(d)S.run.d=d;else S.run=null;share()})
 net.on('_bitti',()=>{S=V=null;refresh();draw()})
`],
    ["net.send('ms',viewFor(pid),pid);", "net.send('ms',viewFor(pid),pid);if(!only)sakla();"],
    ["if(!net.host){hostId=from;got(v)}", "if(!net.host&&from===net.yonetici)got(v)"],
    ["let hostId='';const ask", "const ask"],
    ["net.send('mo',o,hostId||undefined)", "net.send('mo',o,net.yonetici)"],
  ],
  // Basket maçı: futbol gibi. Geri sayım yok; bot açıksa katılınca başlar, sonradan gelen süren maça girip botun yerini alır.
  // Maçı oynayanlardan biri yürütür; ayrılır ya da donarsa sıradaki oyuncu kaldığı yerden sürdürür (dev: kaçıncı devir). Oynamayanlar seyreder.
  'gbasket.js': [
    ['open:false,view:', "bot:1,av:0,kt:0,ben:false,dev:0,kn:0,sonH:null,sonD:3,open:false,view:"],
    ['if(g){M.size=g.size||2;', 'if(g){M.bot=g.bot??1;M.size=g.size||2;'],
    [' const joined=()=>', ' // ═════ giriş ve çıkış', ` const joined=()=>[...(M.mine!=null?[{pid:myId(),name:myName(),team:M.mine,me:true}]:[]),...members().filter(m=>m.team!=null&&!m.hid)]
 const leader=()=>joined().map(m=>m.pid).sort()[0],surer=()=>members().find(m=>m.hid)
 const cast=()=>{if(inRoom())net.send('bk',{team:M.mine,n:myName(),size:M.size,diff:M.diff,to:M.to,bot:M.bot,av:M.av,hid:on()&&M.ben?M.hid:undefined,tk:M.ben?me()?.team:undefined})}
 let bahce=false,haber=-1e9
 net.on('bk',(d,from)=>{const had=others.get(from),n=performance.now();if((d.team!=null||d.hid)&&had?.team==null&&!had?.hid&&!surer()&&M.mine==null&&!M.open&&!on()&&n-haber>20000&&!${O_}oyunda()){haber=n;notify(d.n+(M.bot&&d.bot||d.hid?' basket oynuyor. Q · Oyunlar’dan katılabilirsin.':' basket maçı için rakip arıyor. Q · Oyunlar'),4200)}
  others.set(from,{team:d.team,name:d.n,hid:d.hid,tk:d.tk,at:n});if(on())return
  if(d.av>M.av||d.av===M.av&&leader()===from)Object.assign(M,{size:d.size,diff:d.diff,to:d.to,bot:d.bot,av:d.av});draw()})
 // oto: kendiliğinden başlar · elle: 'Başlat' açılır
 function hazir(){const L=joined(),N=[0,1].map(t=>L.filter(p=>p.team===t).length),k=N[0]+N[1]>0;return {N,oto:k&&(!inRoom()||!!M.bot||N[0]>=M.size&&N[1]>=M.size),elle:inRoom()&&N[0]>0&&N[1]>0}}
 const eksik=()=>{const {N,elle}=hazir();return elle?'Kadro dolunca başlar. Beklemeden de başlatabilirsin.':N[0]+N[1]>0?(N[0]?TEAMS[1].n:TEAMS[0].n)+' takımına rakip bekleniyor':''}
 function join(t){if(on()&&M.ben)return;bank.play('ui_click_002',{vol:.35});const s=surer(),n=performance.now();
  if(s||on()){if(n<(M.istek||0))return;M.istek=n+1500;net.send('ba',{k:'gir',t,n:myName()},s?.hid||M.hid);return}
  M.mine=M.mine===t?null:t;M.kt=n;M.st=joined().length?'count':'off';cast();draw()}
 function begin(){const L=joined(),N=[0,1].map(t=>L.filter(p=>p.team===t).length),size=max(M.size,...N),names=[...NAMES].sort(()=>rnd()-.5),pl=L.map(p=>[p.pid,p.name,p.team,0,0])
  if(M.bot||!inRoom())for(const t of [0,1])for(let i=N[t];i<size;i++)pl.push(['b'+t+i,names.pop(),t,1,floor(rnd()*1e6)]);const d={mid:floor(rnd()*1e9).toString(36),host:myId(),pl,size,diff:M.diff,to:M.to,bot:M.bot,dev:0,kn:0,tm:rnd()<.5?0:1}
  if(inRoom())net.send('bs',d);enter(d)}
 net.on('bs',(d,from)=>{const ben=d.pl.some(p=>p[0]===myId())
  if(on()){if(M.mid===d.mid){if(M.st==='yukle'||M.host)return;if(ben===M.ben)return kadro(d);if(!ben)return leave('Bağlantın koptu, maçtan çıktın.')}else if(M.ben)return;leave()}
  if(ben){if(${O_}oyunda())return net.send('ba',{k:'git'});enter(d)}else if(bahce&&d.st)enter(d)})
`],
    [' const spots=t=>', ` // kadro satırı: kimlik, ad, takım, bot, görünüş, yer, sayılar
 const satirlar=()=>M.pl.map(p=>[p.id,p.name,p.team,p.bot?1:0,p.seed||0,r2(p.x),r2(p.z),p.pt,p.rb,p.as,p.bl,p.sl,p.ps]),doldur=(p,q)=>{if(q.length>7)[p.pt,p.rb,p.as,p.bl,p.sl,p.ps]=q.slice(7);return p}
 const oyuncu=q=>{const p=doldur(player(...q.slice(0,5)),q);p.x=q[5]??0;p.z=q[6]??0;p.net=!p.bot&&!p.me;return p}
 const durum=()=>({mid:M.mid,host:M.hid,pl:satirlar(),size:M.size,diff:M.diff,to:M.to,bot:M.bot,dev:M.dev,kn:M.kn,tm:M.tm,s:M.score,st:M.st,c:r2(M.clock)})
 // yöneticiden gelen kadro: eksileni çıkar, geleni ekle
 function kadro(d){if(M.ben&&!d.pl.some(q=>q[0]===myId()))return leave('Maçtan çıktın.');M.kn=d.kn;const L=new Map(M.pl.map(p=>[p.id,p]));M.pl=d.pl.map(q=>{const p=L.get(q[0]);L.delete(q[0]);return p?doldur(p,q):oyuncu(q)});for(const p of L.values()){if(M.hold===p)M.hold=null;if(M.sonH===p)M.sonH=null;drop(p)}if(d.m)say(esc(d.m))}
 const kadroYay=m=>{M.kn++;say(esc(m));if(inRoom())net.yakin('bv',{k:'kadro',mid:M.mid,dev:M.dev,kn:M.kn,pl:satirlar(),m})}
 // yönetici: süren maça katılan, varsa botun yerini alır
 function al(from,d){const soz=(m)=>net.send('soz',[m,1800],from);if(M.st==='son')return soz('Maç bitiyor, birazdan yeniden dene.');let p=by(from);if(!p){const t=d.t?1:0,E=M.pl.filter(q=>q.team===t),b=E.find(q=>q.bot);if(E.length-(b?1:0)>=3&&!b)return soz('O takım dolu.')
   p=oyuncu([from,String(d.n||'Oyuncu').slice(0,16),t,0,0]);if(b){p.x=b.x;p.z=b.z;p.yaw=b.yaw;M.pl[M.pl.indexOf(b)]=p;if(M.hold===b)M.hold=p;if(M.loose?.by===b)M.loose.by=p;if(M.loose?.to===b)M.loose.to=null;if(M.dk?.p===b)M.dk=null;M.last=null;drop(b)}else{const s=spots(t)[E.length%3];p.x=rx()+s[0];p.z=rz()+s[1];M.pl.push(p)}
   if(M.hold===p&&!team()?.peers?.get(from)?.pose?.[8])birakTop(p);kadroYay(p.name+' maça girdi')}
  net.send('bs',durum(),from)}
 const birakTop=p=>{M.hold=null;const q=near(p,M.pl.filter(q=>q!==p)).q;if(q)give(q)}
 function cikar(p){const ad=p.name;if(M.bot)toBot(p);else{M.pl.splice(M.pl.indexOf(p),1);drop(p);if(M.dk?.p===p)M.dk=null;if(M.hold===p)birakTop(p)}kadroYay(ad+' ayrıldı')
  if(!M.bot&&M.st!=='son'){const t=[0,1].filter(t=>M.pl.some(p=>p.team===t));if(t.length<2){notify('Rakip kalmadı. Maç bitti.',2200);finish(t[0]??0)}}}
 // yönetici gitti ya da dondu: sıradaki oyuncu elindeki halden sürdürür
 const insan=()=>M.pl.filter(p=>!p.bot).map(p=>p.id).sort()
 function gitti(pid){if(!on()||M.st==='yukle')return;const p=by(pid);if(M.host){if(p&&!p.me)cikar(p);return}if(pid!==M.hid)return;const L=insan().filter(i=>i!==pid);if(!L.length)return leave('Maç bitti.');if(L[0]===myId())devral(pid);else{M.hid=L[0];M.packAt=performance.now()}}
 function devral(pid){M.host=true;M.hid=myId();M.dev++;M.dk=M.last=null;M.pred=0;packT=0;for(const p of M.pl){p.nx=undefined;p.act=p.plan=null;p.away=0;if(p.bot){p.vx=p.vz=p.vy=0;p.dunk=null;p.net=false}}if(M.next==null)M.next=1-M.tm
  const b=B(),n=M.nb;if(!M.hold&&M.st==='play'){if(n&&b){b.sleep=false;b.mesh.visible=true;b.py=b.pos.y;M.loose={kind:M.lk||'serbest',by:M.sonH||M.pl[0],t:.5,touched:M.lk!=='sut',d:M.sonD,need:M.need}}else give(M.sonH||M.pl[0])}
  const g=pid&&by(pid);if(g)cikar(g)}
 net.on('_left',pid=>gitti(pid));net.on('_bitti',()=>{others.clear();M.av=0;if(on())leave();else{M.mine=null;M.st='off'}})
 // paket kabulü: yalnız maçın yöneticisinden; devralan, donup geri gelen eskisinden önce gelir
 function tani(d,from){if(!on()||M.st==='yukle'||d.mid!==M.mid)return false;if(from===M.hid&&!M.host){M.dev=max(M.dev,d.dev);return true}if(d.dev>M.dev||d.dev===M.dev&&from<M.hid){M.host=false;M.hid=from;M.dev=d.dev;M.dk=M.loose=null;return true}return false}
 const spots=t=>`],
    [' async function enter(d){', ' function drop(p){', ` async function enter(d){
  const ben=d.pl.some(p=>p[0]===myId());if(ben)close();M.mid=d.mid;M.hid=d.host;M.host=d.host===myId();Object.assign(M,{ben,dev:d.dev||0,kn:d.kn||0,bot:d.bot??1,size:d.size,diff:d.diff,to:d.to,tm:d.tm,score:d.s||[0,0],feed:[],res:null,hold:null,loose:null,need:false,dk:null,sonH:null,nb:null,next:null,bek:0,st:'yukle',clock:d.c??CLK,packAt:performance.now(),last:null,mine:null})
  if(ben)try{await ctx.go('orman');if(M.mid!==d.mid||M.st!=='yukle')return}catch(e){M.st='off';M.ben=false;if(inRoom())net.send('ba',{k:'git'});return notify('Saha açılamadı.')}
  stage();clearPl();for(const q of d.pl)M.pl.push(oyuncu(q));if(ben){bag.stash();arm(false,true);ctx.kit({forma:'forma',top:TEAMS[me().team].c,top2:TEAMS[me().team].d,bottom:TEAMS[me().team].d})}
  for(const b of [...chaos.bodies])if(b.kind==='bball')chaos.kill(b);M.ball=arcade.matchBall();M.ball.onStep=step;hide();if(ben){const p=me();if(d.st)ctx.warp(p.x+O,p.z+O,atan2(p.x-rx(),p.z-rz()));else place()}M.st=d.st&&d.st!=='yukle'?d.st:'hazir';M.t=2.4;M.packAt=performance.now();cast();if(ben)bank.play('whistle2',{vol:.4,jitter:0});if(!d.st)say('<b>'+TEAMS[M.tm].n+'</b> başlıyor · '+M.to+' sayı')}
`],
    [' function leave(msg){', ' // ═════ top', ` function leave(msg){if(!on()){M.st='off';M.mine=null;cast();return}const had=M.st,ben=M.ben;clearPl();if(M.ball&&!M.ball.dead)chaos.kill(M.ball);M.ball=null;M.st='off';M.ben=false;M.mine=null;M.host=true;M.hold=M.loose=M.dk=null;for(const w of walls)w.visible=false;if(ben&&had!=='yukle'){bag.unstash();ctx.kit(null);fight.foot=null;fight.holdBall=false}if(msg&&ben)notify(msg,2200);cast();draw();return had}
 function quit(){if(on()&&M.ben&&inRoom())net.send('ba',{k:'git'});leave('Maçtan çıktın.')}
`],
    [" function ev(d){if(inRoom())net.send('bv',d);show(d)}\n net.on('bv',(d,from)=>{if(on()&&!M.host&&from===M.hid)show(d)})", " function ev(d){if(inRoom())net.yakin('bv',{...d,mid:M.mid,dev:M.dev});show(d)}\n net.on('bv',(d,from)=>{if(tani(d,from))d.k==='kadro'?kadro(d):show(d)})"],
    ["  if(d.k==='kapat'){return M.host||leave('Yönetici maçı kapattı.')}\n", ''],
    ['r.sl,r.ps]=q.slice(1)}over();return}}', 'r.sl,r.ps]=q.slice(1)}over(d.w);return}}'],
    [" function finish(){ev({k:'bitti',", " function finish(w){ev({k:'bitti',w,"],
    [" function over(){M.st='son';M.t=2.2;M.dk=null;const w=M.score[0]>M.score[1]?0:1,p=me()", " function over(kz){M.st='son';M.t=2.2;M.dk=null;const w=kz??(M.score[0]>M.score[1]?0:1),p=me()"],
    [" net.on('ba',(d,from)=>{", ' function act(p,d){', ` net.on('ba',(d,from)=>{if(d.k==='git')return gitti(from);if(!M.host||!on()||M.st==='yukle'||!M.ben)return;if(d.k==='gir')return al(from,d);if(d.k==='bak')return net.send('bs',durum(),from);const p=by(from);if(p)act(p,d)})
`],
    ['p.net=p.me=false;p.seed=floor(rnd()*1e6)', "p.net=p.me=false;p.id='b'+p.team+floor(rnd()*1e6);p.dunk=null;p.y=p.vy=0;p.seed=floor(rnd()*1e6)"],
    ["p.name+=' (bot)';say(esc(p.name)+' oyuna girdi')}", "p.name=(NAMES.filter(n=>!M.pl.some(q=>q.name===n))[floor(rnd()*4)])||'Bot'}"],
    ["if(M.st==='hazir'){M.t-=dt;if(M.t<=0){", "if(M.st==='hazir'){M.t-=dt;if(M.t<=0&&M.pl.some(p=>p.net&&!team()?.peers?.get(p.id)?.pose?.[8])&&(M.bek+=dt)<25)M.t=0;else if(M.t<=0){"],
    ['const pack=()=>{const b=B();return {st:M.st,', 'const pack=()=>{const b=B();return {mid:M.mid,dev:M.dev,kn:M.kn,nx:M.next,st:M.st,'],
    ["net.on('bh',(d,from)=>{if(!on()||M.host||from!==M.hid)return;M.packAt=performance.now();", `let sor=0;const bakIste=pid=>{const n=performance.now();if(n<sor)return;sor=n+1200;net.send('ba',{k:'bak'},pid)}
 net.on('bh',(d,from)=>{if(!on()&&M.mine==null&&bahce&&d.st!=='son'&&team()?.active?.())return bakIste(from);if(!tani(d,from))return;if(d.kn!==M.kn)bakIste(from);M.next=d.nx;M.packAt=performance.now();`],
    ['if(!d.b)hide();M.lk=d.lk', 'if(h){M.sonH=h;M.sonD=dR(h)}if(!d.b)hide();M.lk=d.lk'],
    ['let p=by(q[0]);if(!p)continue;if(!p.bot)toBot(p);p.name=q[8];', 'let p=by(q[0]);if(!p||!p.bot)continue;'],
    ["  if(performance.now()-M.packAt>7000&&M.st!=='yukle')leave('Yöneticiyle bağlantı koptu. Maç bitti.')}", "  const ses=performance.now()-M.packAt;if(!M.ben){if(ses>12000)leave();return}if(ses>3500+2500*insan().filter(i=>i!==M.hid).indexOf(myId()))devral()}"],
    ['  lobT-=dt;if(lobT<=0){', "  bahce=!!c.garden&&!c.zone;lobT-=dt;if(lobT<=0){"],
    ["  if(M.st==='count'){", "  if(!on()){", "  if(M.st==='count'){if(!joined().length)M.st='off';else if(leader()===myId()&&performance.now()-M.kt>(inRoom()?700:0)&&hazir().oto&&!surer())begin();hud.show(M.st==='count'&&M.mine!=null&&!M.open&&c.page==='play');hud.tick(0);return}\n"],
    ["  if(M.st==='yukle')return\n", "  if(M.st==='yukle')return\n  if(!M.ben&&!bahce)return leave()\n"],
    ['const q=team()?.peers?.get(p.id);if(q){p.net=true;', 'const q=team()?.peers?.get(p.id);if(q&&others.has(p.id)&&!q.pose?.[8])p.net=true;else if(q&&others.has(p.id)){p.net=true;'],
    ['const o=q.actor.object.position,x=o.x-O', 'const o=q.vis?q.actor.object.position:{x:q.pose[0],y:q.pose[1],z:q.pose[2]},x=o.x-O'],
    ['if(p.away>6)toBot(p)}}}', 'if(p.away>10){cikar(p);break}}}}'],
    ["packT=.08;net.send('bh',pack())", "packT=.1;net.yakin('bh',pack())"],
    ["if(M.t<=0&&M.res){const r=M.res;leave();", "if(M.t<=0&&!M.ben)leave();else if(M.t<=0&&M.res){const r=M.res;leave();"],
    ["hud.show(c.page==='play'&&!M.open);hud.tick(dt)}\n // ═════ oyuncu", "hud.show(c.page==='play'&&!M.open&&(M.ben||hypot(P.x-O-rx(),P.z-O-rz())<24));hud.tick(dt)}\n // ═════ oyuncu"],
    [' function shoot(f,v){if(!on())', ' function shoot(f,v){if(!on()||!M.ben)'],
    ["M.st==='count'?String(max(0,ceil(M.t))):", "M.st==='count'?'–':"],
    ["set('p',M.st==='count'?'Maç başlıyor':", "set('p',M.st==='count'?eksik():!m?'Seyrediyorsun':"],
    ["  else{const L=joined(),lk=on()", "  if(pn.dataset.h", `  else{const run=on()||!!surer(),ben=on()&&M.ben,hz=hazir(),L=on()?M.pl:run?members().filter(m=>m.hid).map(m=>({name:m.name,team:m.tk})):joined()
   const col=t=>{const H_=L.filter(p=>p.team===t).sort((a,b)=>(a.bot?1:0)-(b.bot?1:0)),n=on()?H_.length:max(M.size,H_.length),dolu=H_.filter(p=>!p.bot).length>=3,sec=ben?me()?.team===t:M.mine===t;return '<div class="mcol" style="--c:'+TEAMS[t].c+'"><h3>'+TEAMS[t].n+(on()?' · '+M.score[t]:'')+'</h3><ul>'+Array.from({length:n},(_,i)=>H_[i]?'<li class="'+(H_[i].me?'me':H_[i].bot?'bot':'')+'">'+esc(H_[i].name)+(H_[i].bot?' (bot)':'')+'</li>':'<li class="bot">'+(M.bot||!inRoom()?'Bot':'Boş')+'</li>').join('')+'</ul><button data-t="'+t+'" class="'+(sec?'on':'')+'"'+(ben||dolu&&!sec?' disabled':'')+'>'+(sec?(ben?'Oynuyorsun':'Ayrıl'):'Katıl')+'</button></div>'}
   const not=run?(ben?'Maç sürüyor.':'Maç sürüyor, istediğin takıma şimdi girebilirsin.'):M.mine!=null?eksik():inRoom()?(M.bot?'Katılınca maç hemen başlar, boş yerlerde bot oynar. Arkadaşların süren maça girip botun yerini alır.':'Bir takıma katıl. İki takım dolunca maç hemen başlar, geç kalan süren maça girer.'):'Takımını seç, maç hemen başlar. Boş yerleri botlar doldurur.'
   h='<h2>Basket maçı</h2>'+(run?'':'<div class="mrow">'+seg('size',[[1,'1v1'],[2,'2v2'],[3,'3v3']],M.size)+(inRoom()?seg('bot',[[0,'Botsuz'],[1,'Botlu']],M.bot):'')+seg('to',[[11,'11 sayı'],[15,'15'],[21,'21']],M.to)+seg('diff',DIFF.map((d,i)=>[i,d.n]),M.diff)+'</div>')+'<div class="mcols">'+col(0)+col(1)+'</div><p class="mnote">'+not+'</p><footer>'+(ben?'<button data-a="quit">Maçı bırak</button>':M.mine!=null&&hz.elle&&!hz.oto?'<button data-a="basla">Başlat</button>':'')+'<button data-a="close" class="ghost">Kapat</button></footer>'}
`],
    ['if(!on()){M[s.dataset.k]=+b.dataset.v;GS.basket={size:M.size,to:M.to,diff:M.diff};ctx.saveGS();', 'if(!on()){M[s.dataset.k]=+b.dataset.v;M.av++;if(!inRoom()){GS.basket={size:M.size,to:M.to,diff:M.diff};ctx.saveGS()}'],
    ["else if(a==='again'){", "else if(a==='basla'){if(!on()&&hazir().elle)begin()}else if(a==='again'){"],
    ['get on(){return on()},get live(){return live()}', 'get on(){return on()&&M.ben},get live(){return live()&&M.ben}'],
    ["if(on())return [];const d=hypot(x-28,z+10.4);return d<2.6?[{key:'bmac',label:'Basket maçı kur'", "if(on()&&M.ben)return [];const d=hypot(x-28,z+10.4);return d<2.6?[{key:'bmac',label:on()||surer()?'Maça katıl':'Basket maçı kur'"],
  ],
  // Orman: sandık, göktaşı ve ak geyik odaya ortaktır. Ölçülü oyunların puanı kişiseldir ama ötekiler de olanı görür (etk).
  'getk.js': [
    ['const mesgul=()=>ctx.busy', 'const m2=v=>round(v*100)/100,ORTAK=window.GONENCIYIZ_ORTAK,uzakSes=(x,z)=>max(0,1-hypot(Pl().x-O.x-x,Pl().z-O.z-z)/45),surt=(m,g,k)=>{m.position.x+=(g[0]-m.position.x)*k;m.position.y+=(g[1]-m.position.y)*k;m.position.z+=(g[2]-m.position.z)*k}\n const mesgul=()=>ctx.busy'],
    ['cur=d;d.t=0;d.start();', 'cur=d;d.t=0;d.goster?.(null);d.start();'],
    ["start(){donat(['iskbalta']);", `yar(k=1){bank.play('impact_wood_heavy',{vol:.9*k,rate:1.1});const a=rnd()*6.28;for(const s of [-1,1]){const m=half[s<0?0:1].clone();m.position.set(x,y+.66,z);B.add(m);parca.push({m,vx:cos(a)*s*(1.6+rnd()),vz:-sin(a)*s*(1.6+rnd()),vy:2.2+rnd(),r:s*(4+rnd()*4),t:0})}for(let i=0;i<12;i++)chaos.bits.emit(x+O.x,y+.8,z+O.z,(rnd()-.5)*3,1+rnd()*2,(rnd()-.5)*3,{color:'#d9ab72',s:.03,life:.7,g:9})},
   paylas:()=>lg.visible?1:0,goster(v){if(v===0&&lg.visible)this.yar(uzakSes(x,z));lg.visible=v!==0},start(){donat(['iskbalta']);`],
    ["bank.play('impact_wood_heavy',{vol:.9,rate:1.1});for(const s of [-1,1]){const m=half", '}else{this.sas=.8;', 'this.yar()'],
    ["start(){this.ns=0;this.b=0;this.st='guc'", `paylas(){const q=this.q;return q&&/uc|bat/.test(this.st)?[m2(q.x),m2(st.position.y),m2(q.z),q.s]:0},goster(v){const e=this.g;this.g=v||null;if(!v){st.visible=false;return}if(!e)st.position.set(v[0],v[1],v[2]);else if(v[3]>e[3]){halka(v[0],v[2],1);bank.play('plop',{vol:.45*uzakSes(v[0],v[2]),rate:1.3})}st.visible=true},start(){this.q=null;this.ns=0;this.b=0;this.st='guc'`],
    ['A.sektir.her=dt=>{', "A.sektir.her=dt=>{if(cur!==A.sektir&&A.sektir.g)surt(st,A.sektir.g,1-exp(-dt*14));"],
    ["start(){donat(['sapan']);", `paylas:()=>S.reduce((a,q,i)=>a|(q.on?1<<i:0),0),goster(v){S.forEach((q,i)=>{const on=v===null||!!(v>>i&1);if(q.on&&!on){const p=q.m.position;bank.play('impact_glass_light',{vol:.8*uzakSes(p.x,p.z)});for(let k=0;k<16;k++)chaos.bits.emit(p.x+O.x,p.y+.14,p.z+O.z,(rnd()-.5)*4,rnd()*3,(rnd()-.5)*4,{color:'#8fd0a5',s:.025,life:.9,g:9})}q.on=q.m.visible=on})},start(){donat(['sapan']);`],
    ['start(){this.k=0;K.forEach(', 'paylas:()=>K.map(q=>q.in?0:[m2(q.x),m2(q.z),m2(wrap(q.a)),r1(q.v)]),goster(v){K.forEach((q,i)=>{const g=v?.[i]||null;if(g&&!q.g){q.x=g[0];q.z=g[1];q.a=g[2]}q.g=g;q.in=1;q.m.visible=!!g})},start(){this.k=0;K.forEach('],
    ['A.tavuk.her=dt=>{', "A.tavuk.her=dt=>{if(cur!==A.tavuk)for(const q of K)if(q.g){const g=q.g,e=1-exp(-dt*9);q.x+=(g[0]-q.x)*e;q.z+=(g[1]-q.z)*e;q.a+=wrap(g[2]-q.a)*e;q.h+=dt*(2+g[3]*3);q.m.position.set(q.x,g0(q.x,q.z)+(g[3]>3?abs(sin(q.h*4))*.09:0),q.z);q.m.rotation.set(g[3]>.4?.12:.3,q.a,g[3]>3?sin(q.h*8)*.14:0,'YXZ')}"],
    ["start(){this.ns=0;this.s=0;this.st='guc';this.f=0;for(const q of NS)", "paylas:()=>NS.map(q=>q.m.visible?[q.m.position.x,q.m.position.y,q.m.position.z,q.m.rotation.y].map(m2):0),goster(v){NS.forEach((q,i)=>{const g=v?.[i]||null;if(g&&!q.g)q.m.position.set(g[0],g[1],g[2]);q.g=g;q.m.visible=!!g})},her(dt){if(cur!==A.nal)for(const q of NS)if(q.g){surt(q.m,q.g,1-exp(-dt*14));q.m.rotation.y=q.g[3]}},start(){this.ns=0;this.s=0;this.st='guc';this.f=0;for(const q of NS)"],
    // sandık ve göktaşı: odanın ortak değeri 'olay'; haritanın sahibi seçer, sonradan giren kaldığı yerden görür
    [' function baslat(k,x,z,id){', ' function baslat(k,x,z,id,g=0){'],
    ["if(k==='sandik'){notify('Ormana", "if(g){const s=k==='sandik'?34/2.6:120/95;if(g<s){ev.h*=1-g/s;ev.t=g}else{ev.h=0;ev.st='yerde';ev.t=g-s;eg.position.set(ev.x,ev.y,ev.z);eg.rotation.z=0;san.userData.p.visible=false}}if(g>6)return;if(k==='sandik'){notify('Ormana"],
    ["else if(!net.host&&W.ready)baslat(d.k,d.x,d.z,d.id)})", '})'],
    ["notify((ctx.team().peers.get(from)?.name||'Biri')+' sandığa önce vardı.',2200)", "notify((ctx.team().peers.get(from)?.name||'Biri')+(ev.k==='gok'?' göktaşına':' sandığa')+' önce vardı.',2200)"],
    ["if(net.mode)net.send('gev',{a:'al',id:ev.id});", "net.yakin('gev',{a:'al',id:ev.id});net.koy('olay',null);"],
    [" function olay(dt,c){", " function olay(dt,c){if(net.odada){const v=net.kv.get('olay');if(v&&v.id!==ev.id){if(ev.st!=='yok')kapat();baslat(v.k,v.x,v.z,v.id,max(.01,(net.saat()-v.t)/1000))}else if(!v&&ev.st!=='yok')kapat()}"],
    ['(!net.mode||net.host)&&sec(c)', 'ORTAK.yurut()&&sec(c)'],
    ["baslat(k,p[0],p[1],id);if(net.mode)net.send('gev',{k,x:p[0],z:p[1],id})", "net.koy('olay',{k,x:p[0],z:p[1],id,t:net.saat()});baslat(k,p[0],p[1],id)"],
    ['if(ev.t>240){kapat()}', "if(ev.t>240){kapat();if(ORTAK.yurut())net.koy('olay',null)}"],
    // ak geyik: haritanın sahibi yürütür, kim ürkütürse ondan kaçar
    [' function akStep(dt,c){if(!ak.root)return;', ` const akYok=()=>{ak.st='yok';ak.root.visible=ak.hale.visible=false}
 net.on('ak',m=>{if(!ak.root||!W.ready||!ORTAK.kukla())return;ak.gel=performance.now();if(!m){if(ak.st!=='yok'){akYok();ak.bk=45}return}const yeni=ak.st==='yok';[ak.st,ak.hx,ak.hz,ak.ha,ak.v,ak.hal]=m;if(yeni||hypot(ak.hx-ak.x,ak.hz-ak.z)>14){ak.x=ak.hx;ak.z=ak.hz;ak.a=ak.ha;ak.y=g0(ak.x,ak.z)}ak.t=4})
 net.on('akdokun',([a])=>{if(!ak.root||ak.st==='yok')return;bank.play('jingles_NES04',{vol:.3*uzakSes(ak.x,ak.z),rate:.6});chaos.burst(ak.x+O.x,ak.y+1.4,ak.z+O.z,60,{color:'#cfeaff',s:.06,life:2,g:-.4},2,3);if(ORTAK.yurut()){ak.st='git';ak.t=5;ak.a=a}})
 let akT=0,akVar=false;function akYolla(dt){if((akT-=dt)>0||!net.kalabalik)return;akT=.2;const v=ak.st!=='yok';if(v||akVar)net.yakin('ak',v?[ak.st,m2(ak.x),m2(ak.z),m2(wrap(ak.a)),m2(ak.v),m2(ak.al)]:0);akVar=v}
 function akKukla(dt,c){if(ak.st==='yok')return;if(performance.now()-ak.gel>5000)return akYok();ak.hx+=sin(ak.ha)*ak.v*dt;ak.hz+=cos(ak.ha)*ak.v*dt;const e=1-exp(-dt*6);ak.x+=(ak.hx-ak.x)*e;ak.z+=(ak.hz-ak.z)*e;ak.a+=wrap(ak.ha-ak.a)*e;ak.al+=(ak.hal-ak.al)*e;akCiz(dt,c)}
 function akStep(dt,c){if(!ak.root)return;if(ORTAK.kukla())return akKukla(dt,c);akYolla(dt);`],
    ['const dx=ak.x-c.x,dz=ak.z-c.z,d=hypot(dx,dz);ak.t-=dt;', 'const {dx,dz,d,urk,kim}=ORTAK.urkuten(c,ak);ak.t-=dt;'],
    ['const urk=d<30&&c.pace>3.3||d<17&&W.torchOn||d<13&&c.pace>1.9;', ''],
    ["if(d<30)notify('Ürktü. Yavaş git, feneri kapat.',1800)", "if(d<30)ORTAK.soyle(kim,'Ürktü. Yavaş git, feneri kapat.',1800)"],
    ['ak.y+=(g0(ak.x,ak.z)-ak.y)*min(1,dt*10);akOyna(', 'akCiz(dt,c)}\n function akCiz(dt,c){const d=hypot(ak.x-c.x,ak.z-c.z);ak.y+=(g0(ak.x,ak.z)-ak.y)*min(1,dt*10);akOyna('],
    ["ak.a=atan2(ak.x-Pl().x+O.x,ak.z-Pl().z+O.z);", "ak.a=ak.ha=atan2(ak.x-Pl().x+O.x,ak.z-Pl().z+O.z);net.yakin('akdokun',[m2(ak.a)]);"],
    [' let buff=0\n', ` let buff=0
 // ölçülü oyunu oynayanın kütüğü, taşı, tavukları ötekilerde de görünür
 let etkT=0,etkS='',etkO=null,etkA=0;const kimin={}
 net.on('etk',([id,v],from)=>{const d=A[id],k=kimin[id],n=performance.now();if(!d?.goster||cur===d||!W.ready||k&&k.p!==from&&n-k.t<3000)return;if(v===null)delete kimin[id];else kimin[id]={p:from,t:n};d.goster(v)})
 function paylas(dt){if((etkT-=dt)>0)return;etkT=.12;const n=performance.now();for(const id in kimin)if(n-kimin[id].t>5000||cur===A[id]){delete kimin[id];if(cur!==A[id])A[id].goster(null)}
  if(!net.kalabalik)return;const d=cur?.paylas?cur:null;if(etkO&&etkO!==d)net.yakin('etk',[etkO.id,null]);etkO=d;if(!d)return;const v=d.paylas(),s=JSON.stringify(v);if(s===etkS&&n-etkA<1500)return;etkS=s;etkA=n;net.yakin('etk',[d.id,v])}
`],
    ['if(W.zone){return}olay(dt,c);', 'paylas(dt);if(W.zone){return}olay(dt,c);'],
  ],
  // Şafak martısı: Kartal'ın sahibi getirir ve gönderir; besleyen, ürküten herkese bildirir. Getirdiği şey besleyenindir.
  'kmarti.js': [
    ["import * as T from './three.js'\n", "import * as T from './three.js'\nimport {net} from './net.js'\n"],
    [' function ver(){', ` const YOL={gel:[uzak,yer,4.2],gotur:[yer,uzak,3.2],getir:[uzak,yer,4],git:[yer,uzak,3.4]},sahip=()=>net.yurutur('k'),yay=()=>{S.son=performance.now();net.yakin('marti',{st:S.st,t:+S.t.toFixed(2),bk:S.bk,kac:S.kac,kim:S.kim||''})}
 net.on('marti',d=>{const n=performance.now();if(d.st===S.st||d.nb&&n-(S.son||0)<1500)return;S.son=n;if(YOL[d.st])uc(...YOL[d.st],d.st);else S.st=d.st;S.t=d.t;S.bk=d.bk;S.kac=d.kac;S.kim=d.kim;g.visible=d.st!=='yok';paket.visible=/getir|donus/.test(d.st)})
 const baskasinin=()=>{const q=S.st==='donus'&&S.kim&&S.kim!==net.pid&&net.room()?.players.get(S.kim);return q&&!q.pose[8]}
 let nabiz=0
 function ver(){`],
    ["uc(yer,uzak,3.2,'gotur')}", "S.kim=net.pid;uc(yer,uzak,3.2,'gotur');yay()}"],
    ["scores.stat('marti');uc(yer,uzak,3.4,'git')}", "scores.stat('marti');S.kim='';uc(yer,uzak,3.4,'git');yay()}"],
    ["if(!/^(kon|donus)$/.test(S.st))return [];", "if(!/^(kon|donus)$/.test(S.st)||baskasinin())return [];"],
    ["if(S.st==='yok'){g.visible=false;", "if(sahip()&&net.kalabalik&&(nabiz-=dt)<0){nabiz=3;net.yakin('marti',{nb:1,st:S.st,t:+S.t.toFixed(2),bk:S.bk,kac:S.kac,kim:S.kim||''})}\n   if(S.st==='yok'){g.visible=false;"],
    ["if(vakit&&S.bk<=0&&S.kac<=0&&page==='play'&&P.z<2){g.visible=true;uc(uzak,yer,4.2,'gel');", "if(sahip()&&vakit&&S.bk<=0&&S.kac<=0&&page==='play'&&P.z<2){g.visible=true;S.kim='';uc(uzak,yer,4.2,'gel');yay();"],
    ["notify('Martı döndü. Ağzında bir şey var.',2000)", "if(!baskasinin())notify('Martı döndü. Ağzında bir şey var.',2000)"],
    ["uc(yer,uzak,3,'git');S.kac=12}", "uc(yer,uzak,3,'git');S.kac=12;yay()}"],
    ["if(!vakit||S.t>150)uc(yer,uzak,3.4,'git')}}", "if(sahip()&&(!vakit||S.t>150)){uc(yer,uzak,3.4,'git');yay()}}}"],
  ],
};
export const EKLER = {
  'game.js': `
GONENCIYIZ_CANLI.oyun={skate,heldModel,T,fener:()=>!!garden&&!!G.torchOn}
GONENCIYIZ_ORTAK.kur({net,T,P,G,team,chaos,bank,arcade,fight,life,scores,smell,pvp,raid,bm,notify,hurtPlayer,garden:()=>!!garden,zone:()=>zoneKey()})
`,
};
