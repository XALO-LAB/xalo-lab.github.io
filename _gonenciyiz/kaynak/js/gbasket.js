
import {dk} from './dokun.js'
import * as T from './three.js'
import {net} from './net.js'
import {COURT} from './forest.js'
import {makeTopIsaret,dusecek,den} from './topis.js'
// ═══════════════ v22 basket maçı ═══════════════
// Gönen'deki tek pota, yarı saha. 1v1, 2v2, 3v3. Eksik yerleri bot doldurur. Lobi: takım seçen herkes hazırdır, 5 sn sonra başlar.
// Kurallar: yay içi 2, dışı 3 sayı. Top el değiştirince önce yayın dışına çıkarılır. 24 saniye süre. Sayıdan sonra top karşı takımın.
// Topu, botları ve bütün kararları bir oyuncu (yönetici) hesaplar; ötekiler hareketlerini 'ba' olayıyla bildirir.
// Blok fiziktir: savunanın eli topun yoluna girerse top oradan seker. Smaçta karar çembere varınca verilir:
//   savunan doğru anda havadaysa blok · geç ya da erken kaldıysa üstünden smaç · ikisi denkse top çemberden döner.
//   smaca giderken tık: turnikeye çevirir; havadaki savunanı geçer, yerde kollarını açmış olana takılır.
const {sin,cos,abs,min,max,hypot,PI:pi,random:rnd,atan2,floor,ceil,sign,sqrt,exp,tan}=Math,clamp=(v,a,b)=>v<a?a:v>b?b:v,r2=v=>Math.round(v*100)/100
export const TEAMS=[{n:'Mavi',c:'#4aa8ff',d:'#0c3b78'},{n:'Kırmızı',c:'#ff5a4a',d:'#7a1410'}]
const DIFF=[{n:'Kolay',v:3.9,err:.034,blk:.42,tm:.2,st:.16,think:.34},{n:'Orta',v:4.7,err:.02,blk:.7,tm:.12,st:.3,think:.22},{n:'Zor',v:5.3,err:.012,blk:.9,tm:.065,st:.46,think:.14}]
const NAMES=['Kaan','Efe','Deniz','Burak','Emre','Mert','Arda','Cem','Onur','Tolga'],CLK=24,FLOOR=.04,JV=5.5,JG=18.9,BR=.12
// çeşit başına savunana karşı güç: çift el ve tomahawk ağır, ters smaç hafif
const DP=[0,.05,.13,.02,.12,.02,-.06,.04]
const gauss=()=>{let s=0;for(let i=0;i<4;i++)s+=rnd();return (s-2)*1.22}
// elden çembere atış çözümü
export function solve(f,to,g=17.5,bias=0,arc=.42){const D=hypot(to.x-f.x,to.z-f.z)||.01,h=to.y-f.y,th=max(.9,atan2(h,D)+arc),den=2*cos(th)**2*(D*tan(th)-h),sp=sqrt(g*D*D/max(.05,den));return {x:(to.x-f.x)/D*cos(th)*sp,y:sin(th)*sp+bias,z:(to.z-f.z)/D*cos(th)*sp}}
export function makeBasket(ctx){
 const {bank,chaos,notify,scores,fight,hero,P,bag,GS,arcade,buildActor,removeActor}=ctx,O=1000
 const M={st:'off',size:2,diff:1,to:11,mine:null,t:0,score:[0,0],pl:[],hold:null,ball:null,loose:null,need:false,clock:CLK,tm:0,feed:[],bot:1,av:0,kt:0,ben:false,dev:0,kn:0,sonH:null,sonD:3,open:false,view:'team',res:null,host:true,hid:'',mid:'',dk:null,grace:0,last:null}
 {const g=GS.basket;if(g){M.bot=g.bot??1;M.size=g.size||2;M.diff=g.diff??1;M.to=g.to||11}}
 const team=()=>ctx.team(),inRoom=()=>!!net.mode&&!!team()?.active?.(),myId=()=>net.mode?net.pid:'ben',myName=()=>ctx.name(),me=()=>M.pl.find(p=>p.me),on=()=>M.st!=='off'&&M.st!=='count',live=()=>M.st==='play'
 const H=()=>arcade.hoop,rim=()=>H().rimC,rx=()=>rim().x-O,rz=()=>rim().z-O,ry=()=>rim().y,three=()=>H().three,dR=p=>hypot(p.x-rx(),p.z-rz())
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
 const vol=(x,z,v=1)=>v/(1+hypot(x+O-P.x,z+O-P.z)*.06)
 // ═════ lobi. Herkes kendi seçimini yayar; en küçük kimlikli katılımcı yöneticidir
 const others=new Map();let lobT=0
 const fresh=()=>{const n=performance.now();for(const [k,o] of others)if(n-o.at>5000||!team()?.peers?.has(k))others.delete(k)}
 const members=()=>inRoom()?[...others].map(([pid,o])=>({pid,...o})):[]
 const joined=()=>[...(M.mine!=null?[{pid:myId(),name:myName(),team:M.mine,me:true}]:[]),...members().filter(m=>m.team!=null&&!m.hid)]
 const leader=()=>joined().map(m=>m.pid).sort()[0],surer=()=>members().find(m=>m.hid)
 const cast=()=>{if(inRoom())net.send('bk',{team:M.mine,n:myName(),size:M.size,diff:M.diff,to:M.to,bot:M.bot,av:M.av,hid:on()&&M.ben?M.hid:undefined,tk:M.ben?me()?.team:undefined})}
 let bahce=false,haber=-1e9
 net.on('bk',(d,from)=>{const had=others.get(from),n=performance.now();if((d.team!=null||d.hid)&&had?.team==null&&!had?.hid&&!surer()&&M.mine==null&&!M.open&&!on()&&n-haber>20000&&!GONENCIYIZ_ORTAK.oyunda()){haber=n;notify(d.n+(M.bot&&d.bot||d.hid?' basket oynuyor. Q · Oyunlar’dan katılabilirsin.':' basket maçı için rakip arıyor. Q · Oyunlar'),4200)}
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
  if(ben){if(GONENCIYIZ_ORTAK.oyunda())return net.send('ba',{k:'git'});enter(d)}else if(bahce&&d.st)enter(d)})
 // ═════ giriş ve çıkış
 const RND=s=>()=>{s=(s*16807)%2147483647;return (s-1)/2147483646}
 const LOOK=(t,seed)=>{const r=RND(seed+7);r();const f=r()<.25;return {body:f?'Female':'Male',top:'forma',bottom:'basket_sort',shoes:'spor',outer:'',hat:'',eyes:'',hair:f?['atkuyrugu','kut','dalgali'][floor(r()*3)]:['fade','dagin','geriye','kivircik','perdeli'][floor(r()*5)],beard:f?'':['','','kisa','kirli','biyik'][floor(r()*5)],skin:['light','tan','olive','brown','dark'][floor(r()*5)],build:['','','ince','iri'][floor(r()*4)],colors:{top:TEAMS[t].c,top2:TEAMS[t].d,bottom:TEAMS[t].d},extras:{}}}
 const ringG=new T.RingGeometry(.34,.42,40);ringG.rotateX(-pi/2);const ringM=TEAMS.map(t=>new T.MeshBasicMaterial({color:t.c,transparent:true,opacity:.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}))
 const mark=new T.Mesh(new T.ConeGeometry(.11,.2,4),new T.MeshBasicMaterial({color:'#ffffff',toneMapped:false,transparent:true,opacity:.95}));mark.rotation.x=pi;mark.visible=false
 // görünmez kenar: top sahadan çıkmaz, oyun bölünmez
 const wm=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{k:{value:0},u:{value:0},l:{value:1}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float k,u,l;varying vec2 q;void main(){float d=abs(q.x-u)*l;gl_FragColor=vec4(vec3(.45,.8,1.)*k*exp(-d*d*.5)*pow(1.-q.y,1.4)*.8,1.);}'}),walls=[]
 let root=null,im=null
 function stage(){if(root)return;root=new T.Group();ctx.scene.add(root);root.add(mark);im=makeTopIsaret(root);const C=COURT,cx=(C.x0+C.x1)/2,cz=(C.z0+C.z1)/2,W=C.x1-C.x0,D=C.z1-C.z0;for(const [x,z,v,l] of [[C.x0,cz,1,D],[C.x1,cz,1,D],[cx,C.z1,0,W]]){const m=new T.Mesh(new T.PlaneGeometry(l,1.3),wm());m.position.set(O+x,.68,O+z);if(v)m.rotation.y=pi/2;m.material.uniforms.l.value=l;m.visible=false;root.add(m);walls.push(m)}}
 function player(id,name,t,bot,seed){const p={id,name,team:t,bot:!!bot,seed,me:id===myId(),x:0,z:0,y:0,yaw:0,vx:0,vz:0,vy:0,sp:0,lock:0,cool:0,th:rnd()*.2,tx:0,tz:0,run:1,side:rnd()<.5?-1:1,hands:false,act:null,plan:null,stun:0,pt:0,rb:0,as:0,bl:0,sl:0,ps:0,sh:0,fight:{hp:1,gear:0,strike:0,hurt:0,combo:3,dur:.6,fall:0,react:0,shotSet:0,shotRel:0}}
  p.ring=new T.Mesh(ringG,ringM[t]);p.ring.renderOrder=2;root.add(p.ring);if(bot){p.actor=buildActor({v2:LOOK(t,seed)});root.add(p.actor.object);p.actor.object.visible=true}return p}
 // kadro satırı: kimlik, ad, takım, bot, görünüş, yer, sayılar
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
 const spots=t=>t===M.tm?[[0,three()+1.1],[-4.3,3.9],[4.3,3.9]]:[[0,three()-.9],[-3.1,2.9],[3.1,2.9]]
 function place(){for(const t of [0,1]){const S=spots(t),L=M.pl.filter(p=>p.team===t);const h=L.findIndex(p=>!p.bot);if(h>0)L.unshift(L.splice(h,1)[0]);L.forEach((p,i)=>{const s=S[i%3];p.x=rx()+s[0];p.z=rz()+s[1];p.y=p.vx=p.vz=p.vy=0;p.yaw=t===M.tm?atan2(p.x-rx(),p.z-rz()):atan2(rx()-p.x,rz()-p.z);p.nx=undefined;if(p.me)ctx.warp(p.x+O,p.z+O,p.yaw)})}}
 async function enter(d){
  const ben=d.pl.some(p=>p[0]===myId());if(ben)close();M.mid=d.mid;M.hid=d.host;M.host=d.host===myId();Object.assign(M,{ben,dev:d.dev||0,kn:d.kn||0,bot:d.bot??1,size:d.size,diff:d.diff,to:d.to,tm:d.tm,score:d.s||[0,0],feed:[],res:null,hold:null,loose:null,need:false,dk:null,sonH:null,nb:null,next:null,bek:0,st:'yukle',clock:d.c??CLK,packAt:performance.now(),last:null,mine:null})
  if(ben)try{await ctx.go('orman');if(M.mid!==d.mid||M.st!=='yukle')return}catch(e){M.st='off';M.ben=false;if(inRoom())net.send('ba',{k:'git'});return notify('Saha açılamadı.')}
  stage();clearPl();for(const q of d.pl)M.pl.push(oyuncu(q));if(ben){bag.stash();arm(false,true);ctx.kit({forma:'forma',top:TEAMS[me().team].c,top2:TEAMS[me().team].d,bottom:TEAMS[me().team].d})}
  for(const b of [...chaos.bodies])if(b.kind==='bball')chaos.kill(b);M.ball=arcade.matchBall();M.ball.onStep=step;hide();if(ben){const p=me();if(d.st)ctx.warp(p.x+O,p.z+O,atan2(p.x-rx(),p.z-rz()));else place()}M.st=d.st&&d.st!=='yukle'?d.st:'hazir';M.t=2.4;M.packAt=performance.now();cast();if(ben)bank.play('whistle2',{vol:.4,jitter:0});if(!d.st)say('<b>'+TEAMS[M.tm].n+'</b> başlıyor · '+M.to+' sayı')}
 function drop(p){p.ring.removeFromParent();if(p.actor)removeActor(p.actor)}
 const clearPl=()=>{for(const p of M.pl)drop(p);M.pl=[];mark.visible=false}
 function leave(msg){if(!on()){M.st='off';M.mine=null;cast();return}const had=M.st,ben=M.ben;clearPl();if(M.ball&&!M.ball.dead)chaos.kill(M.ball);M.ball=null;M.st='off';M.ben=false;M.mine=null;M.host=true;M.hold=M.loose=M.dk=null;for(const w of walls)w.visible=false;if(ben&&had!=='yukle'){bag.unstash();ctx.kit(null);fight.foot=null;fight.holdBall=false}if(msg&&ben)notify(msg,2200);cast();draw();return had}
 function quit(){if(on()&&M.ben&&inRoom())net.send('ba',{k:'git'});leave('Maçtan çıktın.')}
 // ═════ top
 const B=()=>M.ball,hide=()=>{const b=B();if(!b)return;b.sleep=true;b.vel.set(0,0,0);b.pos.set(rx()+O,70,rz()+O);b.mesh.visible=false}
 let armed_=false,lostT=0
 function arm(v,f){if(armed_===v&&!f)return;armed_=v;bag.arm(v?['basketbol']:[]);if(!v)bag.select?.(4,true);fight.holdBall=false}
 function give(p,why=''){const was=M.tm;if(M.tm!==p.team){M.tm=p.team;M.need=true;M.clock=CLK}else if(why==='ribaund')M.clock=max(M.clock,14);if(why==='sayi'){M.need=true;M.clock=CLK;M.grace=2.2}
  M.hold=p;M.loose=null;p.lock=0;p.hold=0;p.act=null;p.drive=rnd()<.6;hide();if(p.me)arm(true);bank.play('impact_soft_medium',{vol:vol(p.x,p.z,.5),rate:1.4});if(was!==p.team)for(const q of M.pl)q.hands=q.bot?false:q.hands}
 function release(p,f,v,kind,o={}){const b=B();M.hold=null;b.dead||0;b.sleep=false;b.mesh.visible=true;b.pos.set(f.x,f.y,f.z);b.vel.set(v.x,v.y,v.z);{const h=hypot(v.x,v.z)||1,w=kind==='sut'?15:7;b.ang.set(-v.z/h*w,0,v.x/h*w)};b.age=0;b.thrown=true;b.py=f.y;p.lock=kind==='sut'?.7:.45;M.loose={kind,by:p,t:0,touched:false,d:dR(p),need:M.need,...o};if(p.me)arm(false)}
 // topun her fizik adımı: kenar, el, çember
 function step(q,dt){
  const x=q.pos.x-O,z=q.pos.z-O,C=COURT;for(const [i,c,s,ax] of [[0,x-C.x0,1,'x'],[1,C.x1-x,-1,'x'],[2,C.z1-z,-1,'z']])if(c<BR&&q.vel[ax]*s<0&&q.pos.y<9){const v=abs(q.vel[ax]);q.vel[ax]=s*max(.8,v*.6);q.pos[ax]+=s*(BR-c);if(v>1.5&&q.pos.y<1.6){const m=walls[i];if(m){m.visible=true;m.material.uniforms.k.value=min(1,.35+v*.07);m.material.uniforms.u.value=ax==='x'?i?(C.z1-z)/(C.z1-C.z0):(C.z1-z)/(C.z1-C.z0):(x-C.x0)/(C.x1-C.x0)}}}
  const L=M.loose,c=rim();if(L&&M.host){L.t+=dt;if(q.pos.y<BR+.2)L.touched=true
   if(!L.done&&q.py>c.y&&q.pos.y<=c.y&&q.vel.y<0&&hypot(q.pos.x-c.x,q.pos.z-c.z)<H().R-.01){L.done=true;basket(L.by,L.d>three()?3:2,L.kind==='turnike'?'Turnike':L.d>three()?'Üçlük':'',L)}
   else if(L.kind==='sut'&&!L.done&&!L.nb)hands(q,L)}
  q.py=q.pos.y}
 // eller: yerde kol kaldırınca 2,3 m, zıplayınca zıplama kadar yukarı
 const top=p=>p.y+FLOOR+(p.hands||p.y>.15?2.3:1.75)
 function hands(q,L){const bx=q.pos.x-O,bz=q.pos.z-O,by=q.pos.y;for(const p of M.pl){if(p.team===L.by.team||p.stun>0||p.lock>0||!(p.hands||p.y>.15))continue;const f=-sin(p.yaw),g=-cos(p.yaw),hx=p.x+f*.24,hz=p.z+g*.24,hy=clamp(by,p.y+1.35,top(p)),dx=bx-hx,dy=by-hy,dz=bz-hz,d=hypot(dx,dy,dz);if(d>BR+(p.me||p.net?.27:.19))continue
   if(q.vel.y<0&&by>ry()+.02&&hypot(bx-rx(),bz-rz())<.85&&!L.touched){L.done=true;say('Kural dışı blok · sayı geçerli');basket(L.by,L.d>three()?3:2,'',L);return}
   // el topa çarpar: gelen hız elin dönük olduğu yöne çevrilir
   const s=q.vel.length();q.vel.set(f*(3.2+s*.3)+(rnd()-.5)*1.6,p.y>.5?-1+rnd()*2.4:1.5+rnd()*2,g*(3.2+s*.3)+(rnd()-.5)*1.6);blocked(p,L.by);M.loose={kind:'serbest',by:p,t:0,touched:true,d:99,blk:p,need:M.need};p.lock=.3;L.by.lock=.55;return}}
 function blocked(p,o){p.bl++;ev({k:'blok',p:p.id,o:o.id});if(p.me)scores.stat('blok')}
 function basket(p,n,name='',L={}){if(M.st!=='play')return
  if(L.need){say('Sayı geçersiz · önce yayın dışına çık');ev({k:'gecersiz'});after(p.team);return}
  p.pt+=n;M.score[p.team]+=n;const a=M.last;let as=null;if(a&&a.to===p&&a.by!==p&&a.by.team===p.team&&performance.now()-a.t<5000){as=a.by;as.as++}M.last=null
  ev({k:'sayi',p:p.id,n,a:as?.id||'',d:name,s:[...M.score]});if(M.score[p.team]>=M.to)return finish();after(p.team)}
 const after=t=>{M.st='sayi';M.t=1.5;M.next=1-t;M.dk=null}
 // ═════ olaylar: yönetici üretir, herkes aynı şeyi görür
 const by=id=>M.pl.find(p=>p.id===id)
 function ev(d){if(inRoom())net.yakin('bv',{...d,mid:M.mid,dev:M.dev});show(d)}
 net.on('bv',(d,from)=>{if(tani(d,from))d.k==='kadro'?kadro(d):show(d)})
 const tag=p=>'<b style="color:'+TEAMS[p.team].c+'">'+esc(p.name)+'</b>'
 function show(d){const p=by(d.p),o=by(d.o),c=rim()
  if(d.k==='sayi'){if(d.s)M.score=d.s;arcade.hoop?.yer?.sonuc(true,yerCam);arcade.netFx();if(p){say(tag(p)+' +'+d.n+(d.d?' <small>'+d.d+'</small>':'')+(d.a&&by(d.a)?' <small>asist '+esc(by(d.a).name)+'</small>':''));chaos.floatText('+'+d.n,c.x,c.y+.75,c.z,true);if(p.me){chaos.event(d.n===3?'three':'swish',60,c);if(d.n===3)scores.stat('three');ctx.reward(d.n)}if(d.a===myId())scores.stat('assist');if(p.bot)p.cheer=1.4}return}
  if(d.k==='blok'){if(p&&o){bank.play('impact_punch_heavy',{vol:vol(p.x,p.z,.8)});bank.play('board',{vol:vol(p.x,p.z,.3),rate:.8});say(tag(p)+' blokladı');chaos.floatText('Blok',p.x+O,p.y+2.7,p.z+O,true);for(let i=0;i<16;i++)chaos.sparks.emit(p.x+O-sin(p.yaw)*.4,p.y+2.3,p.z+O-cos(p.yaw)*.4,(rnd()-.5)*4,rnd()*2,(rnd()-.5)*4,{color:'#fff2b0',s:.04,life:.35,g:6,d:2});p.fight.foot={k:'savur',t0:performance.now(),d:.45};if(p.me){fight.foot=p.fight.foot;ctx.shake(.35);ctx.freeze(.05);chaos.event('blok',80,P)}if(o.me){ctx.shake(.3)}}return}
  if(d.k==='karar'){const v=d.v;M.vd={id:d.p,v,t:performance.now()};if(p?.dunk)p.dunk.kr=v
   if(v==='ust'&&o){say(tag(p)+' '+esc(o.name)+' üstünden bastı');bank.play('crowd',{vol:.5});bank.play('impact_soft_heavy',{vol:vol(o.x,o.z,.9)});chaos.floatText('Üstünden',c.x,c.y+1.1,c.z,true);if(o.me){ctx.knock({x:0,z:1},2.1)}else if(o.bot){o.fight.fall=.01;o.down=1.7}if(p.me){scores.stat('poster');chaos.event('dunk',160,c);ctx.freeze(.1)}}
   if(v==='don'){say('Çemberden döndü');bank.play('rim',{vol:.9})}return}
  if(d.k==='calma'){if(p&&o){say(tag(p)+' topu '+esc(den(o.name))+' çaldı');for(let i=0;i<14;i++)chaos.sparks.emit((p.x+o.x)/2+O,FLOOR+.9,(p.z+o.z)/2+O,(rnd()-.5)*4,rnd()*2,(rnd()-.5)*4,{color:i%3?'#fff2b0':TEAMS[p.team].c,s:.03,life:.35,g:7,d:2});bank.play('impact_soft_medium',{vol:vol(p.x,p.z,.7),rate:1.5});if(p.me){scores.stat('calma');chaos.floatText('Çaldın',p.x+O,2.4,p.z+O);chaos.event('tackle',30,P)}if(o.me)chaos.floatText('Top gitti',p.x+O,2.4,p.z+O)}return}
  if(d.k==='gecersiz'){if(!M.host)say('Sayı geçersiz · önce yayın dışına çık');return}
  if(d.k==='sure'){say('24 saniye doldu');bank.play('whistle2',{vol:.4,jitter:0});return}
  if(d.k==='bitti'){if(!M.host)M.score=d.s;for(const q of d.pl){const r=by(q[0]);if(r)[r.pt,r.rb,r.as,r.bl,r.sl,r.ps]=q.slice(1)}over(d.w);return}}
 function finish(w){ev({k:'bitti',w,s:[...M.score],pl:M.pl.map(p=>[p.id,p.pt,p.rb,p.as,p.bl,p.sl,p.ps])})}
 function over(kz){M.st='son';M.t=2.2;M.dk=null;const w=kz??(M.score[0]>M.score[1]?0:1),p=me();bank.play('whistle2',{vol:.55,jitter:0});bank.play('crowd',{vol:.6});if(p){scores.submit('bmac',p.pt,p.pt);scores.stat('match');if(w===p.team){scores.stat('win');chaos.event('matchWin',200,P)}ctx.reward(4+p.pt)}for(const q of M.pl)if(q.bot&&q.team===w)q.cheer=4
  M.res={w,score:[...M.score],pl:M.pl.map(q=>({n:q.name,t:q.team,pt:q.pt,rb:q.rb,as:q.as,bl:q.bl,sl:q.sl,ps:q.ps,me:q.me})).sort((a,b)=>b.pt-a.pt||b.rb+b.as+b.bl*2-a.rb-a.as-a.bl*2)}}
 // ═════ eylemler. Her oyuncunun eylemi yöneticide işlenir
 const send=d=>{if(M.host)act(me(),d);else net.send('ba',d,M.hid)}
 net.on('ba',(d,from)=>{if(d.k==='git')return gitti(from);if(!M.host||!on()||M.st==='yukle'||!M.ben)return;if(d.k==='gir')return al(from,d);if(d.k==='bak')return net.send('bs',durum(),from);const p=by(from);if(p)act(p,d)})
 function act(p,d){if(!p||!M.host)return
  if(d.k==='el'){p.hands=!!d.v;return}
  if(M.st!=='play'||p.stun>0)return
  const holds=M.hold===p&&!(M.dk&&M.dk.p===p)
  if(d.k==='sut'&&holds){const f=d.f,l=hypot(f[0]-O-p.x,f[2]-O-p.z);if(l>2.5)return;p.sh++;release(p,{x:f[0],y:f[1],z:f[2]},{x:d.v[0],y:d.v[1],z:d.v[2]},'sut');return}
  if(d.k==='pas'&&holds){pass(p,by(d.to),d.a);return}
  if(d.k==='smac'&&holds){dunkOn(p,d.t|0,d.T,d.sp);return}
  if(d.k==='turnike'&&M.dk?.p===p&&M.dk.t<M.dk.T0-.1){M.dk.mode='turnike';return}
  if(d.k==='cal')steal(p,d.f)}
 // çalma: önden ve yandan, topa uzanınca. Koşarken korumasız, dururken zor. Iskalayan sendeler
 const calinir=(p,o)=>{const dx=p.x-o.x,dz=p.z-o.z;if(M.dk||o.y>.3||hypot(dx,dz)>1.45)return false;const rt=dx*cos(o.yaw)-dz*sin(o.yaw),fr=-dx*sin(o.yaw)-dz*cos(o.yaw);return fr>-.3&&(rt>.12||fr>.45&&o.sp>3.2)}
 // işaret: top kimde, nereye düşecek, şimdi uzansam çalar mıyım
 // zemin ve pota ışıkları: herkeste aynı bilgiden çizilir
 let sonHold=null,yerCam=null
 function yerKare(dt){const h=arcade.hoop,y=h?.yer;if(!y)return;if(!on()){if(y.acik){y.acik=0;y.gizle();h.kenar.visible=false}return}y.acik=1
  const o=M.hold,k=M.loose?.kind||M.lk;if(sonHold&&!o&&k==='sut'&&live()&&!y.atista)y.at(sonHold.x+O,sonHold.z+O,dR(sonHold)>three()?3:2);if(o&&y.atista)y.sonuc(false,yerCam);sonHold=o
  y.kare(dt,M.need&&!!o&&live(),TEAMS[M.tm].c);h.kenar.visible=M.st==='play'&&(M.clock<=.05||M.clock<5&&M.clock%1>.5)}
 function isaret(cam){yerCam=cam;if(!im)return;const o=M.hold,b=B(),m=me();if(!on()||!hud.on||!(live()||M.st==='hazir')||!b)return im.kare(cam,null);if(!o&&b.sleep)return im.kare(cam,null)
  im.kare(cam,{top:o?{x:o.x+O,y:o.y+2.2,z:o.z+O}:b.pos,tasiyan:o&&{id:o.id,ben:!!o.me,dost:!!m&&o.team===m.team,ad:o.name,renk:TEAMS[o.team].c,x:o.me?P.x:o.x+O,y:FLOOR+.014,z:o.me?P.z:o.z+O},acik:!!m&&!!o&&o.team!==m.team&&M.grace<=0&&calinir(m,o),dusen:!o&&(M.loose?M.loose.touched||M.loose.kind==='pas':M.lk!=='sut')?dusecek(b.pos,b.vel,chaos.G,BR,FLOOR):null})}
 function steal(p,f){if(p.cool>0)return;p.cool=p.bot?1.1:.85;const o=M.hold;p.fight.foot={k:'uzan',t0:performance.now(),d:.42};if(p.me)fight.foot=p.fight.foot;bank.play('swing2',{vol:vol(p.x,p.z,.25)})
  if(!o||o.team===p.team||M.grace>0||M.dk||o.y>.3)return;const dx=o.x-p.x,dz=o.z-p.z,d=hypot(dx,dz),a=atan2(-dx,-dz),df=abs(atan2(sin(a-p.yaw),cos(a-p.yaw)));if(d>1.45||df>.95)return
  // topu süren el sağda: top tarafından ya da koşanın önünden uzanan kapar, arkadan ve öbür yandan uzanan kapamaz
  const ac=calinir(p,o),k=(ac?(p.bot?DIFF[M.diff].st*1.5:.85-[0,.12,.25][M.diff]*(o.bot?1:0)):p.bot?DIFF[M.diff].st*.3:.1)
  if(rnd()<k){p.sl++;ev({k:'calma',p:p.id,o:o.id});const w=p.yaw;release(o,{x:(o.x+p.x)/2+O,y:.8,z:(o.z+p.z)/2+O},{x:(p.x-o.x)*2.2+(rnd()-.5)*2,y:1.6,z:(p.z-o.z)*2.2+(rnd()-.5)*2},'serbest',{touched:true,d:99});o.lock=.8;p.lock=.05}else{p.stun=p.bot?.5:.32;if(p.net)net.send('bg',{t:.32},p.id)}}
 net.on('bg',d=>{const p=me();if(p)p.stun=d.t})
 function pass(p,m,a){const f={x:p.x-sin(p.yaw)*.4+O,y:p.y+1.4,z:p.z-cos(p.yaw)*.4+O};let tx,tz;if(m){const d=hypot(m.x-p.x,m.z-p.z),t=d/10.5;tx=m.x+(m.vx||0)*t*.7;tz=m.z+(m.vz||0)*t*.7;m.expect=1.5}else{tx=p.x-sin(a)*6;tz=p.z-cos(a)*6}
  tx=clamp(tx,COURT.x0+.4,COURT.x1-.4);tz=clamp(tz,rz()-.8,COURT.z1-.4);const L=hypot(tx+O-f.x,tz+O-f.z)||1,t=max(.18,L/10.5);p.ps++;p.fight.foot={k:'pasat',t0:performance.now(),d:.45};if(p.me)fight.foot=p.fight.foot;bank.play('swing',{vol:vol(p.x,p.z,.3)});release(p,f,{x:(tx+O-f.x)/t,y:.5*chaos.G*t+(1.35-f.y)/t,z:(tz+O-f.z)/t},'pas',{to:m});M.last={by:p,to:m,t:performance.now()}}
 // ═════ smaç ve karşılığı
 function dunkOn(p,kind,T0,sp){M.dk={p,kind,T0,t:0,sp:clamp(sp||0,0,6),mode:'smac',need:M.need};const D=DIFF[M.diff]
  for(const q of M.pl)if(q.bot&&q.team!==p.team&&!(q.down>0)&&q.y<.05){const d=hypot(q.x-rx(),q.z-(rz()+.5));if(d<2.5&&rnd()<D.blk){q.plan={at:max(0,T0-JV/JG+gauss()*D.tm),x:rx()+(q.x-rx())*.2,z:rz()+.62};}}}
 // tepe anı: elin çemberin üstüne çıktığı an. q 0–1
 const reach=q=>{const d=hypot(q.x-rx(),q.z-(rz()+.45)),h=clamp((q.y-.42)/.38,0,1);return {d,h,w:h*clamp(1.35-d*.62,0,1)}}
 function dunkTick(dt){const D=M.dk;if(!D)return;D.t+=dt;if(D.v||D.t<D.T0-.09)return;const p=D.p,foes=M.pl.filter(q=>q.team!==p.team&&!(q.down>0)&&!(q.stun>0)).map(q=>({q,...reach(q)})).filter(o=>o.d<1.35).sort((a,b)=>b.w-a.w||a.d-b.d),c=rim(),f=foes[0]
  if(D.mode==='turnike'){const g=foes.find(o=>o.q.y<.25&&o.d<1.05&&(o.q.hands||o.q.bot&&rnd()<.3));if(g){D.v='blok';ev({k:'karar',p:p.id,o:g.q.id,v:'blok'});loseAt(p,g.q)}else{D.v='tur';ev({k:'karar',p:p.id,v:'tur'});const s=c.x>p.x+O?-1:1,o={x:c.x+s*.40,y:c.y+.26,z:c.z+.46};p.sh++;release(p,o,solve(o,{x:c.x,y:c.y,z:c.z},chaos.G,chaos.BIAS,1.62),'turnike',{nb:true,need:D.need,d:1})}M.dk=null;return}
  const A=.30+.36*clamp(D.sp/5.8,0,1)+(DP[D.kind]||0)+(rnd()-.5)*.14
  if(f&&f.w>0&&f.w-A>.07){D.v='blok';ev({k:'karar',p:p.id,o:f.q.id,v:'blok'});loseAt(p,f.q);M.dk=null;return}
  if(f&&f.w>0&&abs(f.w-A)<=.07){D.v='don';ev({k:'karar',p:p.id,o:f.q.id,v:'don'});release(p,{x:c.x,y:c.y+.2,z:c.z+.12},{x:(rnd()-.5)*3,y:3.2,z:1.6+rnd()*2},'serbest',{touched:true,d:99,need:D.need});M.dk=null;return}
  const v=f&&f.d<.95?'ust':'tamam';D.v=v;ev({k:'karar',p:p.id,o:f?.q.id||'',v});D.slam=true}
 function loseAt(p,q){const c=rim();q.lock=.25;q.bl++;ev({k:'blok',p:q.id,o:p.id});if(q.me)scores.stat('blok');const a=atan2(q.x-p.x,q.z-p.z);release(p,{x:c.x+(rnd()-.5)*.3,y:c.y+.12,z:c.z+.45},{x:(rnd()-.5)*5,y:1.2+rnd()*2,z:3.4+rnd()*3},'serbest',{touched:true,d:99,blk:q});p.lock=.8}
 // smaç çembere vurdu: sayı burada yazılır
 function slammed(){const D=M.dk;if(!D||!D.slam||D.t<D.T0)return;const p=D.p,c=rim();M.dk=null;release(p,{x:c.x,y:c.y-.16,z:c.z},{x:0,y:-7.5,z:.6},'smac',{done:true,d:1,need:D.need});arcade.slamFx();if(p.me)scores.stat('dunk');basket(p,2,['Smaç','Değirmen','Çift el','360','Tomahawk','Bacak arası','Ters smaç','Taklalı smaç'][D.kind],{need:D.need})}
 // ═════ yapay zekâ
 const foes=p=>M.pl.filter(q=>q.team!==p.team),mates=p=>M.pl.filter(q=>q.team===p.team&&q!==p),near=(p,L)=>L.reduce((a,q)=>{const d=hypot(q.x-p.x,q.z-p.z);return d<a.d?{q,d}:a},{q:null,d:99})
 const cover=p=>{let c=0;for(const q of foes(p)){const d=hypot(q.x-p.x,q.z-p.z);c=max(c,clamp((1.7-d)/1.1,0,1)*(q.hands||q.y>.2?1:.45))}return c}
 const jumpP=(p,k=1)=>{if(p.y>.01||p.stun>0||p.down>0)return;p.vy=JV*k;p.y=.011}
 function shootBot(p){p.act={k:'sut',t:0};p.fight.shotSet=.01}
 function think(p){const D=DIFF[M.diff],h=M.hold,X=rx(),Z=rz(),R3=three();p.run=1
  if(h===p){const n=near(p,foes(p)),d=dR(p),L=mates(p);p.hold=(p.hold||0)+D.think
   if(M.need){const a=atan2(p.x-X,max(.8,p.z-Z)),aa=clamp(a+(n.q&&n.d<1.8?sign((p.x-n.q.x)||1)*.35:0),-1.15,1.15);p.tx=X+sin(aa)*(R3+.7);p.tz=Z+cos(aa)*(R3+.7)
    if(n.d<1.2&&p.hold>.8){const m=L.map(m=>({m,s:near(m,foes(m)).d+(dR(m)>R3?1.5:0)})).sort((a,b)=>b.s-a.s)[0];if(m&&m.s>2.2&&rnd()<.4)return pass(p,m.m)}return}
   const open=n.d,time=M.clock<4.5
   if(d<2.95&&p.z>Z+.1&&p.sp>1.6&&(open>1||rnd()<.55)){const T0=.44+rnd()*.12,kind=[0,0,2,4,1][floor(rnd()*5)];return dunkBot(p,kind,T0)}
   if(time||d>R3-.1&&d<R3+1.3&&open>1.45&&p.hold>.35&&rnd()<.36||d<4.9&&d>2&&open>1.15&&rnd()<.3||d<2.3&&p.hold>.35&&rnd()<.5)return shootBot(p)
   const m=L.map(m=>({m,o:near(m,foes(m)).d,d:dR(m)})).map(o=>({...o,s:o.o*.9-o.d*.12+(o.m.bot?0:.35)-lane(p,o.m)*2.4})).sort((a,b)=>b.s-a.s)[0]
   if(m&&p.hold>.7&&(open<1.15&&m.s>.6&&rnd()<.4||p.hold>2.4&&m.s>.9&&rnd()<.35))return pass(p,m.m)
   if(p.hold>5)p.drive=true
   // çembere sürüş; önü kapalıysa yana kay
   let ax=X-p.x,az=Z+.7-p.z;const l=hypot(ax,az)||1;ax/=l;az/=l;if(n.q&&n.d<2.1){const dot=((n.q.x-p.x)*ax+(n.q.z-p.z)*az)/n.d;if(dot>.3){const s=((n.q.x-p.x)*az-(n.q.z-p.z)*ax)>0?1:-1,k=1.1*(2.1-n.d);ax+=az*s*k*(s?1:0);az+=-ax*s*k*.6}}
   if(!p.drive&&d<R3+1){const a=atan2(p.x-X,p.z-Z)+p.side*.35;p.tx=X+sin(a)*(R3+.3);p.tz=Z+max(1,cos(a)*(R3+.3));p.run=.6;if(rnd()<.2)p.drive=true;if(rnd()<.1)p.side*=-1;return}
   p.tx=p.x+ax*2.6;p.tz=p.z+az*2.6;return}
  const L=M.loose
  if(!h&&L){ // ribaund ve boş top: düşeceği yere git
   if(L.kind==='pas'&&L.to===p){p.tx=B().pos.x-O;p.tz=B().pos.z-O;return}
   const f=fallAt(),mine=[p,...mates(p)].filter(q=>q.bot||q===p).sort((a,b)=>hypot(a.x-f.x,a.z-f.z)-hypot(b.x-f.x,b.z-f.z)),i=mine.indexOf(p);if(L.kind!=='pas'&&i<(L.touched?2:1)||L.kind==='sut'&&i<2){p.tx=f.x+(i?p.side*.5:0);p.tz=f.z+(i?.4:0);return}}
  if((h?h.team:M.tm)===p.team){ // topsuz hücum: köşeler, arada çembere kesme
   const all=mates(p).concat(p).filter(q=>q!==h).sort((a,b)=>a.id<b.id?-1:1),i=all.indexOf(p),n=performance.now()/1000;if(!p.cutT||n>p.cutT){p.cutT=n+3+rnd()*4;p.cut=rnd()<.4}
   if(p.cut&&!M.need&&n>p.cutT-1.8){p.tx=X+p.side*1.1;p.tz=Z+1.3;return}
   const a=(i%2?1:-1)*(M.need?.55:.95+.15*sin(n*.5+i));p.tx=X+sin(a)*(R3+.1);p.tz=Z+cos(a)*(R3+.1);p.run=hypot(p.tx-p.x,p.tz-p.z)>1.8?.9:.5;return}
  // savunma: adam adama, hep çemberle adamının arasında
  const F=foes(p).sort((a,b)=>a.id<b.id?-1:1),mt=mates(p).concat(p).sort((a,b)=>a.id<b.id?-1:1);let f=F[mt.indexOf(p)%F.length];if(h&&h.team!==p.team){const c=mt.filter(q=>q.bot).sort((a,b)=>hypot(a.x-h.x,a.z-h.z)-hypot(b.x-h.x,b.z-h.z))[0];if(c===p&&near(h,mt).d>1.9)f=h}
  if(!f)return;const dx=X-f.x,dz=Z+.3-f.z,l=hypot(dx,dz)||1,g=f===h?(M.need?1.7:clamp(l*.28,.62,1.05)):clamp(l*.42,.9,2.4);p.tx=f.x+dx/l*g;p.tz=f.z+dz/l*g;p.face=f===h?f:h||f}
 const lane=(p,m)=>{const dx=m.x-p.x,dz=m.z-p.z,l=hypot(dx,dz)||1;let r=0;for(const o of foes(p)){const u=((o.x-p.x)*dx+(o.z-p.z)*dz)/(l*l);if(u<.08||u>1)continue;r=max(r,1-hypot(o.x-p.x-dx*u,o.z-p.z-dz*u)/.9)}return clamp(r,0,1)}
 function fallAt(){const b=B(),v=b.vel,h=b.pos.y-1.9,t=h>0||v.y>0?(v.y+sqrt(max(0,v.y*v.y+2*17.5*max(0,h))))/17.5:0;const L=M.loose;if(L&&L.kind==='sut'&&!L.touched)return {x:rx()+(rx()-(L.by.x))*.18,z:rz()+1.1};return {x:clamp(b.pos.x-O+v.x*t,COURT.x0+.4,COURT.x1-.4),z:clamp(b.pos.z-O+v.z*t,rz()-.6,COURT.z1-.4)}}
 function dunkBot(p,kind,T0){const c=rim();p.dunk={t:0,kind,T0,hang:.55,up:.1,dir:1,x:p.x,y:p.y,z:p.z,yaw:p.yaw,rim:{x:c.x,y:c.y,z:c.z},grip:{x:c.x,y:c.y,z:c.z+H().R},s:1,g0:FLOOR};p.act=null;p.fight.shotSet=0;dunkOn(p,kind,T0,p.sp)}
 // gövde hareketi: yöneticide botlar için
 function moveBot(p,dt){
  if(p.down>0){p.down-=dt;p.fight.fall+=dt*(p.down<.6&&p.fight.fall<1.6?4:1);p.sp=0;if(p.down<=0)p.fight.fall=0;return}
  if(p.dunk)return dunkMove(p,dt)
  if(p.y>0||p.vy>0){p.y+=p.vy*dt;p.vy-=JG*dt;if(p.y<=0){p.y=p.vy=0}}
  if(p.plan&&M.dk){p.tx=p.plan.x;p.tz=p.plan.z;p.plan.at-=dt;if(p.plan.at<=0){jumpP(p,1);p.plan=null}}else{p.plan=null;p.th-=dt;if(p.th<=0){p.th=DIFF[M.diff].think*(.8+rnd()*.4);if(live()&&!p.act&&!M.uyku)think(p);else if(!live()){p.tx=p.x;p.tz=p.z}}}
  const a=p.act;if(a){a.t+=dt;p.fight.shotSet=min(1,.3+a.t*2);if(a.t>.17&&!a.j){a.j=1;jumpP(p,.62)}if(a.t>.36){p.act=null;p.fight.shotSet=0;p.fight.shotRel=.75;if(M.hold===p&&live()){const c=rim(),y=atan2(p.x+O-c.x,p.z+O-c.z),f={x:p.x+O-sin(y)*.3+cos(y)*.08,y:p.y+FLOOR+2.08,z:p.z+O-cos(y)*.3-sin(y)*.08},v=solve(f,c,chaos.G,chaos.BIAS),D=DIFF[M.diff],e=D.err*(1+.05*max(0,dR(p)-3))+cover(p)*.05,k=1+gauss()*e,r=gauss()*e*.8;p.sh++;p.yaw=y;release(p,f,{x:(v.x*cos(r)+v.z*sin(r))*k,y:v.y*k,z:(v.z*cos(r)-v.x*sin(r))*k},'sut');bank.play('swing2',{vol:vol(p.x,p.z,.3)})}}}
  const D=DIFF[M.diff];let dx=p.tx-p.x,dz=p.tz-p.z,d=hypot(dx,dz),v=d>.14&&(live()||M.st==='sayi')&&!a?D.v*(M.hold===p?.9:1)*p.run*min(1,d/.7+.15):0;if(p.stun>0||M.st==='sayi')v*=.35;if(p.y>.05)v*=.5
  const k=min(1,dt*(p.y>.05?2:8));p.vx+=((d>1e-3?dx/d*v:0)-p.vx)*k;p.vz+=((d>1e-3?dz/d*v:0)-p.vz)*k
  for(const m of M.pl)if(m!==p&&abs(m.y-p.y)<1.2){const ex=p.x-m.x,ez=p.z-m.z,e=hypot(ex,ez);if(e<.66&&e>.01){const s=(.66-e)*(m.bot?.5:.9);p.x+=ex/e*s;p.z+=ez/e*s}}
  p.x=clamp(p.x+p.vx*dt,COURT.x0+.35,COURT.x1-.35);p.z=clamp(p.z+p.vz*dt,rz()-.75,COURT.z1-.3);if(abs(p.x-rx())<.42&&p.z<rz()-.55)p.z=rz()-.55
  p.sp=hypot(p.vx,p.vz);const c=M.hold===p||p.act?(p.act?{x:rx(),z:rz()}:null):p.face&&p.sp<3?p.face:null,w=c?atan2(p.x-c.x,p.z-c.z):p.sp>.6?atan2(-p.vx,-p.vz):atan2(p.x-rx(),p.z-rz())+(M.hold===p?0:pi);p.yaw+=atan2(sin(w-p.yaw),cos(w-p.yaw))*min(1,dt*11);p.face=null
  // refleksler
  const h=M.hold,L=M.loose,b=B();if(live()&&!p.act&&!M.uyku){
   if(h&&h.team!==p.team){const q=hypot(h.x-p.x,h.z-p.z);p.hands=q<1.7&&(h.sp<2.4||h.y>.1||!!h.chg);if(!M.dk&&q<1.3&&p.cool<=0&&!M.need&&rnd()<dt*D.st*2.2)steal(p);if((h.act&&h.act.t<.08||h.chg>.35&&!p.saw)&&q<1.65&&p.y<=0){p.saw=1;if(rnd()<D.blk*.75)p.late=.06+rnd()*(.3-D.blk*.2)}if(!h.chg&&!h.act)p.saw=0}else p.hands=false
   if(p.late>0){p.late-=dt;if(p.late<=0)jumpP(p,1)}
   if(!h&&L&&b.vel.y<1&&p.y<=0){const q=hypot(b.pos.x-O-p.x,b.pos.z-O-p.z);if(q<.95&&b.pos.y>2.2&&b.pos.y<3.35&&(L.touched||L.kind==='pas'))jumpP(p,.95)}}}
 function dunkMove(p,dt){const d=p.dunk,c=d.rim,e=x=>x*x*(3-2*x),k=e(clamp(d.t/d.T0,0,1)),sz=c.z+.4,sy=.8;d.t+=dt;p.vx=p.vz=p.sp=0;const w=pi+pi,tw=atan2(sin(-d.yaw),cos(-d.yaw))
  p.yaw=d.yaw+tw*k;if(d.t<d.T0){p.x=d.x+(c.x-O-d.x)*k;p.z=d.z+(sz-O-d.z)*k;p.y=d.y+(sy-d.y)*k+sin(clamp(d.t/d.T0,0,1)*pi)*.42;p.vy=3}
  else if(/blok|don|tur/.test(d.kr||'')){p.dunk=null;p.vy=-1;p.vz=1.4;p.y=max(.05,p.y);if(d.kr==='blok')p.stun=.7}
  else if(d.t<d.T0+d.hang||!d.kr&&d.t<d.T0+.5){p.y=sy-.1*(1-exp(-(d.t-d.T0)*14));arcade.hoop.holding=true}
  else{arcade.hoop.holding=false;p.dunk=null;p.vy=-1}}
 // ═════ kare
 const pick=()=>{const b=B(),L=M.loose;if(!L||b.sleep)return;const x=b.pos.x-O,z=b.pos.z-O,y=b.pos.y;if(L.kind==='sut'&&!L.touched&&L.t<3)return;if(L.done&&M.st!=='play')return
  let best=null,bd=9;for(const p of M.pl){if(p.lock>0||p.down>0||p.stun>0||p.dunk)continue;const d=hypot(p.x-x,p.z-z),r=(p.y>.1?.72:.6)+(p.me||p.net?.12:0)+(L.to===p?.25:0),hi=p.y+FLOOR+(p.hands||p.y>.1||p.bot?2.32:2.12);if(d>r||y>hi)continue;if(L.kind==='pas'&&p.team!==L.by.team&&(d>.5||L.t<.08))continue;if(d<bd){bd=d;best=p}}
  if(!best)return;const p=best,reb=L.kind!=='pas'&&L.kind!=='serbest'||L.touched&&L.kind==='sut';let why='';if(L.kind==='pas'){if(p.team!==L.by.team){p.sl++;say(tag(p)+' pası kesti');M.last=null}else if(M.last)M.last.to=p}else{M.last=null;if(reb){p.rb++;why='ribaund'}}give(p,why)}
 function toBot(p){if(p.bot)return;p.bot=true;p.net=p.me=false;p.id='b'+p.team+floor(rnd()*1e6);p.dunk=null;p.y=p.vy=0;p.seed=floor(rnd()*1e6);p.actor=buildActor({v2:LOOK(p.team,p.seed)});root.add(p.actor.object);p.actor.object.visible=true;p.name=(NAMES.filter(n=>!M.pl.some(q=>q.name===n))[floor(rnd()*4)])||'Bot'}
 function hostTick(dt){
  M.grace-=dt
  for(const p of M.pl)if(p.bot)moveBot(p,dt)
  if(M.st==='hazir'){M.t-=dt;if(M.t<=0&&M.pl.some(p=>p.net&&!team()?.peers?.get(p.id)?.pose?.[8])&&(M.bek+=dt)<25)M.t=0;else if(M.t<=0){M.st='play';const t=M.pl.filter(p=>p.team===M.tm);M.tm=1-M.tm;give(t.find(p=>!p.bot)||t[0]);M.need=false;M.grace=1}}
  else if(M.st==='sayi'){M.t-=dt;if(M.t<=0){M.st='play';const L=M.pl.filter(p=>p.team===M.next&&!(p.down>0)),q=L.sort((a,b)=>dR(a)-(a.bot?0:1.5)-dR(b)+(b.bot?0:1.5))[0]||M.pl.find(p=>p.team===M.next);M.loose=null;give(q,'sayi')}}
  else if(M.st==='play'){
   if(M.dk){dunkTick(dt);slammed()}
   const h=M.hold;if(h&&!M.dk){M.clock-=dt;if(M.need&&dR(h)>three()+.05){M.need=false;if(h.me){chaos.floatText('Hücum',P.x,P.y+2.3,P.z);bank.play('ui_select_003',{vol:.25})}}if(M.clock<=0){ev({k:'sure'});if(h.me)arm(false);const o=near(h,foes(h)).q;M.need=true;give(o,'sayi')}}
   else if(!h){pick();const b=B();if(b&&(b.dead||!Number.isFinite(b.pos.x+b.pos.y+b.pos.z)||M.loose&&M.loose.t>9)){if(b.dead){M.ball=arcade.matchBall();M.ball.onStep=step}give(M.pl.find(p=>p.team!==M.tm),'sayi')}}}
  else if(M.st==='son'){M.t-=dt}}
 // ── paket: saniyede 12
 let packT=0,seenHold=''
 const pack=()=>{const b=B();return {mid:M.mid,dev:M.dev,kn:M.kn,nx:M.next,st:M.st,t:r2(M.t),c:r2(M.clock),s:M.score,h:M.hold?.id||'',n:M.need?1:0,tm:M.tm,b:b&&!b.sleep?[b.pos.x-O,b.pos.y,b.pos.z-O,b.vel.x,b.vel.y,b.vel.z].map(r2):null,lk:M.loose?.kind||'',p:M.pl.filter(p=>p.bot).map(p=>[p.id,r2(p.x),r2(p.y),r2(p.z),r2(p.yaw),r2(p.sp),(p.hands?1:0)|(p.act?2:0)|(p.down>0?4:0)|(p.fight.shotRel>0?8:0),p.dunk?[r2(p.dunk.t),p.dunk.kind,r2(p.dunk.T0)]:0,p.name])}}
 let sor=0;const bakIste=pid=>{const n=performance.now();if(n<sor)return;sor=n+1200;net.send('ba',{k:'bak'},pid)}
 net.on('bh',(d,from)=>{if(!on()&&M.mine==null&&bahce&&d.st!=='son'&&team()?.active?.())return bakIste(from);if(!tani(d,from))return;if(d.kn!==M.kn)bakIste(from);M.next=d.nx;M.packAt=performance.now();if(M.st!=='son')M.st=d.st;M.t=d.t;M.clock=d.c;M.score=d.s;M.need=!!d.n;M.tm=d.tm;M.nb=d.b;const h=by(d.h)||null
  if(h?.me){if(performance.now()>lostT){M.hold=h;arm(true)}}else{if(M.hold?.me||armed_)arm(false);M.hold=h}
  if(h){M.sonH=h;M.sonD=dR(h)}if(!d.b)hide();M.lk=d.lk
  for(const q of d.p){let p=by(q[0]);if(!p||!p.bot)continue;p.nx=q[1];p.ny=q[2];p.nz=q[3];p.nyaw=q[4];p.sp=q[5];p.hands=!!(q[6]&1);p.fight.shotSet=q[6]&2?1:0;if(q[6]&4){if(!(p.down>0)){p.down=1.7;p.fight.fall=.01}}if(q[6]&8&&!p.rel){p.fight.shotRel=.75}p.rel=!!(q[6]&8)
   if(q[7]){const c=rim();p.dunk=p.dunk||{hang:.55,dir:1,rim:{x:c.x,y:c.y,z:c.z},grip:{x:c.x,y:c.y,z:c.z+H().R},s:1,g0:FLOOR};Object.assign(p.dunk,{t:q[7][0],kind:q[7][1],T0:q[7][2]})}else p.dunk=null}})
 function guestTick(dt){for(const p of M.pl)if(p.bot){if(p.nx!==undefined){const k=min(1,dt*10);p.x+=(p.nx-p.x)*k;p.z+=(p.nz-p.z)*k;p.y+=(p.ny-p.y)*min(1,dt*16);p.yaw+=atan2(sin(p.nyaw-p.yaw),cos(p.nyaw-p.yaw))*k}if(p.dunk)p.dunk.t+=dt;if(p.down>0){p.down-=dt;p.fight.fall+=dt*(p.down<.6&&p.fight.fall<1.6?4:1);if(p.down<=0)p.fight.fall=0}}
  const b=B(),n=M.nb;if(b&&n&&!(M.pred>performance.now())){const age=min(.3,(performance.now()-M.packAt)/1000),k=min(1,dt*11),tx=O+n[0]+n[3]*age,tz=O+n[2]+n[5]*age,ty=max(BR,n[1]+n[4]*age-8.7*age*age);b.sleep=false;b.mesh.visible=true;if(hypot(b.pos.x-tx,b.pos.z-tz)>3||b.pos.y>40)b.pos.set(tx,ty,tz);b.pos.x+=(tx-b.pos.x)*k;b.pos.z+=(tz-b.pos.z)*k;b.pos.y+=(ty-b.pos.y)*k;b.vel.set(n[3],n[4]-17.5*age,n[5])}
  const ses=performance.now()-M.packAt;if(!M.ben){if(ses>12000)leave();return}if(ses>3500+2500*insan().filter(i=>i!==M.hid).indexOf(myId()))devral()}
 let myHands=false
 function update(dt,c){
  yerKare(dt)
  bahce=!!c.garden&&!c.zone;lobT-=dt;if(lobT<=0){lobT=.7;fresh();if(inRoom()&&(M.mine!=null||M.open||on()))cast();if(M.open)draw()}
  if(M.st==='count'){if(!joined().length)M.st='off';else if(leader()===myId()&&performance.now()-M.kt>(inRoom()?700:0)&&hazir().oto&&!surer())begin();hud.show(M.st==='count'&&M.mine!=null&&!M.open&&c.page==='play');hud.tick(0);return}
  if(!on()){if(joined().length&&M.open){M.st='count';M.t=5}hud.show(false);return}
  if(M.st==='yukle')return
  if(!M.ben&&!bahce)return leave()
  const m=me();if(m){m.vx=c.vx||0;m.vz=c.vz||0;m.x=P.x-O;m.z=P.z-O;m.y=max(0,P.y-FLOOR);m.yaw=hero.rotation.y;m.sp=c.pace;m.chg=ctx.charging();m.dunk=ctx.dunk()||null
   if(!c.garden||fight.hp<=0||c.zone){return quit()}
   // saha içinde kal; rakiple iç içe geçme
   if(!m.dunk){let x=clamp(m.x,COURT.x0+.2,COURT.x1-.2),z=min(m.z,COURT.z1-.15);for(const q of M.pl)if(q!==m&&abs(q.y-m.y)<1.1&&!(q.down>0)){const ex=x-q.x,ez=z-q.z,e=hypot(ex,ez);if(e<.6&&e>.01){const s=(.6-e)*(q.bot?.45:.5);x+=ex/e*s;z+=ez/e*s}}if((x!==m.x||z!==m.z)&&ctx.free(x+O,z+O)){P.x=x+O;P.z=z+O;m.x=x;m.z=z}}
   const h=ctx.rmb()&&M.hold!==m&&!m.dunk&&live();if(h!==myHands){myHands=h;send({k:'el',v:h?1:0})}m.hands=h;if(h){if(fight.foot?.k!=='el')fight.foot={k:'el',t0:performance.now(),d:.18,hold:1}}else if(fight.foot?.k==='el')fight.foot=null
   if(!h&&c.air&&M.hold!==m&&!m.dunk&&fight.foot?.k!=='savur'&&fight.foot?.k!=='sicra')fight.foot={k:'sicra',t0:performance.now(),d:.14,hold:1};else if(!c.air&&fight.foot?.k==='sicra')fight.foot=null
   // elindeki top bir yolla kaybolduysa geri ver
   if(M.hold===m&&!m.dunk&&!ctx.charging()&&performance.now()>lostT&&bag.heldEntry().kind!=='basketbol'){armed_=false;arm(true)}}
  for(const p of M.pl){p.lock=max(0,p.lock-dt);p.cool-=dt;p.stun=max(0,p.stun-dt);p.expect=max(0,(p.expect||0)-dt);p.cheer=max(0,(p.cheer||0)-dt);p.fight.shotRel=max(0,p.fight.shotRel-dt)
   if(!p.bot&&!p.me){const q=team()?.peers?.get(p.id);if(q&&others.has(p.id)&&!q.pose?.[8])p.net=true;else if(q&&others.has(p.id)){p.net=true;const o=q.vis?q.actor.object.position:{x:q.pose[0],y:q.pose[1],z:q.pose[2]},x=o.x-O,z=o.z-O;p.vx+=((x-p.x)/max(dt,.004)-p.vx)*min(1,dt*8);p.vz+=((z-p.z)/max(dt,.004)-p.vz)*min(1,dt*8);p.x=x;p.z=z;p.y=max(0,o.y-FLOOR);p.yaw=q.actor.object.rotation.y;p.sp=q.pose?.[4]||0;p.chg=q.x?.ss||0;p.away=0}else if(M.host){p.away=(p.away||0)+dt;if(p.away>10){cikar(p);break}}}}
  if(c.page!=='pause'||inRoom()){if(M.host)hostTick(dt);else guestTick(dt)}
  if(M.host&&inRoom()){packT-=dt;if(packT<=0){packT=.1;net.yakin('bh',pack())}}
  if(M.st==='son'){if(!M.host)M.t-=dt;if(M.t<=0&&!M.ben)leave();else if(M.t<=0&&M.res){const r=M.res;leave();M.res=r;M.view='res';open()}return}
  for(const w of walls)if(w.visible){const k=w.material.uniforms.k;k.value-=dt*2.6;if(k.value<=0){k.value=0;w.visible=false}}
  for(const p of M.pl){p.ring.position.set(p.x+O,FLOOR+.012,p.z+O);p.ring.scale.setScalar(p.me?1.18:M.hold===p?1.12:1);if(!p.actor)continue;const o=p.actor.object,f=p.fight;o.position.set(p.x+O,p.y+FLOOR,p.z+O);o.rotation.y=p.yaw;if(p.actor.shade){p.actor.shade.visible=true;p.actor.shade.position.set(O+p.x,FLOOR+.012,O+p.z)}
   const h=M.hold===p;f.held=h?{kind:'basketbol',type:'bball'}:{kind:'fist',type:'tool'};f.dunk=p.dunk;f.emote=p.cheer>0?'Dance_Loop':'';if(!f.foot||f.foot.k==='el'||f.foot.k==='sicra'||performance.now()-f.foot.t0>(f.foot.d||.5)*1000){const k=!h&&!p.dunk&&!(p.down>0)?p.y>.06?'sicra':p.hands?'el':'':'';if((f.foot?.k||'')!==k)f.foot=k?{k,t0:performance.now(),d:.16,hold:1}:null}
   p.actor.animate(dt,performance.now()/1000,p.cheer>0?0:p.sp,p.vy||0,p.y>.05,0,0,0,f)}
  {const t=m&&M.hold===m&&!m.dunk?aimMate():null;mark.visible=!!t;if(t){mark.position.set(t.x+O,2.25+t.y+sin(performance.now()*.007)*.06,t.z+O);mark.rotation.y+=dt*3}}
  hud.show(c.page==='play'&&!M.open&&(M.ben||hypot(P.x-O-rx(),P.z-O-rz())<24));hud.tick(dt)}
 // ═════ oyuncu girdisi
 function aimMate(){const m=me();if(!m)return null;const a=ctx.yaw(),fx=-sin(a),fz=-cos(a);let b=null,bs=1.05;for(const q of mates(m)){const dx=q.x-m.x,dz=q.z-m.z,d=hypot(dx,dz)||1,an=Math.acos(clamp((dx*fx+dz*fz)/d,-1,1));if(an<bs){bs=an;b=q}}return b}
 const mine=()=>on()&&!!me()&&M.hold===me()
 const lose=()=>{lostT=performance.now()+700;M.hold=null;arm(false)}
 // sol tık. true: burada bitti
 function press(air){const m=me();if(!on()||!m)return false;if(!live())return true;if(m.dunk){if(m.dunk.t<m.dunk.T0-.12&&!m.dunk.tur){m.dunk.tur=true;send({k:'turnike'})}return true}if(m.stun>0)return true
  if(mine()){if(!air)return false;if(ctx.dunkReady()){if(M.need){notify('Önce yayın dışına çık',1100);return true}const d=ctx.startDunk(m.sp);send({k:'smac',t:d.kind,T:r2(d.T0),sp:r2(hypot(m.vx,m.vz)||m.sp)});return true}return false}
  if(!air){ctx.face();m.yaw=hero.rotation.y;if(m.cool>0&&!M.host)return true;if(!M.host){m.cool=.85;fight.foot={k:'uzan',t0:performance.now(),d:.42}}send({k:'cal'});const h=M.hold;if(h&&h.team!==m.team){const d=hypot(h.x-m.x,h.z-m.z);if(d>.8&&d<2.3)ctx.lunge(min(3.4,d*1.5))}}
  return true}
 // sağ tık: top sendeyse pas, değilse kollar yukarı (rmb durumundan okunur)
 function aux(){const m=me();if(!on()||!m)return false;if(!live()||!mine()||m.dunk)return true;const t=aimMate();if(!M.host){lose();M.pred=performance.now()+250;fight.foot={k:'pasat',t0:performance.now(),d:.45};bank.play('swing',{vol:.3})}send({k:'pas',to:t?.id||'',a:r2(ctx.yaw())});return true}
 function shoot(f,v){if(!on()||!M.ben)return false;if(!mine()||!live())return true;const d={k:'sut',f:[f.x,f.y,f.z].map(r2),v:[v.x,v.y,v.z].map(q=>Math.round(q*1e3)/1e3)};if(!M.host){const b=B();lose();b.sleep=false;b.mesh.visible=true;b.pos.copy(f);b.vel.copy(v);b.age=0;b.thrown=true;b.py=f.y;M.pred=performance.now()+650}send(d);return true}
 // smaçtaki oyuncu kararı bekler: '' henüz yok
 const verdict=()=>{const v=M.vd,m=me();return v&&m&&v.id===m.id&&performance.now()-v.t<1500?v.v:''}
 // ═════ gösterge ve panel
 function say(h){M.feed.push({h,t:4});if(M.feed.length>5)M.feed.shift();hud.feed()}
 const el=document.createElement('div');el.id='bkHud';el.innerHTML='<div class="mh"><b class="a"></b><i class="sa"></i><span></span><i class="sb"></i><b class="b"></b></div><div class="mtop"></div><p></p><div class="mf"></div>';document.body.append(el)
 const q$=s=>el.querySelector(s);q$('.a').textContent=TEAMS[0].n;q$('.b').textContent=TEAMS[1].n;el.style.setProperty('--ta',TEAMS[0].c);el.style.setProperty('--tb',TEAMS[1].c)
 const hud={on:false,show(v){if(v!==this.on){this.on=v;el.classList.toggle('on',v)}},feed(){q$('.mf').innerHTML=M.feed.filter(f=>f.t>0).slice(-3).map(f=>'<div>'+f.h+'</div>').join('')},
  tick(dt){const set=(s,v)=>{const e=q$(s);if(s==='p')v=dk(v);if(e.textContent!==v)e.textContent=v},m=me(),h=M.hold;set('.sa',String(M.score[0]));set('.sb',String(M.score[1]));set('.mh span',M.st==='count'?'–':M.st==='hazir'?String(max(1,ceil(M.t))):String(max(0,ceil(M.clock))));el.classList.toggle('gold',M.st==='play'&&M.clock<=5)
   const d=m&&h?hypot(h.x-m.x,h.z-m.z):99;set('p',M.st==='count'?eksik():!m?'Seyrediyorsun':M.st==='hazir'?'Hazır':M.st==='sayi'?'':m?.dunk?'Tık: turnikeye çevir':h&&h===m?M.need?'Önce üçlük çizgisinin dışına çık':ctx.dunkReady()?'Zıpla, tık: smaç':'Basılı tut: şut · sağ tık: pas':h&&m&&h.team!==m.team?d<2.6?calinir(m,h)?'Tık: topu çal':'Top öbür elinde, yanına geç · sağ tık: kollar · Boşluk: blok':'Rakibe yaklaş':h&&m?'':'Topu al')
   {const t=!live()?'':!h?'Top boşta':h.me?'Top sende':m?(h.team===m.team?'Top sizde · ':'Top rakipte · ')+h.name:'Top: '+h.name;set('.mtop',t);const c=h?TEAMS[h.team].c:'#ffffff';if(t&&this.tc!==c)q$('.mtop').style.setProperty('--c',this.tc=c)}
   let ch=false;for(const f of M.feed)if(f.t>0){f.t-=dt;if(f.t<=0)ch=true}if(ch)this.feed()}}
 const pn=document.createElement('div');pn.id='bkPanel';pn.hidden=true;document.body.append(pn)
 const seg=(k,L,v,off)=>'<div class="mseg" data-k="'+k+'">'+L.map(([a,b])=>'<button data-v="'+a+'"'+(off?' disabled':'')+' class="'+(a===v?'on':'')+'">'+b+'</button>').join('')+'</div>'
 function draw(){if(pn.hidden)return;let h
  if(M.view==='res'&&M.res){const r=M.res,m=r.pl.find(p=>p.me);h='<h2>'+(m?m.t===r.w?'Kazandın':'Kaybettin':TEAMS[r.w].n+' kazandı')+'</h2><div class="mres"><b style="color:'+TEAMS[0].c+'">'+r.score[0]+'</b><span>–</span><b style="color:'+TEAMS[1].c+'">'+r.score[1]+'</b></div><table><thead><tr><th>Oyuncu</th><th>Sayı</th><th>Ribaund</th><th>Asist</th><th>Blok</th><th>Çalma</th></tr></thead><tbody>'+r.pl.map(p=>'<tr class="'+(p.me?'me':'')+'"><td><i style="background:'+TEAMS[p.t].c+'"></i>'+esc(p.n)+'</td><td>'+p.pt+'</td><td>'+p.rb+'</td><td>'+p.as+'</td><td>'+p.bl+'</td><td>'+p.sl+'</td></tr>').join('')+'</tbody></table><footer><button data-a="again">Yeniden</button><button data-a="close" class="ghost">Kapat</button></footer>'}
  else{const run=on()||!!surer(),ben=on()&&M.ben,hz=hazir(),L=on()?M.pl:run?members().filter(m=>m.hid).map(m=>({name:m.name,team:m.tk})):joined()
   const col=t=>{const H_=L.filter(p=>p.team===t).sort((a,b)=>(a.bot?1:0)-(b.bot?1:0)),n=on()?H_.length:max(M.size,H_.length),dolu=H_.filter(p=>!p.bot).length>=3,sec=ben?me()?.team===t:M.mine===t;return '<div class="mcol" style="--c:'+TEAMS[t].c+'"><h3>'+TEAMS[t].n+(on()?' · '+M.score[t]:'')+'</h3><ul>'+Array.from({length:n},(_,i)=>H_[i]?'<li class="'+(H_[i].me?'me':H_[i].bot?'bot':'')+'">'+esc(H_[i].name)+(H_[i].bot?' (bot)':'')+'</li>':'<li class="bot">'+(M.bot||!inRoom()?'Bot':'Boş')+'</li>').join('')+'</ul><button data-t="'+t+'" class="'+(sec?'on':'')+'"'+(ben||dolu&&!sec?' disabled':'')+'>'+(sec?(ben?'Oynuyorsun':'Ayrıl'):'Katıl')+'</button></div>'}
   const not=run?(ben?'Maç sürüyor.':'Maç sürüyor, istediğin takıma şimdi girebilirsin.'):M.mine!=null?eksik():inRoom()?(M.bot?'Katılınca maç hemen başlar, boş yerlerde bot oynar. Arkadaşların süren maça girip botun yerini alır.':'Bir takıma katıl. İki takım dolunca maç hemen başlar, geç kalan süren maça girer.'):'Takımını seç, maç hemen başlar. Boş yerleri botlar doldurur.'
   h='<h2>Basket maçı</h2>'+(run?'':'<div class="mrow">'+seg('size',[[1,'1v1'],[2,'2v2'],[3,'3v3']],M.size)+(inRoom()?seg('bot',[[0,'Botsuz'],[1,'Botlu']],M.bot):'')+seg('to',[[11,'11 sayı'],[15,'15'],[21,'21']],M.to)+seg('diff',DIFF.map((d,i)=>[i,d.n]),M.diff)+'</div>')+'<div class="mcols">'+col(0)+col(1)+'</div><p class="mnote">'+not+'</p><footer>'+(ben?'<button data-a="quit">Maçı bırak</button>':M.mine!=null&&hz.elle&&!hz.oto?'<button data-a="basla">Başlat</button>':'')+'<button data-a="close" class="ghost">Kapat</button></footer>'}
  if(pn.dataset.h!==h){pn.dataset.h=h;pn.innerHTML='<div class="mp">'+h+'</div>'}}
 pn.addEventListener('click',e=>{const b=e.target.closest('button');if(!b){if(e.target===pn)close();return}const s=b.closest('.mseg');if(s){if(!on()){M[s.dataset.k]=+b.dataset.v;M.av++;if(!inRoom()){GS.basket={size:M.size,to:M.to,diff:M.diff};ctx.saveGS()}bank.play('ui_click_002',{vol:.3});if(M.st==='count')M.t=5;cast();draw()}return}
  if(b.dataset.t){join(+b.dataset.t);return}const a=b.dataset.a;if(a==='close')close();else if(a==='basla'){if(!on()&&hazir().elle)begin()}else if(a==='again'){M.view='team';M.res=null;draw()}else if(a==='quit'){close();quit()}})
 function open(){M.open=true;pn.hidden=false;document.body.classList.add('matching');ctx.unlock();if(!on()&&joined().length&&M.st==='off'){M.st='count';M.t=5}cast();draw()}
 function close(){if(!M.open)return;M.open=false;pn.hidden=true;document.body.classList.remove('matching');if(M.view==='res'){M.view='team';M.res=null}ctx.lock()}
 return {M,update,isaret,open(){M.view=M.res?'res':'team';open()},close,get isOpen(){return M.open},get on(){return on()&&M.ben},get live(){return live()&&M.ben},press,aux,shoot,verdict,mine,join,quit,cover:()=>{const m=me();return m?cover(m):0},give,act,ev,by,me,think,dunkBot,shootBot,jumpP,steal,
  candidates(x,z){if(on()&&M.ben)return [];const d=hypot(x-28,z+10.4);return d<2.6?[{key:'bmac',label:on()||surer()?'Maça katıl':'Basket maçı kur',d:d-.6,act:()=>open(),ic:'trophy'}]:[]}}
}

