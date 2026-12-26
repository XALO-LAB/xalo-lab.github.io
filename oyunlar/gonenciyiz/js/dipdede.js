import * as T from './three.js'
import {loadModel} from './assets.js'
import {net} from './net.js'
import {SEA,KUS} from './marmara.js'
import {makeDede,dinlen,KOK} from './dede.js'
import {makeKavga} from './dipkavga.js'
import {makeSon,BITIS} from './dipson.js'
// ═══════════════ v53 Dip Dede ═══════════════
// Kartal'ın büyük olayı. Her kare olayın başlangıcından beri geçen saniyeden (t) hesaplanır: odadaki herkes aynı şeyi aynı anda görür,
// sonradan gelen de doğru yerden katılır. Ağda yalnız {id,t0} durur (kv 'dip'), irkilme net.yakin('dip',['urk']) ile gider.
// ev 0: bu dosyadaki saatli sahne, ACIK'a dek. ev 1 ve 2: dipkavga.js. ev 3 ve 4: dipson.js. ev 5: ACIK'tan SON'a (dövüşen olmadı: denizde görünür, dalar)
// 0 belirtiler · GOZ göz · CIK çekilir · ACIK denizde görünür · SON biter
const {sin,cos,min,max,hypot,PI:pi,exp,abs}=Math,yum=(a,b,v)=>{const t=min(1,max(0,(v-a)/(b-a)));return t*t*(3-2*t)}
export const EVRE={GOZ:38,CIK:60,ACIK:70,SON:142}
const {GOZ,CIK,ACIK,SON}=EVRE
const BOY=1.6,YER={x:-12.5,y:-20.4,z:-42.5},ACIKTA={x:10,z:-190},DUDUK=[-5.62,0,-7.55]
export function makeDipDede({scene,cam,P,bank,chaos,notify,r,GS,saveGS,salla,ac,lambalar,setLight,digerleri,mesgul,sakin,puf,ortam,cam34,oyuncu}){
 const S={ev:null,kar:0,urk:-9,sure:0,olan:'',son:-1,ses:new Set(),sus:1,karart:0,hazir:false,yuk:null};let d=null
 const C0=cam34.opacity,saat=()=>net.odada?net.saat():Date.now(),t_=()=>S.ev?S.ev.ev===5?ACIK+(saat()-S.ev.te)/1000:(saat()-S.ev.t0)/1000:-1
 // ── model: ilk belirtide yüklenir
 function yukle(){return S.yuk??=(async()=>{const L=new T.TextureLoader(),dk=n=>L.loadAsync('assets/dede/'+n+'.webp'),[bas,kol,vapur,goz,basSicak,kolSicak,deri,deriSicak]=await Promise.all([loadModel('dede/dede_bas'),loadModel('dede/dede_kol'),loadModel('dede/dede_vapur'),dk('dede_goz'),dk('dede_bas_sicak'),dk('dede_kol_sicak'),dk('dede_deri'),dk('dede_deri_sicak')])
  if(!bas||!kol||!vapur)return;d=makeDede(T,{bas:bas.scene,kol:kol.scene,vapur:vapur.scene,goz,basSicak,kolSicak,deri,deriSicak},{kolSayisi:6});d.kollar.forEach(k=>k.m.visible=false);d.g.visible=false;ortam(d.g);scene.add(d.g);try{d.g.visible=true;await r.compileAsync?.(d.g,cam,scene)}catch{}d.g.visible=false;S.hazir=true})().catch(e=>{console.warn('dede',e);S.yuk=null})}
 // ── camdaki buğu
 const bt=(()=>{const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d'),q=g.createRadialGradient(128,64,6,128,64,120);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.55,'rgba(255,255,255,.55)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,256,128);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})()
 const bugu=new T.Mesh(new T.PlaneGeometry(7,3.1),new T.MeshBasicMaterial({map:bt,transparent:true,opacity:0,depthWrite:false,color:'#dfe8ee'}));bugu.position.set(.6,1.9,-.42);bugu.visible=false;scene.add(bugu)
 // ── açıkta: su çizgisinde köpük halkası
 const kt=(()=>{const N=512,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');let s=5;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<1500;i++){const a=r()*pi*2,q=r(),R=N*(.29+.17*q**1.7),x=N/2+cos(a)*R,y=N/2+sin(a)*R,b=2+r()*9*(1-q*.6),k=g.createRadialGradient(x,y,0,x,y,b);k.addColorStop(0,'rgba(255,255,255,'+(.55*(1-q*.8)).toFixed(2)+')');k.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=k;g.fillRect(x-b,y-b,b*2,b*2)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t})()
 const kopuk=[0,1].map(i=>{const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:kt,transparent:true,depthWrite:false,opacity:.9}));m.rotation.x=-pi/2;m.visible=false;m.renderOrder=2;scene.add(m);return m})
 // ── teras düdüğü
 const pr=new T.MeshStandardMaterial({color:'#c9962e',metalness:.85,roughness:.28}),ah=new T.MeshStandardMaterial({color:'#4a2f1d',roughness:.6}),D=new T.Group()
 {const e=(g,m,x,y,z,rx=0)=>{const q=new T.Mesh(g,m);q.position.set(x,y,z);q.rotation.x=rx;q.castShadow=q.receiveShadow=true;D.add(q)}
  e(new T.CylinderGeometry(.13,.17,.06,28),ah,0,.03,0);e(new T.CylinderGeometry(.03,.04,1.0,18),pr,0,.55,0);e(new T.SphereGeometry(.062,20,14),pr,0,1.06,0)
  e(new T.LatheGeometry([[.022,0],[.026,.14],[.032,.26],[.05,.36],[.09,.43],[.155,.47],[.16,.476],[.15,.474]].map(p=>new T.Vector2(...p)),36),new T.MeshStandardMaterial({color:'#d9a437',metalness:.85,roughness:.24,side:T.DoubleSide}),0,1.1,-.1,-pi/2)
  e(new T.TorusGeometry(.045,.007,8,24),pr,0,.95,.05)}
 D.position.set(...DUDUK);D.rotation.y=.62;D.visible=false;ortam(D);scene.add(D)
 // ── sesler
 function duduk(guc,uzak,sure){const A=ac();if(!A)return;const n=A.currentTime,s=max(1.5,sure||(uzak?3.6:4.4)),o=A.createGain(),f=A.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(90,n);f.frequency.linearRampToValueAtTime(uzak?260:1500,n+.7);f.Q.value=.8;o.gain.setValueAtTime(0,n);o.gain.linearRampToValueAtTime(guc*(GS.sfx??1),n+.35);o.gain.setValueAtTime(guc*(GS.sfx??1),n+s-1);o.gain.exponentialRampToValueAtTime(.0005,n+s+.6)
  for(const [h,v] of [[110,.5],[146.8,.42],[110.7,.3],[55,.35]]){const q=A.createOscillator(),g=A.createGain();q.type='sawtooth';q.frequency.setValueAtTime(h*.94,n);q.frequency.linearRampToValueAtTime(h,n+.4);q.frequency.setValueAtTime(h,n+s-.7);q.frequency.linearRampToValueAtTime(h*.9,n+s+.4);g.gain.value=v;q.connect(g).connect(f);q.start(n);q.stop(n+s+.7)}
  f.connect(o).connect(A.destination);if(!uzak||1){const y=A.createDelay(2),g=A.createGain();y.delayTime.value=.62;g.gain.value=.42;o.connect(y);y.connect(g);g.connect(y);g.connect(A.destination)}}
 const kav=makeKavga({scene,P,bank,chaos,notify,puf,salla,duduk,sakin,ortam,digerleri,...oyuncu,yay(x){const v={...S.ev,...x};S.ev=v;if(net.odada)net.koy('dip',v)}})
 const son=makeSon({scene,P,bank,chaos,notify,puf,salla,duduk,sakin,ortam,digerleri,...oyuncu,kav,hal:()=>S.ev,evre:n=>kav.evre(n),yay(x){const v={...S.ev,...x};S.ev=v;if(net.odada)net.koy('dip',v)}})
 const dost=()=>net.odada?!!net.kv.get('dipdost'):!!GS.dipDost
 // bir kez çalınacaklar: sonradan gelen, 2 saniyeden eski sesleri duymaz
 const bir=(ad,t,an,f)=>{if(t<an||S.ses.has(ad))return;S.ses.add(ad);if(t-an<2)f()}
 const buhar=()=>{const v=new T.Vector3(1.5,57,-9.5);d.g.localToWorld(v);for(let i=0;i<14;i++)puf?.at(v.x+(Math.random()-.5)*3,v.y+Math.random()*2,v.z,1+Math.random()*2,9+Math.random()*5,0,{renk:'#f4f6f8',s0:1.5,s1:8,a:.7,L:3.4,s:.6,up:1})}
 function basla(){if(S.ev)return false;const v={id:net.pid+'-'+Math.floor(saat()),t0:saat()+300};if(net.odada)net.koy('dip',v);kur(v);return true}
 function kur(v){if(S.ev?.id===v.id){if(S.ev!==v){S.ev=v;kav.al(v)}return}kav.kapat();S.ev=v;S.olan=v.id;S.ses.clear();S.urk=-9;yukle();kav.al(v)}
 net.on('kv:dip',v=>{if(v)kur(v)});net.on('dip',m=>{if(m?.[0]==='urk')irkil(false)})
 function irkil(yay=true){const t=t_();if(t<GOZ+6.4||t>CIK||t-S.urk<2.2)return;S.urk=t;bank.play('squelch',{vol:.5,rate:.5});if(yay&&net.odada)net.yakin('dip',['urk'])}
 // saati henüz oturmamış tarayıcı olayı erken bitirmesin: geçerliyse yeniden katılır
 const gecerli=v=>{const n=saat();return v.ev===5?n-v.te<(SON-ACIK)*1000:v.ev===4?n-v.te<BITIS*1000:v.ev?n-v.te<24e4:n-v.t0>-5e3&&n-v.t0<(ACIK+25)*1000}
 function bitir(){const v=S.ev,mutlu=v.ev===4;kav.kapat();if(mutlu){GS.dipDost=1;if(net.odada&&net.yurutur('k'))net.koy('dipdost',1);son.dostOl(true);dostS=saat()}son.kapat();S.ev=null;S.kar=0;S.sus=1;KUS.kac=0;cam34.opacity=C0;for(const k of kopuk)k.visible=false;if(d)d.g.visible=false;bugu.visible=false;kararti(0);salin(0);if(net.odada&&net.yurutur('k')&&net.kv.get('dip')?.id===v.id)net.koy('dip',null);GS.dip=1;saveGS()}
 function kararti(k){if(!k&&!S.karart)return;S.karart=k;for(const q of lambalar)if(k){q.lamp.intensity=q.on?7*(1-k):0;q.glow.color.set(q.on?0xffebbb:0x939399).lerp(KARA,k)}else setLight(q,q.on)}
 const KARA=new T.Color(0x24211f),salin=(g,t=0)=>{for(const [i,q] of lambalar.entries()){q.lamp.parent.rotation.z=g*sin(t*3.1+i);q.lamp.parent.rotation.x=g*.6*sin(t*2.6+i*2)}}
 const hedef=new T.Vector3(),onceki=new T.Vector3();let bebek=1.8,hiz=0
 function enYakin(){let b=null,e=1e9;for(const p of [P,...digerleri()]){const m=hypot(p.x-2,p.z+13);if(m<e){e=m;b=p}}return b||P}
 let dostS=0
 const kopukKoy=(x,z,t,o)=>kopuk.forEach((k,i)=>{k.visible=o>.01;k.position.set(x,SEA+.5+i*.05,z);k.rotation.z=(i?-1:1)*t*.02+i*2;const s=118*(1+.03*sin(t*.85+i*2)+i*.12);k.scale.set(s,s*.93,1);k.material.opacity=(i?.5:.9)*o})
 function kare(dt,{garden,page}){
  D.visible=!garden&&!!GS.dip
  // Dip Dede'yle dost olunduysa denizde kalır
  if(!S.ev){const ist=dost()||son.S.dost&&saat()-dostS<4000;if(ist!==son.S.dost)son.dostOl(ist);if(ist){yukle();if(garden){if(d){d.g.visible=false;son.gizle()}}else if(d&&S.hazir){son.goster();son.sonra(dt,saat()/1000%100000,d);d.kare(saat()/1000%100000);hedef.set(P.x,P.y+1,P.z);d.bak(hedef,min(1,dt*2));kopukKoy(d.g.position.x,d.g.position.z,saat()/1000%1000,1)}}else if(d&&d.g.visible&&!S.ev){d.g.visible=false;for(const k of kopuk)k.visible=false}}
  else if(son.S.dost)son.dostOl(false)
  if(!S.ev){const v=net.odada&&net.kv.get('dip');if(v&&gecerli(v))kur(v)
   if(!GS.dip&&!garden&&page==='play'&&net.yurutur('k')){S.sure+=dt;if(S.sure>300&&!mesgul())basla();else if(S.sure>255)yukle()}return}
  if(!S.ev.ev&&t_()>CIK+8.5&&t_()<ACIK+25&&S.hazir&&net.yurutur('k'))kav.evre(1)
  if(!gecerli(S.ev)){if(t_()<-5)return;bitir();return}const t=kav.suruyor?ACIK:t_()
  if(garden){kav.temizle();kav.hud(false);son.gizle();S.sus=1;KUS.kac=0;if(d)d.g.visible=false;bugu.visible=false;bir('haber',t,GOZ,()=>notify('Kartal’da bir şey oluyor.',4000));return}
  // ── belirtiler
  KUS.kac=yum(3,14,t)*(1-yum(CIK+4,CIK+16,t));S.sus=1-yum(2,8,t)*.75-yum(GOZ-3,GOZ,t)*.25;if(t>CIK)S.sus=yum(CIK+6,CIK+14,t)
  const tit=[9,17,25,32].reduce((a,b)=>a+(t>b&&t<b+3?exp(-(t-b)*1.3):0),0),buyuk=t>GOZ-2.4&&t<GOZ+4?1:0
  salin(min(.16,yum(8,34,t)*.09+buyuk*.07)*(1-yum(CIK,CIK+8,t)),t);if(!sakin()&&(tit>.05||buyuk))salla(.018*tit+.05*buyuk*yum(GOZ-2.4,GOZ-1,t)*(1-yum(GOZ+2.6,GOZ+4,t)))
  for(const [i,b] of [9,17,25,32].entries())bir('tk'+i,t,b,()=>{for(let k=0;k<7;k++)bank.play('impact_glass_light',{vol:.10+.05*i,rate:.9+Math.random()*.5,delay:k*.13+Math.random()*.08});bank.play('impact_soft_heavy',{vol:.22+.1*i,rate:.38})})
  bir('uz',t,27.5,()=>duduk(.09,true));bir('ka',t,GOZ-2.4,()=>{bank.play('impact_soft_heavy',{vol:.9,rate:.32});bank.play('sf_explosionCrunch_000',{vol:.35,rate:.4})})
  kararti(t>GOZ-2&&t<CIK+7?(t<GOZ-1?(sin(t*47)>.1?1:.2):t>CIK+5?1-yum(CIK+5,CIK+7,t):1):0)
  S.kar=yum(GOZ-2,GOZ+2.5,t)*(1-yum(CIK+4,CIK+10,t))
  cam34.opacity=C0*(1-.75*S.kar)
  kav.hud(kav.suruyor&&page==='play');if(!d||!S.hazir)return
  if(kav.suruyor){bugu.visible=false;for(const k of kopuk)k.visible=false;hedef.set(0,1.4,0);{const h=enYakin();hedef.set(h.x,(h.y||0)+1.2,h.z)}kav.kare(dt,d);d.kare((saat()-S.ev.t0)/1000);d.bak(hedef,min(1,dt*3));return}
  if(S.ev.ev===3||S.ev.ev===4){bugu.visible=false;kav.temizle();son.goster();const e=son.kare(dt,d,S.ev.ev);kav.hud(!!e&&page==='play',e);const h=enYakin(),y=S.ev.ev===4&&(saat()-S.ev.te)/1000;if(y!==false&&y<14)hedef.set(d.g.position.x,y<9?90:-60,40);else hedef.set(h.x,(h.y||0)+1.2,h.z);d.kare((saat()-S.ev.t0)/1000);d.bak(hedef,min(1,dt*2.4));const deniz=S.ev.ev===3?yum(3,6,(saat()-S.ev.te)/1000):1-yum(14,15.5,y)+yum(34.5,36,y);kopukKoy(d.g.position.x,d.g.position.z,(saat()-S.ev.t0)/1000,deniz);return}
  if(!S.ev.ev&&t>CIK+6){d.g.visible=false;return}if(S.ev.ev===5)kav.temizle();d.g.rotation.x=d.g.rotation.z=0
  const g=d.g;g.visible=t>GOZ-.4&&!(t>CIK+6&&t<ACIK);d.kare(t);if(!g.visible){bugu.visible=false;return}
  if(t<ACIK){ // ── camın önünde
   const cik=1-(1-min(1,max(0,(t-GOZ)/3.4)))**3,in_=yum(CIK+1.6,CIK+6,t),u=t-S.urk,geri=u<2.4?yum(0,.12,u)*(1-yum(.9,2.4,u)):0
   g.position.set(YER.x,YER.y-104*(1-cik)-114*in_+.18*sin(t*.85),YER.z-2.6*geri-6*in_);g.scale.setScalar(BOY);g.rotation.y=0;d.boyun.visible=true;for(const k of d.kollar)k.m.visible=false;for(const k of kopuk)k.visible=false
   const h=enYakin();if(dt>0)hiz+=(min(8,hypot(h.x-onceki.x,h.z-onceki.z)/dt)-hiz)*min(1,dt*4);onceki.set(h.x,h.y||0,h.z);hedef.set(h.x,(h.y||0)+1.5,h.z);d.bak(hedef,t<GOZ+5?1:min(1,dt*(hiz>2?4:2.6)))
   const o=GOZ+4.6,ac_=yum(o,o+1.8,t)**1.4,kr=(t-o-2.4)%3.7,kirp=t>o+2.4&&t<CIK?1-exp(-(((kr-.11)/.06)**2)):1,ur=u<1.5?1-yum(0,.09,u)+yum(.55,1.4,u):1
   d.kapak(max(0,min(ac_,ur)*kirp)*(1-.45*yum(CIK,CIK+.6,t)));const ist=u<1.2?.1:t<o+3?1.8-1*yum(o+.6,o+3,t):min(1.7,.8+hiz*.12);bebek+=(ist-bebek)*min(1,dt*(u<.2?30:3.5));d.bebek(bebek);d.isik(.7);d.deriIsik(.35*S.kar);d.kas(u<2.4?-.7:t>CIK?-.9:0);d.sicak(0)
   bir('su',t,GOZ+.1,()=>{bank.play('watersplash',{vol:.7,rate:.45});bank.play('roar',{vol:.12,rate:.35,delay:3})});bir('kapak',t,o,()=>bank.play('squelch',{vol:.55,rate:.4}))
   for(let i=0;i<3;i++)bir('nef'+i,t,o+3+i*4.4,()=>bank.play('roar',{vol:.1,rate:.3}))
   bir('dud',t,CIK,()=>{duduk(GS.aniKorku===false?.18:.34,false);if(!sakin())salla(.5)});bir('dal',t,CIK+5,()=>bank.play('watersplash',{vol:.8,rate:.4}))
   if(t<GOZ+3.4&&Math.random()<dt*26)chaos.burst(-8+Math.random()*16,1.4+Math.random()*3,-11.6,3,{color:'#dfeef2',s:.09,life:.9,g:9},1.5,1)
   const nb=t>o+3&&t<CIK+2?max(0,sin((t-o-3)/4.4*pi*2)):0;bugu.visible=nb>.01;bugu.material.opacity=.32*nb;return}
  // ── açıkta: denizde durur, terasa bakar, düdük öter, sonra dalar
  const c=yum(ACIK,ACIK+6,t),b=yum(SON-9,SON,t);g.position.set(ACIKTA.x,SEA-94*(1-c)-98*b+.5*sin(t*.7),ACIKTA.z);g.rotation.y=.04*sin(t*.3);g.scale.setScalar(BOY);d.boyun.visible=false;bugu.visible=false
  d.kollar.forEach((k,i)=>{k.m.visible=true;dinlen(k,KOK[[0,1,2,5,6,7][i]],t,i,30)})
  kopukKoy(ACIKTA.x,ACIKTA.z,t,c*(1-b))
  hedef.set(P.x,P.y+1,P.z);d.bak(hedef,min(1,dt*2));const kr=(t*1.0)%4.1;d.kapak(1-exp(-(((kr-.15)/.07)**2)));d.bebek(1);d.isik(.15);d.deriIsik(0);d.kas(-.6)
  for(let i=0;i<6;i++)bir('od'+i,t,ACIK+7+i*9.5,()=>{duduk(.13,false);buhar()})
  if(c<1&&Math.random()<dt*20)chaos.burst(ACIKTA.x-22+Math.random()*44,SEA+1,ACIKTA.z+18,2,{color:'#eef7f8',s:1.6,life:1.6,g:6},9,4)
 }
 return {S,kare,basla,irkil,yukle,kav,son,get model(){return d},t:t_,
  // ortam seslerinin çarpanı (0 sessiz)
  get sus(){return S.sus},get kar(){return S.kar},get var_(){return !!S.ev},
  candidates(){if(son.S.dost||S.ev){const c=son.aday();if(c.length)return c}if(!D.visible||S.ev)return [];const m=hypot(P.x-DUDUK[0],P.z-DUDUK[2]);if(m>1.7)return [];return [{key:'dipdudk',label:'Vapur düdüğünü çal',d:m-1.1,ic:'volume-2',at:[DUDUK[0],1.1,DUDUK[2]],act:()=>{duduk(.3,false);const g=new Date().toDateString();if(mesgul()||GS.dipGun===g)return notify('Ses denizde kayboldu.',1800);GS.dipGun=g;GS.dipDost=0;saveGS();const e=son.S.dost;if(e){son.tepki(2);notify('Dip Dede iç çekti. Vapuru yeniden kafasına takıyor.',3200)}setTimeout(()=>{if(net.odada&&net.kv.get('dipdost'))net.koy('dipdost',null);basla()},e?5200:2600)}}]}}}
