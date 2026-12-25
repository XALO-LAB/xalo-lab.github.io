import * as T from './three.js'
import {mergeGeometries} from './BufferGeometryUtils.js'
// ═══════════════ v27 kanat: yelken kanat modeli ve uçuş ═══════════════
// Hız yüksekliğe, yükseklik hıza döner. W burun aşağı, S yukarı, A/D yatış, Boşluk fren. Oyuncunun P noktası karnının altıdır, iniş zemini doğrudan görür.
const {sin,cos,atan,atan2,hypot,abs,min,max,sign,PI:pi,exp,tan}=Math,G=9.81,V=T.Vector3
const wrap=a=>atan2(sin(a),cos(a)),yak=(a,b,k)=>a+(b-a)*k,X=new V(1,0,0),Z=new V(0,0,1)
export const TRIM=-atan(1/9),HIZ={ust:32,rahat:14,stol:8}
export const BAR={y:-1.24,z:-.6} // tutma çubuğu, askıya göre
export const KY=1.75 // askı noktasının P'ye yüksekliği
// ── model: burun −z, asılma noktası (0,KY,0)
let ORT=null
function ortak(){
 if(ORT)return ORT
 const boru=(a,b,r,n=7)=>{const A=new V(...a),B=new V(...b),d=B.clone().sub(A),g=new T.CylinderGeometry(r,r,d.length(),n);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),d.normalize()));g.translate((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2);return g}
 const B=[0,0,-1.55],U=[4.55,.16,.95],K=[0,.02,1.35],k=s=>[s*U[0],U[1],U[2]],bar=[[-.5,BAR.y,BAR.z],[.5,BAR.y,BAR.z]]
 const cat=mergeGeometries([boru(B,k(1),.026),boru(B,k(-1),.026),boru(B,K,.024),boru([-2.35,.09,-.24],[2.35,.09,-.24],.022),boru(bar[0],bar[1],.017,10),boru(bar[0],[0,-.02,-.22],.016),boru(bar[1],[0,-.02,-.22],.016)])
 const tel=mergeGeometries([...[1,-1].flatMap(s=>[boru(bar[s>0?1:0],[s*2.35,.08,-.24],.004,4),boru(bar[s>0?1:0],B,.004,4),boru(bar[s>0?1:0],K,.004,4)])])
 // bez: iki yarım, kaburgalar arasında kabarık, arka kenarı oymalı
 const N=22,M=8,p=[],uv=[],ix=[],yer=[]
 for(let i=-N;i<=N;i++){const s=i/N,a=abs(s),on=new V(a*U[0]*sign(s),U[1]*a,-1.55+(U[2]+1.55)*a),ar=new V(a*U[0]*.985*sign(s),U[1]*a,yak(1.35,1.12,a)-.42*sin(a*pi)*(1-a*.2))
  for(let j=0;j<=M;j++){const t=j/M,q=on.clone().lerp(ar,t),kab=sin(t*pi*.92)**.8*(.30-.16*a)*(1-.25*abs(sin(a*pi*7)));q.y+=kab;p.push(q.x,q.y,q.z);uv.push(.5+s*.5,1-(q.z+1.55)/2.95);yer.push(a,t)}}
 for(let i=0;i<2*N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b=a+M+1;ix.push(a,a+1,b,b,a+1,b+1)}
 const bez=new T.BufferGeometry();bez.setAttribute('position',new T.Float32BufferAttribute(p,3));bez.setAttribute('uv',new T.Float32BufferAttribute(uv,2));bez.setAttribute('yer',new T.Float32BufferAttribute(yer,2));bez.setIndex(ix);bez.computeVertexNormals()
 const c=document.createElement('canvas');c.width=2048;c.height=660;const g=c.getContext('2d'),w=2048,h=660,sy=z=>(z+1.55)/2.95*h
 g.fillStyle='#15161a';g.fillRect(0,0,w,h)
 // burundan uca fosforlu şerit, ince açık çizgiler
 for(const s of [1,-1]){const x=q=>w/2+s*q*w/2;g.fillStyle='#d4ff1e';g.beginPath();g.moveTo(x(0),0);g.lineTo(x(1),sy(.95));g.lineTo(x(1),sy(1.3));g.lineTo(x(.42),sy(.02));g.lineTo(x(0),sy(-.72));g.fill();g.fillStyle='#f2f0e6';g.beginPath();g.moveTo(x(0),sy(-.66));g.lineTo(x(.44),sy(.08));g.lineTo(x(.44),sy(.14));g.lineTo(x(0),sy(-.58));g.fill()}
 g.strokeStyle='rgba(255,255,255,.07)';g.lineWidth=3;for(let i=1;i<14;i++){g.beginPath();g.moveTo(i*w/14,0);g.lineTo(i*w/14,h);g.stroke()}
 // yazı alttan okunur: aynalanır
 g.save();g.translate(w/2,sy(.42));g.scale(-1,1);g.fillStyle='#d4ff1e';g.font='900 118px Outfit,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('GÖNENCİYİZ',0,0);g.restore()
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
 return ORT={cat,tel,bez,t,metal:new T.MeshStandardMaterial({color:'#b9bec4',metalness:.85,roughness:.32}),telM:new T.MeshBasicMaterial({color:'#2a2c30'})}
}
export function kanatModeli(){
 const O=ortak(),g=new T.Group(),ic=new T.Group(),u={t:{value:0},v:{value:0}},m=new T.MeshStandardMaterial({map:O.t,roughness:.62,side:T.DoubleSide,envMapIntensity:.5})
 m.onBeforeCompile=s=>{s.uniforms.uT=u.t;s.uniforms.uV=u.v;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 yer;uniform float uT,uV;').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.y+=sin(uT*(17.+uV*.7)-yer.y*7.+yer.x*13.)*(.006+.0011*uV)*yer.y*yer.y;')
  // güneş bezin içinden geçer
  s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*(gl_FrontFacing?.02:.16);')};m.customProgramCacheKey=()=>'kanatbez'
 for(const [geo,mt] of [[O.cat,O.metal],[O.tel,O.telM],[O.bez,m]]){const q=new T.Mesh(geo,mt);q.castShadow=mt!==O.telM;q.frustumCulled=false;ic.add(q)}
 ic.position.y=KY;g.add(ic);g.name='Kanat'
 const ru=rulo();g.add(ru);let ac=0
 return {g,guncel(b,dt=.016){u.t.value+=dt;u.v.value=b.v||0;ic.visible=!b.el;ru.visible=!!b.el
   if(b.el){ac=0;return} // toplanmış kanat sırtta, çapraz
   ac=min(1,ac+dt/.38);const k=1+2.7*(ac-1)**3+1.7*(ac-1)**2 // hafif taşıp oturur
   ic.scale.set(max(.06,k),max(.2,k),.55+.45*k);ic.position.set(0,KY,0);ic.rotation.set(b.p||0,0,b.r||0,'ZXY')},
  sil(){g.removeFromParent();m.dispose()}}
}
// toplanmış kanat: torba, iki kayış, fosforlu uç
export function rulo(){
 const g=new T.Group(),k=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.75,envMapIntensity:.4,...o}),koy=(r,h,y,m)=>{const q=new T.Mesh(new T.CapsuleGeometry(r,h,5,14),m);q.position.y=y;q.castShadow=true;g.add(q)}
 koy(.085,1.55,0,k('#17181c'));for(const y of [-.42,.42])koy(.09,.03,y,k('#d4ff1e',{roughness:.5}));for(const y of [-.86,.86])koy(.05,.06,y,k('#d4ff1e'))
 g.position.set(0,1.2,.235);g.rotation.set(-.06,0,.42);return g
}
// oyuncu gövdesi kanadın askısından sallanır
const qz=new T.Quaternion(),c0=new V(0,KY,0)
export function kanatDon(o,b){o.position.sub(c0);qz.setFromAxisAngle(Z,(b.r||0)*.8);o.position.applyQuaternion(qz);o.quaternion.premultiply(qz);qz.setFromAxisAngle(X,(b.p||0)*.75);o.position.applyQuaternion(qz).add(c0);o.quaternion.premultiply(qz)}
// ── uçuş. zemin(x,z) basılan yer, engel(x,y,z) ağaç ve bina, su(x,z) su yüzeyi ya da null, isi(x,y,z) yukarı hava (m/s), tavan() en çok yükseklik
export function makeKanat({P,zemin,engel,su,isi,tavan=()=>1e9,olay}){
 const S={on:false,el:false,h:0,p:TRIM,r:0,v:0,vy:0,t:0,y:0,fren:0,kald:0,yk:0}
 function kalk(h,v=10,y=0){Object.assign(S,{on:true,el:false,h,v:max(9.5,v),p:-.28,r:0,vy:0,t:0,fren:0});if(y)P.y=y;olay('kalk')}
 function dur(){S.on=S.el=false}
 // n: 'kos' koşarak, 'yuvar' hızlı, 'agac', 'bina', 'su'
 const bit=n=>{S.on=false;olay(n)}
 function step(dt,ix,iz,fr){
  if(!S.on)return
  for(let kalan=min(dt,.1);kalan>1e-5&&S.on;kalan-=.02)adim(min(.02,kalan),ix,iz,fr)
 }
 function adim(dt,ix,iz,fr){
  S.t+=dt;S.fren=yak(S.fren,fr?1:0,1-exp(-dt*5))
  S.r=yak(S.r,-ix*.785,1-exp(-dt*(ix?2.6:2.1)))
  S.h+=G*tan(S.r)/max(9,S.v)*dt*.92
  // burun: W dalar, S kaldırır; yavaşlayınca kendiliğinden düşer
  let hp=iz>0?-.62:iz<0?.5:TRIM;hp-=S.fren*.02;if(S.v<HIZ.stol+1.5)hp=min(hp,TRIM-(HIZ.stol+1.5-S.v)*.16)
  const yer=zemin(P.x,P.z);S.yk=P.y-yer;const T0=tavan();if(S.yk>T0-8)hp=min(hp,yak(hp,-.2,min(1,(S.yk-T0+8)/8)))
  // yere yakın süzülüş uzar
  const yakin=max(0,1-S.yk/3);if(iz<=0&&S.v>HIZ.stol+1)hp+=yakin*.05
  S.p=yak(S.p,hp,1-exp(-dt*(iz?2.1:1.7)))
  const yuk=1/max(.7,cos(S.r))
  S.v+=(-G*sin(S.p)-(.0055*S.v*S.v*(yuk*yuk*.35+.65)*(1+S.fren*1.9)))*dt;S.v=max(5,min(HIZ.ust,S.v))
  S.kald=yak(S.kald,isi(P.x,P.y,P.z),1-exp(-dt*2.5));if(S.yk>T0)S.kald=min(0,S.kald)
  S.vy=S.v*sin(S.p)+S.kald-(yuk-1)*1.6-S.fren*.5-max(0,HIZ.stol-S.v)*.6
  const yt=S.v*cos(S.p),vx=-sin(S.h)*yt,vz=-cos(S.h)*yt,nx=P.x+vx*dt,nz=P.z+vz*dt,ny=P.y+S.vy*dt
  if(engel(nx,ny,nz))return bit(engel(nx,ny,nz))
  P.x=nx;P.y=ny;P.z=nz
  const w=su(nx,nz),z=zemin(nx,nz)
  if(w!=null&&w>z&&P.y<=w){P.y=w;return bit('su')}
  if(P.y<=z){P.y=z;return bit(z-(zemin(nx-vx*dt*2,nz-vz*dt*2))>1.2?'bina':S.v<12.6&&abs(S.r)<.45&&S.vy>-4.2?'kos':'yuvar')}
 }
 const poz=()=>S.on||S.el?{p:S.p,r:S.r,v:S.v,el:S.el?1:0}:null
 return {S,step,kalk,dur,poz,get on(){return S.on},get el(){return S.el},al(){S.el=true}}
}
