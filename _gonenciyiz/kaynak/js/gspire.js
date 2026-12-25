
import * as T from './three.js'
import {tex} from './forest.js'
// ═══════════════ v17 taş sütunlar: altıgen bazalt kümesi. Tam harita en tepede, yol çift zıplama ister ═══════════════
const {sin,cos,abs,min,max,hypot,PI:pi,round,sqrt}=Math
export const TOPH=15.2
export function spire(ctx,{F,H,B,O},b,spots){
 const {store,bank,notify,chaos}=ctx,S=F.SPIRE,A=.88,sq=sqrt(3),y0=F.ground(S.x,S.z),TOP=y0+TOPH,cells=new Map(),key=(q,r)=>q+','+r
 // halka hücreleri (eksenel koordinat)
 const DIR=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]],ring=n=>{const L=[];let q=n*DIR[4][0],r=n*DIR[4][1];for(let i=0;i<6;i++)for(let j=0;j<n;j++){L.push([q,r]);q+=DIR[i][0];r+=DIR[i][1]}return L}
 const set=(q,r,y,s=1,path=0)=>cells.set(key(q,r),{q,r,y,s,path,x:S.x+A*1.5*q,z:S.z+A*sq*(r+q/2)}),rn=(a,c)=>{const v=sin(a*127.1+c*311.7)*43758.5;return v-Math.floor(v)}
 set(0,0,TOP);ring(1).forEach(([q,r])=>set(q,r,TOP-.03*rn(q,r)))
 // yol: üçüncü halkada iki hücrede bir basamak; bazısı dar, biri uzak
 const R3=ring(3),step=[[0,1.25],[2,2.95],[4,4.65],[6,6.35,.56],[8,8.0],[11,8.9],[13,10.6,.56],[15,12.3],[17,13.9]],at=i=>{let p=step[0];for(const s of step)if(s[0]<=i)p=s;return p}
 R3.forEach(([q,r],i)=>{const s=step.find(s=>s[0]===i);if(s)set(q,r,y0+s[1],s[2]||1,1);else set(q,r,y0+max(.25,at(i)[1]-4.2-1.6*rn(q,r)),.97)})
 ring(2).forEach(([q,r],i)=>set(q,r,y0+max(.4,at(i*1.5)[1]-4.6-1.8*rn(r,q)),.99))
 for(const n of [4,5])ring(n).forEach(([q,r])=>{if(rn(q+n,r)<(n===4?.62:.3))set(q,r,F.ground(S.x+A*1.5*q,S.z+A*sq*(r+q/2))+.15+rn(r,q+n)*.55,.96)})
 const list=[...cells.values()]
 // zemin: bulunduğu altıgenin tepesi
 const cell=(x,z)=>{const q=(x-S.x)/(A*1.5),r=(z-S.z)/(A*sq)-q/2,c=-q-r;let a=round(q),d=round(r),e=round(c);const u=abs(a-q),v=abs(d-r),w=abs(e-c);if(u>v&&u>w)a=-d-e;else if(v>w)d=-a-e;return cells.get(key(a,d))}
 const inside=(c,x,z)=>{if(c.s>.9)return true;const dx=abs(x-c.x),dz=abs(z-c.z),h=A*c.s*sq/2;return dz<h&&dx*.866+dz*.5<h}
 const M=A*1.5*5+2;H.platforms.push({x0:S.x-M,x1:S.x+M,z0:S.z-M-1.5,z1:S.z+M+1.5,y:(x,z)=>{const g=F.ground(x,z),c=cell(x,z);return c&&inside(c,x,z)?max(g,c.y):g}})
 // görünüm: tek ağ, sütun başına kırık taş tonu ve eğik tepe kenarı
 const m=new T.MeshStandardMaterial({map:tex('gravel_d'),color:'#c3c4c8',roughness:.96,vertexColors:true}),P=[],N=[],U=[],C=[]
 const tri=(p,q,r,uv,col)=>{const ax=q[0]-p[0],ay=q[1]-p[1],az=q[2]-p[2],bx=r[0]-p[0],by=r[1]-p[1],bz=r[2]-p[2];let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;const l=hypot(nx,ny,nz)||1;[p,q,r].forEach((v,i)=>{P.push(v[0]-S.x,v[1]-y0,v[2]-S.z);N.push(nx/l,ny/l,nz/l);U.push(...uv[i]);C.push(...col[i])})}
 for(const c of list){const g=min(F.ground(c.x,c.z),y0)-1.6,R=A*c.s*.985,bev=.07,t=.72+.34*rn(c.q*3,c.r*5),mo=[t*.78,t*.92,t*.62],hi=c.path?[t*1.12,t*1.1,t*1.02]:[t*.9,t*1.02,t*.74],lo=[t*.5,t*.52,t*.5],V=i=>[c.x+cos(i*pi/3)*R,c.z+sin(i*pi/3)*R]
  for(let i=0;i<6;i++){const [ax,az]=V(i),[cx,cz]=V(i+1),k=1-bev/R,ix=c.x+(ax-c.x)*k,iz=c.z+(az-c.z)*k,jx=c.x+(cx-c.x)*k,jz=c.z+(cz-c.z)*k,y=c.y,ym=y-bev,u0=i*.42+rn(c.q,c.r),u1=u0+.42,s=.16
   let yb=ym;while(yb>g){const yn=max(g,yb-(1.1+rn(i+c.q,yb)*.9)),f=min(1,(yb-g)/6),K=[t*(.72+.28*f),t*(.73+.27*f),t*(.72+.26*f)],k2=lo.map((v,j)=>max(v,K[j]*.86));tri([ax,yb,az],[cx,yb,cz],[ax,yn,az],[[u0,yb*s],[u1,yb*s],[u0,yn*s]],[K,K,k2]);tri([cx,yb,cz],[cx,yn,cz],[ax,yn,az],[[u1,yb*s],[u1,yn*s],[u0,yn*s]],[K,k2,k2]);yb=yn}
   tri([ax,ym,az],[ix,y,iz],[cx,ym,cz],[[u0,0],[u0,.05],[u1,0]],[hi,hi,hi]);tri([ix,y,iz],[jx,y,jz],[cx,ym,cz],[[u0,.05],[u1,.05],[u1,0]],[hi,hi,hi]);tri([c.x,y,c.z],[jx,y,jz],[ix,y,iz],[[c.x*.4,c.z*.4],[jx*.4,jz*.4],[ix*.4,iz*.4]],[mo,mo,mo])}}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setAttribute('normal',new T.Float32BufferAttribute(N,3));geo.setAttribute('uv',new T.Float32BufferAttribute(U,2));geo.setAttribute('color',new T.Float32BufferAttribute(C,3));const mesh=new T.Mesh(geo,m);mesh.position.set(S.x,y0,S.z);mesh.castShadow=mesh.receiveShadow=true;B.add(mesh)
 // tepe: bayrak direği, taş kaide, rulo harita
 const E=H.MAT,cloth=new T.MeshStandardMaterial({color:'#c8281e',roughness:.9,side:T.DoubleSide}),fx=S.x-.95,fz=S.z-.55;b.tube([fx,TOP,fz],[fx,TOP+3.1,fz],.028,E.steel);b.box(S.x,TOP+.2,S.z,.62,.4,.46,E.stone,{b:.03})
 const fl=new T.PlaneGeometry(1.05,.56,14,4);{const p=fl.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)+.525);fl.userData.x=p.array.slice()}const flag=new T.Mesh(fl,cloth);flag.position.set(fx,TOP+2.78,fz);flag.castShadow=true;B.add(flag)
 const roll=new T.Group(),pap=new T.MeshStandardMaterial({color:'#ecdcb4',roughness:.95}),rib=new T.MeshStandardMaterial({color:'#b3261c',roughness:.6});for(const [r,l,k,mt] of [[.055,.62,0,pap],[.06,.05,0,rib],[.066,.02,.29,pap],[.066,.02,-.29,pap]]){const q=new T.Mesh(new T.CylinderGeometry(r,r,l,20),mt);q.rotation.z=pi/2;q.position.x=k;q.castShadow=true;roll.add(q)}
 const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,226,140,.8)');gr.addColorStop(.35,'rgba(255,200,80,.22)');gr.addColorStop(1,'rgba(255,180,40,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);const glow=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));glow.scale.setScalar(1.5);roll.add(glow);roll.position.set(S.x,TOP+.62,S.z);roll.visible=!store.d.tam;B.add(roll)
 spots.push({key:'tamharita',label:()=>'Haritayı aç',x:S.x,z:S.z,r:1.6,y:TOP,ic:'map',at:[S.x,TOP+.6,S.z],when:()=>!store.d.tam,act:()=>{store.d.tam=1;store.save();roll.visible=false;bank.play('paper1',{vol:.6});bank.play('jingles_PIZZA03',{vol:.4,delay:.25});chaos.burst(S.x+O.x,TOP+.7,S.z+O.z,60,{color:'#ffd24a',s:.05,life:1.4,g:4,d:1.2},3,3);try{ctx.account().coins(150)?.catch?.(()=>{})}catch{}notify('Gönen’in tam haritası. 150 jeton.',2600);setTimeout(()=>ctx.bigMap?.(true),900)}})
 return {S,TOP,y0,path:R3.map(([q,r])=>cells.get(key(q,r))).filter(c=>c.path),update(t,x,z){const near=hypot(S.x-x,S.z-z)<150;flag.visible=near;if(!near)return;if(roll.visible){roll.rotation.y=t*.7;roll.position.y=TOP+.62+sin(t*1.8)*.05;glow.material.opacity=.7+.3*sin(t*2.6)}const p=fl.attributes.position,o=fl.userData.x;for(let i=0;i<p.count;i++){const u=o[i*3]/1.05;p.setZ(i,sin(t*6-u*7)*.13*u);p.setY(i,o[i*3+1]-.1*u*u)}p.needsUpdate=true;flag.rotation.y=.5+.12*sin(t*.6)}}
}

