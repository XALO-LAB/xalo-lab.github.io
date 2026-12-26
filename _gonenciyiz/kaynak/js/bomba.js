import * as T from './three.js'
import {bombaModel,kancaUcu} from './bombamodel.js'
// ═══════════════ v41 bombalar, roket, sekme, kanca ═══════════════
// Atan oyuncu bombanın sahibidir: patlama yerini ve anını o söyler. Uçuşu herkes aynı kurallarla kendisi hesaplar.
// Hasarı ve savrulmayı her oyuncu kendine uygular (ctx.vur, ctx.firlat); botlara odayı kuran, hayvana ve Alice'e atan.
// Ağ: net.yakin('bo',[iş, ...])
//   a no tür px py pz vx vy vz fitil ek   atıldı            p no tür x y z ek       patladı / etkisi açıldı
//   t no x y z yön                        tavuk yürüyor     y no pid x y z          yapıştı (pid 0: yere, duvara)
//   v sahip no px py pz vx vy vz          tekmelendi        h sahip no              kurşun değdi, sahibi patlatsın
//   s sahip no                            sakız söküldü     z sahip no              zıpzıpa basıldı
//   f sahip no                            gaz tutuştu       i no                    söndü
//   k x y z tip                           kanca ipi         c pid x y z             kancayla çekildin
const {sin,cos,abs,min,max,hypot,atan2,exp,sqrt,floor,ceil,PI:pi,random:rnd}=Math,clamp=(v,a,b)=>v<a?a:v>b?b:v,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),TAU=pi*2
// ad, açıklama, simge | fitil sn, hasar, alan m, itme, yarıçap, sekme, atış hızı, stok, dolma sn
const B={
 b_el:{ad:'El bombası',s:'Basılı tuttukça elinde de sayar',f:3,h:85,R:6,it:10,r:.055,e:.38,v:21,n:6,d:8,b:1.5,tekme:1,pim:1},
 b_kara:{ad:'Kara bomba',s:'Ağır ve büyük. Tekmelenir',f:4,h:120,R:8,it:14,r:.13,e:.3,v:17,n:6,d:8,b:1.3,tekme:1,fitil:.27},
 b_sakiz:{ad:'Sakız bomba',s:'Duvara, yere, kişiye yapışır',f:3,h:90,R:4,it:9,r:.06,e:0,v:20,n:6,d:8,b:1.4,yapis:1},
 b_kumanda:{ad:'Uzaktan kumandalı',s:'Üç tane koy, sağ tıkla patlat',f:0,h:100,R:6,it:12,r:.07,e:0,v:13,n:3,d:8,b:1.4,yapis:1,vurulur:1,azami:3},
 b_zipzip:{ad:'Zıpzıp mayını',s:'Basan 9 metre havaya çıkar',f:0,h:15,R:2,it:0,r:.05,e:0,v:12,n:3,d:8,b:2,vurulur:1,azami:3},
 b_ates:{ad:'Molotof',s:'7 saniye yanar. Yağmurda söner',f:0,h:14,R:3.5,it:0,r:.05,e:0,v:19,n:6,d:8,b:1.3,carp:1,fitil:.275},
 b_duman:{ad:'Duman bombası',s:'14 saniye saklar',f:1,h:0,R:6,it:0,r:.05,e:.35,v:20,n:6,d:8,b:1.5,pim:1},
 b_flas:{ad:'Şimşek bombası',s:'Bakan 2,5 saniye göremez',f:1.5,h:0,R:9,it:0,r:.05,e:.4,v:21,n:6,d:8,b:1.5,pim:1},
 b_osuruk:{ad:'Osuruk bombası',s:'Öksürtür, koşturmaz',f:1,h:0,R:5,it:0,r:.07,e:.45,v:18,n:6,d:8,b:1.4},
 b_tavuk:{ad:'Tavuk bombası',s:'Kurulur, en yakına koşar',f:6,h:80,R:5,it:10,r:.1,e:.2,v:12,n:6,d:8,b:1.25,tekme:1,vurulur:1},
 b_delik:{ad:'Kara delik',s:'Çeker, sonra savurur',f:1.2,h:40,R:9,it:15,r:.07,e:.3,v:17,n:1,d:45,b:1.6},
 b_marti:{ad:'Martı baskını',s:'Duman at, martılar gelsin',f:0,h:14,R:10,it:4,r:.06,e:.15,v:20,n:1,d:60,b:1.4,carp:1},
 s_roket:{ad:'Roket',h:95,R:5,it:13,r:.06,v:28,g:0,carp:1,omur:5,mermi:1},
 s_sekme:{ad:'Sekme bombası',h:70,R:4,it:9,r:.05,e:.62,v:26,g:.7,omur:3.2,mermi:1,sek:3}
}
export const BOMBALAR=Object.keys(B).filter(k=>k[0]==='b'),bombaBilgi=k=>B[k]
const yer3=(a,i)=>[a[i],a[i+1],a[i+2]].every(Number.isFinite)
// ── tek çizimde duman ve ateş: kameraya dönük kareler, yumuşak doku; add=1 ışık, add=0 duman
class Puf{
 constructor(sahne,N=900){this.N=N;this.p=[];const g=new T.InstancedBufferGeometry();g.index=new T.BufferAttribute(new Uint16Array([0,1,2,0,2,3]),1);g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3))
  this.a=new T.InstancedBufferAttribute(new Float32Array(N*4),4).setUsage(T.DynamicDrawUsage);this.c=new T.InstancedBufferAttribute(new Float32Array(N*4),4).setUsage(T.DynamicDrawUsage);this.d=new T.InstancedBufferAttribute(new Float32Array(N*3),3).setUsage(T.DynamicDrawUsage);g.setAttribute('yer',this.a);g.setAttribute('renk',this.c);g.setAttribute('ek',this.d);g.instanceCount=0
  const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<120;i++){const a=r()*TAU,d=sqrt(r())*(i<30?22:41),R=i<30?16+r()*12:6+r()*11,X=64+cos(a)*d,Y=64+sin(a)*d,q=x.createRadialGradient(X,Y,0,X,Y,R),k=(150+r()*105)*(1.05-.3*(Y/128))|0;q.addColorStop(0,`rgba(${k},${k},${k},.42)`);q.addColorStop(1,`rgba(${k},${k},${k},0)`);x.fillStyle=q;x.fillRect(0,0,128,128)}
  this.m=new T.Mesh(g,new T.ShaderMaterial({uniforms:{t:{value:new T.CanvasTexture(c)}},transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
   vertexShader:'attribute vec4 yer;attribute vec4 renk;attribute vec3 ek;varying float e;varying vec2 u;varying vec4 r;varying float d;varying float h;void main(){float al=step(1.5,ek.z);float w=mix(ek.x,sin(ek.x*3.)*.16,al);float c=cos(w),s=sin(w);vec2 q=position.xy;u=q*.5+.5;q.x*=mix(1.,1.-.42*u.y,al);q.y*=mix(1.,1.75,al);h=q.x*s+q.y*c;r=renk;d=ek.y;e=ek.z-2.*al;vec4 v=modelViewMatrix*vec4(yer.xyz,1.);v.xy+=vec2(q.x*c-q.y*s,q.x*s+q.y*c)*yer.w;r.a*=smoothstep(.15,1.1,-v.z);gl_Position=projectionMatrix*v;vec4 o=projectionMatrix*vec4(v.xy,min(v.z+yer.w*.85,-.12),1.);gl_Position.z=o.z/o.w*gl_Position.w;}',
   fragmentShader:'uniform sampler2D t;varying vec2 u;varying vec4 r;varying float d;varying float h;varying float e;void main(){vec4 k=texture2D(t,u);float a=smoothstep(e*.62,e*.62+.3+.45*(1.-e*.5),k.a)*r.a;if(a<.004)discard;vec3 c=r.rgb*mix(max(k.r*1.25-.12,.02)*(.8+.34*h),1.,d);gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\ngl_FragColor=vec4(gl_FragColor.rgb*a*mix(1.,1.7,d),a*(1.-d));}'}))
  this.m.frustumCulled=false;this.m.renderOrder=7;this.m.visible=false;sahne.add(this.m);this.k=new T.Color()}
 at(x,y,z,vx,vy,vz,o){if(this.p.length>=this.N)this.p.shift();const c=this.k.set(o.renk||'#888888');this.p.push({x,y,z,vx,vy,vz,t:0,L:o.L||1,s0:o.s0||.3,s1:o.s1||1,r:c.r,g:c.g,b:c.b,a:o.a??.6,d:o.d||0,s:o.s??2,up:o.up||0,q:rnd()*TAU,w:(rnd()-.5)*(o.w??1),gir:o.gir||.06,er:o.er,al:o.al,c2:o.c2?new T.Color(o.c2):null})}
 adim(dt,cam){const L=this.p;let n=0;for(const q of L){q.t+=dt;if(q.t>=q.L)continue;const f=exp(-q.s*dt);q.vx*=f;q.vz*=f;q.vy=q.vy*f+q.up*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.q+=q.w*dt;L[n++]=q}L.length=n
  this.m.visible=n>0;if(!n)return;const C=cam.position;for(const q of L)q.D=(q.x-C.x)**2+(q.y-C.y)**2+(q.z-C.z)**2;L.sort((a,b)=>b.D-a.D)
  const A=this.a.array,R=this.c.array,D=this.d.array;for(let i=0;i<n;i++){const q=L[i],u=q.t/q.L,e=1-(1-u)**2.2,al=q.a*min(1,q.t/q.gir)*min(1,(1-u)*3);A[i*4]=q.x;A[i*4+1]=q.y;A[i*4+2]=q.z;A[i*4+3]=q.s0+(q.s1-q.s0)*e;let r=q.r,g=q.g,b=q.b;if(q.c2){r+=(q.c2.r-r)*u;g+=(q.c2.g-g)*u;b+=(q.c2.b-b)*u}R[i*4]=r;R[i*4+1]=g;R[i*4+2]=b;R[i*4+3]=al;D[i*3]=q.q;D[i*3+1]=q.d;D[i*3+2]=u*(q.er??1)+(q.al?2:0)}
  for(const x of [this.a,this.c,this.d]){x.clearUpdateRanges?.();x.addUpdateRange?.(0,n*x.itemSize);x.needsUpdate=true}this.m.geometry.instanceCount=n}
}
export function makeBomba(ctx){
 const {scene,cam,P,bank,chaos,net,notify,fight}=ctx,GR=chaos.G,puf=new Puf(scene),liste=new Map(),alan=[],stok={},dolum={},son={}
 let no=1,tut=null,sagT=0,simdi=0,dusen=[],kus=null,dumanRenk='#e8ecf2',agir=0,agirT=0,kor=0,oksur=0,rop=null
 for(const k of BOMBALAR)stok[k]=B[k].n
 const ben=()=>net.mode?net.pid:'ben',kim=p=>p===ben(),yolla=(...a)=>{if(net.mode)net.yakin('bo',a)},y2=v=>Math.round(v*100)/100,u3=v=>[y2(v.x),y2(v.y),y2(v.z)]
 const id=(s,n)=>s+':'+n,uzak=p=>hypot(p.x-P.x,p.y-P.y-.9,p.z-P.z)
 const ses=(n,p,o={})=>{const d=p?uzak(p):0,m=o.m||60;if(d>m)return;bank.play(n,{...o,vol:(o.vol??.6)*min(1,1.2/(1+d*.11)),delay:(o.delay||0)+d/343,lowpass:d>18?max(500,5200-d*70):0})}
 const ton=(p,o)=>{const d=uzak(p);if(d<24)chaos.tone({...o,vol:(o.vol||.06)/(1+d*.22)})}
 // ── dünya: 0 boş, 1 zemin, 2 engel
 const G=ctx.G,bahce=()=>ctx.garden(),icM=p=>!bahce()&&ctx.hit.bolge(p)
 const kat=(x,y,z,ic)=>{if(bahce())return y<=G.y(x,z)?1:G.solidAt(x,y,z)?2:0;const r=ctx.hit(x,y,z,ic);return r==='yer'?1:r?2:0}
 const gorus=(a,b)=>{const d=a.distanceTo(b),n=ceil(d/.25),ic=icM(a);for(let i=1;i<n;i++){const t=i/n;if(kat(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t,ic)===2)return false}return true}
 const taban=(x,y,z)=>{if(bahce())return max(G.y(x,z),G.top?.(x,z,y)??-1e9);return ctx.yerY(x,z,y)}
 // ── ortak uçuş adımı; değme olunca f(b,tür,hız)
 function ucus(b,dt,f){
  const T_=B[b.k];b.v.y-=GR*(T_.g??1)*dt;const n=ceil(max(1,b.v.length()*dt/.09)),h=dt/n
  for(let i=0;i<n;i++){let vur=0,hiz=0;const r=T_.r,p=b.p,v=b.v
   for(const e of ['x','z','y']){const o=p[e],q=o+v[e]*h,s=v[e]<0?-r:r,x=e==='x'?q+s:p.x,y=e==='y'?q+s:p.y,z=e==='z'?q+s:p.z,k=kat(x,y,z,b.ic);
    if(!k){p[e]=q;continue}
    // yamaçta yan adım zemine girerse yukarı taşı
    if(e!=='y'&&k===1){const g=taban(e==='x'?q:p.x,p.y+.4,e==='z'?q:p.z)+r;if(g-p.y<.35){p[e]=q;p.y=max(p.y,g);if(v.y<0&&g>p.y-.01)hiz=max(hiz,abs(v.y)*.3);continue}}
    hiz=max(hiz,abs(v[e]));vur=e==='y'&&v.y<0?1:2;b.n=[e,s>0?-1:1];v[e]*=-(T_.e||0);if(e==='y'&&s<0){const q_=exp(-3.2*h*8);v.x*=(T_.e?.86:0)*q_+(1-q_)*.4*(T_.e?1:0);v.z*=(T_.e?.86:0)*q_+(1-q_)*.4*(T_.e?1:0);if(v.y<1.1)v.y=0;if(hypot(v.x,v.z)<.25)v.x=v.z=0}}
   if(vur&&f&&f(b,vur,hiz)===false)return}
 }
 // ── bomba kur (herkeste)
 const camM=new T.MeshBasicMaterial({color:'#ff3b2e',transparent:true,opacity:.5,depthWrite:false,side:T.DoubleSide}),cemG=new T.RingGeometry(.965,1,72)
 function kur(sahip,n,k,p,v,f,ek){
  const T_=B[k],m=new T.Group(),ic=new T.Group();m.add(ic);if(T_.mermi){const c=bombaModel(k);if(k==='s_roket'){const q=c.getObjectByName('mermi');q.position.set(0,0,0);ic.add(q)}else{const t=new T.Mesh(sekG,sekM);t.rotation.x=pi/2;ic.add(t)}}else{const g=bombaModel(k,new T.Group(),T_.b);g.position.y=-T_.r;ic.add(g);const h=g.getObjectByName('pim');if(h)h.visible=false}
  m.traverse(o=>{if(o.isMesh)o.castShadow=true});m.position.copy(p);scene.add(m)
  const b={sahip,no:n,k,p:p.clone(),v:v.clone(),f:f||0,f0:f||0,t:0,m,ic_:ic,ic:icM(p),ek,dur:0,ses:0,bip:0,sek:0,w:V((rnd()-.5)*14,(rnd()-.5)*6,(rnd()-.5)*14),lamba:m.getObjectByName('lamba')};b.halka=new T.Mesh(cemG,camM);b.halka.rotation.x=-pi/2;b.halka.visible=false;scene.add(b.halka)
  const e=id(sahip,n);if(liste.has(e))sil(liste.get(e));liste.set(e,b);return b}
 const sekG=new T.CapsuleGeometry(.032,.05,6,14),sekM=new T.MeshStandardMaterial({color:'#e07a1f',roughness:.4,emissive:'#7a2c00'});sekG.userData.ortak=sekM.userData.ortak=true
 function sil(b){b.yok=1;scene.remove(b.m,b.halka);liste.delete(id(b.sahip,b.no));if(b.ip)b.ip()}
 function sonuk(b){puf.at(b.p.x,b.p.y+.1,b.p.z,0,.5,0,{renk:'#9aa0a8',s0:.1,s1:.4,a:.5,L:1});sil(b)}
 // ── kendi atışım
 function at(k,p,v,f){const T_=B[k],n=no++,q=u3(p),w=u3(v),fi=y2(f??T_.f);p.set(...q);v.set(...w);const ek=k==='b_duman'?dumanRenk:0;const b=kur(ben(),n,k,p,v,fi,ek);yolla('a',n,k,...q,...w,fi,ek)
  if(T_.azami){const L=[...liste.values()].filter(q=>kim(q.sahip)&&q.k===k);while(L.length>T_.azami){const e=L.shift();yolla('i',e.no);sonuk(e)}}else{const L=[...liste.values()].filter(q=>kim(q.sahip)&&!B[q.k].mermi&&!B[q.k].azami);if(L.length>4)bitir(L[0])}
  return b}
 function bitir(b){if(b.yok)return;const q=u3(b.p);sil(b);if(b.k==='b_delik'||b.k==='b_marti'){if(b.k==='b_marti'&&(icM(b.p)||bahce()&&G.roofed?.(b.p.x,b.p.z))){notify('Martılar çatının altına giremiyor.',1500);yolla('i',b.no);return}}yolla('p',b.no,b.k,...q,b.ek||0);patlat(b.sahip,b.no,b.k,V(...q),b.ek)}
 // ── etki: bana, botlara, eşyaya
 const me=V(),yon=V()
 function etkile(sahip,k,p,h,R,it,ek={}){
  const T_=B[k];me.set(P.x,P.y+.9,P.z);const d=max(0,me.distanceTo(p)-.35);bank_(p,R)
  if(d<R&&ctx.ayakta()){const o=clamp(1.18-d/R,0,1),duvar=gorus(V(p.x,p.y+.25,p.z),me)?1:.2;yon.copy(me).sub(p);yon.y=0;const l=yon.length();if(l>.05)yon.divideScalar(l);else yon.set(sin(P.x*9),0,cos(P.z*7));
   const n=h*o*duvar;if(n>=1){if(kim(sahip))ctx.kendine(n*.5,yon,k);else ctx.vur({n,x:yon.x,z:yon.z,k,w:0},sahip)}
   if(it&&fight.hp>0){const g=it*o*(duvar<1?.35:1);const ust=clamp((me.y-p.y)/max(.3,me.distanceTo(p)),0,1);if(g>1.5)ctx.firlat(yon.x*g*(1-ust*.35),g*(.55+ust*.6)+1.5,yon.z*g*(1-ust*.35),kim(sahip))}}
  if(net.host||!net.mode)for(const b of ctx.botlar()){const dx=b.x-p.x,dz=b.z-p.z,e=max(0,hypot(dx,b.y+.9-p.y,dz)-.35);if(b.hp>0&&e<R){const o=clamp(1.18-e/R,0,1)*(gorus(V(p.x,p.y+.25,p.z),V(b.x,b.y+1,b.z))?1:.2),l=hypot(dx,dz)||1;if(h*o>=1)ctx.botVur(b,sahip,{n:h*o,x:dx/l,z:dz/l,k,w:1})}}
  if(kim(sahip)){if(it)chaos.push(p.x,p.y,p.z,R,it*.42);ctx.canli(p,R,h)}
 }
 const bank_=(p,R)=>{const d=uzak(p);if(d<R*2+4)ctx.sarsil(max(0,.75*(1-d/(R*2+4))))}
 let ayrinti=[]
 function gorsel(p,R,o={}){ // o: buyuk, renk, sessiz
  ayrinti=ayrinti.filter(t=>simdi-t<.35);const tam=ayrinti.length<3,q=tam?1:.4,k=R/6;ayrinti.push(simdi);const yr=taban(p.x,p.y+.4,p.z),yerde=p.y-yr<1.6
  chaos.flas(p,o.renk||'#ffb060',o.kucuk?26:95*k,8+R*2)
  puf.at(p.x,p.y+.2,p.z,0,0,0,{renk:'#fff4d6',s0:.5*k,s1:R*.42,a:1,L:.11,d:1,gir:.001})
  for(let i=0;i<14*q;i++){const a=rnd()*TAU,e=rnd()*1.3-.15,s=(3+rnd()*5)*k*1.5;puf.at(p.x,p.y+.2,p.z,cos(a)*cos(e)*s,sin(e)*s+1.2,sin(a)*cos(e)*s,{renk:i%3?'#ff8a26':'#ffd06a',c2:'#7a1c04',s0:.35*k,s1:(1+rnd()*.7)*k,a:1,L:.34+rnd()*.32,d:.9,s:5,gir:.01,w:3})}
  for(let i=0;i<15*q;i++){const a=rnd()*TAU,s=rnd()*2.6*k;puf.at(p.x+cos(a)*s*.35,p.y+.3+rnd()*.8*k,p.z+sin(a)*s*.35,cos(a)*s*1.5,1+rnd()*2.4,sin(a)*s*1.5,{renk:i%2?'#3a3632':'#575049',c2:'#8b857d',s0:.45*k,s1:(1.5+rnd()*1.1)*k,a:.8,L:1.7+rnd()*1.8,s:2.1,up:.5,gir:.1,w:.8})}
  if(yerde)for(let i=0;i<22*q;i++){const a=i/22/q*TAU+rnd()*.2,s=(7+rnd()*3)*k*1.5;puf.at(p.x+cos(a)*.4,yr+.15,p.z+sin(a)*.4,cos(a)*s,.4,sin(a)*s,{renk:bahce()?'#a08c6c':'#b8b2a6',s0:.25,s1:1.1*k,a:.42,L:.8+rnd()*.4,s:4.6,w:1})}
  for(let i=0;i<46*q;i++){const a=rnd()*TAU,e=rnd()*1.35,s=(6+rnd()*11)*min(1.3,k+.2);chaos.sparks.emit(p.x,p.y+.15,p.z,cos(a)*cos(e)*s,sin(e)*s,sin(a)*cos(e)*s,{color:i%3?'#ffb347':'#fff0c0',s:.06,life:.35+rnd()*.5,g:11,d:1.4})}
  for(let i=0;i<34*q;i++){const a=rnd()*TAU,s=2+rnd()*6;chaos.bits.emit(p.x,p.y+.1,p.z,cos(a)*s,3+rnd()*7,sin(a)*s,{color:bahce()?(i%3?'#5a4630':'#6f7f3a'):(i%2?'#8d877c':'#55504a'),s:.04+rnd()*.05,life:1.3+rnd(),g:15,d:.35,bounce:.3})}
  if(yerde&&!o.iz)chaos.decal(p.x,p.z,'soot',R*.55)
  if(!o.sessiz){ses('sf_explosionCrunch_000',p,{vol:o.kucuk?.45:.95,rate:o.kucuk?1.5:1.08-k*.16,m:140});if(!o.kucuk){ses('boom',p,{vol:.8,rate:.85,m:170});ses('impact_generic_light',p,{vol:.3,delay:.35,rate:.7,m:22})}}
 }
 // ── patladı ya da etkisi açıldı (herkeste aynı)
 function patlat(sahip,n,k,p,ek){const T_=B[k];if(!T_)return;if(ctx.gorunur()===false)return
  if(k==='b_zipzip'){gorsel(p,2,{kucuk:1});return}
  if(k==='b_ates'){ses('impact_glass_light',p,{vol:.9,rate:.8});ses('sizzle',p,{vol:.5});ekle({tip:'ates',sahip,no:n,k,p,R:T_.R,t:0,son:7,v:0});chaos.flas(p,'#ff8a30',50,14);for(let i=0;i<14;i++){const a=rnd()*TAU,s=2+rnd()*4;puf.at(p.x,p.y+.2,p.z,cos(a)*s,1+rnd()*2.5,sin(a)*s,{renk:'#ff9a30',c2:'#8a1c04',s0:.3,s1:1,a:.95,L:.5,d:.92,s:3})}return}
  if(k==='b_duman'){ses('foamhit',p,{vol:.6,rate:.6});ses('exhale',p,{vol:.5,rate:.7});ekle({tip:'duman',sahip,no:n,k,p,R:T_.R,t:0,son:14,v:0,renk:/^#[0-9a-f]{6}$/i.test(ek)?ek:'#e8ecf2'});return}
  if(k==='b_osuruk'){ses('fart',p,{vol:1,rate:.62,m:40});ses('fart',p,{vol:.7,rate:.9,delay:.3});ekle({tip:'gaz',sahip,no:n,k,p,R:T_.R,t:0,son:10,v:0});if(kim(sahip))ctx.kacis(p,7);tutustur();return}
  if(k==='b_flas'){chaos.flas(p,'#ffffff',420,34);puf.at(p.x,p.y+.1,p.z,0,0,0,{renk:'#ffffff',s0:1,s1:3.2,a:1,L:.16,d:1,gir:.001});ses('sf_explosionCrunch_000',p,{vol:.6,rate:2.1});ses('boom',p,{vol:.4,rate:1.9});flasla(p,T_);return}
  if(k==='b_delik'){ekle({tip:'delik',sahip,no:n,k,p:p.clone().setY(p.y+1.1),R:T_.R,t:0,son:3,v:0});ton(p,{f:90,to:34,dur:3,vol:.5});return}
  if(k==='b_marti'){ekle({tip:'marti',sahip,no:n,k,p,R:T_.R,t:0,son:8.2,v:0,i:0,rs:(n*7919+[...String(sahip)].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7))>>>0});return}
  gorsel(p,T_.R);etkile(sahip,k,p,T_.h,T_.R,T_.it);tutustur(p,T_.R)
 }
 function ekle(a){while(alan.length>13)kapat(alan[0]);alan.push(a);if(a.tip==='delik')delikKur(a);if(a.tip==='duman'||a.tip==='gaz')for(let i=0;i<26;i++)bulut(a,1)}
 function kapat(a){const i=alan.indexOf(a);if(i>=0)alan.splice(i,1);if(a.m)scene.remove(a.m)}
 // gaz ateşe ya da patlamaya değince sahibi tutuşturur
 function tutustur(p,R=0){for(const g of alan)if(g.tip==='gaz'&&!g.yandi&&kim(g.sahip)&&(p&&g.p.distanceTo(p)<g.R+R*.5||alan.some(a=>a.tip==='ates'&&a.p.distanceTo(g.p)<g.R+a.R*.6))){g.yandi=1;yolla('f',g.sahip,g.no);setTimeout(()=>yan(g),90)}}
 function yan(g){if(!alan.includes(g))return;kapat(g);const p=g.p.clone().setY(g.p.y+.6);gorsel(p,6,{renk:'#b8ff50'});for(let i=0;i<26;i++){const a=rnd()*TAU,d=sqrt(rnd())*g.R;puf.at(p.x+cos(a)*d,p.y+rnd()*1.5,p.z+sin(a)*d,0,2,0,{renk:'#c8ff5a',c2:'#ff5a10',s0:.4,s1:1.5,a:.9,L:.45+rnd()*.25,d:.92})}etkile(g.sahip,'b_osuruk',p,60,g.R,11)}
 // ── göz kamaşması
 const beyaz=document.createElement('div');beyaz.id='flas';beyaz.style.cssText='position:fixed;inset:0;z-index:6;pointer-events:none;background:#fff;opacity:0;display:none';document.body.append(beyaz)
 function flasla(p,T_){cam.updateMatrixWorld();const o=cam.position,d=o.distanceTo(p);if(d>T_.R*(bahce()?1.6:1.2)||!ctx.ayakta())return;const f=cam.getWorldDirection(yon),k=(p.x-o.x)*f.x+(p.y-o.y)*f.y+(p.z-o.z)*f.z;if(k/max(.01,d)<.25||!gorus(o,V(p.x,p.y+.15,p.z)))return
  const sn=2.5*clamp(1.25-d/(T_.R*1.6),.3,1),az=ctx.az();beyaz.style.background=az?'#7c8088':'#fff';beyaz.style.display='block';beyaz.style.transition='none';beyaz.style.opacity=az?.72:1;void beyaz.offsetWidth;beyaz.style.transition=`opacity ${sn*.62}s ease-in ${sn*.38}s`;beyaz.style.opacity=0;clearTimeout(flasla.t);flasla.t=setTimeout(()=>beyaz.style.display='none',sn*1000+80);kor=sn;chaos.tone({f:3400,to:3300,dur:sn*.9,vol:.05,type:'sine'})}
 // ── bulutlar
 const bulut=(a,ilk)=>{const y=rnd()*TAU,d=sqrt(rnd())*a.R*.86,h=rnd()**1.4*(a.tip==='gaz'?1.9:2.9),kk=min(1,.35+a.t*1.2),x=ilk?a.p.x:a.p.x+cos(y)*d*kk,z=ilk?a.p.z:a.p.z+sin(y)*d*kk,s=ilk?d*2.2:.25;
  puf.at(x,a.p.y+.25+(ilk?0:h),z,cos(y)*s,ilk?h*2.1:.05,sin(y)*s,{renk:a.tip==='gaz'?(rnd()<.5?'#8fae35':'#6f9a2c'):a.renk,er:.45,s0:ilk?.5:1.2,s1:a.tip==='gaz'?2:2.5,a:a.tip==='gaz'?.42:.9,L:3.1+rnd()*1.4,s:2.2,gir:ilk?.12:.7,w:.35})}
 const duvarda=(p,x,z)=>!gorus(V(p.x,p.y+.5,p.z),V(x,p.y+.5,z))
 function alanAdim(a,dt){a.t+=dt;a.v-=dt;const kalan=a.son-a.t,p=a.p
  if(a.tip==='duman'||a.tip==='gaz'){if(kalan>3)while(a.v<0){a.v+=a.tip==='gaz'?.085:.052;bulut(a)}
   if(a.tip==='gaz'&&ctx.ayakta()&&kalan>.5&&hypot(P.x-p.x,P.z-p.z)<a.R&&abs(P.y-p.y)<3){agir=max(agir,.3);oksur-=dt;if(oksur<0){oksur=1.5+rnd();bank.play('cough',{vol:.55});ctx.salla((rnd()-.5)*.16,(rnd()-.5)*.09)}}}
  else if(a.tip==='ates'){
   if(!a.yerler){a.yerler=[];for(let i=0;i<30;i++){const q=sqrt(i/30)*a.R*.95,w=i*2.4,x=p.x+cos(w)*q,z=p.z+sin(w)*q;if(i&&duvarda(p,x,z))continue;const y=taban(x,p.y+.7,z);if(abs(y-p.y)<1.4&&!ctx.sulu(x,z))a.yerler.push([x,y,z])}if(!a.yerler.length||ctx.yagmur()&&!icM(p)&&!(bahce()&&G.roofed?.(p.x,p.z))){a.son=.9;for(let i=0;i<10;i++)puf.at(p.x+rnd()-.5,p.y+.2,p.z+rnd()-.5,0,1.4,0,{renk:'#dfe6ea',s0:.3,s1:1.1,a:.5,L:1.3})}ses('sizzle',p,{vol:.35,rate:.6})}
   const k=min(1,kalan/1.2,a.t*4+.2);if(a.v<0&&a.yerler.length){a.v=.028;for(let i=0;i<4;i++){const [x,y,z]=a.yerler[rnd()*a.yerler.length|0];if(rnd()<k){puf.at(x+(rnd()-.5)*.6,y+.12,z+(rnd()-.5)*.6,(rnd()-.5)*.4,1.1+rnd()*1.5,(rnd()-.5)*.4,{renk:rnd()<.35?'#ff9c26':'#ff5e10',c2:'#a81a02',s0:(.34+rnd()*.3)*k,s1:.2+rnd()*.12,a:.9,L:.38+rnd()*.4,d:.78,s:.6,gir:.09,w:3,al:1,er:1.15});if(rnd()<.09)puf.at(x,y+.9,z,(rnd()-.5)*.3,1.1,(rnd()-.5)*.3,{renk:'#2c2926',c2:'#6d6862',s0:.3,s1:1.2,a:.34,L:1.9,s:.7,gir:.3});if(rnd()<.2)chaos.sparks.emit(x,y+.3,z,(rnd()-.5),2+rnd()*2,(rnd()-.5),{color:'#ffb347',s:.03,life:.8,g:-1,d:1})}}}
   chaos.flas(V(p.x,p.y+1,p.z),'#ff8a35',14*k*(.8+rnd()*.4),13,1);if((a.is=(a.is||0)-dt)<0){a.is=.9;ses('sizzle',p,{vol:.16*k,rate:.5+rnd()*.15,m:18})}
   a.y=(a.y||0)+dt;if(a.y>.5){a.y=0;const c=q=>a.yerler.some(e=>hypot(q.x-e[0],q.z-e[2])<.8&&q.y-e[1]<1.1&&q.y-e[1]>-.6);if(ctx.ayakta()&&c(P)){if(kim(a.sahip))ctx.kendine(3.5,{x:0,z:0},a.k);else ctx.vur({n:7,x:0,z:0,k:a.k,w:0},a.sahip)}if(net.host||!net.mode)for(const b of ctx.botlar())if(b.hp>0&&c(b))ctx.botVur(b,a.sahip,{n:7,x:0,z:0,k:a.k});if(kim(a.sahip)){ctx.canli(p,a.R*.9,7);tutustur()}}}
  else if(a.tip==='delik'){const m=a.m,k=min(1,a.t*3,kalan*7),q=(1+sin(a.t*18)*.04)*k;m.scale.setScalar(max(.01,q));m.userData.d.rotation.z-=dt*7;m.userData.u.t.value=a.t;m.userData.d.quaternion;
   for(let i=0;i<2;i++){const w=rnd()*TAU,r=2.5+rnd()*5,x=p.x+cos(w)*r,z=p.z+sin(w)*r,y=p.y-1+rnd()*2;puf.at(x,y,z,(p.x-x)*2.2-sin(w)*4,(p.y-y)*2.2,(p.z-z)*2.2+cos(w)*4,{renk:rnd()<.5?'#a45bff':'#5a8cff',s0:.2,s1:.04,a:.7,L:.42,d:.8,s:.1})}
   const dx=p.x-P.x,dz=p.z-P.z,l=hypot(dx,dz)||1;if(l<a.R&&ctx.ayakta()&&abs(P.y-p.y)<6)ctx.cek(dx/l*(1.25-l/a.R)*30*dt,dz/l*(1.25-l/a.R)*30*dt)
   if(kim(a.sahip))for(const b of chaos.bodies){const e=b.pos.distanceTo(p);if(e<a.R&&e>.3){chaos.wake(b);b.vel.addScaledVector(V().copy(p).sub(b.pos).divideScalar(e),34*dt)}}
   if(kalan<=0){kapat(a);gorsel(p,7,{renk:'#a45bff',iz:1});etkile(a.sahip,a.k,p,B[a.k].h,a.R,B[a.k].it);tutustur(p,a.R);return}}
  else if(a.tip==='marti'){if(a.v<0&&a.t<6){a.v=.07;puf.at(p.x,p.y+.15,p.z,(rnd()-.5)*.4,2.6+rnd(),(rnd()-.5)*.4,{renk:'#e0353c',c2:'#b86a6a',s0:.18,s1:1,a:.72,L:2.4,s:.7,w:.6})}
   if(!a.g&&a.t>1.6){a.g=1;ses('gulls',p,{vol:.9,m:90});ses('gulls',p,{vol:.7,delay:1.6,rate:1.12,m:90});suru(a)}
   while(a.i<25&&a.t>3+a.i*.16){const r=()=>(a.rs=(a.rs*48271)%2147483647)/2147483647;if(!a.rs)a.rs=77;const w=r()*TAU,d=sqrt(r())*a.R,x=p.x+cos(w)*d,z=p.z+sin(w)*d;a.i++;const m=new T.Mesh(damG,damM);m.position.set(x,p.y+24,z);scene.add(m);dusen.push({m,x,z,y:taban(x,p.y+3,z),t:0,sahip:a.sahip})}}
  if(a.t>=a.son)kapat(a)
 }
 // kara delik: ışığı yutan küre ve dönen halka
 function delikKur(a){const g=new T.Group(),u={t:{value:0}},s=new T.Mesh(new T.SphereGeometry(.55,32,22),new T.MeshBasicMaterial({color:'#000000'})),h=new T.Mesh(new T.RingGeometry(.6,2.1,72,1),new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:'varying vec2 q;void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;uniform float t;void main(){float r=length(q),a=atan(q.y,q.x),k=(r-.6)/1.5;float s=.55+.45*sin(a*3.+k*11.-t*9.)*sin(a*7.-k*5.+t*5.);vec3 c=mix(vec3(1.9,1.5,2.4),vec3(.42,.12,1.),smoothstep(0.,.55,k));gl_FragColor=vec4(c*s*pow(max(1.-k,0.),1.6)*1.5,1.);}'}));h.rotation.x=-1.18;const d=new T.Group();d.add(h);const o=new T.Mesh(new T.TorusGeometry(.6,.022,10,60),new T.MeshBasicMaterial({color:new T.Color(2,1.5,2.6),toneMapped:false}));o.onBeforeRender=()=>{o.quaternion.copy(cam.quaternion)};g.add(s,h,o);g.userData={d:h,u};g.position.copy(a.p);a.m=g;scene.add(g)}
 // martı sürüsü
 const damG=new T.SphereGeometry(.09,10,8).scale(1,1.9,1),damM=new T.MeshStandardMaterial({color:'#f6f4ea',roughness:.3}),kusM=new T.MeshStandardMaterial({color:'#f4f5f6',roughness:.7,side:T.DoubleSide}),kusK=new T.MeshStandardMaterial({color:'#7e8894',roughness:.7,side:T.DoubleSide}),kanG=(()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array([0,0,-.16,0,0,.14,.55,.05,-.08,0,0,.14,.55,.05,.06,.55,.05,-.08,.55,.05,-.08,.55,.05,.06,1.15,0,.1]),3));g.computeVertexNormals();return g})(),govG=new T.SphereGeometry(.14,12,8).scale(.8,.75,2.1)
 function suru(a){const g=new T.Group(),w=a.no*1.7,L=[];for(let i=0;i<13;i++){const b=new T.Group(),s=(i+1>>1)*(i%2?1:-1),o=new T.Mesh(govG,kusM);b.add(o);for(const y of [1,-1]){const k=new T.Mesh(kanG,i%3?kusK:kusM);k.scale.x=y;b.add(k);b['k'+(y>0?0:1)]=k}b.position.set(s*1.5,rnd()*1.4,abs(s)*1.3+rnd());g.add(b);L.push(b)}g.rotation.y=w;scene.add(g);kus={g,L,t:0,a,w}}
 // ── bot, oyuncu ve kişilere değme
 const kisiler=()=>{const L=[];for(const [pid,q] of ctx.peers())if(q.vis&&!!q.pose[8]===bahce()&&(q.x?.h??q.combat?.hp??100)>0)L.push({pid,p:q.actor.object.position});return L}
 const degen=(b,ek=.32)=>{const r=B[b.k].r+ek;for(const q of kisiler()){if(q.pid===b.sahip)continue;const dy=clamp(b.p.y-q.p.y,.2,1.65);if(hypot(b.p.x-q.p.x,b.p.y-q.p.y-dy,b.p.z-q.p.z)<r)return q}if(!kim(b.sahip)||b.t>.35){const dy=clamp(b.p.y-P.y,.2,1.65);if(!kim(b.sahip)&&ctx.ayakta()&&hypot(b.p.x-P.x,b.p.y-P.y-dy,b.p.z-P.z)<r)return {pid:ben(),p:P}}return null}
 const yerOf=pid=>pid===ben()?P:ctx.peers().get(pid)?.actor.object.position
 // ── her karede bir bomba
 const tz=V()
 function adim(b,dt){const T_=B[b.k],mi=kim(b.sahip);b.t+=dt
  if(b.yap){const q=yerOf(b.yap.pid);if(q)b.p.set(q.x+b.yap.d.x,q.y+b.yap.d.y,q.z+b.yap.d.z)}
  else if(!b.dur&&!b.yuru){tz.copy(b.p);let h=min(dt,.1);while(h>0&&!b.yok&&!b.dur){const s=min(h,1/90);h-=s;ucus(b,s,(b,tur,hiz)=>{
    if(b.k==='s_roket'||T_.carp){if(mi)bitir(b);else b.dur=1;return false}
    if(T_.sek&&hiz>1.5){b.sek++;ses('impact_metal_light',b.p,{vol:.5,rate:.8});if(b.sek>=T_.sek){if(mi)bitir(b);else b.dur=1;return false}}
    if(T_.yapis||b.k==='b_zipzip'&&tur===1){b.dur=1;b.v.set(0,0,0);if(mi){yolla('y',b.no,0,...u3(b.p));tak(b)}return false}
    if(hiz>1.2&&simdi-b.ses>.09){b.ses=simdi;ses(b.k==='b_tavuk'?'impact_soft_medium':b.k==='b_osuruk'||b.k==='b_sakiz'?'foamhit':'impact_metal_light',b.p,{vol:min(.6,hiz*.07),rate:b.k==='b_kara'?.6:1.1,m:30})}
    b.w.multiplyScalar(.6)})
    if(mi&&!b.yok&&(T_.carp||T_.yapis||T_.sek)&&b.t>.03){const q=degen(b);if(q){if(T_.yapis){const d=b.p.clone().sub(q.p);b.yap={pid:q.pid,d};yolla('y',b.no,q.pid,...u3(d));tak(b)}else bitir(b)}else if((T_.carp||T_.sek)&&ctx.degdi(tz,b.p))bitir(b)}
    if(b.p.y<-70)return mi?bitir(b):sil(b)}
   if(b.yok)return
  }
  if(b.yok)return
  // görünüş
  const m=b.m;m.position.copy(b.p);const hz=b.v.length()
  if(T_.mermi){if(hz>1)b.ic_.lookAt(tz.copy(m.position).sub(b.v)),0;if(b.k==='s_roket'){b.ic_.quaternion.setFromUnitVectors(ILERI,tz.copy(b.v).normalize());b.iz=(b.iz||0)-dt;while(b.iz<0){b.iz+=.014;const g=-b.iz;puf.at(b.p.x-b.v.x*g,b.p.y-b.v.y*g,b.p.z-b.v.z*g,(rnd()-.5)*.5,(rnd()-.5)*.5,(rnd()-.5)*.5,{renk:'#ffb050',c2:'#8c8882',s0:.09,s1:.5,a:.55,L:.9+rnd()*.4,d:0,s:1.4});}puf.at(b.p.x-b.v.x*.012,b.p.y-b.v.y*.012,b.p.z-b.v.z*.012,0,0,0,{renk:'#ffd070',s0:.2,s1:.08,a:1,L:.06,d:1,gir:.001})}else{b.iz=(b.iz||0)-dt;if(b.iz<0){b.iz=.03;puf.at(b.p.x,b.p.y,b.p.z,0,.1,0,{renk:'#c9c6c0',s0:.06,s1:.22,a:.4,L:.5})}}}
  else if(b.k==='b_tavuk'&&b.yuru){}
  else if(b.k==='b_zipzip'||b.k==='b_kumanda'&&b.dur){if(!b.dik){b.dik=1;b.ic_.rotation.set(0,0,0);if(b.n&&b.n[0]!=='y'&&b.k==='b_kumanda')b.ic_.quaternion.setFromUnitVectors(YUK,tz.set(b.n[0]==='x'?b.n[1]:0,0,b.n[0]==='z'?b.n[1]:0));else if(b.n&&b.n[1]<0)b.ic_.rotation.x=pi}}
  else if(!b.dur&&!b.yap&&hz>.3){b.ic_.rotation.x+=b.w.x*dt;b.ic_.rotation.y+=b.w.y*dt;b.ic_.rotation.z+=b.w.z*dt;if(T_.tekme&&b.v.y===0){b.ic_.rotation.set(b.ic_.rotation.x+b.v.z/T_.r*dt,b.ic_.rotation.y,b.ic_.rotation.z-b.v.x/T_.r*dt)}}
  if(T_.fitil){tz.set(0,T_.fitil*T_.b-T_.r,0).applyQuaternion(b.ic_.quaternion).add(b.p);if(rnd()<.8)chaos.sparks.emit(tz.x,tz.y,tz.z,(rnd()-.5)*1.4,rnd()*1.4,(rnd()-.5)*1.4,{color:'#ffc060',s:.03,life:.25,g:5,d:1});if((b.fs=(b.fs||0)-dt)<0){b.fs=.7;ses('sizzle',b.p,{vol:.14,rate:1.5,m:14})}}
  if(b.f0){const k=b.t/b.f0;b.bip-=dt;if(b.bip<0&&b.k!=='b_duman'&&b.k!=='b_osuruk'){b.bip=max(.07,.5*(1-k));b.yan=.05;ton(b.p,{f:b.k==='b_tavuk'?1500:1180,dur:.045,vol:.12,type:'square'})}if(b.yan>0){b.yan-=dt;chaos.sparks.emit(b.p.x,b.p.y+T_.r+.03,b.p.z,0,0,0,{color:'#ff2d1c',s:.13,life:.03,g:0,d:0})}}
  if(b.lamba)b.lamba.visible=(simdi*(b.f0?4+b.t*4:1.4))%1<.5
  // yerde tehlike halkası: menzile yakınsan görürsün
  const teh=T_.h>20&&!T_.mermi&&T_.R&&uzak(b.p)<T_.R+3&&!(b.k==='b_kumanda'&&mi);b.halka.visible=teh;if(teh){const s=T_.R*(.98+.02*sin(simdi*12));b.halka.scale.setScalar(s);b.halka.position.set(b.p.x,taban(b.p.x,b.p.y+.3,b.p.z)+.05,b.p.z)}
  // tekme: koşarak çarpan topu gibi sürer
  if(T_.tekme&&!b.yap&&b.t>.25&&ctx.ayakta()&&simdi-(b.tk||0)>.35){const dx=b.p.x-P.x,dz=b.p.z-P.z,l=hypot(dx,dz),h=ctx.hiz(),s=hypot(h.x,h.z);if(l<.5+T_.r&&abs(b.p.y-P.y)<.6&&s>1.5&&(dx*h.x+dz*h.z)>0){b.tk=simdi;const q=6+s*1.1,v=V(h.x/s*q,2.6,h.z/s*q);b.yuru=0;b.v.copy(v);b.p.y+=.05;yolla('v',b.sahip,b.no,...u3(b.p),...u3(v));ses('impact_soft_heavy',b.p,{vol:.6})}}
  if(b.k==='b_zipzip'&&b.dur&&b.t>.5&&(b.zz=(b.zz||0)-dt)<0){const l=hypot(b.p.x-P.x,b.p.z-P.z);if(l<.5&&P.y-b.p.y<.35&&P.y-b.p.y>-.4&&ctx.ayakta()){b.zz=.8;zipla(b);yolla('z',b.sahip,b.no);if(!kim(b.sahip))ctx.vur({n:B.b_zipzip.h,x:0,z:0,k:b.k,w:0},b.sahip);if(fight.hp>0)ctx.firlat(0,18.4,0,1)}}
  if(b.ti>0){b.ti-=dt;const t=b.m.getObjectByName('tepsi');if(t)t.position.y=.1+max(0,sin((.45-b.ti)*14))*max(0,b.ti)*.55}
  // sakız: sırtımdaysa çömelerek ya da suya girerek söker
  if(b.yap?.pid===ben()&&!mi){if(!b.uyar){b.uyar=1;notify('Üstüne sakız bomba yapıştı. Çömel ya da suya gir, düşsün.',2600)}b.cz=ctx.comeldi()?(b.cz||0)+dt:0;if(b.cz>.8||ctx.suda()){yolla('s',b.sahip,b.no);sok(b);notify('Söktün.',900)}}
  if(!mi){if(b.f0&&b.t>b.f0+2.5||b.t>90)sonuk(b);return}
  if(b.f0&&b.t>=b.f0||T_.omur&&b.t>T_.omur){bitir(b);return}if(!b.f0&&!T_.omur&&!T_.azami&&b.t>12||b.t>150){yolla('i',b.no);sonuk(b);return}
  if(b.k==='b_tavuk'&&b.t>.9&&!b.yap&&b.v.y===0)yuru(b,dt)
 }
 const ILERI=V(0,0,-1),YUK=V(0,1,0)
 const tak=b=>ses(b.k==='b_sakiz'?'foamhit':b.k==='b_zipzip'?'board':'impact_metal_light',b.p,{vol:.6,rate:b.k==='b_sakiz'?.8:1})
 const sok=b=>{b.yap=null;b.dur=0;b.v.set(0,1,0);b.p.y+=.1;ses('foamhit',b.p,{vol:.5,rate:1.4});b.f0&&(b.p.x+=sin(b.no)*.5)}
 const zipla=b=>{b.ti=.45;ses('slingshot',b.p,{vol:.9,rate:.7});ton(b.p,{f:180,to:900,dur:.4,vol:.22,type:'triangle'});for(let i=0;i<8;i++){const a=i/8*TAU;puf.at(b.p.x,b.p.y,b.p.z,cos(a)*4,.6,sin(a)*4,{renk:'#d8d2c6',s0:.1,s1:.5,a:.4,L:.5,s:5})}}
 // tavuk: en yakın rakibe koşar, engelde zıplar
 function hedefBul(b){let e=null,D=22;for(const q of kisiler())if(ctx.dusman(q.pid)){const d=b.p.distanceTo(q.p);if(d<D){D=d;e=q.p}}for(const q of ctx.komsular()){const d=hypot(b.p.x-q.x,b.p.z-q.z);if(d<D){D=d;e=q}}return e}
 function yuru(b,dt){if(!b.yuru){b.yuru=1;b.yon=atan2(-b.v.x,-b.v.z);b.hy=0}b.ara=(b.ara||0)-dt;if(b.ara<0){b.ara=.25;b.he=hedefBul(b);if(!b.he)b.tu=(b.tu??b.yon)+(rnd()-.5)*1.6}
  const he=b.he,y=he?atan2(-(he.x-b.p.x),-(he.z-b.p.z)):b.tu??b.yon;b.yon+=clamp(atan2(sin(y-b.yon),cos(y-b.yon)),-dt*7,dt*7);const s=5*dt,x=b.p.x-sin(b.yon)*s,z=b.p.z-cos(b.yon)*s,yy=taban(x,b.p.y+.45,z);
  if(kat(x-sin(b.yon)*.12,b.p.y+.25,z-cos(b.yon)*.12,b.ic)===2||abs(yy-b.p.y)>.75){b.yon+=dt*9*(b.no%2?1:-1);b.tu=b.yon}else{b.p.x=x;b.p.z=z}
  b.p.y+=(taban(b.p.x,b.p.y+.4,b.p.z)+B.b_tavuk.r-b.p.y)*min(1,dt*14);b.yl=(b.yl||0)-dt;if(b.yl<0){b.yl=.125;yolla('t',b.no,...u3(b.p),y2(b.yon))}
  if(he&&b.t>1.3&&hypot(he.x-b.p.x,he.z-b.p.z)<1.05)bitir(b)}
 function tavukGor(b,dt){if(!b.yuru)return;if(b.hd&&!kim(b.sahip)){const k=1-exp(-dt*12);b.p.x+=(b.hd[0]-b.p.x)*k;b.p.y+=(b.hd[1]-b.p.y)*k;b.p.z+=(b.hd[2]-b.p.z)*k;b.yon+=atan2(sin(b.hd[3]-b.yon),cos(b.hd[3]-b.yon))*k;b.m.position.copy(b.p)}
  const f=b.t*24;b.ic_.rotation.set(sin(f*2)*.06,b.yon,sin(f)*.13);b.ic_.position.y=abs(sin(f))*.035;for(const i of [0,1]){const a=b.m.getObjectByName('ayak'+i),k=b.m.getObjectByName('kanat'+i);if(a)a.rotation.x=sin(f+i*pi)*.9;if(k)k.rotation.z=(i?1:-1)*(.25+abs(sin(f))*.5)}const c=b.m.getObjectByName('kurma');if(c)c.rotation.y+=dt*9
  if((b.gd=(b.gd||0)-dt)<0){b.gd=.32+rnd()*.25;ton(b.p,{f:620+rnd()*160,to:420,dur:.07,vol:.16,type:'sawtooth'});ton(b.p,{f:900,to:520,dur:.05,vol:.09,type:'square'});if(rnd()<.4)chaos.bits.emit(b.p.x,b.p.y+.2,b.p.z,(rnd()-.5)*2,1.6,(rnd()-.5)*2,{color:'#fbf8ef',s:.04,life:1.4,g:2,d:2,flutter:4})}}
 // ── nişan yayı: gerçek uçuş kuralıyla
 const nokG=new T.SphereGeometry(.032,8,6),nok=new T.InstancedMesh(nokG,new T.MeshBasicMaterial({color:'#d4ff1e',transparent:true,opacity:.95,depthTest:false}),46),hed=new T.Mesh(cemG,new T.MeshBasicMaterial({color:'#d4ff1e',transparent:true,opacity:.75,depthTest:false,side:T.DoubleSide,depthWrite:false})),mat=new T.Matrix4();nok.frustumCulled=false;nok.renderOrder=hed.renderOrder=9;hed.rotation.x=-pi/2;nok.visible=hed.visible=false;scene.add(nok,hed)
 const deneme={k:'',p:V(),v:V(),ic:false}
 function yay(k,from,vel){const b=deneme;b.k=k;b.p.copy(from);b.v.copy(vel);b.ic=icM(from);let n=0,son=0,bitti=false;const omur=B[k].f||4;for(let i=0;i<420&&!bitti&&n<46;i++){if(i%5===4){const s=.55+b.p.distanceTo(cam.position)*.085;mat.makeScale(s,s,s).setPosition(b.p);nok.setMatrixAt(n++,mat)}ucus(b,1/90,(q,t)=>{son++;if(B[k].carp||B[k].yapis||k==='b_zipzip'||t===1||son>2)bitti=true;return !bitti});if(i/90>omur)bitti=true}
  nok.count=n;nok.instanceMatrix.needsUpdate=true;nok.visible=true;hed.visible=true;const y=taban(b.p.x,b.p.y+.3,b.p.z);hed.position.set(b.p.x,max(y,-60)+.05,b.p.z);hed.scale.setScalar(max(.5,B[k].R))}
 const gizle=()=>{nok.visible=hed.visible=false}
 // ── tuşlar
 function bas(k){const T_=B[k];if(!T_||!ctx.izin(1)||tut)return false;if(stok[k]<1){if(simdi-(son.bos||-9)>1){son.bos=simdi;bank.play('dryfire',{vol:.4});notify('Doluyor: '+ceil(T_.d-(dolum[k]||0))+' saniye',900)}return true}
  tut={k,t:0,kisa:0};if(T_.pim){bank.play('canopen',{vol:.5,rate:1.5});ses('impact_metal_light',P,{vol:.2,delay:.2,rate:1.6})}else if(k==='b_kara'||k==='b_ates')bank.play('sizzle',{vol:.3});else if(k==='b_tavuk')for(let i=0;i<5;i++)chaos.tone({f:1900+i*120,dur:.02,vol:.05,delay:i*.06,type:'square'});return true}
 function birak(){const t=tut;tut=null;gizle();if(!t||!ctx.izin())return;const T_=B[t.k];stok[t.k]--;if(!dolum[t.k])dolum[t.k]=0
  let {from,vel}=ctx.vektor(t.k,T_.v);if(t.kisa){from=V(P.x-sin(ctx.yaw())*.5,P.y+.45,P.z-cos(ctx.yaw())*.5);vel=V(-sin(ctx.yaw())*7.5,1.2,-cos(ctx.yaw())*7.5)}else if(kat(from.x,from.y,from.z,icM(P))===2||!gorus(V(P.x,P.y+1.45,P.z),from))from=V(P.x,P.y+1.45,P.z)
  at(t.k,from,vel,T_.f?max(.05,T_.f-(t.k==='b_el'?t.t:0)):0);ctx.atti();bank.play('swing2',{vol:.5});son.atis=simdi;if(t.k==='b_tavuk')ton(P,{f:700,to:1300,dur:.3,vol:.2,type:'sawtooth'})}
 // sağ tık: basılı tutarken kısa yuvarlama; kumandalıda tetik. true: iş görüldü
 function sag(k){if(tut){tut.kisa=1;birak();return true}if(k==='b_kumanda'){const L=[...liste.values()].filter(b=>kim(b.sahip)&&b.k==='b_kumanda'&&b.t>.3);bank.play('ui_click_002',{vol:.5})||chaos.tone({f:1500,dur:.04,vol:.1,type:'square'});if(!L.length)notify('Önce bomba koy.',900);L.forEach((b,i)=>setTimeout(()=>bitir(b),120+i*150));return true}return B[k]&&k[0]==='b'?(bas(k),tut&&(tut.kisa=1,birak()),true):false}
 // ── silahlar: mermi ve kanca
 function sik(k,m){const {to}=ctx.vektor(k,1),d=to.clone().sub(m);if(d.lengthSq()<.5)cam.getWorldDirection(d);d.normalize();
  if(k==='s_kanca')return kanca(m,to);const v=k==='s_sekme'?ctx.coz(m,to,B[k].v):d.multiplyScalar(B[k].v);at(k,gorus(V(P.x,P.y+1.4,P.z),m)?m.clone():V(P.x,P.y+1.4,P.z),v,0)
  if(k==='s_roket'){ses('foamgun',P,{vol:.9,rate:.55});ses('rocketup',P,{vol:.5,rate:1.4});const g=v.clone().normalize();for(let i=0;i<14;i++)puf.at(m.x-g.x*1,m.y-g.y,m.z-g.z*1,-g.x*(3+rnd()*4)+(rnd()-.5)*2,(rnd()-.5)*2,-g.z*(3+rnd()*4)+(rnd()-.5)*2,{renk:'#b9b4ab',s0:.2,s1:.9,a:.45,L:.9,s:3})}else{ses('foamgun',P,{vol:.9,rate:.8});ses('slide',P,{vol:.3,delay:.12});for(let i=0;i<5;i++)puf.at(m.x,m.y,m.z,(rnd()-.5)+v.x*.06,.4,(rnd()-.5)+v.z*.06,{renk:'#c9c6c0',s0:.1,s1:.45,a:.4,L:.6,s:3})}}
 const ipG=new T.CylinderGeometry(.011,.011,1,6).translate(0,.5,0),ipM=new T.MeshStandardMaterial({color:'#c9b48a',roughness:.9}),ipler=new Map()
 function ipCek(pid,hedef,tur){ipKes(pid);const m=new T.Mesh(ipG,ipM),u=kancaUcu();m.frustumCulled=false;scene.add(m,u);const i={m,u,h:hedef,t:0,tur,pid};ipler.set(pid,i);return i}
 function ipKes(pid){const i=ipler.get(pid);if(i){scene.remove(i.m,i.u);ipler.delete(pid)}}
 const elYer=pid=>{if(kim(pid)){const m=ctx.namlu();return m||V(P.x,P.y+1.3,P.z)}const q=yerOf(pid);return q&&V(q.x,q.y+1.3,q.z)}
 function kanca(m,to){ses('slingshot',P,{vol:.8,rate:.8});ses('zipline',P,{vol:.4,rate:1.5});const d=m.distanceTo(to);const o=cam.position,f=cam.getWorldDirection(V()),atla=max(.2,m.clone().sub(o).dot(f));let kisi=null,D=min(d+.6,35);for(const q of kisiler()){for(const y of [.4,1,1.55]){const x=V(q.p.x,q.p.y+y,q.p.z).sub(o),t=x.dot(f);if(t<atla||t>38)continue;const e=sqrt(max(0,x.lengthSq()-t*t));if(e<.42&&t-atla<D+.5){D=t-atla;kisi=q}}}
  const uc=kisi?V(kisi.p.x,kisi.p.y+1.1,kisi.p.z):d>35?m.clone().add(to.clone().sub(m).setLength(35)):to.clone(),bod=!kisi&&chaos.rayBodies(o.clone().addScaledVector(f,atla),f,min(36,d+.6)),i=ipCek(ben(),uc,'gidis');yolla('k',...u3(uc),kisi?1:0);const s=uc.distanceTo(m)/62
  i.sure=s;i.son=()=>{if(kisi){ses('impact_punch_medium',uc,{vol:.6});i.tur='donus';yolla('c',kisi.pid,...u3(P));return}if(bod){const b=bod.b||bod.body;if(b?.vel){chaos.wake(b);b.vel.set((P.x-b.pos.x)*1.9,4.5,(P.z-b.pos.z)*1.9)}i.tur='donus';return}
   const kk=[[0,0,0],[f.x*.12,f.y*.12,f.z*.12],[0,-.08,0]].some(q=>kat(uc.x+q[0],uc.y+q[1],uc.z+q[2],icM(P)));if(!kk||d>35){i.tur='donus';return}ses('impact_metal_light',uc,{vol:.7,rate:.8});i.tur='gergin';if(ctx.ayakta()&&ctx.izin()){rop={h:uc,t:0,i,takil:0};ctx.kancaBas()}else i.tur='donus'}}
 // kancayla uçuş: hızı döndürür, bitince null. zipla: Boşluk basıldı
 function cekim(dt,zipla){if(!rop)return null;const r=rop,e=V(P.x,P.y+1,P.z),d=r.h.clone().sub(e),l=d.length();r.t+=dt;d.divideScalar(l||1);r.v=min(23,(r.v||9)+dt*42);const v=d.clone().multiplyScalar(r.v);
  if(zipla||l<1.35||r.t>2.4||r.takil>.14||!ctx.izin()){rop=null;ipKes(ben());const y=zipla?max(6.5,v.y*.7+3):l<1.35?max(5.6,v.y*.35):v.y*.5;ctx.firlat(v.x*.62,y,v.z*.62,1);return null}return v}
 // ── ağdan gelen
 net.on('bo',(a,from)=>{if(!Array.isArray(a)||from===net.pid||!ctx.gorunur())return;const pe=ctx.peers().get(from);if(!pe||!!pe.pose[8]!==bahce())return;const bul=(s,n)=>liste.get(id(s,n)),s=a[0]
  if(s==='a'){const [,n,k,,,,,,,f,ek]=a;if(!B[k]||!yer3(a,3)||!yer3(a,6)||!Number.isFinite(n)||[...liste.values()].filter(b=>b.sahip===from).length>14)return;kur(from,n,k,V(a[3],a[4],a[5]),V(a[6],a[7],a[8]).clampLength(0,40),clamp(+f||0,0,8),ek);if(k==='s_roket'||k==='s_sekme')ses('foamgun',V(a[3],a[4],a[5]),{vol:.9,rate:k==='s_roket'?.55:.8});else ses('swing',V(a[3],a[4],a[5]),{vol:.4})}
  else if(s==='p'){const [,n,k]=a;if(!B[k]||!yer3(a,3))return;const b=bul(from,n);if(b)sil(b);const t=simdi;if((son['p'+from]||0)>t-.05&&(son['c'+from]=(son['c'+from]||0)+1)>8)return;if(son['p'+from]<t-.05)son['c'+from]=0;son['p'+from]=t;patlat(from,n,k,V(a[3],a[4],a[5]),a[6])}
  else if(s==='t'){const b=bul(from,a[1]);if(b&&yer3(a,2)){if(!b.yuru){b.yuru=1;b.yon=+a[5]||0;b.p.set(a[2],a[3],a[4])}b.hd=[a[2],a[3],a[4],+a[5]||0]}}
  else if(s==='y'){const b=bul(from,a[1]);if(b&&yer3(a,3)){b.v.set(0,0,0);if(a[2]){b.yap={pid:a[2],d:V(a[3],a[4],a[5]).clampLength(0,2.5)}}else{b.p.set(a[3],a[4],a[5]);b.dur=1}tak(b)}}
  else if(s==='v'){const b=bul(a[1],a[2]);if(b&&yer3(a,3)&&yer3(a,6)&&b.p.distanceTo(V(a[3],a[4],a[5]))<(b.k==='s_roket'?14:7)){b.dur=0;b.yap=null;b.p.set(a[3],a[4],a[5]);b.v.set(a[6],a[7],a[8]).clampLength(0,b.k==='s_roket'?30:20);b.yuru=0;b.tk=simdi}}
  else if(s==='h'){if(a[1]===net.pid){const b=bul(net.pid,a[2]);if(b&&B[b.k].vurulur)bitir(b)}}
  else if(s==='s'){const b=bul(a[1],a[2]);if(b?.yap?.pid===from)sok(b)}
  else if(s==='z'){const b=bul(a[1],a[2]);if(b)zipla(b)}
  else if(s==='f'){const g=alan.find(q=>q.tip==='gaz'&&q.sahip===from&&q.no===a[2]);if(g)setTimeout(()=>yan(g),60)}
  else if(s==='i'){const b=bul(from,a[1]);if(b)sonuk(b)}
  else if(s==='k'){if(!yer3(a,1))return;const h=V(a[1],a[2],a[3]),i=ipCek(from,h,'gidis'),e=elYer(from);i.sure=e?e.distanceTo(h)/62:.2;i.son=()=>{i.tur=a[4]?'donus':'gergin'};ses('slingshot',e||h,{vol:.7,rate:.8})}
  else if(s==='c'){if(a[1]===net.pid&&yer3(a,2)&&ctx.ayakta()){const d=V(a[2]-P.x,0,a[4]-P.z),l=d.length();if(l<1.5||l>40)return;d.divideScalar(l);const q=min(19,l*1.55);ctx.firlat(d.x*q,min(8,4.5+l*.09),d.z*q);bank.play('hurt',{vol:.3});notify((pe.name||'Biri')+' seni kancayla çekti.',1300)}}
 })
 net.on('_left',pid=>{for(const b of [...liste.values()])if(b.sahip===pid)sonuk(b);else if(b.yap?.pid===pid){b.yap=null;b.dur=0}ipKes(pid)})
 // ── kare
 function update(dt){simdi+=dt;agir=max(0,agir-dt);kor=max(0,kor-dt)
  for(const k of BOMBALAR)if(stok[k]<B[k].n){dolum[k]=(dolum[k]||0)+dt;if(dolum[k]>=B[k].d){dolum[k]=0;stok[k]++}}else dolum[k]=0
  if(tut){tut.t+=dt;if(ctx.elde()!==tut.k||!ctx.izin()){if(tut.k==='b_el'&&tut.t>.4&&ctx.izin())birak();else{tut=null;gizle()}}else if(tut.k==='b_el'&&tut.t>=B.b_el.f){const q=tut;tut=null;gizle();stok[q.k]--;const n=no++;const p=V(P.x-sin(ctx.yaw())*.4,P.y+1.2,P.z-cos(ctx.yaw())*.4);yolla('p',n,q.k,...u3(p),0);patlat(ben(),n,q.k,p);if(simdi-(son.not||-99)>20){son.not=simdi;notify('Elinde patladı.',1400)}}
   else if(tut.t>.07&&!ctx.basili())birak();else{const {from,vel}=ctx.vektor(tut.k,B[tut.k].v);yay(tut.k,from,vel);ctx.don();if(tut.k==='b_el'){tut.bip=(tut.bip||0)-dt;if(tut.bip<0){tut.bip=max(.08,.5*(1-tut.t/3));chaos.tone({f:1180,dur:.04,vol:.07,type:'square'})}}}}
  else if(nok.visible)gizle()
  for(const b of [...liste.values()]){if(b.yok)continue;adim(b,dt);if(!b.yok&&b.k==='b_tavuk')tavukGor(b,dt)}
  for(const a of [...alan])alanAdim(a,dt)
  for(let i=dusen.length-1;i>=0;i--){const q=dusen[i];q.t+=dt;const u=q.t/.85;q.m.position.y=q.y+24*(1-u*u);if(u>=1){scene.remove(q.m);dusen.splice(i,1);const p=V(q.x,q.y+.15,q.z);gorsel(p,2.4,{kucuk:1,iz:1});for(let j=0;j<16;j++){const a=rnd()*TAU,s=1.5+rnd()*3;chaos.bits.emit(p.x,p.y,p.z,cos(a)*s,2+rnd()*3,sin(a)*s,{color:'#f6f4ea',s:.05,life:.9,g:12,d:.5})}etkile(q.sahip,'b_marti',p,B.b_marti.h,2.4,B.b_marti.it)}}
  if(kus){kus.t+=dt;const s=(kus.t-3.4)*13,f=kus.w;kus.g.position.set(kus.a.p.x-sin(f)*s,kus.a.p.y+24,kus.a.p.z-cos(f)*s);kus.L.forEach((b,i)=>{const k=sin(kus.t*9+i*1.3)*.45;b.k0.rotation.z=k+.1;b.k1.rotation.z=-k-.1});if(kus.t>7){scene.remove(kus.g);kus=null}}
  for(const [pid,i] of ipler){i.t+=dt;const e=elYer(pid);if(!e||i.t>4){ipKes(pid);continue}if(i.tur==='gidis'){const k=min(1,i.t/max(.03,i.sure));i.u.position.lerpVectors(e,i.h,k);if(k>=1){i.t0=i.t;i.son()}}else if(i.tur==='donus'){i.u.position.lerpVectors(i.h,e,min(1,(i.t-i.t0)/.4));if(i.t-i.t0>.4){ipKes(pid);continue}}else{i.u.position.copy(i.h);if(!kim(pid)&&(i.t-i.t0>2.4||e.distanceTo(i.h)<1.8)){ipKes(pid);continue}}
   const d=i.u.position.clone().sub(e),l=d.length()||.01;i.m.position.copy(e);i.m.scale.y=l;i.m.quaternion.setFromUnitVectors(YUK,d.divideScalar(l));i.u.quaternion.setFromUnitVectors(ILERI,d)}
  puf.adim(dt,cam)}
 const g1=V(),g2=V()
 return {puf,bas,sag,sik,update,cekim,BILGI:B,kat,gorsel,gorus,taban,kisiler,ses,ton,tutustur,
  // v47: buz ateşi söndürür; çekim eldiveni gelen bombayı döndürür
  sondur(s,n){const a=alan.find(q=>q.tip==='ates'&&q.sahip===s&&q.no===n);if(!a||a.son-a.t<.9)return;a.son=a.t+.8;for(let i=0;i<14;i++)puf.at(a.p.x+(rnd()-.5)*a.R,a.p.y+.2,a.p.z+(rnd()-.5)*a.R,0,1.6,0,{renk:'#eef4f8',s0:.3,s1:1.4,a:.5,L:1.5});ses('sizzle',a.p,{vol:.6,rate:1.3})},
  yonelt(b,v){b.v.copy(v);b.yuru=0;b.dur=0;b.yap=null;b.tk=simdi;yolla('v',b.sahip,b.no,...u3(b.p),...u3(v))},
  // kurşun bomba buldu mu
  cast(o,d,m){let r=null;for(const b of liste.values()){if(!B[b.k].vurulur||b.t<.4)continue;const x=b.p.x-o.x,y=b.p.y+(b.k==='b_tavuk'?.12:0)-o.y,z=b.p.z-o.z,t=x*d.x+y*d.y+z*d.z;if(t<0||t>m)continue;const e=x*x+y*y+z*z-t*t,R=b.k==='b_tavuk'?.26:.17;if(e<R*R&&(!r||t<r.D))r={D:t,hit:b.vr||(b.vr=()=>kim(b.sahip)?bitir(b):yolla('h',b.sahip,b.no))}}return r},
  // iki nokta arasında duman var mı (isim, can çubuğu ve bot görüşü için)
  perde(a,b){for(const q of alan){if(q.tip!=='duman'||q.t<.6||q.t>q.son-1.5)continue;g1.copy(b).sub(a);const l=g1.lengthSq()||1,t=clamp(g2.copy(q.p).setY(q.p.y+1).sub(a).dot(g1)/l,0,1);if(g2.copy(a).addScaledVector(g1,t).distanceTo(tz.copy(q.p).setY(q.p.y+1))<q.R*.8)return true}return false},
  temizle(){for(const b of [...liste.values()])sil(b);for(const a of [...alan])kapat(a);for(const q of dusen)scene.remove(q.m);dusen=[];for(const p of [...ipler.keys()])ipKes(p);rop=null;tut=null;gizle();puf.p.length=0;if(kus){scene.remove(kus.g);kus=null}},
  duman:{get renk(){return dumanRenk},set renk(v){dumanRenk=v}},
  yazi(k){const T_=B[k];return T_&&k[0]==='b'?{ad:T_.ad,n:stok[k],m:T_.n,sn:stok[k]<T_.n?ceil(T_.d-(dolum[k]||0)):0}:null},
  doldur(){for(const k of BOMBALAR)stok[k]=B[k].n},
  get tutuyor(){return !!tut},get kancada(){return !!rop},takildi(v){if(rop)rop.takil=v<0?0:rop.takil+v},kancaBirak(){if(rop){rop=null;ipKes(ben())}},get agir(){return agir>0},get kor(){return kor>0},liste,alan,stok,at,patlat,puf}
}
