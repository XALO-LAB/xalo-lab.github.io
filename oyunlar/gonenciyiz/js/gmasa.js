
import * as T from './three.js'
import {mergeGeometries} from './BufferGeometryUtils.js'
// ═══════════════ v22 kameriye ve oyun masası (model) ═══════════════
// Evin doğusundaki çimde sekizgen ahşap kameriye; ortada çuha kaplı, deri kenarlı altı kişilik masa.
const {sin,cos,PI:pi}=Math,DY=.14
export const MASA={x:13.2,z:-9.5,y:DY+.772,r:2.95,deck:DY}
// çuhadaki yazı ayrı katman: tahta oyunlarında sönükleşir
export const keceYazi=new T.MeshStandardMaterial({transparent:true,roughness:.97,envMapIntensity:.15,depthWrite:false})
export function kameriye({B,M,J,put,out,platforms,solid,canvasTex,root}){
 const {x:cx,z:cz,r:R}=MASA,A=i=>(i+.5)*pi/4,V=(i,r)=>[cx+sin(A(i))*r,cz+cos(A(i))*r]
 // döşeme: sekizgen, çevresinde kalın pervaz
 {const g=new T.CylinderGeometry(R+.25,R+.25,DY,8,1),u=g.attributes.uv,p=g.attributes.position,n=g.attributes.normal;g.rotateY(pi/8);for(let i=0;i<p.count;i++)if(Math.abs(n.getY(i))>.9)u.setXY(i,p.getX(i)/2.2,p.getZ(i)/2.2);B.geo(g,M.deck,cx,DY/2,cz)}
 for(let i=0;i<8;i++){const [ax,az]=V(i,R+.27),[bx,bz]=V(i+1,R+.27),L=Math.hypot(bx-ax,bz-az);B.box((ax+bx)/2,DY/2,(az+bz)/2,L+.06,DY+.03,.06,M.beam,{ry:Math.atan2(-(bz-az),bx-ax)})}
 platforms.push({x0:cx-R-.3,x1:cx+R+.3,z0:cz-R-.3,z1:cz+R+.3,y:(x,z)=>{const a=Math.atan2(x-cx,z-cz),d=Math.hypot(x-cx,z-cz),k=((a%(pi/4))+pi/4)%(pi/4)-pi/8;return d*cos(k)<(R+.25)*cos(pi/8)+.02?DY:0}})
 // direkler, kuşak, payandalar
 const H=2.62,open=i=>i===7||i===3?false:i===0||i===6||i===5 // giriş: güney ve batı yanları
 for(let i=0;i<8;i++){const [x,z]=V(i,R);B.box(x,DY+H/2,z,.13,H,.13,M.beam,{ry:A(i)});B.box(x,DY+.06,z,.19,.12,.19,M.beam,{ry:A(i)});B.box(x,DY+H-.02,z,.2,.06,.2,M.beam,{ry:A(i)});solid(x-.09,x+.09,z-.09,z+.09,-1,2.9)
  const [bx,bz]=V(i+1,R),mx=(x+bx)/2,mz=(z+bz)/2,L=Math.hypot(bx-x,bz-z),ry=Math.atan2(-(bz-z),bx-x),dx=(bx-x)/L,dz=(bz-z)/L;B.box(mx,DY+H+.07,mz,L+.14,.16,.12,M.beam,{ry})
  for(const s of [-1,1]){const px=s<0?x:bx,pz=s<0?z:bz;B.tube([px-s*dx*.02,DY+H-.46,pz-s*dz*.02],[px-s*dx*.44,DY+H-.02,pz-s*dz*.44],.032,M.beam)}
  if(!open(i)){B.box(mx,DY+.92,mz,L-.1,.055,.09,M.beam,{ry});B.box(mx,DY+.16,mz,L-.1,.05,.06,M.beam,{ry});const n=Math.round(L/.14);for(let k=1;k<n;k++){const u=k/n;B.box(x+(bx-x)*u,DY+.54,z+(bz-z)*u,.03,.72,.03,M.white,{ry})}for(let k=0;k<6;k++){const u=(k+.5)/6,qx=x+(bx-x)*u,qz=z+(bz-z)*u;solid(qx-.22,qx+.22,qz-.22,qz+.22,-1,DY+.95)}}
  // ip ışıklar: iki direk arasında sarkar
  for(let k=1;k<7;k++){const u=k/7,sag=.16*(1-(2*u-1)**2);B.sph(x+(bx-x)*u,DY+H-.09-sag,z+(bz-z)*u,.022,M.lamp,1,1.25,1,8)}let pr=null;for(let k=0;k<=7;k++){const u=k/7,q=[x+(bx-x)*u,DY+H-.05-.16*(1-(2*u-1)**2),z+(bz-z)*u];if(pr)B.tube(pr,q,.0045,M.black,5);pr=q}}
 // çatı: dışı kiremit, içi ahşap, tepede fener
 const cone=(r,h,y,mat,inv)=>{const g=new T.ConeGeometry(r,h,8,1,true);g.rotateY(pi/8);if(inv){const ix=g.index.array;for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}g.computeVertexNormals()}const f=g.toNonIndexed();f.computeVertexNormals();const p=f.attributes.position,u=f.attributes.uv,n=f.attributes.normal;for(let i=0;i<p.count;i++){const a=Math.round(Math.atan2(n.getX(i),n.getZ(i))/(pi/4))*(pi/4);u.setXY(i,(p.getX(i)*cos(a)-p.getZ(i)*sin(a))/2.4,(p.getY(i)*1.6)/2.4)}B.geo(f,mat,cx,y,cz)}
 cone(R+.62,1.35,DY+H+.80,M.roof);cone(R+.56,1.30,DY+H+.755,M.woodL,true);for(let i=0;i<8;i++){const [x,z]=V(i,R+.5);B.tube([x,DY+H+.13,z],[cx,DY+H+1.36,cz],.036,M.beam)}
 for(let i=0;i<8;i++){const [ax,az]=V(i,R+.60),[bx,bz]=V(i+1,R+.60),L=Math.hypot(bx-ax,bz-az);B.box((ax+bx)/2,DY+H+.10,(az+bz)/2,L+.04,.13,.05,M.white,{ry:Math.atan2(-(bz-az),bx-ax)})}
 B.cyl(cx,DY+H+1.50,cz,.16,.12,.14,M.beam,{n:8});B.sph(cx,DY+H+1.64,cz,.07,M.steel);B.cyl(cx,DY+H+1.78,cz,.012,.004,.22,M.steel)
 // masanın üstündeki lamba
 B.cyl(cx,DY+2.62,cz,.008,.008,1.5,M.black);B.geo(new T.CylinderGeometry(.07,.30,.20,32,1,true),M.rug,cx,DY+1.93,cz);B.geo(new T.TorusGeometry(.30,.008,8,40),M.steel,cx,DY+1.83,cz,pi/2);B.sph(cx,DY+1.90,cz,.055,M.lamp);out.lamps.push({x:cx,y:DY+1.78,z:cz,r:7,i:7.5,ab:1})
 // ── masa
 const std=o=>new T.MeshStandardMaterial(o),felt=std({roughness:.97,envMapIntensity:.15,map:canvasTex(1024,1024,(g,w)=>{const q=g.createRadialGradient(w/2,w/2,w*.05,w/2,w/2,w*.52);q.addColorStop(0,'#1d6b4c');q.addColorStop(.7,'#165a40');q.addColorStop(1,'#0f4532');g.fillStyle=q;g.fillRect(0,0,w,w);for(let i=0;i<52000;i++){g.fillStyle=Math.random()<.5?'rgba(255,255,255,.030)':'rgba(0,0,0,.055)';g.fillRect(Math.random()*w,Math.random()*w,1+Math.random()*2,1)}
   g.strokeStyle='rgba(232,195,90,.75)';g.lineWidth=5;g.beginPath();g.arc(w/2,w/2,w*.305,0,7);g.stroke();g.lineWidth=2;g.beginPath();g.arc(w/2,w/2,w*.317,0,7);g.stroke();g.strokeStyle='rgba(232,195,90,.35)';g.lineWidth=3;for(let i=0;i<6;i++){const a=i*pi/3;g.save();g.translate(w/2,w/2);g.rotate(a);g.beginPath();g.roundRect(-92,w*.355,184,104,18);g.stroke();g.restore()}
   })}),yaziT=canvasTex(1024,1024,(g,w)=>{g.clearRect(0,0,w,w);g.fillStyle='rgba(232,195,90,.42)';g.font='900 46px Outfit, Arial';g.textAlign='center';g.textBaseline='middle';const s='GÖNENCİYİZ · KARTAL · ';for(let k=0;k<2;k++)for(let i=0;i<s.length;i++){const a=(i+k*s.length)/(2*s.length)*2*pi;g.save();g.translate(w/2+Math.sin(a)*w*.272,w/2-Math.cos(a)*w*.272);g.rotate(a);g.fillText(s[i],0,0);g.restore()}}),leather=std({color:'#3a1d14',roughness:.48,envMapIntensity:.6}),walnut=std({map:M.woodL.map,color:'#7b4a2c',roughness:.38,envMapIntensity:.8}),brass=std({color:'#c9a24a',metalness:.95,roughness:.26})
 const ty=MASA.y-DY,add=(g,m,y=0)=>{const o=new T.Mesh(g,m);o.position.set(cx,DY+y,cz);o.castShadow=o.receiveShadow=true;root.add(o);return o},lathe=(P,n=96)=>new T.LatheGeometry(P.map(([a,b])=>new T.Vector2(a,b)),n)
 add(new T.CircleGeometry(.93,96).rotateX(-pi/2),felt,ty);keceYazi.map=yaziT;{const o=add(new T.CircleGeometry(.93,96).rotateX(-pi/2),keceYazi,ty+.0004);o.castShadow=false}
 {const P=[];for(let i=0;i<=18;i++){const a=-pi*.62+i/18*pi*1.5;P.push([1.0+Math.cos(pi-a)*-.078,ty+.004+Math.sin(a)*.042])}P.unshift([.925,ty-.01]);add(lathe([[.922,ty-.012],[.928,ty+.018],[.945,ty+.036],[.975,ty+.047],[1.01,ty+.048],[1.045,ty+.036],[1.064,ty+.012],[1.066,ty-.016],[1.05,ty-.036]]),leather)}
 add(lathe([[1.05,ty-.030],[1.058,ty-.045],[1.045,ty-.10],[1.02,ty-.125],[.96,ty-.135],[.5,ty-.14],[.24,ty-.17],[.16,ty-.24],[.115,ty-.34],[.12,ty-.44],[.17,ty-.52],[.22,ty-.58],[.24,ty-.64],[.0,ty-.65]]),walnut);add(lathe([[1.055,ty-.034],[1.066,ty-.040],[1.060,ty-.050]]),brass);add(new T.TorusGeometry(.128,.012,10,48).rotateX(pi/2),brass,ty-.30)
 for(let i=0;i<4;i++){const a=i*pi/2+pi/4,s=new T.Shape();s.moveTo(.10,.0);s.bezierCurveTo(.30,.02,.46,-.02,.56,-.10);s.lineTo(.62,-.10);s.lineTo(.62,-.13);s.lineTo(.50,-.13);s.bezierCurveTo(.40,-.08,.24,-.09,.10,-.12);s.lineTo(.10,0);const g=new T.ExtrudeGeometry(s,{depth:.07,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:2,curveSegments:14});g.translate(0,0,-.035);const o=add(g,walnut,.135);o.rotation.y=a}
 for(let i=0;i<6;i++){const a=(i+.5)*pi/3,g=lathe([[.0,-.05],[.034,-.05],[.036,.0],[.046,.003],[.047,.006],[.038,.008]],32),o=add(g,brass,ty+.047);o.position.x+=sin(a)*.995;o.position.z+=cos(a)*.995}
 solid(cx-.78,cx+.78,cz-.78,cz+.78,-1,DY+.8)
 // sandalyeler: koltuk i, açı i·60°
 for(let i=0;i<6;i++){const a=i*pi/3,x=cx+sin(a)*1.40,z=cz+cos(a)*1.40;J.push(put('DiningChair',x,z,.92,a+pi,{y:DY,r:[.2,.2]}));out.seats.push([x,z,a,.47,'Oyun masası','masa'+i])}
 for(const i of [1.5,3.5])J.push(put('PottedPlant',cx+sin(i*pi/4+pi/8)*2.45,cz+cos(i*pi/4+pi/8)*2.45,.85,i,{y:DY,r:[.18,.18]}))
}

