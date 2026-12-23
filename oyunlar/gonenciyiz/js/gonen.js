
import * as T from './three.js'
import {mergeGeometries} from './BufferGeometryUtils.js'
import {RoundedBoxGeometry} from './RoundedBoxGeometry.js'
import {loadModel,fit} from './assets.js'
import {O,PLOT,PARK,ground,tex,addSolid,nearSolid,lakeQ,LAKE,leafy,rnd,uniforms as FU} from './forest.js'
const F_snow=FU.snowU
// ═══════════════ v16 Gönen evi, bahçe, otopark ═══════════════
// Ölçek: çizimdeki 1 piksel = 5,5 cm. Kırmızı → dış duvar, koyu mor → ev, açık mor → iç duvar, kahverengi → sundurma,
// mavi → havuz, turuncu → kapılar, sarı → tezgâh, gri → tuvalet, pembe → yatak odası, yeşil → bitkiler, beyaz → çim.
const {sin,cos,abs,min,max,hypot,floor,PI:pi,atan2}=Math
export const FY=.54 // ev kotu: 3 basamak + döşeme
export const HOUSE={x0:-14.5,x1:21.3,z0:-19.8,z1:-4.1},WALLH=3.54
export const POOL_L={x0:-24.2,x1:-17.9,z0:-18.2,z1:-9.9}
const STEP={x0:-.4,x1:7.3,z0:-4.1,z1:-1.55},STEP2={x0:-16.1,x1:-14.5,z0:-14.2,z1:-11.4}
// duvarlar ve eşyalar: [x0,x1,z0,z1,alt,üst]
export const rects=[]
const solid=(x0,x1,z0,z1,y0=-1,y1=3.6,tag='')=>{const r=[min(x0,x1),max(x0,x1),min(z0,z1),max(z0,z1),y0,y1,tag];rects.push(r);return r}
export const platforms=[] // {x0,x1,z0,z1,y(x,z)}
export function floorY(x,z){
 if(x>HOUSE.x0&&x<HOUSE.x1&&z>PLOT.z0&&z<HOUSE.z1)return FY
 if(x>STEP.x0&&x<STEP.x1&&z>=STEP.z0&&z<STEP.z1)return .405-.135*floor((z-STEP.z0)/.85)
 if(x>STEP2.x0&&x<=STEP2.x1&&z>STEP2.z0&&z<STEP2.z1)return .405-.135*floor((STEP2.x1-x)/.534)
 for(const p of platforms)if(x>p.x0&&x<p.x1&&z>p.z0&&z<p.z1)return p.y(x,z)
 if(x>PLOT.x0&&x<PLOT.x1&&z>PLOT.z0&&z<PLOT.z1)return 0
 return ground(x,z)
}
export const indoor=(x,z)=>x>-9.9&&x<21.3&&z>-19.8&&(z<-9.35||x>8.4&&z<-4.1)
export const roofed=(x,z)=>x>-15.3&&x<22.2&&z>-20.6&&z<-3.3
export const roomName=(x,z)=>{
 if(indoor(x,z)){if(x<-4.1)return z<-16.1?'Ebeveyn banyosu':'Yatak odası';if(x<8.4)return 'Mutfak';if(z<-16.3)return x<16.5?'Banyo':'Kiler';return 'Salon'}
 if(x>HOUSE.x0&&x<8.4&&z>-19.8&&z<-4.1)return 'Sundurma';if(x>PLOT.x0&&x<-14.5&&z>PLOT.z0&&z<-8.2)return 'Havuz başı';if(x>PLOT.x0&&x<PLOT.x1&&z>PLOT.z0&&z<PLOT.z1)return 'Bahçe'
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
  curtain:std({color:'#efe6d6',roughness:.95,side:T.DoubleSide}),rug:std({color:'#8c2f27',roughness:1})
 });MAT.lamp.userData.nocast=true;MAT.paint.userData.nocast=true
 MAT.lawn=new T.MeshStandardMaterial({map:tex('grass_d'),roughness:1,color:'#ffffff',envMapIntensity:.15});MAT.lawn.onBeforeCompile=s=>{s.uniforms.uSnow=F_snow;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vL;').replace('#include <begin_vertex>','#include <begin_vertex>\nvL=position.xz;')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vL;uniform float uSnow;').replace('#include <map_fragment>','vec3 g1=texture2D(map,vL*.4).rgb,g2=texture2D(map,mat2(.8,-.6,.6,.8)*vL*.11).rgb;float st=smoothstep(.46,.54,abs(fract(vL.x/4.4)-.5)*2.);diffuseColor.rgb*=(g1*.6+g2*.5)*vec3(1.75,1.55,1.05)*mix(.84,1.1,st);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.84,.88,.94),uSnow*.93);')}
 for(const k of ['roof','cop','soil'])MAT[k].onBeforeCompile=s=>{s.uniforms.uSnow=F_snow;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWn;varying vec3 vWq;').replace('#include <project_vertex>','#include <project_vertex>\nvWn=normalize(mat3(modelMatrix)*normal);vWq=(modelMatrix*vec4(transformed,1.)).xyz;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWn;varying vec3 vWq;uniform float uSnow;').replace('#include <color_fragment>','#include <color_fragment>\nif(uSnow>.01)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.96),uSnow*smoothstep(.35,.75,vWn.y+.12*sin(vWq.x*3.1)*sin(vWq.z*2.7)));')}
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
export async function buildEstate(root,{glow}={}){
 const M=materials(),B=builder(root),out={doors:[],anim:[],lamps:[],toilets:[],vanities:[],beds:[],showers:[],seats:[],spots:{}}
 const {x0,x1,z0,z1}=HOUSE,WT=.28
 // çim ve bahçe zemini (ev ve havuz boşlukları hariç)
 const lawnGeo=[];const lawn=(a,b,c,d)=>{const g=new T.PlaneGeometry(b-a,d-c,1,1);g.rotateX(-pi/2);g.translate((a+b)/2,0,(c+d)/2);lawnGeo.push(g)}
 lawn(PLOT.x0,PLOT.x1,z1,PLOT.z1);lawn(PLOT.x0,x0,-8.25,z1);lawn(x1,PLOT.x1,PLOT.z0,z1)
 {const o=new T.Mesh(mergeGeometries(lawnGeo),M.lawn);o.receiveShadow=true;root.add(o)}
 // ── dış duvar
 const WH=2.55,cap=(a,b,c,d,along)=>{const L=along==='x'?b-a:d-c,cx=(a+b)/2,cz=(c+d)/2;for(const s of [-1,1])along==='x'?B.box(cx,WH+.07,cz+s*.13,L,.045,.36,M.roof,{rx:s*.5,s:1.6}):B.box(cx+s*.13,WH+.07,cz,.36,.045,L,M.roof,{rz:-s*.5,s:1.6})}
 const outer=(a,b,c,d)=>{const X=b-a>d-c,w=X?b-a:.3,dd=X?.3:d-c,cx=(a+b)/2,cz=(c+d)/2;B.box(cx,.42,cz,w+(X?0:.08),.9,dd+(X?.08:0),M.stone);B.box(cx,(WH+.87)/2,cz,w,WH-.87,dd,M.plaster);cap(a,b,c,d,X?'x':'z');solid(a-(X?0:.15),b+(X?0:.15),c-(X?.15:0),d+(X?.15:0),-1,WH+.2,'duvar')}
 const GW={z0:-3.85,z1:.3},GE={z0:-3.6,z1:.6}
 outer(PLOT.x0-.15,PLOT.x1+.15,PLOT.z0,PLOT.z0);outer(PLOT.x0-.15,PLOT.x1+.15,PLOT.z1,PLOT.z1)
 outer(PLOT.x0,PLOT.x0,PLOT.z0,GW.z0-.3);outer(PLOT.x0,PLOT.x0,GW.z1+.3,PLOT.z1);outer(PLOT.x1,PLOT.x1,PLOT.z0,GE.z0-.3);outer(PLOT.x1,PLOT.x1,GE.z1+.3,PLOT.z1)
 // ── otomatik demir kapılar
 const mkGate=(x,g,name,fancy)=>{const L=g.z1-g.z0,H=2.25,gr=new T.Group(),b=builder(gr);for(const z of [g.z0-.3,g.z1+.3]){B.box(x,1.45,z,.62,2.9,.62,M.stone);B.box(x,2.96,z,.78,.12,.78,M.cop);B.sph(x,3.2,z,.15,M.lamp);solid(x-.31,x+.31,z-.31,z+.31,-1,3.1,'duvar')}
  b.box(0,.12,0,.07,.1,L+.1,M.iron);b.box(0,H,0,.07,.09,L+.1,M.iron);b.box(0,1.0,0,.05,.07,L,M.iron);for(let i=0;i<=26;i++){const z=-L/2+i*L/26;b.box(0,H/2+.05,z,.028,H-.05,.028,M.iron);const c=new T.ConeGeometry(.032,.16,4);b.geo(c,M.iron,0,H+.12,z)}
  for(let i=0;i<13;i++){const z=-L/2+(i+.5)*L/13;b.geo(new T.TorusGeometry(.105,.012,6,18),M.iron,0,1.17,z,0,pi/2)}
  for(let s of [-1,1])b.geo(new T.TorusGeometry(.62,.018,6,28,pi),M.iron,0,1.25,s*L*.24,0,pi/2)
  if(fancy)b.geo(new T.TorusGeometry(.3,.03,8,28),M.steel,0,1.55,0,0,pi/2)
  b.flush();gr.position.set(x-.24*Math.sign(x),0,(g.z0+g.z1)/2);root.add(gr);B.box(x-.24*Math.sign(x),.02,(g.z0+g.z1)/2+L/2,.12,.04,L*2,M.steel)
  const motor=new T.Group();motor.position.set(x-.5*Math.sign(x),0,g.z1+.75);const mb=builder(motor);mb.box(0,.22,0,.3,.44,.24,M.white,{b:.03});mb.box(0,.46,0,.26,.04,.2,M.black);mb.flush();root.add(motor)
  const bc=new T.Mesh(new T.CylinderGeometry(.05,.06,.12,16),new T.MeshBasicMaterial({color:'#5a2a00',toneMapped:false}));bc.position.set(x,3.12,g.z0-.3);bc.position.y=3.08;bc.position.x-=.28*Math.sign(x);root.add(bc)
  const r=solid(x-.2,x+.2,g.z0,g.z1,-1,2.4,'kapi');out.doors.push({kind:'gate',name,x,z:(g.z0+g.z1)/2,t:0,open:false,hold:0,set(t){gr.position.z=(g.z0+g.z1)/2+t*(L+.35);r[2]=g.z0+t*(L+.35);r[3]=g.z1+t*(L+.35)},near:p=>abs(p.x-x)<5.6&&p.z>g.z0-2.4&&p.z<g.z1+2.4,beacon:bc,speed:.42})}
 mkGate(PLOT.x1,GE,'Ana kapı',true);mkGate(PLOT.x0,GW,'Poligon kapısı',false)
 // ── ev: döşeme, basamaklar
 const slab=(a,b,c,d,m,y=FY)=>B.box((a+b)/2,y/2-.2,(c+d)/2,b-a,y+.4,d-c,m)
 slab(-9.9,-4.1,z0,-16.1,M.marble);slab(-9.9,-4.1,-16.1,-9.35,M.floor);slab(-4.1,8.4,z0,-9.35,M.marble);slab(8.4,16.5,z0,-16.3,M.marble);slab(16.5,x1,z0,-16.3,M.marble);slab(8.4,x1,-16.3,z1,M.floor);slab(x0,-9.9,z0,z1,M.deck);slab(-9.9,8.4,-9.35,z1,M.deck)
 for(let k=0;k<3;k++){const h=.405-.135*k;B.box((STEP.x0+STEP.x1)/2,h/2-.1,STEP.z0+.425+.85*k,STEP.x1-STEP.x0,h+.2,.852,M.cop,{s:1});B.box((STEP.x0+STEP.x1)/2,h-.02,STEP.z0+.85*(k+1)-.02,STEP.x1-STEP.x0+.04,.045,.06,M.stone);const x=STEP2.x1-.267-.534*k;B.box(x,h/2-.1,(STEP2.z0+STEP2.z1)/2,.536,h+.2,STEP2.z1-STEP2.z0,M.cop)}
 for(const x of [STEP.x0-.22,STEP.x1+.22]){B.box(x,.3,-3,.42,.62,2.4,M.stone);B.box(x,.64,-3,.5,.07,2.5,M.cop);solid(x-.21,x+.21,-4.2,-1.8,-1,.66)}
 // taş temel kuşağı
 for(const [a,b,c,d] of [[x0,STEP.x0,z1,z1+.06],[STEP.x1,x1,z1,z1+.06]])B.box((a+b)/2,FY/2-.02,(c+d)/2,b-a,FY-.05,.08,M.stone);B.box(x1+.03,FY/2,(z0+z1)/2,.08,FY,z1-z0,M.stone);for(const [c,d] of [[z0,STEP2.z0],[STEP2.z1,z1]])B.box(x0-.03,FY/2-.02,(c+d)/2,.08,FY-.05,d-c,M.stone)
 // duvar: a→b boyunca, açıklıklar {t,w,y0,y1,kind}
 const wall=(ax,az,bx,bz,ops=[],o={})=>{const X=abs(bx-ax)>abs(bz-az),s=X?min(ax,bx):min(az,bz),e=X?max(ax,bx):max(az,bz),c=X?az:ax,t=o.t||WT,mo=o.out||M.plaster,H=WALLH
  const seg=(u0,u1,y0,y1)=>{if(u1-u0<.01||y1-y0<.01)return;const m=(u0+u1)/2,L=u1-u0,h=y1-y0,y=(y0+y1)/2;if(o.two){for(const k of [-1,1]){const mm=k===o.side?mo:M.inner;X?B.box(m,y,c+k*t/4,L,h,t/2,mm):B.box(c+k*t/4,y,m,t/2,h,L,mm)}}else X?B.box(m,y,c,L,h,t,mo):B.box(c,y,m,t,h,L,mo)}
  const rc=(u0,u1)=>{if(u1-u0>.02)X?solid(u0,u1,c-t/2,c+t/2,-1,H,'ic'):solid(c-t/2,c+t/2,u0,u1,-1,H,'ic')}
  let u=s;for(const q of [...ops].sort((a,b)=>a.t-b.t)){const a=q.t-q.w/2,b=q.t+q.w/2,y0=FY+(q.y0||0),y1=FY+(q.y1||2.25);seg(u,a,FY,H);rc(u,a);seg(a,b,FY,y0);seg(a,b,y1,H);u=b
   // pervaz
   const F=.07,fr=q.frame||M.wood,bx_=(m,y,L,h,dd=t+.05)=>X?B.box(m,y,c,L,h,dd,fr):B.box(c,y,m,dd,h,L,fr)
   if(q.kind!=='gap'){bx_(a+F/2,(y0+y1)/2,F,y1-y0);bx_(b-F/2,(y0+y1)/2,F,y1-y0);bx_(q.t,y1-F/2,q.w,F)}
   if(q.kind==='win'){bx_(q.t,y0+F/2,q.w,F,t+.14);rc(a,b);const n=max(1,Math.round(q.w/1.15));for(let i=1;i<n;i++)bx_(a+q.w*i/n,(y0+y1)/2,.05,y1-y0,.07);const g=new T.PlaneGeometry(q.w,y1-y0);X?B.geo(g,M.glass,q.t,(y0+y1)/2,c):B.geo(g,M.glass,c,(y0+y1)/2,q.t,0,pi/2)
    if(q.shut)for(const k of [-1,1]){const w=q.w*.26,cc=k<0?a-w/2-.03:b+w/2+.03,off=(o.side||1)*(t/2+.03);for(let j=0;j<9;j++){const yy=y0+(j+.5)*(y1-y0)/9;X?B.box(cc,yy,c+off,w-.1,.05,.03,M.cabinet,{rx:.5*(o.side||1)}):B.box(c+off,yy,cc,.03,.05,w-.1,M.cabinet,{rz:-.5*(o.side||1)})}for(const e2 of [-1,1])X?B.box(cc+e2*(w/2-.03),(y0+y1)/2,c+off,.06,y1-y0,.05,M.cabinet):B.box(c+off,(y0+y1)/2,cc+e2*(w/2-.03),.05,y1-y0,.06,M.cabinet);for(const yy of [y0+.03,y1-.03])X?B.box(cc,yy,c+off,w,.06,.05,M.cabinet):B.box(c+off,yy,cc,.05,.06,w,M.cabinet)}}
   if(q.kind==='slide'){ // çift kanat cam sürgü
    const gr=[-1,1].map(k=>{const g=new T.Group(),b2=builder(g),w=q.w/2,h=y1-y0-F;b2.box(0,h/2,0,X?w:.05,.07,X?.05:w,M.iron);b2.box(0,.05,0,X?w:.05,.1,X?.05:w,M.iron);b2.box(0,h-.04,0,X?w:.05,.08,X?.05:w,M.iron);for(const e2 of [-1,1])X?b2.box(e2*(w/2-.03),h/2,0,.06,h,.05,M.iron):b2.box(0,h/2,e2*(w/2-.03),.05,h,.06,M.iron);const pg=new T.PlaneGeometry(w,h);X?b2.geo(pg,M.glass,0,h/2,0):b2.geo(pg,M.glass,0,h/2,0,0,pi/2);b2.flush({cast:false});X?g.position.set(q.t+k*w/2,FY,c+k*.04):g.position.set(c+k*.04,FY,q.t+k*w/2);root.add(g);return {g,k,w}})
    const r=X?solid(a,b,c-.08,c+.08,-1,H,'kapi'):solid(c-.08,c+.08,a,b,-1,H,'kapi'),rr=[...r];out.doors.push({kind:'slide',x:X?q.t:c,z:X?c:q.t,t:0,speed:1.9,near:p=>hypot(p.x-(X?q.t:c),p.z-(X?c:q.t))<2.3,set(t2){for(const {g,k,w} of gr)X?g.position.x=q.t+k*(w/2+t2*w*.94):g.position.z=q.t+k*(w/2+t2*w*.94);r[4]=t2>.6?9:rr[4]}})}
   if(q.kind==='door'){ // menteşeli iç kapı
    const g=new T.Group(),b2=builder(g),w=q.w-F*2,h=y1-y0-F-.01,mt=q.mat||M.white,sg=q.flip?-1:1;const bxx=(m,y,L,hh,dd,mm)=>X?b2.box(m,y,0,L,hh,dd,mm):b2.box(0,y,m,dd,hh,L,mm);bxx(sg*w/2,h/2,w,h,.045,mt);for(const [yy,hh] of [[h*.28,h*.38],[h*.72,h*.36]])bxx(sg*w/2,yy,w*.7,hh,.06,mt);for(const k of [-1,1])X?b2.sph(sg*(w-.09),h*.46,k*.06,.028,M.steel):b2.sph(k*.06,h*.46,sg*(w-.09),.028,M.steel);b2.flush();X?g.position.set(q.t-sg*w/2,FY,c):g.position.set(c,FY,q.t-sg*w/2);root.add(g)
    const r=X?solid(a,b,c-.05,c+.05,-1,H,'kapi'):solid(c-.05,c+.05,a,b,-1,H,'kapi');out.doors.push({kind:'door',x:X?q.t:c,z:X?c:q.t,t:0,speed:2.6,near:p=>hypot(p.x-(X?q.t:c),p.z-(X?c:q.t))<1.5,set(t2){g.rotation.y=(q.dir||1)*(X?1:1)*t2*1.75;r[4]=t2>.5?9:-1}})}
  }seg(u,e,FY,H);rc(u,e)}
 const W2={two:true}
 wall(-9.9,z0,x1,z0,[],{two:true,side:-1,t:.24});                                                         // kuzey
 wall(-9.9,z0,-9.9,-9.35,[{t:-12.8,w:2.4,y0:.75,y1:2.25,kind:'win',shut:true}],{two:true,side:-1});         // yatak odası batı
 wall(-9.9,-9.35,8.4,-9.35,[{t:-7,w:2.4,y0:.75,y1:2.25,kind:'win',shut:true},{t:-1.6,w:2.6,y0:.95,y1:2.25,kind:'win'},{t:3.45,w:3,y1:2.35,kind:'slide'}],{two:true,side:1})
 wall(8.4,-9.35,8.4,z1,[{t:-6.7,w:2.2,y1:2.35,kind:'slide'}],{two:true,side:-1});                          // salon ↔ sundurma
 wall(8.4,z1,x1,z1,[{t:11.6,w:4,y0:.35,y1:2.45,kind:'win'},{t:17.8,w:4,y0:.35,y1:2.45,kind:'win'}],{two:true,side:1});
 wall(x1,z0,x1,z1,[{t:-9.8,w:3.2,y0:.75,y1:2.3,kind:'win',shut:true}],{two:true,side:1})
 wall(-4.1,z0,-4.1,-9.35,[{t:-11.2,w:1.05,kind:'door',dir:-1}],{out:M.inner,t:.18});wall(-9.9,-16.1,-4.1,-16.1,[{t:-5.3,w:1,kind:'door',flip:true}],{out:M.inner,t:.18})
 wall(8.4,z0,8.4,-9.35,[{t:-12.6,w:2.2,y1:2.4,kind:'gap'}],{out:M.inner,t:.22});wall(8.4,-16.3,x1,-16.3,[{t:14.8,w:1,kind:'door',flip:true},{t:19.4,w:1,kind:'door'}],{out:M.inner,t:.18});wall(16.5,z0,16.5,-16.3,[],{out:M.inner,t:.16})
 // ıslak hacim fayansı
 for(const [a,b,c,d] of [[-9.74,-4.2,-19.66,-16.2],[8.52,16.4,-19.66,-16.4]]){const y=FY+1.05;B.box((a+b)/2,y,c,b-a,2.1,.03,M.marble);B.box(a,y,(c+d)/2,.03,2.1,d-c,M.marble);B.box(b,y,(c+d)/2,.03,2.1,d-c,M.marble)}
 // tavan ve çatı
 B.box((-9.9+x1)/2,WALLH+.05,(z0-9.35)/2,x1+9.9,.1,-9.35-z0,M.ceil);B.box((8.4+x1)/2,WALLH+.05,(-9.35+z1)/2,x1-8.4,.1,z1+9.35,M.ceil)
 for(let i=0;i<7;i++)B.box(-3.2+i*1.8,WALLH-.08,-14.55,.16,.2,10.2,M.beam);for(let i=0;i<7;i++)B.box(9.4+i*1.8,WALLH-.08,-10.2,.16,.2,11.9,M.beam);for(let i=0;i<3;i++)B.box(-9+i*1.9,WALLH-.08,-12.7,.16,.2,6.5,M.beam)
 // tablolar
 const pic=(x,y,z,ry,w,h,k)=>{const t=canvasTex(256,Math.round(256*h/w),(g,W,H)=>{const P=[['#f2b26b','#d96b4a','#2b4a4f','#16302f'],['#cfe3e6','#8fb4b0','#3f6b57','#203f33'],['#2a3558','#6a5a86','#1c2b2c','#0d1718'],['#f5e6c4','#c9a469','#7a5a3a','#3d2b1e']][k%4],a=g.createLinearGradient(0,0,0,H*.7);a.addColorStop(0,P[0]);a.addColorStop(1,P[1]);g.fillStyle=a;g.fillRect(0,0,W,H);g.fillStyle='#fff3d6';g.beginPath();g.arc(W*(.3+.4*rnd()),H*.34,H*.08,0,7);g.fill();for(let L=0;L<4;L++){g.fillStyle=L<2?P[2]:P[3];g.globalAlpha=.5+L*.16;g.beginPath();g.moveTo(0,H);for(let i=0;i<=W;i+=4){const b=H*(.5+L*.11)+sin(i*.02*(L+1)+k*3)*H*.05,tr=L>1?abs(sin(i*.35+L))*H*.10:0;g.lineTo(i,b-tr)}g.lineTo(W,H);g.fill()}g.globalAlpha=1});const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:t,roughness:.7}));m.position.set(x,y,z);m.rotation.y=ry;root.add(m);const dx=sin(ry),dz=cos(ry);B.box(x-dx*.02,y,z-dz*.02,abs(dz)*(w+.1)+abs(dx)*.035,h+.1,abs(dx)*(w+.1)+abs(dz)*.035,M.wood)}
 pic(-3.95,FY+1.65,-13.8,pi/2,1.5,1,0);pic(8.25,FY+1.65,-10.4,-pi/2,1.1,.8,1);pic(16.6,FY+1.7,-16.14,0,1.5,1,2);pic(21.12,FY+1.7,-6.6,-pi/2,1.6,1.05,3);pic(8.56,FY+1.7,-8.2,pi/2,1,.8,1);pic(-7.4,FY+2.05,-15.95,0,1.5,.8,0)
 {const n=30;for(let i=0;i<n;i++){const z=z0+(i+.5)*(z1-z0)/n;B.box((x0-9.9)/2,WALLH+.06,z,-9.9-x0,.04,(z1-z0)/n-.03,M.woodL)}for(let i=0;i<10;i++){const z=-9.35+(i+.5)*5.25/10;B.box((-9.9+8.4)/2,WALLH+.06,z,18.3,.04,.49,M.woodL)}}
 {const E=[-15.35,22.2,-20.65,-3.25],yE=WALLH+.16,hR=3.1,w=(E[3]-E[2])/2,rx0=E[0]+w,rx1=E[1]-w,zc=(E[2]+E[3])/2,V=(x,y,z)=>new T.Vector3(x,y,z),A=V(E[0],yE,E[2]),Bc=V(E[1],yE,E[2]),C=V(E[1],yE,E[3]),D=V(E[0],yE,E[3]),R0=V(rx0,yE+hR,zc),R1=V(rx1,yE+hR,zc)
  const face=(L,u)=>{const n=new T.Vector3().crossVectors(L[1].clone().sub(L[0]),L[2].clone().sub(L[0])).normalize(),v=new T.Vector3().crossVectors(n,u).normalize(),P=[],U=[],N=[];for(let i=1;i<L.length-1;i++)for(const q of [L[0],L[i],L[i+1]]){P.push(q.x,q.y,q.z);U.push(q.dot(u)/3,q.dot(v)/3);N.push(n.x,n.y,n.z)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));B.push(g,M.roof)}
  face([D,C,R1,R0],V(1,0,0));face([Bc,A,R0,R1],V(-1,0,0));face([A,D,R0],V(0,0,1));face([C,Bc,R1],V(0,0,-1))
  const under=new T.PlaneGeometry(E[1]-E[0],E[3]-E[2]);under.rotateX(pi/2);under.translate((E[0]+E[1])/2,yE-.03,zc);B.push(under,M.woodL)
  for(const [a,b] of [[A,Bc],[D,C],[A,D],[Bc,C]]){const m=a.clone().add(b).multiplyScalar(.5),L=a.distanceTo(b),X=abs(a.z-b.z)<.1;B.box(m.x,yE-.02,m.z,X?L+.1:.09,.2,X?.09:L+.1,M.wood);B.geo(new T.CylinderGeometry(.075,.075,L,10,1,true,0,pi),M.iron,m.x+(X?0:Math.sign(m.x-3)*.1),yE-.02,m.z+(X?Math.sign(m.z-zc)*.1:0),X?0:pi/2,0,X?pi/2:0)}
  for(const [a,b] of [[R0,R1],[A,R0],[D,R0],[Bc,R1],[C,R1]])B.tube(a.toArray(),b.toArray(),.11,M.roof,8)
  // baca
  B.box(18.6,yE+2.6,-12.2,.95,3.4,.95,M.stone);B.box(18.6,yE+4.36,-12.2,1.2,.12,1.2,M.cop);out.chimney={x:18.6,y:yE+4.5,z:-12.2}
  out.roof={E,yE,hR,h(x,z){const d=min(x-E[0],E[1]-x,z-E[2],E[3]-z);return d<0?-1:yE+hR*min(1,d/w)}}}
 // sundurma direkleri ve kirişler
 for(const [x,z] of [[-14.1,-19.3],[-14.1,-15.0],[-14.1,-10.6],[-14.1,-4.55],[-8.6,-4.55],[-2.6,-4.55],[8.0,-4.55]]){B.box(x,FY+.3,z,.5,.6,.5,M.stone);B.box(x,FY+.62,z,.58,.06,.58,M.cop);B.box(x,(FY+.65+WALLH)/2,z,.24,WALLH-FY-.65,.24,M.beam);for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]])if((z<-5?dz:dx)||x<-14&&z>-5&&(dx>0||dz<0))B.box(x+dx*.32,WALLH-.38,z+dz*.32,dx?.1:.1,.78,.1,M.beam,{rz:-dx*.78,rx:dz*.78});solid(x-.25,x+.25,z-.25,z+.25,-1,WALLH)}
 B.box(-14.1,WALLH-.1,(z0+z1)/2,.22,.26,z1-z0,M.beam);B.box((x0+8.4)/2,WALLH-.1,-4.55,8.4-x0,.26,.22,M.beam)
 // sundurma korkuluğu: alçak ahşap, basamaklar ve havuz tarafı açık
 const rail=(ax,az,bx,bz)=>{const X=abs(bx-ax)>abs(bz-az),L=X?abs(bx-ax):abs(bz-az),cx=(ax+bx)/2,cz=(az+bz)/2;B.box(cx,FY+.82,cz,X?L:.09,.06,X?.09:L,M.beam);B.box(cx,FY+.14,cz,X?L:.06,.05,X?.06:L,M.beam);const n=Math.round(L/.14);for(let i=1;i<n;i++){const t=-L/2+i*L/n;B.box(cx+(X?t:0),FY+.48,cz+(X?0:t),.028,.66,.028,M.iron)}solid(cx-(X?L/2:.06),cx+(X?L/2:.06),cz-(X?.06:L/2),cz+(X?.06:L/2),-1,FY+.86)}
 rail(-13.85,-4.32,-8.85,-4.32);rail(-8.35,-4.32,-2.85,-4.32);rail(-2.35,-4.32,-.62,-4.32);rail(7.5,-4.32,7.75,-4.32);rail(-14.32,-19.0,-14.32,-15.25);rail(-14.32,-14.75,-14.32,-14.25);rail(-14.32,-10.35,-14.32,-4.8);rail(-14.32,-11.35,-14.32,-10.85)
 // ── havuz başı
 const P=POOL_L,pd=(a,b,c,d)=>B.box((a+b)/2,-.09,(c+d)/2,b-a,.2,d-c,M.marble,{s:2.4})
 pd(PLOT.x0,P.x0,PLOT.z0,-8.25);pd(P.x1,x0,PLOT.z0,-8.25);pd(P.x0,P.x1,PLOT.z0,P.z0);pd(P.x0,P.x1,P.z1,-8.25)
 {const L=P.x1-P.x0,D=P.z1-P.z0,cx=(P.x0+P.x1)/2,cz=(P.z0+P.z1)/2,dp=2.15;for(const z of [P.z0-.2,P.z1+.2])B.box(cx,.05,z,L+.8,.12,.4,M.cop,{b:.03});for(const x of [P.x0-.2,P.x1+.2])B.box(x,.05,cz,.4,.12,D,M.cop,{b:.03})
  for(const z of [P.z0-.05,P.z1+.05])B.box(cx,-dp/2,z,L,dp,.1,M.tileB);for(const x of [P.x0-.05,P.x1+.05])B.box(x,-dp/2,cz,.1,dp,D,M.tileB);B.box(cx,-2.02,cz,L,.1,D+.3,M.tileB,{rx:-atan2(.35,D)});for(let i=1;i<6;i++)B.box(P.x0+L*i/6,-1.96,cz,.05,.1,D*.94,M.black,{rx:-atan2(.35,D)})
  for(const dx of [-.28,.28]){B.tube([cx+dx,.75,P.z1+.22],[cx+dx,.75,P.z1-.08],.024,M.steel);B.tube([cx+dx,.75,P.z1+.22],[cx+dx,0,P.z1+.22],.024,M.steel);B.tube([cx+dx,.75,P.z1-.08],[cx+dx,-1.1,P.z1-.08],.024,M.steel)}for(let i=0;i<4;i++)B.box(cx,-.25-i*.28,P.z1-.1,.56,.03,.09,M.steel)
  for(const [x,z] of [[P.x0+.03,cz-2],[P.x0+.03,cz+2],[P.x1-.03,cz]])B.geo(new T.CylinderGeometry(.13,.13,.04,18),M.lamp,x,-.75,z,0,0,pi/2)
  // şezlonglar, şemsiye, duş
  for(const z of [-17,-14.6,-12.2]){const x=-16.6;B.box(x,.26,z,1.75,.07,.62,M.woodL);B.box(x+.62,.44,z,.72,.06,.6,M.woodL,{rz:.62});B.box(x-.1,.33,z,1.35,.08,.56,M.white,{b:.03});B.box(x+.66,.52,z,.7,.08,.54,M.white,{rz:.62});for(const dx of [-.7,.5])for(const dz of [-.24,.24])B.box(x+dx,.12,z+dz,.06,.24,.06,M.wood);solid(x-.85,x+.95,z-.3,z+.3,-1,.5);out.seats.push([x+.1,z,-pi/2,.42,'Şezlong'])}
  B.cyl(-16.6,1.25,-13.4,.025,.025,2.5,M.wood);const um=new T.ConeGeometry(1.5,.55,8,1,true);const umb=new T.MeshStandardMaterial({color:'#d9572b',roughness:.9,side:T.DoubleSide});B.geo(um,umb,-16.6,2.45,-13.4);solid(-16.65,-16.55,-13.45,-13.35)
  B.cyl(-26.2,1.1,-10,.03,.03,2.2,M.steel);B.box(-26.0,2.18,-10,.4,.03,.04,M.steel);B.cyl(-25.82,2.12,-10,.11,.11,.03,M.steel)
 }
 // cam çit (bel hizası)
 const fz=-8.25,fence=(a,b)=>{const n=Math.round((b-a)/1.5);for(let i=0;i<=n;i++){const x=a+(b-a)*i/n;B.box(x,.5,fz,.05,1.0,.05,M.steel)}const g=new T.PlaneGeometry(b-a-.06,.84);B.geo(g,M.rail,(a+b)/2,.5,fz);B.box((a+b)/2,.99,fz,b-a,.045,.07,M.steel,{b:.015});solid(a,b,fz-.06,fz+.06,-1,1.02,'cam')}
 fence(PLOT.x0+.2,-19.6);fence(-18.2,x0-.05)
 {const g=new T.Group(),b2=builder(g);b2.box(.7,.5,0,.05,1,.05,M.steel);b2.box(.02,.5,0,.05,1,.05,M.steel);b2.box(.7,.99,0,1.4,.045,.07,M.steel);b2.box(1.37,.5,0,.05,1,.05,M.steel);b2.geo(new T.PlaneGeometry(1.32,.84),M.rail,.7,.5,0);b2.flush({cast:false});g.position.set(-19.6,0,fz);root.add(g);const r=solid(-19.6,-18.2,fz-.05,fz+.05,-1,1.02,'kapi');out.doors.push({kind:'door',x:-18.9,z:fz,t:0,speed:2.2,near:p=>hypot(p.x+18.9,p.z-fz)<1.7,set(t){g.rotation.y=t*1.8;r[4]=t>.5?9:-1}})}
 // ── iç mekân
 const put=async(n,x,z,h,ry=0,{y=FY,r=null,tint=null}={})=>{const m=await loadModel(n);if(!m)return null;const o=fit(m.scene,h);o.position.set(x,y,z);o.rotation.y=ry;if(tint)o.traverse(q=>{if(q.isMesh)Array.isArray(tint)?q.material.color.setRGB(...tint):q.material.color.multiply(new T.Color(tint))});root.add(o);if(r)solid(x-r[0],x+r[0],z-r[1],z+r[1],-1,y+h);return o}
 const J=[]
 // mutfak: L tezgâh (sarı)
 {const cz=-19.34,cab=(a,b,y=FY)=>{B.box((a+b)/2,y+.44,cz,b-a,.78,.58,M.cabinet);const n=Math.round((b-a)/.6);for(let i=0;i<n;i++){const x=a+(i+.5)*(b-a)/n;B.box(x,y+.47,cz+.3,(b-a)/n-.03,.68,.025,M.cabinet);B.box(x,y+.74,cz+.33,.2,.018,.022,M.steel)}}
  cab(-2.4,.9);cab(1.6,8.2);B.box(2.9,FY+.05,cz,10.6,.1,.5,M.black);B.box(2.9,FY+.86,cz+.01,10.6,.05,.66,M.counter);solid(-2.4,8.28,-19.7,-19.02,-1,FY+.9)
  const rx=7.94;B.box(rx,FY+.44,-17.55,.58,.78,2.95,M.cabinet);for(let i=0;i<5;i++)B.box(rx-.3,FY+.47,-18.75+i*.59,.025,.68,.55,M.cabinet),B.box(rx-.33,FY+.74,-18.75+i*.59,.022,.018,.2,M.steel);B.box(rx,FY+.86,-17.55,.66,.05,3.05,M.counter);solid(7.6,8.28,-19.1,-16.02,-1,FY+.9)
  for(let i=0;i<9;i++){const x=-2.1+i*.6;if(x>1.0&&x<1.6)continue;B.box(x+(x>1?.3:0),FY+1.86,-19.5,.58,.74,.34,M.cabinet);B.box(x+(x>1?.3:0),FY+1.54,-19.32,.16,.02,.02,M.steel)}
  for(const y of [1.5,1.9]){B.box(6.3,FY+y,-19.52,3.2,.035,.28,M.woodL)}for(let i=0;i<14;i++)B.cyl(4.95+i*.21,FY+1.52+.09+(i%3)*.012,-19.5,.045,.045,.17+(i%3)*.03,[M.white,M.steel,MAT.rug,M.cabinet][i%4]);for(let i=0;i<10;i++)B.cyl(5+i*.28,FY+1.93+.05,-19.5,.07,.05,.1,i%2?M.white:M.stone)
  // evye, ocak, davlumbaz
  B.box(4.2,FY+.885,cz+.02,.78,.02,.46,M.steel);B.box(4.2,FY+.80,cz+.02,.7,.14,.38,M.black);B.tube([4.2,FY+.88,cz-.2],[4.2,FY+1.18,cz-.2],.014,M.steel);B.tube([4.2,FY+1.18,cz-.2],[4.2,FY+1.18,cz+.02],.012,M.steel);B.tube([4.2,FY+1.18,cz+.02],[4.2,FY+1.1,cz+.02],.012,M.steel)
  out.spots.sink={x:4.2,z:-18.55};out.spots.stove={x:1.25,z:-18.5};{const hd=new T.MeshStandardMaterial({color:'#b9bdbf',roughness:.55,metalness:.35,envMapIntensity:.6});B.box(1.25,FY+2.35,-19.5,.7,1.3,.4,hd);B.box(1.25,FY+1.72,-19.36,.8,.09,.66,hd)}
  J.push(put('Kitchen_Oven_Large',1.25,-19.36,.93,0,{r:null}),put('Kitchen_Fridge',-3.35,-19.3,1.95,0,{r:[.42,.42]}));out.spots.fridge={x:-3.35,z:-18.55}
  B.box(3.2,FY+.43,-16.9,2.6,.82,.86,M.woodL);B.box(3.2,FY+.87,-16.9,2.8,.06,1.05,M.counter);solid(1.8,4.6,-17.42,-16.38,-1,FY+.92);for(const x of [2.3,3.2,4.1]){B.cyl(x,WALLH-.55,-16.9,.008,.008,.9,M.black);B.geo(new T.CylinderGeometry(.05,.15,.2,20,1,true),M.cabinet,x,WALLH-1.05,-16.9);B.sph(x,WALLH-1.1,-16.9,.055,M.lamp)}
  for(let i=0;i<6;i++)B.sph(3.5+cos(i)*.1,FY+.95+(i>3?.07:0),-16.9+sin(i)*.1,.045,[MAT.rug,M.cabinet,M.woodL][i%3]);B.cyl(3.5,FY+.915,-16.9,.17,.2,.03,M.white)
  B.box(1.5,FY+.012,-13.6,4,.02,3.1,M.rug);B.box(1.5,FY+.014,-13.6,3.6,.022,2.7,new T.MeshStandardMaterial({color:'#caa877',roughness:1}))
  // yemek masası
  J.push(loadModel('DiningTable').then(m=>{if(!m)return;const o=fit(m.scene,.76);o.scale.multiply(new T.Vector3(1.75,1,1.45));o.position.set(1.5,FY,-13.6);root.add(o)}));solid(.35,2.65,-14.15,-13.05,-1,FY+.8)
  for(const [x,z,r] of [[.95,-14.55,0],[2.05,-14.55,0],[.95,-12.65,pi],[2.05,-12.65,pi],[-.1,-13.6,pi/2],[3.1,-13.6,-pi/2]]){J.push(put('DiningChair',x,z,.98,r,{r:[.24,.24]}));out.seats.push([x,z,r+pi,.5,'Sandalye'])}
  J.push(put('Vase',1.5,-13.6,.3,0,{y:FY+.77}));B.cyl(1.5,WALLH-.35,-13.6,.012,.012,.7,M.black);const sh=new T.CylinderGeometry(.12,.36,.26,28,1,true);B.geo(sh,MAT.rug,1.5,WALLH-.78,-13.6);B.sph(1.5,WALLH-.82,-13.6,.09,M.lamp);out.lamps.push({x:1.5,y:WALLH-1,z:-13.6,r:9,i:9})
  B.box(5.9,FY+1.45,-9.55,.9,1.2,.04,M.wood);J.push(put('PottedPlant',7.5,-10.2,1.5,1,{r:[.25,.25]}),put('PottedPlant',-3.2,-10.1,1.3,3,{r:[.22,.22]}))}
 // yatak odası (pembe)
 {J.push(loadModel('Bed').then(m=>{if(!m)return;const o=fit(m.scene,1.55);o.scale.multiply(new T.Vector3(1.22,.92,1.05));o.position.set(-7.4,FY,-14.72);root.add(o)}));solid(-8.35,-6.45,-15.95,-13.6,-1,FY+.6);out.beds.push({x:-7.4,z:-14.5,y:FY+.55,rot:0,box:[-8.4,-6.4,-16,-13.5]})
  for(const x of [-8.85,-5.95]){B.box(x,FY+.26,-15.7,.46,.5,.4,M.wood,{b:.02});B.box(x,FY+.3,-15.49,.36,.14,.02,M.woodL);B.cyl(x,FY+.62,-15.7,.05,.07,.2,M.steel);B.geo(new T.CylinderGeometry(.1,.15,.2,20,1,true),MAT.curtain,x,FY+.8,-15.7);B.sph(x,FY+.78,-15.7,.05,M.lamp);solid(x-.23,x+.23,-15.95,-15.45,-1,FY+.5)}
  B.box(-7.4,FY+.012,-12.9,3.2,.02,2.2,M.rug);B.box(-7.4,FY+.014,-12.9,2.9,.022,1.9,new T.MeshStandardMaterial({color:'#d9b98c',roughness:1}))
  B.box(-4.5,FY+1.1,-14.55,.55,2.2,2.3,M.woodL,{turn:true});for(let i=0;i<4;i++){B.box(-4.79,FY+1.1,-15.41+i*.573,.03,2.1,.55,M.wood);B.box(-4.82,FY+1.1,-15.41+i*.573+(i%2?-.2:.2),.02,.3,.02,M.steel)}solid(-4.8,-4.2,-15.7,-13.4,-1,FY+2.2);out.spots.wardrobe={x:-5.3,z:-14.5}
  out.lamps.push({x:-7,y:WALLH-.6,z:-12.8,r:7,i:6});J.push(put('CeilLamp',-7,-12.8,.7,0,{y:WALLH-.72}))}
 // banyo 1 (gri) · banyo 2 (gri)
 const bath=(cx,z,mir,sx,shx)=>{J.push(put('Bathroom_Toilet',cx,-19.1,.82,0,{r:[.26,.42]}));out.toilets.push({x:cx,z:-18.75,yaw:0});J.push(put('Bathroom_Sink',sx,-19.42,.86,0,{r:[.36,.24]}));B.box(sx,FY+1.55,-19.6,.7,.9,.03,M.steel,{b:.01});B.box(sx,FY+2.08,-19.55,.6,.05,.08,M.lamp);out.vanities.push({x:sx,z:-18.85})
  if(shx!=null){const [x,zz]=shx;B.box(x,FY+.03,zz,1.1,.06,1.1,M.white,{b:.02});B.geo(new T.PlaneGeometry(1.1,2),M.glass,x,FY+1.05,zz+.55);B.geo(new T.PlaneGeometry(1.1,2),M.glass,x+.55*mir,FY+1.05,zz,0,pi/2);B.tube([x-.5*mir,FY+1,zz-.35],[x-.5*mir,FY+2.15,zz-.35],.014,M.steel);B.tube([x-.5*mir,FY+2.15,zz-.35],[x-.1*mir,FY+2.15,zz-.35],.014,M.steel);B.cyl(x-.1*mir,FY+2.12,zz-.35,.12,.12,.025,M.steel);solid(x+.55*mir-.03,x+.55*mir+.03,zz-.55,zz+.1,-1,FY+2);out.showers.push({x,z:zz,from:{x:x+1.05*mir,z:zz+.45}})}
  out.lamps.push(null)}
 bath(-7.4,0,1,-6,[-9.2,-18.95]);bath(10.5,0,-1,12.2,[15.75,-18.95]);J.push(put('Bathroom_Bathtub',9.2,-17.3,.62,0,{r:[.4,.95]}))
 // kiler
 for(const y of [.4,.9,1.4,1.9]){B.box(18.9,FY+y,-19.45,4.2,.04,.42,M.woodL);for(let i=0;i<12;i++)if(rnd()<.8){const k=floor(rnd()*4);k<2?B.cyl(17.05+i*.34,FY+y+.12,-19.45,.07,.07,.2,[M.rug,M.cabinet,M.steel,M.white][floor(rnd()*4)]):B.box(17.05+i*.34,FY+y+.13,-19.45,.22,.22,.24,[M.beam,M.white,M.woodL][floor(rnd()*3)])}}solid(16.7,21,-19.7,-19.2,-1,FY+2);J.push(put('Bathroom_WashingMachine',20.6,-17,.88,-pi/2,{r:[.34,.36]}))
 // salon
 {const tv=[14.9,-4.55];B.box(12.0,FY+.012,-10.4,4.6,.02,3.4,M.rug);B.box(12.0,FY+.015,-10.4,4.2,.022,3.0,new T.MeshStandardMaterial({color:'#c9a26a',roughness:1}));B.box(12.0,FY+.018,-10.4,3.5,.022,2.3,M.rug)
  J.push(put('Sofa',12,-8.0,.98,pi,{r:[1.25,.5],tint:[5.2,3.1,1.9]}),put('Sofa',15.6,-10.4,.98,-pi/2,{r:[.5,1.25],tint:[5.2,3.1,1.9]}),put('CoffeeTable',12,-10.4,.44,pi/2,{r:[.68,.36]}),put('Cabinet',12,-15.9,.72,0,{r:[1.3,.3]}),put('Shelf',9.0,-15.0,2.1,pi/2,{r:[.3,.7]}),put('PottedPlant',9.1,-4.9,1.5,2,{r:[.25,.25]}),put('PottedPlant',20.6,-15.6,1.6,.4,{r:[.25,.25]}))
  for(const x of [11.4,12.6])out.seats.push([x,-8.05,0,.47,'Kanepe']);for(const z of [-11,-9.8])out.seats.push([15.55,z,pi/2,.47,'Kanepe'])
  B.box(12,FY+1.62,-16.16,2.3,1.3,.06,M.black,{b:.02});const scr=new T.Mesh(new T.PlaneGeometry(2.2,1.2),new T.MeshBasicMaterial({color:'#0b1420',toneMapped:false}));scr.position.set(12,FY+1.62,-16.12);root.add(scr);out.tvScreen=scr
  // şömine
  B.box(20.95,FY+.6,-12.2,.6,1.2,2.2,M.stone);B.box(20.9,FY+1.24,-12.2,.8,.1,2.5,M.beam);B.box(21,(FY+1.3+WALLH)/2,-12.2,.5,WALLH-FY-1.3,1.5,M.stone);B.box(20.62,FY+.42,-12.2,.12,.66,1.1,M.black);solid(20.55,21.3,-13.4,-11,-1,3.4);out.fire={x:20.6,y:FY+.2,z:-12.2};for(const [a,r] of [[-.2,.3],[.15,-.4],[0,1.2]])B.geo(new T.CylinderGeometry(.06,.06,.7,8),M.beam,20.55,FY+.16+abs(a)*.3,-12.2+a,pi/2,r,0)
  out.lamps.push({x:13.2,y:WALLH-.8,z:-10,r:11,i:10});for(const [x,z] of [[13.2,-10],[18,-8.5]])J.push(put('CeilLamp',x,z,.8,0,{y:WALLH-.82}))
  // perdeler
  for(const [a,b] of [[9.4,9.9],[13.3,13.8],[15.6,16.1],[19.5,20]])for(let i=0;i<5;i++)B.box(a+(b-a)*(i+.5)/5,FY+1.35,z1-.24+(i%2)*.05,.09,2.5,.05,M.curtain)}
 // sundurma: oturma, saksılar, fenerler, mangal
 J.push(put('GardenSet',-6,-6.6,.86,.4,{r:[.75,.75]}),put('Picnic',-12,-7,.76,0,{r:[1.1,1.2]}));for(const [x,z,s] of [[-9.3,-8.8,1.4],[-3.2,-8.8,1.2],[1.2,-8.8,1.3],[7.7,-8.8,1.5],[-13.6,-18.8,1.3]])J.push(put('PottedPlant',x,z,s,x,{r:[.22,.22]}))
 for(const [x,z] of [[-14.1,-15],[-14.1,-10.6],[-8.6,-4.55],[-2.6,-4.55],[8,-4.55]])J.push(put('Lantern',x+(x<-14?.35:0),z-(x<-14?0:.35),.42,1,{y:WALLH-.75}))
 for(const [x,z] of [[-12.2,-13],[-12.2,-17],[-11,-6.8],[-5.5,-6.8],[0,-6.8],[4.6,-6.8]]){B.cyl(x,WALLH-.02,z,.09,.09,.05,M.lamp)}out.lamps.push({x:-2,y:WALLH-.5,z:-6.6,r:13,i:9})
 {const x=-10.6,z=-1.6;B.cyl(x,.62,z,.32,.24,.22,M.black);B.geo(new T.TorusGeometry(.32,.015,6,24),M.steel,x,.73,z,pi/2);for(let i=0;i<3;i++){const a=i*2.1;B.tube([x+cos(a)*.2,.54,z+sin(a)*.2],[x+cos(a)*.32,0,z+sin(a)*.32],.014,M.iron)}for(let i=-3;i<4;i++)B.box(x+i*.08,.745,z,.008,.008,.55,M.steel);solid(x-.32,x+.32,z-.32,z+.32,-1,.8);out.spots.bbq={x,z,y:.75}}
 // ── bitki şeritleri (yeşil)
 const beds_=[[-26.7,-25.2,1.6,18.0],[-25.2,25.6,17.9,19.35],[25.6,27.2,1.8,19.35],[25.4,27.2,-19.6,-4.6],[-26.7,-15.2,-8.0,-6.6]]
 for(const [a,b,c,d] of beds_){B.box((a+b)/2,.03,(c+d)/2,b-a,.12,d-c,M.soil);const X=b-a>d-c,L=X?b-a:d-c,n=Math.round(L/.42);for(let i=0;i<n;i++){const t=(i+.5)*L/n,s=.12+rnd()*.07,x=X?a+t:(a<0?b:a),z=X?(c<0?d:c):c+t;B.sph(x+(rnd()-.5)*.05,.06,z+(rnd()-.5)*.05,s,rnd()<.5?M.stone:M.cop,1.25,.8,1,7)}}
 const cm={skin:new T.MeshStandardMaterial({color:'#4f7d45',roughness:.75}),skin2:new T.MeshStandardMaterial({color:'#6d9350',roughness:.8}),spine:new T.MeshStandardMaterial({color:'#f1e6c4',roughness:.6}),flower:new T.MeshStandardMaterial({color:'#ff4f86',roughness:.6,emissive:'#5a0a24'})};cm.spine.userData.nocast=true
 for(const [ax,bx,cz,dz,n] of [[-26.4,-25.5,3.0,6.6,7],[-10,-3,18.2,19,9],[14,20,18.2,19,8],[26,26.9,-9.6,-5.4,8],[26,26.9,6,10,7]])for(let i=0;i<n;i++)cactusSet(B,cm,ax+rnd()*(bx-ax),cz+(i+.5)/n*(dz-cz)*(dz-cz>bx-ax?1:rnd())+(dz-cz>bx-ax?0:0),i%3===0?0:i%3===1?1:2,.75+rnd()*.55)
 // ── otopark
 for(const [a,b,c,d] of [[PARK.x0,PARK.x1,PARK.z0,PARK.z0],[PARK.x0,PARK.x1,PARK.z1,PARK.z1],[PARK.x1,PARK.x1,PARK.z0,-6],[PARK.x1,PARK.x1,6,PARK.z1]]){const X=b>a,L=X?b-a:d-c,n=Math.ceil(L/3);for(let i=0;i<n;i++){const t=(i+.5)*L/n,x=X?a+t:a,z=X?c:c+t;B.geo(new T.CylinderGeometry(.14,.15,L/n-.12,9),M.beam,x,.12,z,X?0:pi/2,0,X?pi/2:0)}}
 J.push(put('CoveredCar',46.5,9.4,1.5,-pi/2,{y:0,r:[2.25,.95]}));for(const [x,z] of [[29.4,-5.4],[29.4,2.4],[50.8,-7.6],[50.8,7.6]])J.push(put('StreetLamp',x,z,4,0,{y:0,r:[.14,.14]})),B.sph(x,3.52,z,.12,M.lamp,1,1.3,1,10)
 out.lamps.push({x:33,y:3.4,z:-1.4,r:16,i:12})
 // tabela: çiftlik adı
 {const t=canvasTex(1024,256,(g,w,h)=>{g.fillStyle='#4b2e1b';g.fillRect(0,0,w,h);for(let i=0;i<60;i++){g.strokeStyle=`rgba(0,0,0,${rnd()*.25})`;g.beginPath();const y=rnd()*h;g.moveTo(0,y);g.bezierCurveTo(w*.3,y+rnd()*20-10,w*.6,y+rnd()*20-10,w,y);g.stroke()}g.fillStyle='#f6e3bd';g.font='900 130px "Permanent Marker", Outfit, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText('GÖNEN',w/2,h*.4);g.font='700 44px Outfit, sans-serif';g.fillText('Bizim çiftlik · 1934',w/2,h*.8)});const m=new T.MeshStandardMaterial({map:t,roughness:.8});for(const z of [2.2,5.6])B.box(29,1.25,z+.6,.14,2.5,.14,M.beam);const s=new T.Mesh(new T.BoxGeometry(.09,.95,3.7),[m,m,M.beam,M.beam,M.beam,M.beam]);s.position.set(29,1.95,4.5);s.castShadow=true;root.add(s);solid(28.85,29.15,2.7,6.3,-1,2.6)}
 // Kartal'a dönüş kapısı
 {const x=44,z=-11.2;for(const s of [-1,1])B.box(x+s*1.1,1.5,z,.2,3,.26,M.beam);B.box(x,3.02,z,2.7,.22,.34,M.beam);const t=canvasTex(768,160,(g,w,h)=>{g.clearRect(0,0,w,h);g.font='900 96px Outfit, sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';for(const [b,l,c] of [[34,10,'#ff7a1a'],[12,8,'#ff7a1a'],[0,4,'#fff3df']]){g.shadowColor='#ff7a1a';g.shadowBlur=b;g.strokeStyle=c;g.lineWidth=l;g.strokeText('KARTAL',w/2,h/2)}});const s=new T.Mesh(new T.PlaneGeometry(2.1,.44),new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,depthWrite:false}));s.position.set(x,3.45,z+.05);root.add(s);out.portal={x,z,w:2,h:2.8};solid(x-1.25,x-.95,z-.2,z+.2);solid(x+.95,x+1.25,z-.2,z+.2)}
 B.flush();
 await Promise.all(J)
 return out
}
// ── bahçe ağaçları: kısa, çeşitli
export const gardenTrees=[]
export async function plantGarden(root){
 const m=await loadModel('Trees');if(!m)return
 const L=[];const add=(k,x,z,s)=>L.push({k,x,z,s,r:rnd()*6.28})
 for(let i=0;i<7;i++)add(['O','A','P','B'][i%4],-26+rnd()*.6,8+i*1.6,i%4===2?3.4:i%4===3?1.5:3.0+rnd()*.7)
 for(let i=0;i<17;i++){const x=-23+i*2.9;if(x>-10.6&&x<-2.4||x>13.4&&x<20.6)continue;add(['A','O','B','S','P'][i%5],x,18.6,[3.2,3.4,1.7,4.2,3.6][i%5]*(.85+rnd()*.3))}
 for(let i=0;i<5;i++)add(['O','B','A'][i%3],26.4,11+i*1.7,[3.1,1.6,3][i%3]);for(let i=0;i<6;i++)add(['P','B','O','S'][i%4],26.3,-18.6+i*1.6,[3.8,1.7,3.2,4][i%4]);for(let i=0;i<7;i++)add(['B','O','A'][i%3],-25.8+i*1.65,-7.3,[1.5,2.7,2.6][i%3])
 const mats=new Map(),mat=(q,k)=>{if(!mats.has(q.uuid))mats.set(q.uuid,leafy(q,/leaf/.test(q.name)?{tint:k==='S'?'#e9cf8a':k==='P'?'#93ab8c':'#d5e2bd',sway:2.2}:{leaf:false,sway:2.2}));return mats.get(q.uuid)}
 for(const k of ['O','A','P','B','S']){const T1=L.filter(t=>t.k===k);if(!T1.length)continue;m.scene.getObjectByName(k+(k==='P'?'1':'0')).traverse(q=>{if(!q.isMesh)return;const o=new T.InstancedMesh(q.geometry,mat(q.material,k),T1.length);o.castShadow=o.receiveShadow=true;const M4=new T.Matrix4(),e=new T.Euler(),qt=new T.Quaternion();T1.forEach((t,i)=>o.setMatrixAt(i,M4.compose(new T.Vector3(t.x,.02,t.z),qt.setFromEuler(e.set(0,t.r,0)),new T.Vector3(t.s,t.s,t.s))));o.computeBoundingSphere();root.add(o)})}
 for(const t of L){gardenTrees.push(t);if(t.k!=='B')addSolid(t.x,t.z,.1+t.s*.015,3)}
}
// yürünebilirlik (yerel). py: ayak yüksekliği; atlayarak alçak engel aşılır
export function walkable(x,z,py=0,pad=.33){
 for(const r of rects)if(x>r[0]-pad&&x<r[1]+pad&&z>r[2]-pad&&z<r[3]+pad&&py<r[5]-.02&&py+1.6>r[4])return false
 const s=nearSolid(x,z,pad*.8);if(s&&py<s.y+s.h)return false
 return true
}

