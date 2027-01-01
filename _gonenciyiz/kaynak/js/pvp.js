
import {dk,dokunmatik} from './dokun.js'
import * as T from './three.js'
import {net} from './net.js'
import {itemIDs,kinds,weaponStats} from './items.js'
import {GUNS,reloadTime} from './guns.js'
import {LOOKS} from './wardrobe.js'
import {assetURL} from './assets.js'
// ═══════════════ v20 PvP ═══════════════
// Odada serbest dövüş ve dört maç türü. Vuruşu atan oyuncu bulur, canı vurulan oyuncu düşer; maçı ve botları odayı kuran yürütür.
// Tek başına da oynanır: yerel oda + botlar.
const {sin,cos,abs,min,max,hypot,atan2,floor,ceil,round,random:rnd,PI:pi}=Math,clamp=(v,a,b)=>v<a?a:v>b?b:v,pick=a=>a[floor(rnd()*a.length)],esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
const CAT={t:.85,r:.9,m:.78,a:.56,s:.62,k:1.2},CAP=80,DG=g=>g?.5:.7,TEAMS=[['Turuncu','#ff7a2a'],['Mavi','#4aa0ff']]
export const MODES=[['tek','Herkes tek','İlk 20 öldürmeye ulaşan kazanır.',20,6],['takim','Takım savaşı','Turuncu ve Mavi. İlk 30.',30,8],['son','Son kalan','Tek can, daralan alan.',1,5],['bomba','Sıcak bomba','Bomba kimdeyse o patlar. Dokun ya da fırlat, başkasına geçsin.',1,10],['yaris','Silah yarışı','Her öldürme yeni silah. Son silah tava.',0,10]]
export const MAPS=[['arena','Arena','Taş salon, orta yükselti'],['orman','Orman','Kamp çevresi, açık alan'],['teras','Teras','Kartal, yalnız yakın dövüş']]
export const SETS=[['karma','Karışık',['g_a1','g_t3','paslikilic']],['yakin','Yakın dövüş',['paslikilic','iskbalta','sopa']],['nisanci','Nişancı',['g_k1','g_t1','paslikilic']],['pompali','Pompalı',['g_s2','g_t2','sopa']],['patlayici','Patlayıcı',['s_roket','s_sekme','b_el']],['cilgin','Çılgın',['s_alev','s_dondur','s_simsek','s_testere']],['sans','Şansına',null]]
const tekCan=m=>m==='son'||m==='bomba'
const SUB={karma:'Tüfek, tabanca, kılıç',yakin:'Kılıç, balta, sopa',nisanci:'Uzun menzil',pompali:'Kısa menzil',patlayici:'Roket, sekme, el bombası',cilgin:'Alev, buz, şimşek, testere',sans:'Her doğuşta başka'}
const LADDER=['g_a1','g_m1','g_s1','g_a3','g_k1','g_r1','s_yay','g_s4','s_roket','s_doner','g_t2','s_testere','iskbalta','kopuk','tava'],LUCK=['g_a2','g_a4','g_m2','g_m3','g_m4','g_s1','g_s3','g_r1','g_k2','g_a3'],PADG=['g_k3','g_s4','g_a3','g_k1','g_m2','kralkilic']
const NAMES=['Cemil Abi','Kapıcı Rıza','Selin','Hayri Dayı','Nermin','Tuncay','Ece','Bakkal Nuri','Deniz','Kaptan','Yasemin','Zeki']
export function makePvp(ctx){
 let shift=0,upT=0,bodyOn=false // duraklatınca maç saati de durur (yalnız botlarla oynarken)
 const {bank,chaos,fight,P,bag,team,scores,notify}=ctx,G=()=>ctx.G,now=()=>performance.now()-shift,coins=n=>{try{ctx.account().coins(n)?.catch?.(()=>{})}catch{}}
 const S={free:true,shield:0,by:null,ks:0,lastK:0,frozen:false,spec:null,specAt:0,stash:false,out:0,dmg:new Map()};let M=null,bots=[],MAP=null,padM=[]
 const me=()=>net.pid,mine=()=>M?.pl[me()],live=()=>M?.st==='live'&&!!mine(),inM=()=>!!mine(),mateOf=pid=>!!(M?.team&&mine()&&M.pl[pid]&&M.pl[pid].t===mine().t&&pid!==me())
 const nameOf=pid=>pid===me()?ctx.name():M?.pl[pid]?.n||team.peers.get(pid)?.name||'Oyuncu'
 const can=pid=>{if(M?.mode==='bomba'&&inM())return false;if(ctx.raidOn?.()||!net.mode||!fight.hp||S.frozen)return false;const a=inM(),b=!!M?.pl[pid]&&!M.pl[pid].gone;if(a||b)return a&&b&&M.st==='live'&&!mateOf(pid);return S.free}
 // ═════ arayüz
 const el=(id,h='')=>{const d=document.createElement('div');d.id=id;d.innerHTML=h;document.body.append(d);return d}
 const top=el('pvTop','<div class="pvT"></div><div class="pvS"></div>'),feed=el('pvFeed'),big=el('pvBig'),dirs=el('pvDir'),board=el('pvBoard'),panel=el('pvPanel'),low=el('pvLow');let open=false,showB=false
 const say=(t,s='',ms=1600,cls='')=>{big.innerHTML=`<b>${t}</b><span>${s}</span>`;big.className='on '+cls;clearTimeout(say.t);say.t=setTimeout(()=>big.className='',ms)}
 const img=k=>k&&kinds[k]&&k!=='fist'&&k!=='gear'?`<img alt="" src="${assetURL('thumbs/item-'+k+'.webp')}">`:'<i class="yum">yumruk</i>'
 const colOf=pid=>M?.team&&M.pl[pid]?TEAMS[M.pl[pid].t][1]:pid===me()?'#d4ff1e':'#ffffff'
 function kill(by,to,k,h){const d=document.createElement('div');d.className='kf'+(by===me()||to===me()?' me':'');d.innerHTML=(by&&by!==to?`<b style="color:${colOf(by)}">${esc(nameOf(by))}</b>`:'')+(by&&by!==to||k==='b_kara'?img(k):'<i class="yum">düştü</i>')+(h?'<em>kafa</em>':'')+`<b style="color:${colOf(to)}">${esc(nameOf(to))}</b>`;feed.prepend(d);while(feed.children.length>5)feed.lastChild.remove();setTimeout(()=>d.remove(),6000)}
 function hitDir(dx,dz){const d=document.createElement('i');d.a=atan2(dx,dz);d.t=1.1;dirs.append(d);if(dirs.children.length>6)dirs.firstChild.remove()}
 // ═════ hedef bulma
 const near=q=>q.vis&&q.actor.object.visible&&(q.x?.h??q.combat?.hp??100)>0
 const PART=[[1.63,.17,1],[1.32,.25,0],[1.02,.24,0],[.62,.2,0],[.25,.18,0]]
 function cast(o,d,m){if(!net.mode)return null;let r=null;for(const q of team.peers.values()){if(!near(q)||!can(q.pid))continue;const p=q.actor.object.position,s=q.pose[24]||1,low_=q.x?.sw?-.9:q.pose[20]>0?-1:q.x?.eg?-.65:0;for(const [y,R,h] of PART){const x=p.x-o.x,yy=p.y+(y+(low_&&y>.7?low_:0))*s-o.y,z=p.z-o.z,t=x*d.x+yy*d.y+z*d.z;if(t<0||t>m)continue;const e=x*x+yy*yy+z*z-t*t,k=R*s;if(e<k*k){const D=t-Math.sqrt(k*k-e);if(!r||D<r.D)r={D,q,h}}}}if(!r)return null;const q=r.q;q.hh||(q.hh=(n,v)=>shot(q,n,v,1),q.hb=(n,v)=>shot(q,n,v,0));return {D:r.D,hit:r.h?q.hh:q.hb}}
 const shot=(q,n,v,h)=>{const k=bag.heldEntry().kind,g=GUNS[k];strike(q,n*(CAT[g?.cat]||.7)*(h?g?.pel>1?1.25:1.8:1),v,k,h,{gun:1})}
 function strike(q,n,v,k,h=0,o={}){if(!can(q.pid))return false;n=min(CAP,round(n*DG(o.gun)));if(n<1)return false;const p=q.actor.object.position,c=h?'#ffe08a':'#ff5a4a';chaos.floatText('-'+n,p.x,p.y+2.05,p.z,!!h);for(let i=0;i<(o.gun?9:16);i++)chaos.bits.emit(p.x,p.y+(h?1.65:1.2),p.z,(rnd()-.5)*2.6+v.x*2,rnd()*2.4,(rnd()-.5)*2.6+v.z*2,{color:i%3?c:'#ffffff',s:.035,life:.6,g:8,d:.6});ctx.cross(!!h);net.send('hit',{n,x:+v.x.toFixed(2),z:+v.z.toFixed(2),k,h,g:o.gun||0,w:o.heavy||0},q.pid);return true}
 function melee(P0,yaw,reach,n,k,heavy){if(!net.mode)return false;let any=false;for(const q of team.peers.values()){if(!near(q)||!can(q.pid))continue;const p=q.actor.object.position,dx=p.x-P0.x,dz=p.z-P0.z,l=hypot(dx,dz)||1;if(l>reach+.4||abs(p.y-P0.y)>1.7||l>.7&&-dx*sin(yaw)-dz*cos(yaw)<l*.5)continue;if(!sight(P0.x,P0.y+1.3,P0.z,p.x,p.y+1.2,p.z))continue;any=strike(q,n,{x:dx/l,z:dz/l},k,0,{heavy:heavy?1:0})||any}return any}
 function blast(x,z,R=5,n=60,k='fisek'){if(!net.mode)return;for(const q of team.peers.values()){if(!near(q))continue;const p=q.actor.object.position,d=hypot(p.x-x,p.z-z);if(d<R)strike(q,n*(1-d/R),{x:(p.x-x)/(d||1),z:(p.z-z)/(d||1)},k,0,{heavy:1})}}
 const sight=(x,y,z,a,b,c)=>{if(ctx.duman?.(x,y,z,a,b,c))return false;if(!ctx.garden())return true;const d=hypot(a-x,b-y,c-z),n=ceil(d/.4);for(let i=1;i<n;i++){const t=i/n;if(G().solidAt(x+(a-x)*t,y+(b-y)*t,z+(c-z)*t))return false}return true}
 // ═════ vurulma: canı sahibi düşürür
 net.on('hit',(d,from,to)=>{if(to&&to!==me()){const q=bots.find(q=>q.pid===to);if(q)botHurt(q,from,d);return}take(d,from)})
 function take(d,from,cap=CAP){if(!fight.hp||now()<S.shield||M?.mode==='bomba'&&inM())return;const a=inM(),f=!!M?.pl[from];if(a!==f||a&&(M.st!=='live'||mateOf(from))||!a&&!S.free)return;const n=ctx.hurt(clamp(+d.n||0,0,cap),{x:+d.x||0,z:+d.z||0},{who:nameOf(from),gun:d.g,heavy:d.w,match:a});hitDir(-(d.x||0),-(d.z||0));if(!n)return;S.dmg.set(from,{n:(S.dmg.get(from)?.n||0)+n,t:now()});if(!fight.hp)died(from,d.k,d.h)}
 function died(by,k,h){let as=null;for(const [p,q] of S.dmg)if(p!==by&&q.n>=30&&now()-q.t<12000)as=p;S.dmg.clear();S.by=by;S.byK=k;S.dead=now();S.ks=0;const d={by,k,h:h?1:0,as};net.send('die',d);onDie(d,me())}
 // kendi kendine ölüm (düşme, alan dışı)
 function fell(){if(net.mode&&(!S.dead||now()-S.dead>1500)){const r=[...S.dmg].filter(([,q])=>now()-q.t<6000).sort((a,b)=>b[1].t-a[1].t)[0];died(r?r[0]:null,r?'fist':null,0)}}
 net.on('die',(d,from)=>onDie(d,from))
 function onDie(d,to){kill(d.by,to,d.k,d.h);const q=team.peers.get(to);if(q?.actor.object.visible)bank.play('bodyfall',{vol:.4,delay:.3})
  if(d.by===me()&&to!==me()){S.ks=now()-S.lastK<4500?S.ks+1:1;S.lastK=now();scores.stat('pvpKill');scores.stat('kill');bank.play('ui_confirmation_002',{vol:.5,rate:1+S.ks*.08});say(['','Vuruldu','İkili','Üçlü','Dörtlü','Durdurulamaz'][min(5,S.ks)],esc(nameOf(to)),1300,'kill');coins(inM()?4:6)}
  if(d.by&&d.as===me())notify('Asist · '+nameOf(to),1100);if(to===me()){scores.stat('pvpDeath')}
  if(net.host&&M?.st==='live')score(d,to)}
 // ═════ maç: kuran yürütür
 function score(d,to){const v=M.pl[to],k=M.pl[d.by];if(!v)return;v.d++;if(k&&d.by!==to&&!(M.team&&k.t===v.t)){k.k++;if(M.team)M.ts[k.t]++;if(M.mode==='yaris'){k.lv++;if(k.lv>=LADDER.length)return finish(d.by);if(['tava','iskbalta'].includes(d.k)&&v.lv>0)v.lv--}}if(M.pl[d.as])M.pl[d.as].a++
  if(tekCan(M.mode)){v.out=1;const L=Object.entries(M.pl).filter(([,p])=>!p.out&&!p.gone);v.out=L.length+1;if(L.length<=1){push();return finish(L[0]?.[0])}}
  if(M.mode==='tek'&&k&&k.k>=M.lim)return finish(d.by);if(M.mode==='takim'&&k&&M.ts[k.t]>=M.lim)return finish(null,k.t);push()}
 const push=()=>{net.send('mstate',pack());apply(pack())},pack=()=>({id:M.id,mode:M.mode,map:M.map,set:M.set,team:M.team,lim:M.lim,st:M.st,t:+M.t.toFixed(1),T:M.T,ts:M.ts,pl:M.pl,win:M.win,wt:M.wt,ring:M.ring,pads:M.pads,bom:M.bom||0})
 function order(){return Object.entries(M.pl).sort((a,b)=>tekCan(M.mode)?(a[1].out||0)-(b[1].out||0)||b[1].k-a[1].k:M.mode==='yaris'?b[1].lv-a[1].lv||a[1].d-b[1].d:b[1].k-a[1].k||a[1].d-b[1].d)}
 function start(c){if(!net.host)return notify('Maç başlatılamadı, tekrar dene.');const m=MODES.find(q=>q[0]===c.mode);if(!m)return;if(ctx.raidOn?.())return notify('Önce mahzen seferini bitir.');clearBots();const pl={},all=[...net.room().players.values()].filter(p=>!p.bot);M={id:floor(rnd()*1e9),mode:c.mode,map:c.map,set:c.map==='teras'?'yakin':c.set,team:c.mode==='takim',lim:c.lim||m[3],st:'bekle',t:25,T:(c.min||m[4])*60,ts:[0,0],pl,win:null,wt:null,ring:null,pads:[],ready:new Set()}
  all.forEach((p,i)=>pl[p.pid]={n:p.name,t:i%2,k:0,d:0,a:0,lv:0});const n=clamp(c.bots??0,0,11),nm=[...NAMES].sort(()=>rnd()-.5);for(let i=0;i<n;i++){const pid='bot'+i+M.id.toString(36),t=(all.length+i)%2;pl[pid]={n:nm[i%nm.length],t,k:0,d:0,a:0,lv:0,bot:1};bots.push(mkBot(pid,nm[i%nm.length],t,c.skill??1))}
  if(Object.keys(pl).length<2){M=null;clearBots();return notify('En az iki kişi gerekir. Bot ekle ya da arkadaşını çağır.')}
  net.send('mstart',pack());enter(pack())}
 net.on('mstart',d=>{if(net.host)return;if(GONENCIYIZ_ORTAK.oyunda()&&!inM()){if(d.pl[me()])net.send('mleave',1);return invite(!tekCan(d.mode))}S.ayrildi=0;enter(d)});net.on('mstate',d=>{if(!net.host)apply(d)});net.on('mready',(d,from)=>{if(net.host&&M)M.ready?.add(from)})
 net.on('_geri',(d,pid)=>{if(net.host&&M?.pl[pid]&&!M.pl[pid].gone)net.send('mstate',pack(),pid)});net.on('_kopuk',v=>notify(v?'Bağlantı koptu, yeniden bağlanıyor…':'Bağlantı geri geldi.',v?6000:1600))
 net.on('_left',pid=>{if(net.host&&M?.pl[pid]){M.pl[pid].gone=1;const L=Object.entries(M.pl).filter(([,p])=>!p.gone&&!p.out);if(M.st!=='son_'&&L.length<=1&&M.st!=='bitti')finish(L[0]?.[0]);else push()}})
 net.on('_closed',()=>quit(true));net.on('mleave',(d,from)=>{if(net.host&&M?.pl[from]){M.pl[from].gone=1;M.pl[from].out=99;const L=Object.entries(M.pl).filter(([,p])=>!p.gone&&!p.out);if(L.length<=1&&M.st!=='bitti')finish(L[0]?.[0]);else push()}})
 net.on('mask',(d,from)=>{if(net.host&&M&&M.st!=='bitti'&&!tekCan(M.mode)&&(!M.pl[from]||M.pl[from].gone)){const c=[0,1].map(t=>Object.values(M.pl).filter(p=>p.t===t&&!p.gone).length);M.pl[from]={n:nameOf(from),t:c[0]<=c[1]?0:1,k:0,d:0,a:0,lv:0};net.send('mstart',pack(),from);push()}})
 net.on('free',v=>{S.free=!!v;notify(v?'Serbest dövüş açık.':'Serbest dövüş kapalı.',1600)});net.on('hi',(d,from)=>{if(net.host){net.send('free0',S.free,from);if(M&&M.st!=='bitti'&&!tekCan(M.mode))net.send('mopen',{mode:M.mode},from)}});net.on('free0',v=>{S.free=!!v});const invite=v=>{v=v?1:0;if(v===(S.invite||0))return;S.invite=v;if(open)draw()};net.on('mopen',d=>{invite(d);if(d&&!inM())notify('Maç sürüyor. Q · PvP ile katıl.',3200)})
 function finish(win,wt=null){if(!M||M.st==='bitti')return;M.st='bitti';M.t=14;M.win=win||null;M.wt=wt;if(M.mode==='takim'&&wt===null)M.wt=M.ts[0]===M.ts[1]?null:M.ts[0]>M.ts[1]?0:1;push()}
 let busy=false
 async function enter(d){ // herkes: haritaya geç, silahlan, hazır de
  close();showB=false;S.lastSt='';S.dmg.clear();S.by=null;S.spec=null;S.out=0;const old=M;M={...(net.host?old:{}),...d};if(!M.pl[me()]&&!net.host)return;busy=true;S.in=true;S.frozen=true;S.shield=now()+30000
  const id=M.id;try{await ctx.go(M.map);if(M?.id!==id){if(!M)ctx.home();return}MAP=maps(M.map);if(!S.stash){bag.stash();S.stash=true}arm();place();fight.hp=100;if(net.host){padsInit();for(const b of bots)botSpawn(b);M.ready.add(me())}else net.send('mready',1)}catch(e){console.error('maç',e);notify('Harita açılamadı.')}finally{busy=false}}
 function apply(d){const was=M?.st,ol=mine()?.lv;if(!net.host){if(!M||M.id!==d.id){const yok=!d.pl[me()]||d.pl[me()].gone||S.ayrildi===d.id;if(yok||d.st==='bitti'){if(yok)invite(d.st!=='bitti'&&!tekCan(d.mode));return}return enter(d)}Object.assign(M,d)}if(!M||!mine())return;if(was!==M.st||S.lastSt!==M.st){S.lastSt=M.st;if(M.st==='say'){S.frozen=true}if(M.st==='live'){S.frozen=false;S.shield=now()+1500;bank.play('whistle2',{vol:.45,jitter:0});say('Başla','',900)}if(M.st==='bitti')over()}
  if(M.mode==='yaris'&&ol!==undefined&&mine().lv!==ol){S.lvT=.2}padsDraw();if(showB||M.st==='bitti')drawBoard()}
 function over(){S.frozen=true;showB=true;drawBoard();const L=order(),i=L.findIndex(q=>q[0]===me()),w=M.wt!==null?mine().t===M.wt:M.win===me();big.className='';bank.play(w?'jingles_PIZZA00':'jingles_NES04',{vol:.45});scores.submit('pvp',mine().k,mine().k);if(w){scores.stat('pvpWin');scores.stat('win')}coins(10+mine().k*3+(w?40:0));if(!fight.hp){fight.hp=100}}
 // Maçı yürüten çıkınca maç bitmez: kalan bir oyuncuya geçer
 const kalan=pl=>Object.entries(pl).find(([p,q])=>p!==me()&&!q.bot&&!q.gone&&net.room()?.players.has(p))?.[0]
 async function quit(silent){if(!M||S.devir)return
  if(!silent&&net.mode==='host'&&M.st!=='bitti'&&inM()){const c=kalan(M.pl),id=M.id;if(c){S.devir=true;await net.devret(c);S.devir=false;if(M?.id!==id)return}}
  const was=S.in||inM();S.in=false;S.ayrildi=net.host?0:M.id;if(!silent&&net.mode){if(net.host){net.send('mopen',0);for(const p of Object.keys(M.pl))if(p!==me()&&!M.pl[p].bot)net.send('mend',1,p)}else net.send('mleave',1)}M=null;clearBots();S.frozen=false;S.spec=null;S.shield=0;showB=false;board.className='';low.className='';for(const p of padM)p.g.visible=false;if(S.stash){bag.unstash();S.stash=false}if(was)ctx.home();MAP=null;if(team.solo())team.leave()}
 net.on('mend',()=>{if(M)quit(true);invite(0)})
 net.on('_yonetici',()=>{if(!net.host){bots=[];return}
  const R=net.room();if(M&&inM()&&!M.pl[me()].gone){M.ready=new Set(Object.keys(M.pl));tick=0
   bots=Object.entries(M.pl).filter(([,p])=>p.bot&&!p.gone).map(([pid,p])=>{const r=R.players.get(pid),q=team.peers.get(pid),o=q?.pose||r?.pose,b=mkBot(pid,p.n,p.t,C.skill??1,r?.appearance);if(o)Object.assign(b,{x:o[0],y:o[1],z:o[2],yaw:o[3]});b.hp=q?.x?.h??100;b.as=new Map();b.dead=b.hp>0?0:2;botGun(b);return b})
   if(MAP)push();return}
  for(const pid of [...R.players.keys()])if(/^bot/.test(pid)){R.players.delete(pid);net.emit('_left',pid)}
  if(M||S.invite){M=null;net.send('mend',1);net.send('mopen',0);invite(0)}})
 // ═════ silah
 const ladder=()=>LADDER[min(LADDER.length-1,mine()?.lv||0)]
 function arm(keep){const s=M.mode==='bomba'?['fist']:M.mode==='yaris'?[ladder(),'paslikilic']:M.set==='sans'?[pick(LUCK),pick(['g_t1','g_t2','g_t4','g_r2']),'sopa']:SETS.find(q=>q[0]===M.set)[2];bag.arm(s);ctx.ammoReset()}
 // ═════ haritalar
 const cache={};function maps(id){if(cache[id])return cache[id];const g=G();let m
  if(id==='arena'){const z=g.arena;m={y:(x,v,py)=>g.y(x,v,py),pass:(x,v)=>{const y=z.y(x-z.wx,v-z.wz,9);return z.free(x-z.wx,v-z.wz,.36,y)?y:null},x0:z.wx,z0:z.wz,nx:44,nz:44,spawns:z.spawns.map(([x,v])=>[x+z.wx,v+z.wz]),pads:z.pads.map(([k,x,v])=>[k,x+z.wx,v+z.wz]),c:[z.wx+22,z.wz+22],R:33,zone:'arena'}}
  else if(id==='orman'){const K=g.F.POI.kamp,cx=K.x+1000,cz=K.z+1000,R=44,ok=(x,v)=>g.ok(x,v,g.y(x,v,0));const sp=[];for(let i=0;i<22;i++){const a=i/22*2*pi;for(const r of [37,33,29])if(ok(cx+cos(a)*r,cz+sin(a)*r)){sp.push([cx+cos(a)*r,cz+sin(a)*r]);break}}const spot=(a,r)=>{for(let i=0;i<40;i++){const x=cx+cos(a+i*.05)*(r+i*.1),v=cz+sin(a+i*.05)*(r+i*.1);if(ok(x,v))return [x,v]}return [cx,cz]};m={y:(x,v,py)=>g.y(x,v,py),pass:(x,v)=>hypot(x-cx,v-cz)<R-1&&ok(x,v)&&ok(x+.3,v)&&ok(x-.3,v)&&ok(x,v+.3)&&ok(x,v-.3)?g.y(x,v,0):null,x0:cx-R,z0:cz-R,nx:R*2,nz:R*2,spawns:sp,pads:[['silah',...spot(.4,7)],['can',...spot(1.6,20)],['can',...spot(4.2,20)],['silah',...spot(2.9,24)],['silah',...spot(5.6,25)]],c:[cx,cz],R,zone:'',ring:R}}
  else{const ok=ctx.okK;const sp=[];for(let i=0;i<400&&sp.length<12;i++){const x=-8.4+rnd()*16.8,v=-9.8+rnd()*8.4;if(ok(x,v)&&sp.every(q=>hypot(q[0]-x,q[1]-v)>2.2))sp.push([x,v])}m={y:()=>0,pass:(x,v)=>v<-.6&&ok(x,v)?0:null,x0:-10,z0:-12,nx:20,nz:12,spawns:sp,pads:[['can',...(sp[0]||[0,-5])]],c:[0,-5],R:12,zone:''}}
  m.nav=nav(m);return cache[id]=m}
 function nav(m){const N=m.nx*m.nz,H=new Float32Array(N).fill(NaN);for(let j=0;j<m.nz;j++)for(let i=0;i<m.nx;i++){const y=m.pass(m.x0+i+.5,m.z0+j+.5);if(y!==null)H[j*m.nx+i]=y}const id=(x,v)=>{const i=floor(x-m.x0),j=floor(v-m.z0);return i<0||j<0||i>=m.nx||j>=m.nz?-1:j*m.nx+i},snap=(x,v)=>{const c=id(x,v);if(c>=0&&H[c]===H[c])return c;let b=-1,bd=99;for(let a=-2;a<3;a++)for(let e=-2;e<3;e++){const k=id(x+a,v+e);if(k>=0&&H[k]===H[k]){const d=hypot(a,e);if(d<bd){bd=d;b=k}}}return b},Q=new Int32Array(N),step=(a,b)=>H[b]===H[b]&&abs(H[a]-H[b])<.7
  const nb=k=>{const i=k%m.nx;return [i>0?k-1:-1,i<m.nx-1?k+1:-1,k>=m.nx?k-m.nx:-1,k<N-m.nx?k+m.nx:-1]}
  return {H,snap,id,free:(x,v)=>{const k=id(x,v);return k>=0&&H[k]===H[k]},flood(x,v){const g=snap(x,v),d=new Uint16Array(N).fill(65535);if(g<0)return d;let h=0,t=0;Q[t++]=g;d[g]=0;while(h<t){const c=Q[h++];for(const k of nb(c))if(k>=0&&d[k]===65535&&step(c,k)){d[k]=d[c]+1;Q[t++]=k}}return d},
   next(d,x,v){const c=snap(x,v);if(c<0)return null;let b=c;const i=c%m.nx,j=floor(c/m.nx);for(let a=-1;a<2;a++)for(let e=-1;e<2;e++){const I=i+a,J=j+e;if(I<0||J<0||I>=m.nx||J>=m.nz||!a&&!e)continue;const k=J*m.nx+I;if(!step(c,k)||a&&e&&(!step(c,j*m.nx+I)||!step(c,J*m.nx+i)))continue;if(d[k]<d[b])b=k}if(b===c)return null;return [m.x0+b%m.nx+.5,m.z0+floor(b/m.nx)+.5]}}}
 const foes=pid=>{const L=[];for(const [p,q] of Object.entries(M.pl)){if(p===pid||q.gone||q.out||M.team&&q.t===M.pl[pid].t)continue;const s=whereIs(p);if(s&&s.hp>0)L.push(s)}return L}
 const whereIs=pid=>{if(pid===me())return {pid,x:P.x,y:P.y,z:P.z,hp:fight.hp,sp:ctx.pace(),shield:now()<S.shield};const b=bots.find(q=>q.pid===pid);if(b)return {pid,x:b.x,y:b.y,z:b.z,hp:b.hp,sp:b.v,shield:b.t<b.shield};const q=team.peers.get(pid);return q&&{pid,x:q.pose[0],y:q.pose[1],z:q.pose[2],hp:q.x?.h??100,sp:q.pose[4]}}
 function spot(pid){const L=foes(pid),R=M.ring?M.ring[2]*.85:1e9;let b=null;for(const s of MAP.spawns){if(M.ring&&hypot(s[0]-M.ring[0],s[1]-M.ring[1])>R)continue;const d=min(60,...L.map(q=>hypot(q.x-s[0],q.z-s[1]))),v=d+rnd()*9-((M.sp?.[s]||0)>now()?25:0);if(!b||v>b.v)b={v,s}}const s=b?.s||MAP.spawns[0];(M.sp=M.sp||{})[s]=now()+2500;return s}
 function place(){const pl=Object.keys(M.pl).sort(),i=pl.indexOf(me()),s=M.st==='live'?spot(me()):MAP.spawns[(i*(M.team?1:5)+M.id)%MAP.spawns.length];ctx.warp(s[0],s[1],atan2(s[0]-MAP.c[0],s[1]-MAP.c[1]));S.shield=now()+(M.st==='live'?2200:30000)}
 // ═════ yer ganimeti
 function padsInit(){M.pads=MAP.pads.map(([k])=>({k,g:k==='silah'?pick(PADG):null,on:M.map!=='teras'||k==='can',t:0}));if(M.mode==='bomba')for(const p of M.pads)p.on=false,p.no=1;if(M.mode==='yaris'||M.set==='yakin'||M.set==='nisanci')for(const p of M.pads)if(p.k==='silah')p.on=false,p.no=1}
 function padsDraw(){if(!M?.pads?.length||!MAP)return;MAP.pads.forEach(([k,x,v],i)=>{const q=M.pads[i];if(!q)return;const key=k==='can'?'iksir':q.g;let p=padM[i];if(!p){p=padM[i]={g:new T.Group(),k:''};const r=new T.Mesh(new T.RingGeometry(.42,.52,32),new T.MeshBasicMaterial({color:'#ffffff',side:T.DoubleSide,transparent:true,opacity:.8,depthWrite:false}));r.rotation.x=-pi/2;r.position.y=.04;p.r=r;p.m=new T.Group();p.m.position.y=.95;p.g.add(r,p.m);ctx.scene.add(p.g)}if(p.k!==key){p.k=key;p.m.clear();if(key){const o=new T.Group();ctx.model(key,o);o.scale.setScalar(key==='iksir'?2.6:1.25);p.m.add(o)}p.r.material.color.set(k==='can'?'#ff5a6a':'#ffd23f')}p.g.position.set(x,MAP.y(x,v,9),v);p.m.visible=q.on;p.r.material.opacity=q.on?.85:.18;p.g.visible=!q.no;p.on=q.on})}
 function padTake(i,pid){const q=M?.pads[i];if(!q?.on||M.st!=='live')return;q.on=false;q.t=q.k==='can'?16:24;net.send('pad',{i,by:pid,g:q.g});padGot({i,by:pid,g:q.g});if(q.k==='silah')q.g=pick(PADG);push()}
 net.on('pick',(d,from)=>{if(net.host&&M)padTake(d.i,from)});net.on('pad',d=>padGot(d))
 function padGot(d){if(padM[d.i])padM[d.i].m.visible=false;const b=bots.find(q=>q.pid===d.by);if(b){if(!d.g||M.pads[d.i].k==='can')b.hp=min(100,b.hp+60);return}if(d.by!==me())return;if(MAP.pads[d.i][0]==='can'){fight.hp=min(100,fight.hp+60);bank.play('ui_confirmation_001',{vol:.4});chaos.floatText('+60 can',P.x,P.y+2.1,P.z)}else{bag.armExtra(d.g);ctx.ammoReset(d.g);bank.play('reload',{vol:.6});notify(kinds[d.g].name,1400)}}
 // ═════ botlar
 const SK=[{e:.085,r:.75,d:.5,n:'Kolay'},{e:.05,r:.42,d:.72,n:'Orta'},{e:.027,r:.24,d:.95,n:'Zor'}]
 function mkBot(pid,n,t,sk,ap){const f=rnd()<.4,L=structuredClone(pick(LOOKS.slice(0,-1))[2]),v2={body:f?'Female':'Male',...L,hair:f?pick(['dalgali','Long','kut','atkuyrugu']):pick(['dagin','fade','geriye','kivircik','perdeli']),beard:!f&&rnd()<.4?'kisa':'',skin:pick(['light','tan','olive','brown'])};if(M.team)v2.colors={...(v2.colors||{}),top:TEAMS[t][1],outer:TEAMS[t][1]};const b={pid,n,tm:t,sk:SK[sk],x:0,y:0,z:0,yaw:0,pitch:0,v:0,hp:0,t:0,k:'g_a1',mag:30,rl:0,cd:0,see:0,tg:null,re:0,fl:null,sd:rnd()<.5?1:-1,sT:0,s:0,combo:1,dur:.4,hu:0,back:0,shield:0,kx:0,kz:0,vy:0,rlx:null,burst:0};net.room().players.set(pid,{pid,name:n,coat:t?2:0,appearance:ap||{v2},pose:pose(b),hp:100,gear:0,hurt:0,seen:Date.now(),bot:true,token:'',parcels:[]});return b}
 const pose=b=>[b.x,b.y,b.z,b.yaw,b.v,b.vy,0,0,M?.map==='teras'?0:1,0,0,0,0,1,0,itemIDs.indexOf(b.k),1,0,b.combo,b.dur,0,0,1,0,1,0].map(v=>round(v*100)/100)
 function clearBots(){for(const b of bots){net.room()?.players.delete(b.pid);net.room()?.fast.delete(b.pid);net.emit('_left',b.pid)}bots=[];if(net.host)team.sync()}
 const botGun=b=>{const s=M.mode==='yaris'?LADDER[min(LADDER.length-1,M.pl[b.pid].lv)]:M.set==='sans'?pick(LUCK):SETS.find(q=>q[0]===M.set)[2][0];b.k=s==='kopuk'?'g_t4':GUNS[s]?.ozel?'g_m1':s;b.mag=GUNS[b.k]?.mag||0;b.rl=0}
 function botSpawn(b){const s=spot(b.pid);Object.assign(b,{x:s[0],z:s[1],y:MAP.y(s[0],s[1],9),hp:100,v:0,tg:null,see:0,cd:.4,kx:0,kz:0,vy:0,shield:b.t+1.6,fl:null});b.yaw=atan2(b.x-MAP.c[0],b.z-MAP.c[1]);botGun(b);b.dead=0;b.as=new Map()}
 function botHurt(b,from,d,cap=CAP){if(b.hp<=0||M?.st!=='live'||b.t<b.shield)return;const k=M.pl[from];if(!k||M.team&&k.t===b.tm)return;const n=clamp(d.n,0,cap);b.hp=max(0,b.hp-n);b.hu=now();b.kx+=d.x*(d.w?5:1.2);b.kz+=d.z*(d.w?5:1.2);b.as.set(from,(b.as.get(from)||0)+n);const s=whereIs(from);if(s&&(!b.tg||rnd()<.6)){b.tg=from;b.see=max(b.see,.2)}if(b.hp<=0){b.dead=3.2+rnd();let as=null;for(const [p,q] of b.as)if(p!==from&&q>=30)as=p;const e={by:from,k:d.k,h:d.h?1:0,as};net.send('bdie',{d:e,p:b.pid});onDie(e,b.pid)}}
 // botun ölümü herkese kendi kimliğiyle gider
 net.on('bdie',(e)=>onDie(e.d,e.p))
 function botHit(b,to,n,k,h,dx,dz,w){const d={n:min(CAP,max(1,round(n*DG(GUNS[k])))),x:dx,z:dz,k,h:h?1:0,g:GUNS[k]?1:0,w:w?1:0};if(to===me())take(d,b.pid);else{const q=bots.find(q=>q.pid===to);if(q)botHurt(q,b.pid,d);else net.send('bhit',{d,f:b.pid},to)}}
 net.on('bhit',e=>{if(inM())take(e.d,e.f)})
 function botShoot(b,s,g,dt){const o=[b.x-sin(b.yaw)*.5,b.y+1.42,b.z-cos(b.yaw)*.5],hd=rnd()<.12,ty=s.y+(hd?1.62:1.15),dx=s.x-o[0],dy=ty-o[1],dz=s.z-o[2],L=hypot(dx,dy,dz),er=b.sk.e*(1+min(1.4,(s.sp||0)*.13))*(1+1.2*max(0,1-b.see/1.4))+g.sp;let end=null;for(let i=0;i<min(4,g.pel);i++){const a=(rnd()+rnd()+rnd()-1.5)*er*1.5,e=(rnd()+rnd()+rnd()-1.5)*er*1.2,ox=a*L,oy=e*L;if(!i)end=[o[0]+dx*1.02+cos(b.yaw)*ox,ty+oy,o[2]+dz*1.02-sin(b.yaw)*ox];if(abs(ox)<.27&&oy>(hd?-1.4:-.9)&&oy<(hd?.16:.42)&&!s.shield)botHit(b,s.pid,g.dmg*(g.pel>1?g.pel/4:1)*CAT[g.cat]*b.sk.d*(hd&&abs(ox)<.14?1.7:1),b.k,hd&&abs(ox)<.14,dx/L,dz/L)}b.s=now();b.combo=2;b.dur=.32;const m={k:b.k,o:o.map(r2),e:[end.map(r2)],p:b.pid};net.send('shot',m);seeShot(m)}
 const r2=v=>round(v*100)/100
 function botStep(b,dt){b.t+=dt;if(M.st==='bitti'){b.v=0;return}if(b.hp<=0){b.v=0;if(tekCan(M.mode))return;b.dead-=dt;if(b.dead<=0&&M.st==='live')botSpawn(b);return}if(M.st!=='live'){b.v=0;return}
  if(M.mode==='yaris'){const w_=LADDER[min(LADDER.length-1,M.pl[b.pid].lv)];if(b.lvK!==w_){b.lvK=w_;botGun(b)}}
  const g=GUNS[b.k],W=weaponStats[b.k]||{reach:1.8,dur:.55,power:.8};b.cd-=dt;b.sT-=dt;b.re-=dt;if(b.rl>0){b.rl-=dt;if(b.rl<=0)b.mag=g?.mag||0}
  if(M.mode==='bomba'){b.vis=false;b.tg=null;b.want=1;if(b.re<=0){b.re=.3+rnd()*.2;const o=M.bom,L=foes(b.pid);let gx,gz;if(o?.p===b.pid){let e=null,D=1e9;for(const q of L){const d=hypot(q.x-b.x,q.z-b.z)+(q.pid===o.g&&o.gt>0?20:0);if(d<D){D=d;e=q}}if(e){gx=e.x;gz=e.z}}else if(o){const w=whereIs(o.p);if(w&&hypot(w.x-b.x,w.z-b.z)<11){let D=-1;for(const q of MAP.spawns){const d=hypot(q[0]-w.x,q[1]-w.z)-hypot(q[0]-b.x,q[1]-b.z)*.45+rnd()*3;if(d>D){D=d;gx=q[0];gz=q[1]}}}else b.fl=null}if(gx!==undefined)b.fl=MAP.nav.flood(gx,gz)}}
  // hedef seç: görünen en yakın, yoksa en yakın
  if(M.mode!=='bomba'&&b.re<=0){b.re=.28+rnd()*.15;const L=foes(b.pid);let c=null;for(const s of L){const d=hypot(s.x-b.x,s.z-b.z),v=d<(g?70:14)&&sight(b.x,b.y+1.5,b.z,s.x,s.y+1.3,s.z);const q=d*(v?1:2.4)+(s.pid===b.tg?-4:0);if(!c||q<c.q)c={q,s,v,d}}b.vis=!!c?.v;if(c&&c.s.pid!==b.tg){b.tg=c.s.pid;b.see=0}if(!c)b.tg=null
   let gx=c?.s.x,gz=c?.s.z;if(b.hp<45){let h=null;MAP.pads.forEach(([k,x,v],i)=>{if(k==='can'&&M.pads[i]?.on){const d=hypot(x-b.x,v-b.z);if(d<26&&(!h||d<h.d))h={d,x,v}}});if(h){gx=h.x;gz=h.v;b.want=1}else b.want=0}else b.want=0;if(M.ring&&hypot(b.x-M.ring[0],b.z-M.ring[1])>M.ring[2]-3){gx=M.ring[0];gz=M.ring[1];b.want=1}if(gx!==undefined)b.fl=MAP.nav.flood(gx,gz)}
  const s=b.tg&&whereIs(b.tg);let mx=0,mz=0,sp=4.3
  if(s&&s.hp>0){const dx=s.x-b.x,dz=s.z-b.z,d=hypot(dx,dz)||1,ran=g?{s:7,m:10,a:15,k:26,t:11,r:12}[g.cat]:W.reach*.72,aimY=atan2(-dx,-dz);if(b.vis){b.see+=dt;const da=atan2(sin(aimY-b.yaw),cos(aimY-b.yaw));b.yaw+=da*min(1,dt*(6+6*(1-b.sk.e*8)));b.pitch=-atan2(s.y+1.2-(b.y+1.45),d);if(b.sT<=0){b.sT=.5+rnd()*1.1;b.sd=rnd()<.5?1:-1;b.jump=rnd()<.12}
     if(g){const st=b.want?0:d>ran*1.25?1:d<ran*.55?-1:0;mx=dx/d*st-dz/d*b.sd*.85;mz=dz/d*st+dx/d*b.sd*.85;sp=st?4.2:2.6;if(b.see>b.sk.r&&b.rl<=0&&b.cd<=0&&abs(da)<.25){if(b.mag<=0){b.rl=reloadTime(b.k);b.rlx=[b.k,b.rl*1000,floor(rnd()*1e6)]}else{b.mag--;const auto=g.auto&&++b.burst%6;b.cd=max(60/g.rpm,g.auto?(auto?0:.28+rnd()*.3):.2+rnd()*.22);botShoot(b,s,g,dt)}}}
     else{sp=5.4;if(d>ran){mx=dx/d;mz=dz/d}if(d<W.reach+.25&&b.cd<=0&&b.see>.15){b.combo=b.combo%3+1;b.dur=W.dur;b.s=now();b.cd=W.dur*(1.25+rnd()*.6);const pid=s.pid;setTimeout(()=>{const q=M&&whereIs(pid);if(!q||b.hp<=0||q.hp<=0)return;const ex=q.x-b.x,ez=q.z-b.z,e=hypot(ex,ez)||1;if(e<W.reach+.55&&abs(q.y-b.y)<1.6&&!q.shield)botHit(b,pid,W.power*22*b.sk.d*(b.combo===3?1.35:1),b.k,0,ex/e,ez/e,b.combo===3)},W.dur*430)}}}
   else b.see=max(0,b.see-dt*2)
   if((!b.vis||b.want||!g&&d>2.4)&&b.fl){const n=MAP.nav.next(b.fl,b.x,b.z);if(n){const ex=n[0]-b.x,ez=n[1]-b.z,e=hypot(ex,ez)||1;mx=ex/e;mz=ez/e;sp=M.mode==='bomba'?(M.bom?.p===b.pid?6.1:4.5):b.want?5.4:4.8;if(!b.vis){const w=atan2(-mx,-mz);b.yaw+=atan2(sin(w-b.yaw),cos(w-b.yaw))*min(1,dt*7);b.pitch*=.9;if(g&&b.mag<g.mag*.4&&b.rl<=0){b.rl=reloadTime(b.k);b.rlx=[b.k,b.rl*1000,floor(rnd()*1e6)]}}}}}
  if(b.buz){mx=mz=0;b.see=0;b.cd=max(b.cd,.25)}
  const l=hypot(mx,mz);b.sx=(b.sx||0)+((l?mx/l*sp:0)-(b.sx||0))*min(1,dt*8);b.sz=(b.sz||0)+((l?mz/l*sp:0)-(b.sz||0))*min(1,dt*8);const f=Math.exp(-dt*6);b.kx*=f;b.kz*=f;for(const q of bots)if(q!==b&&q.hp>0){const ex=b.x-q.x,ez=b.z-q.z,e=hypot(ex,ez);if(e<.8&&e>.01){b.sx+=ex/e*(.8-e)*4;b.sz+=ez/e*(.8-e)*4}}
  const nx=b.x+(b.sx+b.kx)*dt,nz=b.z+(b.sz+b.kz)*dt,x0=b.x,z0=b.z,fr=(x,v)=>{const N=MAP.nav,k=N.id(x,v),c=N.snap(b.x,b.z);return k>=0&&N.H[k]===N.H[k]&&abs(N.H[k]-(c>=0?N.H[c]:0))<1.1};if(fr(nx,b.z))b.x=nx;else{b.sT=0;b.sd*=-1}if(fr(b.x,nz))b.z=nz;const gy=MAP.y(b.x,b.z,b.y+.5);if(b.jump&&b.vy===0&&b.y<=gy+.02){b.vy=5.6;b.jump=false}b.vy-=18.9*dt;b.y+=b.vy*dt;if(b.y<=gy||b.vy<=0&&b.y-gy<.35&&b.vy>-1.5){b.y=gy;b.vy=0}b.v=hypot(b.x-x0,b.z-z0)/max(.001,dt)
  MAP.pads.forEach(([k,x,v],i)=>{if(k==='can'&&b.hp<80&&M.pads[i]?.on&&hypot(x-b.x,v-b.z)<1)padTake(i,b.pid)})
  if(M.ring&&hypot(b.x-M.ring[0],b.z-M.ring[1])>M.ring[2]){b.rd=(b.rd||0)+dt;if(b.rd>1){b.rd=0;b.hp=max(0,b.hp-9);if(!b.hp){b.dead=3;net.send('bdie',{d:{by:null},p:b.pid});onDie({by:null},b.pid)}}}}
 let bT=0
 function botsSend(dt){bT-=dt;if(bT>0)return;bT=.1;const t=now();for(const b of bots){const d={t,p:pose(b),x:{h:ceil(b.hp),g:r2(b.pitch),s:b.s,z:MAP?.zone||'',ga:b.vis&&GUNS[b.k]?1:0,rl:b.rl>0?b.rlx:0,hu:b.hu}};const r=net.room()?.players.get(b.pid);if(r){r.pose=d.p;r.hp=b.hp;r.seen=Date.now()}net.room()?.fast.set(b.pid,d);net.emit('_pose',d,b.pid)}}
 // ═════ uzaktaki atış
 net.on('shot',(m,from)=>seeShot({...m,p:m.p||from}))
 function seeShot(m){const g=GUNS[m.k];if(!g)return;const q=team.peers.get(m.p);if(q&&!q.actor.object.visible&&(q.x?.z||'')!==ctx.zone())return;S.ping?.set(m.p,now());const o=m.o,dx=o[0]-P.x,dz=o[2]-P.z,d=hypot(dx,dz);if(d>220)return;const a=atan2(dx,dz)-ctx.yaw(),pan=clamp(sin(a+pi)*-1,-1,1)*min(1,d/6);bank.play(g.snd,{vol:(g.kick>1.5?.95:.7)*max(.05,1-d/170)**2,pan:pan*.8,lowpass:d>30?max(700,9000-d*70):0,jitter:.05});(ctx.garden()?ctx.G.range:ctx.evS())?.remote?.(o,m.e,g)
  for(const e of m.e){const vx=e[0]-o[0],vy=e[1]-o[1],vz=e[2]-o[2],L=hypot(vx,vy,vz)||1,t=clamp(((P.x-o[0])*vx+(P.y+1.5-o[1])*vy+(P.z-o[2])*vz)/(L*L),0,1),k=hypot(o[0]+vx*t-P.x,o[1]+vy*t-P.y-1.5,o[2]+vz*t-P.z);if(k<1.5&&t>.1&&m.p!==me()){bank.play('swing',{vol:.25,rate:2.6});break}}}
 S.ping=new Map()
 const fired=(k,o,e)=>{if(net.mode)net.send('shot',{k,o:[o.x,o.y,o.z].map(r2),e:e.slice(0,3).map(q=>[q.x,q.y,q.z].map(r2))})}
 // fırlatılanlar: başkalarında görünüm, isabeti atan bulur
 const PEB=new T.SphereGeometry(.035,8,6),PEBM=new T.MeshStandardMaterial({color:'#c9b79a',roughness:.8});PEB.userData.ortak=true;const fly=[];net.on('atis',(d,from)=>{if(GONENCIYIZ_ORTAK.atis(d,from))return;const q=team.peers.get(from);if(!q?.actor.object.visible||fly.length>24)return;const g=new T.Group();if(kinds[d.k])ctx.model(d.k,g);else g.add(new T.Mesh(PEB,PEBM));g.position.set(...d.o);ctx.scene.add(g);fly.push({g,v:new T.Vector3(...d.v),t:0,k:d.k});bank.play('swing2',{vol:.3})})
 const thrown=(k,o,v)=>{if(net.mode)net.send('atis',{k,no:GONENCIYIZ_ORTAK.atildi(k),o:[o.x,o.y,o.z].map(r2),v:[v.x,v.y,v.z].map(r2)})}
 const TD={tas:16,dart:9,terlik:14,lobut:20,bowling:42,balon:3,domates:4,muz:2,fisek:12,basketbol:8,konfeti:1}
 function bodies(){if(!team.peers.size)return;for(const e of chaos.bodies){if(!e.thrown||e.sleep||e.dead||e.pv||e.age<.03||e.age>5)continue;const v=e.vel.length();if(v<4.5)continue;for(const q of team.peers.values()){if(!near(q))continue;const p=q.actor.object.position;if(hypot(e.pos.x-p.x,e.pos.z-p.z)<.36+e.r&&e.pos.y>p.y&&e.pos.y<p.y+1.9){e.pv=1;const k=e.kind==='ball'||e.kind==='bball'?'basketbol':e.kind==='pin'?'lobut':e.kind;strike(q,(TD[k]??6)*clamp(v/10,.5,1.5)*(e.pos.y>p.y+1.5?1.5:1),{x:e.vel.x/v,z:e.vel.z/v},k==='tas'?'sapan':k==='dart'?'kopuk':k,e.pos.y>p.y+1.5);e.vel.multiplyScalar(-.3);break}}}}
 // ═════ doğma
 const waitT=()=>M&&inM()?M.mode==='son'?1e9:3000:4000
 const respawnIn=()=>S.dead?max(0,waitT()-(now()-S.dead)):0
 // ölünce true dönerse oyun kendi doğma yerini kullanmaz
 function revive(){S.dead=0;S.by=null;S.spec=null;if(!inM()||!MAP)return false;if(M.st!=='bitti')arm();place();return true}
 const mayRevive=()=>!(inM()&&tekCan(M.mode)&&M.st!=='bitti')&&(!S.dead||respawnIn()<=0)
 // ═════ panel
 const C={mode:'tek',map:'arena',set:'karma',bots:5,skill:1};try{Object.assign(C,JSON.parse(localStorage.getItem('gz-pvp'))||{})}catch{}
 const seg=(k,L)=>`<div class="pvSeg" data-k="${k}">${L.map(([v,n,s])=>`<button type="button" data-v="${v}" class="${String(C[k])===String(v)?'on':''}"><b>${n}</b>${s?`<small>${s}</small>`:''}</button>`).join('')}</div>`
 function draw(){const host=!net.mode||net.host||!(S.invite||M),m=M&&inM(),n=net.mode?[...team.peers.values()].filter(q=>!q.bot).length:0;panel.innerHTML=`<div class="pvBox"><div class="pvH"><h2>PvP</h2><button type="button" data-a="kapat" aria-label="Kapat">×</button></div>`+(m?`<p class="pvInfo">${MODES.find(q=>q[0]===M.mode)[1]} sürüyor.</p><div class="pvAct"><button type="button" class="hot" data-a="kapat">Maça dön</button><button type="button" data-a="cik">${net.host?'Maçı bitir':'Maçtan çık'}</button></div>`:!host?`<p class="pvInfo">Şu an bir maç sürüyor.</p><div class="pvAct">${M||S.invite?'<button type="button" class="hot" data-a="katil">Maça katıl</button>':''}</div>`:
   `<h3>Tür</h3>${seg('mode',MODES)}<div class="pvTwo"><div><h3>Harita</h3>${seg('map',MAPS)}</div><div><h3>Silahlar</h3>${C.mode==='yaris'?'<p class="pvInfo">Merdiven sırası sabit.</p>':C.mode==='bomba'?'<p class="pvInfo">Silah yok, bir bomba var.</p>':C.map==='teras'?'<p class="pvInfo">Terasta yalnız yakın dövüş.</p>':seg('set',SETS.map(q=>[q[0],q[1],SUB[q[0]]]))}</div></div><div class="pvTwo"><div><h3>Bot</h3>${seg('bots',[0,3,5,7,9].map(v=>[v,v]))}</div><div><h3>Zorluk</h3>${seg('skill',SK.map((q,i)=>[i,q.n]))}</div></div><div class="pvAct"><button type="button" class="hot" data-a="baslat">Başlat${n?' · '+(n+1)+' oyuncu':''}</button>${net.mode&&!team.solo()?`<button type="button" data-a="serbest">Serbest dövüş: ${S.free?'açık':'kapalı'}</button>`:`<button type="button" data-a="oda">Arkadaşınla: oda kur</button>`}</div>`)+'</div>'}
 panel.onclick=e=>{if(e.target===panel)return close();const b=e.target.closest('button');if(!b)return;const g=b.closest('.pvSeg');bank.play('ui_click_002',{vol:.4});if(g){const v=b.dataset.v;C[g.dataset.k]=/^\d+$/.test(v)?+v:v;try{localStorage.setItem('gz-pvp',JSON.stringify(C))}catch{}return draw()}const a=b.dataset.a;if(a==='kapat')close();else if(a==='cik'){close();quit()}else if(a==='serbest'){S.free=!S.free;net.send('free',S.free);draw()}else if(a==='oda'){close();team.open()}else if(a==='katil'){close();net.send('mask',1)}else if(a==='baslat')go()}
 async function go(c=C){close();if(ctx.page()!=='play')ctx.launch();try{if(!net.mode){S.free=true;await team.bots()}else await net.yoneticiOl();start(c)}catch(e){notify(e.message||'Başlatılamadı.')}}
 function openP(){if(open)return;open=true;draw();panel.className='on';ctx.unlock()}
 function close(){if(!open)return;open=false;panel.className='';ctx.lock()}
 function drawBoard(){if(!M)return;const L=order(),row=([pid,p],i)=>`<tr class="${pid===me()?'me':''}${p.gone?' gone':''}"><td>${i+1}</td><td style="color:${M.team?TEAMS[p.t][1]:'inherit'}">${esc(p.n)}${p.bot?' <small>bot</small>':''}</td><td>${M.mode==='yaris'?min(LADDER.length,p.lv+1)+'/'+LADDER.length:p.k}</td><td>${p.d}</td><td>${p.a}</td></tr>`;board.innerHTML=`<div class="pvBox"><h2>${M.st==='bitti'?(M.wt!==null?(mine().t===M.wt?'Kazandın':TEAMS[M.wt][0]+' kazandı'):M.win===me()?'Kazandın':M.win?esc(nameOf(M.win))+' kazandı':'Berabere'):MODES.find(q=>q[0]===M.mode)[1]}</h2>${M.team?`<div class="pvTs"><b style="color:${TEAMS[0][1]}">${M.ts[0]}</b><i></i><b style="color:${TEAMS[1][1]}">${M.ts[1]}</b></div>`:''}<table><tr><th></th><th>Oyuncu</th><th>${M.mode==='yaris'?'Silah':'Öldürme'}</th><th>Ölüm</th><th>Asist</th></tr>${(M.team?[...L].sort((a,b)=>a[1].t-b[1].t):L).map(row).join('')}</table>${M.st==='bitti'?dokunmatik?`<div class="pvAct">${net.host?'<button type="button" class="hot" data-k="Enter">Yeniden</button>':''}<button type="button" data-k="Escape">Çık</button></div>`:`<p class="pvInfo">${net.host?'<kbd>Enter</kbd> Yeniden · ':''}<kbd>Esc</kbd> Çık</p>`:''}</div>`}
 board.addEventListener('pointerdown',e=>{const k=e.target.closest('button')?.dataset.k;if(k){e.preventDefault();key({code:k,preventDefault(){}},true)}})
 // ═════ alan çemberi
 const ringM=new T.Mesh(new T.CylinderGeometry(1,1,1,72,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:{value:0},c:{value:new T.Color('#ff4a2a')}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float t;uniform vec3 c;void main(){float a=pow(1.-u.y,1.6)*.55+.35*step(.96,fract(u.x*72.))*(1.-u.y);a*=.75+.25*sin(u.x*90.+t*2.);gl_FragColor=vec4(c*a*.8,1.);}'}));ringM.visible=false;ringM.frustumCulled=false;ctx.scene.add(ringM)
 // ═════ her kare
 let tick=0,hudT=0,hurtT=0,hello=''
 function update(dt){
  {const t=performance.now();if(net.mode==='local'&&M&&upT&&t-upT>300)shift+=t-upT-16;upT=t;const on=!!M&&inM();if(on!==bodyOn)document.body.classList.toggle('mac',bodyOn=on)}
  if(net.mode&&hello!==net.code+net.pid){hello=net.code+net.pid;S.invite=0;if(!net.host)net.send('hi',1)}
  for(const d of [...dirs.children]){d.t-=dt;if(d.t<=0){d.remove();continue}d.style.transform=`rotate(${(-(d.a-ctx.yaw())+pi)}rad)`;d.style.opacity=min(1,d.t*1.6)}
  for(let i=fly.length-1;i>=0;i--){const f=fly[i];f.t+=dt;f.v.y-=9.8*dt;f.g.position.addScaledVector(f.v,dt);f.g.rotation.x+=dt*14;const p=f.g.position,fy=(ctx.garden()?G().y(p.x,p.z,p.y+.5):0)+.05,brk=f.k==='balon'||f.k==='domates';if(!brk&&p.y<fy&&f.t<3){p.y=fy;f.v.y=f.v.y<-1?-f.v.y*.35:0;f.v.x*=.72;f.v.z*=.72;continue}if(f.t>3||p.y<fy){if(brk)chaos.burst(p.x,p.y+.05,p.z,30,{color:f.k==='balon'?'#bfe6ff':'#d1261c',s:.035,life:.7,g:9},2.4,2);f.g.removeFromParent();fly.splice(i,1)}}
  bodies()
  if(!M){if(bomG)bomG.visible=false;top.className='';if(ringM.visible)ringM.visible=false;return}
  if(!net.mode){quit(true);return}
  if(net.host)hostStep(dt);else if(M.st!=='bekle')M.t=max(0,M.t-dt)
  if(!M||!inM())return
  // silah yarışı: yeni silah
  if(S.lvT>0){S.lvT-=dt;if(S.lvT<=0&&fight.hp>0&&M.mode==='yaris'){arm();notify(kinds[ladder()].name,1300);bank.play('reload',{vol:.6})}}
  // ganimet
  if(M.st==='live'&&fight.hp>0&&MAP)MAP.pads.forEach(([k,x,v],i)=>{const q=M.pads?.[i];if(!q?.on||hypot(x-P.x,v-P.z)>1||k==='can'&&fight.hp>=100||now()<(S.pk||0))return;S.pk=now()+500;net.host?padTake(i,me()):net.send('pick',{i})})
  for(const p of padM)if(p.g.visible){p.m.rotation.y+=dt*1.5;p.m.position.y=.95+sin(now()*.003)*.08}
  // çember ve sınır
  const R=M.ring||(M.map==='orman'&&MAP?[MAP.c[0],MAP.c[1],MAP.R]:null);ringM.visible=!!R;if(R){ringM.material.uniforms.t.value+=dt;const y=M.map==='orman'?-6:0,h=M.map==='orman'?30:8;ringM.position.set(R[0],y+h/2,R[1]);ringM.scale.set(R[2],h,R[2]);const out=hypot(P.x-R[0],P.z-R[1])>R[2];if(out&&M.st==='live'&&fight.hp>0){hurtT+=dt;S.out=1;if(hurtT>1){hurtT=0;const n=ctx.hurt(M.ring?9:14,{x:0,z:0},{gun:1,who:'',match:1});if(!fight.hp)died(null,null,0)}}else S.out=0}
  bomCiz(dt);hudT-=dt;if(hudT<=0){hudT=.1;hud()}
  // izleme: elenen oyuncu birini izler
  if(tekCan(M.mode)&&!fight.hp&&M.st!=='bitti'&&now()-S.dead>2600){const L=[...team.peers.values()].filter(q=>near(q)&&M.pl[q.pid]&&!M.pl[q.pid].out);if(!S.spec||!L.includes(S.spec))S.spec=L[0]||null}else if(S.spec&&fight.hp)S.spec=null
 }
 // ═════ sıcak bomba: kuran sayar ve geçirir, patlayan kendi canını düşürür
 const sag=()=>Object.entries(M.pl).filter(([p,q])=>!q.out&&!q.gone).map(([p])=>p).filter(p=>(whereIs(p)?.hp||0)>0)
 function bomVer(pid,veren){M.bom={p:pid,t:M.bom?.t??max(12,25-3*(M.tur||0)),g:veren||0,gt:1.4};push()}
 function bomAdim(dt){const L=sag();if(M.bom&&!L.includes(M.bom.p))M.bom=null
  if(!M.bom){M.ara=(M.ara??1.2)-dt;if(M.ara<=0&&L.length>1){M.ara=3;bomVer(pick(L));M.tur=(M.tur||0)+1}return}
  const b=M.bom,a=whereIs(b.p);b.t-=dt;b.gt-=dt
  if(b.t<=0){const p=b.p;M.bom=null;M.ara=3;net.send('bpat',p);bomPatla(p);const q=bots.find(q=>q.pid===p);if(q){q.hp=0;q.dead=3;const e={by:null,k:'b_kara'};net.send('bdie',{d:e,p});onDie(e,p)}else push();return}
  if(b.gt<1)for(const p of L){if(p===b.p||p===b.g&&b.gt>0)continue;const q=whereIs(p);if(hypot(q.x-a.x,q.z-a.z)<1.05&&abs(q.y-a.y)<1.5){bomVer(p,b.p);break}}}
 function bomPatla(p){const q=whereIs(p);if(!q)return;ctx.patla?.(q.x,q.y+1.2,q.z);if(p===me()&&fight.hp>0){ctx.hurt(999,{x:0,z:1},{match:1,gun:1,who:''});if(!fight.hp)died(null,'b_kara',0)}}
 net.on('bpat',p=>{if(M&&inM())bomPatla(p)})
 const bomFirVer=(to,from)=>{if(!net.host||M?.mode!=='bomba'||M.st!=='live'||M.bom?.p!==from)return;const a=whereIs(from),q=whereIs(to);if(a&&q&&sag().includes(to)&&hypot(a.x-q.x,a.z-q.z)<17)bomVer(to,from)}
 net.on('bver',(to,from)=>bomFirVer(to,from))
 // bomba görünüşü: taşıyanın başının üstünde; fırlatılınca uçar, değmezse geri gelir
 let bomG=null,fir=null,bipT=0,bomSon='',tikli=false
 net.on('bfir',(d,from)=>{if(M?.bom?.p===from&&Array.isArray(d)&&d.length===6&&d.every(Number.isFinite))fir={o:new T.Vector3(d[0],d[1],d[2]),v:new T.Vector3(d[3],d[4],d[5]).clampLength(0,22),t:0,p:from}})
 function bomCiz(dt){const b=M?.mode==='bomba'&&inM()&&M.st==='live'&&M.bom;if(!b){if(bomG)bomG.visible=false;fir=null;bomSon='';return}
  if(!net.host)b.t=max(0,b.t-dt)
  if(!bomG){bomG=new T.Group();ctx.model('b_kara',bomG);bomG.scale.setScalar(1.9);ctx.scene.add(bomG)}bomG.visible=true
  if(b.p!==bomSon){bomSon=b.p;fir=null;const q=whereIs(b.p);bank.play('impact_metal_light',{vol:.5,rate:.6});if(b.p===me()){say('Bomba sende','Dokun ya da fırlat',1500);bank.play('sizzle',{vol:.5});ctx.sarsil?.(.25)}else if(b.g===me())say('Kurtuldun',esc(nameOf(b.p))+' aldı',1100)}
  const q=whereIs(b.p);if(!q)return;const h=[q.x,q.y+2.25+sin(now()*.006)*.05,q.z];if(b.p===me()&&ctx.ilkKisi?.()){h[0]-=sin(ctx.yaw())*.55;h[2]-=cos(ctx.yaw())*.55;h[1]-=1.15}
  const bas=ctx.basili?.();if(b.p===me()&&bas&&!tikli&&!fir&&fight.hp>0&&ctx.page()==='play'){const {from,vel}=ctx.vektor('',17);fir={o:from,v:vel,t:0,p:me(),ben:1};net.send('bfir',[...from.toArray(),...vel.toArray()].map(r2));fight.strike=performance.now();fight.combo=2;fight.dur=.42;bank.play('swing2',{vol:.6})}tikli=!!bas
  if(fir&&fir.p===b.p){fir.t+=dt;if(fir.t<.85){fir.v.y-=9.8*dt;const e=fir.o.clone();fir.o.addScaledVector(fir.v,dt);const y=MAP?MAP.y(fir.o.x,fir.o.z,fir.o.y+.5)||0:0;if(fir.o.y<y+.2){fir.o.y=y+.2;fir.v.y=abs(fir.v.y)*.4;fir.v.x*=.7;fir.v.z*=.7}if(ctx.garden()&&G().solidAt(fir.o.x,fir.o.y,fir.o.z)){fir.o.copy(e);fir.v.x*=-.4;fir.v.z*=-.4}
    if(fir.ben)for(const [p,o] of Object.entries(M.pl)){if(p===me()||o.out||o.gone)continue;const w=whereIs(p);if(w&&w.hp>0&&hypot(w.x-fir.o.x,w.z-fir.o.z)<.75&&fir.o.y>w.y-.2&&fir.o.y<w.y+2.2){fir.ben=0;net.host?bomFirVer(p,me()):net.send('bver',p);break}}
    bomG.position.copy(fir.o)}else{const k=(fir.t-.85)/.45;bomG.position.set(fir.o.x+(h[0]-fir.o.x)*k,fir.o.y+(h[1]-fir.o.y)*k+sin(k*pi)*1.2,fir.o.z+(h[2]-fir.o.z)*k);if(k>=1)fir=null}}else bomG.position.set(...h)
  bomG.rotation.y+=dt*2;const p=bomG.position;if(rnd()<.85)chaos.sparks.emit(p.x,p.y+.55,p.z,(rnd()-.5)*2,1+rnd()*2,(rnd()-.5)*2,{color:'#ffc060',s:.05,life:.3,g:5,d:1})
  bipT-=dt;if(bipT<0){bipT=clamp(b.t/22,.1,1);const d=hypot(p.x-P.x,p.z-P.z);chaos.tone({f:b.t<5?1500:1050,dur:.05,vol:.14/(1+d*.12),type:'square'});chaos.sparks.emit(p.x,p.y+.2,p.z,0,0,0,{color:'#ff2d1c',s:.5,life:.05,g:0,d:0})}}
 function hostStep(dt){M.t-=dt;tick-=dt
  if(M.st==='bekle'){const L=Object.entries(M.pl).filter(([,p])=>!p.bot&&!p.gone);if(!busy&&(L.every(([p])=>M.ready.has(p))||M.t<=0)){M.st='say';M.t=4;push()}}
  else if(M.st==='say'){if(M.t<=0){M.st='live';M.t=M.T;if(M.mode==='son'){const c=MAP.c;M.ring=[c[0],c[1],MAP.R]}push()}}
  else if(M.st==='live'){if(M.mode==='son'){const k=clamp(1-M.t/M.T,0,1);M.ring[2]=MAP.R+(5-MAP.R)*clamp((k-.12)/.75,0,1)}if(M.mode==='bomba')bomAdim(dt);for(const p of M.pads)if(!p.on&&!p.no&&p.t>0){p.t-=dt;if(p.t<=0){p.on=true;tick=0}}
   if(M.t<=0){const L=order(),a=L[0]?.[1],b=L[1]?.[1],es=a&&b&&!b.gone&&a.k===b.k&&a.d===b.d&&(a.lv||0)===(b.lv||0)&&(a.out||0)===(b.out||0);finish(M.team||es?null:L[0]?.[0])}}
  else if(M.st==='bitti'&&M.t<=0){quit();return}
  if(MAP&&!busy)for(const b of bots)botStep(b,min(.05,dt));if(!M)return;botsSend(dt);if(tick<=0){tick=1;push()}}
 function hud(){const on=ctx.page()==='play';top.className=on?'on':'';const p=mine(),L=order(),t=max(0,M.t),mm=floor(t/60)+':'+String(floor(t%60)).padStart(2,'0');let a='',b='';if(M.st==='bekle'){a='…';b='Oyuncular bekleniyor'}else if(M.st==='say'){a=String(ceil(t));b=MODES.find(q=>q[0]===M.mode)[2];if(S.cd!==a){S.cd=a;bank.play('ui_switch_002',{vol:.4,rate:.8})}}else if(M.st==='bitti'){a='';b=''}else{a=M.mode==='bomba'?(M.bom?String(ceil(M.bom.t)):'…'):mm;if(M.team)b=`<b style="color:${TEAMS[0][1]}">${M.ts[0]}</b> – <b style="color:${TEAMS[1][1]}">${M.ts[1]}</b>`;else if(tekCan(M.mode))b=L.filter(q=>!q[1].out&&!q[1].gone).length+' kişi kaldı';else if(M.mode==='yaris')b='Silah '+min(LADDER.length,p.lv+1)+' / '+LADDER.length;else{const r=L.findIndex(q=>q[0]===me());b=`${r+1}. · <b>${p.k}</b> / ${M.lim}`+(r>0?` · ${esc(L[0][1].n)} ${L[0][1].k}`:'')}}top.children[0].textContent=a;if(top.children[1].innerHTML!==b)top.children[1].innerHTML=b
  let lo='';if(!fight.hp&&M.st!=='bitti'){lo=(S.by?`<b>${esc(nameOf(S.by))}</b> ${img(S.byK)}`:'')+`<span>${tekCan(M.mode)?(S.spec?'İzlenen: '+esc(S.spec.name)+dk(' · sol tık: sonraki'):'Elendin'):'Yeniden doğuş '+ceil(respawnIn()/1000)}</span>`}else if(M.mode==='bomba'&&M.bom&&M.st==='live')lo=M.bom.p===me()?'<b class="al">Bomba sende</b> <span>'+dk('Dokun ya da sol tıkla fırlat')+'</span>':`<span>Bomba: ${esc(nameOf(M.bom.p))}. Kaç!</span>`;else if(S.out)lo='<b class="al">Alana dön</b>';else if(now()<S.shield&&M.st==='live')lo='<span>Koruma</span>';low.className=on&&lo?'on':'';if(low.innerHTML!==lo)low.innerHTML=lo
  board.className=on&&(showB||M.st==='bitti')?'on':'';if(showB&&M.st!=='bitti'&&rnd()<.3)drawBoard()}
 const mini_=(g,z)=>{if(!M||!inM())return;const dot=(x,v,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,v,.85,0,7);g.fill()};for(const q of team.peers.values()){if(!near(q)||!M.pl[q.pid])continue;const m=mateOf(q.pid);if(m||now()-(S.ping.get(q.pid)||0)<1400)dot(q.pose[0]-z.wx,q.pose[2]-z.wz,m?colOf(q.pid):'#ff3b5c')}MAP?.pads.forEach(([k,x,v],i)=>{if(M.pads?.[i]?.on)dot(x-z.wx,v-z.wz,k==='can'?'#ff9aa6':'#ffd23f')})}
 // tuşlar: true dönerse oyun işlemez
 function key(e,down){const k=e.code;if(open){if(down&&k==='Escape'){e.preventDefault();close()}return k!=='F11'}if(!M||!inM())return false;if(k==='Tab'){e.preventDefault();if(M.st!=='bitti'){showB=down;if(down)drawBoard();hudT=0}return true}if(M.st==='bitti'&&down){if(k==='Enter'&&net.host){const c={mode:M.mode,map:M.map,set:M.set,bots:bots.length,skill:C.skill};start(c);return true}if(k==='Escape'){quit();return true}}return false}
 function click(){if(S.spec){const L=[...team.peers.values()].filter(q=>near(q)&&M?.pl[q.pid]&&!M.pl[q.pid].out);S.spec=L[(L.indexOf(S.spec)+1)%L.length]||null;return true}return S.frozen}
 const tag=(q,C)=>{if(!M||!inM())return '';if(!M.pl[q.pid])return 'yok';return mateOf(q.pid)?'dost':M.team?'dusman':''}
 Object.defineProperty(S,'x',{get:()=>M})
 return {can,vur:(d,from)=>take(d,from,120),botVur:(b,from,d)=>botHurt(b,from,d,120),S,cast,melee,blast,fired,thrown,update,revive,mayRevive,fell,key,click,tag,open:openP,close,start:go,quit,mini:mini_,C,get isOpen(){return open},get on(){return !!M&&inM()},live,get hizi(){return M?.mode==='bomba'&&M.bom?.p===me()?1.1:1},get noRegen(){return M?.mode==='son'&&inM()},get M(){return M},get bots(){return bots},get frozen(){return S.frozen},view:()=>S.spec?.actor.object.position||null,mates:pid=>!M||!inM()||mateOf(pid),maps,sight}
}

