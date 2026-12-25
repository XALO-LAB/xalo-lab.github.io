
import * as T from './three.js'
import {net} from './net.js'
import {itemIDs} from './items.js'
import {GUNS} from './guns.js'
import {LOOKS} from './wardrobe.js'
import {assetURL} from './assets.js'
// ═══════════════ v21 mahzen seferi ═══════════════
// Kapıda kadro kurulur: bir tank, iki ADC, bir şifacı. Herkes rolünü seçip hazır olunca sefer başlar; boş yerleri botlar doldurur.
// İçeride çanta kenara konur, yalnız sınıfın silahı ve dört yeteneği kullanılır. İskeletleri kuran yürütür, konuklar izler.
const {sin,cos,abs,min,max,hypot,atan2,floor,ceil,round,random:rnd,PI:pi}=Math,clamp=(v,a,b)=>v<a?a:v>b?b:v,pick=a=>a[floor(rnd()*a.length)],esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),r2=v=>round(v*100)/100
export const ROLES={
 tank:{n:'Tank',ic:'shield',c:'#5aa0ff',k:'zkilic',def:.42,s:'Önde durur, darbeyi üstüne çeker.',sk:[
  {k:'kis',n:'Kışkırt',ic:'angry',cd:9,d:'Yakındaki iskeletler sana döner'},{k:'darbe',n:'Kalkan darbesi',ic:'hand',cd:7,d:'Öndekileri sersemletir'},{k:'siper',n:'Siper',ic:'umbrella',cd:20,d:'Çevrendeki ekip az hasar alır'},{k:'sars',n:'Yer sarsıntısı',ic:'zap',cd:24,d:'Çevrene ağır vuruş'}]},
 adc:{n:'ADC',ic:'crosshair',c:'#ffb03a',k:'zarbalet',def:1,s:'Uzaktan vurur, en çok hasarı o verir.',sk:[
  {k:'delici',n:'Delici ok',ic:'crosshair',cd:6,d:'Hattaki herkesi deler'},{k:'coklu',n:'Yelpaze',ic:'sparkles',cd:9,d:'Dokuz ok birden'},{k:'kac',n:'Geri sıçra',ic:'footprints',cd:8,d:'Geri atıl, hızlı ateş et'},{k:'yagmur',n:'Ok yağmuru',ic:'cloud-rain',cd:22,d:'Baktığın yere yağar'}]},
 sifa:{n:'Şifacı',ic:'heart',c:'#5ff0a0',k:'zasa',def:.8,s:'Ekibi ayakta tutar, düşeni kaldırır.',sk:[
  {k:'sifa',n:'Şifa',ic:'heart',cd:3,d:'Baktığın ya da en yaralı arkadaşa'},{k:'halka',n:'Şifa halkası',ic:'circle-dot',cd:16,d:'İçinde duran iyileşir'},{k:'kalkan',n:'Işık kalkanı',ic:'shield',cd:11,d:'45 hasarı emer'},{k:'dua',n:'Diriliş',ic:'sun',cd:60,d:'Düşenleri kaldırır, ekibi iyileştirir'}]}
}
const SLOT=['tank','adc','adc','sifa'],NAMES=['Kapıcı Rıza','Selin','Hayri Dayı','Ece','Bakkal Nuri','Yasemin']
export function makeRaid(ctx){
 const {bank,chaos,fight,P,bag,team,scores,notify,icon}=ctx,G=()=>ctx.G,Z=()=>ctx.G.dungeon,M=()=>ctx.G.mobs
 const me=()=>net.mode?net.pid:'ben'
 let L=null,R=null,open=false,bots=[],clock=0,showB=false,pend=[]
 const S={cd:[0,0,0,0],sh:0,shT:0,siper:0,haste:0,up:0,upHp:50,down:0,frozen:false,prizes:[],lift:null,stash:false,rains:[],rings:[],heal:0}
 const mk=(id,html='')=>{const e=document.createElement('div');e.id=id;e.innerHTML=html;document.body.append(e);return e},panel=mk('rdPanel'),party=mk('rdParty'),bar=mk('rdBar'),low=mk('rdLow'),board=mk('rdBoard')
 const nameOf=pid=>pid===me()?(ctx.name()):R?.pl[pid]?.n||L?.pl[pid]?.n||team.peers.get(pid)?.name||'Biri',role=()=>ROLES[R?.pl[me()]?.role]||ROLES.adc
 // ═════ kadro (kuran tutar)
 const bestFloor=()=>{try{return JSON.parse(localStorage.getItem('gonenciyiz.gonen'))?.zindan||0}catch{return 0}}
 const fresh=()=>({fl:1,sl:[null,null,null,null],pl:{},cd:0})
 function op(from,o){if(!L)L=fresh();const i=L.sl.indexOf(from)
  if(o.op==='slot'){const n=o.i|0;if(n<0||n>3||L.sl[n]&&L.sl[n]!==from)return;if(i>=0)L.sl[i]=null;L.sl[n]=from;L.pl[from]={n:o.n||nameOf(from),ready:false}}
  else if(o.op==='ready'){if(i<0)return;L.pl[from].ready=!!o.v}
  else if(o.op==='out'){if(i>=0)L.sl[i]=null;delete L.pl[from]}
  else if(o.op==='fl'){L.fl=o.v|0||1;for(const p of Object.values(L.pl))p.ready=false}
  const in_=L.sl.filter(Boolean),ok=in_.length&&in_.every(p=>L.pl[p]?.ready)&&in_.includes(me());L.cd=ok?(L.cd||4):0;share()}
 const share=()=>{if(net.mode)net.send('zs',{fl:L.fl,sl:L.sl,pl:L.pl,cd:L.cd,run:R?1:0});if(open)draw()}
 const ask=o=>{if(!net.mode||net.host)op(me(),{...o,n:ctx.name()});else if(!R&&!L?.run&&!L?.sl.includes(net.yonetici)&&(o.op==='slot'||o.op==='ready'&&o.v))net.yoneticiOl().then(()=>{L=L?{...L,sl:[...L.sl],pl:{...L.pl}}:fresh();op(me(),{...o,n:ctx.name()});net.send('zdavet',ctx.name())}).catch(()=>net.send('zl',{...o,n:ctx.name()},hostId()));else net.send('zl',{...o,n:ctx.name()},hostId())}
 net.on('zdavet',ad=>{if(!open&&!R&&performance.now()-(S.davet||-1e9)>20000){S.davet=performance.now();notify(ad+' mahzen kadrosu kuruyor. Q · Mahzen',3600)}})
 let host='';const hostId=()=>net.yonetici||undefined
 net.on('zl',(o,from)=>{if(!net.host)return;if(R)return net.send('zs',{fl:R.fl,sl:[null,null,null,null],pl:{},cd:0,run:1},from);const first=!L||!L.sl.some(Boolean);if(o.op==='bak'){if(!L)L=fresh();net.send('zs',{fl:L.fl,sl:L.sl,pl:L.pl,cd:L.cd,run:0},from);return}op(from,o);if(first&&!open&&o.op==='slot')notify(nameOf(from)+' mahzen kadrosu kuruyor. Q · Mahzen',3600)})
 net.on('zs',(d,from)=>{if(net.host)return;host=from;L={fl:d.fl,sl:d.sl,pl:d.pl,cd:d.cd,run:d.run};if(open)draw()})
 // ═════ başlat
 async function begin(){const l=L;L=null;close();if(ctx.pvpBusy())return notify('Önce PvP maçını bitir.')
  try{if(!net.mode){await team.bots();const i=l.sl.indexOf('ben');l.sl[i]=net.pid;l.pl[net.pid]=l.pl.ben}}catch(e){return notify(e.message||'Başlatılamadı.')}
  const pl={},nm=[...NAMES].sort(()=>rnd()-.5);R={id:floor(rnd()*1e9),fl:l.fl,seed:floor(rnd()*1e6),pl,lives:3,st:'yukle',host:net.pid,ready:new Set()}
  l.sl.forEach((p,i)=>{const r=SLOT[i];if(p)pl[p]={n:p===net.pid?ctx.name():l.pl[p]?.n||nameOf(p),role:r,dmg:0,heal:0,down:0};else{const pid='zbot'+i+R.id.toString(36),n=nm.pop();pl[pid]={n,role:r,bot:1,dmg:0,heal:0,down:0};bots.push(mkBot(pid,n,r))}})
  net.send('zstart',pack());enter(pack())}
 const pack=()=>({id:R.id,fl:R.fl,seed:R.seed,pl:R.pl,lives:R.lives,host:R.host})
 net.on('zstart',d=>{if(!net.host&&d.pl[me()]){close();L=null;enter(d)}else if(!net.host){L=null;if(open)draw()}})
 async function enter(d){R={...(net.host?R:{}),...d,st:'yukle'};host=R.host;Object.assign(S,{cd:[0,0,0,0],sh:0,shT:0,siper:0,haste:0,up:0,down:0,frozen:true,prizes:[],lift:null,rains:[],rings:[],heal:0});document.body.classList.add('sefer');bar.dataset.r='';const id=R.id
  try{await ctx.go('orman');if(R?.id!==id)return;if(!S.stash){bag.stash();S.stash=true}arm();hook();await floorGo(R.fl)}catch(e){console.error('sefer',e);notify('Mahzen açılamadı.');quit()}}
 const arm=()=>{const k=role().k;bag.arm([k]);ctx.ammoReset()}
 // bir kata in: herkes yükler, hazır der, kuran başlatır
 async function floorGo(fl){const id=R.id,z=Z();R.fl=fl;R.st='yukle';R.nx=null;S.asked=0;S.frozen=true;M().hold=true;pend=[];S.rains.length=S.rings.length=0
  const w8=async f=>{for(let i=0;i<400&&!f();i++)await new Promise(q=>setTimeout(q,50));if(!f())throw Error('kat açılmadı')}
  await w8(()=>!G().busyZ||R?.id!==id);if(R?.id!==id)return;z.begin(fl,R.seed);await w8(()=>G().zone===z&&!G().busyZ&&z.S?.fl===fl||R?.id!==id);if(R?.id!==id)return
  if(!fight.hp){S.up=1;S.upHp=100}else fight.hp=100;R.pl[me()].at=0
  if(net.host){const u=z.up();bots.forEach((b,i)=>{const s=nearFree(u.x+sin(i*2.1)*1.5,u.z+cos(i*2.1)*1.5);Object.assign(b,{x:s[0],z:s[1],y:0,hp:100,down:0,sh:0,v:0,sx:0,sz:0})});R.ready.add(me());R.rT=22}else net.send('zrdy',fl,hostId())}
 const nearFree=(x,v)=>{const z=Z();for(let r=0;r<4;r+=.5)for(let i=0;i<8;i++){const a=x+sin(i*.785)*r,b=v+cos(i*.785)*r;if(z.free(a,b,.36,0)&&z.sight(x,v,a,b))return [a,b]}return [x,v]}
 net.on('zrdy',(fl,from)=>{if(net.host&&R&&fl===R.fl)R.ready.add(from)})
 const live=()=>{R.st='live';S.frozen=false;M().hold=false;bank.play('whistle2',{vol:.35,jitter:0});if(R.fl%5===0)notify('Kral bu katta.',1800);for(const f of pend.splice(0))f()}
 net.on('zlive',fl=>{if(R&&!net.host&&fl===R.fl){if(G().zone===Z()&&Z().S?.fl===fl&&!G().busyZ)live();else pend=[live]}})
 net.on('zkat',d=>{if(R&&!net.host){R.lives=d.lives;floorGo(d.fl).catch(e=>{console.error(e);quit()})}})
 const goFloor=fl=>{R.ready=new Set();net.send('zkat',{fl,lives:R.lives});floorGo(fl).catch(e=>{console.error(e);quit()})}
 // ═════ iskelet motoruyla bağ
 function hook(){const m=M();m.hk=1+.36*(Object.keys(R.pl).length-1);m.raid={get host(){return net.host},get me(){return me()},targets,
  hit(i,n,d){net.send('zh',[i,round(n),r2(d.x||0),r2(d.z||0)],hostId())},dealt(by,n){const p=R?.pl[by];if(p)p.dmg+=n},
  born(o){if(net.host)net.send('zsp',[R.fl,o])},ball(a){if(net.host)net.send('zb',a)},act(q){net.send('zx',[R.fl,q])},
  king(){coins(150);scores.stat('win');R.board=9},note(){return R.nx?'Merdiven · '+ceil(R.nx.t):R.st!=='live'?'Ekip bekleniyor':''},leave:()=>quit(),prize(k){S.prizes.push(k)},sip(n){if(!fight.hp||fight.hp>=100)return false;fight.hp=min(100,fight.hp+n);chaos.floatText('+'+n,P.x,P.y+2.1,P.z);bank.play('ui_confirmation_001',{vol:.35});return true},
  stairs(n){if(S.asked===n||R.st!=='live')return;S.asked=n;if(net.host)next(n,me());else net.send('zfin',n,hostId())},cand}}
 const coins=n=>{try{ctx.account().coins(n)?.catch?.(()=>{})}catch{}}
 function next(n,by){if(!R||R.nx||n!==R.fl+1)return;const solo=Object.entries(R.pl).filter(([p,q])=>!q.bot&&!q.gone).length<2;R.nx={n,t:solo?.4:5};if(!solo)net.send('znx',{t:5,by});if(!solo)notify(nameOf(by)+' merdivende. İniliyor.',2200)}
 net.on('zfin',(n,from)=>{if(net.host)next(n,from)});net.on('znx',d=>{if(R&&!net.host){R.nx={n:R.fl+1,t:d.t};notify(nameOf(d.by)+' merdivende. İniliyor.',2200)}})
 net.on('zh',(d,from)=>{if(net.host&&R?.st==='live'&&R.pl[from]){const a=M().all[d[0]];if(a&&!a.dead){M().damage(a,clamp(+d[1]||0,0,400),{x:d[2],z:d[3]},false,from)}}})
 net.on('zsp',d=>{if(R&&!net.host&&d[0]===R.fl)M().spawn(...d[1])});net.on('zb',a=>{if(R&&!net.host&&G().zone===Z())M().shoot(...a,true)})
 net.on('zx',d=>{if(R&&d[0]===R.fl&&G().zone===Z())Z().act(d[1])});net.on('zm',d=>{if(R&&!net.host&&R.st==='live'&&d[0]===R.fl)M().apply(d[1])})
 // hedefler: ben, odadaki ekip, botlar
 function targets(m){m.id=me();m.role=R.pl[me()]?.role;const T_=[m];if(!net.host)return T_;const z=Z();for(const q of team.peers.values()){const p=R.pl[q.pid];if(!p||p.bot||p.gone||(q.x?.z||'')!==ctx.zone())continue;T_.push({id:q.pid,role:p.role,x:q.pose[0]-z.wx,y:q.pose[1],z:q.pose[2]-z.wz,alive:(q.x?.h??0)>0,pace:q.pose[4]||0,local:false,hurt:(n,d,w)=>net.send('zhurt',{n:r2(n),x:r2(d.x),z:r2(d.z),w},q.pid)})}
  for(const b of bots)T_.push({id:b.pid,role:b.role,x:b.x,y:b.y,z:b.z,alive:b.hp>0,pace:b.v,hurt:n=>botHurt(b,n)});return T_}
 net.on('zhurt',d=>{if(R)ctx.hurt(d.n,{x:d.x,z:d.z},d.w)})
 // gelen hasar: rol zırhı, siper, ışık kalkanı
 function taken(n){if(!R)return n;n*=1.5*role().def*(S.siper>0?.4:1);if(S.sh>0){const k=min(S.sh,n*.55);S.sh-=k;n-=k/.55;bank.play('impact_glass_light',{vol:.35});if(n<=.5)chaos.floatText('Kalkan',P.x,P.y+2.1,P.z)}return max(0,n)}
 // ═════ düşme ve kalkma
 function fell(){if(!R)return;S.down=clock||.01;S.up=0;R.pl[me()].down++;net.send('zdn',1);S.lift=null}
 net.on('zdn',(d,from)=>{if(R?.pl[from]){R.pl[from].down++;notify(nameOf(from)+' düştü.',1600);bank.play('bodyfall',{vol:.4})}})
 const downT=()=>max(0,20-(clock-S.down))
 const mayRevive=()=>!!S.up
 function revive(){if(!R)return false;S.up=0;S.down=0;fight.hp=S.upHp||50;S.upHp=50;S.sh=0;return true}
 function raise(pid,hp=50){if(pid===me()){if(!fight.hp&&!S.up){S.up=1;S.upHp=hp;notify('Ayağa kalktın.',1200)}return}const b=bots.find(q=>q.pid===pid);if(b){if(b.hp<=0){b.hp=hp;b.down=0;vfx('dua',b.x,b.z)}return}net.send('zup',{to:pid,hp},pid)}
 net.on('zup',(d,from,to)=>{if(R)raise(d.to,d.hp)})
 function heal(pid,n){if(pid===me()){if(!fight.hp)return 0;const k=min(n,100-fight.hp);fight.hp+=k;if(k>.6)chaos.floatText('+'+round(k),P.x,P.y+2.1,P.z);return k}const b=bots.find(q=>q.pid===pid);if(b){if(b.hp<=0)return 0;const k=min(n,100-b.hp);b.hp+=k;return k}const q=team.peers.get(pid),h=q?.x?.h??0;if(h<=0)return 0;net.send('zheal',{to:pid,n:round(n)},pid);const k=min(n,100-h);if(k>.6&&q.vis)chaos.floatText('+'+round(k),q.actor.object.position.x,q.actor.object.position.y+2.1,q.actor.object.position.z);return k}
 net.on('zheal',d=>{if(!R)return;if(d.to===me())heal(me(),d.n);else heal(d.to,d.n)});net.on('zhl',(n,from)=>{if(net.host&&R?.pl[from])R.pl[from].heal+=n});net.on('zsh',d=>{if(!R)return;if(d.to===me()){S.sh=d.n;S.shT=9;bank.play('sf_forceField_001',{vol:.35,rate:1.3})}else{const b=bots.find(q=>q.pid===d.to);if(b)b.sh=d.n}})
 const didHeal=n=>{if(!(n>0))return;S.heal+=n;if(net.host)R.pl[me()].heal+=n;else S.hAcc=(S.hAcc||0)+n}
 // ekip üyeleri: konum ve can
 const mates=()=>{const z=Z(),o=[{pid:me(),x:P.x-z.wx,y:P.y,z:P.z-z.wz,hp:fight.hp,me:1}];for(const q of team.peers.values()){if(!R.pl[q.pid]||R.pl[q.pid].gone)continue;const p=q.actor.object.position;o.push({pid:q.pid,x:p.x-z.wx,y:p.y,z:p.z-z.wz,hp:q.x?.h??0,q})}return o}
 function aimMate(){const d=new T.Vector3();ctx.cam.getWorldDirection(d);let b=null,bd=.955;const o=ctx.cam.position,z=Z();for(const m of mates()){if(m.me||m.hp<=0)continue;const x=m.x+z.wx-o.x,y=m.y+1.1-o.y,v=m.z+z.wz-o.z,l=hypot(x,y,v),k=(x*d.x+y*d.y+v*d.z)/l;if(l<26&&k>bd){bd=k;b=m}}return b}
 const neediest=R_=>mates().filter(m=>m.hp>0&&hypot(m.x-(P.x-Z().wx),m.z-(P.z-Z().wz))<R_).sort((a,b)=>a.hp-b.hp)[0]
 // ═════ görsel etkiler
 const RG=new T.RingGeometry(.86,1,56),DG=new T.CircleGeometry(1,48);RG.rotateX(-pi/2);DG.rotateX(-pi/2);const pool=[];for(let i=0;i<14;i++){const m=new T.Mesh(i<10?RG:DG,new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}));m.visible=false;m.frustumCulled=false;ctx.scene.add(m);pool.push({m,t:0,d:0,disc:i>=10})}
 function ring(x,v,r0,r1,c,d,disc=false,o=.9){const q=pool.find(q=>!q.m.visible&&q.disc===disc);if(!q)return;const z=Z();q.m.position.set(x+z.wx,z.y(x,v,1)+(disc?.05:.08),v+z.wz);q.m.material.color.set(c);Object.assign(q,{t:0,d,r0,r1,o});q.m.visible=true}
 const spray=(x,y,v,n,c,sp=3,up=3)=>{const z=Z();for(let i=0;i<n;i++)chaos.sparks.emit(x+z.wx,y,v+z.wz,(rnd()-.5)*sp,rnd()*up,(rnd()-.5)*sp,{color:c,s:.05,life:.7,g:2,d:1.5})}
 const near=(x,v)=>max(.15,1-hypot(x+Z().wx-P.x,v+Z().wz-P.z)/30)
 function vfx(k,x,v,o={}){if(!Z()||G().zone!==Z())return;const n=near(x,v)
  if(k==='kis'){ring(x,v,1,10,'#ff5a3a',.55);bank.play('roar',{vol:.5*n,rate:1.5})}
  else if(k==='darbe'){ring(x+sin(o.a+pi)*1.6,v+cos(o.a+pi)*1.6,.4,2.6,'#9cc4ff',.3);spray(x+sin(o.a+pi)*1.6,1.1,v+cos(o.a+pi)*1.6,26,'#cfe2ff',7);bank.play('impact_plate_light',{vol:.9*n,rate:.6})}
  else if(k==='siper'){ring(x,v,.5,8,'#5aa0ff',.6);ring(x,v,7.9,8,'#5aa0ff',7,false,.35);bank.play('sf_forceField_001',{vol:.5*n,rate:.8})}
  else if(k==='sars'){ring(x,v,.5,6.5,'#ffcf7a',.45);ring(x,v,.2,5,'#ff9a3a',.6);for(let i=0;i<40;i++){const a=rnd()*6.28,r=rnd()*5.5;chaos.bits.emit(x+Z().wx+cos(a)*r,.1,v+Z().wz+sin(a)*r,0,2+rnd()*3,0,{color:i%2?'#8d8a94':'#5f5c66',s:.07,life:.9,g:10,bounce:.2})}bank.play('sf_explosionCrunch_000',{vol:.6*n,rate:.7});ctx.shake(.7*n)}
  else if(k==='sifa'){spray(x,1,v,22,'#8dffb0',1.6,2.4);ring(x,v,.2,1.2,'#5ff0a0',.5);bank.play('ui_confirmation_002',{vol:.35*n,rate:1.2})}
  else if(k==='halka'){ring(x,v,.4,5,'#5ff0a0',.4);S.rings.push({x,z:v,t:8,by:o.by,k:0});ring(x,v,5,5.01,'#5ff0a0',8,false,.55);ring(x,v,5,5.01,'#2f9a62',8,true,.16);bank.play('sf_forceField_001',{vol:.4*n,rate:1.4})}
  else if(k==='kalkan'){spray(x,1.2,v,20,'#fff2b0',1.4,1.6);ring(x,v,1.1,.7,'#fff2b0',.5)}
  else if(k==='dua'){ring(x,v,.3,3,'#fff2b0',.8);spray(x,.4,v,40,'#fff2b0',2,6);bank.play('jingles_NES11',{vol:.25*n})}
  else if(k==='yagmur'){S.rains.push({x,z:v,t:4,k:0,mine:o.by===me()});ring(x,v,4.4,4.41,'#ffb03a',4.1,false,.7)}
  else if(k==='kac')spray(x,.3,v,16,'#e6dfca',3,1.5)}
 const cast=(k,x,v,o={})=>{o.by=me();vfx(k,x,v,o);net.send('zfx',[k,r2(x),r2(v),{by:o.by,a:o.a===undefined?undefined:r2(o.a)}])}
 net.on('zfx',d=>{if(!R)return;vfx(...d);if(d[0]==='siper')shelter(d[1],d[2])})
 const shelter=(x,v)=>{if(hypot(x-(P.x-Z().wx),v-(P.z-Z().wz))<8)S.siper=7;for(const b of bots)if(hypot(x-b.x,v-b.z)<8)b.siper=7}
 // kuranda yürüyen etkiler: kışkırtma ve sersemletme
 const mobFx=o=>{if(net.host)doFx(o,me());else net.send('zab',o,hostId())},doFx=(o,from)=>{const m=M();if(o.k==='kis')m.taunt(from,o.x,o.z,10,7);else for(const i of o.L||[]){const a=m.all[i];if(a)m.stun(a,o.t)}};net.on('zab',(o,from)=>{if(net.host&&R?.pl[from])doFx(o,from)})
 // ═════ yetenekler
 const foes=()=>M().all.filter(a=>!a.dead)
 function skill(i){const s=role().sk[i];if(!R||R.st!=='live'||!fight.hp||S.frozen||ctx.busy())return;if(S.cd[i]>0){bank.play('ui_error_004',{vol:.25});return}
  const z=Z(),m=M(),x=P.x-z.wx,v=P.z-z.wz,yaw=ctx.yaw(),fx=-sin(yaw),fz=-cos(yaw),ix=a=>m.all.indexOf(a),dir=a=>{const l=hypot(a.x-x,a.z-v)||1;return {x:(a.x-x)/l,z:(a.z-v)/l}}
  if(s.k==='kis'){cast('kis',x,v);mobFx({k:'kis',x,z:v});ctx.swing()}
  else if(s.k==='darbe'){cast('darbe',x,v,{a:yaw});ctx.swing();const H=foes().filter(a=>{const dx=a.x-x,dz=a.z-v,l=hypot(dx,dz);return l<4.2&&(dx*fx+dz*fz)>l*.35});for(const a of H)m.damage(a,45,dir(a),false,me());if(H.length)mobFx({k:'ser',L:H.map(ix),t:2.2})}
  else if(s.k==='siper'){cast('siper',x,v);shelter(x,v)}
  else if(s.k==='sars'){cast('sars',x,v);ctx.swing();const H=foes().filter(a=>hypot(a.x-x,a.z-v)<6.5);for(const a of H)m.damage(a,85,dir(a),false,me());if(H.length)mobFx({k:'ser',L:H.map(ix),t:1.2})}
  else if(s.k==='delici'){const o=ctx.cam.position,d=new T.Vector3();ctx.cam.getWorldDirection(d);let L_=0;for(;L_<42;L_+=.25)if(L_>4&&z.solid(o.x+d.x*L_-z.wx,o.y+d.y*L_,o.z+d.z*L_-z.wz,0))break;for(const a of foes()){const ax=a.x+z.wx-o.x,ay=a.y+1.1*a.S.s-o.y,az=a.z+z.wz-o.z,t=ax*d.x+ay*d.y+az*d.z;if(t<0||t>L_+.6)continue;if(hypot(ax-d.x*t,(ay-d.y*t)*.6,az-d.z*t)<.75*a.S.s+.2)m.damage(a,105,{x:d.x,z:d.z},false,me())}
   const q=ctx.muzzle(),e=o.clone().addScaledVector(d,L_);shotFx(q,[e]);ctx.shot();bank.play('slingshot',{vol:.9,rate:.7})}
  else if(s.k==='coklu'){const o=ctx.cam.position,d=new T.Vector3(),E=[];ctx.cam.getWorldDirection(d);for(let k=-4;k<=4;k++){const a=k*.075,e=new T.Vector3(d.x*cos(a)-d.z*sin(a),d.y,d.x*sin(a)+d.z*cos(a));let l=1;for(;l<40;l+=.3)if(l>4&&z.solid(o.x+e.x*l-z.wx,o.y+e.y*l,o.z+e.z*l-z.wz,0))break;const h=m.cast(o,e,l);if(h){h.hit(36,e);l=h.D}E.push(o.clone().addScaledVector(e,l))}shotFx(ctx.muzzle(),E);ctx.shot();bank.play('slingshot',{vol:.9});bank.play('swing',{vol:.5,rate:1.6})}
  else if(s.k==='kac'){cast('kac',x,v);ctx.push(-fx*13,-fz*13);S.haste=3.5;bank.play('swing',{vol:.6,rate:.8})}
  else if(s.k==='yagmur'){const o=ctx.cam.position,d=new T.Vector3();ctx.cam.getWorldDirection(d);let l=1,X=x,V=v;for(;l<28;l+=.2){const a=o.x+d.x*l-z.wx,y=o.y+d.y*l,b=o.z+d.z*l-z.wz;if(l>3&&z.solid(a,y,b,0))break;X=a;V=b;if(y<=z.y(a,b,y)+.05)break}cast('yagmur',X,V)}
  else if(s.k==='sifa'){const t=aimMate()||neediest(18);if(!t||t.hp>=100){S.cd[i]=.4;return notify('Yaralı yok.',800)}didHeal(heal(t.pid,38));cast('sifa',t.x,t.z)}
  else if(s.k==='halka')cast('halka',x,v)
  else if(s.k==='kalkan'){const t=aimMate()||neediest(18)||{pid:me(),x,z:v};if(t.pid===me()){S.sh=45;S.shT=9}else{const b=bots.find(q=>q.pid===t.pid);if(b)b.sh=45;else net.send('zsh',{to:t.pid,n:45},t.pid)}cast('kalkan',t.x,t.z)}
  else if(s.k==='dua'){cast('dua',x,v);for(const t of mates())if(hypot(t.x-x,t.z-v)<20){if(t.hp<=0)raise(t.pid,65);else didHeal(heal(t.pid,30))}}
  S.cd[i]=s.cd;drawBar(true)}
 const shotFx=(o,E)=>{const g=GUNS[role().k];G().range?.remote?.([o.x,o.y,o.z],E.map(e=>[e.x,e.y,e.z]),g);net.send('shot',{k:role().k,o:[o.x,o.y,o.z].map(r2),e:E.slice(0,9).map(q=>[q.x,q.y,q.z].map(r2))})}
 // ═════ botlar: kuran yürütür
 function mkBot(pid,n,r,ap){const f=/Selin|Ece|Yasemin/.test(n),Lk=structuredClone(pick(LOOKS.slice(0,-1))[2]),c=ROLES[r].c,v2={body:f?'Female':'Male',...Lk,hair:f?pick(['dalgali','Long','atkuyrugu']):pick(['dagin','fade','kivircik']),beard:!f&&rnd()<.4?'kisa':'',skin:pick(['light','tan','olive']),colors:{...(Lk.colors||{}),top:c,outer:c}};const b={pid,n,role:r,x:0,y:0,z:0,yaw:0,pitch:0,v:0,hp:100,cd:1,cd2:4,s:0,combo:1,dur:.45,hu:0,down:0,sh:0,siper:0,sd:rnd()<.5?1:-1,far:0,k:ROLES[r].k,vis:0,sx:0,sz:0};net.room().players.set(pid,{pid,name:n,coat:0,appearance:ap||{v2},pose:pose(b),hp:100,gear:0,hurt:0,seen:Date.now(),bot:true,token:'',parcels:[]});team.sync();return b}
 const pose=b=>{const z=ctx.G.dungeon;return [b.x+(z?.wx||0),b.y,b.z+(z?.wz||0),b.yaw,b.v,0,0,0,1,0,0,0,0,1,0,itemIDs.indexOf(b.k),1,0,b.combo,b.dur,0,0,1,0,1,0].map(r2)}
 function clearBots(){for(const b of bots){net.room()?.players.delete(b.pid);net.room()?.fast.delete(b.pid);net.emit('_left',b.pid)}bots=[];if(net.host)team.sync()}
 function botHurt(b,n){if(b.hp<=0)return;n*=.55*1.5*ROLES[b.role].def*(b.siper>0?.4:1);if(b.sh>0){const k=min(b.sh,n);b.sh-=k;n-=k}b.hp=max(0,b.hp-n);b.hu=round(performance.now());if(b.hp<=0){b.down=clock;R.pl[b.pid].down++;notify(b.n+' düştü.',1400)}}
 function botStep(b,dt,T_){b.cd-=dt;b.cd2-=dt;b.siper-=dt;const z=Z(),m=M()
  if(b.hp<=0){b.v=0;if(clock-b.down>20){b.hp=45;b.down=0}return}
  const lead=T_.find(t=>t.id===me()&&t.alive)||T_.find(t=>t.alive&&!t.id.startsWith?.('zbot'))||T_.find(t=>t.id===me()),dl=hypot(lead.x-b.x,lead.z-b.z);let gx=lead.x,gz=lead.z,stop=2.4+bots.indexOf(b)*.5,sp=dl>7?5.6:4.4,face=null
  const F=m.all.filter(a=>!a.dead&&a.seen&&hypot(a.x-b.x,a.z-b.z)<18&&abs(a.y-b.y)<2.5).map(a=>({a,d:hypot(a.x-b.x,a.z-b.z)})).sort((p,q)=>p.d-q.d);let t=F.find(q=>z.sight(b.x,b.z,q.a.x,q.a.z))||F[0]
  // şifacı: önce düşen, sonra yaralı
  let busy=false;if(b.role==='sifa'){const A=mates();const dn=A.filter(q=>q.hp<=0&&hypot(q.x-b.x,q.z-b.z)<16).sort((p,q)=>hypot(p.x-b.x,p.z-b.z)-hypot(q.x-b.x,q.z-b.z))[0];if(dn){busy=true;gx=dn.x;gz=dn.z;stop=1.4;if(hypot(dn.x-b.x,dn.z-b.z)<2.2){b.lift=(b.lift||0)+dt;if(b.lift>1.6){b.lift=0;raise(dn.pid,50);R.pl[b.pid].heal+=50}}else b.lift=0}
   else if(b.cd2<=0){const w=A.filter(q=>q.hp>0&&q.hp<78&&hypot(q.x-b.x,q.z-b.z)<16).sort((p,q)=>p.hp-q.hp)[0];if(w){b.cd2=2.3;R.pl[b.pid].heal+=heal(w.pid,24);b.s=round(performance.now());b.combo=2;b.dur=.32;vfx('sifa',w.x,w.z);net.send('zfx',['sifa',r2(w.x),r2(w.z),{}])}else b.cd2=.4}}
  if(t&&!busy&&dl<20){const a=t.a,d=t.d,see=z.sight(b.x,b.z,a.x,a.z),l=d||1,dir={x:(a.x-b.x)/l,z:(a.z-b.z)/l}
   if(b.role==='tank'){gx=a.x;gz=a.z;stop=1.5*a.S.s;sp=5.4;face=a;if(b.cd2<=0&&d<7){b.cd2=9;m.taunt(b.pid,b.x,b.z,9,6);vfx('kis',b.x,b.z);net.send('zfx',['kis',r2(b.x),r2(b.z),{}])}if(d<2.1*max(1,a.S.s)&&b.cd<=0){b.cd=.95;b.combo=b.combo%3+1;b.dur=.46;b.s=round(performance.now());bank.play('swing',{vol:.25*near(b.x,b.z)});const A=a;setTimeout(()=>{if(R&&!A.dead&&b.hp>0)m.damage(A,30,dir,false,b.pid)},240)}}
   else{const rng=b.role==='adc'?10:9;if(see&&d<16){face=a;gx=b.x;gz=b.z;stop=99;if(d<5){gx=b.x-dir.x*3-dir.z*b.sd;gz=b.z-dir.z*3+dir.x*b.sd;stop=.2;sp=4}else if(d>rng){gx=a.x;gz=a.z;stop=rng}if(b.cd<=0){b.cd=b.role==='adc'?.5:.8;b.s=round(performance.now());b.combo=2;b.dur=.32;const o=[b.x+dir.x*.6+z.wx,b.y+1.42,b.z+dir.z*.6+z.wz],hit=rnd()<.86,e=[a.x+z.wx+(hit?0:rnd()-.5),a.y+1.15*a.S.s,a.z+z.wz+(hit?0:rnd()-.5)],q={k:b.k,o:o.map(r2),e:[e.map(r2)],p:b.pid};net.send('shot',q);net.emit('shot',q,b.pid);if(hit)m.damage(a,b.role==='adc'?24:12,dir,false,b.pid)}}else{gx=a.x;gz=a.z;stop=rng}}}
  // yürü
  const dg=hypot(gx-b.x,gz-b.z);let mx=0,mz=0;if(dg>stop){const w=z.path(b.x,b.z,gx,gz);if(w){mx=w[0]*sp;mz=w[1]*sp;b.far=max(0,b.far-dt)}else b.far+=dt}
  if(dl>26||b.far>3&&dl>5){const s=nearFree(lead.x,lead.z);b.x=s[0];b.z=s[1];b.far=0}
  for(const q of T_)if(q.id!==b.pid&&q.alive){const ex=b.x-q.x,ez=b.z-q.z,e=hypot(ex,ez);if(e<.9&&e>.01){mx+=ex/e*(.9-e)*5;mz+=ez/e*(.9-e)*5}}
  b.sx+=(mx-b.sx)*min(1,dt*9);b.sz+=(mz-b.sz)*min(1,dt*9);const nx=b.x+b.sx*dt,nz=b.z+b.sz*dt,x0=b.x,z0=b.z,st=z.S?.stair,no=(x,v)=>st&&abs(x-st.x)<2.1&&abs(v-st.z)<2.1;if(z.free(nx,b.z,.34,b.y)&&!no(nx,b.z))b.x=nx;if(z.free(b.x,nz,.34,b.y)&&!no(b.x,nz))b.z=nz
  b.v=hypot(b.x-x0,b.z-z0)/max(.001,dt);const w=face?atan2(-(face.x-b.x),-(face.z-b.z)):b.v>.5?atan2(-b.sx,-b.sz):b.yaw;b.yaw+=atan2(sin(w-b.yaw),cos(w-b.yaw))*min(1,dt*9);b.vis=!!face;b.pitch=face?-atan2(face.y+1.15*face.S.s-(b.y+1.45),hypot(face.x-b.x,face.z-b.z)):0}
 let bT=0,sT=0,cT=0
 function botsSend(dt){bT-=dt;if(bT>0)return;bT=.1;const t=performance.now(),k=ctx.zone();for(const b of bots){const d={t,p:pose(b),x:{h:ceil(b.hp),g:r2(b.pitch),s:b.s,z:k,ga:b.vis&&GUNS[b.k]?1:0,hu:b.hu}};const r=net.room()?.players.get(b.pid);if(r){r.pose=d.p;r.hp=b.hp;r.seen=Date.now()}net.room()?.fast.set(b.pid,d);net.emit('_pose',d,b.pid)}}
 // ═════ çıkış
 async function quit(silent){if(!R||S.devir)return
  if(!silent&&net.mode==='host'&&!(R.over>0)&&R.st!=='son'){const c=Object.entries(R.pl).find(([p,q])=>p!==me()&&!q.bot&&!q.gone&&net.room()?.players.has(p))?.[0],id=R.id;if(c){S.devir=true;await net.devret(c);S.devir=false;if(R?.id!==id)return}}
  const h=net.host;if(!silent&&net.mode){if(h)net.send('zend',1);else net.send('zgo',1,hostId())}const m=M();if(m){m.raid=null;m.hold=false;m.hk=1}clearBots();R=null;S.frozen=false;S.lift=null;S.rings.length=S.rains.length=0;for(const q of pool)q.m.visible=false;showB=false;document.body.classList.remove('sefer');for(const e of [party,bar,low,board])e.className='';if(S.stash){bag.unstash();S.stash=false}let t=0;for(const k of S.prizes)if(!bag.has(k)&&bag.space()&&bag.add(k,true)>=0)t++;if(t)notify('Ganimet çantada.',1800);S.prizes=[];ctx.stand();if(G().zone)G().zones.exit();if(team.solo())team.leave()}
 net.on('zend',()=>{if(R&&!net.host){notify('Sefer bitti.',1800);quit(true)}});net.on('_closed',()=>{if(R)quit(true);L=null;host='';if(open)draw()})
 const gone=pid=>{if(net.host&&L?.pl[pid])op(pid,{op:'out'});const p=R?.pl[pid];if(p&&!p.bot&&!p.gone){p.gone=1;p.ready=1;notify(p.n+' seferden ayrıldı.',1600)}};net.on('_left',gone);net.on('zgo',(d,from)=>gone(from));net.on('_geri',(d,pid)=>{if(net.host&&R?.pl[pid]&&R.st==='live')net.send('zm',[R.fl,M().snap(true)],pid)})
 net.on('zover',d=>{if(R){R.over=d.t;R.st='son';S.frozen=true;showB=true;drawBoard()}})
 // ═════ her kare
 function update(dt){
  if(L&&(!net.mode||net.host)&&L.cd>0&&!R){const c=ceil(L.cd);L.cd-=dt;if(L.cd<=0){begin();return}if(ceil(L.cd)!==c){bank.play('ui_switch_002',{vol:.35,rate:.8});share()}}else if(L&&L.cd>0&&!net.host){const c=ceil(L.cd);L.cd=max(.01,L.cd-dt);if(ceil(L.cd)!==c&&open)draw()}
  for(const q of pool)if(q.m.visible){q.t+=dt;const k=min(1,q.t/q.d),r=q.r0+(q.r1-q.r0)*(1-(1-k)**2);q.m.scale.set(r,1,r);q.m.material.opacity=q.o*(q.d>2?min(1,(q.d-q.t)*2,q.t*5):1-k);if(k>=1)q.m.visible=false}
  if(!R)return;if(!net.mode){quit(true);return}clock+=dt;const z=Z(),in_=!!z&&G().zone===z&&!G().busyZ
  if(R.st==='live'&&!G().zone&&!G().busyZ){quit();return}
  for(let i=0;i<4;i++)if(S.cd[i]>0)S.cd[i]=max(0,S.cd[i]-dt);S.siper-=dt;S.haste-=dt;if(S.shT>0){S.shT-=dt;if(S.shT<=0)S.sh=0}
  if(R.nx)R.nx.t=max(0,R.nx.t-dt)
  if(R.board>0){R.board-=dt;showB=R.board>0;if(!showB)board.className=''}
  if(R.over>0){R.over-=dt;if(R.over<=0){quit(true);return}}
  if(net.host&&in_){
   if(R.st==='yukle'){R.rT-=dt;const H=Object.entries(R.pl).filter(([,p])=>!p.bot&&!p.gone);if(R.ready.has(me())&&(H.every(([p])=>R.ready.has(p))||R.rT<=0)){net.send('zlive',R.fl);live()}}
   else if(R.st==='live'){
    const m={x:P.x-z.wx,y:P.y,z:P.z-z.wz,alive:fight.hp>0,pace:0},T_=targets(m);const d=min(.05,dt);for(const b of bots)botStep(b,d,T_)
    if(R.nx&&R.nx.t<=0){scores.stat('kat');goFloor(R.nx.n);return}
    // herkes yerdeyse kat baştan
    if(T_.every(t=>!t.alive)){R.wipe=(R.wipe||0)+dt;if(R.wipe>2.5){R.wipe=0;R.lives--;if(R.lives<=0){net.send('zover',{t:7});R.st='son';R.over=7;S.frozen=true;showB=true;drawBoard();net.send('zsc',sc())}else{notify('Ekip düştü. Kat baştan · '+R.lives+' hak',2600);net.send('zsay','Ekip düştü. Kat baştan · '+R.lives+' hak');goFloor(R.fl);return}}}else R.wipe=0}
   botsSend(dt);sT-=dt;if(sT<=0){sT=.1;if(net.mode==='host'&&R.st==='live'){const q=M().snap();if(q.length)net.send('zm',[R.fl,q])}}
   cT-=dt;if(cT<=0){cT=1.5;if(net.mode==='host')net.send('zsc',sc())}}
  else if(!net.host){cT-=dt;if(cT<=0){cT=1.2;if(S.hAcc){net.send('zhl',round(S.hAcc),hostId());S.hAcc=0}}}
  // şifa halkası ve ok yağmuru
  for(let i=S.rings.length-1;i>=0;i--){const q=S.rings[i];q.t-=dt;q.k-=dt;if(rnd()<dt*14){const a=rnd()*6.28,r=rnd()*4.8;chaos.sparks.emit(q.x+z.wx+cos(a)*r,.1,q.z+z.wz+sin(a)*r,0,1.2,0,{color:'#8dffb0',s:.05,life:1,g:-.4,d:1})}if(q.k<=0){q.k=.5;let n=0;if(fight.hp&&hypot(P.x-z.wx-q.x,P.z-z.wz-q.z)<5)n+=heal(me(),5);if(net.host)for(const b of bots)if(hypot(b.x-q.x,b.z-q.z)<5)n+=heal(b.pid,5);if(q.by===me())didHeal(n)}if(q.t<=0)S.rings.splice(i,1)}
  for(let i=S.rains.length-1;i>=0;i--){const q=S.rains[i];q.t-=dt;q.k-=dt;for(let j=0;j<2;j++)if(rnd()<dt*30){const a=rnd()*6.28,r=4.2*Math.sqrt(rnd());chaos.sparks.emit(q.x+z.wx+cos(a)*r,3.6,q.z+z.wz+sin(a)*r,0,-16,0,{color:'#ffe0a0',s:.05,life:.22,g:0,d:0})}if(q.k<=0){q.k=.4;bank.play('swing',{vol:.25*near(q.x,q.z),rate:2});if(q.mine)for(const a of foes())if(hypot(a.x-q.x,a.z-q.z)<4.4)M().damage(a,24,{x:rnd()-.5,z:rnd()-.5},false,me())}if(q.t<=0)S.rains.splice(i,1)}
  // düştüysen
  if(!fight.hp&&!S.up&&R.st==='live'&&S.down&&downT()<=0){S.up=1;S.upHp=40}
  // arkadaş kaldırma
  if(S.lift){const t=mates().find(m=>m.pid===S.lift.pid),d=t?hypot(t.x-(P.x-z.wx),t.z-(P.z-z.wz)):9;if(!t||t.hp>0||d>2.4||!fight.hp)S.lift=null;else{S.lift.t-=dt;if(S.lift.t<=0){S.lift=null;raise(t.pid,50);didHeal(50)}}}
  hudT-=dt;if(hudT<=0){hudT=.1;hud()}}
 const sc=()=>Object.entries(R.pl).map(([p,q])=>[p,round(q.dmg),round(q.heal),q.down,q.gone?1:0]);net.on('zsc',d=>{if(!R||net.host)return;for(const [p,a,b,c,g] of d)if(R.pl[p])Object.assign(R.pl[p],{dmg:a,heal:b,down:c,gone:g});if(showB)drawBoard()});net.on('zsay',t=>R&&!net.host&&notify(t,2400))
 // ═════ etkileşim: düşeni kaldır
 function cand(o,x,v){if(!R||!fight.hp)return;const z=Z();for(const m of mates()){if(m.me||m.hp>0)continue;const d=hypot(m.x-x,m.z-v);if(d<2.2)o.push({key:'zkal'+m.pid,label:S.lift?.pid===m.pid?'Kaldırılıyor':nameOf(m.pid)+' · kaldır',d:d-2,ic:'heart',at:[m.x+z.wx-1000,m.y+.5,m.z],ar:.9,act:()=>{if(!S.lift){S.lift={pid:m.pid,t:1.8};bank.play('rpg_cloth1',{vol:.5})}}})}}
 // ═════ ekran
 let hudT=0,barKey=''
 function drawBar(f){const r=role();if(bar.dataset.r!==r.n){bar.dataset.r=r.n;bar.style.setProperty('--c',r.c);bar.innerHTML=r.sk.map((s,i)=>`<button type="button" data-i="${i}" title="${s.n}: ${s.d}"><i></i>${icon(s.ic)}<kbd>${i+1}</kbd><b></b><small>${s.n}</small></button>`).join('')}
  [...bar.children].forEach((e,i)=>{const c=S.cd[i],k=c/r.sk[i].cd;e.style.setProperty('--k',k.toFixed(3));e.classList.toggle('cd',c>0);const t=c>0?(c<1?c.toFixed(1):String(ceil(c))):'';if(e.children[3].textContent!==t)e.children[3].textContent=t})}
 bar.onclick=e=>{const b=e.target.closest('button');if(b)skill(+b.dataset.i)}
 function hud(){const on=ctx.page()==='play'&&!!Z()&&G().zone===Z();bar.className=on?'on':'';if(on)drawBar()
  party.className=on?'on':'';if(on){const H=new Map(mates().map(m=>[m.pid,m.hp]));const h=Object.entries(R.pl).filter(([,p])=>!p.gone).map(([p,q])=>{const r=ROLES[q.role],hp=max(0,ceil(H.get(p)??0));return `<div class="${hp?'':'dn'}${p===me()?' me':''}" style="--c:${r.c}">${icon(r.ic)}<span>${esc(p===me()?ctx.name():q.n)}</span><em>${hp||'yerde'}</em><i><u style="transform:scaleX(${hp/100})"></u>${p===me()&&S.sh>0?`<s style="transform:scaleX(${min(1,S.sh/100)})"></s>`:''}</i></div>`}).join('')+`<p>${'♥'.repeat(max(0,R.lives))}</p>`;if(party.innerHTML!==h)party.innerHTML=h}
  let t='';if(R.st==='yukle'&&Z()&&G().zone===Z())t='<span>Ekip bekleniyor</span>';else if(!fight.hp&&R.st==='live')t=`<b>Yerdesin</b><span>Bir arkadaşın kaldırabilir · ${ceil(downT())}</span>`;else if(S.lift)t=`<span>Kaldırılıyor</span><i style="--k:${(1-S.lift.t/1.8).toFixed(2)}"></i>`;else if(S.siper>0)t='<span>Siper</span>';low.className=t&&ctx.page()==='play'?'on':'';if(low.innerHTML!==t)low.innerHTML=t
  if(showB){drawBoard()}board.className=showB&&ctx.page()==='play'?'on':''}
 function drawBoard(){if(!R)return;const h=`<div class="pvBox"><h2>${R.st==='son'?'Sefer bitti':R.board>0?'Kral Kemik düştü':'Mahzen · Kat '+R.fl}</h2><table><tr><th></th><th>Oyuncu</th><th>Hasar</th><th>Şifa</th><th>Düşme</th></tr>${Object.entries(R.pl).sort((a,b)=>b[1].dmg-a[1].dmg).map(([p,q])=>`<tr class="${p===me()?'me':''}${q.gone?' gone':''}"><td style="color:${ROLES[q.role].c}">${icon(ROLES[q.role].ic)}</td><td>${esc(p===me()?ctx.name():q.n)}${q.bot?' <small>bot</small>':''}</td><td>${round(q.dmg)}</td><td>${round(q.heal)}</td><td>${q.down}</td></tr>`).join('')}</table></div>`;if(board.innerHTML!==h)board.innerHTML=h}
 // ═════ kadro ekranı
 function draw(){if(R){panel.innerHTML=`<div class="pvBox"><div class="pvH"><h2>Mahzen</h2><button type="button" data-a="kapat" aria-label="Kapat">×</button></div><p class="pvInfo">Kat ${R.fl} · ${R.lives} hak</p><div class="pvAct"><button type="button" class="hot" data-a="kapat">Sefere dön</button><button type="button" data-a="cik">${net.host&&!team.solo()?'Seferi bitir':'Seferden çık'}</button></div></div>`;return}
  const hst=true,l=L||fresh(),mine=l.sl.indexOf(me()),rd=!!l.pl[me()]?.ready,best=max(l.fl,bestFloor()),F=[1];for(let k=6;k<=best;k+=5)F.push(k)
  panel.innerHTML=`<div class="pvBox rd"><div class="pvH"><h2>Mahzen</h2><button type="button" data-a="kapat" aria-label="Kapat">×</button></div>${l.run?'<p class="pvInfo">Şu an bir sefer sürüyor. Bitince kadro kurulur.</p>':`<div class="rdSl">${SLOT.map((r,i)=>{const q=ROLES[r],p=l.sl[i],o=p&&l.pl[p];return `<button type="button" data-s="${i}" class="${p===me()?'on':p?'full':''}" style="--c:${q.c}" ${p&&p!==me()?'disabled':''}><span class="rdT">${icon(q.ic)}<b>${q.n}</b></span><img alt="" src="${assetURL('thumbs/item-'+q.k+'.webp')}"><small>${q.s}</small><ul>${q.sk.map((s,j)=>`<li><kbd>${j+1}</kbd>${s.n}</li>`).join('')}</ul><em class="${o?.ready?'ok':''}">${p?esc(p===me()?ctx.name():o?.n||'')+(o?.ready?' · hazır':''):'Boş · bot oynar'}</em></button>`}).join('')}</div>${F.length>1?`<div class="pvSeg rdF">${F.map(k=>`<button type="button" data-f="${k}" class="${l.fl===k?'on':''}" ${hst?'':'disabled'}><b>Kat ${k}</b></button>`).join('')}</div>`:''}<div class="pvAct"><button type="button" class="hot" data-a="hazir" ${mine<0?'disabled':''}>${l.cd>0?'Başlıyor · '+ceil(l.cd):rd?'Hazırsın · vazgeç':'Hazırım'}</button>${net.mode?'':'<button type="button" data-a="oda">Arkadaşınla: oda kur</button>'}</div><p class="pvInfo">${mine<0?'Önce rolünü seç.':'Herkes hazır olunca başlar. Çantan kapıda kalır, içeride sınıfının silahı verilir.'}</p>`}</div>`}
 panel.onclick=e=>{if(e.target===panel)return close();const b=e.target.closest('button');if(!b||b.disabled)return;bank.play('ui_click_002',{vol:.4});if(b.dataset.s!==undefined){const i=+b.dataset.s;return ask(L?.sl[i]===me()?{op:'out'}:{op:'slot',i})}if(b.dataset.f)return ask({op:'fl',v:+b.dataset.f});const a=b.dataset.a;if(a==='kapat')close();else if(a==='cik'){close();quit()}else if(a==='hazir')ask({op:'ready',v:!L?.pl[me()]?.ready});else if(a==='oda'){close();team.open()}}
 function openP(){if(open)return;if(!R&&ctx.pvpBusy())return notify('Önce PvP maçını bitir.');if(!R){if(net.mode&&!net.host)net.send('zl',{op:'bak'});else if(!L)L=fresh()}open=true;draw();panel.className='on';ctx.unlock()}
 function close(){if(!open)return;open=false;panel.className='';if(!R&&L?.sl.includes(me())){if(!net.mode||!L.pl[me()]?.ready)ask({op:'out'});else notify('Hazırsın. Herkes hazır olunca sefer başlar.',2400)}ctx.lock()}
 function key(e,down){const k=e.code;if(open){if(down&&k==='Escape'){e.preventDefault();close()}return k!=='F11'}if(!R)return false;if(k==='Tab'){e.preventDefault();if(!(R.board>0||R.st==='son')){showB=down;hudT=0}return true}
  if(!down)return false;if(ctx.page()!=='play')return false;if(/^Digit\d$/.test(k)){e.preventDefault();if(!e.repeat&&+k.slice(5)<5&&+k.slice(5)>0)skill(+k.slice(5)-1);return true}return ['KeyQ','KeyY','KeyU','KeyX','KeyL','KeyM'].includes(k)}
 net.on('_yonetici',()=>{host=net.yonetici;if(!net.host){bots=[];return}
  const Od=net.room();if(!R){if(L){delete L.run;share()}for(const pid of [...Od.players.keys()])if(/^zbot/.test(pid)){Od.players.delete(pid);net.emit('_left',pid)}return}
  R.host=me();R.ready=new Set(Object.entries(R.pl).filter(([,p])=>!p.bot&&!p.gone).map(([p])=>p));R.rT=22;const z=Z()
  for(const a of M()?.all||[]){a.sx=undefined;a.ls='';a.sd=0;if(a.st==='uyku'&&a.seen)a.st='idle'}
  bots=[];for(const [pid,p] of Object.entries(R.pl)){if(!p.bot||p.gone)continue;const r=Od.players.get(pid),q=team.peers.get(pid),o=q?.pose||r?.pose,b=mkBot(pid,p.n,p.role,r?.appearance);if(o&&z)Object.assign(b,{x:o[0]-z.wx,y:o[1],z:o[2]-z.wz,yaw:o[3]});b.hp=q?.x?.h??100;bots.push(b)}})
 return {S,open:openP,close,update,key,taken,fell,mayRevive,revive,quit,skill,cand,ask,get isOpen(){return open},get on(){return !!R},get frozen(){return !!R&&S.frozen},get haste(){return S.haste>0?1.7:1},get R(){return R},get L(){return L},get bots(){return bots},tag:q=>R?R.pl[q.pid]?'dost':'yok':''}
}

