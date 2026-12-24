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
    ["net.on('mstart',d=>{if(!net.host)enter(d)})", "net.on('mstart',d=>{if(net.host)return;if(ctx.raidOn?.()||ctx.G.foot?.match?.icinde){if(d.pl[me()])net.send('mleave',1);return invite(d.mode!=='son')}S.ayrildi=0;enter(d)})"],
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
};
export const EKLER = {
  'game.js': `
GONENCIYIZ_CANLI.oyun={skate,heldModel,T}
GONENCIYIZ_ORTAK.kur({net,T,P,G,team,chaos,bank,arcade,fight,life,scores,smell,pvp,raid,notify,hurtPlayer,garden:()=>!!garden,zone:()=>zoneKey()})
`,
};
