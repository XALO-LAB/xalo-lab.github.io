// Oyunun odayla ilgili eksiklerini kapatan yamalar. guncelle.mjs uygular; aranan parça oyunda tam bir kez geçmezse durur.
//   [eski, yeni]           metni değiştirir
//   [bas, son, yeni]       bas'tan son'a kadarki bölümü değiştirir (son kalır)
export const YAMALAR = {
  'game.js': [
    // Görünüm ve hareket (canli.js)
    ['avatarV2=av;playerMotion=av.animate', 'avatarV2=av;playerMotion=GONENCIYIZ_CANLI.sar(av.animate,look)'],
    ['makeAvatar(object,mapLook(look),{holdModel:(kind,g)=>itemModel({group,tube,bulb,box,mesh},kind,g)})', "makeAvatar(object,mapLook(look),{holdModel:(kind,g)=>heldModel(kind,g,look?.v2?.skins?.[kind]||'')})"],
    // Birbirine vurmak (pvp.js)
    ['G.range.fire(e,m,g);', 'G.range.fire(e,m,g);GONENCIYIZ_PVP.ates(e.kind,m);'],
    ['G.aliceCast=(o,d,m)=>life.cast(o,d,m)', 'G.aliceCast=(o,d,m)=>{const a=life.cast(o,d,m);return GONENCIYIZ_PVP.cast(o,d,a?a.D:m)||a}'],
    ['const dg=life.hitCone(P,yaw,W.reach,W.power)', 'const dg=[life.hitCone(P,yaw,W.reach,W.power),GONENCIYIZ_PVP.yakin(e.kind,W.reach+(spin?.4:0),W.power*(spin?1.45:1)*stats.mult.meleeDmg(),spin)].some(Boolean)'],
    ["chaos.throwItem(dart?'dart':'tas',from,dir,v)", "GONENCIYIZ_PVP.firlat(dart?'dart':'tas',from,dir,v)"],
    ['chaos.throwItem(e.kind,from,dir,vel)', 'GONENCIYIZ_PVP.firlat(e.kind,from,dir,vel)'],
    ['G.solidAt(x,y,z)||life.dog&&', 'G.solidAt(x,y,z)||GONENCIYIZ_PVP.onunde(x,y,z)||life.dog&&'],
    ['chaos.squirt(from,dir);', 'chaos.squirt(from,dir);GONENCIYIZ_PVP.su(from,dir);'],
    ['arcade.freeShot(S.from,v,P);', 'arcade.freeShot(S.from,v,P);GONENCIYIZ_PVP.sut(S.from,v);'],
    ['team.render(sim,cam', 'GONENCIYIZ_PVP.kare(sim);team.render(sim,cam'],
    // Kurt, komşu, Alice ve oyuncu hasarı odada da sayılır; açlık ve kokuyu sunucu kendi hesaplar
    [' fight.hp=max(0,fight.hp-n)\n if(fight.hp<=0)die(cause)', " if(cause==='npc')GONENCIYIZ_PVP.yara(n)\n fight.hp=max(0,fight.hp-n)\n if(fight.hp<=0)die(cause)"],
    ['if(garden&&G.riding){fight.hp=max(0,fight.hp-n);', 'if(garden&&G.riding){GONENCIYIZ_PVP.yara(n);fight.hp=max(0,fight.hp-n);'],
    // Kurşun savrulmayı ve devrilmeyi yumruk gibi yapmaz, silahla da karşılanmaz
    ['n=guardHit(n,dir,who)', "if(who!=='kurşun')n=guardHit(n,dir,who)"],
    ['vx+=dir.x/l*5.4;vz+=dir.z/l*5.4', "vx+=dir.x/l*(who==='kurşun'?1.2:5.4);vz+=dir.z/l*(who==='kurşun'?1.2:5.4)"],
    ['if(n>=12&&!fallT', "if(n>=(who==='kurşun'?45:12)&&!fallT"],
    ['filter(v=>!v[8]).sort', 'filter(v=>!!v[8]===!!garden).sort'],
    // Alice herkeste tek
    ['notify,getAC,', 'notify:(m,t)=>GONENCIYIZ_PVP.sessiz||notify(m,t),getAC,'],
    ['others:()=>team.positions().filter(v=>v[8]).map((v,i)=>({x:v[0],z:v[2],id:i})),onPeerBite:(id,dir)=>team.bitten?.(id,dir)', 'others:()=>GONENCIYIZ_PVP.oyuncular(),onPeerBite:id=>GONENCIYIZ_PVP.isir(id)'],
  ],
  'party.js': [
    ["const look=data.style?data.style.join(','):styleKeys.map(k=>data.appearance[k]).join(',')", "const look=(data.style?data.style.join(','):styleKeys.map(k=>data.appearance[k]).join(','))+(data.bak?JSON.stringify(data.bak):'')"],
    ['data.appearance=styleFrom(data.style)', 'data.appearance={...styleFrom(data.style),...(data.bak?{v2:data.bak}:{})}'],
    ['lerp(5),a.position.y>.02,lerp(6)', 'lerp(5),GONENCIYIZ_CANLI.havada(q,a.position.y),lerp(6)'],
    ['lie:B[11]===7,gear:B[13]?0:q.combat.gear})', 'lie:B[11]===7,gear:B[13]?0:q.combat.gear,...GONENCIYIZ_CANLI.uygula(q,dt)});GONENCIYIZ_CANLI.arac(q,dt)'],
    ['positions:()=>', 'arkadaslar:()=>peers,positions:()=>'],
  ],
  'chaos.js': [
    ['q.live&&!q.live()||q.last', 'q.live&&!q.live(b)||q.last'],
  ],
  'life.js': [
    ...['pet()', 'sit()', 'feed()', 'scare()', 'tie()', 'untie()', 'sated()'].map((f) => [` function ${f}{`, ` function ${f}{if(GONENCIYIZ_PVP.ilet('${f.slice(0, -2)}'))return;`]),
    [' function hit(power=1,dir=null){', " function hit(power=1,dir=null){if(GONENCIYIZ_PVP.ilet('hit',power,dir))return;"],
    [' function parried(dir,power=1){', " function parried(dir,power=1){if(GONENCIYIZ_PVP.ilet('parried',dir,power))return;"],
    ['if(dog)updateDog(dt)', 'if(dog&&!GONENCIYIZ_PVP.alice(dt,ALICE))updateDog(dt)'],
    [' function updateDog(dt){', ` const ALICE={get dog(){return dog},get mama(){return bowl?.food},transform,calm,pet,sit,feed,scare,tie,untie,sated,hit,parried,hearts,updateLeash,klip:()=>dog.monster?monsterModel.cur:dog.cur,bagla(){stakeAt=STAKE;tieNow()},kapi(p){G_().pet={x:p.x-O_,z:p.z-O_}}}
 function updateDog(dt){`],
    ['const d=dog,p=d.base.position,P=getP()', 'const d=dog,p=d.base.position,P=GONENCIYIZ_PVP.yakinOyuncu(getP(),p,d.monster)'],
    ["notify('Alice seni yedi ve doydu.", "notify((isDown?.()?'Alice seni yedi':'Alice birini yedi')+' ve doydu."],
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
    ['net.at=performance.now();merge()}', "net.at=performance.now();if(q.ayar)net.tam=true;if(q.ayar&&!net.ayar&&!kosu()){const y=q.ayar;if(y.size!==M.size||y.len!==M.len||y.diff!==M.diff||y.bot!==M.bot){Object.assign(M,y);draw()}}merge();if(M.open)draw()}"],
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
    ["if(was!==M.st){if(M.st==='kick')place(me());if(M.st==='end')finish(true)}", "{const p=me();if(p&&(!benvar||eskiMac!==H.mid)){p.x=p.gx;p.z=p.gz;gir(p);bank.play('whistle2',{vol:.45,jitter:0})}else if(was!==M.st&&M.st==='kick'&&p)ctx.warp(p.gx+O.x,p.gz+O.z,-TEAMS[p.team].dir*pi/2)}if(was!==M.st){if(M.st==='kick')F.place(CX,CZ);if(M.st==='end')finish(true)}"],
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
    ["M.away=0;st.run=null;close();if(!/fist/.test(bag.heldEntry().kind)){const i=bag.find?.('fist')??0;bag.select(max(0,i),true)}\n", "st.run=null;gir()\n"],
    ["p.hold=0;p.nx=undefined;if(p.me)", "p.hold=0;p.nx=undefined;p.gx=r2(p.x);p.gz=r2(p.z);if(p.me)"],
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
GONENCIYIZ_CANLI.oyun={skins:()=>GS.skins,skate,heldModel,T}
GONENCIYIZ_PVP.oyun={T,P,GUNS,chaos,bank,scene,cam,fight,life,scores,heldModel,notify,crossHit,hurtPlayer,yaw:()=>yaw,garden:()=>!!garden,arkadaslar:()=>team.arkadaslar()}
`,
};
