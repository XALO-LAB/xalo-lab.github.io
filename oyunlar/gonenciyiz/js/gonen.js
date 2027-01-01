
import * as T from './three.js'
import {mergeGeometries} from './BufferGeometryUtils.js'
import {RoundedBoxGeometry} from './RoundedBoxGeometry.js'
import {loadModel,fit} from './assets.js'
import {kameriye} from './gmasa.js'
import {salla} from './social.js'
import {ADIM} from './ustu.js'
import {O,PLOT,OUT,PARK,COURT,ground,tex,addSolid,nearSolid,solidTop,solidWall,lakeQ,LAKE,leafy,rnd,uniforms as FU} from './forest.js'
const F_snow=FU.snowU
// ═══════════════ v18 Gönen evi, bahçe, park yeri ═══════════════
// Prefabrik ev arka duvara dar bir koridorla dayanır. Batıda havuz ev kotunda, önde beyaz fayans balkon.
// Plan (m): sundurma −12,4…−9,2 · yatak −9,2…−5 · mutfak −5…2,4 · salon 2,4…8,6 ; arka −13,4 · ön −6,4 · balkon/salon önü −3
const {sin,cos,abs,min,max,hypot,floor,PI:pi,atan2}=Math
export const FY=.54 // ev, balkon ve havuz kotu
export const HOUSE={x0:-12.4,x1:8.6,z0:-13.4,z1:-3,w:-9.2,k:-5,s:2.4,f:-6.4},WALLH=3.14
export const POOL_L={x0:-18.9,x1:-14.9,z0:-13.5,z1:-7.9},DECK={x0:PLOT.x0,x1:HOUSE.x0,z0:PLOT.z0,z1:-6.6}
// havuz dairesi: merdiven arka duvara yaslı, çamaşır koridorunun devamında batıya iner; dipteki sahanlıktan sola odaya girilir
export const CELLAR={x0:-14.65,x1:-9.3,z0:-13.85,z1:-10.99,y:-2.12},STAIR={x0:-13.6,x1:-10.45,z0:-15.02,z1:-13.95,n:14,t:.225},LAND={x0:-14.65,x1:-13.6,z0:-15.02,z1:-13.85}
const CORR=-9.1 // arka koridorun havuz ucundaki basamaklar
export const PORTAL={x:33,z:14.6},SPAWN_L=[33,11.4],GATEZ=-.3,ROLLT={x:-7.15,z:-5.22}
export const feet={y:0} // oyuncunun ayak kotu: bodrum ile üstündeki balkonu ayırır
const WC={x0:-5,x1:-3.6,z0:-11.5,z1:-9.45} // yatak odası kapısının yanındaki küçük tuvalet
const STEP={x0:-2.7,x1:1.5,z0:-3,z1:-1.65}
// duvarlar ve eşyalar: [x0,x1,z0,z1,alt,üst]
export const rects=[]
const solid=(x0,x1,z0,z1,y0=-1,y1=3.6,tag='')=>{const r=[min(x0,x1),max(x0,x1),min(z0,z1),max(z0,z1),y0,y1,tag];rects.push(r);return r}
export const platforms=[] // {x0,x1,z0,z1,y(x,z)}
const inR=(x,z,r)=>x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1
export const inCellar=(x,z,y=feet.y)=>y<-.45&&(inR(x,z,CELLAR)||inR(x,z,STAIR)||inR(x,z,LAND))
// köy evleri: döndürülmüş dikdörtgenler. Yerel u genişlik, v derinlik; kapı +v yüzünde, ortada
export const huts=[]
const hq={u:0,v:0}
export function hutAt(x,z,m=0){if(x<96)return null;for(const h of huts){const X=x-h.x,Z=z-h.z;if(X*X+Z*Z>90)continue;const u=X*h.c-Z*h.s,v=X*h.s+Z*h.c;if(abs(u)<h.w/2+m&&abs(v)<h.d/2+m){hq.u=u;hq.v=v;return h}}return null}
const hutFloor=(x,z)=>{for(const h of huts){const X=x-h.x,Z=z-h.z;if(X*X+Z*Z>90)continue;const u=X*h.c-Z*h.s,v=X*h.s+Z*h.c;if(abs(u)<h.w/2&&abs(v)<h.d/2)return h.fy;if(abs(u)<.85&&v>0&&v<h.d/2+1+h.st*.3){const y=v<h.d/2+1?h.fy-.01:h.fy-.17*(floor((v-h.d/2-1)/.3)+1);return max(y,ground(x,z))}}return null}
// kamera: duvarın ve tavanın içi dolu, kapı boşluğu açık
export function hutHit(x,y,z,p){const h=hutAt(x,z,p);if(!h||y>h.top||y<h.fy-.6)return false;const {u,v}=hq,iu=h.w/2-.22-p,iv=h.d/2-.22-p;if(abs(u)<iu&&abs(v)<iv)return y>h.cy-.08;return !(v>0&&abs(u)<.6-p*.5&&y<h.fy+2.05)}
export function floorY(x,z,y=feet.y){
 if(x>96){const h=hutFloor(x,z);if(h!==null)return h}
 if(x>STAIR.x0&&x<STAIR.x1&&z>STAIR.z0&&z<STAIR.z1)return FY-.19*(min(STAIR.n-1,floor((STAIR.x1-x)/STAIR.t))+1)
 if(y<-.45&&(x>CELLAR.x0&&x<CELLAR.x1&&z>CELLAR.z0&&z<=CELLAR.z1||x>=LAND.x0&&x<=LAND.x1&&z>LAND.z0&&z<=LAND.z1))return CELLAR.y
 if(x>=CORR&&x<CORR+1.2&&z<HOUSE.z0&&z>PLOT.z0)return .405-.135*floor((x-CORR)/.4)
 if(x>HOUSE.x0&&x<HOUSE.x1&&z<HOUSE.z1&&(z>HOUSE.z0||x<-9.1&&z>PLOT.z0))return FY
 if(inR(x,z,DECK))return FY
 if(x>STEP.x0&&x<STEP.x1&&z>=STEP.z0&&z<STEP.z1)return .405-.135*floor((z-STEP.z0)/.45)
 for(const p of platforms)if(x>p.x0&&x<p.x1&&z>p.z0&&z<p.z1)return p.y(x,z)
 if(x>PLOT.x0&&x<PLOT.x1&&z>PLOT.z0&&z<PLOT.z1)return 0
 return ground(x,z)
}
export const indoor=(x,z)=>inCellar(x,z)||x>HOUSE.w&&x<HOUSE.x1&&z>HOUSE.z0&&(z<HOUSE.f||x>HOUSE.s&&z<HOUSE.z1)
export const roofed=(x,z)=>x>96&&!!hutAt(x,z)||inCellar(x,z)||x>-12.75&&x<9&&z>-13.8&&z<-2.6
export const roomName=(x,z)=>{
 {const h=hutAt(x,z);if(h)return h.name}
 if(inCellar(x,z))return 'Havuz dairesi'
 if(indoor(x,z)){if(x<HOUSE.k)return z<-10.9?'Ebeveyn banyosu':'Yatak odası';if(x<HOUSE.s)return x<WC.x1?z<WC.z1?'Tuvalet':'Geçit':'Mutfak';if(z<-11.1)return x<6.7?'Banyo':'Kiler';return 'Salon'}
 if(x>PLOT.x0&&x<HOUSE.x0&&z>PLOT.z0&&z<DECK.z1)return 'Havuz başı';if(x>-9.1&&x<HOUSE.x1+.4&&z>PLOT.z0&&z<HOUSE.z0)return 'Arka koridor';if(x>HOUSE.x0&&x<HOUSE.s&&z>PLOT.z0&&z<HOUSE.z1)return 'Balkon';if(x>PLOT.x0&&x<PLOT.x1&&z>PLOT.z0&&z<PLOT.z1)return 'Bahçe';if(inR(x,z,COURT))return 'Basket sahası';if(x>=PLOT.x1&&x<OUT.x1&&z>OUT.z0&&z<OUT.z1)return 'Park yeri'
 return ''}
// ── yapı kurucu: dünya ölçekli doku koordinatı, malzemeye göre tek ağ
export function builder(root){
 const sets=new Map(),e=new T.Euler(),q=new T.Quaternion(),m4=new T.Matrix4(),one=new T.Vector3(1,1,1),p=new T.Vector3()
 const push=(g,mat)=>{if(!sets.has(mat))sets.set(mat,[]);const c=g.index?g.toNonIndexed():g;for(const k of Object.keys(c.attributes))if(!['position','normal','uv'].includes(k))c.deleteAttribute(k);sets.get(mat).push(c)}
 const place=(g,x,y,z,rx=0,ry=0,rz=0)=>{g.applyMatrix4(m4.compose(p.set(x,y,z),q.setFromEuler(e.set(rx,ry,rz,'YXZ')),one));return g}
 const B={push,place,
  box(x,y,z,w,h,d,mat,{s=mat.userData.s||1,rx=0,ry=0,rz=0,b=0,turn=false}={}){
   const g=b?new RoundedBoxGeometry(w,h,d,2,b):new T.BoxGeometry(w,h,d)
   if(!b){const u=g.attributes.uv,D=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let f=0;f<6;f++)for(let i=0;i<4;i++){const k=f*4+i;let a=u.getX(k)*D[f][0]/s,c=u.getY(k)*D[f][1]/s;if(turn)[a,c]=[c,a];const o=f<2?z+y:f<4?x+z:x+y;u.setXY(k,a+(f<2?z:x)/s-D[f][0]/s/2,c+(f<4&&f>1?-z:y)/s-D[f][1]/s/2)}}
   push(place(g,x,y,z,rx,ry,rz),mat)},
  cyl(x,y,z,r0,r1,h,mat,{n=16,rx=0,ry=0,rz=0,open=false}={}){push(place(new T.CylinderGeometry(r1,r0,h,n,1,open),x,y,z,rx,ry,rz),mat)},
  tube(a,b,r,mat,n=8){const A=new T.Vector3(...a),C=new T.Vector3(...b),d=C.clone().sub(A),g=new T.CylinderGeometry(r,r,d.length(),n);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));g.translate((A.x+C.x)/2,(A.y+C.y)/2,(A.z+C.z)/2);push(g,mat)},
  sph(x,y,z,r,mat,sx=1,sy=1,sz=1,n=14){const g=new T.SphereGeometry(r,n,floor(n*.7));g.scale(sx,sy,sz);g.translate(x,y,z);push(g,mat)},
  geo(g,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0){push(place(g,x,y,z,rx,ry,rz),mat)},
  flush({cast=true,receive=true}={}){const L=[];for(const [mat,gs] of sets){const o=new T.Mesh(mergeGeometries(gs),mat);gs.forEach(g=>g.dispose());o.castShadow=cast&&!mat.transparent&&!mat.userData.nocast;o.receiveShadow=receive&&!mat.isMeshBasicMaterial;if(mat.transparent)o.renderOrder=3;root.add(o);L.push(o)}sets.clear();return L}}
 return B
}
const canvasTex=(w,h,f,srgb=true)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
export const MAT={}
function materials(){
 if(MAT.plaster)return MAT
 const std=(o,s=1)=>{const m=new T.MeshStandardMaterial({roughness:.85,envMapIntensity:.4,...o});m.userData.s=s;return m}
 const pl=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#f3ecdf';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const v=rnd();g.fillStyle=v<.5?`rgba(150,128,96,${.006+rnd()*.012})`:`rgba(255,255,255,${.02+rnd()*.03})`;const s=1+rnd()*rnd()*22;g.beginPath();g.ellipse(rnd()*w,rnd()*h,s,s*(.3+rnd()*.5),rnd()*3,0,7);g.fill()}});pl.wrapS=pl.wrapT=T.RepeatWrapping
 Object.assign(MAT,{
  plaster:std({map:pl,color:'#ffffff',roughness:.93},3),inner:std({map:pl,color:'#fff9ee',roughness:.95},4),stone:std({map:tex('stone_d'),normalMap:tex('stone_n',{srgb:false}),color:'#d9d2c6'},2.4),
  ceil:std({color:'#f4eee2',roughness:.95}),deck:std({map:tex('deck_d'),normalMap:tex('deck_n',{srgb:false}),color:'#e2cdb4',roughness:.62},2.2),floor:std({map:tex('floor_d'),roughness:.42,envMapIntensity:.6},2.6),marble:std({map:tex('marble_d'),roughness:.3,color:'#fff8ec',envMapIntensity:.7},2.4),
  roof:std({map:tex('roof_d'),normalMap:tex('roof_n',{srgb:false}),color:'#e6cdbd',roughness:.88},3),wood:std({color:'#7a5338',roughness:.6}),woodL:std({map:tex('deck_d'),color:'#ffe3c2',roughness:.6},1.6),beam:std({map:tex('deck_d'),color:'#a08a70',roughness:.7},2),
  iron:std({color:'#1b1d20',metalness:.75,roughness:.42,envMapIntensity:.9}),steel:std({color:'#c3c8cc',metalness:.9,roughness:.28,envMapIntensity:1}),white:std({color:'#f7f4ee',roughness:.4}),black:std({color:'#121214',roughness:.35}),
  cop:std({color:'#e9e0cf',roughness:.7}),soil:std({color:'#7a573c',roughness:1}),cabinet:std({color:'#5f7a6c',roughness:.55}),counter:std({color:'#e8e2d8',roughness:.18,envMapIntensity:1}),
  tileB:std({map:(()=>{const t=canvasTex(256,256,(g,w)=>{for(let i=0;i<16;i++)for(let j=0;j<16;j++){const v=rnd();g.fillStyle=`hsl(${190+v*14},${58+v*20}%,${46+rnd()*16}%)`;g.fillRect(i*16,j*16,15,15)}});t.wrapS=t.wrapT=T.RepeatWrapping;return t})(),roughness:.2,envMapIntensity:.8},.8),
  glass:new T.MeshPhysicalMaterial({color:'#dff4f2',transparent:true,opacity:.16,roughness:.04,metalness:0,envMapIntensity:1.6,side:T.DoubleSide,depthWrite:false}),rail:new T.MeshPhysicalMaterial({color:'#bfe9e6',transparent:true,opacity:.22,roughness:.05,envMapIntensity:1.6,side:T.DoubleSide,depthWrite:false}),
  lamp:new T.MeshBasicMaterial({color:new T.Color(1.6,1.25,.8),toneMapped:false}),paint:new T.MeshStandardMaterial({color:'#ffffff',roughness:.8,transparent:true,opacity:.82,polygonOffset:true,polygonOffsetFactor:-3,depthWrite:false}),
  curtain:std({color:'#efe6d6',roughness:.95,side:T.DoubleSide}),rug:std({color:'#8c2f27',roughness:1}),
  pinkW:std({map:pl,color:'#ffe9e3',roughness:.9},3),pinkL:std({map:pl,color:'#f0a09c',roughness:.92},2.4),pvc:std({color:'#fbfbf8',roughness:.32,envMapIntensity:.7}),plastic:std({color:'#f6f6f2',roughness:.36,envMapIntensity:.7}),
  tileW:std({map:(()=>{const t=canvasTex(512,512,(g,w)=>{g.fillStyle='#c9cac6';g.fillRect(0,0,w,w);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=rnd()*4;g.fillStyle=`rgb(${244-v},${244-v},${240-v})`;g.fillRect(i*128+2,j*128+2,124,124);g.fillStyle='rgba(120,130,130,.035)';for(let k=0;k<5;k++)g.fillRect(i*128+rnd()*110,j*128+rnd()*110,rnd()*40,1.5)}});t.wrapS=t.wrapT=T.RepeatWrapping;return t})(),roughness:.24,envMapIntensity:.8},1.32),
  sheet:std({map:(()=>{const t=canvasTex(256,8,(g,w,h)=>{const q=g.createLinearGradient(0,0,w,0);for(const [a,c] of [[0,'#e4e6e6'],[.06,'#ffffff'],[.14,'#ffffff'],[.2,'#d3d6d7'],[.24,'#f6f7f7'],[1,'#f3f4f4']])q.addColorStop(a,c);g.fillStyle=q;g.fillRect(0,0,w,h)});t.wrapS=t.wrapT=T.RepeatWrapping;return t})(),roughness:.42,metalness:.05,envMapIntensity:.7},.5),
  conc:std({map:pl,color:'#b7b2a8',roughness:.96},2.2),asph:std({map:(()=>{const t=canvasTex(512,512,(g,w)=>{g.fillStyle='#5f7f78';g.fillRect(0,0,w,w);for(let i=0;i<26000;i++){const v=rnd();g.fillStyle=v<.5?'rgba(20,34,32,.16)':'rgba(230,240,236,.09)';g.fillRect(rnd()*w,rnd()*w,1.6,1.6)}});t.wrapS=t.wrapT=T.RepeatWrapping;return t})(),roughness:.92},2),
  garage:std({color:'#e9ebec',roughness:.45,metalness:.15,envMapIntensity:.7}),lam:std({map:tex('floor_d'),color:'#fff1dc',roughness:.42,envMapIntensity:.6},2.2)
 });{const L={tileB:0,tileW:1,sheet:2,plaster:3,inner:4,pinkW:5,pinkL:5,deck:6,conc:7,stone:8,cop:-1,pvc:-1,counter:2,woodL:1,beam:2};for(const k in MAT){const m=MAT[k],n=L[k];m.name||=k;if(n&&!m.polygonOffset){m.polygonOffset=true;m.polygonOffsetFactor=n*.12;m.polygonOffsetUnits=n*3}}}
 MAT.lamp.userData.nocast=true;MAT.paint.userData.nocast=true
 MAT.lawn=new T.MeshStandardMaterial({map:tex('grass_d'),roughness:1,color:'#ffffff',envMapIntensity:.15});MAT.lawn.onBeforeCompile=s=>{s.uniforms.uSnow=F_snow;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vL;').replace('#include <begin_vertex>','#include <begin_vertex>\nvL=position.xz;')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vL;uniform float uSnow;').replace('#include <map_fragment>','vec3 g1=texture2D(map,vL*.4).rgb,g2=texture2D(map,mat2(.8,-.6,.6,.8)*vL*.11).rgb;float st=smoothstep(.46,.54,abs(fract(vL.x/4.4)-.5)*2.);diffuseColor.rgb*=(g1*.6+g2*.5)*vec3(1.75,1.55,1.05)*mix(.84,1.1,st);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.84,.88,.94),uSnow*.93);')}
 for(const k of ['roof','cop','soil','sheet','conc'])MAT[k].onBeforeCompile=s=>{s.uniforms.uSnow=F_snow;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWn;varying vec3 vWq;').replace('#include <project_vertex>','#include <project_vertex>\nvWn=normalize(mat3(modelMatrix)*normal);vWq=(modelMatrix*vec4(transformed,1.)).xyz;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWn;varying vec3 vWq;uniform float uSnow;').replace('#include <color_fragment>','#include <color_fragment>\nif(uSnow>.01)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.96),uSnow*smoothstep(.35,.75,vWn.y+.12*sin(vWq.x*3.1)*sin(vWq.z*2.7)));')}
 return MAT
}
// ── kaktüsler: yivli gövde, dikenler, çiçek
export const cacti=[] // {x,z,r,h}
function cactusSet(B,mats,x,z,k,s=1){
 const {skin,skin2,spine,flower}=mats,ribs=(r,h,n,tip=.55)=>{const g=new T.CylinderGeometry(r,r*.82,h,n*4,10,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=atan2(p.getZ(i),p.getX(i)),t=(p.getY(i)+h/2)/h,w=(1+.17*Math.cos(a*n))*(t>1-tip*r/h*2?Math.sqrt(max(0,1-((t-(1-tip*r/h*2))/(tip*r/h*2))**2)):1);p.setX(i,p.getX(i)*w);p.setZ(i,p.getZ(i)*w)}g.computeVertexNormals();return g}
 const spines=(cx,cy,cz,r,h,n)=>{for(let j=0;j<h/.09;j++)for(let i=0;i<n;i++){const a=i/n*pi*2,y=cy-h/2+.05+j*.09;if(rnd()<.35)continue;const g=new T.ConeGeometry(.0028,.055+rnd()*.03,3);g.rotateX(pi/2);B.geo(g,spine,cx+cos(a)*r*1.18,y,cz+sin(a)*r*1.18,(rnd()-.5)*.9,-a+pi/2+(rnd()-.5)*.7)}}
 const y=floorY(x,z)
 if(k===0){const h=1.9*s,r=.15*s;B.geo(ribs(r,h,9),skin,x,y+h/2,z);spines(x,y+h/2,z,r,h,9);for(const [d,hh,u] of [[1,.62,.72],[-1,.5,.98]]){const ax=x+d*.34*s,ay=y+u*s;B.geo(ribs(r*.62,.36*s,8,.2),skin,x+d*.19*s,ay,z,0,0,-d*pi/2);B.sph(ax,ay,z,r*.66,skin);B.geo(ribs(r*.62,hh*s,8),skin,ax,ay+hh*s/2,z);spines(ax,ay+hh*s/2,z,r*.62,hh*s,8)}B.sph(x+.04,y+h+.02,z,.05*s,flower,1,.7,1,8);cacti.push({x,z,r:.42*s,h:h})}
 else if(k===1){const L=(px,py,pz,w,t,ry,rz)=>{const g=new T.SphereGeometry(w,14,10);g.scale(1,1.25,.24);B.geo(g,skin2,px,py,pz,0,ry,rz);for(let i=0;i<14;i++){const a=rnd()*6.28,d=sin(rnd()*1.4)*w,c=new T.ConeGeometry(.0025,.045,3);c.rotateX(pi/2*(rnd()<.5?1:-1));c.translate(cos(a)*d,sin(a)*d*1.2,(rnd()<.5?1:-1)*.03);B.geo(c,spine,px,py,pz,0,ry,rz)}if(t)B.sph(px+sin(rz)*-w*1.25,py+cos(rz)*w*1.25,pz,.035*s,flower,1,1.3,1,7)};L(x,y+.2*s,z,.2*s,0,.3,0);L(x+.13*s,y+.55*s,z+.02,.18*s,0,.7,-.45);L(x-.14*s,y+.56*s,z,.17*s,1,-.3,.5);L(x+.3*s,y+.86*s,z+.05,.14*s,1,.2,-.6);L(x-.24*s,y+.9*s,z-.03,.13*s,1,1,.3);L(x+.04*s,y+.95*s,z,.14*s,1,.5,.1);cacti.push({x,z,r:.4*s,h:1.1*s})}
 else{const r=.24*s,g=new T.SphereGeometry(r,48,16),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=atan2(p.getZ(i),p.getX(i)),w=1+.11*Math.cos(a*13);p.setX(i,p.getX(i)*w);p.setZ(i,p.getZ(i)*w)}g.scale(1,.92,1);g.computeVertexNormals();B.geo(g,skin,x,y+r*.8,z);for(let j=1;j<6;j++)for(let i=0;i<13;i++){const a=i/13*pi*2,f=j/6*pi*.8,c=new T.ConeGeometry(.003,.07,3);c.rotateX(pi/2);B.geo(c,spine,x+cos(a)*sin(f)*r*1.12,y+r*.8+cos(f)*r,z+sin(a)*sin(f)*r*1.12,-(pi/2-f),-a+pi/2)}for(let i=0;i<5;i++)B.sph(x+cos(i*1.26)*r*.3,y+r*1.68,z+sin(i*1.26)*r*.3,.032*s,flower,1,.8,1,7);cacti.push({x,z,r:.3*s,h:.45*s})}
}
// ═══════════════ kurulum ═══════════════
// inek derisi: düzensiz kesilmiş gerçek post. L boy (m), renk 0 siyah-beyaz, 1 kahve-beyaz, 2 koyu kahve
function cowhide(root,x,y,z,L,ry,k=0){
 const H=[[0,1.08],[.15,1.12],[.23,.95],[.33,.82],[.6,.90],[.8,.74],[.71,.56],[.55,.40],[.60,.08],[.62,-.24],[.68,-.48],[.90,-.74],[.80,-.95],[.58,-.86],[.41,-.78],[.27,-.96],[.07,-1.05]],pts=[...H,...H.slice(1).reverse().map(([a,b])=>[-a,b])].map(([a,b],i)=>new T.Vector2(a*(1+.10*sin(i*7.3+k*3))*L/2.1,b*(1+.06*sin(i*4.1+k*5))*L/2.1))
 const cv=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(p.x,p.y,0)),true,'catmullrom',.55),out=cv.getPoints(150).map((p,i)=>new T.Vector2(p.x+sin(i*2.1)*.006+sin(i*.73+k)*.012,p.y+cos(i*1.7)*.007)),sh=new T.Shape(out)
 const C=[['#f1ede4','#17130f','#2b221b'],['#f4ede0','#7a4526','#5a2f18'],['#6b3f24','#4a2917','#f0e6d6']][k],S=1024,t=canvasTex(S,S,(g)=>{g.fillStyle=C[0];g.fillRect(0,0,S,S);const blob=(cx,cy,r,c)=>{g.fillStyle=c;g.beginPath();const n=26,o=rnd()*9;for(let i=0;i<=n;i++){const a=i/n*pi*2,q=r*(.68+.22*sin(a*2+o)+.16*sin(a*5+o*2)+.07*sin(a*11+o));g[i?'lineTo':'moveTo'](cx+cos(a)*q*1.1,cy+sin(a)*q)}g.fill()};for(let i=0;i<9;i++){const a=i*2.4+k,q=.08+.36*Math.sqrt(i/9);blob(S*(.5+cos(a)*q),S*(.5+sin(a)*q),S*(.06+rnd()*.10),C[1+(i%5===4)])}for(let i=0;i<22;i++)blob(rnd()*S,rnd()*S,S*(.006+rnd()*.014),C[1])
  // kıl yönü: sırttan yanlara
  g.lineWidth=1.3;for(let i=0;i<30000;i++){const px=rnd()*S,py=rnd()*S,a=atan2(py-S*.5,(px-S*.5)*2.2)+(rnd()-.5)*.5,l=7+rnd()*9;g.strokeStyle=rnd()<.5?'rgba(255,250,240,.10)':'rgba(30,18,8,.10)';g.beginPath();g.moveTo(px,py);g.lineTo(px+cos(a)*l,py+sin(a)*l);g.stroke()}
  const q=g.createLinearGradient(0,0,S,0);q.addColorStop(0,'rgba(60,40,20,.25)');q.addColorStop(.25,'rgba(0,0,0,0)');q.addColorStop(.49,'rgba(40,24,10,.10)');q.addColorStop(.51,'rgba(40,24,10,.10)');q.addColorStop(.75,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(60,40,20,.25)');g.fillStyle=q;g.fillRect(0,0,S,S)})
 const g=new T.ExtrudeGeometry(sh,{depth:.007,bevelEnabled:false,curveSegments:1}),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++){u.setXY(i,p.getX(i)/L+.5,p.getY(i)/L+.5);const e=hypot(p.getX(i),p.getY(i))/(L*.55);p.setZ(i,p.getZ(i)+.006*max(0,sin(p.getX(i)*9+p.getY(i)*7))*e)}g.computeVertexNormals()
 const m=new T.Mesh(g,new T.MeshPhysicalMaterial({map:t,roughness:.86,sheen:.5,sheenRoughness:.5,sheenColor:new T.Color('#fff4e2'),envMapIntensity:.4}));m.rotation.set(-pi/2,0,ry);m.position.set(x,y+.006,z);m.receiveShadow=true;m.castShadow=false;root.add(m);return m
}
export async function buildEstate(root){
 const M=materials(),B=builder(root),out={doors:[],anim:[],lamps:[],toilets:[],vanities:[],beds:[],showers:[],seats:[],spots:{},screens:[]},Q=HOUSE,{x0,x1,z0,z1}=Q,WT=.2
 // ── çim, bahçe zemini
 {const L=[];const lawn=(a,b,c,d)=>{const g=new T.PlaneGeometry(b-a,d-c,1,1);g.rotateX(-pi/2);g.translate((a+b)/2,0,(c+d)/2);L.push(g)};lawn(PLOT.x0,PLOT.x1,z1,PLOT.z1);lawn(PLOT.x0,x0,DECK.z1,z1);lawn(x1,PLOT.x1,PLOT.z0,z1);const o=new T.Mesh(mergeGeometries(L),M.lawn);o.receiveShadow=true;root.add(o)}
 // arka koridor: beton
 B.box((CORR+x1)/2,-.04,(PLOT.z0+z0)/2,x1-CORR,.1,z0-PLOT.z0,M.conc);for(let k=0;k<3;k++){const h=.405-.135*k;B.box(CORR+.2+.4*k,h/2-.05,(PLOT.z0+z0)/2,.402,h+.1,z0-PLOT.z0,M.tileW)}
 // koridorun bahçe ucu: duvarla kapalı
 B.box(x1-.02,1.3,(PLOT.z0+z0)/2,.18,2.7,z0-PLOT.z0,M.pinkW);B.box(x1-.02,2.69,(PLOT.z0+z0)/2,.3,.08,z0-PLOT.z0,M.pvc);solid(x1-.14,x1+.1,PLOT.z0,z0,-1,2.72,'duvar')
 // ── dış duvar: taş etek, krem sıva, beton harpuşta
 const WH=2.3,capz=(a,b,c,d,h,w=.4,m=M.cop)=>{const X=b-a>d-c;B.box((a+b)/2,h+.04,(c+d)/2,X?b-a:w,.09,X?w:d-c,m)}
 const outer=(a,b,c,d,h=WH)=>{const X=b-a>d-c,w=X?b-a:.24,dd=X?.24:d-c,cx=(a+b)/2,cz=(c+d)/2,g=min(ground(a,c),ground(b,d),0);B.box(cx,.22+g/2-.2,cz,w+(X?0:.08),.9-g,dd+(X?.08:0),M.stone);B.box(cx,(h+.45)/2,cz,w,h-.45,dd,M.plaster);capz(a-(X?0:.12),b+(X?0:.12),c-(X?.12:0),d+(X?.12:0),h);solid(a-(X?0:.12),b+(X?0:.12),c-(X?.12:0),d+(X?.12:0),-3,h+.08,'duvar')}
 const GG={z0:1,z1:7},GR={x0:44.5,x1:45.7},GZ=[GATEZ-.62,GATEZ+.62]
 outer(OUT.x0-.12,OUT.x1+.12,OUT.z0,OUT.z0);outer(OUT.x0-.12,GR.x0-.16,OUT.z1,OUT.z1);outer(GR.x1+.16,OUT.x1+.12,OUT.z1,OUT.z1);outer(OUT.x0,OUT.x0,OUT.z0,GZ[0]-.16);outer(OUT.x0,OUT.x0,GZ[1]+.16,OUT.z1);outer(OUT.x1,OUT.x1,OUT.z0,GG.z0-.3);outer(OUT.x1,OUT.x1,GG.z1+.3,OUT.z1)
 // ── garaj kapısı: altı metrelik yana kayan panel kapı
 {const x=OUT.x1,L=GG.z1-GG.z0,Hh=2.75,g=new T.Group(),b=builder(g);for(const z of [GG.z0-.3,GG.z1+.3]){B.box(x,1.55,z,.6,3.1,.6,M.stone);B.box(x,3.15,z,.74,.12,.74,M.cop);B.sph(x,3.36,z,.13,M.lamp);solid(x-.3,x+.3,z-.3,z+.3,-1,3.2,'duvar')}
  for(let i=0;i<5;i++){const h=(Hh-.12)/5;b.box(0,.1+h*(i+.5),0,.07,h-.018,L+.16,M.garage);for(let k=0;k<6;k++)for(const s of [-1,1])b.box(s*.04,.1+h*(i+.5),-L/2+(k+.5)*L/6,.012,h*.52,L/6-.2,M.garage)}
  for(const y of [.06,Hh])b.box(0,y,0,.1,.1,L+.2,M.steel);for(const z of [-L/2,0,L/2])b.box(-.05,Hh/2,z,.05,Hh,.07,M.steel);for(const s of [-1,1])b.box(-.075,1.15,s*L*.36,.05,.5,.05,M.black);b.box(.055,1.75,0,.02,.5,1.9,M.white)
  b.flush();g.position.set(x-.24,0,(GG.z0+GG.z1)/2);root.add(g);B.box(x-.24,.012,(GG.z0+GG.z1)/2+L/2,.14,.03,L*2+.6,M.steel)
  const t=canvasTex(512,128,(q,w,h)=>{q.fillStyle='#f7f4ee';q.fillRect(0,0,w,h);q.fillStyle='#23408f';q.font='900 74px Outfit, Arial Black';q.textAlign='center';q.textBaseline='middle';q.fillText('GÖNEN',w/2,h*.54)}),s=new T.Mesh(new T.PlaneGeometry(1.8,.44),new T.MeshStandardMaterial({map:t,roughness:.6}));s.position.set(.07,1.75,0);s.rotation.y=pi/2;g.add(s)
  B.box(x-.55,.24,GG.z1+.9,.3,.46,.26,M.white,{b:.03});B.box(x-.55,.49,GG.z1+.9,.26,.04,.2,M.black)
  const bc=new T.Mesh(new T.CylinderGeometry(.06,.07,.14,16),new T.MeshBasicMaterial({color:'#5a2a00',toneMapped:false}));bc.position.set(x-.32,3.14,GG.z0-.3);root.add(bc)
  const R=solid(x-.34,x-.1,GG.z0,GG.z1,-1,2.8,'kapi'),zc=(GG.z0+GG.z1)/2;out.doors.push({kind:'gate',name:'Garaj kapısı',x,z:zc,t:0,open:false,hold:0,set(t){g.position.z=zc+t*(L+.2);R[2]=GG.z0+t*(L+.2);R[3]=GG.z1+t*(L+.2)},near:p=>abs(p.x-x)<7&&p.z>GG.z0-2.4&&p.z<GG.z1+2.4,beacon:bc,speed:.3})}
 // ── elle açılan küçük bahçe kapıları: mandal üstte, içeriden uzanıp kaldırılır
 const demir=M.iron
 const hand=(cx,cz,alongZ,w,h,name,mat,o={})=>{const g=new T.Group(),b=builder(g),n=Math.round(w/.11),A=(u,y,L,hh,d=.04,m=mat)=>alongZ?b.box(0,y,u,d,hh,L,m):b.box(u,y,0,L,hh,d,m)
  // siyah ferforje: çerçeve, dikey çubuklar, üstte halkalar
  const P=(u,y)=>alongZ?[0,y,u]:[u,y,0],bar=(u,y0,y1,r)=>b.cyl(...[P(u,(y0+y1)/2)].flat(),r,r,y1-y0,mat,{n:8});for(const y of [.1,h-.17,h-.02])A(w/2,y,w-.02,.032,.026);for(const u of [.02,w-.02])A(u,h/2+.03,.036,h-.02,.036)
  for(let i=1;i<n;i++)bar(i*w/n,.1,h-.17,.0085);{const q=Math.round(w/.15);for(let i=0;i<q;i++)b.geo(new T.TorusGeometry(.052,.007,6,18),mat,...P((i+.5)*w/q,h-.095),0,alongZ?pi/2:0,0)}
  for(const u of [.02,w-.02])b.sph(...P(u,h+.05),.026,mat,1,1,1,10);A(w-.07,h-.17,.1,.05,.05);A(w+.03,h-.17,.05,.06,.045,M.steel)
  b.flush();const s=[cx-(alongZ?0:w/2),cz-(alongZ?w/2:0)];g.position.set(s[0],0,s[1]);root.add(g)
  const R=alongZ?solid(cx-.06,cx+.06,cz-w/2,cz+w/2,-1,h+.05,'kapi'):solid(cx-w/2,cx+w/2,cz-.06,cz+.06,-1,h+.05,'kapi'),top=R[5]
  out.doors.push({kind:'hand',name,x:cx,z:cz,h,t:0,open:false,speed:1.7,near(p){return this.open},pass:p=>hypot(p.x-cx,p.z-cz)<1.5,set(t){g.rotation.y=(o.dir||1)*t*1.7;R[4]=t>.45?9:-1;R[5]=t>.45?10:top}})}
 for(const s of [-1,1])for(const x of [PLOT.x1])B.box(x,.68,GATEZ+s*.74,.3,1.36,.24,M.pinkL),B.box(x,1.39,GATEZ+s*.74,.38,.07,.32,M.pvc),solid(x-.15,x+.15,GATEZ+s*.74-.12,GATEZ+s*.74+.12,-1,1.4,'duvar')
 for(const s of [-1,1])B.box(OUT.x0,1.18,GATEZ+s*.72,.34,2.36,.2,M.stone);for(const s of [-1,1])B.box((GR.x0+GR.x1)/2+s*.68,1.18,OUT.z1,.2,2.36,.34,M.stone)
 hand(PLOT.x1,GATEZ,true,1.22,1.0,'Bahçe kapısı',demir,{dir:-1});hand(OUT.x0,GATEZ,true,1.22,1.0,'Orman kapısı',demir);hand((GR.x0+GR.x1)/2,OUT.z1,false,1.14,1.0,'Poligon kapısı',demir)
 // ── iç duvar: alçak, pembe
 const low=(a,b,c,d)=>{const X=b-a>d-c,cx=(a+b)/2,cz=(c+d)/2;B.box(cx,.52,cz,X?b-a:.2,1.06,X?.2:d-c,M.pinkL);B.box(cx,1.08,cz,X?b-a:.32,.07,X?.32:d-c,M.pvc);solid(a-(X?0:.1),b+(X?0:.1),c-(X?.1:0),d+(X?.1:0),-1,1.12,'alcak')}
 low(PLOT.x1,PLOT.x1,PLOT.z0+.12,GATEZ-.84);low(PLOT.x1,PLOT.x1,GATEZ+.84,PLOT.z1-.12)
 // ── taştan dev ayak izleri: iç kapıdan orman kapısına
 {const st=new T.MeshStandardMaterial({map:tex('stone_d'),color:new T.Color(1.75,1.7,1.6),roughness:.95}),K=3.1,n=9,a=PLOT.x1-2.3,b=PLOT.x0+2.0;st.userData.s=2.4;for(let i=0;i<n;i++){const x=a+(b-a)*i/(n-1),s=i%2?1:-1,z=GATEZ+s*.62,y=.04,rz=s*.1;const el=(dx,dz,rx,rz2)=>{dx*=K;dz*=K;const g=new T.CylinderGeometry(.97,1,.07,30);g.scale(rx*K,1,rz2*K);const c=cos(rz),q=sin(rz);B.geo(g,st,x+dx*c-dz*q,y,z+dx*q+dz*c)};el(.16,0,.13,.10);el(-.05,s*.015,.19,.118);el(-.02,s*-.02,.12,.09)
   for(let k=0;k<5;k++)el(-.255-(k<1?.03:.018-k*.012),s*(-.095+k*.047),k?.036-.003*k:.05,k?.026:.036)}}
 // ── ev: döşeme
 const slab=(a,b,c,d,m,y=FY,t=.4)=>B.box((a+b)/2,y-t/2,(c+d)/2,b-a,t,d-c,m)
 slab(Q.w,Q.k,z0,-10.9,M.marble,FY,.9);slab(Q.w,Q.k,-10.9,Q.f,M.lam,FY,.9);slab(Q.k,Q.s,z0,Q.f,M.marble,FY,.9);slab(Q.s,x1,z0,-11.1,M.marble,FY,.9);slab(Q.s,x1,-11.1,z1,M.lam,FY,.9)
 slab(x0,Q.w,Q.f,z1,M.tileW,FY,.9);slab(Q.w,Q.s,Q.f,z1,M.tileW,FY,.9);slab(x0,Q.w,CELLAR.z1,Q.f,M.tileW,FY,.9);slab(x0,Q.w,PLOT.z0,STAIR.z0,M.tileW,FY,.42);slab(STAIR.x1,Q.w,STAIR.z0,STAIR.z1,M.tileW,FY,.42);slab(x0,Q.w,STAIR.z1,CELLAR.z1,M.tileW,FY,.42)
 // balkon ve havuz platformu eteği: beyaz
 B.box((x0+STEP.x0)/2,FY/2-.03,z1+.02,STEP.x0-x0,FY-.04,.05,M.pinkW);B.box((STEP.x1+x1)/2,FY/2-.03,z1+.02,x1-STEP.x1,FY-.04,.05,M.pinkW);B.box(x1+.02,FY/2-.03,(z0+z1)/2,.05,FY-.04,z1-z0,M.pinkW);B.box((Q.w+x1)/2,FY/2-.03,z0-.02,x1-Q.w,FY-.04,.05,M.pinkW);B.box(x0-.02,FY/2-.03,(DECK.z1+z1)/2,.05,FY-.04,z1-DECK.z1,M.pinkW)
 for(let k=0;k<3;k++){const h=.405-.135*k,z=STEP.z0+.225+.45*k;B.box((STEP.x0+STEP.x1)/2,h/2-.1,z,STEP.x1-STEP.x0,h+.2,.452,M.tileW)}
 // duvar: a→b boyunca, açıklıklar {t,w,y0,y1,kind}
 const wall=(ax,az,bx,bz,ops=[],o={})=>{const X=abs(bx-ax)>abs(bz-az),s=X?min(ax,bx):min(az,bz),e=X?max(ax,bx):max(az,bz),c=X?az:ax,t=o.t||WT,mo=o.out||M.plaster,H=WALLH
  const seg=(u0,u1,y0,y1)=>{if(u1-u0<.01||y1-y0<.01)return;const m=(u0+u1)/2,L=u1-u0,h=y1-y0,y=(y0+y1)/2;if(o.two){for(const k of [-1,1]){const mm=k===o.side?mo:M.inner;X?B.box(m,y,c+k*t/4,L,h,t/2,mm):B.box(c+k*t/4,y,m,t/2,h,L,mm)}}else X?B.box(m,y,c,L,h,t,mo):B.box(c,y,m,t,h,L,mo)}
  const rc=(u0,u1)=>{if(u1-u0>.02)X?solid(u0,u1,c-t/2,c+t/2,.3,H,'ic'):solid(c-t/2,c+t/2,u0,u1,.3,H,'ic')}
  let u=s;for(const q of [...ops].sort((a,b)=>a.t-b.t)){const a=q.t-q.w/2,b=q.t+q.w/2,y0=FY+(q.y0||0),y1=FY+(q.y1||2.25);seg(u,a,FY,H);rc(u,a);seg(a,b,FY,y0);seg(a,b,y1,H);u=b
   // pervaz
   const F=.07,fr=q.frame||M.pvc,bx_=(m,y,L,h,dd=t+.05)=>X?B.box(m,y,c,L,h,dd,fr):B.box(c,y,m,dd,h,L,fr)
   if(q.kind!=='gap'){bx_(a+F/2,(y0+y1)/2,F,y1-y0);bx_(b-F/2,(y0+y1)/2,F,y1-y0);bx_(q.t,y1-F/2,q.w,F)}
   if(q.kind==='win'){bx_(q.t,y0+F/2,q.w,F,t+.14);rc(a,b);const n=max(1,Math.round(q.w/1.15));for(let i=1;i<n;i++)bx_(a+q.w*i/n,(y0+y1)/2,.05,y1-y0,.07);const g=new T.PlaneGeometry(q.w,y1-y0);X?B.geo(g,M.glass,q.t,(y0+y1)/2,c):B.geo(g,M.glass,c,(y0+y1)/2,q.t,0,pi/2)
    if(q.shut)for(const k of [-1,1]){const w=q.w*.26,cc=k<0?a-w/2-.03:b+w/2+.03,off=(o.side||1)*(t/2+.03);for(let j=0;j<9;j++){const yy=y0+(j+.5)*(y1-y0)/9;X?B.box(cc,yy,c+off,w-.1,.05,.03,M.cabinet,{rx:.5*(o.side||1)}):B.box(c+off,yy,cc,.03,.05,w-.1,M.cabinet,{rz:-.5*(o.side||1)})}for(const e2 of [-1,1])X?B.box(cc+e2*(w/2-.03),(y0+y1)/2,c+off,.06,y1-y0,.05,M.cabinet):B.box(c+off,(y0+y1)/2,cc+e2*(w/2-.03),.05,y1-y0,.06,M.cabinet);for(const yy of [y0+.03,y1-.03])X?B.box(cc,yy,c+off,w,.06,.05,M.cabinet):B.box(c+off,yy,cc,.05,.06,w,M.cabinet)}}
   if(q.kind==='slide'){ // çift kanat cam sürgü
    const gr=[-1,1].map(k=>{const g=new T.Group(),b2=builder(g),w=q.w/2,h=y1-y0-F;b2.box(0,h/2,0,X?w:.05,.07,X?.05:w,M.pvc);b2.box(0,.05,0,X?w:.05,.1,X?.05:w,M.pvc);b2.box(0,h-.04,0,X?w:.05,.08,X?.05:w,M.pvc);for(const e2 of [-1,1])X?b2.box(e2*(w/2-.03),h/2,0,.06,h,.05,M.pvc):b2.box(0,h/2,e2*(w/2-.03),.05,h,.06,M.pvc);const pg=new T.PlaneGeometry(w,h);X?b2.geo(pg,M.glass,0,h/2,0):b2.geo(pg,M.glass,0,h/2,0,0,pi/2);b2.flush({cast:false});X?g.position.set(q.t+k*w/2,FY,c+k*.04):g.position.set(c+k*.04,FY,q.t+k*w/2);root.add(g);return {g,k,w}})
    const r=X?solid(a,b,c-.08,c+.08,.3,H,'kapi'):solid(c-.08,c+.08,a,b,.3,H,'kapi'),rr=[...r];out.doors.push({kind:'slide',x:X?q.t:c,z:X?c:q.t,t:0,speed:1.9,near:p=>hypot(p.x-(X?q.t:c),p.z-(X?c:q.t))<1.9,set(t2){for(const {g,k,w} of gr)X?g.position.x=q.t+k*(w/2+t2*w*.94):g.position.z=q.t+k*(w/2+t2*w*.94);r[4]=t2>.6?9:rr[4]}})}
   if(q.kind==='door'){ // menteşeli iç kapı
    const g=new T.Group(),b2=builder(g),w=q.w-F*2,h=y1-y0-F-.01,mt=q.mat||M.white,sg=q.flip?-1:1;const bxx=(m,y,L,hh,dd,mm)=>X?b2.box(m,y,0,L,hh,dd,mm):b2.box(0,y,m,dd,hh,L,mm);bxx(sg*w/2,h/2,w,h,.045,mt);for(const [yy,hh] of [[h*.28,h*.38],[h*.72,h*.36]])bxx(sg*w/2,yy,w*.7,hh,.06,mt);for(const k of [-1,1])X?b2.sph(sg*(w-.09),h*.46,k*.06,.028,M.steel):b2.sph(k*.06,h*.46,sg*(w-.09),.028,M.steel);b2.flush();X?g.position.set(q.t-sg*w/2,FY,c):g.position.set(c,FY,q.t-sg*w/2);root.add(g)
    const r=X?solid(a,b,c-.05,c+.05,.3,H,'kapi'):solid(c-.05,c+.05,a,b,.3,H,'kapi');out.doors.push({kind:'door',x:X?q.t:c,z:X?c:q.t,t:0,speed:2.6,near:p=>hypot(p.x-(X?q.t:c),p.z-(X?c:q.t))<1.35,set(t2){g.rotation.y=(q.dir||1)*(X?1:1)*t2*1.75;r[4]=t2>.5?9:.3}})}
  }seg(u,e,FY,H);rc(u,e)}
 const W2=k=>({two:true,side:k,out:M.pinkW})
 wall(Q.w,z0,x1,z0,[],W2(-1));                                                                         // kuzey: koridora sağır duvar
 wall(Q.w,z0,Q.w,Q.f,[],W2(-1));                                                                       // yatak odası batı
 wall(Q.w,Q.f,Q.s,Q.f,[{t:-7.15,w:1.7,y0:.8,y1:2.15,kind:'win'},{t:-.6,w:2.0,y1:2.2,kind:'slide'}],W2(1)); // balkona yalnız yatak odası camı ve mutfak kapısı
 wall(Q.s,Q.f,Q.s,z1,[{t:-4.7,w:1.6,y1:2.2,kind:'slide'}],W2(-1));                                      // salon ↔ balkon
 wall(Q.s,z1,x1,z1,[{t:5.5,w:3.5,y0:.55,y1:2.25,kind:'win'}],W2(1));                                   // salonun tek büyük camı
 wall(x1,z0,x1,z1,[],W2(1));wall(Q.s,z0,Q.s,Q.f,[{t:-8.6,w:2.5,y0:.95,y1:2.15,kind:'win'}],{out:M.inner,t:.14}) // mutfak | salon: geçiş yok, iç pimapen
 wall(Q.k,z0,Q.k,Q.f,[{t:-8.9,w:.95,kind:'door',dir:-1}],{out:M.inner,t:.14});wall(Q.w,-10.9,Q.k,-10.9,[{t:-5.62,w:.9,kind:'door',flip:true}],{out:M.inner,t:.14})
 wall(Q.s,-11.1,x1,-11.1,[{t:5.7,w:.9,kind:'door',flip:true},{t:7.65,w:.85,kind:'door'}],{out:M.inner,t:.14});wall(6.7,z0,6.7,-11.1,[],{out:M.inner,t:.12})
 {const o={out:M.inner,t:.12};wall(WC.x0,WC.z0,WC.x1,WC.z0,[],o);wall(WC.x0,WC.z1,WC.x1,WC.z1,[],o);wall(WC.x1,z0,WC.x1,Q.f,[{t:-10.2,w:.8,kind:'door'},{t:-8.12,w:.95,kind:'door'}],o)}
 // prefabrik panel derzleri ve köşe çıtaları
 {const j=(x,z,X)=>B.box(x,(FY+WALLH)/2,z,X?.05:.024,WALLH-FY,X?.024:.05,M.pvc);for(let x=Q.w+1.2;x<x1-.3;x+=1.2)j(x,z0-.108,true);for(const x of [-8.45,-5.9,-4.7,-3.5,-2.3,1.1,2.2])j(x,Q.f+.108,true);for(let z=z0+1.2;z<Q.f;z+=1.2)j(Q.w-.108,z,false);for(let z=z0+1.2;z<z1-.2;z+=1.2)j(x1+.108,z,false);for(const x of [2.9,3.5,7.5,8.1])j(x,z1+.108,true)
  for(const [x,z] of [[Q.w,z0],[x1,z0],[x1,z1],[Q.s,z1],[Q.w,Q.f]])B.box(x,(FY+WALLH)/2,z,.27,WALLH-FY,.27,M.pvc);B.box((Q.w+Q.s)/2,FY+.05,Q.f+.11,Q.s-Q.w,.1,.03,M.pvc)}
 // ıslak hacim fayansı
 for(const [a,b,c,d] of [[Q.w+.12,Q.k-.08,z0+.12,-10.98],[Q.s+.08,6.63,z0+.12,-11.18]]){const y=FY+1.05;B.box((a+b)/2,y,c,b-a,2.1,.02,M.tileW);B.box(a,y,(c+d)/2,.02,2.1,d-c,M.tileW);B.box(b,y,(c+d)/2,.02,2.1,d-c,M.tileW)}
 // ── tavan ve beyaz sandviç panel çatı
 B.box((x0+x1)/2-.02,WALLH+.05,(z0+z1)/2,x1-x0+.1,.1,z1-z0+.1,M.ceil);for(let i=0;i<9;i++)B.box((Q.w+Q.s)/2,WALLH-.005,Q.f+.3+i*.38,Q.s-Q.w,.012,.02,M.pvc)
 {const E=[-12.85,9.05,-13.85,-2.55],yE=WALLH+.12,hR=.95,zc=(E[2]+E[3])/2,w=(E[3]-E[2])/2,a=atan2(hR,w),L=hypot(hR,w)
  for(const s of [-1,1]){B.box((E[0]+E[1])/2,yE+hR/2+.03,zc+s*w/2,E[1]-E[0],.07,L+.06,M.sheet,{rx:s*a});B.box((E[0]+E[1])/2,yE-.02,zc+s*(w-.02),E[1]-E[0],.2,.05,M.pvc);B.geo(new T.CylinderGeometry(.07,.07,E[1]-E[0],10,1,true,0,pi),M.pvc,(E[0]+E[1])/2,yE-.02,zc+s*(w+.05),0,0,pi/2)}
  B.box((E[0]+E[1])/2,yE+hR+.06,zc,E[1]-E[0]+.02,.05,.42,M.pvc);for(const x of [E[0]+.05,E[1]-.05]){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([x,yE-.05,zc-w,x,yE-.05,zc+w,x,yE+hR,zc],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,4,0,2,1],2));g.computeVertexNormals();const m=M.pvc;if(x>0){g.setAttribute('position',new T.Float32BufferAttribute([x,yE-.05,zc+w,x,yE-.05,zc-w,x,yE+hR,zc],3));g.computeVertexNormals()}else{g.setAttribute('position',new T.Float32BufferAttribute([x,yE-.05,zc-w,x,yE-.05,zc+w,x,yE+hR,zc],3));g.computeVertexNormals()}B.push(g,m)}
  // soba bacası
  B.cyl(8.15,yE+.95,-5.4,.09,.09,1.5,M.steel);B.geo(new T.ConeGeometry(.17,.12,16),M.steel,8.15,yE+1.78,-5.4);out.chimney={x:8.15,y:yE+1.8,z:-5.4}
  out.roof={E,yE,hR,h(x,z){return x<E[0]||x>E[1]||z<E[2]||z>E[3]?-1:yE+.06+hR*(1-abs(z-zc)/w)}}}
 // ── balkon: beyaz dikmeler, beyaz korkuluk
 for(const [x,z] of [[-12.22,-11.2],[-12.22,-6.72],[-12.22,-3.16],[-7.6,-3.16],[-2.86,-3.16],[1.62,-3.16]]){B.box(x,(FY+WALLH)/2,z,.13,WALLH-FY,.13,M.pvc);B.box(x,FY+.06,z,.2,.12,.2,M.pvc);B.box(x,WALLH-.08,z,.22,.1,.22,M.pvc);solid(x-.09,x+.09,z-.09,z+.09,.3,WALLH)}
 B.box(-12.22,WALLH-.06,(PLOT.z0+z1)/2,.14,.16,z1-PLOT.z0-.2,M.pvc);B.box((x0+Q.s)/2,WALLH-.06,-3.16,Q.s-x0,.16,.14,M.pvc);B.box((x0+Q.w)/2,WALLH+.03,-14.35,Q.w-x0+.5,.06,1.5,M.sheet)
 const rail=(ax,az,bx,bz)=>{const X=abs(bx-ax)>abs(bz-az),L=X?abs(bx-ax):abs(bz-az),cx=(ax+bx)/2,cz=(az+bz)/2,n=max(1,Math.round(L/1.4));for(let i=0;i<=n;i++){const t=(L-.05)*(i/n-.5);B.box(cx+(X?t:0),FY+.5,cz+(X?0:t),.05,1,.05,M.steel)}B.geo(new T.PlaneGeometry(L-.06,.84),M.rail,cx,FY+.5,cz,0,X?0:pi/2);B.box(cx,FY+.99,cz,X?L:.07,.045,X?.07:L,M.steel,{b:.015});solid(cx-(X?L/2:.06),cx+(X?L/2:.06),cz-(X?.06:L/2),cz+(X?.06:L/2),.2,FY+1.02,'cam')}
 rail(-12.15,-3.1,-7.67,-3.1);rail(-7.53,-3.1,-2.93,-3.1);rail(1.69,-3.1,2.3,-3.1);rail(-12.3,-6.6,-12.3,-3.2)
 // ── havuz başı: ev kotunda
 const P=POOL_L,pd=(a,b,c,d)=>B.box((a+b)/2,FY-.45,(c+d)/2,b-a,.9,d-c,M.tileW)
 pd(DECK.x0,P.x0,DECK.z0,DECK.z1);slab(P.x1,STAIR.x0,DECK.z0,CELLAR.z1,M.tileW,FY,.42);slab(STAIR.x0,x0,DECK.z0,STAIR.z0,M.tileW,FY,.42);slab(STAIR.x0,x0,STAIR.z1,CELLAR.z1,M.tileW,FY,.42);pd(P.x1,x0,CELLAR.z1,DECK.z1);pd(P.x0,P.x1,DECK.z0,P.z0);pd(P.x0,P.x1,P.z1,DECK.z1);B.box((DECK.x0+x0)/2,FY/2-.02,DECK.z1+.03,x0-DECK.x0,FY-.02,.06,M.stone)
 out.poolLamp=new T.MeshBasicMaterial({color:new T.Color(1.6,1.25,.8),toneMapped:false});out.poolLamp.userData.nocast=true
 {const L=P.x1-P.x0,D=P.z1-P.z0,cx=(P.x0+P.x1)/2,cz=(P.z0+P.z1)/2,dp=2.05,Y=FY;for(const z of [P.z0-.15,P.z1+.15])B.box(cx,Y+.03,z,L+.6,.08,.3,M.cop,{b:.025});for(const x of [P.x0-.15,P.x1+.15])B.box(x,Y+.03,cz,.3,.08,D,M.cop,{b:.025})
  for(const z of [P.z0-.05,P.z1+.05])B.box(cx,Y-dp/2,z,L,dp,.1,M.tileB);for(const x of [P.x0-.05,P.x1+.05])B.box(x,Y-dp/2,cz,.1,dp,D,M.tileB);B.box(cx,Y-1.92,cz,L,.1,D+.3,M.tileB,{rx:-atan2(.25,D)});for(let i=1;i<4;i++)B.box(P.x0+L*i/4,Y-1.86,cz,.05,.1,D*.94,M.black,{rx:-atan2(.25,D)})
  for(const dx of [-.28,.28]){B.tube([cx+dx,Y+.75,P.z1+.2],[cx+dx,Y+.75,P.z1-.08],.022,M.steel);B.tube([cx+dx,Y+.75,P.z1+.2],[cx+dx,Y,P.z1+.2],.022,M.steel);B.tube([cx+dx,Y+.75,P.z1-.08],[cx+dx,Y-1.1,P.z1-.08],.022,M.steel)}for(let i=0;i<4;i++)B.box(cx,Y-.25-i*.28,P.z1-.1,.56,.03,.09,M.steel)
  for(const [x,z] of [[P.x0+.03,cz-1.4],[P.x0+.03,cz+1.4],[P.x1-.03,cz]])B.geo(new T.CylinderGeometry(.12,.12,.04,18),out.poolLamp,x,Y-.75,z,0,0,pi/2)
  // şezlonglar kuzey kenarda, duş kuzeybatıda
  for(const cx2 of [-18.0,-15.6]){const z=-14.4;B.box(cx2,Y+.26,z,1.75,.06,.6,M.plastic);B.box(cx2+.62,Y+.42,z,.7,.05,.58,M.plastic,{rz:.62});for(let i=0;i<9;i++)B.box(cx2-.78+i*.14,Y+.3,z,.09,.025,.52,M.plastic);for(const dx of [-.7,.5])for(const dz of [-.22,.22])B.box(cx2+dx,Y+.12,z+dz,.05,.24,.05,M.plastic);solid(cx2-.85,cx2+.95,z-.3,z+.3,.3,Y+.45);out.seats.push([cx2-.02,z,pi/2,.16,'Şezlong'])}
  B.cyl(-20.55,Y+1.1,-14.7,.03,.03,2.2,M.steel);B.box(-20.35,Y+2.18,-14.7,.4,.03,.04,M.steel);B.cyl(-20.17,Y+2.12,-14.7,.11,.11,.03,M.steel)}
 // cam çit: havuz platformunun bahçe kenarı ve evin havuza bakan yanı
 {const fx=(a,b,z)=>{const n=max(1,Math.round((b-a)/1.4));for(let i=0;i<=n;i++)B.box(a+(b-a)*i/n,FY+.5,z,.05,1,.05,M.steel);B.geo(new T.PlaneGeometry(b-a-.06,.84),M.rail,(a+b)/2,FY+.5,z);B.box((a+b)/2,FY+.99,z,b-a,.045,.07,M.steel,{b:.015});solid(a,b,z-.06,z+.06,.2,FY+1.02,'cam')};fx(DECK.x0+.16,-12.46,DECK.z1-.08)
  const fz=(a,b,x=-12.4)=>{const n=max(1,Math.round((b-a)/1.4));for(let i=0;i<=n;i++)B.box(x,FY+.5,a+(b-a)*i/n,.05,1,.05,M.steel);B.geo(new T.PlaneGeometry(b-a-.06,.84),M.rail,x,FY+.5,(a+b)/2,0,pi/2);B.box(x,FY+.99,(a+b)/2,.07,.045,b-a,M.steel,{b:.015});solid(x-.06,x+.06,a,b,.2,FY+1.02,'cam')};fz(STAIR.z1+.05,-8.36);fz(STAIR.z0,STAIR.z1+.06,STAIR.x0-.04);fx(STAIR.x0-.04,STAIR.x1,STAIR.z1+.05);fz(-6.86,-6.62)
  const g=new T.Group(),b2=builder(g),L=1.46;for(const z of [.02,L-.03])b2.box(0,.5,z,.05,1,.05,M.steel);b2.box(0,.99,L/2,.07,.045,L,M.steel);b2.box(.06,.62,L-.16,.05,.03,.16,M.cop);b2.geo(new T.PlaneGeometry(L-.08,.84),M.rail,0,.5,L/2,0,pi/2);b2.flush({cast:false});g.position.set(-12.4,FY,-8.34);root.add(g);const r=solid(-12.45,-12.35,-8.34,-6.88,.2,FY+1.02,'kapi');out.doors.push({kind:'door',x:-12.4,z:-7.6,t:0,speed:2.2,near:p=>hypot(p.x+12.4,p.z+7.6)<1.5,set(t){g.rotation.y=-t*1.75;r[4]=t>.5?9:.2;r[5]=t>.5?10:FY+1.02}})}
 // ── üç kişilik salıncak: havuz kapısının karşısında, sırtı yatak odası duvarında
 {const g=new T.Group();g.position.set(-10.04,FY,-8.06);g.rotation.y=-pi/2;g.scale.set(1.34,1.17,1.28);root.add(g);const f=builder(g),fr=M.pvc;for(const s of [-1,1]){f.tube([s*1.02,0,-.52],[s*.96,1.92,0],.026,fr);f.tube([s*1.02,0,.52],[s*.96,1.92,0],.026,fr);f.tube([s*1.02,.03,-.54],[s*1.02,.03,.54],.026,fr)}f.tube([-.96,1.92,0],[.96,1.92,0],.028,fr);f.flush()
  const sm=new T.MeshStandardMaterial({color:'#3d7a5c',roughness:.95,side:T.DoubleSide}),can=new T.Mesh(new T.CylinderGeometry(1.05,1.05,2.02,18,1,true,-.52,1.04),sm);can.rotation.z=pi/2;can.rotation.y=0;can.position.set(0,.94,0);const cg=new T.Group();cg.add(can);can.rotation.set(0,0,pi/2);cg.rotation.x=0;can.geometry.rotateY(pi/2);g.add(cg);can.castShadow=true
  const sw=new T.Group();sw.position.y=1.9;g.add(sw);const b=builder(sw),cu=new T.MeshStandardMaterial({color:'#e8dcc0',roughness:.97,envMapIntensity:.3});for(const s of [-1,1]){b.tube([s*.88,0,0],[s*.88,-1.42,.22],.012,M.steel);b.tube([s*.88,0,0],[s*.88,-1.42,-.24],.012,M.steel);b.box(s*.9,-1.2,0,.05,.045,.52,fr)}b.box(0,-1.46,0,1.8,.04,.52,fr);b.box(0,-1.17,-.29,1.8,.52,.035,fr,{rx:-.22});for(let i=0;i<3;i++){const x=(i-1)*.585;b.box(x,-1.385,.01,.57,.12,.52,cu,{b:.045});b.box(x,-1.11,-.235,.57,.5,.11,cu,{b:.045,rx:-.22})}b.flush()
  out.swing={sw,t:0,a:.05,v:0};for(const o of [-.78,0,.78])out.seats.push([-10.27,-8.06+o,pi/2,.57,'Salıncak','salincak']);solid(-10.55,-9.32,-9.4,-6.72,.3,FY+.52)}
 // ── beyaz plastik yuvarlak masa, üstünde ciguranzi takımı
 const J=[]
 {const {x,z}=ROLLT,Y=FY,pl=M.plastic;B.cyl(x,Y+.715,z,.68,.69,.03,pl,{n:52});B.geo(new T.TorusGeometry(.685,.02,8,56),pl,x,Y+.706,z,pi/2);for(let i=0;i<4;i++){const a=i*pi/2+pi/4;B.tube([x+cos(a)*.27,Y+.7,z+sin(a)*.27],[x+cos(a)*.5,Y,z+sin(a)*.5],.03,pl)}B.cyl(x,Y+.735,z,.03,.03,.012,M.black,{n:16});solid(x-.54,x+.54,z-.54,z+.54,.3,Y+.74)
  // tek parça dökme plastik koltuk: kavisli dilimli sırt, geniş kol, kola birleşen ön ayak
  const chair=(cx,cz,ry)=>{const g=new T.Group(),b=builder(g);b.box(0,.42,.02,.52,.034,.5,pl,{b:.016,rx:.05});b.box(0,.395,.262,.5,.06,.03,pl,{b:.014})
   const R=.42,n=9,A=.86;for(let i=0;i<n;i++){const a=-A+2*A*i/(n-1),sx=sin(a)*R*.76,sz=.13-cos(a)*R;b.box(sx,.66,sz-.045,.056,.5,.018,pl,{ry:-a*.9,rx:-.17})}
   const arc=(y,dz,r,h)=>{const P2=[];for(let i=0;i<=16;i++){const a=-A*1.06+2*A*1.06*i/16;P2.push(new T.Vector3(sin(a)*R*.78,y+cos(a*1.4)*h,.13-cos(a)*R+dz))}b.geo(new T.TubeGeometry(new T.CatmullRomCurve3(P2),24,r,8),pl)};arc(.855,-.085,.03,.05);arc(.45,-.01,.02,0)
   for(const s of [-1,1]){b.geo(new T.TubeGeometry(new T.CatmullRomCurve3([[.27,.70,-.17],[.30,.675,.0],[.305,.665,.16],[.297,.62,.25],[.29,.42,.27],[.31,0,.31]].map(q=>new T.Vector3(q[0]*s,q[1],q[2]))),30,.022,8),pl);b.box(s*.302,.682,.03,.066,.022,.38,pl,{b:.01,rx:.03});b.tube([s*.21,.42,-.19],[s*.27,0,-.31],.026,pl);b.box(s*.262,.4,.04,.03,.05,.44,pl,{b:.012})}
   b.flush();g.position.set(cx,Y,cz);g.rotation.y=ry;g.scale.setScalar(1.08);root.add(g);solid(cx-.25,cx+.25,cz-.25,cz+.25,.3,Y+.5);out.seats.push([cx,cz,ry+pi,.46,'Kollu plastik sandalye'])}
  chair(x-1.12,z+.1,pi/2+.08);chair(x+1.12,z+.06,-pi/2-.06);chair(x+.05,z+1.08,pi+.08)
  // masa üstü
  const T_=Y+.732,gl=new T.MeshPhysicalMaterial({color:'#dfeee9',transparent:true,opacity:.35,roughness:.05,depthWrite:false}),pap=new T.MeshStandardMaterial({color:'#f4efe2',roughness:.9}),leaf=new T.MeshStandardMaterial({color:'#5f7a35',roughness:1}),tob=new T.MeshStandardMaterial({color:'#6e4522',roughness:1}),emb=new T.MeshBasicMaterial({color:'#ff6a1a'}),card=new T.MeshStandardMaterial({color:'#1f7a4a',roughness:.7})
  const cig=(a,b,ry,lit)=>{B.geo(new T.CylinderGeometry(.0052,.0036,.095,10),pap,x+a,T_+.007,z+b,pi/2,ry);if(lit)B.sph(x+a+sin(ry)*.049,T_+.007,z+b+cos(ry)*.049,.0052,emb,1,1,1,8)}
  B.cyl(x+.17,T_+.012,z-.1,.062,.07,.024,gl,{n:24});B.cyl(x+.17,T_+.006,z-.1,.055,.055,.008,M.steel,{n:20});for(let i=0;i<5;i++)B.cyl(x+.17+cos(i*2)*.03,T_+.016,z-.1+sin(i*2)*.03,.0045,.0045,.024,i%2?tob:pap,{rz:1.2,ry:i});cig(.215,-.02,.9,true)
  cig(-.05,.16,.5);cig(-.025,.18,.62);cig(0,.2,.45);cig(-.02,.145,1.9)
  B.box(x-.2,T_+.011,z+.03,.14,.02,.1,M.woodL,{b:.004});for(let i=0;i<46;i++)B.sph(x-.2+(rnd()-.5)*.09,T_+.024+rnd()*.008,z+.03+(rnd()-.5)*.06,.005+rnd()*.005,i%4?leaf:tob,1.4,.7,1,5)
  B.box(x-.06,T_+.007,z-.17,.075,.013,.028,card);B.box(x-.06,T_+.0145,z-.17,.06,.002,.02,pap);for(let i=0;i<4;i++)B.box(x+.03+i*.017,T_+.002+i*.001,z-.24+i*.012,.07,.0012,.036,pap,{ry:.3+i*.4})
  B.cyl(x+.32,T_+.012,z+.1,.011,.011,.075,new T.MeshStandardMaterial({color:'#d1261c',roughness:.3}),{rx:pi/2,ry:.6});B.cyl(x-.33,T_+.04,z-.13,.03,.036,.08,gl,{n:20});B.cyl(x-.33,T_+.033,z-.13,.027,.032,.06,new T.MeshStandardMaterial({color:'#8a2b12',roughness:.2}),{n:20});B.cyl(x-.33,T_+.003,z-.13,.055,.05,.006,M.white,{n:24})
  B.cyl(x+.3,T_+.03,z+.28,.07,.05,.05,M.white,{n:24});for(let i=0;i<30;i++)B.sph(x+.3+(rnd()-.5)*.1,T_+.055,z+.28+(rnd()-.5)*.1,.007,i%3?M.black:pap,1,.5,1.8,5);out.spots.rollt={x,z}}
 // ── iki kabin hoparlör: mutfak kapısının yanında
 {const wood=new T.MeshStandardMaterial({color:'#2a1c14',roughness:.45}),cone=new T.MeshStandardMaterial({color:'#17181a',roughness:.75}),ring=M.steel;out.cones=[];for(const x of [-2.12,.92]){const z=-6.06;B.box(x,FY+.56,z,.36,1.06,.34,wood,{b:.02});B.box(x,FY+.02,z,.4,.04,.38,M.black);for(const [y,r] of [[.3,.135],[.62,.135],[.9,.05]]){B.geo(new T.TorusGeometry(r,.01,8,30),ring,x,FY+y,z+.172);const c=new T.Mesh(new T.CylinderGeometry(r,r*.35,.05,26,1,true),cone);c.material=cone.clone();c.material.side=T.DoubleSide;c.rotation.x=pi/2;c.position.set(x,FY+y,z+.155);root.add(c);const d=new T.Mesh(new T.SphereGeometry(r*.36,16,10),M.black);d.scale.z=.5;d.position.set(x,FY+y,z+.14);root.add(d);out.cones.push([c,d])}solid(x-.2,x+.2,z-.2,z+.19,.3,FY+1.1)}out.spots.speaker={x:-2.12,z:-5.95}}
 // ── iç mekân
 const put=async(n,x,z,h,ry=0,{y=FY,r=null,tint=null,sc=null,fix=null}={})=>{const m=await loadModel(n);if(!m)return null;const o=fit(m.scene,h);if(sc)o.scale.multiply(new T.Vector3(...sc));if(/^Bathroom/.test(n))o.traverse(q=>{if(q.isMesh&&/White|Grey/.test(q.material.name)){const w=q.material.name==='White';q.material=q.material.clone();q.material.color.set(w?'#f7f5f0':'#c9cdd0');q.material.metalness=w?0:.7;q.material.roughness=w?.22:.3}});o.position.set(x,y,z);o.rotation.y=ry;if(tint)o.traverse(q=>{if(q.isMesh){q.material=q.material.clone();Array.isArray(tint)?q.material.color.setRGB(...tint):q.material.color.multiply(new T.Color(tint))}});fix?.(o);root.add(o);if(r)solid(x-r[0],x+r[0],z-r[1],z+r[1],y-.2,y+h);return o}
 const N=z0+.1 // kuzey duvarın iç yüzü
 // mutfak: kapıdan girince solda küçük TV, sonra yatak odası kapısı; karşıda tezgâh
 {const cz=N+.32,wh=M.pvc,cab=(a,b)=>{B.box((a+b)/2,FY+.44,cz,b-a,.78,.56,wh);const n=Math.round((b-a)/.55);for(let i=0;i<n;i++){const x=a+(i+.5)*(b-a)/n;B.box(x,FY+.47,cz+.29,(b-a)/n-.025,.68,.022,wh);B.box(x,FY+.76,cz+.31,.16,.016,.02,M.steel)}}
  cab(-2.66,-2.3);cab(-1.66,2.3);B.box(-.18,FY+.05,cz-.03,4.92,.1,.46,M.black);B.box(-.18,FY+.86,cz+.01,4.98,.045,.62,M.counter);solid(-2.68,2.32,N,cz+.3,.3,FY+.9)
  const rx=2.02;B.box(rx,FY+.44,-11.65,.54,.78,1.7,wh);for(let i=0;i<3;i++)B.box(rx-.28,FY+.47,-12.2+i*.56,.022,.68,.53,wh),B.box(rx-.3,FY+.76,-12.2+i*.56,.02,.016,.16,M.steel);B.box(rx,FY+.86,-11.65,.6,.045,1.76,M.counter);solid(1.72,2.32,-12.6,-10.78,.3,FY+.9)
  for(let i=0;i<10;i++){const x=-3.55+i*.58;if(x<-1.5)continue;B.box(x,FY+1.82,N+.17,.56,.66,.32,wh);B.box(x,FY+1.53,N+.34,.14,.016,.02,M.steel)}
  B.box(.9,FY+.885,cz+.02,.7,.02,.42,M.steel);B.box(.9,FY+.81,cz+.02,.62,.13,.34,M.black);B.tube([.9,FY+.88,cz-.18],[.9,FY+1.16,cz-.18],.013,M.steel);B.tube([.9,FY+1.16,cz-.18],[.9,FY+1.16,cz+.02],.011,M.steel);B.tube([.9,FY+1.16,cz+.02],[.9,FY+1.09,cz+.02],.011,M.steel)
  out.spots.sink={x:.9,z:cz+.75};out.spots.stove={x:-1.98,z:cz+.78};B.box(-1.98,FY+1.66,N+.24,.66,.09,.48,M.steel);B.box(-1.98,FY+1.95,N+.16,.3,.5,.28,M.steel)
  J.push(put('Kitchen_Oven_Large',-1.98,cz-.01,.9,0),put('Kitchen_Fridge',-3.1,N+.36,1.78,0,{r:[.38,.36],tint:'#ffffff',fix:o=>o.traverse(q=>{if(q.isMesh){const c=q.material.color,l=c.r*.3+c.g*.6+c.b*.1;q.material=q.material.clone();q.material.map=null;q.material.color.set(l>.12?'#f7f8f8':'#9aa0a3');q.material.roughness=.3;q.material.envMapIntensity=.8}})}));out.spots.fridge={x:-3.1,z:N+1.05}
  for(const y of [1.42])B.box(1.2,FY+y,N+.12,1.6,.03,.2,M.woodL);for(let i=0;i<9;i++)B.cyl(.55+i*.16,FY+1.52,N+.12,.035,.035,.14+(i%3)*.03,[M.white,M.steel,MAT.rug,M.cabinet][i%4])
  B.cyl(-1.2,WALLH-.05,-9.2,.2,.2,.06,M.lamp,{n:28});out.lamps.push({x:-1.2,y:WALLH-.75,z:-9.2,r:7.5,i:8})
  // alçak L koltuk: uzun kolu sağdaki duvarda, kısa kolu kapı duvarında; 90 derece köşeye oturur
  {const X1=Q.s-.09,Z1=Q.f-.14,D=.74,UZ=2.15,KI=1.42,ku=new T.MeshStandardMaterial({color:'#8d8478',roughness:.96}),ko=new T.MeshStandardMaterial({color:'#7c7468',roughness:.97}),kr=new T.MeshStandardMaterial({color:'#b5472f',roughness:.95}),kk=new T.MeshStandardMaterial({color:'#d9c9a6',roughness:.95}),y=FY,z0k=Z1-UZ,x0k=X1-KI
   B.box(X1-D/2,y+.13,(z0k+Z1)/2,D,.17,UZ,ko,{b:.03});B.box((x0k+X1-D)/2,y+.13,Z1-D/2,KI-D,.17,D,ko,{b:.03})
   for(const [a,c] of [[X1-.08,z0k+.08],[X1-D+.08,z0k+.08],[X1-.08,Z1-.08],[x0k+.08,Z1-.08],[x0k+.08,Z1-D+.08]])B.cyl(a,y+.025,c,.022,.022,.05,M.black)
   const boy=(UZ-D)/2;for(let i=0;i<2;i++){const c=z0k+boy*(i+.5);B.box(X1-D/2-.07,y+.285,c,D-.16,.15,boy-.015,ku,{b:.045});B.box(X1-.12,y+.47,c,.2,.34,boy-.03,ku,{b:.06,rz:-.1})}
   B.box(X1-D/2-.07,y+.285,Z1-D/2-.07,D-.16,.15,D-.16,ku,{b:.045});B.box(X1-.12,y+.47,Z1-D/2-.05,.2,.34,D-.12,ku,{b:.06,rz:-.1});B.box(X1-D/2-.14,y+.47,Z1-.12,D-.3,.34,.2,ku,{b:.06,rx:.1})
   B.box((x0k+X1-D)/2-.035,y+.285,Z1-D/2-.07,KI-D+.05,.15,D-.16,ku,{b:.045});B.box((x0k+X1-D)/2,y+.47,Z1-.12,KI-D-.02,.34,.2,ku,{b:.06,rx:.1})
   B.box(X1-.3,y+.5,z0k+.2,.13,.33,.36,kr,{b:.05,rz:-.32});B.box(x0k+.22,y+.5,Z1-.3,.36,.33,.13,kk,{b:.05,rx:.32})
   solid(X1-D,X1,z0k,Z1,.3,y+.36);solid(x0k,X1-D,Z1-D,Z1,.3,y+.36)
   for(const c of [z0k+boy*.5,z0k+boy*1.5])out.seats.push([X1-D/2-.08,c,pi/2,.26,'L koltuk']);out.seats.push([x0k+.36,Z1-D/2-.08,0,.26,'L koltuk'])}
  // televizyon (soldaki duvarda, koltuğa bakar); altında alçak konsol, DVD çalar ve kutular
  {const x=WC.x1+.09,z=-7.05,y=FY+1.28,w=1.06,h=.596;B.box(x+.03,y,z,.05,h+.06,w+.06,M.black,{b:.012});B.box(x-.005,y,z,.05,.14,.14,M.black);const s=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:'#0b1420',toneMapped:false}));s.position.set(x+.058,y,z);s.rotation.y=pi/2;root.add(s);out.screens.push({slot:'g_mutfak',name:'Mutfak TV',point:[x+.062,y,z],front:[1,0],width:w,range:3.1,mesh:s})
   const kx=x+.17,kw=1.0,mavi=new T.MeshBasicMaterial({color:new T.Color(.25,.9,1.5),toneMapped:false});B.box(kx,FY+.4,z,.36,.035,kw,M.woodL,{b:.008});B.box(kx,FY+.1,z,.34,.03,kw-.04,M.woodL);for(const c of [-1,0,1])B.box(kx,FY+.23,z+c*(kw/2-.02),.34,.33,.025,M.woodL);B.box(kx-.16,FY+.24,z,.015,.3,kw-.04,M.wood);for(const c of [-1,1])B.box(kx,FY+.04,z+c*(kw/2-.1),.28,.08,.04,M.black)
   B.box(kx+.01,FY+.447,z-.2,.25,.055,.42,M.black,{b:.006});B.box(kx+.137,FY+.452,z-.26,.004,.014,.2,M.steel);B.box(kx+.137,FY+.437,z-.08,.003,.012,.05,mavi);B.cyl(kx+.137,FY+.45,z-.03,.008,.008,.006,M.steel,{rz:pi/2,n:10})
   for(let i=0;i<9;i++)B.box(kx+.05,FY+.21,z-.46+i*.024,.13,.19,.017,[M.rug,M.black,M.cabinet,M.white][i%4]);B.box(kx+.03,FY+.155,z+.28,.2,.08,.3,M.black,{b:.008});B.box(kx+.05,FY+.428,z+.26,.045,.018,.16,M.black,{b:.006,ry:.3})
   B.tube([x+.02,y-h/2,z-.1],[x+.02,FY+.46,z-.16],.007,M.black,5);solid(kx-.18,kx+.18,z-kw/2,z+kw/2,.3,FY+.42)}}
 cowhide(root,.75,FY,-8.35,1.95,.95,2)
 // küçük tuvalet: klozet, köşe lavabosu, fayans
 {const {x0:a,x1:b,z0:c,z1:d}=WC,y=FY+1.05;B.box((a+b)/2,y,c+.075,b-a-.12,2.1,.02,M.tileW);B.box(a+.085,y,(c+d)/2,.02,2.1,d-c-.12,M.tileW);B.box((a+b)/2,y,d-.075,b-a-.12,2.1,.02,M.tileW);B.box((a+b)/2,FY+.006,(c+d)/2,b-a-.12,.012,d-c-.12,M.tileW)
  J.push(put('Bathroom_Toilet',-4.32,c+.48,.76,0,{r:[.23,.36]}),put('Bathroom_Sink',a+.29,d-.42,.8,pi/2,{r:[.2,.24]}));out.toilets.push({x:-4.32,z:c+.8,yaw:0});out.vanities.push({x:-4.25,z:d-.42});B.box(a+.1,FY+1.5,d-.42,.02,.62,.44,M.steel,{b:.006});B.box(b-.16,FY+.8,c+.3,.12,.12,.03,M.steel);B.cyl(b-.16,FY+.74,c+.34,.055,.055,.1,M.white,{rz:pi/2});B.cyl(-4.32,WALLH-.05,(c+d)/2,.13,.13,.05,M.lamp,{n:24});B.cyl(b-.2,FY+.16,c+.2,.07,.05,.32,M.white)}
 // geçit: tavan ışığı, askılık, yolluk
 {const gx=(WC.x0+WC.x1)/2,z=(WC.z1+Q.f)/2;B.cyl(gx,WALLH-.05,z,.13,.13,.05,M.lamp,{n:24});B.box(gx,FY+1.62,Q.f-.09,1.0,.09,.03,M.woodL);for(let i=0;i<4;i++)B.tube([gx-.36+i*.24,FY+1.62,Q.f-.1],[gx-.36+i*.24,FY+1.6,Q.f-.19],.009,M.black,5);B.box(gx,FY+.008,z,.72,.012,2.1,M.rug)}
 // yatak odası
 {J.push(loadModel('Bed').then(m=>{if(!m)return;const o=fit(m.scene,1.35);o.scale.multiply(new T.Vector3(1.12,.95,1.0));o.position.set(-7.5,FY,-9.88);root.add(o)}));solid(-8.32,-6.68,-10.8,-8.95,.3,FY+.55);out.beds.push({x:-7.5,z:-9.26,y:FY+.52,rot:0,box:[-8.4,-6.6,-10.85,-8.8]})
  B.box(-8.72,FY+.25,-10.62,.4,.48,.36,M.pvc,{b:.015});B.box(-8.72,FY+.3,-10.43,.32,.13,.02,M.pvc);B.cyl(-8.72,FY+.58,-10.62,.045,.06,.18,M.steel);B.geo(new T.CylinderGeometry(.09,.13,.18,20,1,true),MAT.curtain,-8.72,FY+.74,-10.62);B.sph(-8.72,FY+.72,-10.62,.045,M.lamp);solid(-8.95,-8.5,-10.8,-10.4,.3,FY+.5)
  B.box(-8.82,FY+1.0,-7.6,.52,2.0,1.6,M.pvc);for(let i=0;i<3;i++){B.box(-8.55,FY+1.0,-8.13+i*.53,.025,1.92,.51,M.pvc);B.box(-8.53,FY+1.0,-8.13+i*.53+(i%2?-.18:.18),.02,.24,.02,M.steel)}solid(-9.08,-8.54,-8.42,-6.78,.3,FY+2);out.spots.wardrobe={x:-8.05,z:-7.6}
  out.lamps.push({x:-7,y:WALLH-.5,z:-8.4,r:6,i:5.5});J.push(put('CeilLamp',-6.9,-8.3,.5,0,{y:WALLH-.52}))
  for(const [a,b] of [[-8.25,-7.95],[-6.35,-6.05]])for(let i=0;i<4;i++)B.box(a+(b-a)*(i+.5)/4,FY+1.35,Q.f-.17+(i%2)*.04,.075,1.95,.04,M.curtain)
  cowhide(root,-6.15,FY,-8.05,1.75,.5,1)}
 // banyolar
 const bath=(cx,sx,sh)=>{J.push(put('Bathroom_Toilet',cx,N+.42,.78,0,{r:[.24,.38]}));out.toilets.push({x:cx,z:N+.74,yaw:0});J.push(put('Bathroom_Sink',sx,N+.24,.84,0,{r:[.32,.22]}));B.box(sx,FY+1.5,N+.03,.6,.8,.02,M.steel,{b:.008});B.box(sx,FY+1.98,N+.06,.5,.05,.07,M.lamp);out.vanities.push({x:sx,z:N+.78});const [x,z,m]=sh;B.box(x,FY+.03,z,.95,.06,.95,M.white,{b:.02});B.geo(new T.PlaneGeometry(.95,1.95),M.glass,x,FY+1.02,z+.475);B.tube([x-.42*m,FY+1,z-.3],[x-.42*m,FY+2.05,z-.3],.013,M.steel);B.tube([x-.42*m,FY+2.05,z-.3],[x-.1*m,FY+2.05,z-.3],.013,M.steel);B.cyl(x-.1*m,FY+2.02,z-.3,.1,.1,.022,M.steel);solid(x-.47,x+.47,z+.45,z+.5,.3,FY+2);out.showers.push({x,z,from:{x:x+.95*m,z:z+.3}})}
 bath(-7.35,-6.35,[-8.58,N+.55,1]);bath(4.55,3.75,[5.95,N+.55,-1])
 // kiler: bir insanlık
 for(const y of [.4,.85,1.3,1.75]){B.box(7.65,FY+y,N+.17,1.76,.03,.32,M.pvc);for(let i=0;i<7;i++)if(rnd()<.82)rnd()<.6?B.cyl(6.98+i*.23,FY+y+.1,N+.17,.055,.055,.17,[M.rug,M.cabinet,M.steel,M.white][floor(rnd()*4)]):B.box(6.98+i*.23,FY+y+.11,N+.17,.16,.18,.18,[M.beam,M.white,M.woodL][floor(rnd()*3)])}solid(6.78,8.5,N,N+.36,.3,FY+1.9)
 // salon: iç pimapenin önünde eski beyaz üçlü, karşısında TV ünitesi, büyük camın önünde dikdörtgen masa
 {const worn=o=>o.traverse(q=>{if(!q.isMesh)return;q.material=q.material.clone();const m=q.material;m.color.set('#ffffff');m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n{float l=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(vec3(.50,.46,.39),vec3(.93,.90,.83),smoothstep(.0,.16,l));}')};m.customProgramCacheKey=()=>'eskibeyaz';m.roughness=.92})
  J.push(put('Sofa',Q.s+.62,-8.6,.86,pi/2,{r:[.46,1.12],fix:worn}));for(const o of [-.62,0,.62])out.seats.push([Q.s+.72,-8.6+o,-pi/2,.42,'Eski kanepe'])
  J.push(put('CoffeeTable',4.75,-8.6,.4,0,{r:[.32,.56]}));cowhide(root,4.9,FY,-8.5,2.35,1.4,0)
  B.box(8.22,FY+.24,-8.6,.4,.42,1.7,M.woodL);for(const k of [-.56,0,.56])B.box(8.01,FY+.24,-8.6+k,.02,.34,.53,M.wood);solid(8.0,8.5,-9.46,-7.74,.3,FY+.46);{const x=8.4,z=-8.6,y=FY+1.12;B.box(x-.02,y,z,.05,.88,1.52,M.black,{b:.014});B.box(8.25,FY+.55,z,.16,.2,.4,M.black);const s=new T.Mesh(new T.PlaneGeometry(1.45,.816),new T.MeshBasicMaterial({color:'#0b1420',toneMapped:false}));s.position.set(x-.048,y,z);s.rotation.y=-pi/2;root.add(s);out.tvScreen=s;out.screens.push({slot:'g_salon',name:'Salon TV',point:[x-.052,y,z],front:[-1,0],width:1.45,range:3.6,mesh:s})}
  const tb=[5.5,-3.85];B.box(tb[0],FY+.73,tb[1],1.7,.04,.78,M.woodL,{b:.008});for(const s of [-1,1])for(const k of [-1,1])B.box(tb[0]+s*.77,FY+.36,tb[1]+k*.32,.055,.72,.055,M.woodL);solid(tb[0]-.85,tb[0]+.85,tb[1]-.39,tb[1]+.39,.3,FY+.76)
  for(const [x,z,q] of [[5.05,-4.62,0],[5.95,-4.62,0],[4.32,-3.85,pi/2],[6.68,-3.85,-pi/2]]){J.push(put('DiningChair',x,z,.92,q,{r:[.2,.2]}));out.seats.push([x,z,q+pi,.47,'Sandalye'])}J.push(put('Vase',5.5,-3.85,.24,.6,{y:FY+.75}),put('PottedPlant',2.92,-3.5,1.25,2,{r:[.2,.2]}),put('Cabinet',3.55,-10.78,.62,0,{r:[.7,.24],sc:[.62,1,.9]}))
  // soba: camlı döküm
  B.box(8.12,FY+.02,-5.4,.8,.04,.9,M.conc);B.box(8.16,FY+.46,-5.4,.46,.7,.56,M.black,{b:.03});B.box(7.92,FY+.5,-5.4,.02,.34,.4,new T.MeshStandardMaterial({color:'#2a120a',roughness:.2}));for(const dz of [-.2,.2])for(const dx of [-.16,.16])B.box(8.16+dx,FY+.08,-5.4+dz,.05,.12,.05,M.black);B.cyl(8.16,(FY+.8+WALLH)/2,-5.4,.07,.07,WALLH-FY-.8,M.black);solid(7.85,8.5,-5.75,-5.05,.3,FY+.9);out.fire={x:7.98,y:FY+.42,z:-5.4}
  out.lamps.push({x:5.4,y:WALLH-.6,z:-7,r:9,i:8.5});J.push(put('CeilLamp',5.4,-7,.55,0,{y:WALLH-.57}))
  for(const [a,b] of [[3.3,3.7],[7.3,7.7]])for(let i=0;i<5;i++)B.box(a+(b-a)*(i+.5)/5,FY+1.3,z1-.18+(i%2)*.04,.08,2.2,.045,M.curtain)}
 // tablolar
 const pic=(x,y,z,ry,w,h,k)=>{const t=canvasTex(256,Math.round(256*h/w),(g,W,H)=>{const P=[['#f2b26b','#d96b4a','#2b4a4f','#16302f'],['#cfe3e6','#8fb4b0','#3f6b57','#203f33'],['#2a3558','#6a5a86','#1c2b2c','#0d1718'],['#f5e6c4','#c9a469','#7a5a3a','#3d2b1e']][k%4],a=g.createLinearGradient(0,0,0,H*.7);a.addColorStop(0,P[0]);a.addColorStop(1,P[1]);g.fillStyle=a;g.fillRect(0,0,W,H);g.fillStyle='#fff3d6';g.beginPath();g.arc(W*(.3+.4*rnd()),H*.34,H*.08,0,7);g.fill();for(let L=0;L<4;L++){g.fillStyle=L<2?P[2]:P[3];g.globalAlpha=.5+L*.16;g.beginPath();g.moveTo(0,H);for(let i=0;i<=W;i+=4){const b=H*(.5+L*.11)+sin(i*.02*(L+1)+k*3)*H*.05,tr=L>1?abs(sin(i*.35+L))*H*.10:0;g.lineTo(i,b-tr)}g.lineTo(W,H);g.fill()}g.globalAlpha=1});const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,roughness:.7}));m.position.set(x,y,z);m.rotation.y=ry;root.add(m);const dx=sin(ry),dz=cos(ry);B.box(x-dx*.02,y,z-dz*.02,abs(dz)*(w+.08)+abs(dx)*.03,h+.08,abs(dx)*(w+.08)+abs(dz)*.03,M.pvc)}
 pic(-7.5,FY+1.7,-10.81,0,.9,.56,0);pic(8.47,FY+1.6,-6.7,-pi/2,.8,.55,3);pic(3.55,FY+1.55,-11.01,0,.9,.6,2)
 // ── arka koridor: çamaşır makinesi ve depolanan her şey
 {const zw=PLOT.z0+.14,bl=new T.MeshStandardMaterial({color:'#2d6db5',roughness:.5}),gr=new T.MeshStandardMaterial({color:'#6b7075',roughness:.6}),red=new T.MeshStandardMaterial({color:'#b8322a',roughness:.6}),yl=new T.MeshStandardMaterial({color:'#e0b437',roughness:.6});out.spots.washer={x:6.9,z:zw+.95}
  J.push(put('Bathroom_WashingMachine',6.9,zw+.3,.86,0,{y:0,r:[.31,.3]}));B.box(6.9,2.02,zw+.42,1.7,.035,.86,M.sheet,{rx:.12});for(const s of [-1,1])B.box(6.9+s*.78,1.0,zw+.06,.05,2,.05,M.beam)
  B.box(6.1,.24,zw+.24,.46,.46,.4,M.plastic,{b:.04});for(let i=0;i<7;i++)B.sph(6.1+(rnd()-.5)*.3,.5,zw+.24+(rnd()-.5)*.24,.09,[M.white,bl,red,M.cabinet][i%4],1.2,.6,1,8);B.box(7.55,.17,zw+.2,.24,.34,.16,bl,{b:.02});B.box(7.75,.13,zw+.22,.18,.26,.14,yl,{b:.02});solid(5.86,7.9,PLOT.z0,zw+.6,-1,.95)
  // tüpler, bidonlar, kasalar
  for(const [x,m] of [[4.9,bl],[4.52,bl]]){B.cyl(x,.28,zw+.2,.155,.155,.5,m,{n:20});B.sph(x,.53,zw+.2,.155,m,1,.55,1,16);B.cyl(x,.66,zw+.2,.05,.05,.1,M.steel)}for(let i=0;i<3;i++)B.box(3.75,.15+i*.29,zw+.25,.5,.27,.38,[red,yl,bl][i],{b:.02,ry:(i-1)*.06});B.cyl(3.1,.22,zw+.2,.17,.15,.44,gr);B.cyl(3.1,.45,zw+.2,.18,.18,.02,M.black)
  solid(2.85,5.1,PLOT.z0,zw+.45,-1,.95)
  // merdiven, süpürge, kürek, hortum
  for(const s of [-1,1])B.tube([1.9+s*.17,0,zw+.34],[1.9+s*.17,2.35,zw+.04],.018,M.steel);for(let i=0;i<8;i++)B.tube([1.73,.25+i*.27,zw+.31-i*.034],[2.07,.25+i*.27,zw+.31-i*.034],.012,M.steel);B.tube([1.35,0,zw+.22],[1.28,1.45,zw+.03],.013,M.woodL);B.box(1.355,.1,zw+.24,.3,.2,.07,yl);B.tube([1.05,.3,zw+.12],[1.03,1.5,zw+.03],.014,M.woodL);B.box(1.055,.2,zw+.15,.2,.3,.02,M.steel,{rx:.2});for(let i=0;i<4;i++)B.geo(new T.TorusGeometry(.2,.02,8,26),M.cabinet,.45,1.15,zw+.04+i*.035);solid(.95,2.15,PLOT.z0,zw+.3,-1,1.1)
  // lastikler, boya kutuları, plastik sandalye yığını, saksılar
  for(let i=0;i<3;i++)B.geo(new T.TorusGeometry(.2,.085,10,26),M.black,-.35+(i%2)*.03,.09+i*.165,zw+.31,pi/2);solid(-.66,-.04,PLOT.z0,zw+.6,-1,.5);for(let i=0;i<5;i++)B.cyl(-1.05-i*.24,.1,zw+.16+(i%2)*.1,.09,.09,.2,[M.white,bl,gr,red,yl][i]);solid(-2.2,-.92,PLOT.z0,zw+.36,-1,.25);for(let i=0;i<4;i++){B.box(-2.95,.42+i*.07,zw+.3,.46,.03,.42,M.plastic);B.box(-2.95,.72+i*.07,zw+.09,.44,.4,.03,M.plastic)}for(const s of [-1,1])for(const k of [-1,1])B.tube([-2.95+s*.19,.42,zw+.3+k*.17],[-2.95+s*.22,0,zw+.3+k*.2],.02,M.plastic);solid(-3.22,-2.68,PLOT.z0,zw+.55,-1,.95)
  for(let i=0;i<4;i++)B.cyl(-3.75-i*.32,.12,zw+.18,.12,.085,.24,new T.MeshStandardMaterial({color:'#b4623c',roughness:.95}),{n:18});for(let i=0;i<9;i++)B.box(-4.2+(rnd()-.5)*.1,.03+i*.045,zw+.5,1.2,.035,.1,M.woodL,{ry:(rnd()-.5)*.06});solid(-5.0,-3.55,PLOT.z0,zw+.56,-1,.45)
  // çamaşır ipi, klima dış ünitesi, su borusu, kablo
  B.tube([-3.2,2.2,-13.62],[2.4,2.2,zw],.006,M.white,4);for(let i=0;i<8;i++){const u=(i+.7)/9,x=-3.2+5.6*u,z=-13.62+(zw+13.62)*u,m=[M.white,bl,red,M.white,yl,M.cabinet,M.white,gr][i];B.box(x,1.93,z,.4,.5,.012,m,{ry:.2});for(const s of [-1,1])B.box(x+s*.15,2.2,z,.012,.05,.02,M.woodL)}
  B.box(7.4,1.85,z0-.34,.8,.56,.3,M.pvc,{b:.02});B.geo(new T.TorusGeometry(.2,.012,6,26),gr,7.28,1.85,z0-.495);for(let i=0;i<6;i++)B.box(7.28,1.85,z0-.495,.4,.008,.01,gr,{rz:i*.52});for(const s of [-1,1])B.box(7.4+s*.32,1.55,z0-.3,.04,.04,.4,M.steel);B.tube([-5.6,.12,z0-.14],[8.4,.12,z0-.14],.025,M.pvc);B.tube([5.2,.12,z0-.14],[5.2,2.8,z0-.14],.045,M.pvc);B.box(-1.2,1.5,z0-.16,.34,.46,.12,gr,{b:.02})
  J.push(put('Lantern',-5.4,zw+.2,.34,1,{y:0}))}
 // ── havuz dairesi: merdiven arka duvar boyunca, koridordan düz gelince
 {const S=STAIR,C=CELLAR,N=LAND,cw=S.z1-S.z0,sz=(S.z0+S.z1)/2,sx=(S.x0+S.x1)/2,Lx=S.x1-S.x0;for(let i=0;i<S.n;i++){const y=FY-.19*(i+1);B.box(S.x1-(i+.5)*S.t,y-.3,sz,S.t+.002,.6,cw,M.conc);B.box(S.x1-.02-i*S.t,y+.004,sz,.04,.012,cw,M.steel)}
  // merdiven yan duvarları ve duvar tarafında tutamak
  B.box((N.x0+S.x1)/2,(FY-.03+C.y-.2)/2,S.z0-.14,S.x1-N.x0,FY-.01-C.y+.2,.28,M.conc);B.box((S.x0+S.x1)/2,(FY-.03+C.y-.2)/2,(S.z1+C.z0)/2,Lx,FY-.03-C.y+.2,C.z0-S.z1,M.conc);B.box(S.x1+.05,(FY-.03+C.y)/2,sz,.1,FY-.03-C.y,cw,M.conc)
  {const z=S.z0+.07;B.tube([S.x1-.1,FY+.74,z],[S.x0+.1,C.y+.95,z],.02,M.steel);for(const k of [.08,.5,.92])B.tube([S.x1-.1-(Lx-.2)*k,FY+.74+(C.y+.21-FY)*k,z],[S.x1-.1-(Lx-.2)*k,FY+.7+(C.y+.21-FY)*k,z-.07],.012,M.steel)}
  solid(N.x0,S.x1,S.z0-.3,S.z0,-3,.5,'duvar');solid(S.x0,S.x1,S.z1,C.z0,-3,.5,'duvar')
  const cx=(C.x0+C.x1)/2,cz=(C.z0+C.z1)/2,w=C.x1-C.x0,d=C.z1-C.z0,top=.1,h=top-C.y,Y=C.y,nx=(N.x0+N.x1)/2,nz=(N.z0+C.z0)/2,nw=N.x1-N.x0,nd=C.z0-N.z0;B.box(cx,Y-.06,cz,w+.2,.12,d+.2,M.conc);B.box(nx,Y-.06,nz,nw,.12,nd,M.conc);B.box(cx,top+.02,cz,w,.06,d,M.conc);B.box(nx,top+.02,nz,nw,.06,nd,M.conc);B.box(C.x0-.05,Y+h/2,(N.z0+C.z1)/2,.1,h,C.z1-N.z0,M.conc);B.box(C.x1+.05,Y+h/2,cz,.1,h,d,M.conc);B.box(cx,Y+h/2+.02,C.z1+.03,w,h+.04,.12,M.conc)
  solid(C.x0-.15,C.x0,N.z0,C.z1,-3,-.06,'duvar');solid(C.x1,C.x1+.3,C.z0,C.z1,-3,-.06,'duvar');solid(C.x0,C.x1,C.z1,C.z1+.25,-3,-.06,'duvar');solid(C.x0-.2,C.x1,C.z0,C.z1,-.02,.36,'tavan');solid(C.x0-.2,S.x0,N.z0,C.z0,-.02,.36,'tavan')
  const blu=new T.MeshStandardMaterial({color:'#2f79c4',roughness:.35}),org=new T.MeshStandardMaterial({color:'#e2662a',roughness:.5}),pv=M.pvc,gr=M.steel
  // kum filtresi, iki pompa, borular: kuzey duvarı boyunca
  {const x=-10.65,z=-13.35;B.cyl(x,Y+.55,z,.36,.36,.7,blu,{n:28});B.sph(x,Y+.9,z,.36,blu,1,.62,1,24);B.sph(x,Y+.2,z,.36,blu,1,.5,1,24);B.cyl(x,Y+1.18,z,.09,.12,.14,M.black);solid(x-.4,x+.4,z-.5,z+.4,-3,Y+1.2);B.tube([x,Y+1.18,z],[x,Y+1.7,z],.035,pv);B.tube([x,Y+1.7,z],[x,Y+1.7,-13.81],.035,pv)
   for(const px of [-12.6,-11.75]){B.cyl(px,Y+.22,z,.12,.12,.42,M.black,{rx:pi/2,n:20});B.box(px,Y+.22,z+.3,.26,.26,.2,org,{b:.03});B.box(px,Y+.05,z,.3,.06,.6,gr);B.tube([px,Y+.35,z+.3],[px,Y+1.5,z+.3],.035,pv);B.tube([px,Y+1.5,z+.3],[px,Y+1.5,-13.81],.035,pv);B.geo(new T.TorusGeometry(.055,.01,6,18),org,px+.05,Y+.9,z+.3,0,pi/2);B.cyl(px,Y+.9,z+.3,.05,.05,.08,gr)}solid(-12.85,-11.5,-13.85,-12.9,-3,Y+.5)
   B.tube([-12.6,Y+1.32,z+.3],[x,Y+1.32,z+.3],.035,pv);B.tube([C.x0+.06,Y+1.95,-13.77],[C.x1-.06,Y+1.95,-13.77],.05,pv)}
  // havuza bakan yuvarlak cam
  B.geo(new T.TorusGeometry(.3,.04,10,36),gr,C.x0+.02,Y+1.25,-11.6,0,pi/2);B.geo(new T.CircleGeometry(.29,32),new T.MeshBasicMaterial({color:'#3fb7d6'}),C.x0+.012,Y+1.25,-11.6,0,pi/2)
  // kumanda panosu: merdivenden inince solda
  {const x=-11.6,z=C.z1-.08;B.box(x,Y+1.35,z,.7,.8,.14,gr,{b:.015});out.panel=['#38e07a','#ffb03a','#ff4d4d','#38e07a'].map((c,i)=>{const m=new T.Mesh(new T.CylinderGeometry(.022,.022,.03,14),new T.MeshBasicMaterial({color:c,toneMapped:false}));m.rotation.x=pi/2;m.position.set(x-.2+i*.13,Y+1.62,z-.085);root.add(m);return m});for(let i=0;i<4;i++)B.box(x-.2+i*.13,Y+1.42,z-.09,.045,.09,.03,M.black);for(const k of [-.12,.12])B.cyl(x+k,Y+1.15,z-.08,.08,.08,.02,M.white,{rx:pi/2,n:24});out.spots.pool={x,z:z-.7,y:Y,at:[x,Y+1.4,z-.1]}}
  for(let i=0;i<3;i++){B.cyl(-9.6,Y+.22,-13.45+i*.42,.17,.17,.42,[M.white,blu,M.white][i],{n:20});B.cyl(-9.6,Y+.44,-13.45+i*.42,.13,.13,.04,M.black)}solid(-9.8,-9.3,-13.7,-12.4,-3,Y+.46);B.tube([-9.5,Y+.02,-11.65],[-9.36,Y+1.7,-11.75],.014,gr);B.box(-9.55,Y+.06,-11.6,.3,.05,.12,blu)
  for(const x of [-13.1,-10.6])B.cyl(x,top-.06,-12.35,.09,.11,.08,M.lamp);out.lamps.push({x:-12.3,y:-.35,z:-12.25,r:6,i:6,cellar:1})}
 // ── ayakkabılık: mutfak kapısıyla salon kapısı arasındaki duvarda
 {const x=1.73,z=Q.f+.27,w=1.12,d=.32,h=.98,wd=M.pvc,Y=FY,mm=c=>new T.MeshStandardMaterial({color:c,roughness:.78}),C=['#1d1f24','#7a4b2c','#c8372d','#f3f1ea','#2b5fa8','#c99a5b','#d94f86','#3f7f58'].map(mm),so=mm('#e9e6dc'),sk=mm('#22201e')
  for(const s of [-1,1])B.box(x+s*(w/2-.012),Y+h/2,z,.024,h,d,wd);for(let i=0;i<5;i++)B.box(x,Y+.05+i*.228,z+(i===4?.01:0),w-.03,.02,d+(i===4?.03:0),wd,{rx:i===4?0:.14});B.box(x,Y+h/2,z-d/2+.006,w-.03,h-.04,.01,wd)
  const slip=(a,y,b,ry,m,rx=0)=>{const g=new T.CylinderGeometry(1,1,.022,20);g.scale(.048,1,.132);B.geo(g,m,a,y+.012,b,rx,ry);const t=new T.TorusGeometry(.045,.013,6,14,pi);t.scale(1,.95,2.1);t.translate(0,.012,.045);B.geo(t,m,a,y+.012,b,rx,ry)}
  const shoe=(a,y,b,ry,m,rx=0,boot=0)=>{const P3=(g)=>B.geo(g,m,a,y,b,rx,ry),sl=new RoundedBoxGeometry(.09,.026,.27,2,.012);sl.translate(0,.014,0);B.geo(sl,m===C[3]?C[7]:so,a,y,b,rx,ry);const t=new T.SphereGeometry(1,14,10);t.scale(.044,.045,.085);t.translate(0,.045,.055);P3(t);const q=new T.CylinderGeometry(.036,.043,.075+boot,14,1);q.scale(1,1,1.5);q.translate(0,.06+boot/2,-.065);P3(q);const o=new T.CylinderGeometry(.029,.029,.004,14);o.scale(1,1,1.5);o.translate(0,.099+boot,-.065);B.geo(o,sk,a,y,b,rx,ry)}
  for(let r=0;r<4;r++)for(let k=0;k<4;k++){if(r===2&&k===3)continue;const a=x-w/2+.16+k*.268,y=Y+.066+r*.228,m=C[(r*3+k*5)%8];for(const s of [-1,1])(r<2?shoe:slip)(a+s*.054,y,z+.015,s*.05,m,.14,r===0&&k===1?.05:0)}
  for(const s of [-1,1]){slip(x-.28+s*.07,Y,z+.42+s*.03,.3+s*.12,C[4]);slip(x+.26+s*.08,Y,z+.36,-.2+s*.2,C[6])}shoe(x+.1,Y+h+.02,z,1.2,C[2]);B.cyl(x-.38,Y+h+.06,z,.05,.04,.1,M.cabinet,{n:18});solid(x-w/2,x+w/2,Q.f,z+d/2,.3,Y+h);out.spots.shoes={x,z:z+.75,at:[x,Y+.6,z+.1]}}
 // ── ön korkuluğa asılı iki havlu ve bir tişört
 {const zr=-3.1,yr=FY+1.018,drape=(x,w,front,back,tex_,o={})=>{const nu=20,nv=34,g=new T.PlaneGeometry(1,1,nu,nv),p=g.attributes.position,L=front+back;for(let i=0;i<p.count;i++){const u=p.getX(i),v=.5-p.getY(i),t=v*L-back,a=abs(t),side=t<0?-1:1,k=min(1,a/.05),fold=(sin(u*17+x*9)*.013+sin(u*31+x*5+t*2)*.006)*min(1,a*2.2)+sin(t*4+u*3)*.006*min(1,a*3),sag=abs(u)*2>.86?.012*sin(t*9+x):0;p.setXYZ(i,x+u*w*(1-.05*min(1,a*1.4))+sag,yr+.012*(1-k)-max(0,a-.03)-(o.tilt||0)*u*side,zr+side*(.043*Math.sqrt(k)+.012*min(1,a))+fold)}g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({map:tex_,roughness:.98,side:T.DoubleSide,envMapIntensity:.3,...(o.cut?{alphaTest:.5}:{})}));m.castShadow=m.receiveShadow=true;if(o.cut)m.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:tex_,alphaTest:.5});root.add(m)}
  const terry=(g,w,h)=>{for(let i=0;i<5200;i++){g.fillStyle=rnd()<.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.05)';g.fillRect(rnd()*w,rnd()*h,1.5,3)}}
  drape(-10.6,.72,.72,.52,canvasTex(256,512,(g,w,h)=>{g.fillStyle='#2f8fb5';g.fillRect(0,0,w,h);for(const y of [26,h-60]){g.fillStyle='#f4f0e4';g.fillRect(0,y,w,8);g.fillRect(0,y+14,w,20)}terry(g,w,h)}),{tilt:.05})
  drape(-4.75,.62,.5,.6,canvasTex(256,512,(g,w,h)=>{for(let i=0;i<16;i++){g.fillStyle=i%2?'#f6efe2':'#e2674a';g.fillRect(i*w/16,0,w/16+1,h)}terry(g,w,h)}),{tilt:-.04})
  const tee=canvasTex(512,768,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#f2f0ea';g.beginPath();const X=v=>w*v,Y=v=>h*v;g.moveTo(X(.36),Y(.03));g.quadraticCurveTo(X(.5),Y(.12),X(.64),Y(.03));g.lineTo(X(.78),Y(.06));g.lineTo(X(.99),Y(.27));g.lineTo(X(.86),Y(.37));g.lineTo(X(.77),Y(.28));g.lineTo(X(.78),Y(.97));g.lineTo(X(.22),Y(.97));g.lineTo(X(.23),Y(.28));g.lineTo(X(.14),Y(.37));g.lineTo(X(.01),Y(.27));g.lineTo(X(.22),Y(.06));g.closePath();g.fill();g.globalCompositeOperation='source-atop';g.strokeStyle='#c9c4b6';g.lineWidth=5;g.beginPath();g.moveTo(X(.36),Y(.03));g.quadraticCurveTo(X(.5),Y(.12),X(.64),Y(.03));g.moveTo(X(.22),Y(.94));g.lineTo(X(.78),Y(.94));g.stroke();g.fillStyle='#23408f';g.font='900 66px Outfit, Arial Black';g.textAlign='center';g.fillText('GÖNEN',X(.5),Y(.45));g.fillStyle='#d9472f';g.fillRect(X(.32),Y(.475),X(.36),9);terry(g,w,h)})
  drape(-8.95,.86,.8,.015,tee,{cut:1});for(const k of [-.17,.17])B.box(-8.95+k,yr+.005,zr+.045,.014,.075,.035,M.woodL)}
 // ── balkon süsü
 for(const [x,z,s] of [[-5.45,-6.05,1.0],[2.05,-3.5,.95],[-11.95,-3.5,1.1],[-9.0,-6.0,.9]])J.push(put('PottedPlant',x,z,s,x,{r:[.18,.18]}));for(const [x,z] of [[-10.7,-12.5],[-10.7,-5],[-7.15,-4.8],[-1,-4.8]])B.cyl(x,WALLH-.02,z,.08,.08,.03,M.lamp);out.lamps.push({x:-4,y:WALLH-.35,z:-4.7,r:10,i:7.5})
 {const x=-9.7,z=-1.8;B.cyl(x,.62,z,.32,.24,.22,M.black);B.geo(new T.TorusGeometry(.32,.015,6,24),M.steel,x,.73,z,pi/2);for(let i=0;i<3;i++){const a=i*2.1;B.tube([x+cos(a)*.2,.54,z+sin(a)*.2],[x+cos(a)*.32,0,z+sin(a)*.32],.014,M.iron)}for(let i=-3;i<4;i++)B.box(x+i*.08,.745,z,.008,.008,.55,M.steel);solid(x-.32,x+.32,z-.32,z+.32,-1,.8);out.spots.bbq={x,z,y:.75}}
 // ── bitki şeritleri. Güney şeridinde skor tablosunun önü boş
 const beds_=[[-20.85,-19.4,1.2,15.3],[-19.4,-3.6,13.5,15.3],[1.8,17.6,13.5,15.3],[17.6,19.2,1.2,15.3],[17.6,19.2,-15.1,-3.6]]
 for(const [a,b,c,d] of beds_){B.box((a+b)/2,.03,(c+d)/2,b-a,.12,d-c,M.soil);const X=b-a>d-c,L=X?b-a:d-c,n=Math.round(L/.42);for(let i=0;i<n;i++){const t=(i+.5)*L/n,s=.10+rnd()*.06,x=X?a+t:(a<0?b:a),z=X?c:c+t;B.sph(x+(rnd()-.5)*.05,.06,z+(rnd()-.5)*.05,s,rnd()<.5?M.stone:M.cop,1.25,.8,1,7)}}
 const cm={skin:new T.MeshStandardMaterial({color:'#4f7d45',roughness:.75}),skin2:new T.MeshStandardMaterial({color:'#6d9350',roughness:.8}),spine:new T.MeshStandardMaterial({color:'#f1e6c4',roughness:.6}),flower:new T.MeshStandardMaterial({color:'#ff4f86',roughness:.6,emissive:'#5a0a24'})};cm.spine.userData.nocast=true
 for(const [a,b,c,d,n] of [[-20.6,-19.6,1.5,6.5,14],[-15,-5,13.75,15.05,22],[8,15,13.75,15.05,18],[17.8,18.9,-10,-4.2,14],[17.8,18.9,1.6,8,16]])for(let i=0;i<n;i++){const X=b-a>d-c,back=i%2,u=(i+.5+(rnd()-.5)*.7)/n,v=back?.80+rnd()*.15:.12+rnd()*.28,x=X?a+u*(b-a):a<0?b-v*(b-a):a+v*(b-a),z=X?c+v*(d-c):c+u*(d-c);cactusSet(B,cm,x,z,back?(i%4===1?0:1):i%3===0?2:i%3===1?1:0,back?.8+rnd()*.45:.38+rnd()*.3)}
 // ── park yeri: bir bölümü boyalı beton, tek potalı saha
 {const C=COURT,cx=(C.x0+C.x1)/2,cz=(C.z0+C.z1)/2;B.box(cx,.0,cz,C.x1-C.x0,.08,C.z1-C.z0,M.asph);for(const [x,z,w,d] of [[cx,C.z1,C.x1-C.x0+.2,.14],[C.x0,cz,.14,C.z1-C.z0],[C.x1,cz,.14,C.z1-C.z0]])B.box(x,.02,z,w,.14,d,M.cop);platforms.push({x0:C.x0,x1:C.x1,z0:C.z0,z1:C.z1,y:()=>.04})}
 for(const [x,z] of [[20.3,-3.4],[20.3,8.6],[46.9,-1.2],[46.9,9.6]])J.push(put('StreetLamp',x,z,3.6,0,{y:0,r:[.13,.13]})),B.sph(x,3.17,z,.11,M.lamp,1,1.3,1,10)
 out.lamps.push({x:22,y:3.2,z:-2.6,r:16,i:11})
 kameriye({B,M,J,put,out,platforms,solid,canvasTex,root})
 // tabela
 {const t=canvasTex(1024,256,(g,w,h)=>{g.fillStyle='#4b2e1b';g.fillRect(0,0,w,h);for(let i=0;i<60;i++){g.strokeStyle=`rgba(0,0,0,${rnd()*.25})`;g.beginPath();const y=rnd()*h;g.moveTo(0,y);g.bezierCurveTo(w*.3,y+rnd()*20-10,w*.6,y+rnd()*20-10,w,y);g.stroke()}g.fillStyle='#f6e3bd';g.font='900 130px "Permanent Marker", Outfit, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('GÖNEN',w/2,h*.4);g.font='700 44px Outfit, sans-serif';g.fillText('Bizim ev · 1934',w/2,h*.8)}),m=new T.MeshStandardMaterial({map:t,roughness:.8});for(const z of [2.0,4.6])B.box(20.2,1.0,z,.1,2.0,.1,M.beam);const s=new T.Mesh(new T.BoxGeometry(.07,.76,2.9),[m,m,M.beam,M.beam,M.beam,M.beam]);s.position.set(20.2,1.62,3.3);s.castShadow=true;root.add(s);solid(20.1,20.3,1.9,4.7,-1,2.1)}
 // Kartal'a dönüş kapısı
 {const {x,z}=PORTAL;for(const s of [-1,1])B.box(x+s*1.1,1.5,z,.2,3,.26,M.beam);B.box(x,3.02,z,2.7,.22,.34,M.beam);const t=canvasTex(768,160,(g,w,h)=>{g.clearRect(0,0,w,h);g.font='900 96px Outfit, sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';for(const [b,l,c] of [[34,10,'#ff7a1a'],[12,8,'#ff7a1a'],[0,4,'#fff3df']]){g.shadowColor='#ff7a1a';g.shadowBlur=b;g.strokeStyle=c;g.lineWidth=l;g.strokeText('KARTAL',w/2,h/2)}});const s=new T.Mesh(new T.PlaneGeometry(2.1,.44),new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,depthWrite:false}));s.position.set(x,3.45,z-.05);s.rotation.y=pi;root.add(s);out.portal={x,z,w:2,h:2.8};solid(x-1.25,x-.95,z-.2,z+.2);solid(x+.95,x+1.25,z-.2,z+.2)}
 B.flush();
 await Promise.all(J)
 // salıncak, hoparlör ve havuz ışığı
 let lv=0;out.pool={on:true,hue:0};out.tick=(dt,{sitting,level})=>{const s=out.swing;s.t+=dt;const want=sitting||performance.now()-salla.t<600?.13:.018;s.a+=(want-s.a)*min(1,dt*.7);s.ang=sin(s.t*1.9)*s.a;s.sw.rotation.x=s.ang;salla.f=-1.77*sin(s.ang);lv+=((level||0)-lv)*min(1,dt*14);for(const [i,[c,d]] of out.cones.entries()){const k=lv*(.5+.5*sin(performance.now()*.05+i*1.7))*.016;c.position.z=-6.06+.155+k;d.position.z=-6.06+.14+k}
  const p=out.pool,m=out.poolLamp.color;if(!p.on)m.setRGB(.05,.09,.1);else m.setRGB(...[[1.6,1.25,.8],[.3,1.7,1.9],[1.3,.4,2],[2.1,.35,.3]][p.hue||0])}
 return out
}
// ── bahçe ağaçları: kısa, çeşitli
export const gardenTrees=[]
export async function plantGarden(root){
 const m=await loadModel('Trees');if(!m)return
 const L=[];let sira=0;const add=(k,x,z,s)=>L.push({k,x,z,s,r:rnd()*6.28,sira})
 // [x0,x1,z0,z1,adet,türler]: arka sıra bodur ağaç, ön sıra çalı. Duvar boyunca kesintisiz yeşil şerit
 const row=(a,b,c,d,n,K)=>{sira++;const X=b-a>d-c;for(let i=0;i<n;i++){const bush=i%2,u=(i+.5+(rnd()-.5)*.5)/n,v=bush?.22+rnd()*.2:.66+rnd()*.22,in_=X?c<0:a<0,x=X?a+u*(b-a):in_?b-v*(b-a):a+v*(b-a),z=X?(in_?d-v*(d-c):c+v*(d-c)):c+u*(d-c),k=bush?'B':K[(i>>1)%K.length];add(k,x,z,{O:2.9,A:2.7,P:3.7,S:3.9,B:1.05}[k]*(.82+rnd()*.36))}}
 row(-20.7,-19.6,1.6,13.2,14,['O','A','P','O','S']);row(-19.4,-4.2,13.6,14.9,22,['A','O','P','S','O','A']);row(2.6,17.4,13.6,14.9,22,['O','P','A','O','S'])
 row(17.8,18.9,1.8,13.2,14,['O','A','P']);row(17.8,18.9,-14.6,-4.2,12,['P','O','S','A'])
 const n=v=>v.toFixed(2),duvar=`vWp.y<2.36&&(vWp.z>${n(O.z+PLOT.z1-.1)}||vWp.x<${n(O.x+PLOT.x0+.1)})||vWp.y<1.44&&vWp.x>${n(O.x+PLOT.x1-.13)}`
 const mats=new Map(),mat=(q,k)=>{if(!mats.has(q.uuid))mats.set(q.uuid,leafy(q,/leaf/.test(q.name)?{duvar,tint:k==='S'?'#e9cf8a':k==='P'?'#93ab8c':'#d5e2bd',sway:2.2,ao:{O:.24,A:.2,P:.09,S:.13,B:.4}[k]}:{duvar,leaf:false,sway:2.2}));return mats.get(q.uuid)}
 // her sıra ayrı ağ: kameranın arkasında kalan sıra çizilmez
 for(let r=1;r<=sira;r++)for(const k of ['O','A','P','B','S']){const T1=L.filter(t=>t.k===k&&t.sira===r);if(!T1.length)continue;m.scene.getObjectByName(k+(k==='P'?'1':'0')).traverse(q=>{if(!q.isMesh)return;const o=new T.InstancedMesh(q.geometry,mat(q.material,k),T1.length);o.castShadow=o.receiveShadow=true;const M4=new T.Matrix4(),e=new T.Euler(),qt=new T.Quaternion();T1.forEach((t,i)=>o.setMatrixAt(i,M4.compose(new T.Vector3(t.x,.02,t.z),qt.setFromEuler(e.set(0,t.r,0)),new T.Vector3(t.s,t.s,t.s))));o.computeBoundingSphere();root.add(o)})}
 for(const t of L){gardenTrees.push(t);if(t.k!=='B')addSolid(t.x,t.z,.1+t.s*.015,3)}
}
// üstünde durulabilen eşya: korkuluk, kapı, tavan ve ince çubuklar sayılmaz
const YOK=new Set(['cam','kapi','tavan','ag','cit','direk','pota','asansor']),ustlu=r=>!YOK.has(r[6])&&r[1]-r[0]>.2&&r[3]-r[2]>.2
// oyuncunun ayağının altındaki eşya yüksekliği (yoksa -1000)
export function topAt(x,z,py){const lim=py+ADIM;let h=solidTop(x,z,lim);for(const r of rects)if(r[5]<=lim&&r[5]>h&&x>r[0]-.2&&x<r[1]+.2&&z>r[2]-.2&&z<r[3]+.2&&ustlu(r))h=r[5];return h}
// yürünebilirlik (yerel). py: ayak yüksekliği; atlayarak alçak engel aşılır
// me: oyuncu. Yalnız o, bir basamak boyundaki eşyaya yürüyerek çıkar ve taşın gerçek yüzeyine çarpar
export function walkable(x,z,py=0,pad=.33,me=false){
 if(py<-.3&&inR(x,z,{x0:-14.95,x1:-8.8,z0:-15.7,z1:-10.6})&&!inR(x,z,CELLAR)&&!inR(x,z,LAND)&&!(x>=STAIR.x0&&x<STAIR.x1&&z>=STAIR.z0&&z<=STAIR.z1))return false
 for(const r of rects)if(x>r[0]-pad&&x<r[1]+pad&&z>r[2]-pad&&z<r[3]+pad&&py<r[5]-(me&&ustlu(r)?ADIM:.02)&&py+1.6>r[4])return false
 if(me)return !solidWall(x,z,pad*.8,py,py+ADIM)
 const s=nearSolid(x,z,pad*.8);if(s&&py<s.y+s.h)return false
 return true
}

