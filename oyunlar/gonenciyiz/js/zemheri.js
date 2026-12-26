import * as T from './three.js'
import {loadModel} from './assets.js'
import {net} from './net.js'
import {S as GS} from './settings.js'
import {yaratik} from './zyaratik.js'
import {SORULAR,dogruMu} from './zsoru.js'
import {tuhafliklar} from './ztuhaf.js'
// ═══════════════ v25 Zemheri gecesi: 21.00–05.12 arası orman korku oyununa döner ═══════════════
// Gecenin hali Z (net.koy 'zemheri'): {id,t0,ev:0–3,at:[üç ateş],son,c:çember}. Gönen'in sahibi yürütür, ötekiler okur.
// Karakoncolos Y: sahibi yürütür ('zy' ile 8/sn), ötekilerde kukla. Oyuncunun kendi hali (korku, soru, yakalanma) kendi tarayıcısındadır.
const {sin,cos,abs,min,max,hypot,PI:pi,random:rnd,atan2,exp,floor}=Math
const wrap=a=>atan2(sin(a),cos(a)),m2=v=>Math.round(v*100)/100,clamp=(v,a,b)=>v<a?a:v>b?b:v
const BAS=21,BIT=29.2,EVRE=420e3,HIZ={iz:3.1,ag:1.25,kov:5.5}
export async function zemheri(ctx,{W,F,H,B,O}){
 const {bank,chaos,notify,fight,store,scores,cam,shake}=ctx,ORTAK=window.GONENCIYIZ_ORTAK,g0=F.ground,Pl=()=>ctx.P(),C=F.POI.cember,poi=W.poi
 const coins=n=>{try{ctx.account().coins(n)?.catch?.(()=>{})}catch{}},yurut=()=>ORTAK.yurut(),simdi=()=>performance.now()
 const isle={},yolla=(t,d,id)=>id?net.send(t,d,id):isle[t](d,''),sahibe=(t,d)=>yurut()?isle[t](d,''):net.send(t,d,net.sahip.g)
 for(const t of ['zsoru','zfener','zkurtar','zcevap','zates','zgur','zvur','zoy','zbitti','zsavur','zsoyle','zdam','zdamsor'])net.on(t,(d,p)=>W.ready&&isle[t](d,p))
 // ── ateş yerleri: kamp hazır; kulübenin önü ve çemberin dış kenarı yeni
 const AT=[{f:poi.fires.find(f=>f.id==='kamp'),x:F.POI.kamp.x,z:F.POI.kamp.z}]
 for(const [id,x,z] of [['zkulube',F.POI.kulube.x+.2,F.POI.kulube.z-6.4],['zcember',C.x+9.2,C.z+6.6]]){const y=g0(x,z);AT.push({f:poi.fire(id,x,y+.12,z,.95,{warm:4.2,light:26}),x,z});loadModel('FirePit').then(m=>{if(!m)return;const b=new T.Box3().setFromObject(m.scene),s=.36/(b.max.y-b.min.y),c=b.getCenter(new T.Vector3()),g=new T.Group();m.scene.position.set(-c.x,-b.min.y,-c.z);g.add(m.scene);g.scale.setScalar(s);g.position.set(x,y,z);m.scene.traverse(q=>{if(q.isMesh)q.castShadow=q.receiveShadow=true});B.add(g)});F.addSolid(x,z,.62,.4)
  const k=H.builder(B);for(let i=0;i<7;i++){const a=i*.9;k.geo(new T.CylinderGeometry(.045,.055,.8,7),H.MAT.beam,x+cos(a)*.16,y+.24,z+sin(a)*.16,.95,a,0)}k.flush()}
 // ── çember: alev halkası ve ışık sütunu
 const cy=g0(C.x,C.z),halka=new T.Group(),alev=[];for(let i=0;i<30;i++){const a=i/30*2*pi,x=C.x+cos(a)*8.7,z=C.z+sin(a)*8.7,m=new T.Mesh(new T.PlaneGeometry(1.5,1.7),poi.fm());m.position.set(x,g0(x,z)+.7,z);m.rotation.y=pi/2-a;m.renderOrder=6;halka.add(m);alev.push(m)}halka.visible=false;B.add(halka)
 const sutunM=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{k:{value:0},t:F.uniforms.time},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float k,t;void main(){float a=pow(1.-u.y,1.7)*(.75+.25*sin(u.y*40.-t*3.+u.x*12.));gl_FragColor=vec4(vec3(.35,1.5,1.3)*a*k*.32,1.);}'}),sutun=new T.Mesh(new T.CylinderGeometry(2.4,1.5,60,28,1,true).translate(0,30,0),sutunM);sutun.position.set(C.x,cy,C.z);sutun.visible=false;B.add(sutun)
 // ── fener konisi: sis içinde görünen ışık, gerçek hacim hesabı değil
 const koniM=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{k:{value:0},t:F.uniforms.time},vertexShader:'varying float h;varying vec3 n,v,w;void main(){h=uv.y;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*p;}',fragmentShader:`varying float h;varying vec3 n,v,w;uniform float k,t;float q(vec3 p){return sin(p.x*1.7+t*.5)*sin(p.y*2.3-t*.3)*sin(p.z*1.9+t*.4);}
 void main(){float d=length(v),e=abs(dot(normalize(n),normalize(v)));float a=pow(h,2.2)*smoothstep(0.,.75,e)*smoothstep(.3,2.6,d)*(.8+.35*q(w)+.2*q(w*2.7));gl_FragColor=vec4(vec3(1.,.92,.74)*max(0.,a)*k,1.);}`}),koni=new T.Mesh(new T.ConeGeometry(5.6,17,40,1,true).translate(0,-8.5,0).rotateX(-pi/2),koniM);koni.frustumCulled=false;koni.visible=false;koni.renderOrder=7;B.add(koni)
 // ── ekran: üç alev, tutma çubuğu, altyazı, soru, karartma
 const el=(id,h='')=>{const e=document.createElement('div');e.id=id;e.innerHTML=h;document.body.append(e);return e},AL='<svg viewBox="0 0 24 24"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2.500-7C10.500 8.500 11 10 11 11c1.500-2 1.500-6 1-9z"/></svg>'
 const hud=el('zHud',AL+AL+AL),tut=el('zTut','<i></i>'),alt=el('zAlt'),kara=el('zKara'),sq=el('zSoru','<b></b><div class="s"></div><div class="sure"><i></i></div>'),sqB=sq.querySelector('b'),sqS=sq.querySelector('.s'),sqT=sq.querySelector('.sure i')
 let altT=0;const altyazi=(t,ms=3200)=>{alt.textContent=t;alt.className='on';altT=simdi()+ms}
 // ── gecenin hali
 let Z=null,oda='',kapT=0;const Yr=await yaratik(B)
 const Y=W.zem={st:'yok',x:0,z:0,y:0,a:0,v:0,t:8,kim:'',bak:0,uz:99,hx:0,hz:0,ha:0},ben={K:0,sus:1,id:0,yak:0,kacti:0,sn:7,soru:null,tut:-1,tT:0,yk:null,kalp:0,ad:0,titre:0,adT:20}
 const koy=()=>{if(net.odada)net.koy('zemheri',Z)},saat=()=>net.saat()
 const vakit=()=>{const g=W.saat?.();if(!g)return {on:false,h:12};let h=g.h<12?g.h+24:g.h;if(g.sabit){const on=h>=20.4&&h<BIT;if(on&&Z)h=BAS+(BIT-BAS)*clamp((saat()-Z.t0)/EVRE,0,1);return {on:on&&!(Z&&h>=BIT-.01),h,sabit:true}}return {on:h>=BAS&&h<BIT,h}}
 const uyuyor=()=>!Z||!!Z.son
 // ── nerede: orman mı, güvenli mi
 const ormanda=(x,z)=>x<F.forestEdge(z)+16&&F.rd(x,z,F.OUT)>3.5&&F.rd(x,z,F.RANGE)>1.5
 const atesli=(x,z,r=9)=>AT.some((a,i)=>Z?.at[i]&&hypot(a.x-x,a.z-z)<r)
 const oyunda=()=>ctx.busy()||W.riding||W.etk?.cur||W.fun?.run?.on||ctx.state().swim||ctx.state().seat
 // 0 oyun dışı · 1 av · 2 yaratığa fener tutuyor · 3 korku bölgesinde ama güvende
 W.zDurum=()=>{if(uyuyor()||!W.ready||W.zone||!ctx.state().garden||!/^(play|pause)$/.test(ctx.state().page)||!fight.hp||oyunda())return 0;const P=Pl(),x=P.x-O.x,z=P.z-O.z;if(!ormanda(x,z))return 0;if(W.dolmusta?.()&&!ben.soru||atesli(x,z)||H.hutAt(x,z)||ben.kacti===Z.id||ben.yk||ben.soru||ctx.state().page!=='play'||P.y-g0(x,z)>5)return 3;return ben.goren?2:1}
 W.zEk=()=>ben.yk?1:0
 const oyuncular=()=>{const L=[],P=Pl(),d=W.zDurum();if(d)L.push({id:'',x:P.x-O.x,z:P.z-O.z,pace:ctx.pace(),fe:fenerVar(),d});if(net.odada)for(const [id,q] of ctx.team()?.peers||[])if(!q.bot&&q.pose[8]&&q.x?.zd)L.push({id,x:q.pose[0]-O.x,z:q.pose[2]-O.z,pace:q.pose[4]||0,fe:!!q.x.fe,d:q.x.zd});return L}
 const fenerVar=()=>!!W.torchOn&&simdi()>(W.fenerYok||0)
 const engel=(x,z,r=.5)=>x<F.LIM.x0+8||abs(z)>F.LIM.z1-8||!ormanda(x,z)||F.lakeQ(x,z)<1.08||!!F.nearSolid(x,z,r)||!!H.hutAt(x,z)||atesli(x,z,10.5)
 // merkezden d uzakta, a yönünde (a0±yay) boş yer
 function yerBul(x,z,d0,d1,a0,yay=pi){for(let i=0;i<60;i++){const a=a0+(rnd()-.5)*2*min(pi,yay+i*.05),d=d0+rnd()*(d1-d0),X=x+sin(a)*d,Z_=z+cos(a)*d;if(!engel(X,Z_,.7))return [X,Z_]}return null}
 const duman=(x,y,z,n=46)=>{for(let i=0;i<n;i++){const a=rnd()*6.28,r=rnd()*.5;chaos.bits.emit(x+O.x+cos(a)*r,y+rnd()*2.3,z+O.z+sin(a)*r,cos(a)*(.4+rnd()),.2+rnd()*.7,sin(a)*(.4+rnd()),{color:i%3?'#060505':'#1b1614',s:.16+rnd()*.2,life:1.4+rnd(),g:-.25,d:1.3,fade:1.4,flutter:.5})}}
 const ses=(n,v,R=45,o={})=>{const d=Y.uz;if(d<R){const dx=Y.x+O.x-cam.position.x,dz=Y.z+O.z-cam.position.z,y=ctx.yaw();bank.play(n,{vol:v*(1-d/R),pan:clamp((dx*cos(y)-dz*sin(y))/(hypot(dx,dz)+2),-1,1),...o})}}
 // ═════ sahibin yürüttüğü yaratık
 const kay=(st,t,o)=>{Y.st=st;Y.t=t;Y.bak=0;Object.assign(Y,o)}
 const cekil=(t,sessiz)=>{if(!/yok/.test(Y.st)&&!sessiz)net.yakin('zduman',[m2(Y.x),m2(Y.z)]),duman(Y.x,Y.y,Y.z);kay('yok',t,{kim:'',v:0})}
 net.on('zduman',([x,z])=>{if(W.ready){duman(x,g0(x,z),z)}})
 function basla(){Z={id:floor(rnd()*1e9)+1,t0:saat(),ev:0,at:[0,0,0],son:0,c:null};cekil(20,true);koy()}
 function yonet(dt,vk){
  if(!vk.on){if(Z&&!(vk.sabit&&Z.son&&saat()-Z.son<9e4)){Z=null;koy();cekil(5)}return}
  if(!Z)return basla()
  if(vk.sabit&&Z.son&&saat()-Z.son>9e4){Z=null;koy();return}
  if(Z.son)return
  const n=Z.at.reduce((a,b)=>a+b,0),ev=max(n,vk.h>=25.5?2:vk.h>=23.5?1:0);if(ev>Z.ev){Z.ev=ev;koy();if(ev===3)kay('yok',5)}
  const L=oyuncular();if(Z.c||Z.ev===3)cember(dt,L);if(Z.c?.st==='soru'){donen(dt);return}
  avla(dt,L)}
 function avla(dt,L){
  Y.t-=dt;const av=L.filter(p=>p.d===1||p.d===2),en=av.reduce((a,p)=>{const d=hypot(p.x-Y.x,p.z-Y.z)-(p.id===Y.kim?6:0);return !a||d<a.u?{...p,u:d}:a},null)
  if(Y.st==='yok'){if(Y.t<0&&Z.ev&&av.length){const p=av[floor(rnd()*av.length)],q=yerBul(p.x,p.z,Z.ev===3?26:28,Z.ev===3?34:38,rnd()*6.28);if(!q)return void(Y.t=2);const t=Z.ev===2&&!Y.takSon&&rnd()<.55;Y.takSon=t;[Y.x,Y.z]=q;Y.y=g0(...q);Y.a=atan2(p.x-Y.x,p.z-Y.z);const D=ctx.team()?.peers,ark=t&&net.odada?[...D].filter(([id,k])=>id!==p.id&&!k.bot&&k.pose[8]&&hypot(k.pose[0]-O.x-p.x,k.pose[2]-O.z-p.z)>60).map(k=>k[0]):[];if(t&&net.odada&&p.id&&hypot(Pl().x-O.x-p.x,Pl().z-O.z-p.z)>60)ark.push(net.pid);kay(Z.ev===3?'kov':t?'taklit':Z.ev===1?'goz':'iz',Z.ev===3?9:t?32:26+rnd()*16,{kim:p.id,k:t?ark[floor(rnd()*ark.length)]||p.id||net.pid||'ben':'',v:0})}return}
  if(Y.st==='soru'||Y.st==='surukle'){const p=L.find(q=>q.id===Y.kim);if(!p&&Y.st==='soru'&&Y.t>10.2)return;if(!p||Y.t<0)return cekil(20);if(Y.st==='surukle'){Y.x=p.x+sin(Y.a)*1.3;Y.z=p.z+cos(Y.a)*1.3;Y.v=2.6}else{Y.v=0;Y.a+=wrap(atan2(p.x-Y.x,p.z-Y.z)-Y.a)*min(1,dt*6)}return}
  if(!en)return cekil(6+rnd()*8)
  Y.kim=en.id;const dx=en.x-Y.x,dz=en.z-Y.z,d=hypot(dx,dz),bakan=L.find(p=>p.d===2&&hypot(p.x-Y.x,p.z-Y.z)<34);let hiz=0,x=en.x,z=en.z
  const G=W.etk?.ak;if(G&&G.st!=='yok'&&hypot(G.x-Y.x,G.z-Y.z)<25)return cekil(10)
  if(d>75)return cekil(3,true)
  if(Y.st==='taklit'){const uz=hypot(Y.x-en.x,Y.z-en.z);if(uz<5){Y.k='';Y.st='iz';Y.t=20;net.yakin('zduman',[m2(Y.x),m2(Y.z)]);duman(Y.x,Y.y,Y.z,30);return sor(en)}if(Y.t<0||uz>48)return cekil(12+rnd()*8);if(uz<17){hiz=2.1;x=Y.x-dx;z=Y.z-dz}Y.el=uz>=17?1:0;return yuru(dt,x,z,hiz,uz>=17)}
  if(bakan&&Y.st!=='kov'){Y.bak+=dt;hiz=0;if(Y.bak>4){Y.bak=0;yolla('zfener',2.4,bakan.id);if(Y.st==='goz')return cekil(7+rnd()*8);const q=yerBul(en.x,en.z,14,19,atan2(Y.x-en.x,Y.z-en.z)+pi,1.1);if(q){[Y.x,Y.z]=q;Y.y=g0(...q);Y.a=atan2(en.x-Y.x,en.z-Y.z)}}return yuru(dt,x,z,0,true)}
  Y.bak=max(0,Y.bak-dt*.5)
  if(Y.st==='goz'){if(d<14||Y.t<0)return cekil(6+rnd()*9);hiz=d>31?2.4:0;return yuru(dt,x,z,hiz,true)}
  if(Y.st==='kov'){if(Y.t<0){Y.t=9.6}hiz=Y.t<1.6?0:HIZ.kov;if(d<2.4)return sor(en);return yuru(dt,x,z,hiz,Y.t<1.6)}
  const gur=Y.gur&&simdi()-Y.gur.t<9000&&hypot(Y.gur.x-Y.x,Y.gur.z-Y.z)<Y.gur.r,ilgi=gur||en.pace>4.2&&d<(en.pace>6.5?40:30)||en.fe&&d<22||d<8;Y.il=max(0,(Y.il||0)-dt);if(ilgi)Y.il=5
  if(d<3)return sor(en);if(Y.t<0&&d>18)return cekil(5+rnd()*6)
  yuru(dt,x,z,Y.il>0?d<9?HIZ.iz*.62:HIZ.iz:HIZ.ag,false)}
 function yuru(dt,x,z,v,dur){
  let want=atan2(x-Y.x,z-Y.z);const bos=a=>!engel(Y.x+sin(a)*1.5,Y.z+cos(a)*1.5,.42)
  if(!dur&&!bos(want)){Y.yan=Y.yan||1;for(const d of [.45,.9,1.4,2,2.6]){if(bos(want+d*Y.yan)){want+=d*Y.yan;break}if(bos(want-d*Y.yan)){Y.yan*=-1;want+=d*Y.yan;break}}}
  Y.a+=clamp(wrap(want-Y.a)*4,-1,1)*dt*(v>4?4.5:3);Y.v+=((dur?0:v)-Y.v)*min(1,dt*4);if(dur&&!v)return
  const nx=Y.x+sin(Y.a)*Y.v*dt,nz=Y.z+cos(Y.a)*Y.v*dt,g=Y.gh>0;Y.gh=max(0,(Y.gh||0)-dt);if(g&&!atesli(nx,nz,10.5)||!engel(nx,nz,.38)){Y.x=nx;Y.z=nz;Y.sk=0}else if((Y.sk=(Y.sk||0)+dt)>.8){Y.gh=1;Y.sk=0;if(atesli(nx,nz,10.6)&&(Y.bek=(Y.bek||0)+1)>5){Y.bek=0;cekil(9)}}}
 function sor(p){const i=floor(rnd()*SORULAR.length),s=[0,1,2].sort(()=>rnd()-.5);kay('soru',12,{kim:p.id,v:0,k:''});yolla('zsoru',{i,s},p.id)}
 // dolmuş: tavandayken ormandaki gövdesi çekilir; kapıyı açınca bilinen soruyu sorar
 isle.zdam=t=>{if(!/^(soru|surukle|don|bagli)$/.test(Y.st))cekil(t,true)}
 isle.zdamsor=([x,z],p)=>{if(/^(soru|surukle|don|bagli)$/.test(Y.st))return;Object.assign(Y,{x,z,y:g0(x,z)});sor({id:p||''})}
 W.zemDam={Yr,id:()=>Z&&!Z.son?Z.id:0,orman:ormanda,uygun:()=>W.korkuGece&&/^(yok|iz|goz)$/.test(Y.st)&&!Z?.c,mesgul:()=>/^(goz|iz|kov|soru|surukle|don|bagli)$/.test(Y.st),gizle:()=>Yr.gizle(),cekil:t=>sahibe('zdam',t),sor:(x,z)=>sahibe('zdamsor',[m2(x),m2(z)])}
 isle.zcevap=(d,p)=>{if(Y.st!=='soru'||Y.kim!==p)return;if(d)cekil(75);else kay('surukle',16)}
 isle.zbitti=(d,p)=>{if(Y.kim===p&&/surukle|soru/.test(Y.st))cekil(d?25:18)}
 isle.zgur=([x,z,r])=>{Y.gur={x,z,r,t:simdi()};if(Y.st==='yok'&&Z?.ev)Y.t=min(Y.t,4)}
 isle.zvur=()=>{if(/^(iz|kov|goz|taklit)$/.test(Y.st)){Y.vn=(Y.vn||0)+1;ses('growl',1,80,{rate:.45});cekil(max(5,23-3*Y.vn))}}
 isle.zates=i=>{if(!Z||Z.son||Z.at[i])return;Z.at[i]=1;Y.vn=0;koy();net.send('zmesaj',i)}
 net.on('zmesaj',()=>W.ready&&bank.play('howl',{vol:.35,rate:.55,lowpass:1500}))
 // ═════ çember
 const icte=p=>hypot(p.x-C.x,p.z-C.z)<8.2
 function cember(dt,L){
  const c=Z.c,n=L.filter(icte).length;if(!c){if(n){Z.c={st:'bekle',t:saat(),no:0,d:0,y:0};koy()}return}
  if(c.st==='bekle'){if(!n){Z.c=null;return koy()}if(L.every(icte)||saat()-c.t>4e4)yeniSoru();return}
  if(c.st==='ara'){if(saat()-c.t>2600)c.y>=3?boz():c.d>=3?bagla():yeniSoru();return}
  if(!n)return boz()
  const oy=Object.values(c_oy);if(saat()-c.t>c.s*1000+350||oy.length>=n&&n){const say=[0,1,2].map(i=>oy.filter(v=>v===i).length),m=max(...say),k=say.filter(v=>v===m).length===1&&m?say.indexOf(m):-1,ok=k>=0&&dogruMu(SORULAR[c.i][1][c.p[k]]);if(ok)c.d++;else{c.y++;const s=Z.at.findIndex(v=>v);if(s>=0)Z.at[s]=0}Object.assign(c,{st:'ara',t:saat(),ok:ok?1:0,se:k});koy()}}
 let c_oy={};function yeniSoru(){const c=Z.c,k=c.sorulan||(c.sorulan=[]);let i;do i=floor(rnd()*SORULAR.length);while(k.includes(i));k.push(i);c_oy={};Object.assign(c,{st:'soru',no:c.no+1,i,p:[0,1,2].sort(()=>rnd()-.5),t:saat(),s:[6,5,4][min(2,c.d)]});if(Y.st!=='don'){const a=rnd()*6.28;kay('don',99,{x:C.x+sin(a)*11.4,z:C.z+cos(a)*11.4,a:a+pi/2,k:'',kim:''})}koy()}
 isle.zoy=({n,c},p)=>{if(Z?.c?.st==='soru'&&Z.c.no===n)c_oy[p||'ben']=c}
 function donen(dt){if(Y.st!=='don')return;const a=atan2(Y.x-C.x,Y.z-C.z)+dt*.24;Y.x=C.x+sin(a)*11.4;Y.z=C.z+cos(a)*11.4;Y.a=a+pi/2;Y.v=2.7}
 function boz(){Z.c=null;Z.at=[0,0,0];Z.ev=2;koy();cekil(14);net.yakin('zsavur',1);isle.zsavur(1)}
 function bagla(){const a=atan2(Y.x-C.x,Y.z-C.z);Z.c=null;Z.at=[1,1,1];Z.son=saat();Z.tas=[m2(C.x+sin(a)*7.6),m2(C.z+cos(a)*7.6),m2(a+pi)];koy()}
 isle.zsavur=()=>{const P=Pl(),x=P.x-O.x,z=P.z-O.z;if(hypot(x-C.x,z-C.z)>9.5||!W.zDurum())return;ani(1);kapkara(1);setTimeout(()=>{ormanaAt(40,75);kapkara(0);altyazi('Çember bozuldu. Ateşler söndü.',4200)},900)}
 // ═════ oyuncunun kendi yaşadıkları
 const kapkara=v=>{kara.style.opacity=v};function ani(g){if(GS.aniKorku!==false){bank.play('roar',{vol:.9*g,rate:.5,jitter:0});bank.play('impact_soft_heavy',{vol:.9*g,rate:.4});shake(1.1*g);if(GS.flash!==false&&!GS.reduceMotion){kara.classList.add('cak');setTimeout(()=>kara.classList.remove('cak'),160)}}else bank.play('exhale',{vol:.4,rate:.5})}
 function ormanaAt(a,b){const P=Pl(),q=yerBul(P.x-O.x,P.z-O.z,a,b,rnd()*6.28);if(q)ctx.warp(q[0]+O.x,q[1]+O.z,rnd()*6.28)}
 isle.zfener=s=>{W.fenerYok=simdi()+s*1000;ben.titre=0;bank.play('ui_switch_002',{vol:.4,rate:.7})}
 isle.zsoyle=t=>altyazi(t)
 isle.zsoru=({i,s})=>{if(ben.soru||ben.yk||W.zDurum()===0)return sahibe('zbitti',0);const q=SORULAR[i],S=GS.assist?3:0;ben.soru={c:s.map(k=>q[1][k]),t:ben.sn+S,T:ben.sn+S};ben.sn=max(4,ben.sn-1);soruCiz(q[0],ben.soru.c,'');W.dondur=true;ctx.clear();bank.play('growl',{vol:.5,rate:.4,jitter:0})}
 function soruCiz(b,c,k){sqB.textContent=b;sqS.replaceChildren(...c.map((t,i)=>{const e=document.createElement('button');e.type='button';e.innerHTML='<u>'+(i+1)+'</u>';e.append(t);e.onclick=()=>sec(i);return e}));sq.className='on '+k}
 function sec(i){const c=Z?.c;if(ben.soru){const ok=i>=0&&dogruMu(ben.soru.c[i]);ben.soru=null;sq.className='';sahibe('zcevap',ok?1:0);if(ok){W.dondur=false;coins(20);altyazi('Başını eğdi. Sise karıştı.',2600);bank.play('exhale',{vol:.6,rate:.45})}else yakala()}
  else if(c?.st==='soru'&&ben.cem===c.no&&ben.oy==null){ben.oy=i;[...sqS.children].forEach((e,k)=>e.classList.toggle('sec',k===i));sahibe('zoy',{n:c.no,c:i});bank.play('ui_select_001',{vol:.4})}}
 addEventListener('keydown',e=>{if(!sq.className||ctx.state().page!=='play')return;const k=['Digit1','Digit2','Digit3','Numpad1','Numpad2','Numpad3'].indexOf(e.code);if(k<0)return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)sec(k%3)},true)
 function yakala(){const P=Pl(),kalabalik=oyuncular().some(p=>p.id);ben.yk={t:0,T:kalabalik?12:3.4,a:Y.a+pi,s:0,k:kalabalik};ben.yak++;ani(1);W.dondur=true;fight.lie=true;W.fenerYok=simdi()+60e3;if(kalabalik)net.yakin('zciglik',[m2(P.x-O.x),m2(P.z-O.z)])}
 net.on('zciglik',([x,z],p)=>{if(!W.ready||!W.zDurum())return;const P=Pl(),d=hypot(P.x-O.x-x,P.z-O.z-z);bank.play('hurt',{vol:max(.12,.8*(1-d/140)),rate:.8,lowpass:d>30?1500:0});altyazi((ctx.team().peers.get(p)?.name||'Biri')+' sürükleniyor. Yanına koş, fener tut.',4200)})
 isle.zkurtar=()=>{if(ben.yk&&ben.yk.t>1.6&&ben.yk.t<ben.yk.T-.2)birak(true)}
 function birak(kurtuldu){ben.yk=null;fight.lie=false;W.dondur=false;sahibe('zbitti',kurtuldu?1:0);kapkara(0);if(kurtuldu){W.fenerYok=simdi()+1500;return altyazi('Işık onu kaçırdı.',2600)}
  fight.hp=min(fight.hp,40);W.fenerYok=simdi()+20e3;store.d.zyak=(store.d.zyak||0)+1;store.save()
  if(ben.yak>=3){ben.kacti=Z?.id||0;ctx.fade('Ev',()=>{ctx.warp(O.x+H.SPAWN_L[0],O.z+H.SPAWN_L[1],0)});setTimeout(()=>altyazi('Evde uyandın. Bu gece sana bir daha dokunmaz.',4600),1600)}else{ormanaAt(45,90);altyazi('Ormanın başka bir yerinde uyandın.',3200)}}
 function kutla(ictey){bank.play('jingles_PIZZA00',{vol:.5,jitter:0});if(!ictey)return altyazi('Karakoncolos taşa bağlandı.',4200);const ilk=!store.d.zemheri;store.d.zemheri=(store.d.zemheri||0)+1;store.save();coins(ilk?500:150);scores.submit('zemheri',store.d.zemheri,1);notify((ilk?'Karakoncolos taşa bağlandı · 500 jeton · Karakoncolos postu dolabında':'Karakoncolos yine taşa bağlandı · 150 jeton'),5200)}
 // ── silah isabeti: öldürmez, dağıtır
 {const w=W.wild,ec=w.cast,em=w.melee,v=new T.Vector3(),vur=()=>{sahibe('zvur',1)},gor=()=>/^(iz|kov|goz|taklit|don)$/.test(Y.st);w.cast=(o,d,m)=>{const a=ec(o,d,m);if(!gor())return a;v.set(Y.x+O.x-o.x,Y.y+1.35-o.y,Y.z+O.z-o.z);const t=v.dot(d);if(t<0||t>m||a&&a.D<t)return a;const yn=v.clone().addScaledVector(d,-t);if(hypot(yn.x,yn.z)>.5||abs(yn.y)>1.2)return a;return {D:t,hit:vur}};w.melee=(P,yaw,r,g)=>{const a=em(P,yaw,r,g);if(!gor())return a;const dx=Y.x+O.x-P.x,dz=Y.z+O.z-P.z,d=hypot(dx,dz);if(d<r+.6&&-dx*sin(yaw)-dz*cos(yaw)>d*.4){vur();return true}return a}}
 // ── ağ: yaratığın yeri
 let yT=0,ySon='';net.on('zy',m=>{if(!W.ready||yurut())return;const [st,x,z,a,v,kim,k,e]=m,yeni=Y.st==='yok'||hypot(x-Y.x,z-Y.z)>9;Object.assign(Y,{st,hx:x,hz:z,ha:a,v,kim:kim===net.pid?'':kim,k,el:e});if(yeni){Y.x=x;Y.z=z;Y.a=a;Y.y=g0(x,z)}})
 function yayY(dt){if((yT-=dt)>0||!net.kalabalik)return;yT=.12;const m=[Y.st,m2(Y.x),m2(Y.z),m2(wrap(Y.a)),m2(Y.v),Y.kim||net.pid,Y.k||'',Y.el?1:0],s=JSON.stringify(m);if(s!==ySon||rnd()<.08){ySon=s;net.yakin('zy',m)}}
 // ── ateş yakma: E basılı, 4 saniye
 const sonuk=()=>AT.map((a,i)=>i).filter(i=>Z&&!Z.son&&!Z.at[i]&&!Z.c)
 function tutma(dt,c){const i=ben.tut;if(i<0)return;const k=ctx.keys().KeyE,a=AT[i];if(ben.basili&&!k||c.pace>.4&&ben.tT>.3||!Z||Z.at[i]||hypot(a.x-c.x,a.z-c.z)>2.8||W.dondur){ben.tut=-1;W.poz='';tut.className='';return}
  const e=floor(ben.tT*1.6);ben.tT+=dt;ctx.face(atan2(c.x-a.x,c.z-a.z));W.poz='Fixing_Kneeling';if(floor(ben.tT*1.6)!==e){bank.play('lighter',{vol:.5,rate:.8+rnd()*.3});sahibe('zgur',[m2(c.x),m2(c.z),45]);for(let n=0;n<5;n++)chaos.sparks.emit(a.x+O.x,g0(a.x,a.z)+.3,a.z+O.z,(rnd()-.5)*1.4,1+rnd(),(rnd()-.5)*1.4,{color:'#ffb45a',s:.02,life:.4,g:4})}
  tut.className='on';tut.firstChild.style.width=min(100,ben.tT/4*100)+'%';if(ben.tT>=4){ben.tut=-1;W.poz='';tut.className='';sahibe('zates',i);store.d.zates=(store.d.zates||0)+1;coins(15)}}
 const tuhaf=tuhafliklar(ctx,{W,F,B,O},{Y,Yr,altyazi,duman,ani})
 const kilik={ad:'',a:null,p:null};window.__zem={tuhaf,get Z(){return Z},Y,ben,Yr,AT,isle,sec,vakit,basla,cekil,kay,koy,oyuncular,sutun,halka,koni,kilik,altyazi}
 const ce_=()=>Z?.c&&Z.c.st!=='bekle'
 const son={id:0,at:'',u:0};let ek=0,sonraE=0
 return {name:'zemheri',Y,
  world(on){if(!on){ben.soru=null;sq.className='';hud.className='';W.dondur=false;ben.K=0;W.korku=0;W.sus=1;W.korkuGece=false;kapkara(0);tuhaf.bitir();Yr.gizle();if(ben.yk){ben.yk=null;fight.lie=false}}},
  blocks:()=>false,
  aim:(x,y,z)=>/^(iz|kov|goz)$/.test(Y.st)&&hypot(x-Y.x,z-Y.z)<.7&&y<Y.y+2.6,
  candidates(x,z){const o=[];for(const i of sonuk()){const a=AT[i],d=hypot(a.x-x,a.z-z);if(d<2.2)o.push({key:'zates'+i,label:'Ateşi yak: basılı tut',d:d-1.8,ic:'flame',at:[a.x,g0(a.x,a.z)+.4,a.z],ar:.5,act:()=>{ben.tut=i;ben.tT=0;ben.basili=!!ctx.keys().KeyE}})}return o.concat(tuhaf.adaylar(x,z))},
  update(dt,c){
   const vk=vakit(),P=c.P,x=c.x,z=c.z,t=simdi();if(net.odada){const k=net.kv.get('zemheri');if(!yurut()||oda!==net.code)Z=k||null;oda=net.code}else if(oda){oda='';Z=null}
   if(yurut()){yonet(dt,vk);yayY(dt)}else if(Y.st!=='yok'){const e=1-exp(-dt*9);Y.hx+=sin(Y.ha)*Y.v*dt*.8;Y.hz+=cos(Y.ha)*Y.v*dt*.8;Y.x+=(Y.hx-Y.x)*e;Y.z+=(Y.hz-Y.z)*e;Y.a+=wrap(Y.ha-Y.a)*e}
   const gece=!!Z&&!Z.son&&(vk.on||!yurut()),D=W.zDurum();W.korkuGece=gece||!!(Z&&vk.on)
   if(Z&&Z.id!==ben.id){ben.id=Z.id;ben.yak=0;ben.sn=7;ben.bagli=!!Z.son;son.at=Z.at.join()}
   // korku: bahçeden çıkınca altı saniyede çöker
   const kT=gece&&ormanda(x,z)&&!H.hutAt(x,z)?1:0;ben.K=clamp(ben.K+Math.sign(kT-ben.K)*min(abs(kT-ben.K),dt/(Z?.son?9:6)),0,1);W.korku=ben.K*ben.K*(3-2*ben.K)
   Y.uz=Y.st==='yok'?99:hypot(Y.x-x,Y.z-z);Y.y+=(g0(Y.x,Y.z)-Y.y)*min(1,dt*12)
   const yakin=Y.st!=='yok'&&Y.st!=='bagli'&&Y.uz<25;ben.sus+=((yakin?0:1-.35*W.korku)-ben.sus)*min(1,dt*(yakin?2.2:.5));W.sus=ben.sus
   // fener: yaratık yakınken titrer; bakıyor muyum
   {const f=fenerVar();let k=1;if(gece&&Y.uz<20&&Y.st!=='yok'){ben.titre-=dt;if(ben.titre<0)ben.titre=.05+rnd()*(.1+Y.uz*.02);k=ben.titre<.045?.25:.82+.18*sin(t*.05)}W.fenerK=f?k:0;const d=W.torch;koni.visible=f&&W.korku>.02&&c.page!=='intro'&&!ctx.photo?.();if(koni.visible){koni.position.copy(d.position);koni.lookAt(d.target.getWorldPosition(v0));koniM.uniforms.k.value=.34*W.korku*k*(ctx.GS.first?.5:1)}
    ben.goren=false;if(f&&/^(iz|goz|kov|taklit)$/.test(Y.st)&&Y.uz<30){cam.getWorldDirection(v0);const dx=Y.x-x,dz=Y.z-z,l=hypot(dx,dz)*hypot(v0.x,v0.z)||1;ben.goren=(dx*v0.x+dz*v0.z)/l>.955}}
   // ateşler gecenin haline uyar
   if(Z){AT.forEach((a,i)=>{const on=!!Z.at[i];if(a.f.on!==on||a.f.user)poi.light(a.f,on,true)});const s=Z.at.join();if(s!==son.at){const n=Z.at.reduce((p,q)=>p+q,0),e=son.at.split(',').reduce((p,q)=>p+ +q,0);son.at=s;if(n>e){bank.play('inhale',{vol:.7,rate:.55});if(D)altyazi(n===3?'Taşlar uyandı. Çembere koş.':n===2?'İki ateş. Biri adını biliyor.':'Bir ateş yandı. Ormanda bir şey doğruldu.',4200)}}}else for(const a of AT)if(a.f.id[0]==='z'&&a.f.on)poi.light(a.f,false,true)
   const at=Z?.at||[0,0,0];hud.className=gece&&D?'on':'';for(let i=0;i<3;i++)hud.children[i].classList.toggle('y',!!at[i])
   tutma(dt,c)
   // yaratık ya da kılığı
   const govde=/^(goz|iz|kov|soru|surukle|don)$/.test(Y.st)||Z?.son&&Z.tas&&vk.on
   if(Z?.son&&Z.tas&&vk.on){const u=clamp((saat()-Z.son)/3200,0,1);if(Y.st!=='bagli'){Y.st='bagli';if(u<1){Y.x=Z.tas[0];Y.z=Z.tas[1];Y.a=Z.tas[2]}else[Y.x,Y.z,Y.a]=Z.tas;Y.y=g0(Y.x,Y.z)}if(u!==Yr.tas)Yr.tasla(u)}else if(Yr.tas){Yr.tasla(0);if(yurut())cekil(5,true)}
   Yr.root.visible=!!govde&&Y.uz<95;if(govde){const soru=Y.st==='soru',l=ben.goren||soru&&!Y.kim?1:Y.st==='goz'?.55+.2*sin(t*.002):Y.st==='kov'||Y.st==='don'?.6:.12;Yr.parlak+=((Y.st==='bagli'?0:l)-Yr.parlak)*min(1,dt*7);Yr.root.position.set(Y.x,Y.y,Y.z);Yr.root.rotation.y=Y.a;if(Y.uz<95)Yr.kare(dt,{st:Y.st,v:Y.v,kos:Y.v>4,uz:hypot(Y.x+O.x-cam.position.x,Y.z+O.z-cam.position.z)})
    if(Y.v>.3&&Y.uz<40&&(Y.ad=(Y.ad||0)+Y.v*dt)>(Y.v>4?1.5:1.05)){Y.ad=0;ses('leafstep',Y.v>4?.9:.45,40,{rate:.62})}if(rnd()<dt*.12&&Y.st!=='bagli')ses(rnd()<.5?'growl':'snore',.7,32,{rate:.45})}else Yr.gizle()
   kilikCiz(dt,c)
   tuhaf.update(dt,c,Z?.id||0,gece&&D>0&&!ben.soru&&!ben.yk&&!ce_())
   // arkadaki adım: durunca bir adım geç durur
   if(gece&&D===1){if(c.pace>1)ben.yur=(ben.yur||0)+dt;else if(ben.yur>4){ben.yur=0;if(rnd()<.45){const X=-.3+rnd()*.6;bank.play('leafstep',{vol:.5,rate:.68,delay:.32,pan:X});if(rnd()<.4)bank.play('leafstep',{vol:.35,rate:.64,delay:.95,pan:X})}}}
   // kalp atışı ve adını çağırma
   if(gece&&D&&Y.uz<15&&Y.st!=='yok'){ben.kalp-=dt;if(ben.kalp<0){const k=1-Y.uz/15;ben.kalp=1.05-.55*k;bank.play('impact_soft_heavy',{vol:.22+.4*k,rate:.42,jitter:0});bank.play('impact_soft_heavy',{vol:.15+.3*k,rate:.36,jitter:0,delay:.17})}}
   if(gece&&D===1&&/iz|goz/.test(Y.st)&&Y.uz<30&&(ben.adT-=dt)<0){ben.adT=24+rnd()*26;const n=ctx.team()?.myName?.()||ctx.account().profile().name||'Hey';altyazi('“'+n+(rnd()<.5?'… buraya gel.”':'…”'),2800);ses('exhale',.8,40,{rate:.42})}
   if(D&&Y.uz<30&&/iz|kov/.test(Y.st)&&t>sonraE){sonraE=t+3000;W.noise={x:Y.x,z:Y.z,r:26,t,z_:1};const A=window.__life?.dog;if(A&&!A.monster&&hypot(A.base.position.x-P.x,A.base.position.z-P.z)<12)bank.play('growl',{vol:.5,rate:1.1})}
   {const N=W.noise;if(N&&!N.z_&&N.t!==son.n&&t-N.t<500){son.n=N.t;if(D)sahibe('zgur',[m2(N.x),m2(N.z),80])}}
   // soru
   const S=ben.soru,ce=Z?.c;if(S){S.t-=dt;sqT.style.width=max(0,S.t/S.T)*100+'%';W.dondur=true;const y=atan2(-(Y.x-x),-(Y.z-z));ctx.setYaw(ctx.yaw()+wrap(y-ctx.yaw())*min(1,dt*7));if(S.t<=0||!fight.hp)sec(-1)}
   else if(ce&&hypot(x-C.x,z-C.z)<9.4&&gece&&fight.hp){ // çemberin içindeyken
    if(ce.st==='bekle'){if(!ben.bkl){ben.bkl=1;altyazi('Taşların içindesin. Ötekiler bekleniyor.',3200)}}
    else if(ce.st==='soru'){if(ben.cem!==ce.no){ben.cem=ce.no;ben.oy=null;soruCiz(SORULAR[ce.i][0],ce.p.map(k=>SORULAR[ce.i][1][k]),'cem');bank.play('growl',{vol:.7,rate:.4,jitter:0})}sqT.style.width=clamp(1-(saat()-ce.t)/(ce.s*1000),0,1)*100+'%'}
    else if(ce.st==='ara'&&ben.ara!==ce.no){ben.ara=ce.no;sq.className='';ben.cem=0;altyazi(ce.ok?['','Bir düğüm.','İki düğüm.','Üç düğüm.'][ce.d]:'Yanlış. Bir ateş söndü.',2200);bank.play(ce.ok?'sf_forceField_001':'impact_soft_heavy',{vol:.6,rate:ce.ok?.6+ce.d*.2:.4,jitter:0})}
    if(ce.st!=='bekle'){const d=hypot(x-C.x,z-C.z);if(d>7){P.x=C.x+O.x+(x-C.x)/d*7;P.z=C.z+O.z+(z-C.z)/d*7}}}
   else{if(sq.className){sq.className='';ben.cem=0}ben.bkl=0}
   // sürüklenme
   const yk=ben.yk;if(yk){yk.t+=dt;kapkara(yk.k?.55+.25*sin(yk.t*2):min(.96,yk.t*.9));yk.s-=dt;if(yk.s<0){yk.s=.42;bank.play('slide',{vol:.4,rate:.6+rnd()*.2});bank.play('leafstep',{vol:.6,rate:.6})}const nx=x+sin(yk.a)*dt*2.5,nz=z+cos(yk.a)*dt*2.5;if(ormanda(nx,nz)&&F.lakeQ(nx,nz)>1.1&&!F.nearSolid(nx,nz,.3)){P.x=nx+O.x;P.z=nz+O.z}else yk.a+=dt*2;P.y=W.y(P.x,P.z);ctx.hero.rotation.y=yk.a;fight.lie=true;if(yk.t>yk.T)birak(false)}
   else if(D&&fenerVar()&&net.odada)for(const [id,q] of ctx.team().peers)if(q.x?.zs&&hypot(q.pose[0]-P.x,q.pose[2]-P.z)<6&&(ben.kur||0)<t){ben.kur=t+1500;net.send('zkurtar',1,id)}
   // çember görüntüsü
   const uc=!!Z&&!Z.son&&Z.ev===3,ck=ce&&ce.st!=='bekle'?1:0;sutunM.uniforms.k.value+=((uc?1:Z?.son&&saat()-Z.son<6000?2.4:0)-sutunM.uniforms.k.value)*min(1,dt*1.5);sutun.visible=sutunM.uniforms.k.value>.01;W.runK=uc||Z?.son?1:0
   son.u+=(ck-son.u)*min(1,dt*3);halka.visible=son.u>.02;if(halka.visible)for(const m of alev)m.material.uniforms.k.value=son.u
   // şafak: bağlanınca güneş 14 saniyede doğar
   if(Z?.son&&vk.on){if(!ben.bagli){ben.bagli=true;son.ku=hypot(x-C.x,z-C.z)<10;sq.className='';shake(.7);bank.play('sf_explosionCrunch_002',{vol:.6,rate:.45});for(let i=0;i<90;i++){const a=rnd()*6.28,r=rnd()*7;chaos.sparks.emit(C.x+O.x+cos(a)*r,cy+rnd()*2,C.z+O.z+sin(a)*r,0,1+rnd()*3,0,{color:i%2?'#8ffff0':'#ffd27a',s:.06,life:2.4,g:-.6,d:.7})}setTimeout(()=>kutla(son.ku),2600)}
    const g=W.saat(),h=g.h<12?g.h+24:g.h,u=clamp((saat()-Z.son-2500)/14000,0,1);ek=max(0,30.15-h)*(u*u*(3-2*u));son.saf=!g.sabit}else{const g=W.saat(),h=g.h<12?g.h+24:g.h;if(son.saf&&h>=BIT&&h<30.15)ek=30.15-h;else{son.saf=false;ek=max(0,ek-dt*1.5)}}W.safak?.(ek)
   if(altT&&t>altT){altT=0;alt.className=''}
  }}
 // ── taklit: tanıdık birinin görüntüsü; feneri, ayak sesi yok, adında bir harf yanlış, dizleri ters
 function kilikCiz(dt,c){
  const on=Y.st==='taklit'&&Y.k;W.sahte=on?[Y.x,Y.z]:null;if(!on){if(kilik.a){kilik.a.object.visible=false;kilik.p.visible=false}return}
  const q=ctx.team()?.peers?.get(Y.k),ben_=!q,ad=(q?.name||ctx.team()?.myName?.()||ctx.account().profile().name||'Sen'),gor=q?q.combat?.appearance||null:{v2:{...GS.look2||{}}}
  const an=Y.k+JSON.stringify(gor?.v2||0).length;if(kilik.ad!==an){kilik.ad=an;if(kilik.a){ctx.removeActor(kilik.a);kilik.p.removeFromParent()}kilik.a=ctx.buildActor(gor||undefined);B.add(kilik.a.object);kilik.p=etiket(boz_(ad));B.add(kilik.p);kilik.diz=null}
  const A=kilik.a,o=A.object;o.visible=kilik.p.visible=true;o.position.set(Y.x,Y.y,Y.z);o.rotation.y=Y.a+pi;A.animate(dt,F.uniforms.time.value,Y.v,0,false,0,0,Y.el?1:0,{hp:100,gear:0,strike:0,combo:1,emote:Y.el&&Y.v<.2?'Idle_Rail_Call':''});kilik.p.position.set(Y.x,Y.y+2.08,Y.z)
  if(!kilik.diz){const L=['calf_l','calf_r'].map(n=>o.getObjectByName(n)).filter(Boolean);if(L.length)kilik.diz=L.map(b=>({b,q:b.quaternion.clone()}))}else for(const k of kilik.diz){qa.setFromAxisAngle(XA,-.62);k.b.quaternion.multiply(qa)}}
 function boz_(s){const v=[...s],i=v.findIndex((h,k)=>k&&/[aeıioöuü]/i.test(h)),d={a:'e',e:'a',ı:'i',i:'ı',o:'ö',ö:'o',u:'ü',ü:'u'};if(i>0)v[i]=d[v[i].toLowerCase()]||'ı';else v.push('ı');return v.join('')}
 function etiket(t){const k=document.createElement('canvas');k.width=512;k.height=96;const g=k.getContext('2d');g.font='800 52px Outfit,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=9;g.strokeStyle='#0b0b0dcc';g.strokeText(t,256,50);g.fillStyle='#fff';g.fillText(t,256,50);const x=new T.CanvasTexture(k);x.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:x,transparent:true,depthWrite:false}));s.scale.set(1.7,.32,1);return s}
}
const v0=new T.Vector3(),qa=new T.Quaternion(),XA=new T.Vector3(1,0,0)
