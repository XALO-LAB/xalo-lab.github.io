
import {dk} from './dokun.js'
import * as T from './three.js'
import {makeTopIsaret,dusecek,den} from './topis.js'
// ═══════════════ v17 takım maçı ═══════════════
// Turuncu (kale −x, +x’e hücum) · Yeşil (kale +x, −x’e hücum). Robot kaleciler takımların kalecisidir.
// Lobideki herkes takım seçince 5 sn sonra başlar: 6 ya da 7 dakika; berabere biterse 1 dakikalık altın gol. Eksik yerler botla dolar.
// Çok oyunculu sözleşme (canlı sunucuda karşılanması gerekir; yoksa maç yalnız bu cihazda oynanır):
//   POST /api/match  ← {d:{…}}  (x-guest başlığı ile; oyuncunun son paketi odada saklanır)   → {me:pid, all:[{pid,name,d,at}], now}
//   En küçük pid’li katılımcı yöneticidir: topu, botları, saati ve skoru o hesaplar (d.host). Ötekiler konum ve vuruş (d.kicks) gönderir.
const {sin,cos,abs,min,max,hypot,PI:pi,random:rnd,atan2,floor,ceil,sign,sqrt,exp}=Math
// vuruş açısı: güçle yükselir. ,6 alçak sert · ,8 üst köşe · 1 ve üstü üstten gider
export const loft=(p,dy=0)=>Math.max(.03,Math.min(.75,.035+.40*Math.pow(Math.max(0,p),1.55)+Math.max(-.12,Math.min(.35,dy))*.55))
export const TEAMS=[{n:'Turuncu',c:'#ff7a1a',d:'#8c3a06',dir:1},{n:'Yeşil',c:'#8fe01e',d:'#2f5a06',dir:-1}]
const NAMES=['Kaan','Efe','Deniz','Burak','Emre','Mert','Arda','Cem','Onur','Tolga'],DIFF=[{n:'Kolay',v:4.5,err:1.0,tk:.28,trap:8,think:.30,gk:.12},{n:'Orta',v:5.2,err:.60,tk:.42,trap:10.5,think:.20,gk:.42},{n:'Zor',v:5.75,err:.34,tk:.56,trap:13,think:.13,gk:.75}]
export function makeMatch(ctx,F){
 const {bank,chaos,notify,scores,fight,hero,shake,slow,buildActor,removeActor,team,lock,unlock,icon,bag,setYaw,GS}=ctx,{CX,CZ,HL,HW,GW,GH,BR,O,B,W,st}=F
 const M={st:'off',size:2,diff:1,len:6,mine:null,bot:1,ready:false,t:0,clock:0,golden:false,score:[0,0],pl:[],touches:[],owner:null,ownT:0,re:null,feed:[],away:0,idle:0,open:false,host:true,view:'team',res:null,kn:0}
 {const g=GS.match;if(g){M.bot=g.bot??1;M.size=g.size||2;M.diff=g.diff??1;M.len=g.len||6}}
 const ball=()=>st.ball,bx=()=>ball().pos.x-O.x,bz=()=>ball().pos.z-O.z,me=()=>M.pl.find(p=>p.me),live=()=>M.st==='play'||M.st==='kick'
 const nameOf=()=>inRoom()&&team().myName?.()||scores.me()
 // ── oyuncular
 const ringG=new T.RingGeometry(.34,.42,40);ringG.rotateX(-pi/2);const arrowG=new T.CircleGeometry(.12,3);arrowG.rotateX(-pi/2)
 const ringM=TEAMS.map(t=>new T.MeshBasicMaterial({color:t.c,transparent:true,opacity:.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3})),mark=new T.Mesh(new T.ConeGeometry(.11,.2,4),new T.MeshBasicMaterial({color:'#ffffff',toneMapped:false,transparent:true,opacity:.95}));mark.rotation.x=pi;mark.visible=false;B.add(mark)
 const LOOK=t=>{const f=rnd()<.25;return {body:f?'Female':'Male',top:'futbol',bottom:'basket_sort',shoes:'spor',outer:'',hat:'',eyes:'',hair:f?['atkuyrugu','kut','dalgali'][floor(rnd()*3)]:['fade','dagin','geriye','kivircik','perdeli'][floor(rnd()*5)],beard:f?'':['','','kisa','kirli','biyik'][floor(rnd()*5)],skin:['light','tan','olive','brown','dark'][floor(rnd()*5)],build:['','','ince','iri'][floor(rnd()*4)],colors:{top:TEAMS[t].c,top2:TEAMS[t].d,bottom:'#17171a'},extras:{}}}
 function player(o){const p={x:0,z:0,yaw:0,vx:0,vz:0,sp:0,g:0,a:0,s:0,ps:0,tk:0,fl:0,yc:0,cool:0,th:rnd()*.2,hold:0,tx:0,tz:0,run:0,side:rnd()<.5?-1:1,fight:{hp:1,gear:0,strike:0,hurt:0,combo:3,dur:.6,fall:0,react:0},...o}
  p.ring=new T.Mesh(ringG,ringM[p.team]);p.ring.renderOrder=2;B.add(p.ring)
  if(p.bot){p.actor=buildActor({v2:LOOK(p.team)});B.add(p.actor.object);p.actor.object.visible=true}
  return p}
 function drop(p){p.ring.removeFromParent();if(p.actor){removeActor(p.actor)}}
 const clearPl=()=>{for(const p of M.pl)drop(p);M.pl=[];mark.visible=false}
 const spot=(team,i,kick)=>{const d=TEAMS[team].dir;return [[CX-d*(kick?.8:2.6),0],[CX-d*4.6,-2.6],[CX-d*4.6,2.6],[CX-d*7.2,0]][i]||[CX-d*6,(i%2?1:-1)*1.5]}
 // ── ağ (oda varsa)
 const net={all:[],off:false,t:0,busy:false,me:'',at:0,kicks:[],seen:new Map()}
 const inRoom=()=>!!team()?.active?.()
 async function sync(){
  if(net.busy||net.off||!inRoom())return;net.busy=true
  try{const p=ctx.P(),d={n:nameOf(),team:M.mine,p:[r2(p.x-O.x),r2(p.z-O.z),r2(hero.rotation.y),r2(ctx.pace())],kicks:net.kicks.slice(-6)};if(M.host&&M.st!=='off'&&M.st!=='count')d.host=pack();const ayar=net.ayar;net.ayar=null
   const res=await fetch('/api/match',{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json','X-Kartal':'match',...team().headers()},body:JSON.stringify({d,ayar:ayar||undefined})});if(!res.ok)throw res.status
   const q=await res.json();net.me=q.me;net.all=q.all||[];net.at=performance.now();if(q.ayar)net.tam=true;if(q.ayar&&!net.ayar&&!kosu()){const y=q.ayar;if(y.size!==M.size||y.len!==M.len||y.diff!==M.diff||y.bot!==M.bot){Object.assign(M,y);draw()}}merge();GONENCIYIZ_ORTAK.futbol(!kosu()&&M.mine!=null);if(M.open)draw()}
  catch(e){if(e===404||e===405||e===501){net.off=true;M.host=true;net.all=[];if(M.mine!=null)notify('Sunucu maç eşlemesini desteklemiyor. Maç bu cihazda oynanır.',2600)}}
  finally{net.busy=false}
 }
 const r2=v=>Math.round(v*100)/100
 const online=()=>inRoom()&&!net.off
 const members=()=>online()?net.all.filter(q=>q.pid!==net.me).map(q=>({pid:q.pid,name:q.name||q.d?.n||'Oyuncu',team:q.d?.team??null,d:q.d||{}})):[]
 const kosu=(s=M.st)=>/^(kick|play|goal)$/.test(s)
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
 function pack(){const q=ball();return {mid:M.mid,dev:M.dev||0,st:M.st,t:r2(M.t),clock:r2(M.clock),golden:M.golden,score:M.score,size:M.size,diff:M.diff,re:M.re?[M.re.team,M.re.type]:null,feed:M.feed.slice(-4).map(f=>[f.id,f.h]),own:M.owner?.id||'',ball:[bx(),q.pos.y,bz(),q.vel.x,q.vel.y,q.vel.z].map(r2),pl:M.pl.map(p=>[p.id,p.team,p.name,r2(p.x),r2(p.z),r2(p.yaw),r2(p.sp),p.kn||0,p.g,p.a,p.s,p.ps,p.bot?1:0,p.dus||0,p.dk||0,p.gx||0,p.gz||0,p.tk||0])}}
 function merge(){
  const h=hostPid(),once=M.host;M.host=!online()||h===undefined||h===net.me;if(M.host&&!once&&kosu())devral();if(M.host&&kosu())kadro()
  if(M.host){for(const m of members()){const p=M.pl.find(q=>q.id===m.pid);if(!p)continue;const [x,z,yaw,sp]=m.d.p||[p.x,p.z,p.yaw,0];p.nx=x;p.nz=z;p.yaw=yaw;p.sp=sp
     for(const k of m.d.kicks||[]){const s=net.seen.get(m.pid)||0;if(k[0]<=s)continue;net.seen.set(m.pid,k[0]);if(k[5]==='cagri'){for(const m of M.pl)if(m!==p&&m.team===p.team&&m.bot)m.call=1.8;continue}if(k[5]==='mudahale'){if(live()&&!M.re){p.x=p.nx;p.z=p.nz;stand(p,k[1],k[3])}continue}if(k[5]==='kayma'){if(live()){p.yaw=yaw;p.sp=max(sp,4);slide(p)}continue}if(live()&&may(p)&&hypot(p.nx-bx(),p.nz-bz())<2.6)strike(p,{x:k[1],y:k[2],z:k[3]},k[4],k[5])}}return}
  const H=net.all.find(q=>q.pid===h)?.d?.host;if(!H)return;if(M.mine==null&&H.pl.some(q=>q[0]===net.me)||M.done===H.mid||H.st==='end'&&!kosu()||H.st==='count')return;const was=M.st,benvar=!!me(),eskiMac=M.mid;if(eskiMac!==H.mid)clearPl();M.dev=H.dev||0;M.mid=H.mid;Object.assign(M,{st:H.st,t:H.t,clock:H.clock,golden:H.golden,score:H.score,size:H.size,diff:H.diff,re:H.re?{team:H.re[0],type:H.re[1],t:0}:null})
  for(const id of M.pl.map(p=>p.id))if(!H.pl.some(q=>q[0]===id)){const p=M.pl.find(q=>q.id===id);drop(p);M.pl.splice(M.pl.indexOf(p),1)}
  for(const q of H.pl){let p=M.pl.find(v=>v.id===q[0]);if(!p){p=player({id:q[0],team:q[1],name:q[2],me:q[0]===net.me,bot:!!q[12],x:q[3],z:q[4],dus:q[13]});M.pl.push(p)}if(q[13]!==p.dus){p.dus=q[13];if(p.me)ctx.knock(q[14]<1?1.2:2.2)}if(p.me&&eskiMac===H.mid&&benvar){if(q[8]>p.g){scores.stat('goal');chaos.event('goal',150,ball().pos)}if(q[9]>p.a){scores.stat('assist');chaos.event('assist',90,ball().pos);notify('Asist!',1400)}}p.gx=q[15];p.gz=q[16];if(!p.me){p.nx=q[3];p.nz=q[4];p.yaw=q[5];p.sp=q[6];if(q[7]!==p.kn){p.kn=q[7];p.fight.strike=performance.now()}}[p.g,p.a,p.s,p.ps]=q.slice(8,12);p.tk=q[17]??p.tk}
  M.nb=H.ball;{const o=M.pl.find(p=>p.id===H.own)||null;if(!(o?.me&&M.pred>performance.now())){M.owner=o;M.ownT=o?.7:0}} // sahiplik bir sonraki pakete dek sürer; vurduktan sonra gelen eski paket topu geri vermez
  {const p=me();if(p&&(!benvar||eskiMac!==H.mid)){p.x=p.gx;p.z=p.gz;gir(p);bank.play('whistle2',{vol:.45,jitter:0})}else if(was!==M.st&&M.st==='kick'&&p)ctx.warp(p.gx+O.x,p.gz+O.z,-TEAMS[p.team].dir*pi/2)}if(was!==M.st){if(M.st==='kick')F.place(CX,CZ);if(M.st==='end')finish(true)}for(const [id,h2] of H.feed)if(!M.feed.some(f=>f.id===id))say(etiket(h2),id)
 }
 // ── akış
 function joinTeam(t){
  if(kosu()&&me())return
  M.mine=M.mine===t?null:t;M.kt=performance.now();bank.play('ui_click_002',{vol:.35});if(!kosu())M.st=M.mine==null?'off':'count';net.t=0;draw();sync()
 }
 // oto: kendiliğinden başlar · elle: 'Başlat' açılır
 function hazir(){const L=lobi(),N=[0,1].map(t=>L.filter(p=>p.team===t).length);if(!online())return {N,oto:true,elle:false};return {N,oto:!!M.bot||N[0]>=M.size&&N[1]>=M.size,elle:N[0]>0&&N[1]>0}}
 const eksik=()=>{const {N,elle}=hazir();return elle?'Kadro dolunca başlar. Beklemeden de başlatabilirsin.':N[0]+N[1]>0?(N[0]?TEAMS[1].n:TEAMS[0].n)+' takımına rakip bekleniyor':''}
 function begin(){
  clearPl();const mine=[{id:online()?net.me:'me',name:nameOf(),team:M.mine,me:true},...lobi().filter(m=>!m.me).map(m=>({id:m.pid,name:m.name,team:m.team,net:true}))];M.host=true
  const N=[0,1].map(t=>mine.filter(p=>p.team===t).length),size=max(M.size,...N),names=[...NAMES].sort(()=>rnd()-.5)
  for(const p of mine)M.pl.push(player(p));if(M.bot||!online())for(const t of [0,1])for(let i=N[t];i<size;i++)M.pl.push(player({id:'b'+t+i,name:names.pop(),team:t,bot:true}))
  M.mid=String(floor(rnd()*1e9));M.dev=0;M.bos=0;M.cikti=false;M.score=[0,0];M.golden=false;M.clock=M.len*60;M.touches=[];st.run=null;gir()
  kickoff(rnd()<.5?0:1,true)
 }
 function place(p){if(!p)return;const L=M.pl.filter(q=>q.team===p.team),i=L.indexOf(p),[x,z]=spot(p.team,i,M.kick===p.team);p.x=x;p.z=CZ+z;p.vx=p.vz=0;p.yaw=-TEAMS[p.team].dir*pi/2;if(p.me)ctx.warp(p.x+O.x,p.z+O.z,p.yaw)}
 function kickoff(t,first){
  M.st='kick';M.t=1.5;M.kick=t;M.re={team:t,type:'orta',t:0};M.owner=null;M.touches=[];M.idle=0;F.place(CX,CZ)
  for(const s of [0,1]){const L=M.pl.filter(p=>p.team===s);if(s===t){const h=L.find(p=>p.me)||L.find(p=>p.net);if(h){L.splice(L.indexOf(h),1);L.unshift(h)}}L.forEach((p,i)=>{const [x,z]=spot(s,i,s===t);p.x=x;p.z=CZ+z;p.vx=p.vz=p.sp=0;p.yaw=-TEAMS[s].dir*pi/2;p.hold=0;p.nx=undefined;p.gx=r2(p.x);p.gz=r2(p.z);if(p.me&&(first||!(M.away>0)))ctx.warp(p.x+O.x,p.z+O.z,p.yaw)})}
  bank.play(first?'whistle2':'whistle1',{vol:.45,jitter:0});if(first)say('Maç başladı · '+M.len+' dakika')
 }
 // oda sunucusu gelen metinde < yerine ‹ koyar; yalnız bizim yazdığımız etiketler geri açılır
 const etiket=h=>String(h).replace(/‹(\/?(?:b|small)(?: style="color:#[0-9a-f]{3,8}")?)>/gi,'<$1>')
 function say(h,id){M.feed.push({id:id??++M.kn,h,t:4.2});if(M.feed.length>5)M.feed.shift();hud.feed()}
 // ── top teması ve vuruş
 const may=p=>(M.st==='play'||M.st==='kick'&&M.t<=0)&&(!M.re||M.re.team===p.team)
 function touch(p,kind){
  if(M.direct&&M.direct.p!==p)M.direct=null
  const L=M.touches,l=L[L.length-1];if(!l||l.p!==p||kind!=='dokunus'){const n=performance.now();L.push({p,t:n,t0:n,t1:n,kind});if(L.length>8)L.shift()}else l.t1=performance.now()
  if(M.owner!==p&&kind==='dokunus')p.hold=0;if(kind==='dokunus'){M.owner=p;M.ownT=.28}M.idle=0
  if(M.re&&M.re.team===p.team){M.re=null}if(M.st==='kick')M.st='play'
 }
 function strike(p,v,curl=0,kind='pas',pw=.6){
  const q=ball(),re=M.re;M.thr=null;q.sleep=false;q.age=.12;q.scored=false;q.vel.set(v.x,v.y,v.z);q.curl=curl||0;const s=hypot(v.x,v.z);q.ang.set(v.z/BR,0,-v.x/BR);if(v.y>1.2)q.ang.multiplyScalar(.4)
  touch(p,kind==='tacat'||kind==='asirt'?'pas':kind==='kafa'||kind==='vole'?'sut':kind);M.direct=re?{type:re.type,p}:null;M.owner=null;p.lock=.38;p.cool=.35;const L_=(q.pos.x-O.x-p.x)*cos(p.yaw)-(q.pos.z-O.z-p.z)*sin(p.yaw);p.fight.foot={k:kind==='asirt'?'pas':kind,t0:performance.now(),d:kind==='pas'?.42:kind==='tacat'?.55:.6,p:pw,s:L_<-.05?'l':'r'};p.kn=(p.kn||0)+1;if(kind==='pas'||kind==='tacat'||kind==='asirt')p.ps++;else p.s++
  bank.play('kick',{vol:min(1,(.3+s*.03)/(1+hypot(p.x-(ctx.P().x-O.x),p.z-(ctx.P().z-O.z))*.05)),rate:kind==='pas'?1.15:.95});M.idle=0
 }
 // yerden giden topun mesafesine göre ilk hız (sürtünme .62/sn)
 const passV=d=>max(6.2,min(17,4.4+d*.86))
 function shotV(p,tx,ty,tz,sp){const x=bx(),z=bz(),dx=tx-x,dz=tz-z,d=hypot(dx,dz)||1,t=d/sp;return {x:dx/d*sp,y:max(.2,(ty-BR)/t+.5*chaos.G*t),z:dz/d*sp}}
 // pas hedefi: bakış yönüne en yakın ve önü açık arkadaş
 function mateFor(p,ax,az,cone=.62){let b=null,bs=9;for(const m of M.pl){if(m===p||m.team!==p.team)continue;const dx=m.x-p.x,dz=m.z-p.z,d=hypot(dx,dz);if(d<1.4)continue;const an=Math.acos(max(-1,min(1,(dx*ax+dz*az)/d)));if(an>cone)continue;const s=an*1.6+d*.02+lane(p.x,p.z,m.x,m.z,p.team)*.35;if(s<bs){bs=s;b=m}}return b}
 // pas yolundaki rakip riski 0–1
 function lane(x0,z0,x1,z1,t){const dx=x1-x0,dz=z1-z0,l=hypot(dx,dz)||1;let r=0;for(const o of M.pl){if(o.team===t)continue;const u=((o.x-x0)*dx+(o.z-z0)*dz)/(l*l);if(u<.05||u>1.05)continue;const d=hypot(o.x-x0-dx*u,o.z-z0-dz*u);r=max(r,1-d/(.7+u*l*.09))}return max(0,min(1,r))}
 // oyuncu girdisi (gfoot çağırır): kind 'pas' | 'sut', güç 0–1
 function human(kind,dir,pw,curl){
  const p=me();if(!p||!may(p))return false;const l=hypot(dir.x,dir.z)||1,ax=dir.x/l,az=dir.z/l;let v
  if(M.thr===p){ // taç: iki elle, başın üstünden
   const m=mateFor(p,ax,az,.9),d=m?hypot(m.x-bx(),m.z-bz()):7,t=.5+d*.035,tx=m?m.x+(m.vx||0)*t*.6:bx()+ax*7,tz=m?m.z+(m.vz||0)*t*.6:bz()+az*7,L=hypot(tx-bx(),tz-bz())||1,s=min(13,L/t);v={x:(tx-bx())/L*s,y:max(-1,(.5-ball().pos.y)/t+.5*chaos.G*t),z:(tz-bz())/L*s};if(m)m.expect=1.8;kind='tacat';bank.play('swing',{vol:.4})}
  else if(kind==='asirt'){const m=mateFor(p,ax,az,.8),d=m?max(4.5,hypot(m.x-bx(),m.z-bz())):7.5,t=.55+d*.05,tx=m?m.x+(m.vx||0)*t*.6:bx()+ax*d,tz=m?m.z+(m.vz||0)*t*.6:bz()+az*d,L=hypot(tx-bx(),tz-bz())||1;v={x:(tx-bx())/L*L/t,y:.5*chaos.G*t,z:(tz-bz())/L*L/t};if(m)m.expect=2}
  else if(kind==='kafa'){const T_=TEAMS[p.team],gx=CX+T_.dir*HL,k=(gx-bx())*ax>0?(gx-bx())/ax:99;let tz=bz()+az*k;const s=10.5+pw*3;if(k<14&&abs(tz-CZ)<GW+2.2){tz=CZ+sign(tz-CZ)*min(GW-.3,abs(tz-CZ));v=shotV(p,gx,.5+rnd()*1.1,tz,s)}else v={x:ax*s,y:1.2+max(-1,dir.y/l*4),z:az*s}}
  else if(kind==='pas'){const m=mateFor(p,ax,az);if(m){const d=hypot(m.x-bx(),m.z-bz()),s=passV(d),lead=min(.55,d/s*.6),tx=m.x+(m.vx||0)*lead,tz=m.z+(m.vz||0)*lead,L=hypot(tx-bx(),tz-bz())||1;v={x:(tx-bx())/L*s,y:d>11?2.2:.3,z:(tz-bz())/L*s};m.expect=1.6}else v={x:ax*10.5,y:.4,z:az*10.5}}
  else{const T_=TEAMS[p.team],gx=CX+T_.dir*HL,sp=14+pw*(kind==='vole'?12:10.5),up=loft(pw,dir.y/l);let tx=ax,tz=az;const k=(gx-bx())*ax>0?(gx-bx())/ax:0
   if(k>0&&k<30){let z=bz()+az*k;const over=abs(z-CZ)-(GW-.26);if(over>0&&over<1.8)z=CZ+sign(z-CZ)*(GW-.26+max(0,over-.7));z+=(rnd()-.5)*(.12+pw*pw*.55);const L=hypot(gx-bx(),z-bz())||1;tx=(gx-bx())/L;tz=(z-bz())/L}
   v={x:tx*sp*cos(up),y:sp*sin(up),z:tz*sp*cos(up)};if(pw>.92&&!curl){const q=ball();q.knuck=.7;q.kp=rnd()*6}}
  strike(p,v,curl,kind,pw);p.fight.foot&&(fight.foot=p.fight.foot);if(!M.host)net.kicks.push([++M.kn+floor(performance.now()),r2(v.x),r2(v.y),r2(v.z),r2(curl||0),kind]),M.pred=performance.now()+420
  return true
 }
 // ── topsuz hareketler
 const myBall=()=>{const p=me(),o=M.owner||M.touches[M.touches.length-1]?.p;return !!p&&!!o&&o!==p&&o.team===p.team}
 // E ya da takım toptayken tık: kol kaldırıp pas ister
 function call(){const p=me();if(!p||!live())return false;if(performance.now()-(M.callT||0)<700)return true;M.callT=performance.now();fight.foot={k:'cagri',t0:performance.now(),d:1.0};p.fight.foot=fight.foot;for(const m of M.pl)if(m!==p&&m.team===p.team&&m.bot)m.call=1.8;bank.play('ui_switch_002',{vol:.3});chaos.floatText('Pas!',O.x+p.x,2.35,O.z+p.z);if(!M.host)net.kicks.push([++M.kn+floor(performance.now()),0,0,0,0,'cagri']);return true}
 // ayakta müdahale: ayak topa uzanır. Önden ve yandan temiz, arkadan riskli
 function tackle(){const p=me();if(!p||M.st!=='play'||M.re||M.dead)return myBall()&&call();if(myBall())return call();if(p.cool>0||p.sl)return true;stand(p,-sin(ctx.yaw()),-cos(ctx.yaw()));if(!M.host)net.kicks.push([++M.kn+floor(performance.now()),r2(-sin(ctx.yaw())),0,r2(-cos(ctx.yaw())),0,'mudahale']);return true}
 // Karar şansa değil yere bakar: ayak topa, taşıyanın gövdesinden önce varıyorsa kapılır. Top gövdenin arkasındaysa kapılmaz.
 function kapma(p,o){const dx=bx()-p.x,dz=bz()-p.z,d=hypot(dx,dz),ox=o.x-p.x,oz=o.z-p.z,e=hypot(ox,oz)
  if(d>(p.me||p.net?1.75:1.2))return 'uzak';if(ball().pos.y>1)return 'hava';if(o.lock>0&&M.owner!==o)return 'uzak'
  const u=max(0,min(1,(ox*dx+oz*dz)/(d*d||1))),yol=hypot(ox-dx*u,oz-dz*u);return u>.12&&u<.93&&yol<.3&&e<d?'arkada':'tamam'}
 function stand(p,fx,fz){
  const dx=bx()-p.x,dz=bz()-p.z,d=hypot(dx,dz);p.cool=p.me?.55:.9;p.fight.foot={k:'mudahale',t0:performance.now(),d:.5,s:dx*-fz+dz*fx>0?'r':'l'};if(p.me){fight.foot=p.fight.foot;ctx.face?.(atan2(-fx,-fz));if(d<2.4)ctx.lunge(min(4.5,1.6+d*1.4));scores.stat('tackle')}bank.play('swing2',{vol:p.me?.22:.1})
  if(p.me&&M.owner&&M.owner.team!==p.team){const k=kapma(p,M.owner);if(k==='arkada')chaos.floatText('Top gövdesinin arkasında',O.x+p.x,2.2,O.z+p.z);else if(k==='uzak'&&d>2.3)chaos.floatText('Uzaktasın',O.x+p.x,2.2,O.z+p.z)}
  // ayak topa varana dek süre geçer: taşıyan o arada dönerse müdahale boşa gider
  if(M.host)p.mud={t:p.me||p.net?.1:.2,fx,fz}}
 function standHit(p){const {fx,fz}=p.mud;p.mud=null;if(!live()||M.re||M.dead||p.down>0)return;const o=M.owner,dx=bx()-p.x,dz=bz()-p.z,d=hypot(dx,dz),ah=(dx*fx+dz*fz)/(d||1)
  if(!o||o.team===p.team||ball().pos.y>1){if(!o&&d<1.1&&ah>0&&ball().pos.y<.7){const q=ball();q.sleep=false;q.vel.set(fx*6,1,fz*6);touch(p,'mudahale');p.lock=.25;bank.play('kick',{vol:.35,rate:1.2})}return}
  if(ah<.05)return;const k=kapma(p,o)
  if(k==='tamam'){if(p.bot&&rnd()>DIFF[M.diff].tk+.3)return;if(o.bot&&rnd()<[.04,.14,.26][M.diff]){o.kac=.45;o.kacY=dx*fz-dz*fx>0?1:-1;if(p.me)chaos.floatText('Çalım yedin',O.x+p.x,2.2,O.z+p.z);return}steal(p,o,fx,fz)}
  else if(k==='arkada'&&hypot(p.x-o.x,p.z-o.z)<.85&&(p.x-o.x)*-sin(o.yaw)+(p.z-o.z)*-cos(o.yaw)<0&&rnd()<.35)foul(p,o)
 }
 // kayarak müdahale: bulunduğu yönde yarım saniye kayar. Önce topa değerse temiz, önce adama değerse faul
 function slide(p=me()){if(!p||!live()||M.st!=='play'||M.re||M.dead)return !!p;if(p.sl||p.cool>0)return true;const y=p.me?(ctx.pace()>1?hero.rotation.y:ctx.yaw()):p.yaw,fx=-sin(y),fz=-cos(y);p.sl={t:0,fx,fz,ball:false,v:max(6.4,min(8.6,p.sp+2.6))};p.cool=1.5;const dx=bx()-p.x,dz=bz()-p.z;p.fight.foot={k:'kayma',t0:performance.now(),d:.98,s:dx*-fz+dz*fx>0?'r':'l'};if(p.me){fight.foot=p.fight.foot;ctx.slide(y,.62,p.sl.v);if(!M.host)net.kicks.push([++M.kn+floor(performance.now()),0,0,0,0,'kayma']);scores.stat('tackle')}bank.play('slip',{vol:p.me?.6:.25,rate:.8});bank.play('leafstep',{vol:.5,rate:.7});return true}
 function slideStep(p,dt){const s=p.sl;s.t+=dt;if(rnd()<dt*60)chaos.bits.emit(O.x+p.x+s.fx*.3+(rnd()-.5)*.4,.05,O.z+p.z+s.fz*.3+(rnd()-.5)*.4,-s.fx*1.5+(rnd()-.5)*2,1+rnd()*1.8,-s.fz*1.5+(rnd()-.5)*2,{color:rnd()<.6?'#3f7a24':'#5a3d22',s:.035,life:.6,g:9,bounce:.1})
  if(!p.me){const k=s.v*max(0,1-s.t/.72);p.vx=s.fx*k;p.vz=s.fz*k}
  if(s.t>.95){p.sl=null;p.cool=max(p.cool,.25);return}if(s.t>.58||!M.host)return
  const tx=p.x+s.fx*.85,tz=p.z+s.fz*.85,q=ball();if(!s.ball&&hypot(bx()-tx,bz()-tz)<.72&&q.pos.y<.65&&!M.dead){s.ball=true;const o=M.owner;if(o&&o.team!==p.team){o.lock=1;o.cool=1;p.tk++;if(p.me){chaos.floatText('Temiz müdahale',O.x+p.x,1.7,O.z+p.z);chaos.event('tackle',35,q.pos)}if(rnd()<.55)fallP(o,.55)}M.owner=null;touch(p,'mudahale');q.sleep=false;q.vel.set(s.fx*(5.5+rnd()*3)+(rnd()-.5)*2,1.2+rnd()*1.6,s.fz*(5.5+rnd()*3)+(rnd()-.5)*2);p.lock=.3;bank.play('kick',{vol:.55,rate:.95})}
  if(!s.ball||s.t>.34)for(const o of M.pl)if(o!==p&&o.team!==p.team&&!o.down&&hypot(o.x-tx,o.z-tz)<.52){if(s.ball){fallP(o,.5);s.t=.6}else foul(p,o);break}}
 // yere düşme: k<1 kısa sendeleme
 function fallP(o,k=1){if(o.down>0)return;o.down=k<1?.95:1.7;o.dus=(o.dus||0)+1;o.dk=k;o.lock=max(o.lock||0,o.down);if(o.me){ctx.knock(k<1?1.2:2.2)}else{o.fight.fall=.01;o.fight.foot=null}bank.play('bodyfall',{vol:.5});if(M.owner===o)M.owner=null}
 function foul(p,o){if(M.dead)return;p.fl++;fallP(o,1);M.owner=null;const hard=p.sl&&!p.sl.ball&&(p.x-o.x)*-sin(o.yaw)+(p.z-o.z)*-cos(o.yaw)<0;if(p.sl)p.sl.t=.6;let x=o.x-CX,z=o.z-CZ;const dg=TEAMS[o.team].dir*(HL-abs(0));x=max(-HL+1,min(HL-1,x));z=max(-HW+.8,min(HW-.8,z));if(TEAMS[o.team].dir*x>HL-3)x=TEAMS[o.team].dir*(HL-3);M.dead={t:1.35,x,z,team:o.team,type:'faul'};bank.play('whistle2',{vol:.4,jitter:0});const y=hard&&p.fl>1||p.fl>=3&&p.fl%2;if(y)p.yc++;say((y?'<i class="yc"></i>':'')+'Faul · '+esc(p.name)+(y?' <small>sarı kart</small>':''));if(p.me)scores.stat('foul')}
 function steal(p,o,fx=0,fz=0){o.lock=.85;o.cool=.8;M.owner=null;touch(p,'mudahale');p.tk++;const q=ball();q.sleep=false;{const kx=p.x+fx*.7,kz=p.z+fz*.7;q.vel.set((kx-bx())*4+(p.vx||0)*.5,.4,(kz-bz())*4+(p.vz||0)*.5)};if(!o.me&&!o.net)o.fight.foot={k:'dur',t0:performance.now(),d:.4};bank.play('kick',{vol:.4,rate:1.3})}
 // ── gol
 function goal(n){
  if(M.st!=='play'||M.dead)return false;if(!M.host)return;const t=n.s>0?0:1
  M.score[t]++;const now=performance.now(),L=M.touches.filter(q=>now-q.t<14000);let sc=null,as=null
  for(let i=L.length-1;i>=0&&!sc;i--)if(L[i].kind!=='kaleci'&&L[i].p.team===t&&now-L[i].t<7000){sc=L[i].p;for(let j=i-1;j>=0;j--){const q=L[j];if(q.p===sc)continue;if(q.p.team!==t){if(q.kind==='dokunus'&&now-q.t<9000)break;continue}if(q.kind==='pas'||q.kind==='sut'||q.kind==='dokunus'){as=q.p}break}}
  const own=!sc&&L[L.length-1]?.p;if(sc){sc.g++;if(as)as.a++}
  if(sc?.me){scores.stat('goal');chaos.event('goal',150,ball().pos)}if(as?.me){scores.stat('assist');chaos.event('assist',90,ball().pos);notify('Asist!',1400)}
  say('<b style="color:'+TEAMS[t].c+'">GOL · '+TEAMS[t].n+'</b> '+(sc?esc(sc.name)+(as?' <small>asist '+esc(as.name)+'</small>':''):own?esc(own.name)+' <small>kendi kalesine</small>':''))
  M.st='goal';M.t=2.9;M.next=1-t;M.re=null;M.owner=null;for(const p of M.pl)if(p.bot)p.cheer=p.team===t?2.6:0
  if(M.golden)M.t=2.2
 }
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
 function finish(remote){
  M.done=M.mid;M.st='end';M.t=14;M.re=null;M.owner=null;const p=me();bank.play('whistle2',{vol:.55,jitter:0});setTimeout(()=>bank.play('whistle2',{vol:.5,jitter:0}),420);bank.play('crowd',{vol:.6})
  const w=M.score[0]===M.score[1]?-1:M.score[0]>M.score[1]?0:1;if(p){scores.submit('mac',p.g,p.g);scores.stat('match');if(w===p.team){scores.stat('win');chaos.event('matchWin',250,ctx.P())}}
  M.res={w,score:[...M.score],pl:M.pl.map(q=>({n:q.name,t:q.team,g:q.g,a:q.a,s:q.s,ps:q.ps,tk:q.tk,me:q.me})).sort((a,b)=>b.g*3+b.a*2+b.s*.1-a.g*3-a.a*2-a.s*.1)};M.mine=null;M.view='res';open()
 }
 function abort(msg){if(M.st==='off')return;clearPl();M.st='off';M.mine=null;M.re=null;M.owner=null;F.place(CX,CZ);if(msg)notify(msg,2200);draw();sync()}
 // ── kenarlar: taç, korner, aut yok. Top görünmez banttan seker, oyun yalnız faulde durur
 const walls=[[0,HW,0,HL*2],[0,-HW,0,HL*2],[HL,0,1,HW*2],[-HL,0,1,HW*2]].map(([x,z,v,l])=>{const m=new T.Mesh(new T.PlaneGeometry(l,1.1),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{k:{value:0},u:{value:0},l:{value:l}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float k,u,l;varying vec2 q;void main(){float d=abs(q.x-u)*l;gl_FragColor=vec4(vec3(.75,1.,.25)*k*exp(-d*d*.5)*pow(1.-q.y,1.4)*.8,1.);}'}));m.position.set(CX+x,.56,CZ+z);if(v)m.rotation.y=pi/2;m.visible=false;B.add(m);return m})
 function wallsUp(dt){for(const m of walls)if(m.visible){const k=m.material.uniforms.k;k.value-=dt*2.6;if(k.value<=0){k.value=0;m.visible=false}}}
 function out(){
  const q=ball(),x=bx()-CX,z=bz()-CZ;if(M.st!=='play'||M.dead||abs(x)<=HL+.02&&abs(z)<=HW+.02)return
  // kale ağzı ve ağın içi açık
  if(abs(x)>HL&&abs(z)<GW+.12&&q.pos.y<GH+.08)return
  const hit=(i,sp,u)=>{if(sp<1.2)return;const m=walls[i];m.visible=true;m.material.uniforms.k.value=min(1,.35+sp*.07);m.material.uniforms.u.value=u;bank.play('impact_plank_medium',{vol:min(.4,.08+sp*.025),rate:1.35})}
  q.sleep=false
  if(abs(z)>HW+.02){const s=sign(z),v=q.vel.z*s;q.pos.z=O.z+CZ+s*HW;if(v>0){q.vel.z=-s*max(.7,v*.62);q.vel.x*=.94;q.curl=0;hit(s>0?0:1,v,(x+HL)/(HL*2))}}
  if(abs(x)>HL+.02){const s=sign(x),v=q.vel.x*s;q.pos.x=O.x+CX+s*HL;if(v>0){q.vel.x=-s*max(.7,v*.62);q.vel.z*=.94;q.curl=0;hit(s>0?2:3,v,.5-z/(HW*2))}}
 }
 // ── yapay zekâ
 const speedOf=p=>DIFF[M.diff].v*(M.owner===p?.86:1)
 function think(p){
  const D=DIFF[M.diff],dir=TEAMS[p.team].dir,q=ball(),x=bx(),z=bz(),vx=q.vel.x,vz=q.vel.z,gx=CX+dir*HL,own=CX-dir*HL,mates=M.pl.filter(m=>m.team===p.team&&m!==p),foes=M.pl.filter(m=>m.team!==p.team),dB=hypot(x-p.x,z-p.z)
  const near=foes.reduce((a,f)=>min(a,hypot(f.x-p.x,f.z-p.z)),99);p.run=1
  if(M.re&&M.re.team!==p.team){const a=atan2(p.z-z,p.x-x),r=max(2.6,min(4.5,dB));p.tx=x+cos(a)*r-dir*.6;p.tz=z+sin(a)*r;p.tx=max(CX-HL+.6,min(CX+HL-.6,p.tx));p.tz=max(CZ-HW+.5,min(CZ+HW-.5,p.tz));return}
  if(M.owner===p||M.re&&dB<1&&may(p)){
   const dG=hypot(gx-p.x,CZ-p.z),setp=M.re&&M.re.type!=='orta',open_=1-lane(x,z,gx,CZ,p.team);p.hold+=D.think
   if(!setp&&(dG<5||dG<8.6&&open_>.45&&rnd()<.38||dG<11.5&&open_>.8&&rnd()<.07)&&(gx-p.x)*dir>.5){const e=D.err,tz=CZ+(rnd()<.5?-1:1)*(GW-.42)*(.55+rnd()*.45)+(rnd()-.5)*e*(.6+dG*.09),ty=.18+rnd()*(1.1+e*.6);strike(p,shotV(p,gx,ty,tz,15+rnd()*4+dG*.25),(rnd()-.5)*.5,'sut');return}
   let best=null,bs=-9;for(const m of mates){const d=hypot(m.x-p.x,m.z-p.z);if(d<1.6||d>16)continue;const fo=foes.reduce((a,f)=>min(a,hypot(f.x-m.x,f.z-m.z)),9),s=(m.x-p.x)*dir*.11+min(fo,4)*.32-lane(x,z,m.x,m.z,p.team)*2.1-abs(d-8)*.03+(m.call>0||p.call>0&&m.me?2.2:0)+(m.me?.25:0);if(s>bs){bs=s;best=m}}
   const press=near<1.7;if(best&&(setp&&p.hold>.35||M.re&&p.hold>.3||p.call>0&&best.me||press&&bs>.1&&rnd()<.55||p.hold>1.6&&bs>.55&&rnd()<.5||p.hold>3.4&&bs>-.4)){const d=hypot(best.x-x,best.z-z),s=passV(d),l=min(.6,d/s*.65),tx=best.x+(best.vx||0)*l+(rnd()-.5)*D.err*.8,tz=best.z+(best.vz||0)*l+(rnd()-.5)*D.err*.8,L=hypot(tx-x,tz-z)||1;if(M.thr===p){const t=.5+d*.035;strike(p,{x:(tx-x)/t,y:max(-1,(.5-q.pos.y)/t+.5*chaos.G*t),z:(tz-z)/t},0,'tacat')}else strike(p,{x:(tx-x)/L*s,y:d>11?2.1:.3,z:(tz-z)/L*s},0,'pas');best.expect=1.6;p.call=0;return}
   if(setp&&p.hold>1.2){strike(p,{x:dir*(M.thr===p?5:9),y:M.thr===p?1.5:3,z:-sign(p.z-CZ||1)*(M.thr===p?4:3)},0,M.thr===p?'tacat':'pas');return}
   // sürüş: kaleye doğru, önündeki rakibin boş yanına
   let ax=gx-p.x,az=(CZ-p.z)*.55;const l=hypot(ax,az)||1;ax/=l;az/=l;const f=foes.map(f=>({f,d:hypot(f.x-p.x,f.z-p.z)})).filter(o=>o.d<3.2&&((o.f.x-p.x)*ax+(o.f.z-p.z)*az)/o.d>.35).sort((a,b)=>a.d-b.d)[0];if(f){const s=((f.f.x-p.x)*az-(f.f.z-p.z)*ax)>0?1:-1,k=1.25-f.d*.28;ax+=-az*s*k*-1;az+=ax*s*k*-1}
   if(abs(p.z+az*2-CZ)>HW-.9)az=-sign(p.z-CZ)*.5;p.tx=p.x+ax*3;p.tz=p.z+az*3;return}
  // topa gidecek kişi: varış süresi en kısa olan; insan arkadaş yakınsa bırakır
  const eta=m=>{const t=min(1.1,hypot(x-m.x,z-m.z)/6),px=x+vx*t*.75,pz=z+vz*t*.75;return hypot(px-m.x,pz-m.z)+(m.expect>0?-2.4:0)+(m.bot?0:M.re?1.5:-.4)}
  const all=[p,...mates],first=all.reduce((a,m)=>eta(m)<eta(a)?m:a,p),mineBall=M.owner?.team===p.team
  if(M.re&&M.re.team===p.team){const human_=mates.find(m=>!m.bot);const wait=human_&&M.re.t<5.5&&hypot(human_.x-x,human_.z-z)<14&&M.re.type!=='aut';if(!wait&&all.filter(m=>m.bot).reduce((a,m)=>hypot(x-m.x,z-m.z)<hypot(x-a.x,z-a.z)?m:a,p)===p){p.tx=x-dir*.25;p.tz=z;return}}
  else if(!mineBall&&first===p){const t=min(.9,dB/7);p.tx=x+vx*t*.8;p.tz=z+vz*t*.8;if(M.owner){p.tx+=-dir*.25}return}
  const i=mates.filter(m=>m.bot&&m.id<p.id).length,lane_=(i%2?1:-1)*p.side
  if(mineBall||M.re){const o=M.owner||{x,z},ahead=i===0?3.6:-2.2;p.tx=max(CX-HL+1.6,min(CX+HL-1.9,o.x+dir*ahead+sin(performance.now()*.0009+i*2)*1.3));p.tz=CZ+max(-HW+1.1,min(HW-1.1,(o.z-CZ)*-.35+lane_*HW*.52));p.run=hypot(p.tx-p.x,p.tz-p.z)>2.4?1:.55;return}
  // savunma: boştaki rakibi kendi kalesi tarafından tut, yoksa topla kale arasını kapat
  const f=foes.filter(f=>f!==M.owner).sort((a,b)=>(a.x-b.x)*dir)[i%max(1,foes.length-1)];if(f&&i>0||f&&foes.length>1&&M.owner){p.tx=f.x-dir*1.5;p.tz=f.z+(CZ-f.z)*.18+(z-f.z)*.12}else{p.tx=own+(x-own)*.52;p.tz=CZ+(z-CZ)*.55}p.run=hypot(p.tx-p.x,p.tz-p.z)>1.8?1:.6
 }
 function move(p,dt){
  if(p.down>0){p.vx*=.9;p.vz*=.9;p.sp=0;return}
  if(p.sl){const nx=p.x+p.vx*dt,nz=p.z+p.vz*dt;if(abs(nx-CX)<HL+.9)p.x=nx;if(abs(nz-CZ)<HW+.6)p.z=nz;p.sp=hypot(p.vx,p.vz);p.yaw=atan2(-p.sl.fx,-p.sl.fz);return}
  p.th-=dt;if(p.th<=0){p.th=DIFF[M.diff].think*(.8+rnd()*.4);if(live()&&(M.st==='play'||M.t<=0))think(p);else{p.tx=p.x;p.tz=p.z}}
  let dx=p.tx-p.x,dz=p.tz-p.z,d=hypot(dx,dz),v=d>.18&&live()&&!(M.st==='kick'&&M.t>0)?speedOf(p)*p.run*min(1,d/.9+.15):0;if(p.lock>0)v*=.45;if(p.kac>0){p.kac-=dt;const l=d||1,x=-dz/l*p.kacY,z=dx/l*p.kacY;dx=dx/l*.5+x;dz=dz/l*.5+z;d=hypot(dx,dz);v=speedOf(p)*1.1}
  const ax=d>1e-3?dx/d*v:0,az=d>1e-3?dz/d*v:0,k=min(1,dt*7);p.vx+=(ax-p.vx)*k;p.vz+=(az-p.vz)*k
  for(const m of M.pl)if(m!==p){const ex=p.x-m.x,ez=p.z-m.z,e=hypot(ex,ez);if(e<.72&&e>.01){const s=(.72-e)*(m.bot?.5:.9);p.x+=ex/e*s;p.z+=ez/e*s}}
  const nx=p.x+p.vx*dt,nz=p.z+p.vz*dt,ok=(x,z)=>abs(x-CX)<HL+1.0&&abs(z-CZ)<HW+.7&&!(abs(x-CX)>HL-.75&&abs(z-CZ)<GW+.35);if(ok(nx,p.z)||!ok(p.x,p.z))p.x=nx;else p.vx=0;if(ok(p.x,nz)||!ok(p.x,p.z))p.z=nz;else p.vz=0
  p.sp=hypot(p.vx,p.vz);const want=M.owner===p||p.sp>.7?atan2(-p.vx,-p.vz):atan2(-(bx()-p.x),-(bz()-p.z));p.yaw+=atan2(sin(want-p.yaw),cos(want-p.yaw))*min(1,dt*10)
 }
 // topa sahip olma: yakın ve yavaş top ayağa yapışır; hızlı top seker ya da durdurulur
 function control(dt){
  const q=ball(),y=q.pos.y-BR,s=hypot(q.vel.x,q.vel.z);if(q.scored||M.dead)return
  // gövdeden sekme: bana çarpan hızlı top da son dokunuş sayılır
  {const p=me(),l=M.touches[M.touches.length-1];if(p&&!st.ctrl&&!st.down&&!st.tap&&M.owner!==p&&s>5&&q.pos.y<=.62&&!(p.lock>0)&&!p.sl){const ex=bx()-p.x,ez=bz()-p.z,d=hypot(ex,ez),vn=(q.vel.x*ex+q.vel.z*ez)/(d||1);if(d<.40&&vn<-1.5){q.vel.x-=1.55*vn*ex/d;q.vel.z-=1.55*vn*ez/d;q.vel.multiplyScalar(.55);q.vel.y+=1.1;touch(p,'seken');M.owner=null;p.lock=.22;bank.play('impact_soft_medium',{vol:.5});ctx.shake?.(.12)}}}
  govde();let c=null,cd=9;for(const p of M.pl){if(p.me||p.lock>0||p.sl||p.down>0||!may(p))continue;const d=hypot(bx()-p.x,bz()-p.z);if(d<cd){cd=d;c=p}}
  if(!c||cd>.95||y>.75)return;const o=M.owner
  if(o&&o!==c&&M.ownT>0){if(o.team===c.team)return;if(c.cool>0)return;const l=hypot(bx()-c.x,bz()-c.z)||1;stand(c,(bx()-c.x)/l,(bz()-c.z)/l);c.cool=.6+rnd()*.5;return}
  if(s>DIFF[M.diff].trap&&!c.expect&&cd<.6){ // sert top gövdeden seker
   const nx=(bx()-c.x)/(cd||1),nz=(bz()-c.z)/(cd||1),vn=q.vel.x*nx+q.vel.z*nz;if(vn<0){q.vel.x-=1.5*vn*nx;q.vel.z-=1.5*vn*nz;q.vel.multiplyScalar(.5);q.vel.y+=1.5;touch(c,'seken');M.owner=null;c.lock=.2;bank.play('impact_soft_medium',{vol:.5})}return}
  touch(c,'dokunus')
 }
 // top sürme: her dokunuşta top öne açılır, oyuncu yetişir. Hız arttıkça top uzağa gider ve kapılması kolaylaşır
 function sur(p,dt,sp,f,vx,vz){const q=ball();p.df=(p.df??.5)+dt*(1.25+sp*.16);if(p.df>=1){p.df%=1;p.ay=-(p.ay||1);bank.play('kick',{vol:(p.me?.17:.09)*min(1,.4+sp*.12),rate:1.45+rnd()*.2})}
  const ah=.42+(.07+min(.72,sp*.095))*sin(pi*Math.pow(p.df,.6)),yn=(p.ay||1)*.07,tx=O.x+p.x-sin(f)*ah+cos(f)*yn,tz=O.z+p.z-cos(f)*ah-sin(f)*yn,k=min(1,dt*14)
  q.sleep=false;q.vel.x+=(vx+(tx-q.pos.x)*9-q.vel.x)*k;q.vel.z+=(vz+(tz-q.pos.z)*9-q.vel.z)*k;if(q.pos.y<BR+.4)q.vel.y=min(q.vel.y,0);q.ang.set(q.vel.z/BR,0,-q.vel.x/BR)}
 const carry=(p,dt)=>sur(p,dt,p.sp,p.yaw,p.vx,p.vz)
 // havadaki top gövdeye çarpar; bot uygun yükseklikteki topa kafa vurur
 function govde(){const q=ball(),y=q.pos.y,s=hypot(q.vel.x,q.vel.z);if(y<.62||y>2.25||M.owner)return;const l=M.touches[M.touches.length-1]
  for(const p of M.pl){if(p.me&&(st.ctrl||st.down||st.tap)||p.down>0||p.sl||p.lock>0||l&&l.p===p&&performance.now()-l.t0<350)continue;const ex=bx()-p.x,ez=bz()-p.z,d=hypot(ex,ez)
   if(p.bot&&y>1.3&&d<.7&&p.cool<=0&&may(p)){p.cool=.6;const dir=TEAMS[p.team].dir,gx=CX+dir*HL,dG=hypot(gx-p.x,CZ-p.z),dO=hypot(CX-dir*HL-p.x,CZ-p.z);if(dG<8.5&&rnd()<.75){strike(p,shotV(p,gx,.4+rnd()*1.1,CZ+(rnd()-.5)*(GW*1.7+DIFF[M.diff].err),10+rnd()*3),0,'kafa');return}
    if(dO<8||rnd()<.5){const m=M.pl.filter(m=>m!==p&&m.team===p.team).sort((a,b)=>(b.x-a.x)*dir)[0],tx=m?m.x:p.x+dir*6,tz=m?m.z:CZ,L=hypot(tx-bx(),tz-bz())||1,v=min(10,5+L*.5);strike(p,{x:(tx-bx())/L*v,y:1.8,z:(tz-bz())/L*v},0,'kafa');return}}
   const vn=(q.vel.x*ex+q.vel.z*ez)/(d||1);if(y<1.85&&d<.4&&vn<-1.2){q.vel.x-=1.42*vn*ex/d;q.vel.z-=1.42*vn*ez/d;q.vel.x*=.7;q.vel.z*=.7;q.curl=0;touch(p,'seken');M.owner=null;p.lock=.22;bank.play('impact_soft_medium',{vol:min(.7,.15+s*.04)});if(p.me)ctx.shake?.(.1);return}}}
 // kaleci topu tuttuysa boştaki arkadaşa oynar
 function keeper(dt,k){const q=ball(),dx=bx()-k.g.position.x,dz=bz()-k.g.position.z;if(M.st!=='play'||M.owner||M.dead||hypot(dx,dz)>1.5||hypot(q.vel.x,q.vel.z)>2.6||q.pos.y>1){k.held=0;return}k.held=(k.held||0)+dt;if(k.held<.45)return;k.held=0;const t=k.n.s>0?1:0,dir=TEAMS[t].dir;const L=M.pl.filter(p=>p.team===t).map(p=>({p,s:lane(bx(),bz(),p.x,p.z,t)*2-min(6,M.pl.filter(o=>o.team!==t).reduce((a,o)=>min(a,hypot(o.x-p.x,o.z-p.z)),9))*.2})).sort((a,b)=>a.s-b.s)[0];if(!L)return
  const d=hypot(L.p.x-bx(),L.p.z-bz())||1,s=passV(d);q.sleep=false;q.age=.12;q.vel.set((L.p.x-bx())/d*s,L.s>.4?4:.5,(L.p.z-bz())/d*s);if(q.vel.x*dir<1)q.vel.x=dir*3;L.p.expect=2;M.touches=[{p:{team:t,name:'Kaleci',id:'k'+t},t:performance.now(),kind:'kaleci'}];bank.play('kick',{vol:.4})}
 function saved(k){if(!M.host)return;const l=[...M.touches].reverse().find(q=>q.kind==='sut');if(l&&performance.now()-l.t<2500&&!l.sv){l.sv=1;say('Kaleci kurtardı <small>'+esc(l.p.name)+'</small>')}M.touches.push({p:{team:k.n.s>0?1:0,name:'Kaleci',id:'k'},t:performance.now(),kind:'kaleci'});M.owner=null}
 // ── kare
 let hudT=0
 function update(dt,c){
  const P=c.P;if(inRoom()&&(M.open||M.mine!=null||M.st!=='off'||net.all.some(q=>q.d?.team!=null))||inRoom()&&(net.idle=(net.idle||0)+dt)>2.5){net.idle=0;net.t-=dt;if(net.t<=0){net.t=M.st==='off'?.5:.12;sync()}}else if(!inRoom()){if(kosu()&&!M.host){M.host=true;devral()}net.all=[];net.off=net.tam=false;net.me='';M.host=true}
  {const p=M.st!=='off'&&M.st!=='count'?me():null,k=p?p.team:null;if(k!==M.kitT){M.kitT=k;ctx.kit?.(k==null?null:{top:TEAMS[k].c,top2:TEAMS[k].d,bottom:'#17171a'})}}
  if(M.st==='off'){hud.show(false);return}
  if(M.st==='count'){if(M.host&&(!online()||net.me&&net.tam&&net.at>M.kt)&&!net.ayar&&hazir().oto){begin();return}hudT-=dt;if(hudT<0){hudT=.2;draw()}hud.show(!M.open&&c.page==='play');hud.tick();return}
  const m=me();if(m){m.vx=c.vx||0;m.vz=c.vz||0;m.x=P.x-O.x;m.z=P.z-O.z;m.yaw=hero.rotation.y;m.sp=c.pace;if(fight.hp<=0)M.olu=true;else if(M.olu){M.olu=false;const [x,z]=spot(m.team,1);ctx.warp(x+O.x,CZ+z+O.z,-TEAMS[m.team].dir*pi/2)}const far=hypot(m.x-CX,m.z-CZ)>27||fight.hp<=0;M.away=far?M.away+dt:0;if(M.away>14)return abort('Sahadan ayrıldın. Maç bitti.');if(M.away>3&&floor(M.away)!==M.aw){M.aw=floor(M.away);notify('Sahaya dön · '+(14-M.aw)+' sn',900)}}
  for(const p of M.pl){p.cool-=dt;p.lock=max(0,(p.lock||0)-dt);p.expect=max(0,(p.expect||0)-dt);p.call=max(0,(p.call||0)-dt);p.cheer=max(0,(p.cheer||0)-dt);if(p.down>0){p.down-=dt;if(!p.me){p.fight.fall+=dt*(p.down<.6&&p.fight.fall<1.6?4:1);if(p.down<=0)p.fight.fall=0}}}
  M.ownT-=dt;if(M.ownT<=0)M.owner=null
  for(const p of M.pl){if(p.sl)slideStep(p,dt);if(p.mud&&(p.mud.t-=dt)<=0)standHit(p)}
  if(c.page!=='pause'||online()){
   if(M.host)host(dt,c);else guest(dt)
  }
  // görüntü
  for(const p of M.pl){p.ring.position.set(p.x,.018,p.z);p.ring.scale.setScalar(p.me?1.18:M.owner===p?1.12:1);if(!p.actor)continue;const o=p.actor.object;o.position.set(p.x,0,p.z);o.rotation.y=p.yaw;if(p.actor.shade){p.actor.shade.visible=true;p.actor.shade.position.set(O.x+p.x,.012,O.z+p.z)}p.fight.emote=p.cheer>0?'Dance_Loop':'';p.actor.animate(dt,performance.now()/1000,p.cheer>0?0:p.sp,0,false,0,0,0,p.fight)}
  // pas hedefi oku
  {const t=m&&live()&&(M.owner===m||st.ctrl)?mateFor(m,-sin(c.yaw),-cos(c.yaw)):null;mark.visible=!!t;pasT=t;if(t){mark.position.set(t.x,2.18+sin(performance.now()*.007)*.06,t.z);mark.rotation.y+=dt*3}}
  hud.show(c.page==='play'&&!M.open&&(!!m||hypot(P.x-O.x-CX,P.z-O.z-CZ)<30));hud.tick(dt)
 }
 function host(dt,c){
  const q=ball();for(const p of M.pl)if(p.net&&p.nx!==undefined&&!(M.st==='kick'&&M.t>0)){const k=min(1,dt*9);p.vx=(p.nx-p.x)*4;p.vz=(p.nz-p.z)*4;p.x+=(p.nx-p.x)*k;p.z+=(p.nz-p.z)*k}
  if(M.st==='kick'){M.t-=dt;if(M.t>0)F.place(CX,CZ)}
  if(M.st==='goal'){M.t-=dt;if(M.t<=0){if(M.golden)return finish();kickoff(M.next)}}
  if(M.st==='end'){M.t-=dt;if(M.t<=0&&!M.open){clearPl();M.st='off';F.place(CX,CZ)}return}
  if(M.st==='play'){M.clock-=dt;if(M.clock<=0){if(M.score[0]===M.score[1]&&!M.golden){M.golden=true;M.clock=60;say('Berabere · <b>Altın gol</b>, 1 dakika');bank.play('whistle2',{vol:.4,jitter:0})}else return finish()}}
  if(M.re)M.re.t+=dt
  for(const p of M.pl)if(p.bot){if(M.st==='play'&&!M.re&&!M.dead&&!p.sl&&p.cool<=0&&!(p.down>0)&&M.owner&&M.owner.team!==p.team){const dx=bx()-p.x,dz=bz()-p.z,d=hypot(dx,dz),f=(dx*p.vx+dz*p.vz)/((p.sp||1)*(d||1));if(d>1.25&&d<2.3&&p.sp>3.4&&f>.86&&rnd()<dt*[.10,.28,.42][M.diff])slide(p)}move(p,dt)}
  M.thr=null;wallsUp(dt)
  if(M.dead){M.dead.t-=dt;if(M.dead.t<=0){const D=M.dead;M.dead=null;F.place(CX+D.x,CZ+D.z);M.re={team:D.team,type:D.type,t:0,x:D.x+CX,z:D.z+CZ};M.owner=null;say((D.type==='faul'?'Serbest vuruş':D.type[0].toUpperCase()+D.type.slice(1))+' · '+TEAMS[D.team].n)}}
  else if(live()){if(!M.thr)control(dt);if(M.owner&&!M.owner.me&&M.ownT>0){const d=hypot(bx()-M.owner.x,bz()-M.owner.z);if(d<1.7&&!M.owner.lock&&!M.owner.sl){carry(M.owner,dt);M.ownT=.28;if(d>1.3)M.ownT=min(M.ownT,.1)}}out();for(const k of F.keepers)keeper(dt,k)}
  // kilit çözücü: 12 sn dokunulmayan ya da kaybolan top
  M.idle+=dt;if(M.st==='kick'&&M.t<=0&&M.idle>12){M.idle=0;M.re=null;M.st='play';say('Başlama vuruşu gecikti, top serbest')}
  if(M.st==='play'&&(M.idle>12||!Number.isFinite(q.pos.x+q.pos.y+q.pos.z)||q.pos.y<-1)){M.idle=0;M.re=null;M.dead=null;F.place(max(CX-HL+3,min(CX+HL-3,Number.isFinite(bx())?bx():CX)),CZ);say('Hakem atışı')}
 }
 function guest(dt){ // yöneticinin topuna yumuşak yaklaş; kendi vuruşu 0,4 sn tahminle oynar
  const q=ball(),b=M.nb,age=min(.3,(performance.now()-net.at)/1000);for(const p of M.pl)if(!p.me&&p.nx!==undefined){const k=min(1,dt*9);p.x+=(p.nx-p.x)*k;p.z+=(p.nz-p.z)*k}
  const p=me(),bende=st.ctrl&&M.owner===p&&b&&hypot(b[0]-p.x,b[2]-p.z)<3.2 // top bendeyken ağ gecikmesi kadar geride kalmasın
  if(b&&!bende&&!(M.pred>performance.now())){const k=min(1,dt*10),tx=O.x+b[0]+b[3]*age,tz=O.z+b[2]+b[5]*age;q.sleep=false;if(hypot(q.pos.x-tx,q.pos.z-tz)>4)q.pos.set(tx,b[1],tz);q.pos.x+=(tx-q.pos.x)*k;q.pos.z+=(tz-q.pos.z)*k;q.pos.y+=(b[1]-q.pos.y)*k;q.vel.set(b[3],b[4],b[5])}
  if(M.st==='play')M.clock=max(0,M.clock-dt)
 }
 // ── v35 top işareti: topun üstünde duran ok; top görüş dışındaysa ekranın kenarından yönünü gösterir
 let sonT=null,sonA=0
 const tutan=()=>{const m=me(),o=m&&st.ctrl?m:M.owner,n=performance.now();if(o){sonT=o;sonA=n;return o}return sonT&&n-sonA<450&&M.pl.includes(sonT)&&hypot(bx()-sonT.x,bz()-sonT.z)<1.6?sonT:null}
 const im=makeTopIsaret(B)
 function isaret(cam){
  const g=hud.on&&live()&&!!st.ball;if(!g)return im.kare(cam,null)
  const o=tutan(),q=ball(),m=me(),px=o?.me?ctx.P().x:O.x+(o?.x||0),pz=o?.me?ctx.P().z:O.z+(o?.z||0)
  im.kare(cam,{top:q.pos,tasiyan:o&&{id:o.id,ben:!!o.me,dost:!!m&&o.team===m.team,ad:o.name,renk:TEAMS[o.team].c,x:px,y:.02,z:pz},acik:!!m&&!!o&&o.team!==m.team&&kapma(m,o)==='tamam'&&hypot(bx()-m.x,bz()-m.z)<1.75,dusen:q.pos.y>1.2?dusecek(q.pos,q.vel,chaos.G,BR):null,guc:st.charging&&m?st.charge:null,yon:cam.rotation.y,pas:mark.visible&&pasT?{x:O.x+pasT.x,y:.024,z:O.z+pasT.z}:null,
   kapti:(a,b)=>{for(let i=0;i<14;i++)chaos.sparks.emit(q.pos.x,q.pos.y+.05,q.pos.z,(rnd()-.5)*4,.6+rnd()*2.2,(rnd()-.5)*4,{color:i%3?'#fff2b0':a.renk,s:.03,life:.35,g:7,d:2});if(M.host)say('<b style="color:'+a.renk+'">'+esc(a.ad)+'</b> topu '+esc(den(b.ad)).replace("'","’")+' kaptı')}})
 }
 let pasT=null
 // ── skor levhası ve panel
 const el=document.createElement('div');el.id='matchHud';el.innerHTML='<div class="mh"><b class="a"></b><i class="sa"></i><span></span><i class="sb"></i><b class="b"></b></div><div class="mtop"></div><p></p><div class="mf"></div>';document.body.append(el)
 const q$=s=>el.querySelector(s);q$('.a').textContent=TEAMS[0].n;q$('.b').textContent=TEAMS[1].n;el.style.setProperty('--ta',TEAMS[0].c);el.style.setProperty('--tb',TEAMS[1].c)
 const mmss=s=>floor(max(0,s)/60)+':'+String(floor(max(0,s)%60)).padStart(2,'0')
 const hud={on:false,show(v){if(v!==this.on){this.on=v;el.classList.toggle('on',v)}},feed(){q$('.mf').innerHTML=M.feed.filter(f=>f.t>0).slice(-3).map(f=>'<div>'+f.h+'</div>').join('')},
  tick(dt=0){const set=(s,v)=>{const e=q$(s);if(e.textContent!==v)e.textContent=v};set('.sa',String(M.score[0]));set('.sb',String(M.score[1]));set('.mh span',M.st==='count'?'Bekleniyor':mmss(M.clock));el.classList.toggle('gold',M.golden)
   const m=me(),o=M.owner,h=M.st==='count'?eksik():!m?'Seyrediyorsun':M.re?(M.re.team===m?.team?(M.re.type==='orta'?'Başlama vuruşu sizde':(M.re.type==='faul'?'Serbest vuruş':M.re.type[0].toUpperCase()+M.re.type.slice(1))+' sizde'+(M.thr===m?' · tık: at':'')):(M.re.type==='faul'?'Serbest vuruş':M.re.type[0].toUpperCase()+M.re.type.slice(1))+' rakipte'):o===m&&m||st.ctrl?M.thr===m&&m?'Tık: taç at':'Tık pas · çift tık şut · basılı tut güçlü · sağ tık aşırtma':o&&m&&o.team===m.team?'E: pas iste':o&&m&&hypot(o.x-m.x,o.z-m.z)<4?'Tık: müdahale · sağ tık: kay':'';set('p',dk(h))
   {const o=live()?tutan():null,t=!live()||M.re||M.dead?'':!o?'Top boşta':o.me?'Top sende':m?(o.team===m.team?'Top sizde · ':'Top rakipte · ')+o.name:'Top: '+o.name;set('.mtop',t);const c=o?TEAMS[o.team].c:'#ffffff';if(t&&this.tc!==c)q$('.mtop').style.setProperty('--c',this.tc=c)}
   let ch=false;for(const f of M.feed)if(f.t>0){f.t-=dt;if(f.t<=0)ch=true}if(ch)this.feed()}}
 const pn=document.createElement('div');pn.id='matchPanel';pn.hidden=true;document.body.append(pn)
 const seg=(k,L,v)=>'<div class="mseg" data-k="'+k+'">'+L.map(([a,b])=>'<button data-v="'+a+'" class="'+(a===v?'on':'')+'">'+b+'</button>').join('')+'</div>'
 function draw(){
  if(pn.hidden)return;let h
  if(M.view==='res'&&M.res){const r=M.res,mine=r.pl.find(p=>p.me);h='<h2>'+(r.w<0?'Berabere':mine?(mine.t===r.w?'Kazandın':'Kaybettin'):TEAMS[r.w].n+' kazandı')+'</h2><div class="mres"><b style="color:'+TEAMS[0].c+'">'+r.score[0]+'</b><span>–</span><b style="color:'+TEAMS[1].c+'">'+r.score[1]+'</b></div><table><thead><tr><th>Oyuncu</th><th>Gol</th><th>Asist</th><th>Şut</th><th>Pas</th><th>Kapma</th></tr></thead><tbody>'+r.pl.map(p=>'<tr class="'+(p.me?'me':'')+'"><td><i style="background:'+TEAMS[p.t].c+'"></i>'+esc(p.n)+'</td><td>'+p.g+'</td><td>'+p.a+'</td><td>'+p.s+'</td><td>'+p.ps+'</td><td>'+p.tk+'</td></tr>').join('')+'</tbody></table><footer><button data-a="again">Yeniden</button><button data-a="close" class="ghost">Kapat</button></footer>'}
  else{const surer=kosu(),ben=surer?!!me():M.mine!=null,hz=hazir(),L=surer?M.pl.map(p=>({name:p.name,team:p.team,me:p.me,bot:p.bot})):lobi()
   const col=t=>{const H=L.filter(p=>p.team===t).sort((a,b)=>(a.bot?1:0)-(b.bot?1:0)),n=surer?H.length:max(M.size,H.length),dolu=H.filter(p=>!p.bot).length>=4,sec=M.mine===t
    return '<div class="mcol" style="--c:'+TEAMS[t].c+'"><h3>'+TEAMS[t].n+(surer?' · '+M.score[t]:'')+'</h3><ul>'+Array.from({length:n},(_,i)=>H[i]?'<li class="'+(H[i].me?'me':H[i].bot?'bot':'')+'">'+esc(H[i].name)+(H[i].bot?' (bot)':'')+'</li>':'<li class="bot">'+(M.bot||!online()?'Bot':'Boş')+'</li>').join('')+'</ul><button data-t="'+t+'" class="'+(sec?'on':'')+'"'+(surer&&ben||dolu&&!sec?' disabled':'')+'>'+(sec?(surer?'Oynuyorsun':'Ayrıl'):'Katıl')+'</button></div>'}
   const not=surer?(ben?'Maç sürüyor.':'Maç sürüyor, istediğin takıma şimdi girebilirsin.'):M.mine!=null?eksik():online()?(M.bot?'Katılınca maç hemen başlar, boş yerlerde bot oynar. Arkadaşların süren maça girip botun yerini alır.':'Bir takıma katıl. İki takım dolunca maç hemen başlar, geç kalan süren maça girer.'):'Takımını seç, maç hemen başlar. Boş yerleri botlar doldurur.'
   h='<h2>Takım maçı</h2>'+(surer?'':'<div class="mrow">'+seg('size',[[1,'1v1'],[2,'2v2'],[3,'3v3'],[4,'4v4']],M.size)+(online()?seg('bot',[[0,'Botsuz'],[1,'Botlu']],M.bot):'')+seg('len',[[6,'6 dk'],[7,'7 dk']],M.len)+seg('diff',DIFF.map((d,i)=>[i,d.n]),M.diff)+'</div>')+'<div class="mcols">'+col(0)+col(1)+'</div><p class="mnote">'+not+'</p><footer>'+(surer?(ben?'<button data-a="quit">Maçı bırak</button>':''):M.mine!=null&&hz.elle&&!hz.oto?'<button data-a="basla">Başlat</button>':M.mine!=null?'':'<button data-a="train" class="ghost">Kaleci antrenmanı · 60 sn</button>')+'<button data-a="close" class="ghost">Kapat</button></footer>'}
  const s=h;if(pn.dataset.h!==s){pn.dataset.h=s;pn.innerHTML='<div class="mp">'+h+'</div>'}
 }
 pn.addEventListener('click',e=>{const b=e.target.closest('button');if(!b){if(e.target===pn)close();return}const s=b.closest('.mseg');if(s){if(M.st==='off'||M.st==='count'){M[s.dataset.k]=+b.dataset.v;if(online()){net.ayar={size:M.size,len:M.len,diff:M.diff,bot:M.bot};net.t=0}else GS.match={size:M.size,len:M.len,diff:M.diff};ctx.saveGS?.();bank.play('ui_click_002',{vol:.3});draw()}return}
  if(b.dataset.t){joinTeam(+b.dataset.t);return}const a=b.dataset.a;if(a==='close')close();else if(a==='again'){M.view='team';if(M.st==='end'){clearPl();M.st='off';F.place(CX,CZ)}M.res=null;draw()}else if(a==='basla'){if(!kosu()&&hazir().elle){begin();net.t=0}}else if(a==='train'){close();F.train()}else if(a==='quit'){close();abort('Maçtan çıktın.')}})
 function open(){M.open=true;pn.hidden=false;document.body.classList.add('matching');unlock();ctx.clear?.();draw()}
 function close(){if(!M.open)return;M.open=false;pn.hidden=true;document.body.classList.remove('matching');if(M.view==='res'){M.view='team';if(M.st==='end'){clearPl();M.st='off';F.place(CX,CZ)}}lock()}
 return {M,update,isaret,open(){M.view='team';open()},close,get open_(){return M.open},human,tackle,slide:()=>slide(),call,foul,holding:()=>!!M.thr&&M.thr===me(),free:()=>{const p=me();return !!p&&!p.sl&&!(M.owner&&M.owner!==p&&M.ownT>0)},get sliding(){return !!me()?.sl},get live(){return live()},slideOf:slide,stand,out,goal,saved,abort,joinTeam,may:()=>{const p=me();return !!p&&may(p)&&!M.dead&&!p.lock&&(!M.owner||M.owner===p||M.ownT<=0||M.owner.team===p.team&&false)},sur(dt,c){const p=me();if(p)sur(p,dt,c.pace,hero.rotation.y,c.vx||0,c.vz||0)},touched(){const p=me();if(p)touch(p,'dokunus')},get icinde(){return kosu()&&!!me()},get kosuyor(){return kosu()},get on(){return M.st!=='off'&&M.st!=='count'},get gk(){return DIFF[M.diff].gk},net,TEAMS,mateFor,finish,begin,kickoff}
}

