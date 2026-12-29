import * as T from './three.js'
import {ball,stick,join,paint} from './gcan.js'
// ═══════════════ v72 olta: elde bükülen kamış, savurma, çekişme, sudan çıkan balık ═══════════════
// Kamış avatarın elinde durur (avatar2 kurar ve o.uc'a ucunu yazar); ip, şamandıra ve balık burada çizilir. Aynı çizim odadaki herkes için geçerli.
// o: {st, x, z, g, k, kg, t0, uc}. st: 1 savurma, 2 bekleme, 3 vurdu, 4 çekişme, 5 tutuldu
const {sin,cos,abs,min,max,hypot,PI:pi,random:rnd,exp,cbrt,floor}=Math,clamp=(v,a,b)=>v<a?a:v>b?b:v,yum=u=>u*u*(3-2*u)
export const SAVUR=.95,GOSTER=3
// ── kamış: +y boyunca uzar, -z yönüne bükülür
const BOY=2.35,HK=14,CV=6
export function oltaKamis(){
 const g=new T.Group(),geo=new T.BufferGeometry(),n=(HK+1)*(CV+1),pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3),ix=[],C=new T.Color()
 for(let i=0;i<=HK;i++)for(let j=0;j<=CV;j++){const k=(i*(CV+1)+j)*3,u=i/HK;C.set(u<.14?'#7a5636':u<.17||abs(u-.45)<.03||abs(u-.72)<.03?'#c9a227':'#23262b');col.set([C.r,C.g,C.b],k);if(i<HK&&j<CV){const a=i*(CV+1)+j,b=a+CV+1;ix.push(a,a+1,b,b,a+1,b+1)}}
 geo.setIndex(ix);for(const [a,b] of [['position',pos],['normal',nor],['color',col]])geo.setAttribute(a,new T.BufferAttribute(b,3).setUsage(T.DynamicDrawUsage))
 const m=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.15,side:T.DoubleSide}));m.frustumCulled=false;m.castShadow=true;g.add(m)
 // makara: gövde, tambur, kol
 const mk=new T.Group(),mt=new T.MeshStandardMaterial({color:'#aeb4ba',metalness:.8,roughness:.3}),ko=new T.MeshStandardMaterial({color:'#1a1c20',roughness:.5}),cy=(r,h,mm)=>{const q=new T.Mesh(new T.CylinderGeometry(r,r,h,16),mm);q.castShadow=true;return q}
 const t1=cy(.036,.05,mt);t1.rotation.z=pi/2;mk.add(t1);const t2=cy(.022,.075,ko);t2.rotation.z=pi/2;mk.add(t2);const kol=new T.Group(),k1=cy(.005,.075,mt);k1.position.y=.032;kol.add(k1);const k2=cy(.011,.034,ko);k2.rotation.z=pi/2;k2.position.set(-.018,.07,0);kol.add(k2);kol.position.x=-.045;mk.add(kol);mk.position.set(0,.26,-.055);g.add(mk)
 const uc=new T.Object3D();g.add(uc);let son=-9
 g.userData.bend=v=>{if(abs(v-son)<.002)return;son=v;let y=0,z=0,a=0;const ds=BOY/HK;for(let i=0;i<=HK;i++){const u=i/HK,r=.0135*(1-u)+.0042;if(i){a=v*1.75*u*u;y+=cos(a)*ds;z-=sin(a)*ds}for(let j=0;j<=CV;j++){const q=j/CV*2*pi,k=(i*(CV+1)+j)*3,c=cos(q),s=sin(q);nor[k]=c;nor[k+1]=s*sin(a);nor[k+2]=s*cos(a);pos[k]=c*r;pos[k+1]=y+s*sin(a)*r-.16;pos[k+2]=z+s*cos(a)*r}}uc.position.set(0,y-.16,z);geo.attributes.position.needsUpdate=geo.attributes.normal.needsUpdate=true}
 g.userData.bend(0);g.userData.uc=uc;g.userData.kol=kol;return g
}
// ── balıklar: burun +y, sırt +z. boy 1 metreye göre
const TUR=[ // [yükseklik, kalınlık, sırt, karın, kuyruk rengi, desen]
 {h:.115,w:.075,s:'#5f7484',b:'#e4e9ea',f:'#7f8e98'},
 {h:.175,w:.095,s:'#7c5a24',b:'#e6c26a',f:'#a8542a',pul:1},
 {h:.115,w:.080,s:'#5c6a45',b:'#e6e4cf',f:'#8a8f60',cizgi:1},
 {h:.090,w:.070,s:'#3f5b32',b:'#e9e6c4',f:'#a5642e',benek:1,burun:1},
 {h:.110,w:.125,s:'#34342f',b:'#cfc8b4',f:'#3a3732',biyik:1}]
const MAT=new T.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.18,envMapIntensity:.9,side:T.DoubleSide})
const depo=[]
export function balikGeo(k){
 if(depo[k])return depo[k]
 const q=TUR[k]||TUR[0],L=[],A=new T.Color(q.s),Bc=new T.Color(q.b),C=new T.Color()
 // gövde kesiti: burundan (y .5) kuyruk sapına (y -.36)
 const N=22,M=16,P=[],K=[],I=[];const prof=u=>q.biyik?(u<.16?Math.sqrt(u/.16)*.92:u<.34?.92+.08*sin((u-.16)/.18*pi):max(.13,1-(u-.34)*1.36)):q.burun?(u<.24?.12+.58*(u/.24)**.8:u<.7?.7+.3*sin((u-.24)/.46*pi):.7-(u-.7)*1.75):(u<.32?Math.sqrt(u/.32):max(.18,1-((u-.32)/.68)**1.5*.86))
 for(let i=0;i<=N;i++){const u=i/N,r=max(.012,prof(u)),y=.5-u*.86;for(let j=0;j<=M;j++){const a=j/M*2*pi,x=sin(a)*q.w*.5*r*1.1,z=cos(a)*q.h*r*.62;P.push(x,y,z);const s=clamp(cos(a)*.75+.5,0,1);C.copy(Bc).lerp(A,s*s*(3-2*s));if(q.cizgi&&cos(a)>-.25&&sin(u*34)>.35)C.multiplyScalar(.62);if(q.benek&&cos(a)>-.45&&sin(u*47+j*2.1)*sin(j*1.9+u*13)>.42)C.lerp(Bc,.6);if(q.pul)C.multiplyScalar(.86+.2*((i+j)%2));if(u>.2&&u<.225)C.multiplyScalar(.7);K.push(C.r,C.g,C.b);if(i<N&&j<M){const v=i*(M+1)+j,w=v+M+1;I.push(v,w,v+1,w,w+1,v+1)}}}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();{const nn=g.attributes.normal,m=M+1;for(let i=0;i<=N;i++){const a=i*m,b=a+M,x=nn.getX(a)+nn.getX(b),y=nn.getY(a)+nn.getY(b),z=nn.getZ(a)+nn.getZ(b),l=hypot(x,y,z)||1;nn.setXYZ(a,x/l,y/l,z/l);nn.setXYZ(b,x/l,y/l,z/l)}}g.setAttribute('color',new T.Float32BufferAttribute(K,3));L.push(g.toNonIndexed())
 // yüzgeçler: yz düzleminde ince yaprak
 const yap=(pts,c,rot)=>{const s=new T.Shape();pts.forEach(([a,b],i)=>i?s.lineTo(a,b):s.moveTo(a,b));const e=new T.ShapeGeometry(s);e.rotateY(-pi/2);if(rot)rot(e);L.push(paint(e,c))},h=q.h
 yap(q.biyik?[[h*.1,-.33],[-h*.1,-.33],[-h*.42,-.42],[-h*.34,-.5],[h*.34,-.5],[h*.42,-.42]]:[[h*.13,-.34],[-h*.13,-.34],[-h*.72,-.52],[-h*.12,-.45],[h*.12,-.45],[h*.72,-.52]],q.f)
 if(q.burun)yap([[h*.4,-.12],[h*1.05,-.2],[h*.8,-.29],[h*.24,-.28]],q.f);else if(q.biyik)yap([[h*.55,.2],[h*1.0,.14],[h*.52,.11]],q.f);else yap([[h*.52,.19],[h*1.16,.09],[h*.9,-.08],[h*.48,-.1]],q.f)
 yap(q.biyik?[[-h*.45,.02],[-h*.85,-.05],[-h*.55,-.3],[-h*.15,-.33]]:[[-h*.34,-.14],[-h*.85,-.22],[-h*.26,-.27]],q.f)
 for(const s of [-1,1]){yap([[0,0],[-h*.62,-.10],[-h*.18,-.13]],q.f,e=>{e.rotateZ(s*-.55);e.translate(s*q.w*.46,.24,-h*.18)});const ey=q.biyik?.44:q.burun?.36:.40,er=prof((.5-ey)/.86);L.push(ball(.016,s*q.w*.5*er*.93,ey,h*er*.24,.55,1,1,'#f2efe2',8),ball(.010,s*(q.w*.5*er*.93+.006),ey+.002,h*er*.24,.6,1,1,'#0b0b0b',7));if(q.biyik)L.push(stick(s*q.w*.42,.46,0,s*q.w*1.25,.40,-.03,.006,.002,q.s,5),stick(s*q.w*.2,.485,-h*.3,s*q.w*.4,.43,-h*.62,.004,.0015,q.b,4))}
 const G_=depo[k]=join(L.map(e=>{for(const a of Object.keys(e.attributes))if(!['position','normal','color'].includes(a))e.deleteAttribute(a);return e.index?e.toNonIndexed():e}));G_.computeBoundingSphere();return G_
}
export const balikBoy=kg=>clamp(.56*cbrt(max(.2,kg)),.42,1.35)
// ── ip, şamandıra ve balık. L: o listesi; liste dışında kalan çizim gizlenir
export function oltaDunya({B,O,ly,bank,chaos,cam}){
 const bobG=join([ball(.052,0,.03,0,1,1,1,'#e8322a',12),ball(.050,0,.008,0,1,1,1,'#f7f4ec',12),stick(0,.07,0,0,.17,0,.006,.005,'#f7f4ec',6),ball(.011,0,.175,0,1,1,1,'#d4ff1e',6)]),bobM=new T.MeshStandardMaterial({vertexColors:true,roughness:.35}),ipM=new T.LineBasicMaterial({color:'#eef3f4',transparent:true,opacity:.72}),NN=16,W_=new WeakMap(),hep=[],q=new T.Vector3(),v=new T.Vector3()
 const halkaG=new T.RingGeometry(.86,1,36).rotateX(-pi/2),halkalar=Array.from({length:6},()=>{const m=new T.Mesh(halkaG,new T.MeshBasicMaterial({color:'#e8fbff',transparent:true,opacity:0,depthWrite:false}));m.position.y=ly+.02;m.visible=false;B.add(m);return {m,t:9,s:1}});let hi=0
 const halka=(x,z,s)=>{const h=halkalar[hi++%6];h.t=0;h.s=s;h.m.position.x=x;h.m.position.z=z;h.m.visible=true}
 const uzak=(x,z)=>max(0,1-hypot(cam.position.x-O.x-x,cam.position.z-O.z-z)/38),sic=(x,z,n,g)=>chaos.burst(x+O.x,ly+.06,z+O.z,n,{color:'#e8fbff',s:.045,life:.7,g:9},1.1*g,2.6*g)
 const kur=()=>{const g=new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(NN*3),3).setUsage(T.DynamicDrawUsage)),ip=new T.Line(g,ipM);ip.frustumCulled=false;const bob=new T.Mesh(bobG,bobM),bal=new T.Mesh(balikGeo(0),MAT);bob.castShadow=bal.castShadow=true;bal.visible=false;for(const m of [ip,bob,bal]){m.userData.noStream=1;B.add(m)};const r={ip,bob,bal,p:new T.Vector3(),bos:true,sst:0,f:rnd()*9,sal:0,sv:0,k:-1};hep.push(r);return r}
 return {halka,guncel(L,dt,t){
  for(const r of hep)r.bos=true
  for(const o of L){let r=W_.get(o);if(!r){r=hep.find(e=>!e.o)||kur();r.o=o;W_.set(o,r);r.sst=0}r.bos=false;const uc=o.uc;if(!uc?.on){r.ip.visible=r.bob.visible=r.bal.visible=false;continue}
   const ux=uc.x-O.x,uy=uc.y,uz=uc.z-O.z,s=(performance.now()-o.t0)/1000,p=r.p,yeni=r.sst!==o.st;r.sst=o.st;r.ip.visible=true;let sark=.3
   if(o.st===1){const u=clamp((s-.40)/.5,0,1);if(u<=0)p.set(ux,uy-.32,uz);else{const e=1-(1-u)*(1-u);p.set(ux+(o.x-ux)*e,uy+(ly-uy)*u*u+sin(u*pi)*1.1,uz+(o.z-uz)*e)}if(u>=1&&!r.dus){r.dus=1;halka(o.x,o.z,1);sic(o.x,o.z,10,.7);bank.play('plop',{vol:.5*uzak(o.x,o.z)})}sark=u>=1?.35:.05}
   else r.dus=0
   if(o.st>1&&o.st<5){const e=1-exp(-dt*(o.st===4?9:14)),zor=o.st===4?clamp((o.cek||0),0,1):0;p.x+=(o.x-p.x)*e;p.z+=(o.z-p.z)*e;const dal=o.st===3?.09+.06*sin(t*24):o.st===4?.03+.05*zor+.02*sin(t*17):-.02*sin(t*2+r.f);p.y+=(ly-dal-p.y)*(1-exp(-dt*18));sark=o.st===2?.42:o.st===3?.08:.02+.12*(1-clamp(o.g*1.6,0,1))
    if(yeni&&o.st===3){halka(o.x,o.z,1.1);sic(o.x,o.z,14,.8);bank.play('plop',{vol:.6*uzak(o.x,o.z),rate:1.15})}
    if((o.st===4||o.st===3)&&(r.h=(r.h||0)-dt*(1+zor*2))<0){r.h=.62;halka(p.x,p.z,.55+zor*.8);if(zor>.35){sic(p.x,p.z,floor(6+zor*12),.6+zor*.5);bank.play('plop',{vol:.3*uzak(p.x,p.z),rate:.85+rnd()*.3})}}}
   r.bob.visible=o.st<5;r.bob.position.copy(p);r.bob.rotation.set(o.st===2?.12*sin(t*1.7+r.f):o.st===4?.7:0,0,o.st===2?.12*cos(t*1.3+r.f):0)
   // tutuldu: balık sudan fırlar, ipin ucunda çırpınır
   r.bal.visible=o.st===5
   if(o.st===5){const by=balikBoy(o.kg),ip=.34+by*.1;if(yeni||r.k!==o.k){r.k=o.k;r.bal.geometry=balikGeo(o.k);r.b0=p.clone();r.sal=.9;r.sv=0;halka(p.x,p.z,1.5);sic(p.x,p.z,30,1.25);bank.play('watersplash1',{vol:.45*uzak(p.x,p.z),rate:1.25})}
    const u=clamp(s/.55,0,1),e=yum(u);r.sv+=(-r.sal*34-r.sv*1.5)*dt;r.sal+=r.sv*dt;q.set(ux+sin(r.sal*.5)*.18,uy-ip,uz);p.set(r.b0.x+(q.x-r.b0.x)*e,r.b0.y+(q.y-r.b0.y)*e+sin(u*pi)*.7,r.b0.z+(q.z-r.b0.z)*e)
    const cir=max(0,1-s/2.3),sa=sin(s*19)*.42*cir;r.bal.scale.setScalar(by);r.bal.rotation.set(sa*.25,(o.yon||0)+pi/2+.35*sin(s*2.1),r.sal*.35+sa*.55,'YXZ');v.set(0,-.5*by,0).applyEuler(r.bal.rotation);r.bal.position.copy(p).add(v);sark=.01;if(u>=1&&rnd()<dt*16*cir)chaos.bits.emit(p.x+O.x,p.y-by*.8,p.z+O.z,(rnd()-.5)*.5,-.2,(rnd()-.5)*.5,{color:'#e8fbff',s:.022,life:.7,g:9})}
   const a=r.ip.geometry.attributes.position.array;for(let i=0;i<NN;i++){const u=i/(NN-1);a[i*3]=ux+(p.x-ux)*u;a[i*3+1]=max(ly+.01,uy+(p.y+(o.st<5?.08:0)-uy)*u-sin(u*pi)*sark);a[i*3+2]=uz+(p.z-uz)*u}r.ip.geometry.attributes.position.needsUpdate=true}
  for(const r of hep)if(r.bos){r.ip.visible=r.bob.visible=r.bal.visible=false;if(r.o){W_.delete(r.o);r.o=null}}
  for(const h of halkalar)if(h.t<1.7){h.t+=dt;h.m.scale.setScalar(.1+h.t*h.s*.75);h.m.material.opacity=.6*max(0,1-h.t/1.5);if(h.t>1.55)h.m.visible=false}
 }}
}
