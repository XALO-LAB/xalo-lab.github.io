import * as T from './three.js'
import {net} from './net.js'
import {loadModel} from './assets.js'
import {makeDolmus,makeOrtu,KOLTUK,DAM,ASKI,RAF,AKS} from './dolmus.js'
import {makeHat} from './dolmushat.js'
import {makeGece} from './dolmusgece.js'
// ═══════════════ v62 Dolmuş ═══════════════
// Gönen'in park yerindeki örtülü araba: örtüsü çekilir, itilerek çalıştırılır, sekiz kişiyle gezilir. Sürüş fiziği dolmus.js'te.
//   kv 'dolmus' {ort: örtü çekilme anı|0, mot, yer:{koltuk:pid}, yuk:[[durum,x,z,an]…], p:son duruş}   yalnız oda yöneticisi yazar
//     koltuk 0 şoför, 1–7 içeride, 8 kapıda asılı, 9 ve 10 tavanda · yük durumu 0 yerde, 1 tavanda, 2 kırık (bir süre sonra yerine döner)
//   v63: hat (duraklar, yolcular, olaylar) dolmushat.js'te; kaydı V.hat, yalnız şoförün isteğiyle değişir
//   dmis [istek,değer] yöneticiye · duruş paketi (yürüten) x.dp=arabanın yeri, x.dy=tavandaki yükler · herkes x.dl=[koltuk,direksiyon], iten x.di=[güç,yön]
//   dmol [olay,…] herkese: korna, motor, düşen yük, çarpma
// Yürüten: şoför; yoksa itenlerden, o da yoksa Gönen'dekilerden numarası en küçük olan. Oturanın yeri konumla değil koltukla kurulur, içeride titreme olmaz.
const {sin,cos,atan2,abs,min,max,hypot,exp,sign,round,floor,ceil,random:rnd,PI:pi}=Math,kis=(v,a,b)=>min(b,max(a,v)),sar=a=>atan2(sin(a),cos(a)),yuv=v=>round(v*100)/100
const BAS={x:40.6,z:-7,yaw:pi},YUK=[['yuk_1','Karpuz',36.4,-13.3,'u'],['yuk_1','Karpuz',37.1,-13.9,'u'],['yuk_2','Bavul',38.1,-13.7,'u'],['yuk_3','Tavuk kafesi',44.3,-13.5,'ni'],['yuk_4','Çuval',45.4,-13.2,'ı']]
const KAL=.53 // oturan karakterin kalçası ayak noktasından bu kadar yukarıda
const ITME=12
export function makeDolmusOyun(ctx){
 const {P,bank,chaos,notify,fight}=ctx,me=()=>net.pid||'ben',saat=()=>net.odada?net.saat():Date.now(),simdi=()=>performance.now()
 const bosV=()=>({ort:0,mot:0,yer:{},yuk:YUK.map(q=>[0,q[2],q[3],0]),p:null,hat:null})
 let V=bosV(),w=null,d=null,S=null,ort=null,A=null,yuk_=null,ben=-1,it=false,cikT=0,iceri=false,rayR=7.2
 const K={w:0,s:0,a:0,d:0,el:0},Z={otur:0,mars:0,r:0,gonder:0,dur:0,uyar:0,kay:0,sav:0,suda:0,shoo:0,host:0,bak:0,yuv:0,kor:0,ak:0},yerde=[],uc=[],anla=new Map()
 const hat=makeHat({ctx,saat,me,ben:()=>ben,iste:(t,a)=>iste(t,a),olay:(...a)=>olay(...a),karpuz(x,z){const i=V.yuk.findIndex((q,i)=>YUK[i][0]==='yuk_1'&&q[0]!==1);if(i>=0)iste('yukk',[i,x,z])}})
 const gece=makeGece({ctx,ben:()=>ben,iste:(t,a)=>iste(t,a),olay:(...a)=>olay(...a),birak:()=>cik(true)})
 // ═════ istekler: yönetici karar verir, sonucu herkese yazar
 const iste=(t,a)=>{if(!net.odada||net.host)karar(t,a,me());else net.send('dmis',[t,a],net.yonetici)}
 const yay=v=>{V=v;if(net.odada)net.koy('dolmus',v);uygula()}
 function karar(t,a,pid){const v={...V,yer:{...V.yer},yuk:V.yuk.map(q=>[...q])}
  if(t==='ort'){if(v.ort)return;v.ort=saat()}
  else if(t==='otur'){a|=0;if(a<0||a>10||!v.ort||v.yer[a]&&v.yer[a]!==pid||hat.dolu(a))return;for(const k in v.yer)if(v.yer[k]===pid)delete v.yer[k];v.yer[a]=pid}
  else if(t==='in'){let n=0;for(const k in v.yer)if(v.yer[k]===pid){delete v.yer[k];n=1}if(!n)return}
  else if(t==='mot'){if(v.mot)return;v.mot=1}
  else if(t==='yuk'){const q=v.yuk[a|0];if(!q||q[0])return;q[0]=1}
  else if(t==='dus'){const q=Array.isArray(a)&&v.yuk[a[0]|0];if(!q||q[0]!==1)return;q[0]=a[3]?2:0;q[1]=+a[1]||0;q[2]=+a[2]||0;q[3]=saat()}
  else if(t==='hat'){if(v.yer[0]!==pid||a&&(!Array.isArray(a.y)||a.y.length!==8))return;v.hat=a||null}
  else if(t==='yukk'){const q=Array.isArray(a)&&v.yuk[a[0]|0];if(!q||q[0])return;q[0]=1;q[1]=+a[1]||0;q[2]=+a[2]||0}
  else if(t==='p'){if(!Array.isArray(a)||a.length!==13)return;v.p=a}
  else return
  yay(v)}
 net.on('dmis',(q,f)=>{if((net.host||!net.odada)&&Array.isArray(q))karar(q[0],q[1],f)})
 net.on('kv:dolmus',(v,f)=>{if(f===net.pid||!v)return;V=v;uygula()})
 net.on('dmol',(q,f)=>{if(Array.isArray(q)&&d)goster(q)})
 const olay=(...a)=>{net.send('dmol',a);goster(a)}
 net.on('_closed',()=>{cik(true);V=bosV();sifirla()})
 function odaTazele(){const v=net.odada?net.kv.get('dolmus'):null;if(net.odada&&v&&v!==V){V=v;uygula()}}
 // yönetici: gidenlerin koltuğunu boşaltır, kırılan karpuzu yerine koyar
 function hostKare(){if(net.odada&&!net.host)return;const od=net.odada?net.room()?.players:null;let v=null;const k=()=>v||={...V,yer:{...V.yer},yuk:V.yuk.map(q=>[...q])}
  if(od)for(const s in V.yer)if(!od.has(V.yer[s]))delete k().yer[s]
  V.yuk.forEach((q,i)=>{if(q[0]===2&&saat()-q[3]>25000){k();v.yuk[i]=[0,YUK[i][2],YUK[i][3],0]}});
  if(V.hat&&!V.yer[0]){if((Z.bos=(Z.bos||0)+1)>90){Z.bos=0;k().hat=null}}else Z.bos=0;if(v)yay(v)}
 // ═════ kurulum: Gönen yüklenirken
 async function kur(W){w=W;const L=await Promise.all(['dolmus','dolmus_parca','dolmus_ortu'].map(n=>loadModel('dolmus/'+n))),p={};for(const q of L)q?.scene.traverse(o=>{if(o.isMesh){p[o.name]=o;o.material.envMapIntensity=.7}});if(!p.govde||!p.ortu)return null
  const h=new T.Group();for(const q of L)h.add(q.scene);ctx.env(h);p.govde.material.color.set('#dcdcdc');A=p;d=makeDolmus(T,p);d.cam.material.opacity=.13;S=d.S;S.mot=0;W.B.add(d.g);{const kucuk=new Set(['puskul','kopek','kopek_kafa','direksiyon'].map(n=>p[n]?.geometry));d.g.traverse(o=>{if(o.isMesh){o.frustumCulled=true;if(kucuk.has(o.geometry))o.castShadow=false;if(o.geometry===p.govde.geometry)o.castShadow=false}})}
  // 80 bin üçgenlik gövdenin yerine gölgeyi on kutu düşürür
  {const L=[],kt=(a,b,c,x,y,z)=>L.push(...new T.BoxGeometry(a,b,c).translate(x,y-.55,z).toNonIndexed().attributes.position.array);kt(1.72,.10,4.3,0,1.84,0);for(const s of [-1,1]){kt(.06,.62,s<0?4.5:1.4,s*.84,.74,s<0?0:-1.55);if(s>0)kt(.06,.62,2.35,.84,.74,1.05);for(const z of [-1.95,-.95,.55,2.1])kt(.06,.75,.12,s*.82,1.42,z)}kt(1.6,.62,.08,0,.74,-2.22);kt(1.6,.62,.08,0,.74,2.22);kt(1.6,.06,4.4,0,.46,0);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(L,3));const m=new T.Mesh(g,new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}));m.castShadow=true;d.kasa.add(m)}ctx.yaziGelince?.(d.yaz)
  ort=makeOrtu(T,p);ort.g=new T.Group();ort.g.add(ort.m);ort.g.position.set(BAS.x,0,BAS.z);ort.g.rotation.y=BAS.yaw;W.B.add(ort.g);ort.an=-1
  YUK.forEach((q,i)=>{const m=new T.Mesh(p[q[0]].geometry,p[q[0]].material);m.castShadow=m.receiveShadow=true;m.rotation.y=i*1.9;W.B.add(m);yerde.push(m)})
  gece.kur(W,d);W.dolmusta=()=>ben>=0;hat.kur(W,d,p).catch(e=>console.warn('hat',e));sifirla();odaTazele();uygula();return parca}
 function sifirla(){if(!d)return;Object.assign(S,{x:BAS.x,z:BAS.z,yaw:BAS.yaw,v:0,u:0,w:0,don:0,y:0,ilk:0,oy:undefined,uz:null,kapiH:0,far:0,alt:0,altV:0,yun:0,yunV:0,bas:0,basV:0});if(V.p){d.kur(V.p);const [x,y,z,yaw]=V.p;Object.assign(S,{x,z,yaw,y,ilk:1});S.uz.v=0}for(let i=0;i<12;i++)d.adim(.02,{el:1},zemin);uygula()}
 function uygula(){if(!d)return;S.mot=V.mot;if(V.hat!==Z.hat){Z.hat=V.hat;if(ben!==0||!V.hat!==!hat.H||V.hat?.n!==hat.H?.n)hat.esitle(V.hat)}
  V.yuk.forEach((q,i)=>{const v=d.yuk.find(a=>a.ad===i);if(q[0]===1&&!v){const a=d.yukle(YUK[i][0],i);a.b=YUK[i][0]==='yuk_2'?.24:YUK[i][0]==='yuk_3'?.22:.18;a.gel=anla.has(i)?0:1;if(!a.gel)uc.push({i,t:0,gel:a,m:kopya(i),o:new T.Vector3(q[1],w.F.ground(q[1],q[2]),q[2])})}else if(q[0]!==1&&v){v.m.removeFromParent();d.yuk.splice(d.yuk.indexOf(v),1)}
   anla.set(i,q[0]);const m=yerde[i];m.position.set(q[1],zemin(q[1],q[2]),q[2]);m.visible=q[0]===0&&!uc.some(u=>u.i===i&&!u.gel)})}
 const kopya=i=>{const m=yerde[i].clone();m.visible=true;w.B.add(m);return m}
 // ═════ zemin, çarpma
 const zemin=(x,z)=>{const g=w.F.ground(x,z),h=w.H.floorY(x,z,g);return (abs(h-g)<.3?h:g)+hat.kasis(x,z)}
 const tutus=()=>{const F=w.F;if(F.rd(S.x,S.z,F.OUT)<1)return 1;const s=F.surface(S.x,S.z);return s==='gravel'?1:s==='dirt'?.8:.62}
 function carpis(){let guc=0;for(const o of [-1.5,0,1.5]){const rx=sin(S.yaw)*o,rz=cos(S.yaw)*o,x=S.x+rx,z=S.z+rz;let nx=0,nz=0,b=0
   const n=w.W.collide(x+w.O.x,S.y+1,z+w.O.z,.95);if(n){nx=n.x;nz=n.z;b=n.d}
   const h=w.H.hutAt(x,z,.95);if(h){const X=x-h.x,Q=z-h.z,u=X*h.c-Q*h.s,v=X*h.s+Q*h.c,a=h.w/2+.95-abs(u),c=h.d/2+.95-abs(v);if(a<c){nx=h.c*sign(u);nz=-h.s*sign(u);b=a}else{nx=h.s*sign(v);nz=h.c*sign(v);b=c}}
   const L=w.F.LIM;if(x<L.x0+2){nx=1;nz=0;b=L.x0+2-x}else if(x>L.x1-2&&0){nx=-1}
   if(b>0){b=min(b,.5);S.x+=nx*b;S.z+=nz*b;S.yaw+=kis((rz*nx-rx*nz)*min(b,.12)*.5,-.05,.05);guc=max(guc,d.carp(nx,nz))}}
  if(guc>1.6&&simdi()-Z.kor>250){Z.kor=simdi();olay('carp',yuv(guc))}if(guc>4){S.altV+=min(2.4,guc*.22);S.yunV+=(rnd()-.5)*guc*.2}if(guc>8)Z.oks=.9}
 // ═════ kim yürütür
 const peers=()=>ctx.peers(),benG=()=>ctx.bahce()
 function yuruten(){const s=V.yer[0];if(s)return s;const L=[],I=[];if(benG()){L.push(me());if(it)I.push(me())}for(const [pid,q] of peers())if(!q.bot&&q.pose[8]){L.push(pid);if(q.x?.di)I.push(pid)}const M=I.length?I:L;return M.sort()[0]||''}
 const iten=()=>{let n=0,y=0;if(it){n+=K.w-K.s*.7;y+=K.d-K.a}for(const q of peers().values())if(q.x?.di){n+=q.x.di[0];y+=q.x.di[1]}return [n,kis(y,-1,1)]}
 function simule(dt){const sof=V.yer[0]===me(),[g,yon]=iten(),J=sof||it?ctx.joy():[0,0];let gaz=0,don=0,el=0
  if(sof){don=kis(K.d-K.a+J[0],-1,1);const iv=kis(K.w-K.s+J[1],-1,1);el=K.el
   if(V.mot){gaz=abs(iv)>.15?iv:0;if(Z.oks>0)gaz=min(0,gaz)}
   else if(iv>.3){if(abs(S.v)>=2.2){iste('mot');olay('mot')}else{if((Z.mars-=dt)<0){Z.mars=1.15;olay('mars');if(simdi()-Z.uyar>5000){Z.uyar=simdi();notify('Akü bitik. İtin.',2400)}}}}
   else if(iv<-.3)el=max(el,.6)}
  else don=yon
  // itiş gaz yerine geçer: her iten 1,1 m/s², yürüme hızına kadar
  if(g&&!V.mot&&el<.1&&(abs(S.v)<3.2||sign(g)!==sign(S.v)))gaz=g>0?min(.9,g*1.1/5.2+.06):max(-.6,g*.35)
  if(!sof&&!g)el=V.mot?1:0 // boş araba: motor çalışmışsa yavaşlayıp durur, çalışmamışsa yokuşta kendi gider
  Z.oks=max(0,(Z.oks||0)-dt)
  const n=max(1,ceil(dt/.017)),h=dt/n,tut=tutus();for(let i=0;i<n;i++){d.adim(h,{gaz,don,el},zemin,{tut,kutle:(Object.keys(V.yer).length+(hat.H?.y.filter(q=>q[1]===1).length||0))*70+d.yuk.length*12+(gece.on?150:0),egil:Z.egil||0});carpis()
   if(gece.on||V.yuk.some(q=>q[0]===1))for(const a of d.yukAdim(h))a.ad===99?gece.dus(a):yukDus(a)}
  if(sof)gece.sofor(dt,V.mot);else if(gece.on)gece.bitir()
  S.x=kis(S.x,-450,330);S.z=kis(S.z,-240,240);S.uz=null
  // su: motor susar, iki saniye sonra yola döner
  if(w.F.lakeQ(S.x,S.z)<1.0){S.v*=exp(-dt*3);if(!Z.suda)olay('su');Z.suda+=dt;if(Z.suda>2){Z.suda=0;yolaKoy()}}else Z.suda=0
  if(sof&&abs(gaz)>.5&&abs(S.v)<.35){if((Z.takil=(Z.takil||0)+dt)>2.2){Z.takil=-6;ipucu('<kbd>R</kbd> basılı tut: yola dön',3500)}}else Z.takil=min(0,Z.takil||0)
  if(sof){Z.r=K.r?Z.r+dt:0;if(Z.r>1){Z.r=0;yolaKoy()}}}
 function yolaKoy(){let b=null;const F=w.F;if(F.rd(S.x,S.z,F.OUT)<.5)b=[1e3,BAS.x,BAS.z,BAS.yaw];else for(const q of F.PATHS)for(let i=1;i<q.p.length;i++){const [ax,az]=q.p[i-1],[bx,bz]=q.p[i],l=hypot(bx-ax,bz-az),y=atan2(-(bx-ax),-(bz-az));for(let t=3;t<l-1;t+=2){const x=ax+(bx-ax)*t/l,z=az+(bz-az)*t/l,u=hypot(x-S.x,z-S.z);if(x<50&&x>16&&abs(z)<17||b&&u>=b[0]||F.lakeQ(x,z)<1.3)continue;if([-1.5,0,1.5].some(o=>F.nearSolid(x+sin(y)*o,z+cos(y)*o,1.05)||w.H.hutAt(x+sin(y)*o,z+cos(y)*o,1.05)))continue;b=[u,x,z,cos(y-S.yaw)<0?y+pi:y]}}
  if(!b)return;Object.assign(S,{x:b[1],z:b[2],yaw:sar(b[3]),v:0,u:0,w:0,don:0,ilk:0,y:0,oy:undefined,altV:0});olay('yol',yuv(b[1]),yuv(b[2]))}
 // ═════ tavandan düşen yük: herkes aynı atışı kendi ekranında oynatır
 const v3=new T.Vector3(),v4=new T.Vector3()
 function yukDus(a){const p=d.kasa.localToWorld(v3.set(a.x,RAF[1]-.55+a.y+.1,a.z)),s=sin(S.yaw),c=cos(S.yaw),vx=-s*S.v-(-c)*S.u+c*(a.vx+sign(a.x)*1.2),vz=-c*S.v+(-s)*S.u-s*(a.vx+sign(a.x)*1.2);olay('dus',a.ad,yuv(p.x-w.O.x),yuv(p.y),yuv(p.z-w.O.z),yuv(vx),yuv(vz));const e=yolu(p.x-w.O.x,p.y,p.z-w.O.z,vx,vz);iste('dus',[a.ad,yuv(e[0]),yuv(e[1]),YUK[a.ad][0]==='yuk_1'?1:0])}
 // atışın bittiği yer: sabit adımla, herkeste aynı sonuç
 function yolu(x,y,z,vx,vz,T_=1e9){let vy=1,t=0,n=0;while(t<T_&&t<4){t+=1/60;vy-=9.8/60;x+=vx/60;z+=vz/60;y+=vy/60;const g=zemin(x,z);if(y<g){y=g;if(n++||T_===1e9&&vy>-1){}vy=vy<-2?-vy*.3:0;vx*=.55;vz*=.55;if(!vy&&hypot(vx,vz)<.4)break}}return [x,z,y,n]}
 function goster(q){const t=q[0],sx=S.x+w.O.x,sz=S.z+w.O.z,u=hypot(P.x-sx,P.z-sz),k=benG()?max(0,1-u/70):0,c=(n,v,o={})=>k&&bank.play(n,{vol:v*k,...o})
  if(t==='kor'){if(k)for(const f of [392,494])ctx.ton({f,d:.42,v:.09*k,type:'sawtooth'});S.kor=.35;w.W.wild?.shoo?.({x:sx,z:sz},16)}
  else if(t==='mars'){if(k)for(let i=0;i<5;i++)ctx.ton({f:70+i%2*22,to:58,d:.15,v:.10*k,type:'sawtooth',delay:i*.17});Z.sars=.95}
  else if(t==='mot'){c('boom',.35,{rate:1.9});c('impact_metal_light',.4,{rate:.6});Z.sars=.5;const p=arka(v3);chaos.burst(p.x,p.y,p.z,34,{color:'#5b5b5b',s:.16,life:1.5,g:-.8,d:2},1.6,.9);if(ben>=0||it)notify('Motor tuttu.',1600);if(it)birak()}
  else if(t==='carp'){c('impact_metal_light',min(1,.25+q[1]*.09),{rate:.55});if(q[1]>4)c('impact_soft_heavy',.6);const f=v3.set(sx-sin(S.yaw)*2.3,S.y+.7,sz-cos(S.yaw)*2.3);chaos.burst(f.x,f.y,f.z,min(26,4+q[1]*3|0),{color:'#c8b48a',s:.06,life:.7,g:5},2.4,2);if(ben>=0)ctx.salla(min(.7,q[1]*.07))}
  else if(t==='su'){c('watersplash',.9);chaos.burst(sx,S.y+.6,sz,60,{color:'#dff4f2',s:.09,life:1,g:9},4,5);if(ben>=0)notify('Motor su aldı.',1700)}
  else if(t==='yol'){S.uz=null;Object.assign(S,{x:q[1],z:q[2],v:0});c('impact_soft_heavy',.5)}
  else if(/^dam/.test(t))gece.goster(q)
  else if(t!=='dus')hat.goster(q)
  else{const i=q[1]|0;if(!YUK[i])return;if(ben===0&&YUK[i][0]==='yuk_1')hat.karpuzDustu();const [,,x,y,z,vx,vz]=q;yerde[i].visible=false;uc.push({i,t:0,m:kopya(i),a:[x,y,z,vx,vz],n:0});c('swing2',.5,{rate:.8})}}
 const arka=(v,y=.45)=>d.kasa.localToWorld(v.set(.5,y-.55,2.5))
 function etki(i,p){const k=YUK[i][0],u=hypot(P.x-p.x,P.z-p.z),s=max(0,1-u/45),c=(n,v,o)=>s&&bank.play(n,{vol:v*s,...o});c('impact_soft_heavy',.6)
  if(k==='yuk_1'){c('squelch',.8);chaos.burst(p.x,p.y+.15,p.z,46,{color:'#e8293f',s:.07,life:1.1,g:9},3.4,3.6);chaos.burst(p.x,p.y+.15,p.z,16,{color:'#2f8f3c',s:.08,life:1.2,g:9},2.6,3)}
  else if(k==='yuk_2')for(const r of ['#f4f1e8','#3f7fd0','#e2674a'])chaos.burst(p.x,p.y+.3,p.z,8,{color:r,s:.13,life:1.6,g:4,d:1.5},2.2,3)
  else if(k==='yuk_3'){chaos.burst(p.x,p.y+.3,p.z,34,{color:'#fff7e6',s:.05,life:2,g:1.2,d:2.5},2,2.6);if(s)for(let i=0;i<4;i++)ctx.ton({f:640+rnd()*200,to:380,d:.11,v:.06*s,type:'sawtooth',delay:i*.16})}
  else chaos.burst(p.x,p.y+.2,p.z,40,{color:'#f5f1e6',s:.17,life:1.9,g:-.2,d:3},2,1.5)}
 // ═════ binmek, inmek, itmek
 const yerel=(x=P.x,z=P.z)=>{const X=x-w.O.x-S.x,Q=z-w.O.z-S.z,s=sin(S.yaw),c=cos(S.yaw);return [X*c-Q*s,X*s+Q*c]},dunya=(lx,lz)=>[S.x+w.O.x+lx*cos(S.yaw)+lz*sin(S.yaw),S.z+w.O.z-lx*sin(S.yaw)+lz*cos(S.yaw)]
 const dolu=i=>!!V.yer[i]&&V.yer[i]!==me(),bosK=()=>[1,3,2,4,5,6,7].find(i=>!V.yer[i]&&!hat.dolu(i))
 function otur(i){if(simdi()-Z.otur<350)return;if(ben<0&&ctx.mesgul())return notify('Önce süren işi bitir.',1300);Z.otur=simdi();cikT=0;if(it)birak();iste('otur',i)}
 function girdi(i){const yeni=ben<0;ben=i;for(const k in K)K[k]=0;if(yeni){ctx.hazirla();ctx.dur(true);if(cos(ctx.yon()-S.yaw)<.2)ctx.setYaw(S.yaw);rayR=5}bank.play('rpg_cloth1',{vol:.5});if(i===0)ipucu(V.mot?'<kbd>W</kbd><kbd>S</kbd> gaz, fren <kbd>A</kbd><kbd>D</kbd> direksiyon <kbd>Boşluk</kbd> el freni <kbd>F</kbd> kapı <kbd>Sol tık</kbd> korna <kbd>V</kbd> bakış <kbd>R</kbd> basılı: yola dön':'<kbd>W</kbd> marşa bas <kbd>A</kbd><kbd>D</kbd> direksiyon <kbd>V</kbd> bakış');else if(yeni)ipucu('<kbd>V</kbd> bakış <kbd>E</kbd> koltuk değiştir <kbd>B</kbd> in')}
 function cik(sessiz,savur){if(ben<0)return;const i=ben,v=S.v;ben=-1;cikT=simdi()+1500;iste('in');ctx.dur(false);hud();if(!w||!benG())return;const L=i===0?[[-1.55,-.9],[-1.55,.4],[1.6,-.66]]:[[1.6,-.66],[1.6,.5],[-1.55,-.6]];L.push([0,3.1],[0,-3.1]);let q=null;for(const [a,b] of L){const [x,z]=dunya(a,b);if(ctx.bos(x,z)){q=[x,z];break}}q||=dunya(1.6,-.66);ctx.koy(q[0],q[1]);if(savur)ctx.firlat(cos(S.yaw)*savur*4,3.2,-sin(S.yaw)*savur*4);else if(abs(v)>1.5)ctx.kay(-sin(S.yaw)*v*.5,-cos(S.yaw)*v*.5);if(!sessiz)bank.play('rpg_cloth1',{vol:.5})}
 function itBasla(){if(ctx.mesgul())return notify('Önce süren işi bitir.',1300);it=true;for(const k in K)K[k]=0;ctx.hazirla();ctx.dur(true);ctx.setYaw(S.yaw);ipucu('<kbd>W</kbd> it <kbd>S</kbd> çek'+(V.yer[0]?'':' <kbd>A</kbd><kbd>D</kbd> yön')+' <kbd>E</kbd> bırak')}
 function birak(){if(ben>=0)return cik();if(!it)return;it=false;ctx.dur(false);hud()}
 // yanındayken ne yapılabilir (Gönen'in yerel koordinatı)
 function adaylar(x,z){const L=[];if(!d||S.v>4||S.v<-4)return L;const [lx,lz]=yerel(),ry=P.y-S.y,mr=(a,y,b)=>{const [q,r]=dunya(a,b);return [q-w.O.x,S.y+y,r-w.O.z]},dk=hypot(max(0,abs(lx)-1),max(0,abs(lz)-2.4));if(abs(ry)>2)return L
  if(!V.ort){if(dk<1.3)L.push({key:'dmOrt',label:'Örtüyü çek',d:dk-.6,ic:'hand',at:mr(0,1.3,0),ar:1.6,act(){iste('ort');bank.play('rpg_cloth1',{vol:.8,rate:.7})}});return L}
  if(saat()-V.ort>1500&&dk<1.25){
   if(lx<0&&lz<.1&&lz>-2.6&&!V.yer[0])L.push({key:'dmSof',label:'Şoför koltuğuna geç',d:dk-.5,ic:'gamepad-2',at:mr(-.95,1.1,-1.1),ar:.8,act:()=>otur(0)})
   if(lx>.2&&lz>-2.4&&lz<1.6){const i=bosK();if(i!==undefined)L.push({key:'dmBin',label:'Dolmuşa bin',d:dk-.5,ic:'person-standing',at:mr(.95,1.1,-.66),ar:.9,act:()=>otur(i)});if(!V.yer[8])L.push({key:'dmAs',label:'Kapıya asıl',d:dk-.2+abs(lz+.66)*.1,ic:'hand',at:mr(.95,1.5,-.2),ar:.5,act:()=>otur(8)})}
   if(lz>1.9){if(!V.mot)L.push({key:'dmIt',label:'İt',d:dk-.55,ic:'hand',at:mr(0,.95,2.5),ar:.9,act:itBasla});const t=[9,10].find(i=>!V.yer[i]&&!hat.dolu(i));if(t)L.push({key:'dmDam',label:'Tavana çık',d:dk-.3,ic:'person-standing',at:mr(.4,1.7,2.4),ar:.6,act:()=>otur(t)})}}
  V.yuk.forEach((q,i)=>{if(q[0])return;const u=hypot(q[1]-x,q[2]-z);if(u<1.5&&yerde[i].visible){const n=YUK[i];L.push({key:'dmYuk'+i,label:n[1]+n[4]+' tavana yükle',d:u-.6,ic:'package',at:[q[1],zemin(q[1],q[2])+.25,q[2]],ar:.5,act(){if(hypot(S.x-q[1],S.z-q[2])>9)return notify('Dolmuşu yaklaştır.',1500);iste('yuk',i)}})}});return L}
 // içerideyken: bakılan boş koltuk ya da inmek
 function icAday(){if(it)return [{key:'dmBirak',label:'Bırak',d:0,ic:'x',act:birak}];const L=[],c=ctx.cam;if(hat.elde)return [{key:'dmUzat',label:'Uzat',d:-2,ic:'hand',act:hat.uzat}];if(ben===0&&V.mot&&!hat.H&&!ctx.gece()&&abs(S.v)<3)L.push({key:'dmHatAc',label:'Hatta çık',d:-1,ic:'map-pin',act:hat.basla});c.getWorldDirection(v4);let b=null;if(iceri||ben>7)for(let i=0;i<8;i++){if(V.yer[i]||hat.dolu(i))continue;d.koltuk(i,v3);v3.y+=.4;const q=v3.sub(c.position),l=q.length();if(l<.5)continue;const a=q.dot(v4)/l;if(a>.93&&(!b||a>b.a))b={a,i}}else if(ben>0&&!V.yer[0])b={i:0}
  if(b)L.push({key:'dmGec',label:b.i?'Bu koltuğa geç':'Şoför koltuğuna geç',d:-1,ic:'person-standing',act:()=>otur(b.i)});if(abs(S.v)<1)L.push({key:'dmIn',label:'İn',d:0,ic:'log-out',act:()=>cik()});return L}
 // ═════ tuşlar
 const TUS={KeyW:'w',ArrowUp:'w',KeyS:'s',ArrowDown:'s',KeyA:'a',ArrowLeft:'a',KeyD:'d',ArrowRight:'d',Space:'el',KeyR:'r'}
 function key(e,dn){if(ben<0&&!it)return false;const c=e.code,t=TUS[c];if(t){e.preventDefault?.();K[t]=dn?1:0;return true}if(!dn)return false
  if(c==='KeyB'){if(!e.repeat)birak();return true}if(it)return /^(Key[QZFJXCGHV]|Shift|Digit)/.test(c)
  if(c==='KeyV'){if(!e.repeat)bakis();return true}if(ben===0&&!e.repeat){if(c==='KeyF'){kapi();return true}if(c==='KeyH'){korna();return true}}
  return /^(Key[QZFJXCGHUIOLN]|Digit|Shift)/.test(c)}
 const bakis=()=>{iceri=!iceri;if(iceri)ctx.setYaw(S.yaw);rayR=4},kapi=()=>{d.kapi(!S.kapiH);bank.play('spray',{vol:.3,rate:1.4})},korna=()=>{if(ben!==0||simdi()-Z.ak<350)return;Z.ak=simdi();olay('kor');hat.korna()}
 // ═════ her kare, hareketten hemen önce: önce araba, sonra içindekiler, sonra kamera
 let hazir=false;function kare(dt){if(!d||!benG()||!w.W.ready||w.W.zone||!fight.hp&&(ben>=0||it)){if(ben>=0)cik(true);if(it)birak();ses(0);hud();return false}
  if((Z.host-=dt)<0){Z.host=1;odaTazele();hostKare()}
  // örtü: çekilene kadar altındaki kasa çizilmez, ayna ve tabela kumaştan taşmaz
  d.kasa.visible=!!V.ort
  if(ort.g.visible){const u=V.ort?kis((saat()-V.ort)/1600,0,1):0;if(u!==ort.an){if(u>0&&ort.an<=0&&u<1)chaos.burst(S.x+w.O.x,.4,S.z+w.O.z,46,{color:'#cbbfa6',s:.14,life:1.7,g:.2,d:2},3,1.4);ort.an=u;ort.t(u)}if(V.ort&&hypot(S.x-BAS.x,S.z-BAS.z)>30&&hypot(P.x-w.O.x-BAS.x,P.z-w.O.z-BAS.z)>40)ort.g.visible=false}
  const yu=yuruten(),bz=yu===me()
  if(bz){if(!hazir){hazir=true;S.uz=null;S.u=0}const dn=V.yer[0]||it||iten()[0]||abs(S.v)>.02||abs(S.altV)>.02;if(dn)simule(dt);const h=abs(S.v)>.03||!!V.yer[0];if(h)Z.dur=1.2;else if(Z.dur>0&&(Z.dur-=dt)<=0)iste('p',d.paket())}
  else{hazir=false;const q=peers().get(yu)?.x?.dp;if(q&&q!==Z.son){Z.son=q;Z.sonT=simdi();d.kur(q)}else if(S.uz&&simdi()-(Z.sonT||0)>900)S.uz.v=0;const y=peers().get(yu)?.x?.dy;if(y)for(let j=0;j<y.length;j+=3){const a=d.yuk.find(a=>a.ad===y[j]);if(a){a.x+=(y[j+1]-a.x)*min(1,dt*10);a.z+=(y[j+2]-a.z)*min(1,dt*10)}}}
  const y0=S.yaw;Z.y0??=y0;const dy=sar(S.yaw-Z.y0);Z.y0=S.yaw
  S.far=ctx.gece()&&V.mot?1:0;if(Z.sars>0){Z.sars-=dt;d.kasa.position.x=sin(simdi()*.09)*.012}else d.kasa.position.x=0
  d.kare(dt);for(const a of d.yuk)if(!a.gel)a.m.visible=false;d.g.updateMatrixWorld(true);hat.kare(dt,V,V.yer[0]===me());ucan(dt);yerlestir(dt,dy);cekil(dt);ses(dt);hud();ekler(dt);return ben>=0||it}
 const yerler=i=>i<8?KOLTUK[i]:i===8?ASKI:DAM[i-9]
 // koltuğun dünyadaki yeri: ayak noktası, yön ve eğim
 function koltuk(i,o={}){if(!d)return null;if(i===ITME){const [x,z]=dunya(0,2.93);return Object.assign(o,{x,z,y:w.W.y(x,z),yaw:S.yaw,rx:0,rz:0})}const q=yerler(i);if(!q)return null;const dam=i>8,y=q[1]-(i===8?0:KAL)+(dam?.02:0);d.kasa.localToWorld(v3.set(q[0],y-.55,q[2]));return Object.assign(o,{x:v3.x,y:v3.y,z:v3.z,yaw:S.yaw+(i===8?pi/2:0),rx:i===8?0:S.bas,rz:i===8?0:S.yun})}
 function yerlestir(dt,dy){const s=cikT>simdi()?-1:+(Object.keys(V.yer).find(k=>V.yer[k]===me())??-1);if(s<0&&cikT&&simdi()>cikT)cikT=0
  if(s!==ben){if(s>=0)girdi(s);else if(ben>=0){ben=0;cik(true)}}
  if(ben<0&&!it)return;if(it){if(V.mot||w.W.zone){birak();return}}const q=koltuk(it?ITME:ben);P.x=q.x;P.y=q.y;P.z=q.z;ctx.poz(q,it?abs(S.v):0)
  const h=ctx.yon();let y=h+dy;if(!iceri&&simdi()-ctx.sonBak()>900&&(abs(S.v)>.8||it))y+=sar(S.yaw-y)*min(1,dt*2.6);ctx.setYaw(y)
  // kapıda ve tavanda tutunmak
  if(ben>7&&(yuv(S.v),abs(S.ax)>(ben===8?7:7.6))){Z.kay+=dt;if(Z.kay>.12&&!Z.u){Z.u=1;bank.play('rpg_cloth1',{vol:.8,rate:1.6})}if(Z.kay>.5){Z.kay=0;Z.u=0;notify('Elin kaydı.',1300);cik(true,-sign(S.ax)||1)}}else{Z.kay=max(0,Z.kay-dt*2);if(!Z.kay)Z.u=0}}
 // yürüyen oyuncu: hızlı araba yana savurur, yavaş araba iter
 function cekil(dt){Z.sav-=dt;const v=S.v;if(ben>=0||it||abs(v)<.4)return;const [lx,lz]=yerel(),ry=P.y-S.y;if(abs(lx)>1.25||abs(lz)>2.75||ry>1.7||ry<-1.5)return;if(abs(v)>3){if(Z.sav>0)return;Z.sav=1.4;const y=sign(lx)||1;ctx.firlat(cos(S.yaw)*y*4.4-sin(S.yaw)*v*.35,3.4,-sin(S.yaw)*y*4.4-cos(S.yaw)*v*.35);bank.play('impact_soft_heavy',{vol:.6})}else{const [x,z]=dunya(lz*lz>4?lx:sign(lx||1)*1.4,lz*lz>4?sign(lz)*2.9:lz);if(ctx.bos(x,z,1)){P.x+=(x-P.x)*min(1,dt*8);P.z+=(z-P.z)*min(1,dt*8)}}}
 function ucan(dt){for(let j=uc.length-1;j>=0;j--){const u=uc[j];u.t+=dt;if(u.gel){const k=min(1,u.t/.75),a=u.gel;if(!d.yuk.includes(a)){u.m.removeFromParent();uc.splice(j,1);continue}d.kasa.localToWorld(v3.set(a.x,RAF[1]-.55,a.z));v3.x-=w.O.x;v3.z-=w.O.z;u.m.position.lerpVectors(u.o,v3,k);u.m.position.y+=1.3*sin(k*pi);u.m.rotation.y+=dt*4;if(k>=1){a.gel=1;u.m.removeFromParent();uc.splice(j,1);const s=max(0,1-hypot(P.x-w.O.x-v3.x,P.z-w.O.z-v3.z)/35);if(s)bank.play('impact_wood_medium',{vol:.6*s});S.altV-=.25}continue}
   const [x,z,y,n]=yolu(...[u.a[0],u.a[1],u.a[2],u.a[3],u.a[4]],u.t);u.m.position.set(x,y,z);if(!n){u.m.rotation.x+=dt*6;u.m.rotation.z+=dt*3}if(n&&!u.n){u.n=1;etki(u.i,v3.set(x+w.O.x,y,z+w.O.z));if(YUK[u.i][0]==='yuk_1')u.t=9}
   if(u.t>4){u.m.removeFromParent();uc.splice(j,1);uygula()}}}
 function ekler(dt){const v=abs(S.v);if((Z.shoo-=dt)<0&&v>2){Z.shoo=.5;w.W.wild?.shoo?.({x:S.x+w.O.x,z:S.z+w.O.z},9)}
  if(S.kay>.3&&v>3){for(const s of [-.8,.8])if(rnd()<dt*30){const [x,z]=dunya(s,AKS);chaos.bits.emit(x,S.y+.08,z,(rnd()-.5),.6+rnd(),(rnd()-.5),{color:'#b9a986',s:.16,life:.9,g:-.3,d:2})}if(simdi()-Z.yuv>220){Z.yuv=simdi();const k=max(0,1-hypot(P.x-S.x-w.O.x,P.z-S.z-w.O.z)/50);if(k)bank.play('slide',{vol:.22*k,rate:.75})}}
  else if(v>5&&rnd()<dt*10&&w.F.rd(S.x,S.z,w.F.OUT)>1){const [x,z]=dunya(rnd()<.5?-.8:.8,AKS+.3);chaos.bits.emit(x,S.y+.06,z,(rnd()-.5)*.6,.4+rnd()*.5,(rnd()-.5)*.6,{color:'#a8977a',s:.13,life:.9,g:-.2,d:2})}
  const ic=ben>=0&&ben<8?1:0;if(Z.isik!==ic){Z.isik=ic;const m=A.govde.material;if(m.map){m.emissiveMap=m.map;m.emissive.set('#ffe9c8');m.emissiveIntensity=ic?.5:0;if(!Z.isikD){Z.isikD=1;m.needsUpdate=true}}}
  w.W.dolmusYer=V.ort?[S.x,S.z]:null;w.W.dolmusKapi=v>.3&&S.x>30&&S.x<64&&S.z>-8&&S.z<14?{x:46,z:4}:null}
 // el fenerinin ışığı geceleyin arabanın önüne geçer: yeni ışık eklenmez, gölgelendiriciler yeniden derlenmez
 function far_(){if(S.far&&ben>=0){const t=w.W.torch;v3.set(S.x-sin(S.yaw)*2.2,S.y+1.1,S.z-cos(S.yaw)*2.2);t.position.copy(v3);t.target.position.set(v3.x-sin(S.yaw)*12,v3.y-1.2,v3.z-cos(S.yaw)*12);t.target.updateMatrixWorld();t.intensity=210*gece.far}}
 // ═════ motor sesi: iki osilatör ve süzgeç
 let M=null;function ses(dt){const ac=ctx.ac();if(!ac)return;const on=dt&&V.mot&&d;if(!M){if(!on)return;const g=ac.createGain(),f=ac.createBiquadFilter(),o=ac.createOscillator(),o2=ac.createOscillator(),t=ac.createGain(),l=ac.createOscillator(),lg=ac.createGain();f.type='lowpass';f.frequency.value=260;o.type='sawtooth';o2.type='square';t.gain.value=.4;l.frequency.value=13;lg.gain.value=.25;g.gain.value=0;const m=ac.createGain();m.gain.value=.75;l.connect(lg).connect(m.gain);o.connect(f);o2.connect(t).connect(f);f.connect(m).connect(g).connect(ac.destination);for(const q of [o,o2,l])q.start();M={g,f,o,o2,l}}
  const t=ac.currentTime,v=on?abs(S.v):0,gz=on&&ben===0&&(K.w||ctx.joy()[1]>.2)?1:0,u=on?hypot(ctx.cam.position.x-S.x-w.O.x,ctx.cam.position.z-S.z-w.O.z):99,k=on?max(0,1-u/60)**2:0,vit=v<4?v/4:v<8.5?.35+(v-4)/7:.5+(v-8.5)/9,f=34+vit*52+gz*7;M.o.frequency.setTargetAtTime(f,t,.08);M.o2.frequency.setTargetAtTime(f*.5,t,.08);M.l.frequency.setTargetAtTime(11+v*2,t,.1);M.f.frequency.setTargetAtTime(210+v*38+gz*160,t,.1);M.g.gain.setTargetAtTime(on?k*(.085+.05*gz+v*.003)*(iceri&&ben>=0?1.1:1):0,t,.12)}
 // ═════ kamera
 const h1=new T.Vector3(),h2=new T.Vector3();function kamera(cam,dt){if(ben<0&&!it||!d)return false;const y=ctx.yon(),e=ctx.egim();cam.rotation.order='YXZ'
  if(iceri&&ben>=0){const q=yerler(ben);d.kasa.localToWorld(h1.set(q[0]+(ben===8?.12:0),q[1]+(ben===8?1.62:.76)-.55,q[2]-.06));cam.position.copy(h1);cam.rotation.set(-e+S.bas*.6*cos(y-S.yaw),y,S.yun*.6*cos(y-S.yaw),'YXZ');const f=72;if(cam.fov!==f){cam.fov=f;cam.updateProjectionMatrix()}return 2}
  const cx=S.x+w.O.x,cz=S.z+w.O.z,cy=S.y+(it?1.5:2.05),R=(it?5.6:7.4)*(cam.aspect<1?1.25:1),ce=cos(e),dx=sin(y)*ce,dz=cos(y)*ce,yy=sin(e)+.1;let r=1.6;for(;r<R;r+=.3)if(w.W.camHit(cx+dx*r,cy+yy*r,cz+dz*r,.25))break;r=max(1.6,min(R,r)-.3);rayR+=(r-rayR)*(r<rayR?1:1-exp(-dt*4));h1.set(cx+dx*rayR,cy+yy*rayR,cz+dz*rayR);const g=w.W.y(h1.x,h1.z)+.35;if(h1.y<g)h1.y=g;if(!Z.kam){Z.kam=1;h2.copy(cam.position)}Z.kg=min(1,(Z.kg||0)+dt/.45);const u=Z.kg*Z.kg*(3-2*Z.kg);cam.position.lerpVectors(h2,h1,u);cam.lookAt(cx,cy+.1,cz);const f=60+min(12,abs(S.v)*.8);if(abs(cam.fov-f)>.05){cam.fov+=(f-cam.fov)*min(1,dt*4);cam.updateProjectionMatrix()}return 2}
 // ═════ ekran: tuş ipucu ve telefonda dört düğme
 const el=(id,h='')=>{const q=document.createElement('div');q.id=id;q.innerHTML=h;document.body.append(q);return q},tus=el('dmTus'),tel=el('dmTel','<button type="button" data-k="el">El freni</button><button type="button" data-k="kapi">Kapı</button><button type="button" data-k="kor">Korna</button><button type="button" data-k="bak">Bakış</button>')
 function ipucu(h,ms=8000){tus.innerHTML=h;tus.className='on';clearTimeout(tus.z);tus.z=setTimeout(()=>tus.className='',ms)}
 tel.onpointerdown=e=>{const k=e.target.dataset?.k;if(!k)return;e.preventDefault();if(k==='el')K.el=1;else if(k==='kapi')kapi();else if(k==='kor')korna();else bakis()};tel.onpointerup=tel.onpointercancel=tel.onpointerleave=()=>K.el=0
 let hc='';function hud(){const on=ben>=0||it,c=on?'dolmusta'+(ben===0?' sofor':''):'';if(c!==hc){hc=c;document.body.classList.toggle('dolmusta',on);document.body.classList.toggle('sofor',ben===0);if(!on){tus.className='';iceri=false;Z.kam=Z.kg=0}}}
 const parca={name:'dolmus',candidates:(x,z)=>ben<0&&!it?adaylar(x,z):[],update(dt_){if(!d)return;far_();gece.ciz(dt_)},
  blocks(x,z,py){if(!d||ben>=0||it||py>S.y+1.9||py<S.y-1.5)return false;const X=x-S.x,Q=z-S.z;if(X*X+Q*Q>9)return false;const s=sin(S.yaw),c=cos(S.yaw);return abs(X*c-Q*s)<1.2&&abs(X*s+Q*c)<2.72}}
 return {hat,gece,kur,kare,kamera,key,adaylar:icAday,birak,korna,koltuk,ITME,Z,K,iste,otur,itBasla,yolaKoy,bakis,kapi,get V(){return V},get d(){return d},get w(){return w},get ben(){return ben},get it(){return it},get iceri(){return iceri},
  get on(){return ben>=0||it},get duruyor(){return ben===8||it},
  poz(){return ben>=0?{s:ben,d:yuv(S.don),k:yuv(S.ax),e:iceri?1:0}:it?{s:ITME,d:0,k:0}:null},
  paket(x){if(!d||!benG())return x;if(ben>=0)x.dl=[ben,yuv(S.don),round(S.ax)];else if(it){x.dl=[ITME,0,0];x.di=[K.w-K.s*.7+kis(ctx.joy()[1],-1,1),K.d-K.a+kis(ctx.joy()[0],-1,1)]}
   if(Z.dur>0&&yuruten()===me()){x.dp=d.paket();const y=[];for(const a of d.yuk)y.push(a.ad,yuv(a.x),yuv(a.z));if(y.length)x.dy=y}return x}}
}
