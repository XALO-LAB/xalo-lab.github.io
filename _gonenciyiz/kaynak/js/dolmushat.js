import * as T from './three.js'
import {loadModel} from './assets.js'
import {KOLTUK,DAM,KAPI,YOLCU_BOY,makeDurak} from './dolmus.js'
// ═══════════════ v63 Dolmuş hattı ═══════════════
// Beş durak, sekiz yolcu, sekiz huy. Kural yalnız şoförde işler; sonuç V.hat içinde oda yöneticisi üzerinden herkese gider.
//   hat {n: tur tohumu, yon: 0 gidiş 1 dönüş, y:[[yolcu, durum, koltuk, huy, kaçırma, iniş s'si]…], sur:[başlangıç anı, korna sayısı]|0, say:[taşınan, memnun, jeton]}
//     durum 0 durakta, 1 dolmuşta, 2 indi, 3 gitti · huy 0 iyi, 1 bozuk, 2 uyandı (öğrenci)
//   olaylar (dmol): soz, boz, para, uzat, kasa, indi, suru, tur, hop
// Yol boyu konum "s": köy yolunun başından metre.
const {sin,cos,atan2,abs,min,max,hypot,sign,round,random:rnd,PI:pi}=Math,kis=(v,a,b)=>min(b,max(a,v)),yum=u=>u*u*(3-2*u)
export const DURAK=[['Park',54,7.2],['Kahve',119.9,-13.6],['Meydan',177.2,-59.2],['Tarla',262.3,-76.9],['Son durak',320.3,-81.4]]
// sekiz yolculuk: kaçıncı uğrakta biner, kaçıncıda iner (0–4 gidiş, 4–8 dönüş); aynı anda en çok üç dört kişi
const PLAN=[[0,2],[0,3],[1,4],[2,4],[4,6],[4,7],[5,8],[6,8]],yeri=i=>i<=4?i:8-i
const AD=['','Nene','Karpuzcu','Öğrenci','Balıkçı','Aşçı','Kemancı','Damat','Çocuk']
const SOZ={bin:['','Yavaş sür yavrum.','Karpuz tavanda, aman!','Uyursam kornaya bas.','Kapıyı kapat, martı var.','Çorba dökülmesin.','Düzgün sür, çalıyorum.','Nikâha geç kaldım!','Kasisten hızlı geç!'],boz:['','Tavuğum!','Karpuzum gitti!','Uyuyakalmışım…','Balığımı kaptı!','Çorba!','Tel koptu!','Geç kaldım…','Yavaştı, küstüm.'],mem:['','Al sana yumurta.','Buyur, bir dilim.','Eyvallah!','Bu balık senin.','Bir kaşık al.','Güzel gittik.','Yetiştik!','Bir daha!']}
const LEZGI=[0,1,4,5,4,1,0,-2,0,1,4,1,0,-2,-4,-2,0,0]
export function makeHat(o){
 const {ctx,iste,olay,yuksuz}=o,{P,bank,chaos,notify,fight}=ctx
 let w=null,d=null,S=null,H=null,A=null,R=null,cum=null,DS=[],KS=[],yol=[],kur_=false,inekler=null,serit=null,sKey='',para=null,eldeki=null,sofT=0,V=null
 const Z={s:0,sev:0,yan:0,hizT:0,kuy:[],bin:0,nota:0,ni:0,gir:0,tel:0,ses:0,bos:0,hazir:false,kas:-1,son:'',yuz:''},k1=new T.Vector3(),k2=new T.Vector3(),k3=new T.Vector3()
 // ═════ yol
 const nok=s=>{let i=1;while(i<R.length-1&&cum[i]<s)i++;const [ax,az]=R[i-1],[bx,bz]=R[i],k=(s-cum[i-1])/(cum[i]-cum[i-1]),l=cum[i]-cum[i-1];return [ax+(bx-ax)*k,az+(bz-az)*k,(bx-ax)/l,(bz-az)/l]}
 const enYakin=(x,z)=>{let b=1e9,s=0;for(let i=1;i<R.length;i++){const [ax,az]=R[i-1],dx=R[i][0]-ax,dz=R[i][1]-az,l=dx*dx+dz*dz,t=kis(((x-ax)*dx+(z-az)*dz)/l,0,1),u=hypot(x-ax-dx*t,z-az-dz*t);if(u<b){b=u;s=cum[i-1]+Math.sqrt(l)*t}}return [s,b]}
 // kasis: yoldan geçen yarım yuvarlak tümsek
 const kasis=(x,z)=>{for(const k of KS){const X=x-k.x,Q=z-k.z;if(X*X+Q*Q>16)continue;const u=X*k.dx+Q*k.dz,v=X*k.dz-Q*k.dx;if(abs(u)<.6&&abs(v)<2.6)return .16*cos(u/.6*pi/2)*min(1,(2.6-abs(v))*4)}return 0}
 // ═════ modeller: tek ağ olan yolcu, birbirine değmeyen parçalarından ayrılır (gövde, kafa, kol, eşya)
 function ayir(g,sec){const p=g.attributes.position,I=g.index.array,ad=new Map(),w_=new Int32Array(p.count),par=[];for(let i=0;i<p.count;i++){const k=round(p.getX(i)*1e4)+','+round(p.getY(i)*1e4)+','+round(p.getZ(i)*1e4);let q=ad.get(k);if(q===undefined){q=par.length;par.push(q);ad.set(k,q)}w_[i]=q}
  const bul=a=>{while(par[a]!==a)a=par[a]=par[par[a]];return a};for(let i=0;i<I.length;i+=3){const a=bul(w_[I[i]]);par[bul(w_[I[i+1]])]=a;par[bul(w_[I[i+2]])]=a}
  const C=new Map();for(let i=0;i<I.length;i+=3){const a=bul(w_[I[i]]);let c=C.get(a);if(!c)C.set(a,c={n:0,a:[9,9,9],b:[-9,-9,-9],i:[]});c.n++;for(let j=0;j<3;j++){const v=I[i+j];c.i.push(v);for(let e=0;e<3;e++){const t=p.array[v*3+e];c.a[e]=min(c.a[e],t);c.b[e]=max(c.b[e],t)}}}
  const G={};for(const c of C.values()){c.m=[0,1,2].map(e=>(c.a[e]+c.b[e])/2);const n=sec(c);(G[n]||=[]).push(...c.i)}
  for(const n in G){const q=new T.BufferGeometry();for(const a in g.attributes)q.setAttribute(a,g.attributes[a]);q.setIndex(G[n]);q.boundingSphere=new T.Sphere(new T.Vector3(0,.4,.1),1);G[n]=q}return G}
 const ESYA={1:c=>c.a[2]>.1&&c.a[1]>.1&&c.b[1]<.52&&c.n!==80,2:c=>c.a[2]>.15&&c.a[1]>.09&&c.b[1]<.56&&c.n!==80,3:c=>c.n===108,4:c=>c.n===108||c.n===640||c.n===116&&c.a[2]>.27,5:c=>(c.n===636||c.n===396||c.n===92&&abs(c.m[0])>.2||c.n===320&&abs(c.m[0])<.02&&c.a[2]>.38&&c.m[1]<.6),6:c=>c.n===46||c.n===76||c.n===320&&(c.b[2]<.45&&c.a[2]>.2),7:c=>c.n===196||c.n===3||c.n===1||c.n===320&&c.a[2]>.2&&c.a[1]>.3&&c.b[1]<.52,8:c=>c.m[0]>.26&&c.b[1]>1}
 const secici=k=>c=>{const kafa=c.m[1]>(k===8?.53:.6)||k===8&&c.a[2]>.13&&c.a[1]>.44;if(ESYA[k](c)){if(k===4&&c.n!==108)return 'balik'+(c.m[0]<-.1?0:c.m[0]>.1?2:1);if(k===5&&c.a[1]>.36)return 'kapak';if(k===6&&c.n===46)return 'tel';if(k===7&&c.n===320)return 'gul'+(abs(round(c.m[0]*50)+round(c.m[2]*31))%5);return 'esya'}
  if(kafa)return 'kafa';if(k!==8&&(c.n===116&&c.a[0]>.05||c.n===80&&c.m[0]>.05&&c.b[1]<.42))return 'kol';return 'govde'}
 function kisi(k,mesh){const g=new T.Group(),q={g,k,p:{},t:0,soz:null},G=ayir(mesh.geometry,secici(k)),mat=mesh.material,piv={kafa:[0,k===8?.45:.55,0],kol:[.19,.44,-.02]};for(const n in G){const b=new T.Group(),m=new T.Mesh(G[n],mat),v=piv[n]||[0,0,0];m.castShadow=m.receiveShadow=true;m.position.set(-v[0],-v[1],-v[2]);b.position.set(...v);b.add(m);b.taban=v;g.add(b);q.p[n]=b}if(k===1){const m=new T.Mesh(new T.SphereGeometry(1,24,16),new T.MeshStandardMaterial({color:'#a877dc',roughness:.9,envMapIntensity:.5}));m.scale.set(.175,.23,.10);m.position.set(0,.24,.135);g.add(m);q.on=m;m.visible=false}g.scale.setScalar(YOLCU_BOY);g.visible=false;return q}
 // konuşma ve durak yazısı: her yolcunun bir levhası var, yalnız yazı değişince çizilir
 function levha(q,t,on='#15161a',ark='#ffffff'){if(q.yazi===t)return;q.yazi=t;let l=q.lev;if(!l){const c=document.createElement('canvas');c.width=640;c.height=128;const x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;l=q.lev=new T.Sprite(new T.SpriteMaterial({map:x,transparent:true,depthWrite:false,fog:false}));l.c=c;l.renderOrder=6;w.B.add(l)}
  l.visible=!!t;if(!t)return;const c=l.c.getContext('2d');c.clearRect(0,0,640,128);let b=58;do c.font=`800 ${b}px Outfit,sans-serif`;while(c.measureText(t).width>570&&(b-=3));const n=c.measureText(t).width+54;c.fillStyle=ark;c.beginPath();c.roundRect(320-n/2,14,n,86,10);c.fill();c.beginPath();c.moveTo(304,98);c.lineTo(336,98);c.lineTo(320,122);c.fill();c.fillStyle=on;c.textAlign='center';c.textBaseline='middle';c.fillText(t,320,60);l.material.map.needsUpdate=true}
 async function kur(W,D,parca){w=W;d=D;S=D.S;A=parca;R=W.F.PATHS.find(p=>p.k==='road').p;cum=[0];for(let i=1;i<R.length;i++)cum.push(cum[i-1]+hypot(R[i][0]-R[i-1][0],R[i][1]-R[i-1][1]))
  DS=DURAK.map(([ad,x,z])=>{for(let r=0;r<14&&W.F.nearSolid(x,z,.5);r++){x+=cos(r*2.4)*.35;z+=sin(r*2.4)*.35}const [s]=enYakin(x,z),n=nok(s),a=atan2(n[0]-x,n[1]-z),g=makeDurak(T,A,ad),y=W.F.ground(x,z);g.position.set(x,y,z);g.rotation.y=a;W.B.add(g);W.F.addSolid(x,z,.1,2.4);W.F.addSolid(x+cos(a)*.8,z-sin(a)*.8,.3,.5);return {ad,x,z,y,a,s}})
  // kasisler
  const c=document.createElement('canvas');c.width=512;c.height=32;const x=c.getContext('2d');for(let i=0;i<8;i++){x.fillStyle=i%2?'#1c1c1e':'#ffc52e';x.fillRect(i*64,0,64,32)}const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const mt=new T.MeshStandardMaterial({map:tx,roughness:.85,envMapIntensity:.4})
  KS=[];for(const s of [DS[1].s+15,DS[2].s-17]){const [X,Q,dx,dz]=nok(s),g=new T.PlaneGeometry(5.2,1.2,20,8),p=g.attributes.position;for(let i=0;i<p.count;i++){const v=p.getX(i),u=p.getY(i),wx=X+dx*u+dz*v,wz=Q+dz*u-dx*v;p.setXYZ(i,wx,W.F.ground(wx,wz)+.012+.16*cos(u/.6*pi/2)*min(1,(2.6-abs(v))*4),wz)}g.computeVertexNormals();if(g.attributes.normal.getY(90)<0){const I=g.index.array;for(let i=0;i<I.length;i+=3){const t=I[i];I[i]=I[i+1];I[i+1]=t}g.computeVertexNormals()}const m=new T.Mesh(g,mt);m.receiveShadow=true;W.B.add(m);KS.push({x:X,z:Q,dx,dz,s})}
  {const g=new T.PlaneGeometry(1,1,3,20);serit=new T.Mesh(g,new T.MeshBasicMaterial({color:'#d4ff1e',transparent:true,opacity:.5,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}));serit.frustumCulled=false;serit.visible=false;W.B.add(serit)}
  const M=await loadModel('dolmus/dolmus_yolcu'),p={},h=new T.Group();h.add(M.scene);ctx.env(h);M.scene.traverse(q=>{if(q.isMesh){p[q.name]=q;q.material.envMapIntensity=.7}})
  para={g:new T.Mesh(p.para_eli.geometry,p.para_eli.material),t:0};para.g.visible=false;d.kasa.add(para.g);yol=[null];for(let k=1;k<9;k++){yol.push(kisi(k,p['yolcu_'+k]));await new Promise(r=>setTimeout(r,0))}
  kur_=true;if(H){const h=H;H=null;esitle(h)}}
 const bul=k=>H?.y.findIndex(q=>q[0]===k)??-1
 // ═════ durum: gelen kayıt ile eldeki karşılaştırılır, fark canlandırılır
 function esitle(h){const e=H;H=h?{...h,y:h.y.map(q=>[...q]),say:[...h.say]}:null;if(!kur_)return;const yeni=!e||!h||e.n!==h.n
  if(!h){for(const q of yol)if(q){if(q.g.visible&&e)q.git=q.git||{t:0,o:null};else gizle(q)}para.g.visible=false;eldeki=null;Z.kuy=[];return}
  if(yeni){inekYukle();Z.kuy=[];Z.kas=-1}
  h.y.forEach((q,i)=>{const [k,dr,kol,huy]=q,o=e&&!yeni?e.y[i]:null,a=yol[k];if(!o||o[1]!==dr){if(dr===0){sifir(a);a.i=i}else if(dr===1){if(!o)sifir(a);a.i=i;a.git=null;if(o)a.gel={t:0};durakYeri(i,a.o||=new T.Vector3())}else if(dr===2&&o){a.git={t:0,b:null}}else gizle(a)}a.kol=kol;a.huy=huy})}
 function sifir(a){a.git=a.gel=null;a.huy=0;a.bozT=9;a.g.scale.setScalar(YOLCU_BOY);for(const n in a.p){a.p[n].visible=true;a.p[n].position.set(...a.p[n].taban);a.p[n].rotation.set(0,0,0);a.p[n].scale.setScalar(1)}a.sozT=0;a.ph=rnd()*9}
 function gizle(a){if(!a)return;a.g.visible=false;a.git=a.gel=null;if(a.lev)a.lev.visible=false;a.yazi=''}
 const durakYeri=(i,v)=>{const D=DS[yeri(PLAN[i][0])],n=i%2,b=.42+n*.64;return v.set(D.x+cos(D.a)*b,D.y+.47,D.z-sin(D.a)*b)}
 const aktif=i=>H&&H.y[i][1]===0&&(H.yon?PLAN[i][0]>=4:PLAN[i][0]<=4)
 // ═════ şoförün hesabı
 const dolu=i=>!!H&&H.y.some(q=>q[1]===1&&q[2]===i)
 const bosKoltuk=()=>[1,3,2,4,5,6,7,9,10].find(i=>!V.yer[i]&&!dolu(i))
 let kirli=0;const yaz=()=>{kirli=0;iste('hat',{...H,y:H.y.map(q=>[...q]),say:[...H.say],s:++Z.sira})};Z.sira=1
 function basla(){if(!kur_)return notify('Yolcular hazırlanıyor.',1200);if(ctx.gece())return notify('Hat sabah açılır.',1600);const n=1+(rnd()*1e6|0);let L;do{L=[1,2,3,4,5,6,7,8].sort(()=>rnd()-.5)}while([3,4].includes(L.indexOf(8)))
  esitle({n,yon:0,y:L.map((k,i)=>[k,0,0,0,0,round(DS[yeri(PLAN[i][1])].s)]),sur:0,say:[0,0,0]});Z.sr=rnd()<.8?1:0;yaz();olay('hop',n)}
 function boz(k){const i=bul(k);if(i<0||H.y[i][1]!==1||H.y[i][3]===1)return;H.y[i][3]=1;yol[k].huy=1;kirli=1;olay('boz',k)}
 function sofor(dt){const [s,yan]=enYakin(S.x,S.z);Z.s=s;Z.yan=yan;const v=abs(S.v),duruyor=v<.3&&S.kapiH;sofT+=dt
  // huylar
  const su=(n,c,t)=>{Z[n]=c?(Z[n]||0)+dt:0;return Z[n]>t};if(su('b1',S.az<-6,.32))boz(1);if(su('b5',abs(S.ax)>5,.22))boz(5);if(su('b4',S.kapiH&&v>2.2,1.1))boz(4)
  if(abs(S.az)>5.6&&v>2&&!Z.sars){Z.sars=1;Z.tel++}else if(abs(S.az)<1.5)Z.sars=0;if(bul(6)<0||H.y[bul(6)][1]!==1)Z.tel=0;else if(Z.tel>3)boz(6)
  {const i=bul(7);if(i>=0&&H.y[i][1]===1&&!H.y[i][3]){Z.damat=(Z.damat??sure(i))-dt;if(Z.damat<0)boz(7)}else Z.damat=undefined}
  const kn=KS.findIndex(k=>hypot(k.x-S.x+sin(S.yaw)*1.48,k.z-S.z+cos(S.yaw)*1.48)<.8);if(kn>=0&&kn!==Z.kas&&v>.6){const i=bul(8);if(i>=0&&H.y[i][1]===1&&!H.y[i][3])v>5.5?olay('soz',8,'Bir daha!'):boz(8)}Z.kas=kn
  // koltuğu kapılan yolcu kalkıp başka yere geçer
  for(const q of H.y)if(q[1]===1&&V.yer[q[2]]){const b=bosKoltuk();if(b){q[2]=b;yol[q[0]].kol=b;kirli=1}}
  // inecekler
  H.y.forEach((q,i)=>{if(q[1]!==1)return;const u=abs(s-q[5]),a=yol[q[0]];if(u<40&&!a.ist&&!a.gel){a.ist=1;if(q[0]!==3)olay('soz',q[0],'Müsait bir yerde!')}if(u<8)a.yak=1
   if(u<5.5&&yan<6&&duruyor&&!a.gel&&Z.bin<=0){if(q[0]===3&&q[3]===0){if(!a.uy){a.uy=1;olay('soz',3,'Zzz…')}return}
    Z.bin=.7;q[1]=2;const mem=q[3]!==1,n=(mem?10:0)>>(q[4]?1:0);H.say[0]++;if(mem)H.say[1]++;H.say[2]+=n;a.ist=a.yak=a.uy=0;a.git={t:0};kirli=1;olay('indi',q[0],n,mem?1:0);return}
   if(a.yak&&u>14){const y=sign(s-q[5]);a.yak=a.ist=a.uy=0;q[4]++;q[5]=round(q[5]+y*30);if(q[5]>DS[4].s||q[5]<DS[0].s)q[5]=round(q[5]-y*60);if(q[0]===3&&!q[3])boz(3);else olay('soz',q[0],'Geçtik! Dur!');kirli=1}})
  // binecekler
  Z.bin-=dt;if(duruyor&&Z.bin<=0)for(let i=0;i<8;i++){if(!aktif(i))continue;const D=DS[yeri(PLAN[i][0])];if(hypot(D.x-S.x,D.z-S.z)>7.5||H.y.filter(q=>q[1]===1).length>3)continue;const b=bosKoltuk();if(!b)break;const q=H.y[i],a=yol[q[0]];Z.bin=.8;q[1]=1;q[2]=b;a.kol=b;a.i=i;a.ist=a.yak=a.uy=0;a.gel={t:0};durakYeri(i,a.o||=new T.Vector3());kirli=1;olay('soz',q[0],SOZ.bin[q[0]]);Z.kuy.push(q[0]);if(q[0]===2)o.karpuz(D.x,D.z);if(q[0]===7)Z.damat=sure(i);break}
  // yön, tur sonu
  if(!H.yon&&(s>DS[4].s-4&&yan<14||H.y.some((q,i)=>q[1]===1&&PLAN[i][0]===4))){H.yon=1;H.y.forEach((q,i)=>{if(q[1]===0&&PLAN[i][0]<4){q[1]=3;gizle(yol[q[0]])}else if(q[1]===0&&PLAN[i][0]>4){sifir(yol[q[0]]);yol[q[0]].i=i}});kirli=1}
  if(H.yon&&s<DS[0].s+9&&v<1.5&&!H.y.some(q=>q[1]===1)&&!H.y.some((q,i)=>aktif(i)&&false)){const y=H.say;olay('tur',...y);esitle(null);iste('hat',null);return}
  // sürü: gidişte Meydan ile Tarla arasında, dolmuş 45 m kala yola çıkar
  if(Z.sr&&!H.yon&&!H.sur&&s>suruS()-46&&s<suruS()-20){H.sur=[o.saat(),0];kirli=1;olay('suru')}
  if(H.sur&&inekler){const t=suruT();if(t<SURE)for(let i=0;i<inekler.length;i++){const q=inekYer(i,t);if(hypot(q[0]-S.x+sin(S.yaw)*1.7,q[1]-S.z+cos(S.yaw)*1.7)<1.7){const X=S.x-q[0],Q=S.z-q[1],l=hypot(X,Q)||1,g=d.carp(X/l,Q/l);S.x+=X/l*.06;S.z+=Q/l*.06;if(g>.8&&sofT-(Z.moo||-9)>1.5){Z.moo=sofT;olay('moo')}}}}
  paraYuru(dt);if(kirli)yaz()}
 const sure=i=>abs(DS[yeri(PLAN[i][1])].s-DS[yeri(PLAN[i][0])].s)/6+16
 // para: yolcudan şoföre, aradaki oyuncuların elinden
 function paraYuru(dt){if(!Z.pa){const k=Z.kuy[0];if(k===undefined)return;const i=bul(k);if(i<0||H.y[i][1]!==1){Z.kuy.shift();return}if(yol[k].gel)return;Z.kuy.shift();const q=H.y[i][2],z=n=>n>8?DAM[n-9][2]:KOLTUK[n][2],L=[1,2,3,4,5,6,7].filter(n=>V.yer[n]&&z(n)<z(q)-.1).sort((a,b)=>z(b)-z(a));Z.pa={k,L:[...L,0],t:0,n:0};olay('para',k,q,Z.pa.L[0]);return}
  const a=Z.pa;a.t+=dt;if(a.t<.55)return;const el=a.L[a.n];if(el&&a.t<4.5&&!a.uz)return;a.uz=0;a.t=0;if(el===0){Z.pa=null;H.say[2]+=5;kirli=1;olay('kasa',a.k,5)}else{a.n++;olay('para',a.k,el,a.L[a.n])}}
 // ═════ sürü
 const SURE=17,suruS=()=>(DS[2].s+DS[3].s)/2,suruT=()=>H?.sur?(o.saat()-H.sur[0])/1000+H.sur[1]*1.6:99
 const inekYer=(i,t)=>{const n=nok(suruS()+[-1.2,1.5,.2,3][i]),u=-9+max(0,t-i*1.3)*1.35;return [n[0]+n[3]*u,n[1]-n[2]*u,atan2(n[3],-n[2]),u<9.5]}
 async function inekYukle(){if(inekler||Z.iy)return;Z.iy=1;const L=[];for(let i=0;i<4;i++){const m=await loadModel('Cow');if(!m)return;const g=new T.Group();let sk;m.scene.traverse(n=>{if(n.isSkinnedMesh){sk=n;n.castShadow=n.receiveShadow=true;n.frustumCulled=false;n.material=n.material.clone();n.material.metalness=0;n.material.roughness=.9;if(i%2)n.material.color?.multiplyScalar(.72)}});g.add(m.scene);g.updateMatrixWorld(true);sk.skeleton.update();sk.computeBoundingBox();const b=sk.boundingBox.clone().applyMatrix4(sk.matrixWorld),k=[1.62,1.5,1.05,1.58][i]/(b.max.y-b.min.y);m.scene.scale.multiplyScalar(k);m.scene.position.y=-b.min.y*k;const mix=new T.AnimationMixer(m.scene),c=m.animations.find(a=>a.name==='Walk')||m.animations[0];mix.clipAction(c).play();mix.update(i*.37);g.visible=false;w.B.add(g);L.push({g,mix})}inekler=L}
 // ═════ olaylar, herkeste
 const icinde=()=>o.ben()>=0,yakin=()=>max(0,1-hypot(P.x-S.x-w.O.x,P.z-S.z-w.O.z)/40)
 function soyle(k,t,ms=2300){const a=yol[k];if(!a)return;a.soz=t;a.sozT=ms/1000;const v=yakin();if(v)for(let i=0;i<3;i++)ctx.ton({f:[0,430,190,240,170,210,200,260,560][k]*(1+rnd()*.35),d:.07,v:.05*v,type:'triangle',delay:i*.09})}
 function goster(q){const [t,k,n,m]=q;if(!kur_)return;const a=yol[k],v=yakin(),c=(x,g,r)=>v&&bank.play(x,{vol:g*v,...r})
  if(t==='soz')soyle(k,n);else if(t==='boz'){a.huy=1;a.bozT=0;soyle(k,SOZ.boz[k],2800);const p=a.g.getWorldPosition(k1),b=(col,N,s,g=6)=>chaos.burst(p.x,p.y+.5,p.z,N,{color:col,s,life:1.2,g,d:1.5},1.6,1.8);if(k===1){b('#fff7e6',22,.05,1.2);if(v)for(let i=0;i<4;i++)ctx.ton({f:620+rnd()*220,to:380,d:.11,v:.06*v,type:'sawtooth',delay:i*.15})}else if(k===4){marti_();b('#f4f8fa',14,.05,1.5)}else if(k===5){b('#f2a23a',26,.05);c('watersplash',.5,{rate:1.5});if(icinde())bugu()}else if(k===6){c('impact_metal_light',.5,{rate:2.2});if(v)ctx.ton({f:880,to:180,d:.3,v:.1*v,type:'sawtooth'})}else if(k===7)b('#ff8fb1',20,.05,1.4)}
  else if(t==='para'){para.k=k;para.a=n;para.b=m;para.t=0;para.g.visible=true;eldeki=null;c('rpg_cloth1',.35,{rate:1.7})}
  else if(t==='uzat'){if(Z.pa)Z.pa.uz=1}
  else if(t==='kasa'){para.g.visible=false;eldeki=null;c('coins',.6);if(!bank.has?.('coins')&&v)ctx.ton({f:1320,to:1760,d:.16,v:.07*v,type:'sine'});kazan(n)}
  else if(t==='indi'){if(m){soyle(k,SOZ.mem[k],3000);ikram(k)}kazan(n+(m&&k===1?2:0));c('jingles_NES11',m?.3:0)}
  else if(t==='suru'){if(v)bank.play('moo',{vol:.6*v})}else if(t==='moo'){if(v)bank.play('moo',{vol:.8*v,rate:1.15})}
  else if(t==='hop'){if(v){for(let i=0;i<3;i++)ctx.ton({f:[523,659,784][i],d:.16,v:.07*v,type:'triangle',delay:i*.12})}if(icinde())notify('Hat açıldı. Durakta dur, kapıyı aç.',2800)}
  else if(t==='tur'){if(icinde())notify(`Tur bitti: ${k} yolcu, ${n} memnun, ${m} jeton.`,4600);if(v)for(let i=0;i<5;i++)ctx.ton({f:[523,659,784,1046,1318][i],d:.2,v:.08*v,type:'triangle',delay:i*.1})}}
 function kazan(n){if(!n||!icinde())return;ctx.para(n);const e=document.createElement('b');e.className='dmPara';e.textContent='+'+n;document.body.append(e);setTimeout(()=>e.remove(),1300)}
 function ikram(k){const p=yol[k].g.getWorldPosition(k1),b=(col,N)=>chaos.burst(p.x,p.y+.9,p.z,N,{color:col,s:.06,life:1.6,g:4,d:1.5},2.4,3.4);if(k===7||k===8)for(const c of ['#ff4f6d','#ffd23a','#39c1ff','#7ee06a'])b(c,k===7?16:7);else if(k===2)b('#e8293f',18)
  if(!icinde())return;if((k===2||k===5)&&fight.hp>0){fight.hp=min(100,fight.hp+25);bank.play('bite',{vol:.4})}if(k===4&&o.ben()===0)ctx.ver('uskumru')}
 let mr=null;function marti_(){if(!mr){mr={g:ctx.marti(),t:9};mr.g.traverse(q=>{q.visible=true});d.kasa.add(mr.g)}mr.t=0;mr.g.visible=true;const v=yakin();if(v)bank.play('gulls',{vol:.4*v})}
 // ═════ canlandırma, her kare
 const koltukYeri=(i,v)=>{const q=i>8?DAM[i-9]:KOLTUK[i];return v.set(q[0],q[1]-.55+(i>8?.02:0),q[2])}
 function zipla(v,a,b,u,h){v.lerpVectors(a,b,u);v.y+=h*4*u*(1-u)}
 const yerel=v=>{v.x-=w.O.x;v.z-=w.O.z;return v},kapiD=(v,dx=0)=>yerel(d.kasa.localToWorld(v.set(KAPI[0]+dx,.35-.55,KAPI[2])))
 function kisiKare(a,dt){const q=H?.y[a.i],g=a.g,p=a.p,t=(a.t+=dt),dr=a.git?2:q&&q[0]===a.k?q[1]:-1;let ic=false
  if(a.git){const u=a.git;u.t+=dt;const N=.42;if(!u.b){kapiD(u.b=new T.Vector3(),.75);u.b.y=w.F.ground(u.b.x,u.b.z)+.36;const D=DS.reduce((m,e)=>hypot(e.x-u.b.x,e.z-u.b.z)<hypot(m.x-u.b.x,m.z-u.b.z)?e:m,DS[0]);const y=S.yaw-pi/2+(a.i%2?.55:-.55);u.dx=-sin(y);u.dz=-cos(y);if(g.parent===d.kasa){yerel(g.getWorldPosition(u.a=new T.Vector3()))}else u.a=g.position.clone();w.B.add(g)}
   if(u.t<N)zipla(g.position,u.a,u.b,u.t/N,.35);else{const m=(u.t-N)/.42,x=u.b.x+u.dx*m*1.1,z=u.b.z+u.dz*m*1.1;g.position.set(x,w.F.ground(x,z)+.36+abs(sin(m*pi))*.3,z)}g.rotation.set(0,atan2(u.dx,u.dz),0);const k=kis((3.2-u.t)/.4,0,1);g.scale.setScalar(YOLCU_BOY*k);g.visible=true;if(p.kol)p.kol.rotation.x=-1.9+sin(t*11)*.3;if(k<=0){a.git=null;gizle(a);return}}
  else if(dr===0){if(!aktif(a.i)){if(g.visible)gizle(a);return}const D=DS[yeri(PLAN[a.i][0])];if(g.parent!==w.B)w.B.add(g);durakYeri(a.i,g.position);const u=hypot(S.x-D.x,S.z-D.z),gz=u<45&&V.yer[0];g.position.y+=gz?abs(sin(t*6+a.ph))*.09:0;g.rotation.set(0,D.a,0);g.visible=hypot(P.x-w.O.x-D.x,P.z-w.O.z-D.z)<120;if(p.kol){p.kol.rotation.x=gz?-2.1+sin(t*9+a.ph)*.35:0}}
  else if(dr===1){ic=true;g.visible=true;const K=koltukYeri(a.kol,k2);if(a.gel){const u=a.gel;u.t+=dt;if(g.parent!==w.B)w.B.add(g);const N=.45;kapiD(k3);yerel(K.copy(d.kasa.localToWorld(koltukYeri(a.kol,k2))));const D=DS[yeri(PLAN[a.i][0])],sol=(D.x-S.x)*cos(S.yaw)-(D.z-S.z)*sin(S.yaw)<0,L=[a.o];if(sol){const s=sin(S.yaw),c=cos(S.yaw),m=lz=>new T.Vector3(S.x+lz[0]*c+lz[1]*s,0,S.z-lz[0]*s+lz[1]*c);for(const e of [[-1.5,-3.3],[1.5,-3.1]]){const v=m(e);v.y=w.F.ground(v.x,v.z)+.36;L.push(v)}}L.push(k3,K);const n=min(L.length-2,Math.floor(u.t/N)),f=kis(u.t/N-n,0,1);zipla(g.position,L[n],L[n+1],f,n===L.length-2?.12:.42);const e=L[n+1],b=L[n];g.rotation.set(0,n===L.length-2?S.yaw+pi:atan2(e.x-b.x,e.z-b.z),0);if(p.kol)p.kol.rotation.x=0;if(u.t>=N*(L.length-1)){a.gel=null;if(yakin())bank.play('rpg_cloth1',{vol:.4*yakin()})}}
   if(!a.gel){if(g.parent!==d.kasa)d.kasa.add(g);g.position.copy(koltukYeri(a.kol,k2));g.position.y+=kis(-S.altV*.03,-.02,.06);g.rotation.set(kis(-S.az*.012,-.1,.1),pi,kis(S.ax*.02,-.17,.17));if(p.kol)p.kol.rotation.x=a.bozT<1.3?-2.4+sin(t*16)*.4:0}}
  else{if(g.visible)gizle(a);return}
  // içeride oturanın gölgesi zaten tavanın gölgesinde kalır
  {const g_=!(ic&&!a.gel&&a.kol<9);if(a.golge!==g_){a.golge=g_;g.traverse(m=>{if(m.isMesh)m.castShadow=g_})}}
  // kafa: yola ve sarsıntıya uyar; bozulunca iki yana sallanır, sonra düşer
  a.bozT=(a.bozT??9)+dt;const h=p.kafa;if(h){let rx=sin(t*1.3+a.ph)*.03,ry=sin(t*.7+a.ph*2)*.22,rz=0;if(ic&&!a.gel){rx+=kis(S.az*.02,-.2,.2);rz=kis(S.ax*.03,-.25,.25)}if(a.k===3&&ic&&a.huy===0){rx=.42+sin(t*1.5)*.10;ry=.1;rz=.14}if(a.bozT<1.3)ry=sin(a.bozT*16)*.5;else if(a.huy===1){rx+=.22;ry*=.4}h.rotation.set(rx,ry,rz)}
  if(a.k===1&&p.esya){const u=a.bozT,e=p.esya;if(ic&&!a.gel&&u<4&&a.huy===1){a.on.visible=true;const f=u<.7?yum(u/.7):u<3.2?1:1-yum((u-3.2)/.8);koltukYeri(0,k1).add(k2.set(0,.78,-.02));g.updateMatrix();k3.copy(k1).applyMatrix4(k0.copy(g.matrix).invert());e.position.set(k3.x*f,k3.y*f+sin(f*pi)*.25-.12*f,(k3.z-.2)*f);e.rotation.z=sin(u*22)*.12*(f>.98?.4:1)}else{a.on.visible=false;e.position.set(0,abs(sin(t*5))*.006,0);e.rotation.set(0,0,0)}}
  else if(a.k===4)for(let i=0;i<3;i++){const b=p['balik'+i];if(b){b.visible=!(a.huy===1&&i===1&&a.bozT>.7);b.rotation.x=sin(t*9+i*2)*.02}}
  else if(a.k===5&&p.kapak){const u=a.bozT;p.kapak.position.y=(a.huy===1&&u<1?abs(sin(u*9))*.22*(1-u):0)+(ic?min(.03,abs(S.ax)*.004)*abs(sin(t*18)):0)}
  else if(a.k===6){if(p.tel)p.tel.visible=a.huy!==1;if(p.kol)p.kol.rotation.y=ic&&a.huy!==1?sin(t*(5+abs(S.v)))*.10:0}
  else if(a.k===7)for(let i=0;i<5;i++){const b=p['gul'+i];if(b)b.visible=!(a.huy===1&&i<4&&a.bozT>.3+i*.35)}
  else if(a.k===8&&p.esya){const e=p.esya;e.rotation.z=(ic?-S.ax*.03:0)+sin(t*1.6)*.05;e.scale.y=a.huy===1?max(.72,1-a.bozT*.3):1;e.position.y=a.huy===1?(1-e.scale.y)*.7:0}
  // yazı
  a.sozT-=dt;const l=a.sozT>0?a.soz:dr===0?DS[yeri(PLAN[a.i][1])].ad:'';levha(a,l,a.sozT>0?'#15161a':'#15161a',a.sozT>0?'#ffffff':'#ffc93a');if(a.lev){g.getWorldPosition(k1);const u=ctx.cam.position.distanceTo(k1);a.lev.visible=!!l&&g.visible&&u<60;const b=kis(u*.24,.8,6);a.lev.scale.set(b,b/5,1);yerel(a.lev.position.copy(k1));a.lev.position.y+=(a.k===8&&!ic?1.35:1.12)+b*.08}}
 const k0=new T.Matrix4()
 function kare(dt,v,sof){V=v;if(!kur_)return;if(H&&sof&&V.mot)sofor(dt);else if(H){[Z.s,Z.yan]=enYakin(S.x,S.z);Z.pa=null}
  for(let k=1;k<9;k++){const a=yol[k];if(a.g.visible||H||a.git)kisiKare(a,dt)}
  if(para.g.visible){para.t+=dt;const f=kis(para.t/.5,0,1),e=yum(f),at=(i,v)=>koltukYeri(i,v).add(k3.set(i?.16:.3,i?.42:.5,i?-.42:-.1));at(para.a,k1);at(para.b,k2);para.g.position.lerpVectors(k1,k2,e);para.g.position.y+=.22*sin(e*pi);para.g.rotation.set(-.3,pi,sin(para.t*5)*.05);const ben=para.b&&V.yer[para.b]===o.me()&&f>=1;eldeki=ben?para.k:null;para.g.scale.setScalar(ben?1.25+sin(para.t*8)*.12:1);if(para.t>6)para.g.visible=false}
  if(mr&&mr.t<2.2){mr.t+=dt;const i=bul(4),u=mr.t/2.2;if(i>=0)koltukYeri(H.y[i][2],k2).add(k3.set(0,.75,-.35));const f=u<.4?yum(u/.4):1-yum((u-.4)/.6);k1.set(5,3.2,u<.4?-4:6);mr.g.position.lerpVectors(k1,k2,f);mr.g.rotation.y=u<.4?-1.2:2.4;const q=sin(mr.t*24)*.7;if(mr.g.children[1])mr.g.children[1].rotation.z=q;if(mr.g.children[2])mr.g.children[2].rotation.z=-q;if(mr.t>=2.2)mr.g.visible=false}
  if(inekler){const t=suruT();inekler.forEach((q,i)=>{const [x,z,y,on]=t<SURE+6?inekYer(i,t):[0,0,0,false];q.g.visible=on&&H!=null;if(!q.g.visible)return;q.g.position.set(x,w.H.floorY(x,z),z);q.g.rotation.y=y;q.mix.update(dt*(t-i*1.3>0?1.25:.0))})}
  seritKare(dt);{const y=Z.h?.ad||'Gönen';if(y!==Z.ic){Z.ic=y;d.ictabela(y)}}turku(dt);ekran(dt)}
 // durulacak yer: yolun üstünde 10 m ışıklı şerit
 function hedef(){if(!H)return null;let b=null;const ek=(s,ad)=>{const y=H.yon?-1:1,u=(s-Z.s)*y;if(u<-9)return;if(!b||u<b.u)b={s,ad,u:max(0,u)}};H.y.forEach((q,i)=>{if(q[1]===1){const D=DS.find(e=>abs(e.s-q[5])<2);ek(q[5],D?D.ad:'İnecek var')}else if(aktif(i)){const D=DS[yeri(PLAN[i][0])];ek(D.s,D.ad)}});if(!b){H.y.forEach(q=>{if(q[1]===1){const u=abs(q[5]-Z.s);if(!b||u<b.u)b={s:q[5],ad:'İnecek arkada',u}}});b||=(D=>({s:D.s,ad:D.ad,u:abs(D.s-Z.s)}))(DS[H.yon?0:4])}return b}
 function seritKare(){const h=Z.h=hedef();serit.visible=!!h&&abs(h.s-Z.s)<75;if(!serit.visible)return;const k=''+round(h.s);if(k!==sKey){sKey=k;const p=serit.geometry.attributes.position;for(let i=0;i<p.count;i++){const r=Math.floor(i/4),c=i%4,n=nok(h.s-5+r*.5),v=(c/3-.5)*3.6,x=n[0]+n[3]*v,z=n[1]-n[2]*v;p.setXYZ(i,x,w.F.ground(x,z)+.04,z)}p.needsUpdate=true}serit.material.opacity=.24+.10*sin(performance.now()*.005)}
 function turku(dt){const i=H?bul(6):-1;if(i<0||H.y[i][1]!==1||yol[6].gel||yol[6].huy===1)return;const v=yakin();if(!v||(Z.nota-=dt)>0)return;const h=kis(.34-abs(S.v)*.017,.12,.34);Z.nota=h;const n=LEZGI[Z.ni++%LEZGI.length];ctx.ton({f:440*2**(n/12),d:h*1.25,v:.045*v,type:'sawtooth'})}
 // ═════ ekran
 const el=document.createElement('div');el.id='dmHat';el.innerHTML='<b></b><span></span>';document.body.append(el);const eb=el.firstChild,es=el.lastChild,bg=document.createElement('div');bg.id='dmBugu';document.body.append(bg)
 const bugu=()=>{bg.className='on';clearTimeout(bg.z);bg.z=setTimeout(()=>bg.className='',1900)}
 function ekran(dt){const on=!!H&&icinde();if(on!==Z.on){Z.on=on;el.className=on?'on':'';Z.son=Z.yuz=''}if(!on)return;const h=Z.h,t=h?h.ad+(h.u>8?' '+(h.u<30?round(h.u/5)*5:round(h.u/10)*10)+' m':''):'';if(t!==Z.son)eb.textContent=Z.son=t
  const L=H.y.filter(q=>q[1]===1),y=L.map(q=>q[0]+':'+(yol[q[0]].huy===1?1:0)).join();if(y!==Z.yuz){Z.yuz=y;for(const q of [...es.children])if(!L.some(e=>e[0]==q.dataset.k))q.remove();for(const e of L){let q=es.querySelector(`[data-k="${e[0]}"]`);if(!q){q=document.createElement('i');q.dataset.k=e[0];q.title=AD[e[0]];q.style.backgroundImage=`url(${ctx.yuz(e[0])})`;es.append(q)}q.className=yol[e[0]].huy===1?'boz':''}}}
 return {kur,kare,esitle,goster,kasis,dolu,basla,
  korna(){if(!H)return;const i=bul(3);if(i>=0&&H.y[i][1]===1&&H.y[i][3]===0&&abs(Z.s-H.y[i][5])<16&&!yol[3].gel){H.y[i][3]=2;yol[3].huy=2;kirli=1;olay('soz',3,'Uyandım!')}if(H.sur&&suruT()<SURE&&H.sur[1]<3){H.sur[1]++;kirli=1}},
  karpuzDustu(){if(H)boz(2)},uzat(){if(eldeki!=null){eldeki=null;olay('uzat')}},get elde(){return eldeki!=null},get H(){return H},get Z(){return Z},get yol(){return yol},get DS(){return DS},get KS(){return KS},nok,get hazir(){return kur_}}}
